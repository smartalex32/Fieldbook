import { expect, test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';

test.describe.configure({ mode: 'parallel' });

for (const courseId of [
  'coordinate-systems-transformations',
  'numerical-methods',
  'computer-networking',
  'devsecops-ci-cd',
  'digital-engineering-mbse',
]) {
  checkCourseExperience(courseId);
}

test('computer-networking changes the frame and hop budget at the router', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#course/computer-networking/routing-and-neighbours');
  const lab = page.getByRole('region', { name: 'Trace a packet across two networks' });
  const readout = name => lab.locator('dl > div').filter({ hasText: name }).locator('dd');
  const next = lab.getByRole('button', { name: 'Next step' });
  await expect(readout('MAC destination')).toHaveText('02:00:00:00:00:65');
  await next.press('Enter');
  await expect(readout('Time to Live')).toHaveText('64');
  await next.press('Enter');
  await expect(readout('Time to Live')).toHaveText('63');
  await expect(readout('MAC destination')).toHaveText('02:00:00:00:01:40');
  await expect(readout('IPv4 destination')).toHaveText('198.51.100.40');
  await lab.getByRole('button', { name: 'Play packet' }).press('Enter');
  await expect(lab.getByRole('img', { name: 'Packet at Collector' })).toBeVisible();
  await expect(lab.locator('.network-packet')).toHaveCSS('transition-duration', '0s');
});

test('computer-networking opens the first packet in plain words', async ({ page }) => {
  await page.goto('/#course/computer-networking/network-paths');
  const lab = page.getByRole('region', { name: 'Trace a packet across two networks' });
  const readout = name => lab.locator('dl > div').filter({ hasText: name }).locator('dd');
  await expect(readout('Next stop')).toHaveText('Router');
  await lab.getByRole('button', { name: 'Next step' }).click();
  await lab.getByRole('button', { name: 'Next step' }).click();
  await expect(readout('Next stop')).toHaveText('Collector');
  await expect(readout('Final destination')).toHaveText('Collector');
  await expect(lab.getByText(/MAC|TTL|IPv4/)).toHaveCount(0);
});

test('computer-networking calculates alignment independently of longest-prefix routing', async ({ page }) => {
  await page.goto('/#course/computer-networking/cidr-and-subnetting');
  const lab = page.getByRole('region', { name: 'Explore IPv4 prefix boundaries' });
  const block = lab.locator('dl > div').filter({ hasText: 'Prefix' }).locator('dd');
  await expect(block).toHaveText('192.0.2.64/26');
  await lab.getByRole('slider', { name: 'Prefix length' }).press('ArrowRight');
  await expect(block).toHaveText('192.0.2.64/27');
  await expect(lab.getByText(/selects 192\.0\.2\.64\/26/)).toBeVisible();
});

test('computer-networking confirms the HTTP response when the backend operation stops', async ({ page }) => {
  await page.goto('/#course/computer-networking/diagnosing-a-path');
  const lab = page.getByRole('region', { name: 'Trace a service crossing' });
  const scenario = lab.getByRole('combobox', { name: 'Scenario' });
  await scenario.selectOption('backend');
  await expect(lab.getByText('HTTP response · Confirmed', { exact: true })).toBeVisible();
  await expect(lab.getByText('The edge returned HTTP 503 for request NB-358.', { exact: true })).toBeVisible();
  await expect(lab.getByText('Service operation · Stopped', { exact: true })).toBeVisible();
  await expect(lab.getByText('Successful processing is unconfirmed.', { exact: true })).toBeVisible();
  await lab.getByRole('checkbox', { name: 'Show operator evidence' }).check();
  await expect(lab.getByText('Backend health reports zero ready targets for NB-358.', { exact: true })).toBeVisible();
  await scenario.selectOption('healthy');
  await expect(lab.getByText('Service operation · Confirmed', { exact: true })).toBeVisible();
});

test('coordinate-systems-transformations preserves SLERP direction when quaternion sign changes', async ({ page }) => {
  await page.goto('/#course/coordinate-systems-transformations/quaternions-and-slerp');
  const lab = page.getByRole('region', { name: 'Interpolate two orientations' });
  const readout = name => lab.locator('dl > div').filter({ hasText: name }).locator('dd');
  const direction = readout('SLERP direction');
  const quaternion = readout('End quaternion');
  await expect(direction).toHaveText('(-1.00, 0.00)');
  const original = await quaternion.textContent();
  await lab.getByRole('checkbox', { name: 'Flip end quaternion sign' }).check();
  await expect(quaternion).not.toHaveText(original);
  await expect(direction).toHaveText('(-1.00, 0.00)');
});

test('numerical-methods shows explicit instability on a fast decaying mode', async ({ page }) => {
  await page.goto('/#course/numerical-methods/stiffness-and-stability');
  const lab = page.getByRole('region', { name: 'Compare time integrators on a decay' });
  const readout = name => lab.locator('dl > div').filter({ hasText: name }).locator('dd');
  await expect(readout('Forward Euler amplification')).toHaveText('0.5000');
  await lab.getByRole('slider', { name: 'Decay rate (s⁻¹)' }).press('End');
  await expect(readout('Forward Euler amplification')).toHaveText('-2.0000');
  await expect(readout('RK4 amplification')).toHaveText('1.3750');
  await expect(readout('Backward Euler amplification')).toHaveText('0.2500');
});

test('devsecops-ci-cd shows what dependency scheduling and capacity each change', async ({ page }) => {
  await page.goto('/#course/devsecops-ci-cd/pipeline-graphs');
  const lab = page.getByRole('region', { name: 'Schedule the station pipeline' });
  const elapsed = lab.locator('dl > div').filter({ hasText: 'Elapsed' }).locator('dd');
  await expect(elapsed).toHaveText('18 min');
  await lab.getByRole('combobox', { name: 'Job ordering' }).selectOption('dag');
  await expect(elapsed).toHaveText('15 min');
  await lab.getByRole('slider', { name: 'Eligible runner slots' }).press('ArrowRight');
  await expect(elapsed).toHaveText('14 min');
});

test('digital-engineering-mbse screens a shorter reporting deadline against the power budget', async ({ page }) => {
  await page.goto('/#course/digital-engineering-mbse/trade-studies');
  const lab = page.getByRole('region', { name: 'Compare candidate sample periods' });
  await expect(lab.getByText('35 s (timing pass), 1.000 W (power pass)', { exact: true })).toBeVisible();
  const deadline = lab.getByRole('slider', { name: 'Reporting deadline' });
  await deadline.fill('20');
  await expect(lab.getByText('20 s (timing pass), 1.200 W (power fail)', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Extra cycle energy' }).fill('3');
  await expect(lab.getByText('20 s (timing pass), 1.000 W (power pass)', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Downstream time bound' }).fill('6');
  await expect(lab.getByText('21 s (timing fail), 1.000 W (power pass)', { exact: true })).toBeVisible();
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(deadline).toHaveValue('35');
});

test('digital-engineering-mbse retries the same record and ignores an unrelated receipt', async ({ page }) => {
  await page.goto('/#course/digital-engineering-mbse/state-machines');
  const lab = page.getByRole('region', { name: 'Replay a lost acknowledgement' });
  for (const event of ['Store and send M-1', 'Lose the link', 'Restore the link', 'Acknowledge M-2']) {
    await lab.getByRole('button', { name: event }).press('Enter');
  }
  await expect(lab.getByText('Acknowledge M-2 · ignored in this state', { exact: true })).toBeVisible();
  await expect(lab.getByText('Awaiting receipt', { exact: true })).toBeVisible();
  await lab.getByRole('button', { name: 'Acknowledge M-1' }).press('Enter');
  await expect(lab.getByText('Idle', { exact: true })).toBeVisible();
  await expect(lab.locator('dl > div').filter({ hasText: 'Transmissions' }).locator('dd')).toHaveText('2');
  await expect(lab.locator('dl > div').filter({ hasText: 'Records stored at service' }).locator('dd')).toHaveText('1');
  await expect(lab.locator('dl > div').filter({ hasText: 'Confirmations' }).locator('dd')).toHaveText('1');
});

test('digital-engineering-mbse keeps evidence scoped to the exact candidate', async ({ page }) => {
  await page.goto('/#course/digital-engineering-mbse/verification-and-validation');
  const lab = page.getByRole('region', { name: 'Check a result against its review scope' });
  const configuration = lab.getByRole('combobox', { name: 'Configuration under review' });
  await configuration.selectOption('B-15');
  await lab.getByRole('combobox', { name: 'Available result' }).selectOption('RUN-17B');
  await expect(lab.getByText('Meets criterion in this run')).toBeVisible();
  await configuration.selectOption('B-10');
  await expect(lab.getByText('Out of scope')).toBeVisible();
  await expect(lab.getByText('Configuration differs')).toBeVisible();
});
