import { expect, test } from '@playwright/test';
import { labelProblems } from './fixtures/label-problems.js';

const course = 'orbital-mechanics-space-systems';
const base = '/#course/' + course + '/';
const labName = 'Explore orbit geometry';
const metric = (lab, name) => lab.locator('dl > div').filter({ hasText: name }).locator('dd');

for (const width of [320, 1280]) {
  test.describe('Orbit geometry at ' + width, { tag: '@course:' + course }, () => {
    const touch = width === 320;
    test.use({ viewport: { width, height: 800 }, hasTouch: touch, colorScheme: touch ? 'dark' : 'light', reducedMotion: 'reduce' });

    test('compare return and escape, stop at the open boundary and reset', async ({ page }) => {
      await page.goto(base + 'conic-trajectories');
      const lab = page.getByRole('region', { name: labName });
      const e = lab.getByRole('slider', { name: 'Eccentricity' });
      const phase = lab.getByRole('slider', { name: 'True anomaly' });
      const sweep = lab.getByRole('checkbox');
      const drawing = lab.getByRole('img', { name: 'Orbit in its own plane' });
      await e.press('Home');
      await expect(metric(lab, 'Apoapsis radius')).toHaveText('7,000 km');
      await e.fill('0.6');
      await expect(metric(lab, 'Apoapsis radius')).toHaveText('28,000 km');
      if (touch) await sweep.locator('..').tap();
      else await sweep.press('Space');
      await expect(drawing.locator('polygon[fill-opacity]')).toBeVisible();
      await expect(sweep).toBeChecked();
      await phase.press('End');
      await e.fill('1');
      await expect(sweep).toHaveCount(0);
      await expect(drawing.locator('polygon[fill-opacity]')).toHaveCount(0);
      await expect(metric(lab, 'Specific energy')).toHaveText('0.00 MJ/kg');
      await expect(metric(lab, /^Drawing limit/)).toHaveText('28,000 km');
      await expect(lab.getByRole('button', { name: 'Play playback' })).toBeDisabled();
      await e.fill('1.4');
      await expect(metric(lab, 'Specific energy')).toHaveText('11.39 MJ/kg');
      await phase.fill('100');
      await lab.getByRole('button', { name: '+15°' }).click();
      await expect(lab.getByRole('button', { name: 'Play playback' })).toBeDisabled();
      await lab.getByRole('button', { name: 'Reset playback' }).click();
      await expect(phase).toHaveValue('45');
      await expect(e).toHaveValue('1.4');
      await phase.fill('106');
      await lab.getByRole('button', { name: 'Play playback' }).click();
      await expect(lab.getByRole('button', { name: 'Play playback' })).toBeDisabled();
      await expect(metric(lab, /^Radius/)).toHaveText('28,000 km');
      await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
      await expect(e).toHaveValue('0.2');
      await expect(sweep).not.toBeChecked();
    });

    test('the node turns, two phase splits agree and the equatorial node disappears', async ({ page }) => {
      await page.goto(base + 'classical-elements');
      const lab = page.getByRole('region', { name: labName });
      const set = (name, value) => lab.getByRole('slider', { name }).fill(String(value));
      const position = metric(lab, 'Inertial position');
      const velocity = metric(lab, 'Inertial velocity');
      const initial = await position.innerText();
      await set('RAAN', 90);
      await expect(position).not.toHaveText(initial);
      await set('Eccentricity', 0);
      await set('Argument of periapsis', 35);
      await set('True anomaly', 70);
      await expect(position).toContainText('5538.7 km');
      await expect(lab).toContainText('105° around the circle');
      await expect(lab).toContainText('5,539 km');
      const state = [await position.innerText(), await velocity.innerText()];
      await set('Argument of periapsis', 0);
      await set('True anomaly', 105);
      await expect(position).toHaveText(state[0]);
      await expect(velocity).toHaveText(state[1]);
      await set('Inclination', 0);
      await expect(lab).toContainText('no ascending node');
      await expect(position).toContainText(', 0 km');
      for (const slider of await lab.getByRole('slider').all()) {
        for (const end of ['Home', 'End']) {
          await slider.press(end);
          await expect(lab).not.toContainText(/NaN|Infinity/);
          expect(await lab.locator('svg').evaluateAll(labelProblems)).toEqual([]);
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        }
      }
    });
  });
}
