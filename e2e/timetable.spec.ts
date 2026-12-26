import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import type { Venue } from '../src/data/content'
import { nextSessions } from '../src/lib/schedule'

/** The timetable the client asked for on 26 December 2026. */

test.beforeEach(async ({ page }) => {
  await page.route(/workers\.dev/, (route) => route.abort())
})

test('Tuesday can be booked, Wednesday is announced without dates or payment, Thursday is gone', async ({ page }) => {
  await page.goto('/classes')
  const row = (name: string) => page.getByRole('article').filter({ has: page.getByRole('heading', { name, exact: true }) })
  const tue = row('Restorative & Vinyasa Yoga')
  await expect(tue).toContainText('Tuesdays, 6:30pm to 7:30pm')
  await expect(tue).toContainText('Venue confirmed after payment')
  await expect(tue.getByRole('button', { name: 'Book a Session' })).toBeVisible()

  const wed = row('Wednesday Evening Yoga')
  await expect(wed).toContainText('Wednesdays, 7pm to 8pm')
  await expect(wed).toContainText('Thurnby')
  await expect(wed).not.toContainText('£')
  await expect(wed.getByRole('button')).toHaveCount(0)
  await expect(wed.getByRole('link', { name: 'Ask about Wednesdays' })).toHaveAttribute('href', /wa\.me/)
  await expect(page.getByText('Thursday')).toHaveCount(0)

  await tue.getByRole('button', { name: 'Book a Session' }).click()
  await expect(page.locator('input[name="session"][value^="tue-"]')).toHaveCount(3)
  await expect(page.locator('input[name="session"][value^="wed-"]')).toHaveCount(0)
})

test('no page shows a hall, a postcode or a link to a map of one', async ({ page }) => {
  for (const path of ['/', '/classes', '/checkout', '/contact']) {
    await page.goto(path)
    await expect(page.getByText('Venue confirmed after payment').first()).toBeAttached()
    await expect(page.locator('a[href=""], a[href*="maps/search"]:not([href*="Sattvalife"])')).toHaveCount(0)
  }
})

test('the Tuesday hall is not in anything the site publishes', () => {
  const files = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((f) => /\.(html|js|json|xml|txt)$/.test(f))
  expect(files.length).toBeGreaterThan(10)
  expect(files.filter((f) => /Trinity Methodist|LE2 ?5AB/i.test(readFileSync(`dist/${f}`, 'utf8')))).toEqual([])
})

test('a start date opens booking from that date on', () => {
  const wed: Venue = { id: 'wed', day: 'Wednesday', dayIndex: 3, hall: '', area: 'Thurnby', postcode: '', start: '19:00', end: '20:00', mapsUrl: '' }
  const from = new Date(2026, 11, 26, 12)
  const days = (v: Venue) => nextSessions(v, 2, from).map((d) => `${d.getMonth() + 1}-${d.getDate()} ${d.getHours()}`)
  expect(days({ ...wed, firstDate: null })).toEqual([])
  expect(days({ ...wed, firstDate: '2027-01-13' })).toEqual(['1-13 19', '1-20 19'])
  expect(days(wed)).toEqual(['12-30 19', '1-6 19'])
})
