import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './browser',
  use: { baseURL: 'http://127.0.0.1:4137' },
  webServer: {
    command: 'npm run dev -- --port 4137 --strictPort',
    url: 'http://127.0.0.1:4137',
    reuseExistingServer: !process.env.CI,
  },
});
