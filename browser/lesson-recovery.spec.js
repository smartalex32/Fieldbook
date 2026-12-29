import { expect, test } from '@playwright/test';

const overview = '/#course/orbital-mechanics-space-systems/overview';
const secondLesson = '/#course/orbital-mechanics-space-systems/gravity-and-state';
const markdown = /\/(?:assets\/LessonMarkdown-[^/]+\.js|src\/components\/lesson\/LessonMarkdown\.jsx)(?:\?.*)?$/;

for (const { width, hasTouch, colorScheme } of [
  { width: 320, hasTouch: true, colorScheme: 'light' },
  { width: 320, hasTouch: true, colorScheme: 'dark' },
  { width: 390, hasTouch: true, colorScheme: 'dark' },
  { width: 1440, hasTouch: false, colorScheme: 'light' },
  { width: 1440, hasTouch: false, colorScheme: 'dark' },
]) {
  test.describe(`lesson recovery at ${width}px in ${colorScheme}`, () => {
    test.use({ viewport: { width, height: 800 }, hasTouch, colorScheme });

    test('can reload the next lesson when its Markdown file is unavailable', async ({ page }) => {
      const main = page.getByRole('main');
      const heading = main.getByRole('heading', { level: 1 });
      const activate = control => hasTouch ? control.tap() : control.press('Enter');
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));

      await page.goto(overview);
      await expect(main.getByRole('progressbar')).toHaveAttribute('value', '0');
      const start = main.getByRole('link', { name: 'Start course' });
      if (hasTouch) await start.tap();
      else await start.click();
      await expect(heading).toHaveText('How can a satellite keep falling?');
      await expect(main.getByRole('button', { name: 'Expand diagram' }).first()).toBeVisible();

      await page.route(markdown, route => route.fulfill({ status: 404, body: 'Not found' }));
      const [response] = await Promise.all([
        page.waitForResponse(response => markdown.test(response.url())),
        activate(main.getByRole('link', { name: 'Next lesson' })),
      ]);
      expect(response.status()).toBe(404);
      await expect(page).toHaveURL(secondLesson);
      await expect(main.getByRole('alert')).toContainText('This lesson could not load.');
      await expect(heading).toHaveText('Gravity and the orbital state');
      await expect(page.getByRole('banner')).toBeVisible();
      await page.addStyleTag({ content: 'html { font-size: 150% }' });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

      if (hasTouch) {
        await page.getByRole('button', { name: 'Open navigation' }).tap();
        await expect(page.getByRole('dialog', { name: 'Course navigation' })).toBeVisible();
        await page.getByRole('button', { name: 'Close navigation' }).tap();
      }

      await page.unroute(markdown);
      await Promise.all([
        page.waitForEvent('domcontentloaded'),
        activate(main.getByRole('button', { name: 'Reload lesson' })),
      ]);
      await expect(page).toHaveURL(secondLesson);
      await expect(main.getByRole('alert')).toHaveCount(0);
      await expect(heading).toHaveText('Gravity and the orbital state');
      await expect(main.getByText('Two spacecraft at the same position', { exact: false })).toBeVisible();
      await expect(main.getByRole('button', { name: 'Expand diagram' }).first()).toBeVisible();

      await page.goto(overview);
      await expect(main.getByRole('progressbar')).toHaveAttribute('value', '1');
      await expect(main.getByRole('link', { name: 'Resume learning' })).toHaveAttribute('href', secondLesson.slice(1));
      expect(errors).toEqual([]);
    });
  });
}
