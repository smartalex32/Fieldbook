import { expect, test } from '@playwright/test';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';

test.describe.configure({ mode: 'parallel' });

const courseIds = ['gfx', 'gis', 'emb', 'hpc', 'os'];

for (const id of courseIds) {
  test(id + ' exposes named lab controls and review links for missed capstone questions', async ({ page }) => {
    const course = catalog.coursesById.get(id);
    const main = page.getByRole('main');

    for (const [labId, { title }] of Object.entries(course.labs)) {
      const lesson = course.lessons.find(item => item.lab === labId);
      await page.goto('/' + courseHref(course, lesson));
      const lab = main.getByRole('region', { name: title, exact: true });
      await expect(lab.getByText('Loading lab…')).toHaveCount(0);
      await expect(lab.getByRole('button', { name: 'Reset lab parameters' })).toBeVisible();
      for (const role of ['button', 'slider', 'combobox', 'checkbox', 'spinbutton', 'radio', 'textbox', 'img']) {
        for (const control of await lab.getByRole(role).all()) {
          await expect(control).toHaveAccessibleName(/\S/);
        }
      }
    }

    const capstone = course.capstone;
    const missed = capstone.questions.findIndex(question => question.lessonId);
    expect(missed).toBeGreaterThanOrEqual(0);
    await page.goto('/' + assessmentHref(course, capstone));
    const form = main.locator('.assessment-form');
    for (const [index, question] of capstone.questions.entries()) {
      const choice = index === missed ? (question.correct + 1) % question.choices.length : question.correct;
      await form.locator('fieldset').nth(index).getByRole('radio').nth(choice).check();
    }
    await form.getByRole('button', { name: 'Check answers' }).press('Enter');
    await expect(form.getByRole('status')).toHaveText(
      `${capstone.questions.length - 1} of ${capstone.questions.length} correct.`,
    );
    const target = course.lessonsById.get(capstone.questions[missed].lessonId);
    await form.locator('fieldset').nth(missed).getByRole('link', { name: 'Review ' + target.title }).click();
    await expect(page).toHaveURL('/' + courseHref(course, target));
  });
}

test('lesson completion is scoped across all five Batch 6 courses', async ({ page }) => {
  const main = page.getByRole('main');
  for (const [index, id] of courseIds.entries()) {
    const course = catalog.coursesById.get(id);
    const base = '/' + courseHref(course);
    if (index % 2 === 0) {
      await page.goto(base);
      await main.getByRole('button', { name: 'Mark complete' }).press('Enter');
    }
    await page.goto(base + '/overview');
    await expect(main.getByRole('progressbar')).toHaveAttribute('value', index % 2 === 0 ? '1' : '0');
  }
  await page.goto('/' + courseHref(catalog.coursesById.get(courseIds[0])) + '/overview');
  await page.reload();
  await expect(main.getByRole('progressbar')).toHaveAttribute('value', '1');
});
