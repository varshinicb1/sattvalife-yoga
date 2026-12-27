# Stripe payments

How booking and payment work on the site, what was verified, and what only the Stripe account owner can change. Test payments last made: 2026-12-26 (drop-in and monthly paid, corporate page opened). Go-live steps last reviewed: 2026-12-27.

## How it works

The site uses **Stripe Payment Links** (Stripe-hosted checkout pages):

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

## Going live

The person signed in to the client's own Stripe account does all of this, on a phone or a computer. No code change or release is needed. Never share the login or a secret key (`sk_...`).

1. **Account.** Finish Stripe's business and identity checks, add the bank account, turn on two-step sign-in.
2. **Business name.** [Settings, Public details](https://dashboard.stripe.com/settings/public): customers see "SattvaLife.ypga". Correct it, and check the statement descriptor there.
3. **Three Payment Links**, with test mode off ([new link](https://dashboard.stripe.com/payment-links/create)). Test links cannot be switched to live.

   | Plan | Price | Type |
   | --- | --- | --- |
   | Drop-in class | £10.00 | One-off |
   | Monthly Flow | £35.00 per month | Recurring |
   | Corporate Wellness | £250.00 | One-off |

   On each link, under *After payment*, redirect to `https://sattvalife.yoga/?checkout=success`. The site then confirms the payment and names the class date.
4. **Paste the links** on the admin page, under Prices, and save. The site takes payments from that moment.
5. **Link Stripe to the bookings.** The admin page, under Setup, shows the webhook address and where to paste its signing secret. In Stripe: [Webhooks](https://dashboard.stripe.com/webhooks), a destination for *Your account*, payload format **Snapshot** (not Thin, which has no such events), events `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Do this before step 4 so that no booking is missed; Stripe also retries a failed notice for three days.
6. **Receipts.** Turn on customer emails for successful payments in Stripe.
7. **One real test:** book a £10 class on https://sattvalife.yoga, check the return to the site, the booking on the admin page and the confirmation email, then refund it in Stripe.

Undo: empty the link fields under Prices. The site then offers WhatsApp booking.

A class that costs something else than the drop-in plan gets its own price and its own link on the admin page, under Timetable (`ownPrice` and `paymentLink` in `CLASSES`). Until that link is live, the site offers WhatsApp for that class only.

## Test links on the public site

sattvalife.yoga never opens a test-mode link, because Stripe declines real cards there. Until live links are in place the booking sheet offers WhatsApp booking, with the class date in the message. Previews, `sattvalife-yoga.web.app` and localhost still open test links. The rule is `PUBLIC_HOSTS` in `src/config.ts`.

A test link left on the admin page never replaces a live link in `config.ts` (`choosePaymentLink` in `src/lib/booking.ts`).

## Class date on Stripe's page

Stripe's hosted page cannot show a date chosen on our site: a Payment Link accepts a reference in its URL, but [no parameter puts text on the page](https://docs.stripe.com/payment-links/customize#customize-checkout-with-url-parameters). So the site shows the full date next to the payment button and again after payment, and Stripe records it on the payment. Showing it on Stripe's page itself needs a server that creates a Checkout Session per booking; the CMS Worker would be the place.

## Testing it yourself

- In test mode use card `4242 4242 4242 4242`, any future expiry, any CVC, any name and postcode. Payments show under Stripe → toggle *Test mode* → Payments.
- Once a link's return page is set, a test payment should land back on the site with the green "Payment received" banner.

## What happens after a payment

Stripe notifies the CMS Worker, which records the booking, holds the place, and emails the student a confirmation. A Corporate Wellness payment only alerts the studio, which then agrees the date. The Worker checks Stripe's signature and ignores test payments. Not proven yet: a real card payment and a notice sent by Stripe itself.
