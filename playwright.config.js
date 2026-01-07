// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * Playwright configuration for dark mode testing
 * @see https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    // Base URL for all tests - Jekyll serves on port 4000 by default
    baseURL: process.env.BASE_URL || 'http://localhost:4000',
    trace: 'on-first-retry',
  },
  // Only test Chromium by default (matches CI behavior)
  // To test other browsers: npx playwright test --project=firefox
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  // Run Jekyll server before starting the tests
  webServer: {
    command: 'bundle exec jekyll serve --port 4000',
    url: 'http://localhost:4000',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000, // Jekyll can take a while to build
  },
});
