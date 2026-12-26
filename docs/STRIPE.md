# Stripe payments

How booking and payment work on the site, what was verified, and what only the Stripe account owner can change. Last verified: 2026-11-29.

## How it works

There is no payment server. The site uses **Stripe Payment Links** (Stripe-hosted checkout pages):

1. A visitor picks a plan (`/checkout`, the Classes page or any "Book" button). `src/components/BookingSheet.tsx` opens.
2. "Continue to payment" sends them to the plan's Payment Link, built by `paymentLinkFor()` in `src/lib/booking.ts`. It adds `client_reference_id`, which shows on the payment in the Stripe dashboard:
   - `dropin-tue-2026-12-01` (drop-in for that Tuesday class)
   - `monthly-from-tue-2026-12-01` (Monthly Flow starting that week)
   - `corporate-session`
3. The customer pays on Stripe. Stripe emails the receipt (live mode only) and, if the link is set up to, redirects to `https://<site>/?checkout=success`, where `src/components/CheckoutNotice.tsx` shows "Payment received. See you on the mat!".

Which links are used:

- Defaults are in `src/config.ts` (`STRIPE_CONFIG.paymentLinks`).
- The admin app overrides them without a redeploy (CMS Worker `GET /api/settings`, fields `stripePaymentLinkDropIn`, `stripePaymentLinkMonthly`, `stripePaymentLinkCorporate`). `src/hooks/useCmsContent.ts` applies them.
- A link that is not on `buy.stripe.com` or `checkout.stripe.com` is ignored and the booking sheet offers WhatsApp booking instead, so a bad admin value can't send customers to the wrong site.
- Nothing secret is in the repo. The publishable key (`pk_test_...`) is public by design and is not actually used by Payment Links. **Never commit a secret key (`sk_...`) or webhook secret.**

## Verified on 2026-11-29 (Stripe test mode)

| Plan | Link (test) | Amount on Stripe | Test card 4242 4242 4242 4242 |
| --- | --- | --- | --- |
| Drop-in | `buy.stripe.com/test_6oUfZg5PJ5tJ2Hl3v09sk00` | £10.00 one-off | Paid ("Thanks for your payment") |
| Monthly Flow | `buy.stripe.com/test_bJe6oG91VcWb81F4z49sk01` | £35.00 / month subscription | Subscribed ("Thanks for subscribing") |
| Sattvalife@Work | `buy.stripe.com/test_14A28qa5Z09pfu78Pk9sk02` | £250.00 one-off | Paid |

- The live site (`sattvalife-yoga.web.app`) and a local build both send each "Book" button to the right link with the right reference, and show the confirmation banner on `/?checkout=success`.
- The CMS Worker currently serves the same three **test** links (and allows any origin via CORS).
- Automated: `npm run test:e2e` (`e2e/checkout.spec.ts`) checks all of the above on phone and desktop with Stripe stubbed. It runs in CI before every deploy.

## Not done yet: needs the Stripe account owner

These are settings in the Stripe dashboard. They can't be changed from this repo, and nothing here has a secret key.

1. **Redirect back to the site after payment.** Today all three links stop on Stripe's own "Thanks for your payment" page, so customers are never sent back and never see the registration-form reminder. For each Payment Link: Payment Links → the link → Edit → **After payment** → *Don't show confirmation page* → redirect to
   `https://sattvalife-yoga.web.app/?checkout=success`
   (switch to `https://sattvalife.yoga/?checkout=success` only after the domain is connected to Firebase; until then that domain still serves the old WordPress site).
2. **Business name typo.** Checkout shows the account name as **"SattvaLife.ypga"**. Fix in Settings → Business → Public details (public business name and statement descriptor), so it doesn't appear on customers' card statements.
3. **Go live.** In live mode, create the same three Payment Links (Drop-in £10 one-off, Monthly Flow £35/month recurring, Sattvalife@Work £250 one-off), set the redirect from step 1 on each, then paste the `https://buy.stripe.com/...` links into the admin app (Settings → Stripe). No redeploy needed. Optionally also replace the defaults in `src/config.ts` in a PR. Until this is done **real cards are declined**: the site takes test payments only.
4. **Get told about bookings.** Settings → Personal details → Communication preferences: turn on emails for *Successful payments* (and failed subscription payments). The class date is in the payment's *Client reference ID*.
5. **Optional: currency.** Stripe's Adaptive Pricing shows non-UK visitors a converted price (for example US$13.59 with a 4% conversion fee). UK cards see £. Turn it off under Settings → Payments → Adaptive Pricing if you want everyone charged in GBP.
6. **Receipts.** Settings → Customer emails → turn on *Successful payments* so customers get the receipt the confirmation banner promises.

## Testing it yourself

- In test mode use card `4242 4242 4242 4242`, any future expiry, any CVC, any name and postcode. Payments show under Stripe → toggle *Test mode* → Payments.
- After step 1, a test payment should land back on the site with the green "Payment received" banner.
- After going live, make one real £10 drop-in payment and refund it from the dashboard.

## If you later need a backend

Payment Links cover the current plans. Attendance lists, seat limits or automatic emails from Sattvalife would need a Stripe webhook (`checkout.session.completed`) handled by a server, most naturally the CMS Worker. Its source is not in this repo; ask the owner before changing its API.
