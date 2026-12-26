import { expect, test, type Page } from '@playwright/test'
import { STRIPE_CONFIG } from '../src/config'
import { choosePaymentLink } from '../src/lib/booking'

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

/** Every booking button says "Book a Session", so tests find it through its price card. */
const planCard = (page: Page, name: string) => page.getByRole('article').filter({ has: page.getByRole('heading', { name, exact: true }) })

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
  { name: 'Drop-In Class', button: 'Book a Session', price: '£10', link: STRIPE_CONFIG.paymentLinks.dropIn, ref: /^dropin-tue-\d{4}-\d{2}-\d{2}$/ },
  { name: 'Monthly Flow', button: 'Start Monthly Flow', price: '£35', link: STRIPE_CONFIG.paymentLinks.monthly, ref: /^monthly-from-tue-\d{4}-\d{2}-\d{2}$/ },
  { name: 'Corporate Wellness', button: 'Book for your team', price: '£250', link: STRIPE_CONFIG.paymentLinks.corporate, ref: /^corporate-session$/ },
]

for (const plan of PLANS) {
  test(`${plan.name} goes to its Stripe Payment Link with a booking reference`, async ({ page }) => {
    await stubCms(page)
    const seen = await captureStripe(page)

    await page.goto('/checkout')
    await planCard(page, plan.name).getByRole('button', { name: plan.button, exact: true }).click()
    const pay = page.getByRole('button', { name: new RegExp(`Continue to payment, ${plan.price}`) })
    await expect(pay).toBeVisible()
    await pay.click()

    await expect.poll(() => seen.length).toBeGreaterThan(0)
    const url = new URL(seen[0])
    expect(`${url.origin}${url.pathname}`).toBe(plan.link)
    expect(url.searchParams.get('client_reference_id')).toMatch(plan.ref)
    // Stripe hands utm_content back on the redirect, so the confirmation can name the class
    expect(url.searchParams.get('utm_content')).toBe(url.searchParams.get('client_reference_id'))
  })
}

test('a Payment Link set in the admin app overrides the bundled one', async ({ page }) => {
  const adminLink = 'https://buy.stripe.com/live_example_dropin'
  await stubCms(page, { stripePaymentLinkDropIn: adminLink })
  const seen = await captureStripe(page)

  const settingsLoaded = page.waitForResponse((r) => r.url().endsWith('/api/settings'))
  await page.goto('/checkout')
  await settingsLoaded
  await planCard(page, 'Drop-In Class').getByRole('button', { name: 'Book a Session', exact: true }).click()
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
  await planCard(page, 'Drop-In Class').getByRole('button', { name: 'Book a Session', exact: true }).click()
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

/** Serve this build as if it were the public site, so host-dependent rules apply. */
async function asPublicSite(page: Page, baseURL: string) {
  await page.route('https://sattvalife.yoga/**', async (route) => {
    const { pathname, search } = new URL(route.request().url())
    await route.fulfill({ response: await route.fetch({ url: baseURL + pathname + search }) })
  })
}

test('the public site never sends a customer to a test-mode payment page', async ({ page, baseURL }) => {
  await asPublicSite(page, baseURL!)
  await stubCms(page, {
    stripePaymentLinkDropIn: 'https://buy.stripe.com/test_example_dropin',
    stripePaymentLinkMonthly: 'https://buy.stripe.com/live_example_monthly',
  })
  const settingsLoaded = page.waitForResponse((r) => r.url().endsWith('/api/settings'))
  await page.goto('https://sattvalife.yoga/checkout')
  await settingsLoaded

  await planCard(page, 'Drop-In Class').getByRole('button', { name: 'Book a Session', exact: true }).click()
  await expect(page.getByRole('button', { name: /Continue to payment/ })).toHaveCount(0)
  // The WhatsApp message carries the class date instead
  const whatsapp = await page.getByRole('link', { name: 'Book on WhatsApp' }).getAttribute('href')
  expect(new URL(whatsapp!).searchParams.get('text')).toMatch(/\(\w+ \d{1,2} \w+, 6:30pm to 7:30pm\)/)
  await page.getByRole('button', { name: 'Close booking' }).click()

  // A live link on the same site works
  await page.getByRole('button', { name: 'Start Monthly Flow', exact: true }).click()
  await expect(page.getByRole('button', { name: /Continue to payment/ })).toBeVisible()
})

test('the chosen class date is spelled out next to the payment button', async ({ page }) => {
  await stubCms(page)
  await page.goto('/checkout')
  await planCard(page, 'Drop-In Class').getByRole('button', { name: 'Book a Session', exact: true }).click()
  await expect(page.getByTestId('booking-summary')).toContainText(/Your class: \w+ \d{1,2} \w+, 6:30pm to 7:30pm/)
})

test('the confirmation names the class that was paid for', async ({ page }) => {
  await stubCms(page)
  await page.goto('/?checkout=success&utm_content=dropin-tue-2027-01-05')
  await expect(page.getByRole('status')).toContainText('Your class: Tuesday 5 January')
  await expect(page).toHaveURL(/\/$/)
})

test('a leftover admin test link never replaces a live link in config.ts', () => {
  const live = 'https://buy.stripe.com/live_example'
  const testLink = 'https://buy.stripe.com/test_example'
  expect(choosePaymentLink(testLink, live)).toBe(live)
  expect(choosePaymentLink('https://buy.stripe.com/other_live', live)).toBe('https://buy.stripe.com/other_live')
  expect(choosePaymentLink(testLink, testLink)).toBe(testLink)
})
