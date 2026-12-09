import { expect, test } from '@playwright/test';

const fixture = '/browser/fixtures/index.html';

test('a second course uses the shared UI, media, and scoped progress', async ({ page }) => {
  await page.goto(fixture);
  await page.getByRole('link', { name: 'Browse by domain' }).click();
  const domains = page.locator('.domain-grid > li > a');
  await expect(domains).toHaveCount(2);
  await expect(domains.nth(0)).toHaveAccessibleName('Sensors, aerospace and physical systems');
  await expect(domains.nth(1)).toHaveAccessibleName('More courses');

  await domains.nth(1).click();
  const entry = page.getByRole('main').getByRole('link', { name: 'Measurement basics', exact: true });
  await entry.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Measurement basics');
  await page.getByRole('link', { name: 'Start course' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Choose a unit');
  await expect(page.locator('#concepts math')).toHaveCount(1);
  await expect(page.getByRole('img', { name: 'Scale marks' })).toBeVisible();
  await page.getByRole('button', { name: 'scale factor', exact: true }).first().click();
  await expect(page.getByRole('tooltip')).toContainText('The multiplier');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toHaveCount(0);

  const lab = page.getByRole('region', { name: 'Try a scale factor' });
  const reading = lab.getByRole('slider', { name: 'Reading' });
  await expect(reading).toHaveValue('2');
  await reading.press('ArrowRight');
  await expect(reading).toHaveValue('3');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(reading).toHaveValue('2');

  await page.getByRole('button', { name: 'Mark complete' }).click();
  await page.getByRole('link', { name: 'Next lesson' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Report a reading');
  await expect(page.locator('#illustrations')).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Lesson references' })).toHaveCount(0);

  await page.getByRole('link', { name: 'Sources', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Measurement sources');
  await page.getByText('Measurement notes', { exact: true }).click();
  await expect(page.getByText('Report the unit alongside the number.')).toBeVisible();

  await page.getByRole('link', { name: 'More courses' }).click();
  await page.reload();
  await expect(entry.getByRole('progressbar')).toHaveAttribute('value', '1');
  await page.goto(fixture + '#domain/sensors');
  const radarCard = page.getByRole('main').getByRole('link', { name: 'Radar Engineering', exact: true });
  await expect(radarCard.getByRole('progressbar')).toHaveCount(0);
  await expect(radarCard.getByText(/^[0-9]+ lessons$/)).toBeVisible();

  await page.goto(fixture + '#pulse-echo');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pulse radar & ranging');
  await expect(page.getByRole('button', { name: 'Mark complete' })).toBeVisible();
});
