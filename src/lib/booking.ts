import { CHECKOUT_REFERENCE_PARAM, PUBLIC_HOSTS } from '@/config'
import type { Course } from '@/data/content'

/** 10 is shown as £10, 12.5 as £12.50. */
export const pounds = (price: number) => `£${Number.isInteger(price) ? price : price.toFixed(2)}`

const isStripeLink = (url: string) => /^https:\/\/(buy|checkout)\.stripe\.com\//.test(url)

export const isTestModeLink = (url: string) => /^https:\/\/(buy|checkout)\.stripe\.com\/([^?#]*\/)?(test_|cs_test_)/.test(url)

/**
 * The admin app's link wins over the bundled one, except that a leftover test
 * link in the admin app never replaces a live link in config.ts.
 */
export function choosePaymentLink(fromAdmin: string, bundled: string): string {
  return isTestModeLink(fromAdmin) && isStripeLink(bundled) && !isTestModeLink(bundled) ? bundled : fromAdmin
}

/**
 * Builds the Stripe Payment Link URL for a plan, or null when online payment is
 * not available (no valid link, or only a test link on the public site).
 *
 * The booking reference (plan and class date) is sent twice: as
 * `client_reference_id`, which shows on the payment in the Stripe dashboard, and
 * as `utm_content`, which Stripe hands back on the redirect after payment.
 */
export function paymentLinkFor(
  links: Record<Course['id'], string>,
  courseId: Course['id'],
  opts: { reference?: string; email?: string; host?: string } = {},
): string | null {
  const base = links[courseId]
  if (!base || !isStripeLink(base)) return null
  const host = opts.host ?? window.location.hostname
  if (isTestModeLink(base) && PUBLIC_HOSTS.includes(host)) return null
  const url = new URL(base)
  if (opts.reference && /^[\w-]{1,150}$/.test(opts.reference)) {
    url.searchParams.set('client_reference_id', opts.reference)
    url.searchParams.set(CHECKOUT_REFERENCE_PARAM, opts.reference)
  }
  if (opts.email) url.searchParams.set('prefilled_email', opts.email)
  return url.toString()
}

/**
 * Reads the class date back out of a booking reference such as
 * "dropin-tue-2026-12-29" or "monthly-from-tue-2026-12-29". When places are
 * limited, a drop-in also ends in the id of the held place ("-h" and 16 characters).
 */
export function parseBookingReference(ref: string | null): { plan: 'dropIn' | 'monthly'; date: Date } | null {
  const match = /^(dropin|monthly-from)-[a-z]+-(\d{4})-(\d{2})-(\d{2})(?:-h[0-9a-f]{16})?$/.exec(ref ?? '')
  if (!match) return null
  const [y, m, d] = match.slice(2).map(Number)
  const date = new Date(y, m - 1, d)
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null
  return { plan: match[1] === 'dropin' ? 'dropIn' : 'monthly', date }
}
