import { expect, test } from '@playwright/test'
import { SERVICES, servicePath } from '../src/data/content'

/** Layout rules that are easy to break by accident. */

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route(/workers\.dev/, (route) => route.abort())
})

test('the first screen introduces the brand, not a sale, and the page has one booking button', async ({ page }) => {
  await page.goto('/')
  const hero = page.locator('main section').first()
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText(/Mind-body mastery/)
  await expect(hero.getByRole('link', { name: 'Discover Sattvalife' })).toBeInViewport({ ratio: 1 })
  await expect(hero.locator('.btn-primary')).toHaveCount(0)
  // The owner found it loaded with text: a headline, one line and one button
  expect((await hero.innerText()).split(/\s+/).length).toBeLessThan(18)
  await expect(page.locator('main .btn-primary:visible')).toHaveCount(1)
})

const SERVICE_PAGES = SERVICES.map((s) => servicePath(s.slug))
const PAGES = ['/', '/classes', '/checkout', '/contact', '/services', ...SERVICE_PAGES, '/teachers', '/reviews', '/blog', '/blog/yoga-and-meditation', '/privacy', '/terms', '/cookies', '/accessibility', '/posture-lab', '/registration', '/feedback']

test('no page scrolls sideways, uses tiny text or spends gold on anything but booking', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const found = await page.evaluate(() => {
      const tiny = [...document.querySelectorAll<HTMLElement>('body *')]
        .filter((el) => el.offsetWidth > 0 && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()))
        .filter((el) => parseFloat(getComputedStyle(el).fontSize) < 12)
        .map((el) => el.innerText)
      const gold = [...document.querySelectorAll<HTMLElement>('.btn-primary')].map((el) => el.innerText.trim())
      return { tiny, gold, sideways: document.documentElement.scrollWidth > window.innerWidth }
    })
    expect(found.tiny, path).toEqual([])
    expect(found.sideways, path).toBe(false)
    expect(found.gold.filter((label) => !/^Book |^Start Monthly Flow$/.test(label)), path).toEqual([])
  }
})

test('no section brings back the wide empty gaps', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of PAGES) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const gaps = await page.evaluate(() =>
        // Between sections only: the first one also has to clear the fixed menu bar.
        [...document.querySelectorAll('main section')].slice(1).map((el) => {
          const { paddingTop, paddingBottom } = getComputedStyle(el)
          return Math.max(parseFloat(paddingTop), parseFloat(paddingBottom))
        }),
      )
      expect(Math.max(0, ...gaps), `${path} at ${width}px`).toBeLessThanOrEqual(48)
    }
  }
})

test('the meditation tips are a numbered list', async ({ page }) => {
  await page.goto('/blog/yoga-and-meditation')
  await expect(page.locator('ol > li')).toHaveCount(6)
})

test('the menu bar fits at every width, down to the last button', async ({ page }) => {
  await page.goto('/')
  const header = page.getByRole('banner')
  for (const width of [320, 390, 768, 1024, 1179, 1180, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    // The bar is fixed, so page width alone would not show a button pushed off the edge.
    await expect
      .poll(() => header.evaluate((el) => Math.max(...[...el.querySelectorAll('a, button')].map((b) => b.getBoundingClientRect().right)) <= window.innerWidth), { message: `${width}px` })
      .toBe(true)
    await expect(header.getByText('Book a Session', { exact: true }).first()).toBeInViewport({ ratio: 1 })
  }
})

test('details folded on phones are still on the page, and a link to one opens it', async ({ page }) => {
  await page.goto('/classes#online')
  await expect(page.getByText('Live online yoga, breathwork and meditation').first()).toBeVisible()

  await page.goto('/')
  const story = page.getByRole('tablist').first()
  for (const name of ['Meaning', 'Story', 'Purpose', 'Philosophy']) {
    await story.getByRole('tab', { name }).click()
    await expect(page.locator('[role=tabpanel]:visible').first()).toHaveAccessibleName(name)
  }
})
