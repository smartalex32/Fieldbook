import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: '*.browser.spec.mjs',
  workers: 1,
  timeout: 120_000,
  use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } },
  outputDir: '../platform-test-results/browser',
});
