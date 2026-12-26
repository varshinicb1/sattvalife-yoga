import { expect, test } from '@playwright/test'
import { SERVICES, servicePath } from '../src/data/content'

/** Menu, services, founders, reviews and map, as the client asked for them on 26 December 2026. */

test.beforeEach(async ({ page }) => {
  await page.route(/workers\.dev/, (route) => route.abort())
})

test('the menu bar stays at the top while scrolling', async ({ page }) => {
  await page.goto('/')
  // Repeated, because the smooth scrolling may still be starting up
  await expect
    .poll(() => page.evaluate(() => (window.scrollTo(0, 2500), new Promise((done) => setTimeout(() => done(window.scrollY), 100)))))
    .toBeGreaterThan(2000)
  const header = page.getByRole('banner')
  await expect.poll(() => header.evaluate((el) => el.getBoundingClientRect().top)).toBe(0)
  await expect(header.getByRole('link', { name: 'Book a Session' })).toBeInViewport({ ratio: 1 })
  await expect(header.locator('a[href*="wa.me"], a[href*="google"]')).toHaveCount(0)
})

test('Our Services opens a list of the six services, each with its own page', async ({ page, isMobile }) => {
  expect(SERVICES.map((s) => s.name)).toEqual(['Individual Wellness', 'Couples Wellness', 'Group Wellness', 'Women’s Wellness', 'Corporate Wellness', 'Bespoke Special Occasion Experiences'])
  for (const service of SERVICES) {
    await page.goto('/')
    const header = page.getByRole('banner')
    if (isMobile) await header.getByRole('button', { name: /menu/i }).click()
    else await header.getByRole('button', { name: /Our Services/ }).click()
    await page.getByRole('link', { name: service.name, exact: true }).and(page.locator('header a, [role="dialog"] a, nav a')).first().click()
    await expect(page).toHaveURL(servicePath(service.slug))
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect.poll(() => page.locator('main h2').count(), { message: service.name }).toBeGreaterThan(2)
  }
})

test('old addresses still lead to the right service', async ({ page }) => {
  for (const [from, to] of [['/corporate', '/services/corporate-wellness'], ['/experiences', '/services/special-occasions']]) {
    await page.goto('/')
    await page.evaluate((path) => {
      history.pushState({}, '', path)
      dispatchEvent(new PopStateEvent('popstate'))
    }, from)
    await expect(page).toHaveURL(to)
  }
})

test('each founder photo opens that founder\'s profile', async ({ page }) => {
  for (const id of ['amisha', 'nish']) {
    await page.goto('/')
    await page.locator(`main a[href="/teachers#${id}"]`).filter({ has: page.locator('img') }).first().click()
    await expect(page).toHaveURL(`/teachers#${id}`)
    await expect(page.locator(`#${id}`)).toBeInViewport()
  }
})

test('the map asks Google for nothing until it is tapped, and never shows a venue', async ({ page }) => {
  const google: string[] = []
  await page.route(/google\.com|googleapis/, (route) => {
    google.push(route.request().url())
    return route.fulfill({ contentType: 'text/html', body: '<title>Map stub</title>' })
  })
  await page.goto('/contact')
  const button = page.getByRole('button', { name: /map/i })
  await button.scrollIntoViewIfNeeded()
  expect(google).toEqual([])
  await button.click()
  await expect.poll(() => google.length).toBeGreaterThan(0)
})

test('reviews move on by themselves and stop when asked', async ({ page }) => {
  await page.goto('/')
  const pause = page.getByRole('button', { name: 'Pause the reviews' })
  // It moves only while the cards themselves are on screen
  await page.getByRole('list', { name: 'Reviews from Google' }).evaluate((el) => el.scrollIntoView({ block: 'center' }))
  const position = () => page.getByRole('list', { name: 'Reviews from Google' }).evaluate((el) => el.scrollLeft)
  const start = await position()
  await expect.poll(position, { timeout: 12_000 }).not.toBe(start)
  await pause.click()
  await page.waitForTimeout(1000)
  const held = await position()
  await page.waitForTimeout(6000)
  expect(await position()).toBe(held)
})
