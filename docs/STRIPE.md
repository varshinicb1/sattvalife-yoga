# Stripe payments

How booking and payment work on the site, what was verified, and what only the Stripe account owner can change. Test payments last made: 2026-12-26 (drop-in and monthly paid, corporate page opened). Go-live steps last reviewed: 2026-12-26.

## How it works

There is no payment server. The site uses **Stripe Payment Links** (Stripe-hosted checkout pages):

1. A visitor picks a plan (`/checkout`, the Classes page or any "Book" button). `src/components/BookingSheet.tsx` opens.
2. "Continue to payment" sends them to the plan's Payment Link, built by `paymentLinkFor()` in `src/lib/booking.ts`. It adds `client_reference_id`, which shows on the payment in the Stripe dashboard:
   - `dropin-tue-2026-12-01` (drop-in for that Tuesday class)
   - `monthly-from-tue-2026-12-01` (Monthly Flow starting that week)
   - `corporate-session`

   The same reference goes in `utm_content`, which Stripe copies onto the redirect after payment.
3. The customer pays on Stripe. Stripe emails the receipt (live mode only) and, if the link is set up to, redirects to `https://<site>/?checkout=success`, where `src/components/CheckoutNotice.tsx` shows "Payment received. See you on the mat!" and the class date.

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
| Sattvalife@Work ("Corporate Wellness" on the site) | `buy.stripe.com/test_14A28qa5Z09pfu78Pk9sk02` | £250.00 one-off | Paid |

- The live site (`sattvalife-yoga.web.app`) and a local build both send each "Book" button to the right link with the right reference, and show the confirmation banner on `/?checkout=success`.
- The CMS Worker currently serves the same three **test** links (and allows any origin via CORS).
- Automated: `npm run test:e2e` (`e2e/checkout.spec.ts`) checks all of the above on phone and desktop with Stripe stubbed. It runs in CI before every deploy.

## Going live: steps in the client's own Stripe account

Drafted 2026-12-26, not sent to the client. Nothing in any Stripe account has been changed. The live links must come from the account that should receive the money, so the client does this part while signed in to their own account. Never share the login or a secret key (`sk_...`).

1. **Activate the account.** Finish Stripe's business and identity checks and add the bank account for payouts. Turn on two-step sign-in.
2. **Fix the business name.** [Settings → Public details](https://dashboard.stripe.com/settings/public): the name customers see is "SattvaLife.ypga". Change it to the correct trading name, for example "Sattvalife Yoga". Check the statement descriptor (5 to 22 characters, what appears on card statements), support email and website there too.
3. **Create three Payment Links in live mode** ([Payment Links → New](https://dashboard.stripe.com/payment-links/create)). Test links cannot be switched to live.

   | Plan | Price | Type |
   | --- | --- | --- |
   | Drop-in class | £10.00 | One-off |
   | Monthly Flow | £35.00 per month | Recurring |
   | Sattvalife@Work ("Corporate Wellness" on the site) | £250.00 | One-off |

   On the two class plans, put this in the product description: "Your class date is the one you chose on sattvalife.yoga. It is shown again after you pay."
4. **Set the return page on each link:** After payment → Don't show confirmation page → redirect to `https://sattvalife.yoga/?checkout=success`. The site then confirms the payment and names the class date.
5. **Turn on emails.** Customer receipts for successful payments, and [Communication preferences](https://dashboard.stripe.com/settings/communication-preferences) → successful payments, so the client hears about each booking.
6. **Optional:** turn off Adaptive Pricing if everyone should be charged in pounds.
7. **Send the three links** (`https://buy.stripe.com/...`, with no `test_` in them) to the site owner. Links are safe to share.

## Going live: steps on our side

1. Put the three links in `src/config.ts` in a pull request and release it. Do not set them in the admin app: a live link saved there wins over `config.ts`, and the planned new service has no page to change it.
2. On https://sattvalife.yoga, make one real £10 drop-in payment. Check the business name, the amount, the return to the site with the class date, and the *Client reference ID* on the payment. Then refund it.
3. Undo, if needed: revert the `config.ts` pull request. The site goes back to WhatsApp booking.

## Test links on the public site

sattvalife.yoga never opens a test-mode link, because Stripe declines real cards there. Until live links are in place the booking sheet offers WhatsApp booking, with the class date in the message. Previews, `sattvalife-yoga.web.app` and localhost still open test links. The rule is `PUBLIC_HOSTS` in `src/config.ts`.

A test link left in the admin app never replaces a live link in `config.ts` (`choosePaymentLink` in `src/lib/booking.ts`).

## Class date on Stripe's page

Stripe's hosted page cannot show a date chosen on our site: a Payment Link accepts a reference in its URL, but [no parameter puts text on the page](https://docs.stripe.com/payment-links/customize#customize-checkout-with-url-parameters). So the site shows the full date next to the payment button and again after payment, and Stripe records it on the payment. Showing it on Stripe's page itself needs a server that creates a Checkout Session per booking; the CMS Worker would be the place.

## Testing it yourself

- In test mode use card `4242 4242 4242 4242`, any future expiry, any CVC, any name and postcode. Payments show under Stripe → toggle *Test mode* → Payments.
- Once a link's return page is set, a test payment should land back on the site with the green "Payment received" banner.

## If you later need a backend

Payment Links cover the current plans. Attendance lists, seat limits or automatic emails from Sattvalife would need a Stripe webhook (`checkout.session.completed`) handled by a server, most naturally the CMS Worker. Its source is not in this repo; ask the owner before changing its API.
