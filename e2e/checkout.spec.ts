import { expect, test, type Page } from '@playwright/test'
import { STRIPE_CONFIG } from '../src/config'

/**
 * The booking flow on our side of Stripe: pick a plan, continue to payment,
 * land on the right Payment Link with the class date attached, and show the
 * confirmation banner when Stripe sends the customer back.
 *
 * Stripe's hosted checkout itself is not loaded here (it is stubbed). How to
 * check the real thing in test mode is in docs/STRIPE.md.
 */

const CMS = /sattvalife-cms\.cbvarshini1\.workers\.dev/
const STRIPE = /^https:\/\/(buy|checkout)\.stripe\.com\//

/** Serve the bundled defaults (CMS down) unless a test supplies settings. */
async function stubCms(page: Page, settings: Record<string, unknown> | null = null) {
  await page.route(CMS, (route) => {
    if (settings && route.request().url().endsWith('/api/settings')) {
      return route.fulfill({ json: settings })
    }
    return route.abort()
  })
}

/** Record where the browser is sent instead of really opening Stripe. */
async function captureStripe(page: Page) {
  const seen: string[] = []
  await page.route(STRIPE, (route) => {
    seen.push(route.request().url())
    return route.fulfill({ contentType: 'text/html', body: '<title>Stripe stub</title>' })
  })
  return seen
}

const PLANS = [
  { button: 'Book a drop-in', price: '£10', link: STRIPE_CONFIG.paymentLinks.dropIn, ref: /^dropin-tue-\d{4}-\d{2}-\d{2}$/ },
  { button: 'Start Monthly Flow', price: '£35', link: STRIPE_CONFIG.paymentLinks.monthly, ref: /^monthly-from-tue-\d{4}-\d{2}-\d{2}$/ },
  { button: 'Book for your team', price: '£250', link: STRIPE_CONFIG.paymentLinks.corporate, ref: /^corporate-session$/ },
]

for (const plan of PLANS) {
  test(`${plan.button} goes to its Stripe Payment Link with a booking reference`, async ({ page }) => {
    await stubCms(page)
    const seen = await captureStripe(page)

    await page.goto('/checkout')
    await page.getByRole('button', { name: plan.button, exact: true }).click()
    const pay = page.getByRole('button', { name: new RegExp(`Continue to payment, ${plan.price}`) })
    await expect(pay).toBeVisible()
    await pay.click()

    await expect.poll(() => seen.length).toBeGreaterThan(0)
    const url = new URL(seen[0])
    expect(`${url.origin}${url.pathname}`).toBe(plan.link)
    expect(url.searchParams.get('client_reference_id')).toMatch(plan.ref)
  })
}

test('a Payment Link set in the admin app overrides the bundled one', async ({ page }) => {
  const adminLink = 'https://buy.stripe.com/live_example_dropin'
  await stubCms(page, { stripePaymentLinkDropIn: adminLink })
  const seen = await captureStripe(page)

  const settingsLoaded = page.waitForResponse((r) => r.url().endsWith('/api/settings'))
  await page.goto('/checkout')
  await settingsLoaded
  await page.getByRole('button', { name: 'Book a drop-in', exact: true }).click()
  await page.getByRole('button', { name: /Continue to payment/ }).click()

  await expect.poll(() => seen.length).toBeGreaterThan(0)
  const url = new URL(seen[0])
  expect(`${url.origin}${url.pathname}`).toBe(adminLink)
})

test('a link that is not a Stripe URL is never followed; WhatsApp booking is offered', async ({ page }) => {
  await stubCms(page, { stripePaymentLinkDropIn: 'https://evil.example.com/pay' })
  const settingsLoaded = page.waitForResponse((r) => r.url().endsWith('/api/settings'))
  await page.goto('/checkout')
  await settingsLoaded
  await page.getByRole('button', { name: 'Book a drop-in', exact: true }).click()
  await expect(page.getByText('Online booking is paused at the moment.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Book on WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\//)
  await expect(page.getByRole('button', { name: /Continue to payment/ })).toHaveCount(0)
})

test('returning from Stripe with ?checkout=success shows the confirmation and cleans the URL', async ({ page }) => {
  await stubCms(page)
  await page.goto('/?checkout=success')
  await expect(page.getByRole('status')).toContainText('Payment received. See you on the mat!')
  await expect(page).toHaveURL(/\/$/)
})
