const { defineConfig } = require('@playwright/test');

const baseURL = process.env.TEST_URL || 'http://127.0.0.1:3000';
const isLocal = !process.env.TEST_URL;

module.exports = defineConfig({
  testDir: './tests',
  timeout: process.env.TEST_AI === '1' ? 120000 : 45000,
  expect: {
    timeout: 15000,
  },
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['json', { outputFile: 'test-results/results.json' }],
    ['html', { open: 'never' }],
  ],
  use: {
    baseURL,
    channel: process.env.PW_CHANNEL || undefined,
    headless: true,
    viewport: { width: 1280, height: 800 },
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  webServer: isLocal
    ? {
        command: 'node server.js',
        url: 'http://127.0.0.1:3000',
        reuseExistingServer: !process.env.CI,
        timeout: 15000,
      }
    : undefined,
});
