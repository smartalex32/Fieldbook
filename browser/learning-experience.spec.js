import { expect, test } from '@playwright/test';
import { examDomains } from '../src/courses/security-plus/content/exam.js';

test('lesson card paragraphs use the available reading width on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });

  async function expectParagraphToFillContainer(paragraph) {
    await expect(paragraph).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const unusedWidth = await paragraph.evaluate(element => {
      const parent = element.parentElement;
      const { paddingLeft, paddingRight } = getComputedStyle(parent);
      const availableWidth = parent.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
      return Math.abs(availableWidth - element.getBoundingClientRect().width);
    });
    expect(unusedWidth).toBeLessThanOrEqual(1);
  }

  await page.goto('/#course/human-computer-interaction/ux-perception-gestalt-attention');
  const grouping = page.locator('#concepts article').filter({
    has: page.getByRole('heading', { name: 'Grouping changes what belongs together', exact: true }),
  });
  await expectParagraphToFillContainer(grouping.locator('p').first());

  const practice = page.locator('#practice .practice-question').first();
  await practice.getByRole('button', { name: 'Reveal answer' }).click();
  await expectParagraphToFillContainer(practice.locator('.practice-answer p').first());

  await page.goto('/#course/radar/what-is-radar');
  const radar = page.locator('#concepts article').filter({
    has: page.getByRole('heading', { name: 'Send, receive, measure', exact: true }),
  });
  await expectParagraphToFillContainer(radar.locator('p').first());
});

for (const width of [320, 1280]) {
  for (const theme of ['light', 'dark']) {
    test(`shared learning pages fit at ${width}px in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.emulateMedia({ colorScheme: theme });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const main = page.getByRole('main');
      const fits = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await main.getByRole('link', { name: 'Browse by domain' }).press('Enter');
      await expect(main.getByRole('heading', { name: 'Cloud, DevOps & Infrastructure' })).toBeVisible();
      await expect(page.getByText(/learning path/i)).toHaveCount(0);
      await fits();
      await main.getByRole('link', { name: 'Cloud, DevOps & Infrastructure' }).press('Enter');
      await expect(main.getByRole('link', { name: 'Containerization', exact: true })).toBeVisible();
      await fits();

      for (const id of ['radar', 'containerization', 'ai-ml', 'security-plus']) {
        await page.goto('/#course/' + id + '/overview');
        await expect(main.getByRole('heading', { name: 'What you’ll learn' })).toBeVisible();
        await expect(main.getByText('Estimated study time')).toBeVisible();
        await main.getByRole('link', { name: 'Browse curriculum' }).press('Enter');
        await expect(main.locator('#curriculum')).toBeFocused();
        await expect(main.locator('#curriculum')).toHaveCSS('outline-style', 'solid');
        await fits();
      }

      await page.goto('/#course/containerization/overview');
      await main.getByRole('link', { name: /Optional security refresher/ }).click();
      await expect(page).toHaveURL(/security-plus\/network-and-system-primer$/);
      await page.goto('/#course/radar/reference');
      await expect(main.getByRole('heading', { name: 'Equations' })).toBeVisible();
      await expect(main.locator('math')).not.toHaveCount(0);
      const search = main.getByRole('searchbox', { name: 'Search the glossary' });
      await search.fill('matched filtering');
      await expect(main.getByText('Matched filter', { exact: false }).first()).toBeVisible();
      await search.fill('no-such-term-1234');
      await expect(main.getByText('No matching terms.')).toBeVisible();
      await fits();

      await page.goto('/#course/radar/assessment/radar-observation-review');
      await expect(main.getByRole('heading', { name: 'Evidence to include' })).toBeVisible();
      await expect(main.getByRole('button', { name: 'Check answers' })).toBeDisabled();
      await fits();
      for (const [id, title] of [
        ['radar/how-an-echo-measures-distance', 'Takeaways'],
        ['ai-ml/foundations-sup-framing', 'Check the prediction plan'],
        ['security-plus/practice-exam', 'Mixed-domain practice exam'],
        ['containerization/compose-a-stack', 'Engineering applications'],
      ]) {
        await page.goto('/#course/' + id);
        await expect(main.getByRole('heading', { name: title, exact: true })).toBeVisible();
        await fits();
      }
      expect(errors).toEqual([]);
    });
  }
}

test('resume and optional assessment results survive reload independently of completion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#course/ai-ml/overview');
  const main = page.getByRole('main');
  await main.getByRole('link', { name: 'Start course' }).click();
  await expect(page).toHaveURL(/foundations-sup-framing$/);
  const check = main.locator('#knowledge-check');
  await main.getByRole('button', { name: 'Knowledge check', exact: true }).press('Enter');
  await expect(check).toBeFocused();
  await check.getByRole('radio', { name: 'A repair code entered after the fault' }).check();
  await check.getByRole('radio', { name: 'The training loss of the new model alone' }).check();
  await check.getByRole('button', { name: 'Check answers' }).press('Enter');
  await expect(check.getByRole('status')).toHaveText('1 of 2 correct.');
  await expect(check.getByRole('status')).toBeFocused();
  await expect(check.getByText(/A shared test set/)).toBeVisible();
  await expect(main.getByRole('button', { name: 'Mark complete' })).toBeVisible();
  await page.reload();
  await expect(check.getByText('Latest result: 1 of 2 correct.')).toBeVisible();
  await main.getByRole('button', { name: 'Mark complete' }).click();
  await page.goto('/#course/ai-ml/overview');
  await expect(main.getByRole('progressbar')).toHaveAttribute('value', '1');
  await main.getByRole('link', { name: 'Resume learning' }).click();
  await expect(page).toHaveURL(/foundations-math-vectors$/);
  const derivation = main.locator('.lesson-disclosure').first();
  await expect(derivation).not.toHaveAttribute('open', '');
  await derivation.locator('summary').press('Enter');
  await expect(derivation.locator('.katex').first()).toBeVisible();
});

test('unit scores appear on the overview and link back to the relevant lesson', async ({ page }) => {
  await page.goto('/#course/containerization/assessment/pages-local-check');
  const form = page.getByRole('main').locator('form');
  for (const fieldset of await form.locator('fieldset').all()) {
    await fieldset.getByRole('radio').first().check();
  }
  await form.getByRole('button', { name: 'Check answers' }).click();
  await expect(form.getByRole('status')).toHaveText('1 of 3 correct. Review the missed answers and try again to continue.');
  await expect(form.getByRole('link', { name: /Review One local stack/ })).toHaveAttribute('href', /compose-a-stack$/);
  await page.goto('/#course/containerization/overview');
  await expect(page.getByRole('main').getByText('Latest result: 1 / 3')).toBeVisible();
  await expect(page.getByRole('main').getByRole('progressbar')).toHaveAttribute('value', '0');
});

test('Security+ records a submitted practice form separately from objective study', async ({ page }) => {
  const overview = '/#course/security-plus/overview';
  await page.goto('/#course/security-plus/objective-1-1');
  await page.getByRole('button', { name: 'Mark complete' }).click();
  await page.goto(overview);
  const general = page.locator('.reference-list > div').filter({ hasText: examDomains[0].title });
  await expect(general).toContainText('1 of 3 objective lessons completed');
  await expect(general).toContainText('Practice result pending');
  await page.getByRole('link', { name: 'Open the practice exam' }).click();
  await page.getByRole('button', { name: 'Start untimed' }).click();
  await page.getByRole('button', { name: 'Review answers' }).click();
  await page.getByRole('button', { name: 'Submit practice exam' }).click();
  await expect(page.locator('.experiment').getByRole('status')).toContainText('50 unanswered');
  await page.goto(overview);
  await page.reload();
  await expect(general).toContainText('1 of 3 objective lessons completed');
  await expect(general).toContainText('0 of 8 correct on latest practice');
});
