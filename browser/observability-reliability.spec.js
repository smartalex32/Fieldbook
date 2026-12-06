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
