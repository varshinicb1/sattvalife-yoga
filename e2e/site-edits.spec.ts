import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { CLASSES, COURSES, FAQS, REVIEWS, SERVICES, TIMETABLE } from '../src/data/content'
import { PHOTOS } from '../src/data/photos'
import { BLOCKS } from '../src/lib/editable'
import { conform } from '../src/lib/conform'

/** What the studio saves on its admin page shows on the website, and nothing it saves can break a page. */

const CMS = /sattvalife-cms\.cbvarshini1\.workers\.dev/
type Edits = { content?: Record<string, unknown>; photos?: Record<string, unknown> }

async function stub(page: Page, { site, blog, settings }: { site?: Edits; blog?: unknown[]; settings?: object }) {
  await page.route(CMS, (route) => {
    const { pathname } = new URL(route.request().url())
    const json = { '/api/site': site, '/api/blog': blog, '/api/settings': settings }[pathname]
    return json ? route.fulfill({ json }) : route.abort()
  })
}

const wedOpen = {
  TIMETABLE: { ...TIMETABLE, venues: TIMETABLE.venues.map((v) => (v.id === 'wed' ? { ...v, start: '18:15', end: '19:15', firstDate: '2027-01-13' } : v)) },
  CLASSES: CLASSES.map((c) => (c.id === 'wed' ? { ...c, name: 'Midweek Flow', price: 10 } : c)),
  COURSES: COURSES.map((c) => (c.id === 'dropIn' ? { ...c, price: 12 } : c)),
}

test('text, photo and contact changes replace the built-in ones', async ({ page }) => {
  await stub(page, {
    site: {
      content: {
        BRAND: { name: 'Sattvalife Yoga', tagline: 'A new line from the studio', location: 'Leicester, UK', copyright: 'Sattvalife Yoga' },
        CONTACT: { whatsapp: '+44 7700 900123' },
        FAQS: [{ q: 'Is there parking?', a: 'Yes, outside the hall.' }],
      },
      photos: {
        heroPortrait: { src: '/images/opt/garden-1-500.webp', alt: 'The garden class' },
        homeMat: { src: '/images/opt/garden-2-500.webp', alt: 'A pose on the lawn' },
        roomBowls: { src: '/images/opt/garden-3-500.webp', alt: 'The studio bowls' },
      },
    },
    settings: { whatsappNumber: '+44 7000 000000' },
  })
  await page.goto('/')
  await expect(page.getByText('A new line from the studio')).toBeVisible()
  await expect(page.getByRole('img', { name: 'The garden class' })).toHaveAttribute('src', '/images/opt/garden-1-500.webp')
  // What was drawn for the replaced pictures goes with them: the late sunlight, the loop and the bowls to tap
  await expect(page.locator('img[src*="morning"], source[srcset*="morning"]')).toHaveCount(0)
  await expect(page.getByRole('img', { name: 'The studio bowls' })).toBeAttached()
  await expect(page.getByRole('button', { name: 'Ring the large bowl' })).toHaveCount(0)
  await expect(page.locator('video[src*="mat-"], video source[src*="mat-"]')).toHaveCount(0)
  await expect(page.locator('a[href*="wa.me/447700900123"]').first()).toBeAttached()
  await expect(page.locator('a[href*="wa.me/447000000000"]')).toHaveCount(0)
})

test('a new start date, time and price reach the timetable, booking and search markup', async ({ page }) => {
  await stub(page, { site: { content: wedOpen } })
  await page.goto('/classes')
  const wed = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Midweek Flow', exact: true }) })
  await expect(wed).toContainText('Wednesdays, 6:15pm to 7:15pm')
  await expect(wed).toContainText('£12')
  const markup = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
  expect(markup.openingHoursSpecification.map((o: { dayOfWeek: string; opens: string }) => `${o.dayOfWeek} ${o.opens}`)).toEqual(['Tuesday 18:30', 'Wednesday 18:15'])

  await wed.getByRole('button', { name: 'Book a Session' }).click()
  await expect(page.locator('input[name="session"][value="wed-2027-01-13"]')).toBeAttached()
  await expect(page.locator('input[name="session"][value="wed-2027-01-06"]')).toHaveCount(0)
})

test('a class with its own price is sold through its own link, or on WhatsApp until it has one', async ({ page }) => {
  const classes = (paymentLink: string) => CLASSES.map((c) => (c.id === 'wed' ? { ...c, price: 12.5, ownPrice: true, paymentLink } : c))
  const open = async (paymentLink: string) => {
    await page.unrouteAll()
    await stub(page, { site: { content: { ...wedOpen, CLASSES: classes(paymentLink) } }, settings: { stripePaymentLinkDropIn: 'https://buy.stripe.com/madeUpDropIn' } })
    await page.goto('/classes')
    await expect(page.getByRole('article').filter({ hasText: 'Thurnby' })).toContainText('£12.50')
    await page.getByRole('article').filter({ hasText: 'Thurnby' }).getByRole('button', { name: 'Book a Session' }).click()
  }
  const sheet = page.getByRole('dialog')
  let paid = ''
  await page.route(/buy\.stripe\.com/, (route) => { paid = route.request().url(); return route.fulfill({ body: 'Stripe' }) })

  await open('')
  await expect(sheet.getByRole('link', { name: /WhatsApp/ }).first()).toBeVisible()
  await expect(sheet.getByRole('button', { name: /Continue to payment/ })).toHaveCount(0)
  // Another class in the same sheet keeps the drop-in price and link
  await sheet.locator('input[name="session"][value^="tue-"]').first().check({ force: true })
  await expect(sheet.getByRole('button', { name: 'Continue to payment, £12', exact: true })).toBeVisible()

  await open('https://buy.stripe.com/madeUpThurnby')
  await page.route(/buy\.stripe\.com/, (route) => { paid = route.request().url(); return route.fulfill({ body: 'Stripe' }) })
  await sheet.getByRole('button', { name: 'Continue to payment, £12.50' }).click()
  await expect.poll(() => paid).toContain('/madeUpThurnby?client_reference_id=dropin-wed-2027-01-13')
})

test('nothing that says "coming soon" is left once a class has a start date', async ({ page }) => {
  const venues = TIMETABLE.venues.map((v) => (v.id === 'wed' ? { ...v, firstDate: '2027-01-13' } : v))
  await stub(page, { site: { content: { TIMETABLE: { ...TIMETABLE, venues }, CLASSES: CLASSES.map((c) => (c.id === 'wed' ? { ...c, price: 10 } : c)) } } })
  await page.goto('/classes')
  await expect(page.getByRole('article').filter({ hasText: 'Thurnby' })).toContainText('13 Jan')
  await expect(page.locator('main')).not.toContainText(/confirming|to be confirmed|once the start date/i)
})

test('changes are remembered for the next visit, and undone ones disappear', async ({ page }) => {
  const line = page.getByText('Remembered line')
  await stub(page, { site: { content: { BRAND: { tagline: 'Remembered line' } } } })
  await page.goto('/')
  await expect(line).toBeVisible()

  await page.unrouteAll()
  await page.route(CMS, (route) => route.abort())
  await page.reload()
  await expect(line).toBeVisible()

  await page.unrouteAll()
  await stub(page, { site: { content: {} } })
  await page.reload()
  await expect(line).toHaveCount(0)
})

test('new posts appear, edited ones replace the original and hidden ones go', async ({ page }) => {
  await stub(page, {
    blog: [
      { slug: 'winter-breathing', title: 'Winter breathing', excerpt: 'Short.', content: 'One.\n\nTwo.', date: '2026-12-20', image: '', tags: ['Breath'], author: 'Amisha Soni' },
      { slug: 'yoga-and-meditation', hidden: true },
    ],
  })
  await page.goto('/blog')
  await expect(page.getByRole('heading', { name: 'Winter breathing' })).toBeVisible()
  await expect(page.locator('main a[href="/blog/yoga-and-meditation"]')).toHaveCount(0)
  await expect(page.locator('main a[href="/blog/3-quick-yoga-asanas-for-back-pain"]').first()).toBeVisible()
})

test('a service can be changed, added and opened', async ({ page }) => {
  const [first, ...rest] = SERVICES
  const added = { ...first, slug: 'family-wellness', name: 'Family Wellness', page: { ...first.page!, title: 'Move as a family', notes: [] } }
  // Already asked, so the newsletter card cannot slide over the link being clicked
  await page.addInitScript(() => localStorage.setItem('sattvalife_newsletter_prompt', 'dismissed'))
  await stub(page, { site: { content: { SERVICES: [{ ...first, name: 'One to One' }, ...rest, added] } } })
  await page.goto('/services')
  await expect(page.getByRole('heading', { name: 'One to One' })).toBeVisible()
  await page.locator('main a[href="/services/family-wellness"]').first().click()
  await expect(page.getByRole('heading', { name: 'Move as a family', level: 1 })).toBeVisible()
  await expect(page).toHaveTitle('Family Wellness | Sattvalife Yoga, Leicester')
  // Links and lists that only some services have survive an edit.
  await page.goto('/services/group-wellness')
  await expect(page.getByRole('link', { name: 'See days and times' })).toBeVisible()
})

test('damaged changes never break a page', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await stub(page, {
    site: {
      content: {
        BRAND: 'not an object', FAQS: [], REVIEWS: [null, 4], VINYASA: { pillars: 'x' }, COURSES: [{ id: 'dropIn', price: null }], INSTRUCTORS: [{ name: 'New teacher' }],
        SERVICES: [{ ...SERVICES[0], photo: 'nope' }, { slug: '../x', name: 'Bad', summary: 's', photo: 'nope' }],
        CLASSES: [{ ...CLASSES[0], venueId: 'gone' }], TIMETABLE: { venues: [{ ...TIMETABLE.venues[0], start: '25:00' }] }, NOT_A_BLOCK: {},
      },
      photos: { heroPortrait: { src: 'javascript:1' }, unknown: { src: '/x.png' }, classTue: null },
    },
  })
  for (const path of ['/', '/classes', '/teachers', '/checkout', '/contact', '/reviews', '/registration', '/services', '/services/individual-wellness']) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await expect(page.locator('h1')).toBeVisible()
  }
  await page.goto('/classes')
  await expect(page.getByText('Tuesdays, 6:30pm to 7:30pm').first()).toBeVisible()
  await expect(page.locator('[href^="javascript"]')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('conform keeps good entries, drops bad ones and allows optional fields', () => {
  const lookup = { photos: Object.keys(PHOTOS), venues: ['tue'] }
  expect(conform(FAQS, [{ q: 'a', a: 'b', extra: 1 }, { q: 'only a question' }], lookup)).toEqual([{ q: 'a', a: 'b' }])
  expect(conform(REVIEWS, [{ author: 'A', rating: 5, text: 'T' }], lookup)).toEqual([{ author: 'A', rating: 5, text: 'T' }])
  expect(conform(FAQS, [], lookup)).toBeUndefined()
  const built = [{ slug: 'a', name: 'A', page: { notes: ['x'] } }, { slug: 'b', name: 'B' }]
  expect(conform(built, [{ slug: 'b', name: 'B' }, { slug: 'a', name: 'A', page: { notes: [] } }], lookup)).toEqual([{ slug: 'b', name: 'B' }, { slug: 'a', name: 'A', page: { notes: [] } }])
  expect(conform(built, built, lookup)).toEqual(built)
  // An entry added and never filled in does not show as an empty card.
  const cards = [{ title: 'a', list: [{ text: 'b' }] }]
  expect(conform(cards, [...cards, { title: '', list: [{ text: '' }] }, { title: 'New', list: [{ text: '' }] }], lookup)).toEqual([...cards, { title: 'New', list: [] }])
  expect(conform({ to: '/a' }, { to: '//evil.example' }, lookup)).toEqual({ to: '/a' })
})

test('every built-in block passes its own check unchanged', () => {
  const lookup = { photos: Object.keys(PHOTOS), venues: TIMETABLE.venues.map((v) => v.id) }
  for (const [name, block] of Object.entries(BLOCKS)) expect(conform(block, block, lookup), name).toEqual(block)
})

test('/editable.json lists every block the admin page can change', () => {
  const file = JSON.parse(readFileSync('dist/editable.json', 'utf8'))
  const keys = file.sections.map((s: { key: string }) => s.key)
  expect(keys).toEqual(expect.arrayContaining(['BRAND', 'FAQS', 'REVIEWS', 'SOCIALS']))
  expect(keys).not.toContain('TIMETABLE')
  expect(Object.keys(file.photos)).toEqual(Object.keys(PHOTOS))
  expect(file.timetable.venues).toHaveLength(TIMETABLE.venues.length)
})
