import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { expectLessonFigures } from './fixtures/course-experience.js';
import { labelProblems } from './fixtures/label-problems.js';

const course = catalog.coursesById.get('space-environment-space-weather');
const cases = {
  screening: ['7.43 m', 3, '3.72 m', '7.43 m', '2.48 m'],
  'field-line': ['6371 km', -45, '19113 km', '19113 km', '2013 km'],
  southward: ['6 mV/m', 20, '0 mV/m', '12 mV/m', '0 mV/m'],
  'belt-visits': ['720,000 /cm²', 4, '1,440,000 /cm²', '0 /cm²', '1,800,000 /cm²'],
  'layer-charge': ['63.2 kV/m', 20, '86.5 kV/m', '0.0 kV/m', '95.0 kV/m'],
  'cold-plate': ['0.15%', -1, '0.10%', '0.00%', '0.60%'],
  'hit-chance': ['63.21%', 20, '86.47%', '0.00%', '95.02%'],
  optics: ['3 points · pass', -3, '6 points · fail', '20 points · fail', '0 points · pass'],
  'particle-exposure': ['9,000 per cm²', 12, '12,000 per cm²', '6,000 per cm²', '15,000 per cm²'],
  'solar-irradiance': ['1,361 W/m²', 10, '605 W/m²', '5,444 W/m²', '340 W/m²'],
};

async function checkLab(lab, id, activate) {
  const [initial, steps, comparison, minimum, maximum] = cases[id];
  const slider = lab.getByRole('slider');
  const result = lab.locator('.lab-stage-badge').last();
  await expect(result).toHaveText(initial);
  // Longer readouts must not wrap the header and move the slider during a drag.
  const sliderOffset = () =>
    slider.evaluate(el => el.getBoundingClientRect().top - el.closest('.experiment').getBoundingClientRect().top);
  const initialOffset = await sliderOffset();
  for (let i = 0; i < Math.abs(steps); i++) await slider.press(steps < 0 ? 'ArrowLeft' : 'ArrowRight');
  await expect(result).toHaveText(comparison);
  if (['particle-exposure', 'solar-irradiance'].includes(id))
    await expect(lab.locator('.lab-caption')).toContainText(
      id === 'particle-exposure' ? 'contribute equally' : '2.25 times',
    );
  for (const [key, expected] of [
    ['Home', minimum],
    ['End', maximum],
  ]) {
    await slider.press(key);
    await expect(result).toHaveText(expected);
    await expect.poll(sliderOffset).toBeCloseTo(initialOffset, 0);
    await expect.poll(() => lab.locator('.system-drawing svg').evaluateAll(labelProblems)).toEqual([]);
  }
  await activate(lab.getByRole('button', { name: 'Reset lab parameters' }));
  await expect(result).toHaveText(initial);
}

for (const width of [320, 1280]) {
  test.describe('Space environment at ' + width + 'px', { tag: '@course:' + course.id }, () => {
    test.use({
      viewport: { width, height: 820 },
      hasTouch: width === 320,
      reducedMotion: 'reduce',
    });
    for (const colorScheme of ['light', 'dark']) {
      test('read, enlarge and compare in ' + colorScheme, async ({ page }) => {
        test.setTimeout(300_000);
        await page.emulateMedia({ colorScheme });
        const activate = button => (width === 320 ? button.tap() : button.click());
        for (const lesson of course.lessons) {
          await page.goto('/' + courseHref(course, lesson));
          await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
          await expectLessonFigures(page, lesson);
          if (lesson.lab) await expect(page.locator('.experiment .lab-stage-plot').first()).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          const pictures = page.locator('.static-illustration > svg, .experiment .system-drawing svg');
          await expect.poll(() => pictures.evaluateAll(labelProblems), lesson.id).toEqual([]);
          for (const open of await page.locator('.expand-figure').all()) {
            await activate(open);
            const dialog = page.getByRole('dialog');
            await activate(dialog.getByRole('button', { name: 'Zoom in on diagram' }));
            const region = page.getByRole('region', {
              name: 'Expanded diagram',
              includeHidden: true,
            });
            await region.press('End');
            await expect.poll(() => region.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
            expect.soft(await region.locator('svg').evaluateAll(labelProblems), lesson.id).toEqual([]);
            await page.keyboard.press('Escape');
            // Escape restores native focus before the queued close handler focuses the opener again.
            // Wait for React to remove the zoom view so that handler cannot take the next slider key.
            await expect(region).toHaveCount(0);
            await expect(open).toBeFocused();
          }
          if (cases[lesson.lab]) await checkLab(page.locator('.experiment'), lesson.lab, activate);
          await page.evaluate(() => {
            document.documentElement.style.fontSize = '200%';
          });
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
          await expect.poll(() => pictures.evaluateAll(labelProblems)).toEqual([]);
          await page.evaluate(() => {
            document.documentElement.style.fontSize = '';
          });
        }
      });
    }
  });
}

test(
  'Combine pulse and warning controls and distinguish a capped trace',
  { tag: '@course:' + course.id },
  async ({ page }) => {
    const open = async lesson => {
      await page.goto('/' + courseHref(course, lesson));
      const lab = page.locator('.experiment');
      await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
      return lab;
    };
    const pulse = await open(course.lessons.find(l => l.lab === 'pulse-delay'));
    await expect(pulse.locator('.lab-stage-badge').last()).toHaveText('13.44 ns');
    await pulse.getByRole('slider').first().press('End');
    await expect(pulse.locator('.lab-stage-badge').last()).toHaveText('3.36 ns');
    await pulse.getByRole('slider').last().press('Home');
    await expect(pulse.locator('.lab-stage-badge').last()).toHaveText('0.00 ns');

    const warning = await open(course.lessons.find(l => l.lab === 'lead-time'));
    await warning.getByRole('slider').last().press('End');
    await expect(warning.locator('.lab-stage-badge').last()).toHaveText('0 min');
    await warning.getByRole('slider').first().press('Home');
    await expect(warning.locator('.lab-stage-badge').last()).toHaveText('23.33 min');

    const drift = await open(course.lessons.find(l => l.id === 'drift-shells-and-trapping'));
    await expect(drift).toContainText('Traced maximum latitude');
    await expect(drift).toContainText('Round-trip bounce');
    await drift.getByRole('slider', {name:/Equatorial pitch/}).press('End');
    await expect(drift).toContainText('63.53 s westward');
    await expect(drift).toContainText('Full turn in 63.22 s');
    await drift.getByRole('slider', { name: /energy/i }).press('Home');
    await expect(drift).toContainText('Step cap reached');
    await expect(drift).not.toContainText('Full turn in');
  },
);

test('The gyro circle halves at 30° and doubles at half field', { tag: '@course:' + course.id }, async ({ page }) => {
  const lesson = course.lessons.find(l => l.lab === 'particle-motion' && l.labOptions.mode === 'uniform');
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.locator('.experiment');
  const current = lab.locator('circle:has(+ circle[stroke-dasharray])');
  const radius = async () => Number(await current.getAttribute('r'));
  const start = await radius();
  expect(start).toBeGreaterThan(0);
  const pitch = lab.getByRole('slider', { name: /Pitch angle/ });
  for (let i = 0; i < 12; i++) await pitch.press('ArrowLeft');
  expect(await radius()).toBeCloseTo(start / 2);
  await pitch.press('End');
  const field = lab.getByRole('slider', { name: /Field strength/ });
  for (let i = 0; i < 5; i++) await field.press('ArrowLeft');
  expect(await radius()).toBeCloseTo(start * 2);
  await field.press('Home');
  await lab.getByRole('slider', { name: /Kinetic energy/ }).press('End');
  await expect(lab).toContainText('Scale · 1/32 of starting size');
  expect(await radius()).toBeLessThanOrEqual(start * 2);
});
