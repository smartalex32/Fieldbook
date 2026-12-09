import { expect, test } from '@playwright/test';

const base = '/#course/technical-writing-communication/';
const capstone = base + 'assessment/parkline-decision-packet';

async function enlargeText(page) {
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
}

test('the direct Parkline capstone links its evidence before the scored questions', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto(capstone);
  await enlargeText(page);
  const main = page.getByRole('main');
  const project = main.locator('section').filter({ has: page.getByRole('heading', { name: 'Project', exact: true }) });
  await expect(project.getByRole('heading', { name: 'Evidence to include' })).toBeVisible();
  await expect(project.getByRole('heading', { name: 'Check your decisions' })).toBeVisible();
  await expect(project.getByRole('radio')).toHaveCount(0);
  await expect(main.getByRole('radio')).toHaveCount(9);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  for (const [label, title] of [
    [/Requirement REC-01 and verification method V-01/, 'Parkline requirement handoff'],
    [/B1, Q1 and Q2 observation ledger/, 'V-01 observation ledger for REC-01'],
    [/Bench report BR-01/, 'Bench report BR-01'],
    [/Architecture decision record ADR-07/, 'From meeting note to ADR-07'],
    [/Proposal P-02/, 'Proposal P-02 to the operations sponsor'],
  ]) {
    await project.getByRole('link', { name: label }).press('Enter');
    await expect(main.getByRole('heading', { name: title, exact: true })).toBeVisible();
    await page.goBack();
    await expect(main.getByRole('heading', { name: 'Capstone: Parkline decision packet' })).toBeVisible();
  }
});

for (const width of [320, 1280]) {
  test(`Parkline worked examples compare original and revised passages at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme: width === 320 ? 'dark' : 'light', reducedMotion: 'reduce' });
    for (const id of [
      'audience-and-explanations', 'constructive-review', 'requirements-handoff', 'evidence-diagrams',
      'reports-and-uncertainty', 'pilot-proposal', 'decision-presentation',
    ]) {
      await page.goto(base + id);
      await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
      const pair = page.locator('.worked-comparison');
      await expect(pair.getByRole('heading', { level: 4 })).toHaveCount(2);
      await expect(pair.getByRole('heading', { level: 4 }).first()).toHaveText(/^(Original|Weak)/);
      const placement = () => pair.evaluate(element => {
        const [original, revision] = [...element.children].map(panel => panel.getBoundingClientRect());
        return { sideBySide: original.top === revision.top && original.right <= revision.left,
          inReadingOrder: original.bottom <= revision.top, pageWidth: document.documentElement.scrollWidth };
      });
      await expect.poll(placement).toEqual({ sideBySide: width === 1280, inReadingOrder: width === 320, pageWidth: width });
      await enlargeText(page);
      await expect.poll(placement).toEqual({ sideBySide: false, inReadingOrder: true, pageWidth: width });
    }
  });
}

for (const width of [320, 390, 1280]) {
  for (const theme of ['light', 'dark']) {
    test(`the checked Parkline comparison keeps the passages in order at ${width}px in ${theme}`, async ({ browser, baseURL }) => {
      const isMobile = width < 1280;
      const page = await browser.newPage({
        baseURL,
        viewport: { width, height: 800 },
        isMobile,
        hasTouch: isMobile,
        colorScheme: theme,
        reducedMotion: 'reduce',
      });
      try {
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(base + 'revision-lab');
        const lab = page.getByRole('region', { name: 'Parkline claim revision' });
        const choice = lab.getByRole('radio', { name: /In the matched normal-load pair/ });
        const check = lab.getByRole('button', { name: 'Check revision' });
        const feedback = lab.getByRole('status');
        await expect(feedback).toBeEmpty();
        await expect(lab.getByRole('heading', { name: 'Original claim' })).toBeVisible();
        if (isMobile) {
          await choice.locator('..').tap();
          await check.tap();
        } else {
          await choice.press('Space');
          await check.press('Enter');
          await expect(check).toBeFocused();
        }

        const comparison = feedback.locator('.parkline-comparison');
        await expect(comparison.getByText('Verifier’s decision.', { exact: true })).toBeVisible();
        await expect(comparison.getByRole('heading')).toHaveText([
          'Original claim', 'Your revision', 'Example for this reader',
        ]);
        await expect(comparison).toContainText('They include the baseline’s restoration-triggered harness re-send');
        const placements = () => comparison.evaluate(container => {
          const [task, pair, example] = container.children;
          const [original, revision] = pair.children;
          const taskBox = task.getBoundingClientRect();
          const { top, right, bottom } = original.getBoundingClientRect();
          const revisionBox = revision.getBoundingClientRect();
          const exampleBox = example.getBoundingClientRect();
          return {
            taskAbove: taskBox.bottom <= top,
            sideBySide: top === revisionBox.top && right <= revisionBox.left,
            stacked: bottom <= revisionBox.top,
            exampleBelow: exampleBox.top >= Math.max(bottom, revisionBox.bottom),
            pageWidth: document.documentElement.scrollWidth,
          };
        });
        await expect.poll(placements).toEqual({
          taskAbove: true, sideBySide: !isMobile, stacked: isMobile, exampleBelow: true, pageWidth: width,
        });
        await enlargeText(page);
        await expect.poll(placements).toEqual({
          taskAbove: true, sideBySide: false, stacked: true, exampleBelow: true, pageWidth: width,
        });
        await lab.getByRole('combobox', { name: 'Reader', exact: true }).selectOption('sponsor');
        await expect(feedback).toBeEmpty();
        await expect(check).toBeDisabled();
        expect(errors).toEqual([]);
      } finally {
        await page.close();
      }
    });
  }
}
