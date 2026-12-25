import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('game-simulation-engine-architecture');
checkCoursePictures(course);

async function open(page, lessonId) {
  await page.goto('/#course/game-simulation-engine-architecture/' + lessonId);
  const section = page.getByRole('region', { name: course.labs[course.lessonsById.get(lessonId).lab].title, exact: true });
  await expect(section.locator('.lab-stage-plot').first()).toBeVisible();
  return section;
}
const metric = (section, name) => section.locator('.lab-metrics').getByText(name, { exact: true }).locator('..').locator('dd');
const choose = (section, name) => section.getByRole('radio', { name, exact: true }).click();
const next = section => section.locator('.lab-playback-buttons button').nth(1);

test('the timing lab gives the worked numbers and drops whole ticks at the limit', async ({ page }) => {
  const section = await open(page, 'clock-accumulator');
  await expect(metric(section, 'Drawn position')).toHaveText('0.025 m');
  await expect(metric(section, 'Left over (residual)')).toHaveText('5 ms');
  await section.getByRole('slider', { name: 'Tick work limit (ticks per frame)' }).fill('2');
  await expect(metric(section, 'Drawn position')).toHaveText('0.015 m');
  await expect(metric(section, 'Dropped (discarded)')).toHaveText('10 ms');
  await expect(metric(section, 'Left over (residual)')).toHaveText('5 ms');
  await next(section).click();
  await expect(metric(section, 'Left over (residual)')).toHaveText('0 ms');
  await expect(metric(section, 'Current position')).toHaveText('0.040 m');
  await choose(section, 'Paused');
  await expect(metric(section, 'Current position')).toHaveText('0.040 m');
  await next(section).click();
  await expect(metric(section, 'Ticks run')).toHaveText('0');
  await expect(metric(section, 'Current position')).toHaveText('0.040 m');
});

test('order numbers keep two computers equal and arrival times do not', async ({ page }) => {
  const section = await open(page, 'commands-and-events');
  await next(section).click();
  await next(section).click();
  await expect(section.getByText('A and B agree')).toBeVisible();
  await choose(section, 'Arrival');
  await expect(section.getByText('A and B differ')).toBeVisible();
  await expect(metric(section, 'Worker 0 on A and B')).toHaveText('tile 3 and tile 1');
});

test('the scene and contact labs show the wrong offset and the worked push', async ({ page }) => {
  const scene = await open(page, 'scenes-assets-and-plugins');
  await expect(metric(scene, 'Lantern in the world')).toHaveText('(3.10, 2.40) m');
  await next(scene).click();
  await scene.getByRole('checkbox', { name: 'Turn the offset too' }).uncheck();
  await expect(scene.getByText('out of place')).toBeVisible();
  const contact = await open(page, 'contact-and-control');
  await expect(metric(contact, 'Push of the wall')).toHaveText('9.0 N·s');
  await expect(metric(contact, 'Speed after')).toHaveText('1.5 m/s');
  await contact.getByRole('slider', { name: 'Direction (°)' }).fill('45');
  await choose(contact, 'Slide');
  await expect(metric(contact, 'Speed after')).toHaveText('2.1 m/s');
  await contact.getByRole('slider', { name: 'Speed (m/s)' }).fill('2');
  await contact.getByRole('slider', { name: 'Direction (°)' }).fill('60');
  await expect(contact.getByText('after the contact', { exact: true })).toBeVisible();
  await expect(contact.getByText('3.75 s', { exact: true })).toBeVisible();
  await next(contact).click();
  await expect(metric(contact, 'Push of the wall')).toHaveText('not yet');
  await expect(contact.locator('svg[aria-label$="has not reached the wall yet."]')).toBeVisible();
});

test('the camera, reed and pose labs answer their questions', async ({ page }) => {
  const camera = await open(page, 'world-views');
  await expect(metric(camera, 'Worker 0 on the screen')).toHaveText('(380, 140) px');
  await camera.getByRole('slider', { name: 'Camera across (m)' }).fill('13');
  await expect(metric(camera, 'Worker 0 on the screen')).toHaveText('(320, 140) px');
  await choose(camera, 'Into the distance');
  await expect(metric(camera, 'One metre at each worker')).toHaveText('40, 31, 27 px');
  const reeds = await open(page, 'passes-and-visibility');
  await expect(metric(reeds, 'Reeds drawn')).toHaveText('240');
  await choose(reeds, '10');
  await expect(metric(reeds, 'Reeds drawn')).toHaveText('180');
  await expect(metric(reeds, 'Draw calls')).toHaveText('18');
  const pose = await open(page, 'poses-and-particles');
  await expect(metric(pose, 'Foot as drawn')).toHaveText('not in the ground');
  await pose.getByRole('checkbox', { name: 'Keep the foot out of the ground' }).uncheck();
  await expect(metric(pose, 'Foot as drawn')).toContainText('too deep');
});

test('the map labs report cut-off land and the cost of a detour', async ({ page }) => {
  const terrain = await open(page, 'terrain-from-rules');
  await expect(metric(terrain, 'Water tiles')).toHaveText('9');
  await terrain.getByRole('slider', { name: 'Smoothing passes' }).fill('3');
  await expect(metric(terrain, 'Water tiles')).toHaveText('7');
  await expect(metric(terrain, 'Within reach of the depot')).toHaveText('42 of 42 dry tiles');
  const route = await open(page, 'hex-routes');
  await expect(metric(route, 'Tiles looked at')).toHaveText('8');
  await choose(route, 'Towards the goal');
  await expect(metric(route, 'Tiles looked at')).toHaveText('3');
  await route.getByRole('checkbox', { name: 'Block the strip' }).check();
  await expect(metric(route, 'Route length')).toHaveText('7 steps');
  await choose(route, '(4, 3)');
  await expect(metric(route, 'Route length')).toHaveText('No route');
  await route.getByRole('checkbox', { name: 'Block the strip' }).uncheck();
  await expect(metric(route, 'Route length')).toHaveText('1 step');
});

test('the network lab needs a report on both sides of the drawn moment', async ({ page }) => {
  const section = await open(page, 'replicas-and-latency');
  await expect(section.getByText('a report on both sides', { exact: true })).toBeVisible();
  await section.getByRole('slider', { name: 'Render buffer (ticks)' }).fill('1');
  await expect(metric(section, 'Report after it')).toHaveText('none');
  await section.getByRole('slider', { name: 'Observation (tick)' }).fill('0');
  await section.getByRole('slider', { name: 'Render buffer (ticks)' }).fill('6');
  await expect(section.getByText('There is nothing to draw yet.')).toBeVisible();
  await expect(metric(section, 'Tick to draw')).toHaveText('−6');
  await expect(section.locator('svg[aria-label*="The view wants tick −6."]')).toBeVisible();
  const late = await open(page, 'prediction-and-rollback');
  await late.getByRole('slider', { name: 'One-way delay (ticks)' }).fill('6');
  await expect(late.getByText('complete state of tick 3')).toBeVisible();
  await expect(metric(late, 'State comparison')).toHaveText('Agrees');
});

test('the performance labs follow the slower stage, the crowd and the loading order', async ({ page }) => {
  const budget = await open(page, 'measure-a-frame');
  await expect(metric(budget, 'Slower stage')).toHaveText('CPU');
  await budget.getByRole('slider', { name: 'Shapes to draw on the GPU' }).fill('32');
  await expect(metric(budget, 'Slower stage')).toHaveText('GPU');
  await budget.getByRole('slider', { name: 'Shapes to draw on the GPU' }).press('End');
  await expect(metric(budget, 'Slower stage')).toHaveText('GPU');
  await expect(metric(budget, 'Missed deadlines')).toHaveText('8 of 8');
  const grid = await open(page, 'queries-jobs-and-locality');
  await expect(metric(grid, 'All pairs')).toHaveText('8,128');
  await grid.getByRole('slider', { name: 'Crowding (%)' }).press('End');
  await expect(metric(grid, 'Pairs left by the grid')).toHaveText('8,128');
  const stream = await open(page, 'memory-and-streaming');
  for (let step = 0; step < 4; step += 1) await next(stream).click();
  await expect(metric(stream, 'Highest so far')).toHaveText('70 MiB');
  await choose(stream, 'Drop, then load');
  await expect(metric(stream, 'Highest so far')).toHaveText('64 MiB');
  await stream.getByRole('slider', { name: 'Chunks ahead' }).fill('9');
  await expect(stream.getByText('Ask for fewer.')).toBeVisible();
});

test('a missing screen stops the desktop and not the test run', async ({ page }) => {
  const section = await open(page, 'portable-engine-boundaries');
  await choose(section, 'Drawing');
  await expect(metric(section, 'Outcome')).toHaveText('does not start');
  await choose(section, 'Test');
  await expect(metric(section, 'Outcome')).toHaveText('starts completely');
  await expect(section.getByText('not on this device')).toHaveCount(2);
  await choose(section, 'Desktop');
  await choose(section, 'Sound');
  await expect(metric(section, 'Outcome')).toHaveText('starts without one part');
});
