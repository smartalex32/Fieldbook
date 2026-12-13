export async function openCourseUnits(page) {
  const openNavigation = page.getByRole('button', { name: 'Open navigation' });
  const courseUnits = page.getByRole('navigation', { name: 'Course units' });
  await openNavigation.or(courseUnits).first().waitFor();
  if (await openNavigation.isVisible()) await openNavigation.press('Enter');
  return courseUnits;
}
