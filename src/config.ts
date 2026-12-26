/**
 * Stripe Payment Links used by the Book buttons.
 *
 * GOING LIVE: paste the three live links (https://buy.stripe.com/... without
 * "test_") from the client's own Stripe account below. Keep them out of the admin
 * app, where a saved live link would win over this file. Steps: docs/STRIPE.md.
 *
 * Which link wins (see choosePaymentLink in src/lib/booking.ts):
 *  1. a live link set in the admin app
 *  2. a live link here
 *  3. a test link, which is only usable away from the public domain
 */
export const STRIPE_CONFIG = {
  /** Stripe publishable key (test mode). Payment Links do not use it. */
  publishableKey: 'pk_test_51TuhJDAlkjSuhXu6jKXDx3xInfPIS47pCkth3S4vp3iP6nWJt99MFeyzNGWWh3AGF8I0mN80XHsF4e44SLlWiKmu00X7CEpfZf',

  /** Payment Links: Buy buttons deep-link straight to Stripe-hosted checkout */
  paymentLinks: {
    dropIn: 'https://buy.stripe.com/test_6oUfZg5PJ5tJ2Hl3v09sk00',
    monthly: 'https://buy.stripe.com/test_bJe6oG91VcWb81F4z49sk01',
    corporate: 'https://buy.stripe.com/test_14A28qa5Z09pfu78Pk9sk02',
  } as Record<'dropIn' | 'monthly' | 'corporate', string>,

  currency: 'gbp',
}

/**
 * The public site. Real customers land here, and Stripe test links decline
 * their cards, so test links are never opened on these hosts: the booking sheet
 * offers WhatsApp booking instead. Previews and localhost still use test links.
 */
export const PUBLIC_HOSTS = ['sattvalife.yoga', 'www.sattvalife.yoga']

/**
 * Configure each Payment Link in Stripe (After payment → Redirect) to:
 *   https://sattvalife.yoga/?checkout=success
 * The site shows a confirmation banner when it sees that parameter.
 */
export const CHECKOUT_RETURN_PARAM = 'checkout'

/**
 * Stripe copies utm_* parameters from the Payment Link URL onto the redirect
 * after payment, so the booking reference comes back here and the confirmation
 * can name the class that was paid for.
 */
export const CHECKOUT_REFERENCE_PARAM = 'utm_content'
