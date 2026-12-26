import { expect, test } from '@playwright/test'
import { ROOMS } from '../src/data/content'

test.beforeEach(async ({ page }) => {
  await page.route(/workers\.dev/, (route) => route.abort())
})

test('people who prefer less motion get the still picture and no video download', async ({ page }) => {
  const videos: string[] = []
  page.on('request', (req) => req.url().endsWith('.mp4') && videos.push(req.url()))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByAltText('Hands unrolling a yoga mat on a wooden floor').scrollIntoViewIfNeeded()
  await page.waitForLoadState('networkidle')
  await expect(page.locator('video')).toHaveCount(0)
  expect(videos).toEqual([])
})

test('the footage on the home page is silent and can be paused', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const section = page.getByRole('region', { name: 'Back, belly and breath' })
  const video = section.locator('video')
  await expect(video).toHaveCount(1)
  expect(await video.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true)
  await section.getByRole('button', { name: 'Pause the background video' }).click()
  await expect(section.getByRole('button', { name: 'Play the background video' })).toBeVisible()
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true)
})

test('the breathing section the owner took off the home page stays off', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: ROOMS.sound.cta }).first()).toBeAttached()
  await expect(page.getByText(/breathe in/i)).toHaveCount(0)
  await expect(page.getByText('Take one breath with us')).toHaveCount(0)
})

test('nothing sounds until a bowl is rung, and every bowl can be tapped', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { tones: number }
    w.tones = 0
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (when) {
      w.tones++
      return start.call(this, when)
    }
  })
  const tones = () => page.evaluate(() => (window as unknown as { tones: number }).tones)
  await page.goto('/')
  const room = page.getByRole('region', { name: ROOMS.sound.title })
  await room.scrollIntoViewIfNeeded()
  expect(await tones()).toBe(0)
  await room.getByRole('button', { name: ROOMS.sound.cta, exact: true }).click()
  let before = await tones()
  expect(before).toBeGreaterThan(0)
  for (const bowl of await room.getByRole('button', { name: /^Ring the .* bowl/ }).all()) {
    if (!(await bowl.isVisible())) continue
    await bowl.click()
    const after = await tones()
    expect(after).toBeGreaterThan(before)
    before = after
  }
})
