// @ts-check
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',

  // Daraz is a heavy site, so allow generous time
  timeout: 90 * 1000,
  expect: { timeout: 15 * 1000 },

  // Run one test at a time to avoid being blocked by the site
  fullyParallel: false,
  workers: 1,
  retries: 1,

  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: 'https://www.daraz.pk',
    headless: false,
    actionTimeout: 15 * 1000,
    navigationTimeout: 60 * 1000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } },
    },
  ],
});