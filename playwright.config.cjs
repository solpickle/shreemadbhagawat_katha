const fs = require('node:fs');
const { defineConfig } = require('@playwright/test');

const systemChrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const testPort = Number(process.env.PORT) || 4174;

module.exports = defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.cjs',
  fullyParallel: false,
  timeout: 120_000,
  expect: { timeout: 60_000 },
  reporter: 'list',
  workers: process.env.CI ? 2 : 1,
  use: {
    baseURL: `http://127.0.0.1:${testPort}`,
    browserName: 'chromium',
    hasTouch: true,
    launchOptions: process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : (process.platform === 'win32' && fs.existsSync(systemChrome) ? { executablePath: systemChrome } : {}),
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  },
  webServer: {
    command: 'node tests/server.cjs',
    url: `http://127.0.0.1:${testPort}/srimad_bhagavatam_bengali_explorer.html`,
    reuseExistingServer: !process.env.CI,
    timeout: 15_000
  },
  outputDir: 'test-results/mermaid'
});
