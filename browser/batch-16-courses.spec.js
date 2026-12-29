import { expect, test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkLabAcceptance } from './fixtures/lab-acceptance.js';

const courseIds = [
  'agentic-design-patterns-workflow-engineering',
  'edge-computing-iot-architecture',
  'space-mission-operations-ground-systems',
  'spacecraft-systems-engineering',
  'space-environment-space-weather',
];

test.describe.configure({ mode: 'parallel' });

for (const courseId of courseIds) {
  checkCourseExperience(courseId, { checkConsole: true });
  checkLabAcceptance(courseId);
}

test('an outage reports a stuck job and a late job separately', { tag: '@course:edge-computing-iot-architecture' }, async ({ page }) => {
  await page.goto('/#course/edge-computing-iot-architecture/workload-placement');
  const lab = page.getByRole('region', { name: 'Compare workload placements', exact: true });
  await lab.getByRole('combobox', { name: 'Flood-rise trigger' }).selectOption('gateway');
  await lab.getByRole('combobox', { name: 'Smoke classifier' }).selectOption('cloud');
  await lab.getByRole('checkbox', { name: 'Backhaul outage' }).check();
  await expect(lab.locator('.edge-event')).toHaveText('Smoke classifier: no result until the link returns. Flood-rise trigger: the result comes too late.');
});

test('the health lab keeps its diagnosis hidden until the learner asks for it', { tag: '@course:edge-computing-iot-architecture' }, async ({ page }) => {
  await page.goto('/#course/edge-computing-iot-architecture/edge-observability');
  const lab = page.getByRole('region', { name: 'Find the silent part', exact: true });
  await expect(lab.locator('.edge-event')).toContainText('Decide where you would look first');
  await expect(lab.locator('.lab-metrics')).toContainText('your guess first');
  await lab.getByRole('checkbox', { name: 'Show where the fault is' }).check();
  await expect(lab.locator('.lab-metrics')).toContainText('node N12');
  await expect(lab.locator('.edge-event')).toContainText('Only the reading is old');
});

test('the Dst trace does not assign a NOAA G level', { tag: '@course:space-environment-space-weather' }, async ({ page }) => {
  await page.goto('/#course/space-environment-space-weather/geomagnetic-storms-and-indices');
  const lab = page.getByRole('region', { name: 'Compress the magnetosphere', exact: true });
  const minimum = lab.locator('.lab-stage-badge');
  await expect(minimum).toHaveText('Minimum Dst -469 nT');
  await expect(lab).not.toContainText(/G[1-5]/);
  await lab.getByRole('slider', { name: 'Cloud field Bz' }).press('End');
  await expect(minimum).toHaveText('Minimum Dst -66.8 nT');
  await expect(lab).not.toContainText(/G[1-5]/);
});
