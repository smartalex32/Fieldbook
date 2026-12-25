import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

const course = catalog.coursesById.get('people-management-for-engineers');
const base = '/#course/' + course.id + '/';
const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const reportingLabs = ['feedback-evidence', 'weekly-workload'];

checkCoursePictures(course);

async function expectFeedbackInsideCard(lab) {
  await expect.poll(() => lab.evaluate(card => {
    const boundary = card.getBoundingClientRect();
    const inside = rect => rect.left >= boundary.left - 1 && rect.right <= boundary.right + 1;
    const controls = [...card.querySelectorAll('select')];
    const paragraphs = [...card.querySelectorAll('.alder-result p')];
    return controls.length === 2 && paragraphs.length > 0 &&
      controls.every(control => inside(control.getBoundingClientRect())) &&
      paragraphs.every(paragraph => {
        const text = document.createRange();
        text.selectNodeContents(paragraph);
        return [...text.getClientRects()].every(inside);
      });
  })).toBe(true);
}

for (const width of [320, 1280]) {
  for (const theme of ['light', 'dark']) {
    test(`every Alder lesson and assessment reflows at ${width}px in ${theme} at 200% root text`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.setViewportSize({ width, height: 820 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      const main = page.getByRole('main');
      const fits = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

      await page.goto(base + 'overview');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(course.title);
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(main.getByRole('progressbar')).toHaveAttribute('value', '0');
      await fits();

      for (const lesson of lessons) {
        await test.step(lesson.title, async () => {
          await page.goto(base + lesson.id);
          await expect(main.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
          if (lesson.illustration !== false) {
            const figure = main.locator('.static-illustration').first();
            await expect(figure.getByRole('img')).toBeVisible();
            const expand = figure.getByRole('button', { name: 'Expand diagram' });
            await expand.press('Enter');
            const dialog = figure.getByRole('dialog');
            await expect(dialog.getByRole('img')).toBeVisible();
            await expect(dialog.locator('.figure-dialog-caption')).toBeVisible();
            const zoom = dialog.getByRole('button', { name: 'Zoom in on diagram' });
            await zoom.press('Enter');
            const expanded = dialog.getByRole('region', { name: 'Expanded diagram' });
            await expanded.press('End');
            await expect(expanded).toBeFocused();
            await page.keyboard.press('Escape');
            await expect(expand).toBeFocused();
          }
          if (lesson.lab) {
            const lab = main.getByRole('region', { name: course.labs[lesson.lab].title });
            await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
            if (reportingLabs.includes(lesson.lab)) await expect(lab.getByRole('status', { name: /^(Feedback|Workload) result$/ })).toContainText('Next action');
            if (lesson.id === 'write-observable-feedback') {
              await expectFeedbackInsideCard(lab);
            }
          }
          await fits();
        });
      }

      for (const route of ['reference', 'sources', ...[...units.map(unit => unit.assessment), course.capstone].map(assessment => 'assessment/' + assessment.id)]) {
        await page.goto(base + route);
        await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
        if (route === 'sources') {
          await main.getByText('Source inventory', { exact: true }).press('Enter');
          await expect(main.getByRole('link', { name: 'Six work-design areas' })).toBeVisible();
          await main.getByText('Curriculum coverage map', { exact: true }).press('Enter');
          await expect(main.getByRole('heading', { name: 'Coverage map' })).toBeVisible();
        }
        await fits();
      }
      expect(errors).toEqual([]);
    });
  }
}

test('catalog, preparation, glossary, practice and assessment persist through their normal routes', async ({ page }) => {
  test.slow();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const main = page.getByRole('main');
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.goto('/#domain/technical-leadership');
  await main.getByRole('link', { name: course.title, exact: true }).click();
  await expect(page).toHaveURL(base + 'overview');
  await expect(main.getByRole('progressbar')).toHaveAttribute('value', '0');
  for (const preparation of course.overview.prerequisites.filter(item => item.lessonId)) {
    await expect(main.getByRole('link', { name: preparation.label })).toHaveAttribute('href', '#course/' + preparation.courseId + '/' + preparation.lessonId);
  }
  await main.getByRole('link', { name: 'Start course' }).click();
  await expect(page).toHaveURL(base + lessons[0].id);

  for (const unit of units) {
    const [intro, practice] = unit.lessons;
    await page.goto(base + intro.id);
    await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
    await expect(page).toHaveURL(base + practice.id);
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(practice.title);
    if (practice.lab) {
      await expect(main.getByRole('region', { name: course.labs[practice.lab].title }).locator('select, input').first()).toBeVisible();
    }
    await page.reload();
    await expect(main.getByRole('link', { name: 'Previous', exact: true })).toHaveAttribute('href', base.slice(1) + intro.id);
  }

  const search = page.getByRole('searchbox', { name: 'Search curriculum' });
  await search.fill('behavioural anchor');
  await page.getByRole('link', { name: 'Build a structured interview', exact: true }).first().click();
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Build a structured interview');

  const glossary = main.locator('#concepts .definition-term').filter({ hasText: /^behavioural anchor$/i }).first();
  await glossary.press('Enter');
  await expect(page.getByRole('tooltip')).toContainText('observable response evidence');
  await page.keyboard.press('Escape');
  await expect(glossary).toBeFocused();

  const reveal = main.getByRole('button', { name: 'Reveal answer' }).first();
  await reveal.press('Enter');
  await expect(main.getByText(/Use the pre-agreed job-related anchors/)).toBeVisible();
  await main.getByRole('button', { name: 'Hide answer' }).press('Enter');
  await expect(reveal).toHaveAttribute('aria-expanded', 'false');

  await page.goto(base + 'overview');
  const progress = main.getByRole('progressbar');
  const completed = await progress.getAttribute('value');
  for (const assessment of [units[0].assessment, course.capstone]) {
    await page.goto(base + 'assessment/' + assessment.id);
    if (assessment === course.capstone) {
      const packet = main.getByRole('link', { name: 'Alder evidence packet' });
      await packet.click();
      await expect(main.getByRole('heading', { name: 'E4 · Separate report after a technical concern' })).toBeVisible();
      await page.goBack();
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(assessment.title);
    }
    const form = main.locator('.assessment-form');
    for (const [index, question] of assessment.questions.entries()) {
      await form.locator('fieldset').nth(index).getByRole('radio').nth(question.correct).check();
    }
    await form.getByRole('button', { name: 'Check answers' }).press('Enter');
    await expect(form.getByRole('status')).toContainText(assessment.questions.length + ' of ' + assessment.questions.length + ' correct');
    await expect(form.getByRole('status')).toBeFocused();
    await page.reload();
    await expect(form.getByText(/^Latest result:/)).toBeVisible();
  }
  await page.goto(base + 'overview');
  await expect(progress).toHaveAttribute('value', completed);
  await page.goto(base + lessons.at(-1).id);
  await main.getByRole('button', { name: 'Mark complete' }).press('Enter');
  await page.reload();
  await expect(main.getByRole('button', { name: 'Completed', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('lab choices update the right evidence, retain focus and reset deterministically', async ({ page, browserName }) => {
  const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  await page.setViewportSize({ width: 320, height: 820 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto(base + 'write-observable-feedback');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  const navigation = page.getByRole('navigation', { name: 'Lesson sections' });
  await navigation.getByRole('button', { name: 'Illustrations' }).press('Enter');
  await expect(page.locator('#illustrations')).toBeFocused();
  const feedback = page.getByRole('region', { name: 'Alder feedback evidence' });
  const opening = feedback.getByLabel('Conversation opening');
  const record = feedback.getByLabel('Available record');
  const feedbackStatus = feedback.getByRole('status', { name: 'Feedback result' });
  await expect(feedbackStatus).toContainText('Keep verification open');
  await expectFeedbackInsideCard(feedback);
  await page.keyboard.press(tab);
  await expect(feedback.getByRole('button', { name: 'Reset lab parameters' })).toBeFocused();
  await page.keyboard.press(tab);
  await expect(opening).toBeFocused();
  await opening.selectOption('observation');
  await expect(opening).toBeFocused();
  await expect(feedbackStatus).toContainText('The opening names the gap');
  await expect(feedbackStatus).toContainText('Keep verification open');
  await expectFeedbackInsideCard(feedback);
  await page.keyboard.press(tab);
  await expect(record).toBeFocused();
  await record.selectOption('alternate');
  await expect(record).toBeFocused();
  await expect(feedbackStatus).toContainText('the approved alternate satisfied verification');
  await expectFeedbackInsideCard(feedback);
  const feedbackReset = feedback.getByRole('button', { name: 'Reset lab parameters' });
  await feedbackReset.press('Enter');
  await expect(feedbackReset).toBeFocused();
  await expect(feedbackStatus).toContainText('Keep verification open');
  await expectFeedbackInsideCard(feedback);

  await page.goto(base + 'rebalance-a-workload');
  const workload = page.getByRole('region', { name: 'Alder weekly workload' });
  const metric = label => workload.getByText(label, { exact: true }).locator('..').locator('dd');
  const dashboard = workload.getByLabel('Dashboard polish');
  const recovery = workload.getByRole('slider', { name: 'Incident recovery' });
  await expect(metric('Shortage')).toHaveText('4 h');
  const metricSize = () => metric('Shortage').evaluate(el => parseFloat(getComputedStyle(el).fontSize));
  await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
  const defaultSize = await metricSize();
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await expect.poll(metricSize).toBeCloseTo(2 * defaultSize);
  await dashboard.selectOption('defer');
  await expect(metric('Headroom')).toHaveText('2 h');
  for (let i = 0; i < 2; i++) await recovery.press('ArrowRight');
  await expect(metric('Planned demand')).toHaveText('24 h');
  await expect(metric('Headroom')).toHaveText('0 h');
  for (let i = 0; i < 2; i++) await recovery.press('ArrowRight');
  await expect(metric('Shortage')).toHaveText('2 h');
  await expect(workload.getByRole('status', { name: 'Workload result' })).toContainText('Mira asks Ari');
  await recovery.press('End');
  await expect(metric('Shortage')).toHaveText('6 h');
  await expect(recovery).toBeFocused();
  await recovery.press('Home');
  await expect(metric('Headroom')).toHaveText('2 h');
  await workload.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(metric('Planned demand')).toHaveText('28 h');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test.describe('touch and narrow overflow', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 820 } });

  test('the interview evidence table pans and the revealed answer remains reachable', async ({ page, browserName }) => {
    await page.goto(base + 'build-a-structured-interview');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Build a structured interview');
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    const table = main.getByRole('group', { name: 'Scrollable lesson table' });
    await expect(main.getByText('Insufficient evidence', { exact: true })).toBeVisible();
    const lastHeader = table.getByRole('columnheader').last();
    // The control just before the table, whether that is a defined term or a button that enlarges a drawing.
    await table.evaluate(element => {
      const controls = [...document.querySelectorAll('main button, main a[href], main [tabindex="0"]')].filter(control => control.checkVisibility());
      controls[controls.indexOf(element) - 1].focus();
    });
    const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
    await page.keyboard.press(tab);
    await expect(table).toBeFocused();
    expect(await table.evaluate(element => element.scrollWidth)).toBeGreaterThan(await table.evaluate(element => element.clientWidth));
    await page.keyboard.press('End');
    await expect(lastHeader).toBeVisible();
    await expect.poll(() => lastHeader.evaluate(element => {
      const cell = element.getBoundingClientRect();
      const visible = element.closest('.lesson-table').getBoundingClientRect();
      const tabs = document.querySelector('.lesson-tabs').getBoundingClientRect();
      const x = (Math.max(cell.left, visible.left) + Math.min(cell.right, visible.right)) / 2;
      return cell.top > tabs.bottom && element.contains(document.elementFromPoint(x, cell.top + cell.height / 2));
    })).toBe(true);
    await main.getByRole('button', { name: 'Reveal answer' }).last().tap();
    await expect(main.getByText(/The freshness check meets the partial anchor/)).toBeVisible();
    await main.getByRole('button', { name: 'Hide answer' }).tap();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});

test.describe('representative phone', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('the feedback case and figure remain usable with touch input', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto(base + 'from-engineer-to-manager');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(lessons[0].title);
    const expand = main.getByRole('button', { name: 'Expand diagram' }).first();
    await expand.tap();
    const dialog = main.getByRole('dialog');
    await expect(dialog.getByRole('img')).toBeVisible();
    await dialog.getByRole('button', { name: 'Close expanded diagram' }).tap();
    await expect(expand).toBeFocused();

    await page.goto(base + 'write-observable-feedback');
    const lab = main.getByRole('region', { name: 'Alder feedback evidence' });
    const opening = lab.getByLabel('Conversation opening');
    await opening.selectOption('observation');
    const result = lab.getByRole('status', { name: 'Feedback result' });
    await expect(result).toContainText('The opening names the gap');
    await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
    await expect(opening).toHaveValue('assumption');
    await expect(result).toContainText('Keep verification open');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });
});
