// Renders every mockup at desktop and phone widths in both themes.
// Usage (from the repo root): node docs/platform-design/tools/capture.mjs [screen ...]
// Output: docs/platform-design/screenshots/<screen>[--variant]-<viewport>-<theme>.png
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const mockups = join(here, '..', 'mockups');
const out = join(here, '..', 'screenshots');
mkdirSync(out, { recursive: true });

// [file, variant name, query string, full page?]
const shots = [
  ['catalog', '', '', true],
  ['catalog', 'guest', 'user=guest', false],
  ['catalog', 'account-menu', 'menu=open', false],
  ['catalog', 'admin-menu', 'menu=open&user=admin&sync=offline', false],
  ['domain', '', '', true],
  ['course-overview', '', '', true],
  ['sign-in', '', 'user=guest', false],
  ['sign-in', 'error', 'user=guest&state=error', false],
  ['import-progress', '', '', false],
  ['account', '', '', true],
  ['my-learning', '', '', true],
  ['my-learning', 'empty', 'state=empty', true],
  ['paths', '', '', true],
  ['path-detail', '', '', true],
  ['suggest-path', '', '', true],
  ['admin-paths', '', 'user=admin', true],
  ['admin-path-editor', '', 'user=admin', true],
  ['admin-path-editor', 'conflict', 'user=admin&state=conflict', false],
  ['path-detail', 'preview', 'user=admin&state=preview', false],
  ['admin-suggestion', '', 'user=admin', true],
  ['states', '', '', true],
  ['suggest-path', 'sent', 'state=sent', false],
  ['course-overview', 'reset-dialog', 'dialog=reset', false],
  ['admin-path-editor', 'publish-dialog', 'user=admin&dialog=publish', false],
  ['account', 'signout-dialog', 'dialog=signout', false],
  ['sign-in', 'gate', 'user=guest&state=gate&sidebar=none', false],
];
const only = process.argv.slice(2);
const viewports = [['desktop', 1440, 900], ['mobile', 390, 844]];
const browser = await chromium.launch();
for (const [file, variant, query, full] of shots) {
  if (only.length && !only.includes(file)) continue;
  for (const theme of ['light', 'dark']) {
    for (const [vp, width, height] of viewports) {
      const page = await browser.newPage({ viewport: { width, height } });
      const url = pathToFileURL(join(mockups, file + '.html')).href + '?theme=' + theme + '&notes=off' + (query ? '&' + query : '');
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      const name = file + (variant ? '--' + variant : '') + '-' + vp + '-' + theme + '.png';
      await page.screenshot({ path: join(out, name), fullPage: full });
      await page.close();
    }
  }
}
await browser.close();
