import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import course from '../src/courses/technical-leadership/course.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

const base = '/#course/' + course.id + '/';
const units = course.curriculum.flatMap(group => group.units);
const main = page => page.getByRole('main');
const title = page => main(page).getByRole('heading', { level: 1 });
const lab = (page, name) => main(page).getByRole('region', { name, exact: true });

checkCoursePictures(course);

async function fits(page, width) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
}

async function expectReadableReadouts(card, enlarged) {
  const scale = enlarged ? 2 : 1;
  await expect(card.locator('.extra-metrics dt').first()).toHaveCSS('font-size', `${scale * 10.5}px`);
  await expect(card.locator('.extra-metrics dd').first()).toHaveCSS('font-size', `${scale * 15.5}px`);
  await expect(card.locator('.lab-caption').first()).toHaveCSS('font-size', `${scale * 12.5}px`);
  await expect.poll(() => card.evaluate(element => {
    const { left, right } = element.getBoundingClientRect();
    return [...element.querySelectorAll('.extra-metrics dt, .extra-metrics dd, .lab-caption')].every(text => {
      const range = document.createRange();
      range.selectNodeContents(text);
      return [...range.getClientRects()].every(rect => rect.left >= left - 1 && rect.right <= right + 1);
    });
  })).toBe(true);
}

test('catalog, unit transitions, preparation, concept search, practice and progress', async ({ page }) => {
  await page.goto('/#domain/technical-leadership');
  await main(page).getByRole('link', { name: course.title, exact: true }).click();
  await expect(title(page)).toHaveText(course.title);
  const progress = main(page).getByRole('progressbar');
  await expect(progress).toHaveAttribute('value', '0');
  const registered = catalog.coursesById.get(course.id);
  const refreshers = registered.overview.prerequisites.filter(item => item.courseId);
  expect(refreshers).toHaveLength(5);
  for (const { label, courseId, lessonId } of refreshers) {
    await expect(main(page).getByRole('link', { name: label, exact: true }))
      .toHaveAttribute('href', `#course/${courseId}/${lessonId}`);
  }
  await main(page).getByRole('link', { name: 'Start course' }).click();
  await expect(title(page)).toHaveText(units[0].lessons[0].title);
  const glossary = main(page).getByRole('button', { name: 'Technical ownership', exact: true }).first();
  await glossary.press('Enter');
  await expect(page.getByRole('tooltip')).toContainText('Being answerable');
  await page.keyboard.press('Escape');
  await expect(glossary).toBeFocused();
  await main(page).getByRole('button', { name: 'Mark complete' }).press('Enter');
  await page.reload();
  await expect(main(page).getByRole('button', { name: 'Completed', exact: true })).toBeVisible();

  for (const unit of units) {
    const [opening, next] = unit.lessons;
    await page.goto(base + opening.id);
    await expect(main(page).getByRole('button', { name: 'Reveal answer' })).toHaveCount(0);
    await main(page).getByRole('link', { name: 'Next lesson' }).click();
    await expect(title(page)).toHaveText(next.title);
    const practice = unit.lessons.find(lesson => !lesson.intro);
    await page.goto(base + practice.id);
    await expect(page.getByRole('navigation', { name: 'Course units' }).getByRole('link', { name: opening.title, exact: true })).toBeVisible();
    const question = main(page).locator('.practice-question').first();
    await question.getByRole('button', { name: 'Reveal answer' }).press('Enter');
    await expect(question.getByRole('button', { name: 'Hide answer' })).toHaveAttribute('aria-expanded', 'true');
    await question.getByRole('button', { name: 'Hide answer' }).press('Enter');
    await expect(question.getByRole('button', { name: 'Reveal answer' })).toHaveAttribute('aria-expanded', 'false');
  }

  const search = page.getByRole('searchbox', { name: 'Search curriculum' });
  await search.fill('断続的🧪'.repeat(30));
  await expect(page.getByText('No matching concepts.')).toBeVisible();
  await search.fill('Alder debt and capacity ledger');
  await page.locator('.lesson-link[href="#course/technical-leadership/prioritise-technical-debt"]').click();
  await expect(title(page)).toHaveText('Prioritise technical debt within capacity');
  await page.goto(base + 'overview');
  await expect(progress).toHaveAttribute('value', String(units.length));
  await page.goto('/#course/technical-writing-communication/overview');
  await expect(progress).toHaveAttribute('value', '0');
});

test('capstone evidence is reachable directly, and scored work persists independently', async ({ page }) => {
  test.slow();
  for (const assessment of [...units.map(unit => unit.assessment), course.capstone]) {
    await page.goto(base + 'assessment/' + assessment.id);
    await expect(title(page)).toHaveText(assessment.title);
    const form = main(page).locator('.assessment-form');
    const check = form.getByRole('button', { name: 'Check answers' });
    await expect(check).toBeDisabled();

    if (assessment === course.capstone) {
      const evidence = main(page).getByRole('link', { name: 'updated replay evidence' });
      await evidence.click();
      await expect(title(page)).toHaveText('Resolve disagreement and influence across teams');
      await expect(main(page).getByText('E-19 (Adapter 2.1 / Import 1.5 / View 2.0)', { exact: false })).toBeVisible();
      await page.goBack();
      await expect(main(page).getByRole('heading', { name: 'Evidence to include' })).toBeVisible();
    }

    for (const [index, item] of assessment.questions.entries()) {
      await form.locator('fieldset').nth(index).getByRole('radio').nth(item.correct).check();
    }
    await check.press('Enter');
    const result = `${assessment.questions.length} of ${assessment.questions.length} correct.`;
    await expect(form.getByRole('status')).toContainText(result);
    await expect(form.getByRole('status')).toBeFocused();
    await page.reload();
    await expect(form.getByText('Latest result: ' + result)).toBeVisible();
  }
  await page.goto(base + 'overview');
  await expect(main(page).getByRole('progressbar')).toHaveAttribute('value', '0');
});

for (const width of [320, 390, 1280]) {
  for (const theme of ['light', 'dark']) {
    test(`Alder lessons and interactive evidence at ${width}px in ${theme}`, async ({ browser, baseURL }) => {
      const touch = width < 500;
      const tabKey = browser.browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab';
      const page = await browser.newPage({
        baseURL,
        colorScheme: theme,
        reducedMotion: 'reduce',
        viewport: { width, height: 800 },
        isMobile: touch,
        hasTouch: touch,
      });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      try {
        const activate = locator => touch ? locator.tap() : locator.press('Enter');
        await page.goto(base + 'overview');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        if (width !== 390) {
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          await expect(page.locator('html')).toHaveCSS('font-size', '32px');
        }
        await fits(page, width);

        for (const lesson of units.flatMap(unit => unit.lessons)) {
          await page.goto(base + lesson.id);
          await expect(title(page)).toHaveText(lesson.title);
          await expect(main(page).locator('#concepts').getByRole('heading', { level: 3 }).first()).toBeVisible();
          if (lesson.illustration !== false) {
            const region = main(page).locator('figure.static-illustration').first();
            const expand = region.getByRole('button', { name: 'Expand diagram' });
            await expect(region.getByRole('img').first()).toBeVisible();
            if (touch) await expand.tap();
            else await expand.click();
            const dialog = region.getByRole('dialog');
            await expect(dialog.getByRole('img')).toBeVisible();
            const caption = dialog.locator('p');
            await expect(caption).toBeVisible();
            await expect(caption).not.toBeEmpty();
            await activate(dialog.getByRole('button', { name: 'Zoom in on diagram' }));
            const diagram = dialog.getByRole('region', { name: 'Expanded diagram' });
            await diagram.press('End');
            await expect.poll(() => diagram.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
            await activate(dialog.getByRole('button', { name: 'Close expanded diagram' }));
            await expect(expand).toBeFocused();
          }
          if (lesson.lab === 'alder-design-review') {
            const review = lab(page, 'Alder design review');
            await expectReadableReadouts(review, width !== 390);
            const option = review.getByRole('combobox', { name: 'Proposed design' });
            const packet = review.getByRole('combobox', { name: 'Evidence packet' });
            const status = review.getByRole('status');
            await expect(status).toContainText('E-17 · Eligible');
            await option.selectOption('direct');
            await expect(status).toContainText('E-18 · Hold technical entry');
            await expect(review.getByText('182 of 200 match')).toBeVisible();
            await expect(review.getByRole('status').getByText('Recovery evidence is missing.')).toBeVisible();
            await packet.selectOption('change');
            await expect(status).toContainText('E-20 · Hold technical entry');
            await expect(review.getByText('The receiver receipts do not reconcile.')).toHaveCount(0);
            await option.selectOption('adapter');
            await expect(status).toContainText('E-19 · Hold technical entry');
            await expect(review.getByText('16 min', { exact: true })).toBeVisible();
            await option.selectOption('direct');
            await packet.selectOption('repeat');
            await expect(status).toContainText('E-22 · Eligible');
            await option.selectOption('adapter');
            await expect(status).toContainText('E-21 · Eligible');
            await expect(review.getByText('15 min', { exact: true })).toBeVisible();
            const reset = review.getByRole('button', { name: 'Reset lab parameters' });
            await activate(reset);
            await expect(status).toContainText('E-17 · Eligible');
            await expect(packet).toHaveValue('bench');
            if (!touch) await expect(reset).toBeFocused();
          }
          if (lesson.lab === 'alder-debt-planning') {
            const debt = lab(page, 'Alder debt planning');
            await expectReadableReadouts(debt, width !== 390);
            const window = debt.getByRole('combobox', { name: 'Planning window' });
            const mappings = debt.getByRole('checkbox', { name: 'Consolidate adapter mappings' });
            const status = debt.getByRole('status');
            await expect(status).toContainText('2 h left. 8 h projected savings');
            if (touch) {
              await debt.getByText('Consolidate adapter mappings', { exact: true }).tap();
            } else {
              await window.press(tabKey);
              await expect(mappings).toBeFocused();
              await page.keyboard.press('Space');
              await expect(mappings).toBeFocused();
            }
            await expect(status).toContainText('Over capacity by 8 h');
            await window.selectOption('reduced');
            await expect(status).toContainText('Over capacity by 14 h');
            await debt.getByRole('checkbox', { name: 'Automate the replay fixture' }).uncheck();
            await debt.getByRole('checkbox', { name: 'Link archive evidence to runs' }).uncheck();
            await expect(status).toContainText('0 h left. 10 h projected savings');
            await mappings.uncheck();
            await expect(status).toContainText('10 h left. 0 h projected savings');
            const reset = debt.getByRole('button', { name: 'Reset lab parameters' });
            await activate(reset);
            await expect(status).toContainText('2 h left. 8 h projected savings');
            if (!touch) await expect(reset).toBeFocused();
          }
          await fits(page, width);
        }

        await page.goto(base + 'reference');
        await expect(main(page).getByRole('heading', { name: 'Glossary', exact: true })).toBeVisible();
        await fits(page, width);
        await page.goto(base + 'sources');
        await activate(main(page).getByText('Verified source inventory', { exact: true }));
        await expect(main(page).getByRole('link', { name: 'MIT capability framework' })).toBeVisible();
        const coverage = main(page).getByText('Curriculum coverage map', { exact: true });
        await activate(coverage);
        const tableRegion = main(page).getByRole('group', { name: 'Scrollable lesson table' });
        await expect(tableRegion.getByRole('table')).toBeVisible();
        const position = () => tableRegion.evaluate(node => node.scrollLeft);
        if (await tableRegion.evaluate(node => node.scrollWidth > node.clientWidth)) {
          await coverage.press(tabKey);
          await expect(tableRegion).toBeFocused();
          await page.keyboard.press('ArrowRight');
          await expect.poll(position).toBeGreaterThan(0);
          const lastHeading = tableRegion.getByRole('columnheader', { name: 'Destination' });
          await lastHeading.click();
          await expect.poll(() => lastHeading.evaluate(cell => {
            const rect = cell.getBoundingClientRect();
            return cell.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
          })).toBe(true);
        }
        await fits(page, width);
        await page.goto(base + 'assessment/' + course.capstone.id);
        await expect(main(page).getByRole('link', { name: 'debt and capacity ledger' })).toBeVisible();
        await fits(page, width);
        expect(errors).toEqual([]);
      } finally {
        await page.close();
      }
    });
  }
}
