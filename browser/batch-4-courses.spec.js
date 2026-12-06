import { expect, test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';

test.describe.configure({ mode: 'parallel' });

checkCourseExperience('software-testing-quality-engineering');
checkCourseExperience('distributed-systems');
checkCourseExperience('distributed-simulation');
checkCourseExperience('orbital-mechanics-space-systems');
checkCourseExperience('guidance-navigation-control');

test('orbital elements change the conic while camera rotation preserves inertial state', async ({ page }) => {
  await page.goto('/#course/orbital-mechanics-space-systems/classical-elements');
  const lab = page.getByRole('region', { name: 'Explore orbit geometry' });
  const metric = name => lab.locator('dl > div').filter({ hasText: name }).locator('dd');
  const position = metric('Inertial position x, y, z');
  await expect(metric('Conic')).toHaveText('Elliptic');
  const initialPosition = await position.textContent();
  const plot = lab.getByRole('img', { name: 'Three-dimensional Earth orbit in an orthographic view' });
  const orbit = plot.locator('polyline').last();
  const initialProjection = await orbit.getAttribute('points');
  await lab.getByRole('slider', { name: 'Camera azimuth' }).press('End');
  await expect(orbit).not.toHaveAttribute('points', initialProjection);
  await expect(position).toHaveText(initialPosition);
  await lab.getByRole('slider', { name: 'Eccentricity' }).press('End');
  await expect(metric('Conic')).toHaveText('Hyperbolic');
  await expect(metric('Period')).toHaveText('Open path');
});

test('GNC loop gain changes both final speed and gain crossover', async ({ page }) => {
  const lab = page.getByRole('region', { name: 'Explore feedback response' });
  const bodeMagnitude = lab.getByRole('img', { name: 'Bode magnitude of the open-loop return ratio' });
  await page.goto('/#course/guidance-navigation-control/first-and-second-order');
  await expect(lab.getByRole('img', { name: 'Closed-loop step response to a one metre per second reference' })).toBeVisible();
  await expect(bodeMagnitude).toHaveCount(0);

  await page.goto('/#course/guidance-navigation-control/bode-and-margins');
  await expect(bodeMagnitude).toBeVisible();
  const metric = name => lab.locator('dl > div').filter({ hasText: name }).locator('dd');
  await expect(metric('Final output')).toHaveText('0.667 m/s');
  await expect(metric('Gain crossover')).toHaveText('1.732 rad/s');
  const gain = lab.getByRole('slider', { name: 'Proportional loop gain' });
  await gain.fill('4');
  await expect(metric('Final output')).toHaveText('0.800 m/s');
  await expect(metric('Gain crossover')).toHaveText('3.873 rad/s');
  await gain.press('Home');
  await expect(metric('Gain crossover')).toHaveText('No crossing');
});

test('the polar ground-track display treats longitude as undefined without losing elevation', async ({ page }) => {
  await page.goto('/#course/orbital-mechanics-space-systems/ground-tracks-and-visibility');
  const lab = page.getByRole('region', { name: 'Find a ground station pass' });
  const track = lab.getByRole('img', { name: 'Two-orbit Earth-fixed ground track with current sub-satellite point and station' });
  await lab.getByRole('slider', { name: 'Inclination' }).fill('90');
  await lab.getByRole('slider', { name: 'Elapsed time' }).fill('12.5');
  await expect(lab.getByText('Undefined at the pole', { exact: true })).toBeVisible();
  await expect(track.locator('circle')).toHaveCount(0);
  await expect(lab.locator('dl > div').filter({ hasText: 'Current elevation' }).locator('dd')).toHaveText(/^-?\d+(\.\d+)?°$/);
  await lab.getByRole('slider', { name: 'Elapsed time' }).fill('12.4');
  await expect(track.locator('circle')).toBeVisible();
  await lab.getByRole('slider', { name: 'Inclination' }).fill('98');
  await lab.getByRole('slider', { name: 'Elevation mask' }).fill('30');
  await expect(lab.locator('dl > div').filter({ hasText: 'First window' }).locator('dd')).toHaveText('0.00 s to 122.16 s');
});

test('a simulation lesson opens its causal-order refresher with independent progress', async ({ page }) => {
  await page.goto('/#course/distributed-simulation/overview');
  const main = page.getByRole('main');
  await main.getByRole('link', { name: 'Start course' }).click();
  await main.getByRole('button', { name: 'Mark complete' }).click();

  await page.goto('/#course/distributed-simulation/simulation-clocks');
  await main.getByRole('link', { name: 'Happens-before and causal paths' }).click();
  await expect(page).toHaveURL('/#course/distributed-systems/happens-before');
  await page.goto('/#course/distributed-systems/overview');
  await expect(main.getByRole('progressbar')).toHaveAttribute('value', '0');
  await page.goto('/#course/distributed-simulation/overview');
  await page.reload();
  await expect(main.getByRole('progressbar')).toHaveAttribute('value', '1');
});

test('simulation lab changes the strict safe bound and exposes local rollback work', async ({ page }) => {
  await page.goto('/#course/distributed-simulation/conservative-synchronization');
  const lab = page.getByRole('region', { name: 'Compare safe advance and rollback' });
  const metric = name => lab.locator('dl > div').filter({ hasText: name }).locator('dd');
  await expect(lab.getByRole('img', { name: 'Local events and the incoming time on one simulation timeline' })).toBeVisible();
  await expect(metric('Safe to process')).toHaveText('None');
  await lab.getByRole('checkbox', { name: 'Process optimistically' }).check();
  await expect(metric('Local events to replay')).toHaveText('12 s, 13 s');
  await lab.getByRole('slider', { name: 'Sender lookahead' }).press('End');
  await expect(metric('Straggler recovery')).toHaveText('No rollback required');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(metric('Safe to process')).toHaveText('None');
});

test('distributed systems lab distinguishes a lost request from a lost reply after commit', async ({ page }) => {
  await page.goto('/#course/distributed-systems/partial-failure');
  const lab = page.getByRole('region', { name: 'Compare a lost request and a lost reply' });
  const choice = lab.getByRole('combobox', { name: 'Exchange scenario' });
  const next = lab.getByRole('button', { name: 'Next step' });
  const metric = name => lab.locator('dl > div').filter({ hasText: name }).locator('dd');
  await choice.selectOption('request');
  await next.press('Enter');
  await expect(metric('Caller result')).toHaveText('Unknown');
  await expect(metric('Durable holds')).toHaveText('0');
  await choice.selectOption('reply');
  for (let index = 0; index < 3; index++) await next.press('Enter');
  await expect(metric('Caller result')).toHaveText('Unknown');
  await expect(metric('Durable holds')).toHaveText('1');
});

test('distributed systems lab tracks the old Raft entry and the new commit separately', async ({ page }) => {
  await page.goto('/#course/distributed-systems/raft-and-paxos');
  const lab = page.getByRole('region', { name: 'Elect a leader and commit a log entry' });
  const choice = lab.getByRole('combobox', { name: 'Voter reachability' });
  const next = lab.getByRole('button', { name: 'Next step' });
  const metric = name => lab.locator('dl > div').filter({ hasText: name }).locator('dd');
  await choice.selectOption('partition');
  await next.press('Enter');
  await expect(metric('Copies of term 1, index 1')).toHaveText('1');
  await next.press('Enter');
  await expect(lab.getByText('A still holds its uncommitted term 1 entry', { exact: false })).toBeVisible();
  await expect(metric('Copies of term 2, index 1')).toHaveText('0');
  await next.press('Enter');
  await next.press('Enter');
  await expect(metric('Committed')).toHaveText('No');
  await next.press('Enter');
  await expect(metric('Copies of term 2, index 1')).toHaveText('2');
  await expect(metric('Committed')).toHaveText('Yes');
});

test('testing distinguishes branch coverage, exact expectations and boundary detection', async ({ page }) => {
  await page.goto('/#course/software-testing-quality-engineering/coverage-and-mutation');
  const lab = page.getByRole('region', { name: 'Compare coverage and fault detection' });
  const metric = name => lab.locator('dl > div').filter({ hasText: name }).locator('dd');
  await expect(metric('Branch coverage')).toHaveText('100%');
  await expect(metric('Mutants detected')).toHaveText('0 / 3');
  await lab.getByRole('combobox', { name: 'Assertion' }).selectOption('exact');
  await expect(metric('Mutants detected')).toHaveText('2 / 3');
  await lab.getByRole('checkbox', { name: '1000 mm', exact: true }).press('Space');
  await expect(metric('Branch coverage')).toHaveText('100%');
  await expect(metric('Mutants detected')).toHaveText('3 / 3');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(metric('Mutants detected')).toHaveText('0 / 3');
});
