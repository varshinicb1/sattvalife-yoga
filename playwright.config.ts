import { defineConfig, devices } from '@playwright/test'

/**
 * Smoke tests against the production build (`vite preview`).
 * Run with `npm run test:e2e` (builds first). Stripe and the CMS Worker are
 * stubbed inside the tests, so nothing here touches the network.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    // A service worker would fetch past page.route, and reach the live site.
    serviceWorkers: 'block',
    baseURL: 'http://localhost:4173',
    trace: 'off',
  },
  projects: [
    { name: 'phone', use: { ...devices['iPhone 13'], browserName: 'chromium' } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
