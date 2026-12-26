import { expect, test } from '@playwright/test'

test('feedback is sent as feedback, with the choices in the message', async ({ page }) => {
  let sent: Record<string, string> | undefined
  await page.route(/sattvalife-cms\.cbvarshini1\.workers\.dev/, (route) => {
    if (!route.request().url().endsWith('/api/contact')) return route.abort()
    sent = route.request().postDataJSON()
    return route.fulfill({ json: { ok: true } })
  })
  await page.goto('/reviews')
  await page.getByRole('link', { name: 'Send us private feedback' }).click()
  await expect(page).toHaveURL('/feedback')
  const form = page.locator('main form')
  await form.getByLabel('First name').fill('Asha')
  await form.getByLabel('Email').fill('asha@example.com')
  await form.getByLabel(/What is it about/).selectOption('Weekly classes')
  await form.getByLabel('Loved it').check()
  await form.getByLabel(/What did you enjoy/).fill('The slow start.')
  await form.getByRole('button', { name: 'Send feedback' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Thank you' })).toBeVisible()
  expect(sent).toMatchObject({ type: 'feedback', firstName: 'Asha', email: 'asha@example.com', message: 'About: Weekly classes\nHow was it: Loved it\nThe slow start.' })
})
