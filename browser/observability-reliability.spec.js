import { expect, test } from '@playwright/test';

const base = '/#course/observability-reliability-engineering';

function metric(lab, name) {
  return lab.getByText(name, { exact: true }).locator('..').locator('dd');
}

test('inspects a span, applies mitigation by keyboard, and resets', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto(base + '/traces-and-dependencies');
  const lab = page.getByRole('region', { name: 'Trace a station reading', exact: true });
  const scenario = lab.getByRole('combobox', { name: 'Scenario', exact: true });
  const span = lab.getByRole('combobox', { name: 'Inspect span', exact: true });
  await expect(metric(lab, 'Request elapsed')).toHaveText('80 ms');
  await scenario.selectOption('database');
  await expect(scenario).toHaveValue('database');
  await expect(metric(lab, 'Request elapsed')).toHaveText('280 ms');
  await span.selectOption('database');
  await expect(metric(lab, 'Correlated event')).toHaveText('database scan');
  await expect(lab.getByRole('img', { name: /Selected component: database/ })).toBeVisible();
  await lab.getByRole('checkbox', { name: 'Apply mitigation' }).press('Space');
  await expect(metric(lab, 'Request elapsed')).toHaveText('80 ms');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(scenario).toHaveValue('baseline');
  await expect(span).toHaveValue('api');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('uses a short window to clear a fast page while the long window stays above threshold', async ({ page }) => {
  await page.goto(base + '/burn-and-alerting');
  const lab = page.getByRole('region', { name: 'Evaluate a paired burn-rate alert', exact: true });
  const short = lab.getByRole('slider', { name: 'Bad requests in recent 5 min', exact: true });
  await expect(metric(lab, 'Fast page')).toHaveText('Firing');
  for (let index = 0; index < 6; index++) await short.press('ArrowLeft');
  await expect(metric(lab, 'Short burn')).toHaveText('14.00×');
  await expect(metric(lab, 'Long burn')).toHaveText('14.50×');
  await expect(metric(lab, 'Fast page')).toHaveText('Clear');
});

test('shows the coverage map and provides the three capstone downloads', async ({ page }) => {
  await page.goto(base + '/sources');
  await page.locator('.source-document > summary').press('Enter');
  await expect(page.getByRole('heading', { name: 'Coverage map', exact: true })).toBeVisible();
  const filenames = {
    runner: 'station-replay.mjs',
    model: 'station-model.mjs',
    'expected results': 'station-oracle-v1.json',
  };
  for (const [label, name] of Object.entries(filenames)) {
    const pending = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download the ' + label, exact: true }).click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe(name);
    expect(await download.failure()).toBeNull();
  }
});

test('doubling export clears the backlog and updates the spoken rate', async ({ page }) => {
  await page.goto(base + '/collect-and-sample');
  const lab = page.locator('.experiment');
  const rate = lab.getByRole('slider', { name: 'Resumed export' });
  await expect(rate).toHaveAttribute('aria-valuetext', '2,000 spans/s');
  for (let i = 0; i < 4; i++) await rate.press('ArrowRight');
  await expect(rate).toHaveAttribute('aria-valuetext', '4,000 spans/s');
  await expect(lab).toContainText('It empties 10 s after restart.');
});

test('distinguishes missing reports from confirmed idle time', async ({ page }) => {
  await page.goto(base + '/store-and-query-telemetry');
  const lab = page.locator('.experiment');
  const coverage = lab.getByRole('combobox', { name: 'B coverage' });
  await expect(lab).toContainText('Whole service 94%');
  await coverage.selectOption('Missing');
  await expect(lab).toContainText('Observed 57 of 60 (95%). Whole service unknown');
  await coverage.selectOption('Idle');
  await expect(lab).toContainText('Whole service 95%');
});

test('clamps the inner handler to a shorter client call', async ({ page }) => {
  await page.goto(base + '/diagnose-and-respond');
  const lab = page.locator('.experiment');
  await lab.getByRole('slider', { name: 'Handler' }).press('End');
  await lab.getByRole('slider', { name: 'Client call' }).press('Home');
  await expect(lab).toContainText('60 − 60 = 0 ms');
  await lab.getByRole('slider', { name: 'Handler' }).press('Home');
  await expect(lab).toContainText('60 − 20 = 40 ms');
});

test('optional fallback changes outcomes while the all-request percentile stays fixed', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto(base + '/probes-and-synthetic-tests');
  const lab = page.locator('.experiment');
  await expect(lab).toContainText('80 of 100 readings pass');
  await lab.getByRole('combobox', { name: 'Overlay fallback' }).selectOption('On');
  await expect(lab).toContainText('100 of 100 readings pass');
  await lab.getByRole('combobox', { name: 'Fault' }).selectOption('Reading');
  await expect(lab).toContainText('20 late readings');
  await page.goto(base + '/reliability-evidence');
  await expect(metric(lab, 'Rank 95')).toHaveText('80 ms');
  await expect(metric(lab, 'Good readings')).toHaveText('80 of 100');
  await expect(lab).toContainText('Select Apply mitigation to return the reading without the overlay.');
  await lab.getByRole('checkbox', { name: 'Apply mitigation' }).press('Space');
  await expect(metric(lab, 'Good readings')).toHaveText('100 of 100');
  await expect(metric(lab, 'Missing map overlays')).toHaveText('20');
  await expect(metric(lab, 'Rank 95')).toHaveText('80 ms');
  await expect(lab).toContainText('The metadata handler still fails.');
  await expect(lab).toContainText('overlay_unavailable');
  await expect(metric(lab, 'Correlated event')).toHaveText('overlay unavailable');
  await lab.getByRole('combobox', { name: 'Inspect span' }).selectOption('handler');
  await expect(metric(lab, 'Correlated event')).toHaveText('metadata failed');
  await expect(lab).toContainText('Handler 503');
  await expect(lab).toContainText('one failed call');
});
