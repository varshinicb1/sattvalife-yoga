import { expect, test, type Page } from '@playwright/test'
import { STRIPE_CONFIG } from '../src/config'

/** Registration, class dates and calendar files. The service and Stripe are stubbed: nothing is sent anywhere. */

const CMS = /sattvalife-cms\.cbvarshini1\.workers\.dev/
const HOLD = '0123456789abcdef'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-04T12:00:00Z')) // a Monday
})

async function stub(page: Page, dates: object[] | null, hold: { status: number; json: object } = { status: 200, json: { ok: true, holdId: HOLD } }) {
  const posts: { path: string; body: Record<string, unknown> }[] = []
  await page.route(CMS, (route) => {
    const request = route.request()
    const { pathname } = new URL(request.url())
    if (request.method() === 'POST') {
      posts.push({ path: pathname, body: request.postDataJSON() })
      return pathname.endsWith('/hold') ? route.fulfill(hold) : route.fulfill({ json: { ok: true } })
    }
    if (pathname === '/api/sessions' && dates) return route.fulfill({ json: { dates } })
    return route.fulfill({ status: 401, json: { error: 'Unauthorized' } })
  })
  const stripe: string[] = []
  await page.route(/^https:\/\/buy\.stripe\.com\//, (route) => {
    stripe.push(route.request().url())
    return route.fulfill({ contentType: 'text/html', body: '<title>Stripe stub</title>' })
  })
  return { posts, stripe }
}

const day = (id: string, over = {}) => ({ id, status: 'open', note: '', placesLeft: null, ...over })
const openSheet = async (page: Page) => {
  await page.goto('/checkout')
  await page.getByRole('article').filter({ hasText: 'Drop-In Class' }).getByRole('button', { name: 'Book a class', exact: true }).click()
}

async function fillAdult(page: Page) {
  await page.getByLabel('First name', { exact: true }).fill('Asha')
  await page.getByLabel('Last name', { exact: true }).fill('Test')
  await page.getByLabel('Email', { exact: true }).fill('asha@example.com')
  await page.getByLabel('Mobile').fill('07000 000000')
  await page.getByLabel('Emergency contact number').fill('07000 000001')
}

test('registration sends each consent with its wording and time', async ({ page }) => {
  const { posts } = await stub(page, null)
  await page.goto('/registration')
  await fillAdult(page)
  await page.getByRole('checkbox', { name: /I have read and agree/ }).check()
  await page.getByRole('checkbox', { name: /I consent to Sattvalife/ }).check()

  // No birth date, no submission
  await page.getByRole('button', { name: 'Submit registration' }).click()
  await expect(page.getByLabel('Date of birth')).toBeFocused()
  expect(posts).toHaveLength(0)

  await page.getByLabel('Date of birth').fill('1990-05-01')
  await page.getByRole('button', { name: 'Submit registration' }).click()
  await expect(page.getByRole('heading', { name: 'Thank you for registering' })).toBeVisible()
  const { body } = posts[0]
  expect(body).toMatchObject({ regType: 'self', dob: '1990-05-01', name: 'Asha Test' })
  const consents = body.consents as { id: string; accepted: boolean; wording: string; answeredAt?: string }[]
  expect(consents.map((c) => [c.id, c.accepted])).toEqual([['waiver', true], ['health', true], ['photo', false]])
  expect(consents[0].wording).toContain('yoga is not a substitute for medical attention')
  expect(consents[0].wording).toContain('I have read and agree to the waiver above')
  expect(consents[0].answeredAt).toBe('2027-01-04T12:00:00.000Z')
})

test('a birth date under 18 asks for a parent or guardian and their consent', async ({ page }) => {
  const { posts } = await stub(page, null)
  await page.goto('/registration')
  await fillAdult(page)
  await page.getByLabel('Date of birth').fill('2015-05-01')
  await page.getByLabel("Parent or guardian's first name").fill('Mira')
  await page.getByLabel("Parent or guardian's last name").fill('Test')
  await page.getByLabel('Relationship to them').fill('Mother')
  await page.getByRole('checkbox', { name: /I have read and agree/ }).check()
  await page.getByRole('checkbox', { name: /I consent to Sattvalife/ }).check()
  await page.getByRole('button', { name: 'Submit registration' }).click()
  expect(posts).toHaveLength(0)
  await page.getByRole('checkbox', { name: /parent or legal guardian/ }).check()
  await page.getByRole('button', { name: 'Submit registration' }).click()
  await expect.poll(() => posts.length).toBe(1)
  expect(posts[0].body).toMatchObject({
    regType: 'someone-else', firstName: 'Asha', completedBy: { firstName: 'Mira', lastName: 'Test', relationship: 'Mother' },
  })
})

test('cancelled and full dates cannot be booked, and the next open one is chosen', async ({ page }) => {
  const { posts, stripe } = await stub(page, [
    day('tue-2027-01-05', { status: 'cancelled', note: 'Back on 12 January.', placesLeft: 8 }),
    day('tue-2027-01-12', { status: 'full', placesLeft: 0 }),
    day('tue-2027-01-19', { placesLeft: 2 }),
  ])
  await openSheet(page)
  const sheet = page.getByRole('dialog')
  await expect(sheet.getByText('Cancelled')).toBeVisible()
  await expect(sheet.getByText('Full', { exact: true })).toBeVisible()
  await expect(sheet.getByText('2 places left')).toBeVisible()
  await expect(sheet.locator('input[value="tue-2027-01-05"]')).toBeDisabled()
  await expect(sheet.getByTestId('booking-summary')).toContainText('19 January')
  await sheet.getByRole('button', { name: /Continue to payment/ }).click()
  await expect.poll(() => stripe.length).toBe(1)
  expect(posts[0]).toEqual({ path: '/api/sessions/hold', body: { id: 'tue-2027-01-19' } })
  const url = new URL(stripe[0])
  expect(`${url.origin}${url.pathname}`).toBe(STRIPE_CONFIG.paymentLinks.dropIn)
  expect(url.searchParams.get('client_reference_id')).toBe(`dropin-tue-2027-01-19-h${HOLD}`)
})

test('if the last place goes while booking, the visitor is told and not sent to pay', async ({ page }) => {
  const { stripe } = await stub(page, [day('tue-2027-01-05', { placesLeft: 1 })], { status: 409, json: { ok: false, status: 'full', error: 'Sorry, that class has just filled up.' } })
  await openSheet(page)
  await page.getByRole('button', { name: /Continue to payment/ }).click()
  await expect(page.getByRole('alert')).toContainText('just filled up')
  expect(stripe).toHaveLength(0)
})

test('when no date can be booked, WhatsApp is offered instead of payment', async ({ page }) => {
  await stub(page, ['05', '12', '19'].map((d) => day(`tue-2027-01-${d}`, { status: 'cancelled' })))
  await openSheet(page)
  await expect(page.getByRole('link', { name: 'Book on WhatsApp' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Continue to payment/ })).toHaveCount(0)
})

test('pages show the next class that is on, and the calendar file holds that class only', async ({ page }) => {
  await stub(page, [day('tue-2027-01-05', { status: 'cancelled', note: 'Back on 12 January.' })])
  await page.goto('/classes')
  await expect(page.getByText('No class on Tue 5 Jan. Back on 12 January.').first()).toBeVisible()
  await expect(page.getByText(/Next class Tue 12 Jan|Next class Tue, 12 Jan/).first()).toBeVisible()
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Add to calendar' }).first().click()])
  const text = await (await file.createReadStream()).toArray().then((c) => Buffer.concat(c).toString())
  expect(text).toContain('DTSTART;TZID=Europe/London:20270112T183000')
  expect(text.split('BEGIN:VEVENT')[1]).not.toContain('RRULE')
})

test('the confirmation still names the class when the reference carries a held place', async ({ page }) => {
  await stub(page, null)
  await page.goto(`/?checkout=success&utm_content=dropin-tue-2027-01-05-h${HOLD}`)
  await expect(page.getByRole('status').first()).toContainText('Your class: Tuesday 5 January')
})
