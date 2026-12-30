import { expect, test } from '@playwright/test';
import course from '../src/courses/electrical-engineering-fundamentals/course.js';

const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
const route = '/#course/' + course.id + '/';

for (const width of [320, 1280]) {
  test.describe(width + 'px', () => {
    test.use({ viewport: { width, height: 810 }, isMobile: width === 320, hasTouch: width === 320 });
    for (const theme of ['light', 'dark']) {
      test('read all circuits at 200% text and reset each experiment in ' + theme, async ({ page }) => {
        test.setTimeout(90_000);
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
          document.documentElement.style.fontSize = '200%';
        }));
        for (const lesson of lessons) {
          await page.goto(route + lesson.id);
          await expect(page.getByRole('heading', { name: lesson.title, exact: true }).first()).toBeVisible();
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          await expect(page.locator('html')).toHaveCSS('font-size', '32px');
          const drawings = page.locator('.static-illustration > svg');
          await expect(drawings).toHaveCount(1 + Object.keys(lesson.conceptFigures).length);
          const failures = await drawings.evaluateAll(async svgs => {
            await document.fonts.ready;
            const problems = [];
            for (const svg of svgs) {
              const bounds = svg.getBoundingClientRect();
              const labels = [...svg.querySelectorAll('text')];
              if (!labels.length) problems.push('Missing labels');
              const seen = [];
              for (const text of labels) {
                const box = text.getBoundingClientRect();
                const size = parseFloat(getComputedStyle(text).fontSize) * text.getScreenCTM().d;
                if (size < 10 || box.left < bounds.left - 1 || box.top < bounds.top - 1 ||
                  box.right > bounds.right + 1 || box.bottom > bounds.bottom + 1) problems.push(text.textContent);
                for (const other of seen) {
                  if (Math.min(box.right, other.right) - Math.max(box.left, other.left) > 1 &&
                    Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top) > 2) problems.push('Overlap at ' + text.textContent);
                }
                seen.push(box);
              }
            }
            return problems;
          });
          expect(failures, lesson.id).toEqual([]);
          if (lesson.lab) {
            const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
            const readings = lab.locator('.lab-metrics');
            await expect(readings).toBeVisible();
            const initial = await readings.innerText();
            for (const end of ['Home','End']) {
              for (const slider of await lab.getByRole('slider').all()) {
                await slider.press(end);
                await expect(slider).toBeFocused();
              }
              await expect(lab).not.toContainText(/NaN|Infinity|undefined/);
              await lab.locator('.lab-reset').press('Enter');
              await expect.poll(() => readings.innerText()).toBe(initial);
            }
          }
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: lesson.id }).toBe(width);
        }
        expect(errors).toEqual([]);
      });
    }
  });
}

test('divider current, time constants and half-power width track the selected circuit', async ({ page }) => {
  await page.goto(route + 'source-equivalents');
  const lab = page.locator('.experiment');
  await lab.getByRole('checkbox').check();
  await expect(lab).toContainText('1.667 V');
  const load = lab.getByRole('slider', { name: 'Load resistance' });
  await load.press('ArrowRight');
  await expect(load).toHaveAttribute('aria-valuetext', '20 kΩ');
  await expect(lab).toContainText('2.000 V');
  await page.goto(route + 'rc-rl-transients');
  const resistance = lab.getByRole('slider', { name: 'Series resistance' });
  for (let i=0;i<10;i++) await resistance.press('ArrowRight');
  await expect(lab).toContainText('2.00 ms');
  await lab.getByRole('combobox').selectOption('rl');
  await expect(lab).toContainText('0.50 ms');
  await resistance.press('Home');
  await expect(lab).toContainText('2.00 ms');
  await resistance.press('End');
  await expect(lab).toContainText('0.20 ms');
  await page.goto(route + 'resonance-frequency-response');
  await expect(lab).toContainText('79.58 Hz');
  for (let i=0;i<15;i++) await resistance.press('ArrowRight');
  await expect(lab).toContainText('318.31 Hz');
  await expect(lab).toContainText('1.0000');
});

test('a single step moves the charge markers and zero volts stops them', async ({ page }) => {
  for (const id of ['current-resistance-power', 'series-parallel']) {
    await page.goto(route + id);
    const lab = page.locator('.experiment');
    const step = lab.getByRole('button', { name: 'Step', exact: true });
    await expect(step).toBeEnabled();
    const drawing = lab.locator('svg[role=img]').first();
    const start = await drawing.innerHTML();
    await step.press('Enter');
    await expect.poll(() => drawing.innerHTML()).not.toBe(start);
    await lab.getByRole('button', { name: 'Reset playback' }).press('Enter');
    await expect.poll(() => drawing.innerHTML()).toBe(start);
    await lab.getByRole('slider', { name: 'Source voltage' }).press('Home');
    await expect(step).toBeDisabled();
    await expect(lab.getByRole('button', { name: 'Play playback' })).toBeDisabled();
    await expect(lab.locator('.lab-metrics')).toContainText('0.000 mA');
  }
});

test('each new experiment reaches the comparison requested in its lesson', async ({ page }) => {
  const lab = page.locator('.experiment');
  const slider = lab.getByRole('slider');
  for (const [id, keys, result] of [
    ['kirchhoff', ['ArrowRight'], '8.00 mA'],
    ['transformers', ['End'], '1.00 W'],
    ['diodes-transistors', ['Home', ...Array(4).fill('ArrowRight')], '0.4 V'],
    ['adc-dac', Array(8).fill('ArrowRight'), '50 Hz'],
    ['power-conversion', Array(16).fill('ArrowLeft'), '2.50 V'],
  ]) {
    await page.goto(route + id);
    for (const key of keys) await slider.press(key);
    await expect(lab.locator('.lab-metrics')).toContainText(result);
    if (id === 'diodes-transistors') await expect(lab.locator('.lab-metrics')).toContainText('0.0 mA');
    if (id === 'adc-dac') {
      for (let i = 0; i < 4; i++) await slider.press('ArrowLeft');
      await expect(lab).toContainText('boundary case depends on phase');
    }
  }
  await page.goto(route + 'measurement-emc-safety');
  await expect(lab).toContainText('2.381 V');
  await lab.getByRole('slider', { name: 'Load resistance' }).press('End');
  await expect(lab).toContainText('2.488 V');
});

test('electric and magnetic flux open distinct definitions', async ({page}) => {
  for (const [lesson, term, unit] of [
    ['charge-field-voltage', 'Electric flux', 'V·m'],
    ['transformers', 'magnetic flux', 'webers'],
  ]) {
    await page.goto(route + lesson);
    await page.getByRole('button', {name:term,exact:true}).first().click();
    await expect(page.getByRole('tooltip')).toContainText(unit);
    await expect(page.getByRole('button', {name:'flux',exact:true})).toHaveCount(0);
  }
});

test('the divider shows volts to three decimals without exposing later port concepts', async ({page}) => {
  await page.goto(route + 'series-parallel');
  const lab = page.locator('.experiment');
  await expect(lab.locator('.lab-metrics')).toContainText('2.500 V');
  await expect(lab.locator('.lab-metrics dt')).toHaveCount(5);
  await lab.getByRole('checkbox').check();
  await expect(lab.locator('.lab-metrics')).toContainText('1.667 V');
  await expect(lab).not.toContainText(/output resistance|R_th|mV/i);
});

test('the first AC labs give voltage its own scale and teach gain before decibels', async ({page}) => {
  const lab=page.locator('.experiment');
  await page.goto(route+'ac-phasors');
  await expect(lab.getByRole('slider')).toHaveCount(2);
  const voltage=lab.getByRole('slider',{name:'RMS voltage'});
  await voltage.press('End');
  await expect(lab.locator('.lab-metrics')).toContainText('14.14 V');
  await page.goto(route+'impedance');
  await expect(lab.getByRole('slider')).toHaveCount(1);
  await expect(lab.getByRole('combobox')).toHaveCount(0);
  await expect(lab).not.toContainText(/dB|half power|passband|RLC/i);
  await expect(lab.locator('.lab-metrics')).toContainText('0.7071');
  await page.goto(route+'op-amps-filters');
  const ratio=lab.getByRole('slider',{name:'Frequency ratio'});
  await ratio.press('Home');
  for (let i=1;i<=21;i++) {
    await ratio.press('ArrowRight');
    if (i===7) await expect(lab.locator('.lab-metrics')).toContainText('-0.97 dB');
  }
  await expect(ratio).toHaveAttribute('aria-valuetext','12.5 × corner');
  await expect(lab.locator('.lab-metrics')).toContainText('-21.97 dB');
});

test('the AC power prompt halves the current arrow and keeps active power at one watt', async ({ page }) => {
  await page.goto(route + 'ac-power');
  const lab = page.locator('.experiment');
  const scene = lab.getByRole('img', { name: /Rotating voltage and current phasors/ });
  const current = lab.getByRole('slider', { name: 'RMS current' });
  const lag = lab.getByRole('slider', { name: 'Current lag' });
  await expect(current).toHaveAttribute('max', '0.5');
  await expect(lab.locator('.lab-metrics')).toContainText('1.00 W');

  const geometry = () => scene.evaluate(svg => {
    const circle = svg.querySelector('circle');
    const distance = point => Math.hypot(point.x - circle.cx.baseVal.value, point.y - circle.cy.baseVal.value);
    const [voltage, current] = Array.from(svg.querySelectorAll('polygon'), head => distance(head.points.getItem(0)));
    const arc = svg.querySelector('path');
    return { voltage, current, radius: circle.r.baseVal.value, angleRadius: arc && distance(arc.getPointAtLength(0)) };
  });
  const before = await geometry();
  expect(before.current / before.radius).toBeCloseTo(0.8);
  expect(before.angleRadius).toBeGreaterThan(0);
  expect(before.angleRadius).toBeLessThan(Math.min(before.voltage, before.current));

  for (let step = 0; step < 12; step++) await lag.press('ArrowLeft');
  await current.press('ArrowLeft');
  await current.press('ArrowLeft');
  await expect(scene).toHaveAccessibleName(/in phase/);
  await expect(lab.locator('.lab-metrics')).toContainText('1.00 W');
  const after = await geometry();
  expect(after.angleRadius).toBeNull();
  expect(after.voltage).toBe(before.voltage);
  expect(after.current).toBeCloseTo(before.current / 2);
});
