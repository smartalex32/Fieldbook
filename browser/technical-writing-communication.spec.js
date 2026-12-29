import { expect, test } from '@playwright/test';
import writing from '../src/courses/technical-writing-communication/course.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';
import { openCourseUnits } from './fixtures/course-navigation.js';

checkCoursePictures(writing);

const base = '/#course/' + writing.id + '/';
const labTitle = 'Parkline claim revision';
const ledgerTitle = 'Parkline observation ledger';

const lessonTitle = page => page.getByRole('main').getByRole('heading', { level: 1 });
const labRegion = page => page.getByRole('region', { name: labTitle, exact: true });
const pageWidth = page => page.evaluate(() => document.documentElement.scrollWidth);

async function setLargeText(page) {
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
}

async function checkLedgerKeyboard(ledger) {
  const position = () => ledger.evaluate(region => region.scrollLeft);
  const scrolls = await ledger.evaluate(region => region.scrollWidth > region.clientWidth);
  if (!scrolls) return;

  await ledger.press('Home');
  await expect.poll(position).toBe(0);
  await ledger.press('ArrowRight');
  await expect.poll(position).toBeGreaterThan(0);
  await ledger.press('End');
  await expect.poll(() => ledger.getByRole('columnheader', { name: 'ID 44' }).evaluate(cell => {
    const region = cell.closest('[role="region"]');
    const frame = region.getBoundingClientRect();
    const rect = cell.getBoundingClientRect();
    const caption = region.querySelector('.parkline-ledger-caption');
    const label = caption.getBoundingClientRect();
    const tabs = document.querySelector('.lesson-tabs').getBoundingClientRect();
    const hits = (node, rect) => node.contains(document.elementFromPoint(
      (rect.left + rect.right) / 2, (rect.top + rect.bottom) / 2));
    return rect.left >= frame.left && rect.right <= frame.right + 1 &&
      label.left >= frame.left && label.right <= frame.right + 1 &&
      label.top > tabs.bottom + 2 && hits(caption, label) && hits(cell, rect);
  })).toBe(true);
  await ledger.press('ArrowLeft');
  await expect.poll(() => ledger.evaluate(region => region.scrollLeft + region.clientWidth < region.scrollWidth)).toBe(true);
  await ledger.press('Home');
  await expect.poll(position).toBe(0);
  await expect(ledger).toBeFocused();
}

for (const width of [320, 1280]) {
  for (const theme of ['light', 'dark']) {
    test(`Parkline reading and lab at ${width}px in ${theme}, with keyboard and enlarged text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => {
        if (message.type() === 'error') errors.push(message.text());
      });

      for (const unit of writing.curriculum.flatMap(group => group.units)) {
        const [intro, firstPractice] = unit.lessons;
        await page.goto(base + firstPractice.id);
        await expect(lessonTitle(page)).toHaveText(firstPractice.title);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const prep = (await openCourseUnits(page)).getByRole('link', { name: intro.title, exact: true });
        await expect(prep).toHaveAttribute('href', base.slice(1) + intro.id);
        await prep.press('Enter');
        await expect(lessonTitle(page)).toHaveText(intro.title);
        await page.getByRole('main').getByRole('link', { name: 'Next lesson' }).press('Enter');
        await expect(lessonTitle(page)).toHaveText(firstPractice.title);
        await setLargeText(page);
        await expect.poll(() => pageWidth(page)).toBe(width);
        for (const lesson of unit.lessons.slice(2)) {
          await page.goto(base + lesson.id);
          await setLargeText(page);
          await expect(lessonTitle(page)).toHaveText(lesson.title);
          await expect.poll(() => pageWidth(page)).toBe(width);
        }
      }

      for (const [id, image, caption] of [
        ['design-docs', /reading leaves the gateway/, /lets the gateway remove/],
        ['evidence-diagrams', /timing interval stops at the service log/, /Screen rendering occurs outside/],
        ['reports-and-uncertainty', /timing interval can cross the deadline/, /19–21 s and is unresolved/],
      ]) {
        await page.goto(base + id);
        await setLargeText(page);
        const main = page.getByRole('main');
        const figure = main.getByRole('img', { name: image });
        await expect(figure).toBeVisible();
        await expect(figure).toHaveAccessibleDescription(caption);
        const open = main.locator('figure.static-illustration').filter({ has: page.getByRole('img', { name: image }) })
          .getByRole('button', { name: 'Expand diagram' });
        await open.press('Enter');
        const dialog = main.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await expect(dialog.getByRole('img', { name: image })).toHaveAccessibleDescription(caption);
        await dialog.getByRole('button', { name: 'Zoom in on diagram' }).press('Enter');
        await expect(dialog.getByRole('button', { name: 'Fit diagram to screen' })).toBeFocused();
        const zoom = dialog.getByRole('region', { name: 'Expanded diagram' });
        await expect(zoom).toHaveAccessibleDescription(/Left and Right to pan/);
        if (width === 320) {
          const heading = dialog.locator('.figure-dialog-heading');
          await expect.poll(() => heading.evaluate(element => {
            const title = element.querySelector('strong').getBoundingClientRect();
            const controls = element.querySelector('.figure-dialog-controls').getBoundingClientRect();
            return controls.top >= title.bottom;
          })).toBe(true);
        }
        await zoom.press('Home');
        await expect.poll(() => zoom.evaluate(region => region.scrollLeft)).toBe(0);
        await zoom.press('ArrowRight');
        await expect.poll(() => zoom.evaluate(region => region.scrollLeft)).toBeGreaterThan(0);
        await zoom.press('End');
        await expect.poll(() => zoom.evaluate(region => region.scrollWidth - region.clientWidth - region.scrollLeft)).toBeLessThan(2);
        await zoom.press('ArrowLeft');
        await expect.poll(() => zoom.evaluate(region => region.scrollLeft + region.clientWidth < region.scrollWidth)).toBe(true);
        await zoom.press('Home');
        await expect.poll(() => zoom.evaluate(region => region.scrollLeft)).toBe(0);
        await page.keyboard.press('Escape');
        await expect(dialog).not.toBeVisible();
        // The close event returns focus to the button a moment later and removes the enlarged drawing with it.
        await expect(main.locator('.figure-dialog .figure-zoom')).toHaveCount(0);
        await expect(open).toBeFocused();
        const ledger = main.getByRole('region', { name: ledgerTitle });
        if (id === 'evidence-diagrams') {
          await expect(ledger.getByRole('row', { name: /Q2/ })).toContainText('No ack by 30 s');
          await checkLedgerKeyboard(ledger);
        }
        await expect.poll(() => pageWidth(page)).toBe(width);
      }

      await page.goto(base + 'revision-lab');
      await setLargeText(page);
      const illustrations = page.getByRole('navigation', { name: 'Lesson sections' })
        .getByRole('button', { name: 'Illustrations' });
      await illustrations.press('Enter');
      await expect(page.locator('#illustrations')).toBeFocused();
      const lab = labRegion(page);
      const ledger = lab.getByRole('region', { name: ledgerTitle });
      const evidence = lab.getByRole('combobox', { name: 'Evidence set' });
      const reader = lab.getByRole('combobox', { name: 'Reader', exact: true });
      const check = lab.getByRole('button', { name: 'Check revision' });
      const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
      const feedback = lab.getByRole('status');
      await expect(evidence).toHaveValue('normal');
      await expect(reader).toHaveValue('verifier');
      await expect(check).toBeDisabled();
      await expect(feedback).toBeEmpty();
      await expect(ledger.getByRole('row')).toHaveCount(3);
      const firstChoice = lab.getByRole('radio', { name: /Approve field use on that evidence/ });
      await firstChoice.press('Space');
      await expect(firstChoice).toBeChecked();
      await check.press('Enter');
      await expect(check).toBeFocused();
      await expect(feedback).toContainText('Field approval needs evidence');
      await expect(feedback).toContainText('B1 confirmed 2 of 4');

      await evidence.selectOption('busy');
      await expect(feedback).toBeEmpty();
      await expect(firstChoice).toHaveCount(0);
      await expect(ledger.getByRole('row', { name: /Q2/ })).toContainText('No ack by 30 s');
      if (width === 320) {
        expect(await ledger.evaluate(region => region.scrollWidth > region.clientWidth)).toBe(true);
      }
      await reader.press('Tab');
      await expect(ledger).toBeFocused();
      await checkLedgerKeyboard(ledger);
      await reader.selectOption('sponsor');
      const boundedChoice = lab.getByRole('radio', { name: /Hold the field pilot decision/ });
      await boundedChoice.press('Space');
      await expect(boundedChoice).toBeFocused();
      await check.press('Enter');
      await expect(check).toBeFocused();
      await expect(feedback).toContainText('ID 43 spans 19–21 s');
      await expect(feedback).toContainText('ID 44 has no acknowledgement');
      await expect(feedback).toContainText('Approve matched busy-load bench tests');
      await expect.poll(() => pageWidth(page)).toBe(width);
      await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
      const arrangedSideBySide = await feedback.locator('.parkline-pair').evaluate(pair => {
        const [left, right] = pair.children;
        return left.getBoundingClientRect().top === right.getBoundingClientRect().top;
      });
      expect(arrangedSideBySide).toBe(width === 1280);
      if (width === 1280) await check.click();
      await reset.press('Enter');
      await expect(reset).toBeFocused();
      await expect(evidence).toHaveValue('normal');
      await expect(reader).toHaveValue('verifier');
      await expect(feedback).toBeEmpty();
      await expect(lab.getByRole('radio', { checked: true })).toHaveCount(0);
      await expect(ledger.getByRole('row')).toHaveCount(3);

      await page.goto(base + 'decision-presentation');
      await setLargeText(page);
      await expect(lessonTitle(page)).toHaveText('Brief the decision and answer questions');
      await expect(page.getByRole('link', { name: 'Open the course capstone' })).toBeVisible();
      await expect.poll(() => pageWidth(page)).toBe(width);

      await page.goto(base + 'sources');
      await setLargeText(page);
      await page.getByText('Curriculum coverage map', { exact: true }).press('Enter');
      await expect(page.getByRole('columnheader', { name: 'Destination' })).toBeVisible();
      await expect.poll(() => pageWidth(page)).toBe(width);
      expect(errors).toEqual([]);
    });

    if (width !== 320) continue;
    test(`Parkline revision and diagram work by touch at 320px in ${theme}`, async ({ browser, baseURL }) => {
      const page = await browser.newPage({
        baseURL,
        viewport: { width, height: 800 },
        isMobile: true,
        hasTouch: true,
        colorScheme: theme,
        reducedMotion: 'reduce',
      });
      try {
        await page.goto(base + 'revision-lab');
        await setLargeText(page);
        const lab = labRegion(page);
        const radio = lab.getByRole('radio', { name: /In the matched normal-load pair/ });
        const hitArea = radio.locator('..');
        const check = lab.getByRole('button', { name: 'Check revision' });
        const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
        await expect(hitArea).toBeVisible();
        for (const target of [hitArea, check, reset]) {
          const box = await target.boundingBox();
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
        await hitArea.tap();
        await expect(radio).toBeChecked();
        await check.tap();
        await expect(lab.getByRole('status')).toContainText('The verifier can reproduce');
        await reset.tap();
        await expect(radio).not.toBeChecked();
        await expect(lab.getByRole('status')).toBeEmpty();
        await expect.poll(() => pageWidth(page)).toBe(width);

        await page.goto(base + 'design-docs');
        await page.getByRole('button', { name: 'Expand diagram' }).first().tap();
        const dialog = page.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await dialog.getByRole('button', { name: 'Close expanded diagram' }).tap();
        await expect(dialog).not.toBeVisible();
      } finally {
        await page.close();
      }
    });
  }
}

test('the registered course exposes refreshers, search, progress, reference, Sources and capstone', async ({ page }) => {
  const main = page.getByRole('main');
  await page.goto('/#domain/technical-leadership');
  await main.getByRole('link', { name: writing.title, exact: true }).click();
  await expect(lessonTitle(page)).toHaveText(writing.title);
  await expect(main.getByRole('progressbar')).toHaveAttribute('value', '0');
  await main.getByRole('link', { name: 'Start course' }).click();
  await expect(lessonTitle(page)).toHaveText('Who will use this note?');
  const glossary = main.getByRole('button', { name: 'gateway', exact: true }).first();
  await glossary.press('Enter');
  await expect(page.getByRole('tooltip')).toContainText('passes data');
  await page.keyboard.press('Escape');
  await expect(glossary).toBeFocused();
  await main.getByRole('button', { name: 'Mark complete' }).press('Enter');
  await page.reload();
  await expect(main.getByRole('button', { name: 'Completed', exact: true })).toBeVisible();

  const search = page.getByRole('searchbox', { name: 'Search curriculum' });
  await search.fill('Give the obligation an address');
  await page.locator('.lesson-link[href="' + base.slice(1) + 'requirements-handoff"]').click();
  const reveal = main.getByRole('button', { name: 'Reveal answer' }).first();
  await reveal.press('Enter');
  await expect(main.getByRole('button', { name: 'Hide answer' })).toHaveAttribute('aria-expanded', 'true');
  await main.getByRole('button', { name: 'Hide answer' }).press('Enter');
  await expect(reveal).toHaveAttribute('aria-expanded', 'false');
  await main.getByRole('link', { name: 'Writing measurable, verifiable requirements' }).click();
  await expect(lessonTitle(page)).toHaveText('Writing measurable, verifiable requirements');

  await page.goto(base + 'reports-and-uncertainty');
  await main.getByRole('link', { name: 'Separate repeatability from measurement uncertainty' }).click();
  await expect(lessonTitle(page)).toHaveText('Separate repeatability from measurement uncertainty');

  await page.goto(base + 'reference');
  await expect(main.getByText('Requirement handoff', { exact: true })).toBeVisible();
  await page.goto(base + 'sources');
  await main.getByText('Verified source inventory', { exact: true }).press('Enter');
  await expect(main.getByRole('link', { name: 'Technical Writing One introduction and learning objectives' })).toBeVisible();

  for (const assessment of [writing.curriculum[1].units[0].assessment, writing.capstone]) {
    await page.goto(base + 'assessment/' + assessment.id);
    const form = main.locator('.assessment-form');
    for (const [index, item] of assessment.questions.entries()) {
      await form.locator('fieldset').nth(index).getByRole('radio').nth(item.correct).check();
    }
    await form.getByRole('button', { name: 'Check answers' }).press('Enter');
    await expect(form.getByRole('status')).toContainText(`${assessment.questions.length} of ${assessment.questions.length} correct`);
    await page.reload();
    await expect(form.getByText(`Latest result: ${assessment.questions.length} of ${assessment.questions.length} correct.`)).toBeVisible();
  }
});
