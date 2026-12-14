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
  {
    course: 'agentic-design-patterns-workflow-engineering',
    lesson: 'chains-and-routes',
    component: 'RouteLab',
    lab: 'Route a request and check a report',
    control: 'Request type',
    width: 320,
  },
  {
    course: 'space-mission-operations-ground-systems',
    lesson: 'ground-tracks-for-operations',
    component: 'OrbitLabs',
    lab: 'Explore ground tracks and footprints',
    control: 'Station',
    width: 1280,
  },
  {
    course: 'spacecraft-systems-engineering',
    lesson: 'sunlight-and-eclipse',
    component: 'Eclipse',
    lab: 'Find the eclipse from altitude and beta angle',
    control: 'Solar beta magnitude',
    role: 'slider',
    width: 320,
  },
  {
    course: 'space-environment-space-weather',
    lesson: 'magnetopause-and-pressure-balance',
    component: 'MagnetosphereLab',
    lab: 'Compress the magnetosphere',
    control: 'Synthetic wind preset',
    width: 320,
  },
  {
    course: 'edge-computing-iot-architecture',
    lesson: 'constrained-computing',
    component: 'EdgeLab',
    lab: 'Budget node and gateway resources',
    control: 'Normal sample interval',
    role: 'slider',
    next: 'Take unit assessment',
    width: 1280,
  },
];

for (const { course, lesson, component, lab, control, width, role = 'combobox', next = 'Next lesson' } of cases) {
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
    const recoveredControl = card.getByRole(role, { name: control, exact: true });
    await expect(card.getByRole('alert')).toHaveText('This lab could not load.');
    await expect(heading).toBeVisible();
    await expect(lessonMain.getByRole('link', { name: next })).toBeVisible();
    await expect(card.getByRole('button', { name: 'Reset lab parameters' })).toBeDisabled();
    await expect(recoveredControl).toHaveCount(0);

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
    await expect(recoveredControl).toBeVisible({ timeout: 15_000 });
    await expect(card.getByRole('alert')).toHaveCount(0);
    await expect(card.getByRole('button', { name: 'Reset lab parameters' })).toBeEnabled();
    await expect(lessonMain.getByRole('button', { name: 'Completed', exact: true })).toBeVisible();
  });
}
