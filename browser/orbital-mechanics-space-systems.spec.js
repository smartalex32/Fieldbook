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

    test('playback still reaches the boundary when two frames arrive before React draws', async ({ page }) => {
      await page.goto(base + 'conic-trajectories');
      const lab = page.getByRole('region', { name: labName });
      await lab.getByRole('slider', { name: 'Eccentricity' }).fill('1.4');
      await lab.getByRole('slider', { name: 'True anomaly' }).fill('106');
      // Hold back animation frames, then run them in one task. The boundary is 0.6015° away:
      // the first step passes it, while the second falls just short if it starts from 106° again.
      await page.evaluate(() => {
        const nativeFrame = window.requestAnimationFrame;
        const nativeCancel = window.cancelAnimationFrame;
        const waiting = new Map();
        let id = 1e9;
        window.requestAnimationFrame = callback => (waiting.set(++id, callback), id);
        window.cancelAnimationFrame = key => { if (!waiting.delete(key)) nativeCancel.call(window, key); };
        window.runHeldFrames = times => {
          for (const time of times) {
            const due = [...waiting.values()];
            waiting.clear();
            for (const callback of due) callback(time);
          }
          window.requestAnimationFrame = nativeFrame;
          for (const callback of waiting.values()) nativeFrame.call(window, callback);
          waiting.clear();
        };
      });
      await lab.getByRole('button', { name: 'Play playback' }).click();
      await expect(lab.getByRole('button', { name: 'Pause playback' })).toBeVisible();
      await page.evaluate(() => window.runHeldFrames([1000, 1016.8, 1033.4]));
      await expect(lab.getByRole('button', { name: 'Play playback' })).toBeDisabled();
      await expect(metric(lab, /^Radius/)).toHaveText('28,000 km');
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

for (const width of [320, 1280]) {
  test.describe('Mission calculations at ' + width, { tag: '@course:' + course }, () => {
    test.use({ viewport: { width, height: 800 }, hasTouch: width === 320, colorScheme: width === 320 ? 'dark' : 'light', reducedMotion: 'reduce' });

    test('the clock, burns, battery and fit follow the worked examples and limiting cases', async ({ page }) => {
      const lab = page.locator('.experiment');
      const set = (name, value) => lab.getByRole('slider', { name }).fill(String(value));
      const read = (name, value) => expect(metric(lab, name)).toHaveText(value);
      await page.goto(base + 'orbital-time-of-flight');
      await read('Helper angle', '1.8135 rad · 103.9°');
      await lab.getByRole('button', { name: '+¼ period', exact: true }).press('Enter');
      await read('Angle from Earth', '3.1416 rad · 180.0°');
      await lab.getByRole('button', { name: 'Reset playback' }).click();
      await read('Angle from Earth', '0.0000 rad · 0.0°');
      await set('Fraction of period', 0.25);
      await set('Eccentricity', 0);
      await read('Angle from Earth', '1.5708 rad · 90.0°');
      await set('Fraction of period', 1);
      await read('Angle from Earth', '6.2832 rad · 360.0°');

      await page.goto(base + 'impulsive-manoeuvres');
      await read('First burn', '0.458 km/s');
      await read('Second burn', '0.430 km/s');
      await set('Outer radius', 7000);
      await read('Coast time', '0 s');
      await read('Second burn', '0.000 km/s');

      await page.goto(base + 'spacecraft-subsystems');
      await read('Installed', '33.33 Wh');
      await set('Minutes in eclipse', 16);
      await read('Delivered', '12 Wh');
      await read('Installed', '16.67 Wh');

      await page.goto(base + 'orbit-determination');
      await read('Up correction', '+15 m');
      await set('Range residual', -12);
      await read('Up correction', '-15 m');
      await set('Range residual', 0);
      await read('Up correction', '0 m');

      await page.goto(base + 'uncertainty-and-validation');
      await expect(lab.getByRole('slider', { name: 'Prediction time' })).toHaveValue('0');
      await read('Combined', '20.00 m');
      await expect(lab.locator('svg polyline')).toHaveCount(5);
      await set('Prediction time', 600);
      await read('Combined', '63.25 m');
      await expect(lab.getByRole('slider', { name: 'Prediction time' })).toHaveAttribute('max', '600');
      await expect(lab.getByRole('status').filter({hasText: '43.6 m'})).toBeVisible();
      await lab.getByRole('button', { name: 'Play playback' }).press('Enter');
      await lab.getByRole('button', { name: 'Pause playback' }).press('Enter');
      await lab.getByRole('button', { name: 'Reset playback' }).press('Enter');
      await read('Combined', '20.00 m');
      await lab.getByRole('button', { name: '+200 s', exact: true }).press('Enter');
      await read('Combined', '28.28 m');
      await expect(lab.getByRole('status').filter({ hasText: 'contributions are equal' })).toBeVisible();
    });

    test('separate numerical error, nodal drift, drag and light', async ({ page }) => {
      const lab = page.locator('.experiment');
      const set = (name, value) => lab.getByRole('slider', { name }).fill(String(value));
      const toggle = name => lab.getByRole('checkbox', { name }).press('Space');
      const read = (name, value) => expect(metric(lab, name)).toHaveText(value);
      await page.goto(base + 'propagation-methods');
      for (const [step, gap] of [[120, '388.064 m'], [60, '18.363 m'], [30, '0.968 m']]) {
        await set('Maximum RK4 step', step);
        await read('Final position separation', gap);
      }
      await page.goto(base + 'oblateness-and-node-drift');
      for (const [i, rate] of [[82, '-1.06481'], [90, '0.00000'], [98, '1.06481']]) {
        await set('Inclination', i);
        await read('First-order J2', rate + ' °/day');
      }
      await page.goto(base + 'drag-and-radiation');
      await set('Density multiplier', 0);
      await read('Final position separation', '0.000 m');
      await toggle('Atmospheric drag');
      await toggle('Solar radiation pressure');
      await expect(lab.getByText('1.186e-7 m/s²')).toBeVisible();
      await set('Area per mass', 0.04);
      await expect(lab.getByText('2.371e-7 m/s²')).toBeVisible();
      await set('Area per mass', 0.1);
      await toggle('Atmospheric drag');
      await set('Density multiplier', 5);
      await set('Propagation span', 6);
      await expect(lab.locator('svg').evaluateAll(labelProblems)).resolves.toEqual([]);
      await expect(lab).not.toContainText(/NaN|Infinity/);
    });
  });
}

test('the enlarged first pass keeps its scale and a missed station falls back to the full span', { tag: '@course:' + course }, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(base + 'ground-tracks-and-visibility');
  const lab = page.locator('.experiment');
  const elevation = lab.getByRole('img', { name: /Station elevation/ });
  const set = (name, v) => lab.getByRole('slider', { name }).fill(String(v));
  await expect(elevation).toContainText('Elapsed time (s)');
  await expect(metric(lab, 'First window')).toHaveText('0.00 s to 264.83 s');
  await expect(lab).toContainText('Already in view at the start. Contact ends at 264.83 s.');
  for (const [latitude, peak] of [[10, '41.8° at 143 s'], [20, '21.1° at 287 s']]) {
    await set('Station latitude', latitude);
    await expect(lab).toContainText('Peak elevation is '+peak);
  }
  await set('Station latitude', 0);
  const ticks = await elevation.locator('text').allTextContents();
  await set('Elevation mask', 30);
  await expect(metric(lab, 'First window')).toHaveText('0.00 s to 128.32 s');
  expect(await elevation.locator('text').allTextContents()).toEqual(ticks);
  await lab.getByRole('radio', { name: 'Two orbits' }).click();
  await expect(elevation).toContainText('Elapsed time (min)');
  await lab.getByRole('radio', { name: 'First pass' }).click();
  await set('Station latitude', 85);
  await expect(lab.getByRole('radio', { name: 'First pass' })).toHaveCount(0);
  await expect(lab).toContainText('No pass detected in two orbits.');
});
