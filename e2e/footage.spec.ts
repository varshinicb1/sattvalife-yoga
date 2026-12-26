import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route(/workers\.dev/, (route) => route.abort())
})

test('people who prefer less motion get the still picture and no video download', async ({ page }) => {
  const videos: string[] = []
  page.on('request', (req) => req.url().endsWith('.mp4') && videos.push(req.url()))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByAltText('Hands unrolling a yoga mat on a wooden floor')).toBeVisible()
  await page.waitForLoadState('networkidle')
  await expect(page.locator('video')).toHaveCount(0)
  expect(videos).toEqual([])
})

test('the first-screen footage is silent and can be paused', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const hero = page.locator('main section').first()
  const video = hero.locator('video')
  await expect(video).toHaveCount(1)
  expect(await video.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true)
  await hero.getByRole('button', { name: 'Pause the background video' }).click()
  await expect(hero.getByRole('button', { name: 'Play the background video' })).toBeVisible()
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true)
})
