import { defineConfig } from '@playwright/test';

const port = Number(process.env.FIELDBOOK_BROWSER_PORT ?? 4137);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid FIELDBOOK_BROWSER_PORT.');
const origin = 'http://127.0.0.1:' + port;

export default defineConfig({
  testDir: './browser',
  use: { baseURL: origin },
  webServer: {
    command: 'npm run dev -- --port ' + port + ' --strictPort',
    url: origin,
    reuseExistingServer: !process.env.CI && !process.env.FIELDBOOK_BROWSER_PORT,
  },
});
