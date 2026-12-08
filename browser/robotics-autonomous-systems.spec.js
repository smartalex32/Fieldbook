import { expect, test } from '@playwright/test';

const robotics = '/#course/robotics-autonomous-systems/';

function labMetric(lab, name) {
  return lab.locator('.lab-metrics > div').filter({ hasText: name }).locator('dd');
}

test('arm lab distinguishes both velocity columns and exposes rank and components', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto(robotics + 'jacobians-and-singularities');
  const lab = page.getByRole('region', { name: 'Explore arm workspace' });
  const plot = lab.getByRole('img', { name: /Planar arm/ });
  const elbow = lab.getByRole('slider', { name: /Elbow/ });
  await expect(plot).toHaveAccessibleName(/Rank one/);
  await expect(plot.locator('line[stroke-dasharray="6 3"] + path')).toHaveAttribute('fill', /var\(/);
  await expect(plot.locator('line[stroke-dasharray="2 2"] + path')).toHaveAttribute('fill', 'none');
  await expect(labMetric(lab, 'Shoulder column')).toHaveText('(0.000, 1.000) m/rad');
  await expect(labMetric(lab, 'Elbow column')).toHaveText('(0.000, 0.400) m/rad');
  await elbow.press('ArrowRight');
  await expect(labMetric(lab, 'Position Jacobian')).toHaveText('Rank two');
  await elbow.press('End');
  await expect(labMetric(lab, 'Position Jacobian')).toHaveText('Rank one (singular)');
  await expect(labMetric(lab, 'Elbow column')).toHaveText('(0.000, -0.400) m/rad');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  const practice = page.locator('.practice-question');
  await expect(practice.filter({ hasText: 'What tool displacement does the Jacobian predict?' })).toHaveCount(1);
  await expect(practice.filter({ hasText: 'What horizontal shift does the full geometry predict?' })).toHaveCount(1);
  const balance = practice.filter({ hasText: 'What actuator torques balance just that external load?' });
  await balance.getByRole('button', { name: 'Reveal answer' }).press('Enter');
  await expect(balance.getByText('to balance it.', { exact: false })).toBeVisible();
  await expect(practice.first().getByRole('button', { name: 'Reveal answer' })).toHaveAttribute('aria-expanded', 'false');
});

test('trajectory lab reports the worked run distance and checks both translation limits', async ({ page }) => {
  await page.goto(robotics + 'trajectory-planning');
  const lab = page.getByRole('region', { name: 'Compare route and trajectory' });
  const duration = lab.getByRole('slider', { name: /Time per straight run/ });
  await expect(labMetric(lab, 'Longest straight run')).toHaveText('4.00 m');
  await expect(labMetric(lab, 'Translation limits')).toHaveText('Limits exceeded');
  for (let i = 0; i < 8; i++) await duration.press('ArrowRight');
  await expect(duration).toHaveValue('10');
  await expect(labMetric(lab, 'Translation limits')).toHaveText('Within limits');
  await expect(labMetric(lab, 'Peak speed / limit')).toHaveText('0.60 m/s / 0.60 m/s');
  await expect(labMetric(lab, 'Peak acceleration / limit')).toHaveText('0.24 m/s² / 0.50 m/s²');
  await lab.getByRole('combobox', { name: 'Direct gate' }).selectOption('closed');
  await expect(labMetric(lab, 'Route distance')).toHaveText('7.00 m');
  await expect(labMetric(lab, 'Longest straight run')).toHaveText('2.50 m');
});
