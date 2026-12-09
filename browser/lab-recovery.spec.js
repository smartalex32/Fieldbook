import { expect, test } from '@playwright/test';

const cases = [
  {
    course: 'technical-leadership',
    lesson: 'lead-the-design-review',
    component: 'DesignReviewLab',
    lab: 'Alder design review',
    control: 'Evidence packet',
    width: 320,
  },
  {
    course: 'people-management-for-engineers',
    lesson: 'write-observable-feedback',
    component: 'FeedbackLab',
    lab: 'Alder feedback evidence',
    control: 'Conversation opening',
    width: 1280,
  },
];

for (const { course, lesson, component, lab, control, width } of cases) {
  test(`a failed ${lab} stays local and can recover after reload`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme: width === 320 ? 'dark' : 'light', reducedMotion: 'reduce' });
    const asset = new RegExp(`/(?:assets/${component}-[^/]+\\.js|src/courses/${course}/labs/${component}\\.jsx)(?:\\?.*)?$`);
    await page.route(asset, request => request.abort());
    const route = `/#course/${course}/${lesson}`;
    await page.goto(route);

    const lessonMain = page.getByRole('main');
    const heading = lessonMain.getByRole('heading', { level: 1 });
    const card = lessonMain.getByRole('region', { name: lab, exact: true });
    await expect(card.getByRole('alert')).toHaveText('This lab could not load.');
    await expect(heading).toBeVisible();
    await expect(lessonMain.getByRole('link', { name: 'Next lesson' })).toBeVisible();
    await expect(card.getByRole('button', { name: 'Reset lab parameters' })).toBeDisabled();
    await expect(card.getByRole('combobox', { name: control })).toHaveCount(0);

    const reveal = lessonMain.getByRole('button', { name: 'Reveal answer' }).first();
    await reveal.press('Enter');
    await expect(lessonMain.getByRole('button', { name: 'Hide answer' })).toHaveAttribute('aria-expanded', 'true');
    await lessonMain.getByRole('button', { name: 'Mark complete' }).press('Enter');
    await expect(lessonMain.getByRole('button', { name: 'Completed', exact: true })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    await page.unroute(asset);
    await Promise.all([
      page.waitForEvent('domcontentloaded'),
      card.getByRole('button', { name: 'Reload lesson' }).press('Enter'),
    ]);
    await expect(page).toHaveURL(route);
    await expect(card.getByRole('combobox', { name: control })).toBeVisible({ timeout: 15_000 });
    await expect(card.getByRole('alert')).toHaveCount(0);
    await expect(card.getByRole('button', { name: 'Reset lab parameters' })).toBeEnabled();
    await expect(lessonMain.getByRole('button', { name: 'Completed', exact: true })).toBeVisible();
  });
}
