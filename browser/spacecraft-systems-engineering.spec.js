import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';

const course = catalog.coursesById.get('spacecraft-systems-engineering');

test.describe('Spacecraft Systems Engineering interactions', () => {
  async function openLab(page, lessonId) {
    const lesson = course.lessonsById.get(lessonId);
    await page.goto('/' + courseHref(course, lesson));
    const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
    await expect(lab.locator('.spacecraft-controls').first()).toBeVisible();
    return lab;
  }

  test('the angle moves one estimated pixel while the true footprint stays fixed', async ({ page }) => {
    const lab = await openLab(page, 'requirements-from-science');
    const slider = lab.getByRole('slider', { name: 'Angle error' });
    const map = lab.getByRole('img', { name: /estimated centre/ });
    const position = () => map.locator('circle').getAttribute('cx').then(Number);
    const trueCentre = 96;
    const pixelWidth = 104;
    await expect(lab.locator('.lab-stage-badge[role=status]')).toHaveText('57.6 m shift');
    expect((await position() - trueCentre) / pixelWidth).toBeCloseTo(0.96, 3);
    await slider.fill('0.003');
    await expect(lab.locator('.lab-stage-badge[role=status]')).toHaveText('28.8 m shift');
    expect((await position() - trueCentre) / pixelWidth).toBeCloseTo(0.48, 3);
    await slider.press('Home');
    await expect(lab).toContainText('The two centres coincide.');
    expect(await position()).toBe(trueCentre);
    await slider.press('End');
    await expect(lab.locator('.lab-stage-badge[role=status]')).toHaveText('115.2 m shift');
    await expect(lab).toContainText('moved clear of the true one');
    expect((await position() - trueCentre) / pixelWidth).toBeCloseTo(1.92, 3);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
    await expect(slider).toHaveValue('0.006');
  });

  test('the mass bench distinguishes a reserve shortfall from exceeding the launch limit', async ({ page }) => {
    const lab = await openLab(page, 'mass-budget-and-margins');
    const mass = lab.getByRole('slider', { name: 'Radiometer basic mass' });
    const maturity = lab.getByRole('combobox', { name: 'Radiometer maturity' });
    const predicted = lab.locator('dl div').filter({ hasText: 'Predicted mass' }).locator('dd');
    await expect(predicted).toHaveText('83.355 kg');
    await maturity.selectOption('existing');
    await expect(predicted).toHaveText('80.955 kg');
    await maturity.selectOption('new');
    await mass.fill('19');
    await expect(predicted).toHaveText('86.955 kg');
    await expect(lab).toContainText('1.455 kg short of the required reserve');
    await expect(lab.locator('.lab-stage-badge[role=status]')).toHaveText('Reserve below policy');
    await lab.getByRole('combobox', { name: 'Bus option' }).selectOption('redundant');
    await expect(predicted).toHaveText('88.495 kg');
    await mass.press('End');
    await lab.getByRole('slider', { name: 'Mass allocation' }).press('Home');
    await lab.getByRole('slider', { name: 'Required reserve' }).press('End');
    await expect(lab).toContainText('exceeds the launch limit by 24.295 kg');
    await expect(lab.locator('.lab-stage-badge[role=status]')).toHaveText('Over launch limit');
    await expect(lab).toContainText('43.045 kg above the policy limit');
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(predicted).toHaveText('83.355 kg');
    await expect(lab.locator('.lab-stage-badge[role=status]')).toHaveText('Reserve policy met');
  });

  for (const [width, colorScheme] of [[320, 'dark'], [1280, 'light']]) {
    test(`course drawings stay legible and expand in reading order at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      test.setTimeout(180_000);
      for (const lesson of course.lessons) {
        await page.goto('/' + courseHref(course, lesson));
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
        const drawings = page.locator('main .static-illustration');
        await expect(drawings).toHaveCount(1 + Object.keys(lesson.conceptFigures ?? {}).length);
        if (lesson.lab) await expect(page.locator('.spacecraft-controls').first()).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        const collisions = await page.locator('main svg[role=img]').evaluateAll(images => {
          const problems = [];
          for (const image of images) {
            const frame = image.getBoundingClientRect();
            const seen = [];
            for (const label of image.querySelectorAll('text')) {
              const box = label.getBoundingClientRect();
              if (box.left < frame.left || box.right > frame.right || box.top < frame.top || box.bottom > frame.bottom) {
                problems.push(label.textContent);
              }
              for (const [other, rect] of seen) {
                if (rect.right > box.left && box.right > rect.left && rect.bottom > box.top && box.bottom > rect.top) {
                  problems.push([label.textContent, other]);
                }
              }
              seen.push([label.textContent, box]);
            }
          }
          return problems;
        });
        expect(collisions, lesson.id).toEqual([]);
        for (const drawing of await drawings.all()) {
          const expand = drawing.getByRole('button', { name: 'Expand diagram' });
          await expand.press('Enter');
          await drawing.getByRole('button', { name: 'Zoom in on diagram' }).press('Enter');
          await drawing.getByRole('region', { name: 'Expanded diagram' }).press('End');
          await page.keyboard.press('Escape');
          await expect(drawing.locator('.figure-zoom')).toHaveCount(0);
          await expect(expand).toBeFocused();
        }
      }
    });
  }

  test('the camera can record four images but only transmit data already waiting', async ({ page }) => {
    const lab = await openLab(page, 'data-volume-and-downlink');
    const remaining = lab.locator('dl div').filter({ hasText: 'Still waiting' }).locator('dd');
    await expect(remaining).toHaveText('0.0 Gbit');
    await lab.getByRole('slider').fill('2');
    await expect(remaining).toHaveText('14.4 Gbit');
    await expect(lab.locator('.lab-stage-badge[role=status]')).toHaveText('Peak 14.4 Gbit');
  });

  test('an edge-on array has no finite sizing solution', async ({ page }) => {
    const lab = await openLab(page, 'solar-array-sizing');
    const angle = lab.getByRole('slider');
    await angle.fill('60');
    await expect(lab.locator('.lab-stage-badge[role=status]')).toHaveText('0.779 m²');
    await angle.press('End');
    await expect(lab.locator('.lab-stage-badge[role=status]')).toHaveText('No finite area');
    await expect(lab).not.toContainText(/Infinity|NaN/);
  });

  test('one normal sample interrupts a run and the next low starts a new count', async ({ page }) => {
    const lab = await openLab(page, 'fault-management');
    await expect(lab.locator('.lab-stage-badge[role=status]')).toHaveText('Flag raised');
    await lab.getByRole('combobox', { name: 'Sample 2' }).selectOption('normal');
    await expect(lab.locator('.lab-stage-badge[role=status]')).toHaveText('No flag');
    await expect(lab.locator('dl div').filter({ hasText: 'Final count' }).locator('dd')).toHaveText('1');
  });

  test('signed slews preserve overshoot and reset restores the forward slew', async ({ page }) => {
    const lab = await openLab(page, 'rigid-body-attitude-dynamics');
    const requested = lab.getByRole('slider', { name: 'Requested angle' });
    const overshoot = lab.locator('dl div').filter({ hasText: 'Overshoot along the target direction' }).locator('dd');
    const forward = await overshoot.textContent();
    await requested.fill('-30');
    await expect(requested).toHaveAttribute('aria-valuetext', '-30 °');
    await expect(overshoot).toHaveText(forward);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(requested).toHaveValue('30');
  });

  test('the displayed shared-path survival reflects the common-cause rate', async ({ page }) => {
    const lab = await openLab(page, 'reliability-and-redundancy');
    const rate = lab.getByRole('slider', { name: 'Common-cause failure rate' });
    const survival = lab.locator('dl div').filter({ hasText: 'Shared path survival' }).locator('dd');
    await expect(survival).toHaveText('95.7%');
    await rate.press('Home');
    await expect(survival).toHaveText('100.0%');
  });

  test('disabling the default heater lowers the minimum temperature and removes its load', async ({ page }) => {
    const lab = await openLab(page, 'heaters-and-thermal-transients');
    const minimum = lab.locator('dl div').filter({ hasText: 'Lowest temperature' }).locator('dd');
    const power = lab.locator('dl div').filter({ hasText: 'Average heater draw' }).locator('dd');
    await expect(minimum).toHaveText('10.0 °C');
    await expect(power).toHaveText('2.48 W');
    await lab.getByRole('combobox', { name: 'Survival heater' }).selectOption('off');
    await expect(minimum).toHaveText('5.0 °C');
    await expect(power).toHaveText('0.00 W');
  });

  test('the structure lab uses the selected material’s strength basis', async ({ page }) => {
    const lab = await openLab(page, 'strength-and-margins-of-safety');
    const material = lab.getByRole('combobox', { name: 'Illustrative material' });
    await expect(lab.locator('dt').getByText('Yield margin of safety')).toBeVisible();
    await material.selectOption('cfrp');
    await expect(lab.locator('dt').getByText('Ultimate margin of safety')).toBeVisible();
    await lab.getByText('Inspect exact model values', { exact: true }).press('Enter');
    await expect(lab.getByRole('row', { name: /Assumed ultimate comparison/ })).toHaveText(/500\.00.*MPa/);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(material).toHaveValue('aluminium');
  });

  test('the coupled trade reflects array, battery and contact effects in the same budget', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    const lab = await openLab(page, 'coupled-resource-trade');
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await expect(lab.getByText('All five checks pass', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Solar array area' }).fill('0.35');
    await lab.getByText('Inspect exact model values', { exact: true }).press('Enter');
    const region = lab.getByRole('region', { name: 'Inspect exact model values' });
    const table = region.getByRole('table');
    for (const label of ['Array power', 'Depth of discharge']) {
      const check = table.getByRole('row').filter({ has: page.getByRole('rowheader', { name: label, exact: true }) });
      await expect(check.getByText('Fail', { exact: true })).toBeVisible();
    }
    await region.press('End');
    await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await lab.getByRole('slider', { name: 'Imaging per orbit' }).fill('10');
    await expect(lab.locator('dl div').filter({ hasText: 'Binding check' })).toContainText('Daily downlink capacity');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('keyboard users can change the bus path emphasis and pan the expanded figure', async ({ page }) => {
    await page.goto('/' + courseHref(course, course.lessonsById.get('payload-and-bus')));
    const main = page.getByRole('main');
    const allPaths = main.getByRole('radio', { name: 'All paths' });
    await allPaths.press('ArrowRight');
    const power = main.getByRole('radio', { name: 'Electrical power' });
    await expect(power).toBeChecked();
    await expect(power).toBeFocused();

    const expand = main.locator('figure').filter({ hasText: 'Across the payload boundary' }).getByRole('button', { name: 'Expand diagram' });
    await expand.press('Enter');
    await page.getByRole('button', { name: 'Zoom in on diagram' }).press('Enter');
    await page.getByRole('region', { name: 'Expanded diagram' }).press('ArrowRight');
    await page.keyboard.press('Escape');
    await expect(expand).toBeFocused();
  });

  test('battery equation defines usable depth and eclipse duration for the learner', async ({ page }) => {
    const lesson = course.lessonsById.get('batteries-and-depth-of-discharge');
    await page.goto('/' + courseHref(course, lesson));
    const equation = page.locator('#concepts .equation-trigger').filter({
      has: page.locator('annotation').filter({ hasText: 'C \\ge P_e' }),
    });
    await equation.press('Enter');
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toContainText('Permitted discharge as a fraction of capacity.');
    await expect(tooltip).toContainText('Eclipse duration in hours for this formula.');
    await page.keyboard.press('Escape');
    await expect(equation).toBeFocused();
  });

  test('unused energy in orbit one does not hide a later recharge failure', async ({ page }) => {
    const lab = await openLab(page, 'orbit-energy-balance');
    const array = lab.getByRole('slider', { name: 'Array power at the bus' });
    await array.fill('85');
    await expect(lab).toContainText('NOT FULLY RECHARGED');
    await expect(lab.getByText('Not used', { exact: true })).toHaveCount(0);
    await expect(lab.locator('.spacecraft-stage-foot').filter({ hasText: 'Daylight end' })).toContainText('97.6%');
    await expect(lab.locator('.spacecraft-stage-foot').filter({ hasText: 'Next sunrise' })).toContainText('68.9%');
    await array.fill('53');
    await lab.getByRole('slider', { name: 'Eclipse duration' }).fill('0');
    await expect(lab).toContainText('NO SURPLUS');
  });

  test('doubling density doubles the drag bar without rescaling the other torques', async ({ page }) => {
    const lab = await openLab(page, 'disturbance-torques');
    const density = lab.getByRole('slider', { name: 'Air density at this altitude' });
    await expect(density).toHaveValue('0.42');
    await expect(density).toHaveAttribute('max', '4');
    const bars = lab.getByRole('img', { name: /Four estimated disturbance/ }).locator('g > rect[height="22"]');
    await expect(bars).toHaveCount(4);
    const widths = () => bars.evaluateAll(rects => rects.map(rect => rect.width.baseVal.value));
    const before = await widths();
    await density.fill('0.84');
    const after = await widths();
    expect(after.slice(0, 3)).toEqual(before.slice(0, 3));
    expect(after[3]).toBeCloseTo(before[3] * 2);
    await expect(lab).toContainText('LARGEST · GRAVITY GRADIENT');
  });
});
