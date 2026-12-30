import { expect, test } from '@playwright/test';
import ethics from '../src/courses/engineering-ethics/course.js';
import { openCourseUnits } from './fixtures/course-navigation.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

const base = '/#course/engineering-ethics/';
const units = ethics.curriculum.flatMap(group => group.units);
const lessonHeading = page => page.getByRole('main').getByRole('heading', { level: 1 });
checkCoursePictures(ethics);
const pageWidth = page => page.evaluate(() => document.documentElement.scrollWidth);

for (const width of [320, 390, 1280]) {
  for (const theme of ['light', 'dark']) {
    test(`release evidence and decision controls at ${width}px in ${theme}`, async ({ browser, browserName, baseURL }) => {
      const mobile = width < 1280;
      const page = await browser.newPage({
        baseURL, viewport: { width, height: 850 }, isMobile: mobile, hasTouch: mobile,
        colorScheme: theme, reducedMotion: 'reduce',
      });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const activate = (control, key = 'Enter') => mobile ? control.tap() : control.press(key);

      try {
        await page.goto(base + 'safety-release-decisions');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        const lab = page.getByRole('region', { name: 'Release evidence rehearsal' });
        const evidence = lab.getByRole('combobox', { name: 'Release evidence' });
        const boundary = lab.getByRole('checkbox', { name: 'Staffed boundary enforceable' });
        const signOff = lab.getByRole('checkbox', { name: 'Duty lead sign-off recorded' });
        const readout = lab.locator('[aria-live="polite"]');
        await expect(readout).toContainText('Hold the change');
        await expect(signOff).toBeDisabled();
        await expect.poll(() => pageWidth(page)).toBe(width);

        await evidence.selectOption('staffed');
        await expect(readout).toContainText('The change could still reach an unstaffed landing');
        await expect(signOff).toBeDisabled();
        if (mobile) {
          for (const target of [evidence, boundary.locator('..'), signOff.locator('..')]) {
            expect((await target.boundingBox()).height).toBeGreaterThanOrEqual(44);
          }
          await activate(boundary.locator('..'));
        } else {
          await evidence.focus();
          await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
          await expect(boundary).toBeFocused();
          await activate(boundary, 'Space');
          await expect(boundary).toBeFocused();
        }
        await expect(readout).toContainText('Ready for an authority review');
        await activate(mobile ? signOff.locator('..') : signOff, 'Space');
        await expect(readout).toContainText('Proceed within the staffed scope');
        await activate(mobile ? boundary.locator('..') : boundary, 'Space');
        await expect(readout).toContainText('Hold the change');
        await expect(signOff).toBeDisabled();
        await expect(signOff).not.toBeChecked();
        await activate(mobile ? boundary.locator('..') : boundary, 'Space');
        await expect(readout).toContainText('Ready for an authority review');
        await expect(signOff).toBeEnabled();
        await expect(signOff).not.toBeChecked();
        await activate(mobile ? signOff.locator('..') : signOff, 'Space');
        await expect(readout).toContainText('Proceed within the staffed scope');

        await evidence.selectOption('full');
        await expect(signOff).not.toBeChecked();
        await expect(readout).toContainText('Ready for an authority review');
        if (mobile) await activate(signOff.locator('..'));
        else await signOff.click();
        await expect(readout).toContainText('Proceed within the full verified scope');
        await activate(lab.getByRole('button', { name: 'Reset lab parameters' }));
        await expect(evidence).toHaveValue('open');
        await expect(boundary).not.toBeChecked();
        await expect(signOff).not.toBeChecked();
        await expect(readout).toContainText('Hold the change');
        await expect.poll(() => pageWidth(page)).toBe(width);
        if (width === 320) {
          await page.goto(base + 'coordinate-a-disclosure');
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          await page.locator('.static-illustration').filter({ has: page.getByRole('img', { name: 'Two notices run beside the repair' }) }).getByRole('button', { name: 'Expand diagram' }).tap();
          const dialog = page.getByRole('dialog');
          await expect(dialog.getByRole('img')).toHaveAccessibleDescription(/72 hours where feasible/);
          await dialog.getByRole('button', { name: 'Close expanded diagram' }).tap();
          await expect(dialog).not.toBeVisible();
          await page.goto(base + 'sources');
          await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
          await page.getByText('Verified source inventory', { exact: true }).tap();
          await page.getByText('Curriculum coverage map', { exact: true }).tap();
          const heading = page.getByRole('columnheader', { name: 'Destination' });
          await expect(heading).toBeVisible();
          const fontSize = () => heading.evaluate(el => parseFloat(getComputedStyle(el).fontSize));
          const defaultSize = await fontSize();
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          await expect.poll(fontSize).toBeCloseTo(2 * defaultSize);
          await expect.poll(() => pageWidth(page)).toBe(width);
          await page.getByRole('link', { name: 'safety-release-decisions', exact: true }).first().tap();
          await expect(lessonHeading(page)).toHaveText('Hold or escalate a release');
        }
        expect(errors).toEqual([]);
      } finally {
        await page.close();
      }
    });
  }
}

for (const [width, theme] of [[320, 'dark'], [1280, 'light']]) {
  test(`lesson routes and diagrams are readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    const main = page.getByRole('main');
    for (const { lessons } of units) {
      const [intro, firstPractice] = lessons;
      await page.goto(base + firstPractice.id);
      await expect(lessonHeading(page)).toHaveText(firstPractice.title);
      // Let the lesson's scheduled focus change finish before using the sidebar.
      await page.evaluate(() => new Promise(requestAnimationFrame));
      await (await openCourseUnits(page)).getByRole('link', { name: intro.title, exact: true }).press('Enter');
      await expect(lessonHeading(page)).toHaveText(intro.title);
      await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
      await expect(lessonHeading(page)).toHaveText(firstPractice.title);
    }

    for (const lesson of units.flatMap(unit => unit.lessons)) {
      await page.goto(base + lesson.id);
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await expect(lessonHeading(page)).toHaveText(lesson.title);
      await expect.poll(() => pageWidth(page)).toBe(width);
    }

    for (const [id, name, caption] of [
      ['duties-and-authority', 'Rules reach some people, and the reason reaches everyone', /registered in Ohio/],
      ['preserve-data-integrity', 'Two honest counts, and one hidden gap', /30 were tried/],
      ['coordinate-a-disclosure', 'Two notices run beside the repair', /articles 33 and 34/],
    ]) {
      await page.goto(base + id);
      const image = main.getByRole('img', { name });
      await expect(image).toHaveAccessibleDescription(caption);
      const open = main.locator('.static-illustration').filter({ has: page.getByRole('img', { name }) }).getByRole('button', { name: 'Expand diagram' });
      await open.press('Enter');
      const dialog = main.getByRole('dialog');
      await expect(dialog.getByRole('img', { name })).toHaveAccessibleDescription(caption);
      await dialog.getByRole('button', { name: 'Zoom in on diagram' }).press('Enter');
      const zoom = dialog.getByRole('region', { name: 'Expanded diagram' });
      await zoom.press('End');
      await expect.poll(() => zoom.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
      await page.keyboard.press('Escape');
      await expect(main.getByRole('region', { name: 'Expanded diagram', includeHidden: true })).toHaveCount(0);
      await expect(open).toBeFocused();
    }
  });
}

test('course, practice, reference, Sources and direct capstone are connected', async ({ page }) => {
  const main = page.getByRole('main');
  await page.goto('/#domain/technical-leadership');
  await main.getByRole('link', { name: ethics.title, exact: true }).click();
  await expect(main.getByRole('progressbar')).toHaveAttribute('value', '0');
  await main.getByRole('link', { name: 'Start course' }).click();
  await expect(lessonHeading(page)).toHaveText(units[0].lessons[0].title);
  const glossary = main.getByRole('button', { name: /^public interest$/i }).first();
  await glossary.press('Enter');
  await expect(page.getByRole('tooltip')).toContainText('safety, welfare and rights');
  await page.keyboard.press('Escape');
  await expect(glossary).toBeFocused();
  await main.getByRole('button', { name: 'Mark complete' }).press('Enter');
  await page.reload();
  await expect(main.getByRole('button', { name: 'Completed', exact: true })).toBeVisible();

  const search = page.getByRole('searchbox', { name: 'Search curriculum' });
  await search.fill('Verify how a professional requirement was adopted');
  await page.locator('.lesson-link[href="' + base.slice(1) + 'duties-and-authority"]').click();
  const reveal = main.getByRole('button', { name: 'Reveal answer' }).first();
  await reveal.press('Enter');
  await expect(main.getByRole('button', { name: 'Hide answer' })).toHaveAttribute('aria-expanded', 'true');
  await main.getByRole('button', { name: 'Hide answer' }).press('Enter');
  await expect(reveal).toHaveAttribute('aria-expanded', 'false');

  await page.goto(base + 'reference');
  await expect(main.getByText('Recommend a safety hold', { exact: true })).toBeVisible();
  await page.goto(base + 'sources');
  await main.getByText('Verified source inventory', { exact: true }).press('Enter');
  await expect(main.getByRole('link', { name: 'Official statement' })).toBeVisible();
  await main.getByText('Curriculum coverage map', { exact: true }).press('Enter');
  const safety = main.getByRole('link', { name: 'safety-release-decisions', exact: true }).first();
  await safety.press('Enter');
  await expect(lessonHeading(page)).toHaveText('Hold or escalate a release');

  for (const [from, label, target, title] of [
    ['safety-release-decisions', /record who is exposed/, 'risk-management-decision-analysis/identify-and-record-risks', 'Identify and record risks'],
    ['safety-release-decisions', /quality claim into a testable observation/, 'software-testing-quality-engineering/quality-claims', 'Quality as an observable claim'],
    ['write-and-revisit-a-decision', /reviewable investigation record/, 'root-cause-analysis/write-the-investigation-record', 'Write a reviewable causal account and reopen rule'],
  ]) {
    await page.goto(base + from);
    const refresher = main.getByRole('link', { name: label });
    await expect(refresher).toHaveAttribute('href', '#course/' + target);
    await refresher.press('Enter');
    await expect(lessonHeading(page)).toHaveText(title);
  }
});

for (const assessment of [ethics.capstone, ...units.map(unit => unit.assessment)]) {
  test(`a fresh learner can save and reload ${assessment.title} results at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 850 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    const main = page.getByRole('main');
    await page.goto(base + 'assessment/' + assessment.id);
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    if (assessment === ethics.capstone) {
      await expect(main.getByRole('heading', { name: 'Situation before the decision' })).toBeVisible();
      await expect(main.getByText(/Staff checked 100 replays/)).toBeVisible();
      await expect(main.getByRole('link', { name: 'Write a decision someone can revisit' })).toBeVisible();
    }
    const form = main.locator('.assessment-form');
    const check = form.getByRole('button', { name: 'Check answers' });
    await expect(check).toBeDisabled();
    for (const [index, item] of assessment.questions.entries()) {
      const choices = form.locator('fieldset').nth(index).getByRole('radio');
      await choices.nth(item.correct).press('Space');
    }
    await check.press('Enter');
    const result = `${assessment.questions.length} of ${assessment.questions.length} correct`;
    await expect(form.getByRole('status')).toContainText(result);
    await expect.poll(() => pageWidth(page)).toBe(320);
    await page.reload();
    await expect(form.getByText(`Latest result: ${result}.`)).toBeVisible();
  });
}
