import { expect } from '@playwright/test';

export async function openCourseUnits(page) {
  const openNavigation = page.getByRole('button', { name: 'Open navigation' });
  const courseUnits = page.getByRole('navigation', { name: 'Course units' });
  await openNavigation.or(courseUnits).first().waitFor();
  // A lesson change moves focus to the lesson one frame later, which can take the key press from the button.
  await expect(async () => {
    if (await openNavigation.isVisible()) await openNavigation.press('Enter', { timeout: 1000 });
    await expect(courseUnits).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 10000 });
  return courseUnits;
}
