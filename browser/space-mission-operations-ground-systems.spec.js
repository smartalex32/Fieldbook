import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { expectLessonFigures } from './fixtures/course-experience.js';
import { labelProblems } from './fixtures/label-problems.js';

const courseRoute = '/#course/space-mission-operations-ground-systems/';
const scheduleRoute = courseRoute + 'station-scheduling';

for (const { width, colorScheme, enlarged } of [
  { width: 1440, colorScheme: 'light' },
  { width: 390, colorScheme: 'dark' },
  { width: 320, colorScheme: 'light', enlarged: true },
  { width: 320, colorScheme: 'dark', enlarged: true },
  { width: 1440, colorScheme: 'light', enlarged: true },
  { width: 1440, colorScheme: 'dark', enlarged: true },
]) {
  const mobile = width <= 390;
  test.describe(`lesson header at ${width}px in ${colorScheme}${enlarged ? ' with enlarged text' : ''}`, () => {
    test.use({ viewport: { width, height: mobile ? 844 : 900 }, colorScheme, isMobile: mobile, hasTouch: mobile });

    test('keeps the description and cross-course refresher above the lesson sections', async ({ page }) => {
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const main = page.getByRole('main');
      const header = main.locator('.page-heading');
      const previous = main.getByRole('link', { name: 'Previous', exact: true });
      const activate = control => mobile ? control.tap() : control.press('Enter');

      await page.goto(courseRoute + 'mission-lifecycle');
      if (enlarged) await page.addStyleTag({ content: 'html { font-size: 200%; }' });
      await expect(header.getByRole('heading', { level: 1 })).toHaveText('Mission phases from concept to disposal');
      await expect(header.getByText('Place operations work in the correct lifecycle phase', { exact: false })).toBeVisible();
      await expect(header.getByText('Learning outcome', { exact: true })).toBeVisible();
      await expect(header.getByText('18 min', { exact: true })).toBeVisible();
      await expect(header.getByText(/Recommended first/)).toHaveCount(0);
      await expect(header.getByRole('link', { name: 'What do mission operators do?', exact: true })).toHaveCount(0);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

      await expect(previous).toHaveAttribute('href', (courseRoute + 'what-mission-operations-do').slice(1));
      const refresher = header.getByRole('link', { name: 'Open the refresher', exact: true });
      await expect(refresher).toHaveAttribute('href', '#course/systems-engineering/system-lifecycle');
      await activate(refresher);
      await expect(main.getByRole('heading', { level: 1 })).toHaveText('A system across its lifecycle');
      await page.goBack();
      await activate(previous);
      await expect(main.getByRole('heading', { level: 1 })).toHaveText('What do mission operators do?');
      await expect(header.getByRole('link', { name: 'Open the refresher', exact: true })).toHaveCount(0);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      expect(errors).toEqual([]);
    });
  });
}

test('station schedule draws all requests and separates overlapping unserved bars', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(scheduleRoute);
  const lab = page.getByRole('region', { name: 'Allocate shared ground stations' });
  const chart = lab.getByRole('img', { name: /^Station schedule/ });
  const bar = id => chart.getByText(id, { exact: true }).locator('..').locator('rect').first();
  const booked = chart.locator('rect[fill-opacity]:not([stroke-dasharray])');
  const unserved = chart.locator('rect[stroke-dasharray="4 3"]');
  const hatches = chart.locator('rect[fill^="url("]');
  for (const id of Array.from({ length: 10 }, (_, index) => `R${index + 1}`)) {
    await expect(bar(id)).toBeVisible();
  }
  await expect(booked).toHaveCount(5);
  await expect(unserved).toHaveCount(5);
  await expect(hatches).toHaveCount(4);
  await expect(lab.getByText('5 of 10', { exact: true })).toBeVisible();

  await lab.getByRole('combobox', { name: 'Scheduling policy' }).selectOption('optimal');
  await expect(booked).toHaveCount(6);
  await expect(unserved).toHaveCount(4);
  await expect(lab.getByText('6 of 10', { exact: true })).toBeVisible();

  const turnaround = lab.getByRole('slider', { name: 'Turnaround per station (min)' });
  await turnaround.press('End');
  await expect(turnaround).toBeFocused();
  await expect(booked).toHaveCount(4);
  await expect(unserved).toHaveCount(6);
  await expect(lab.getByText('4 of 10', { exact: true })).toBeVisible();
  await expect(bar('R1')).toHaveAttribute('stroke-dasharray', '4 3');
  await expect(bar('R2')).toHaveAttribute('stroke-dasharray', '4 3');
  const firstRow = await bar('R1').getAttribute('y');
  await expect(bar('R2')).not.toHaveAttribute('y', firstRow);

  await turnaround.press('Home');
  await expect(booked).toHaveCount(7);
  await expect(hatches).toHaveCount(0);
  await expect(lab.getByText('7 of 10', { exact: true })).toBeVisible();
});

test.describe('on a touch phone', () => {
  test.use({ isMobile: true, hasTouch: true, colorScheme: 'dark' });

  for (const viewportWidth of [320, 390]) {
    test(`station chart and request ledger remain usable at ${viewportWidth}px`, async ({ page }) => {
      await page.setViewportSize({ width: viewportWidth, height: 667 });
      await page.goto(scheduleRoute);
      const lab = page.getByRole('region', { name: 'Allocate shared ground stations' });
      const chart = lab.getByRole('img', { name: /^Station schedule/ });
      await expect(chart).toBeVisible();
      const turnaround = lab.getByRole('slider', { name: 'Turnaround per station (min)' });
      await turnaround.scrollIntoViewIfNeeded();
      const { width, height } = await turnaround.boundingBox();
      await turnaround.tap({ position: { x: 2, y: height / 2 } });
      await expect(turnaround).toHaveValue('0');
      await expect(lab.getByText('7 of 10', { exact: true })).toBeVisible();
      await turnaround.tap({ position: { x: width - 2, y: height / 2 } });
      await expect(turnaround).toHaveValue('15');

      await lab.getByText('Inspect requests and conflicts', { exact: true }).tap();
      await expect(lab.getByRole('row')).toHaveCount(11);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewportWidth);
      await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(turnaround).toHaveValue('5');
      await expect(lab.getByText('5 of 10', { exact: true })).toBeVisible();
    });
  }
});

const course = catalog.coursesById.get('space-mission-operations-ground-systems');
const scenarios = {
  'timely-maps': ['90%', ['ArrowRight', '80%'], ['Home', '100%'], ['End', '0%']],
  'station-buffer': ['300 Mbit', ['ArrowRight', '240 Mbit'], ['Home', '540 Mbit'], ['End', '0 Mbit']],
  'load-overlap': ['6 min', ['ArrowRight', '5 min'], ['End', '0 min']],
  calibration: ['14.62 °C', ['ArrowRight', '14.64 °C'], ['Quality', 'Unknown']],
  'delivery-retry-lab': ['1 of 2 sent', ['First receipt', '1 of 1 sent'], ['Next revision', '2 of 2 sent']],
  'settled-mode': ['Clear', ['Mode', 'Caution'], ['Home', 'Pending']],
  'recovery-hold': ['Hold', ['ArrowRight', 'Eligible', 2], ['Home', 'Hold', 1, 1]],
  'uplink-guards': ['Hold', ['ArrowLeft', 'Eligible', 5], ['Sample age', 'Hold']],
  'river-duration': ['Too large', ['ArrowLeft', 'Fits and covers', 2], ['ArrowLeft', 'Partial reach']],
};

async function compareSettings(lab, id, activate) {
  const [initial, ...changes] = scenarios[id];
  const result = lab.locator('.lab-stage-badge').last();
  await expect(result).toHaveText(initial);
  if (id === 'calibration') {
    await activate(lab.getByRole('button', { name: 'Set count to 2,000' }));
    await expect(result).toHaveText('0.00 °C');
    await activate(lab.getByRole('button', { name: 'Set count to 2,731' }));
    await expect(result).toHaveText(initial);
  }
  for (const [action, expected, steps = 1, index = 0] of changes) {
    if (['Home', 'End', 'ArrowLeft', 'ArrowRight'].includes(action)) {
      for (let i = 0; i < steps; i++) await lab.getByRole('slider').nth(index).press(action);
    } else {
      await lab.getByRole('radiogroup', { name: action }).getByRole('radio').first().press('End');
    }
    await expect(result).toHaveText(expected);
    await expect.poll(() => lab.locator('svg:visible').evaluateAll(labelProblems)).toEqual([]);
  }
  await activate(lab.getByRole('button', { name: 'Reset lab parameters' }));
  await expect(result).toHaveText(initial);
}

for (const width of [320, 1280]) {
  test.describe('Mission operations at ' + width + 'px', { tag: '@course:' + course.id }, () => {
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
          const pictures = page.locator('.static-illustration > svg, .experiment svg:visible');
          await expect.poll(() => pictures.evaluateAll(labelProblems), lesson.id).toEqual([]);
          for (const open of await page.locator('.expand-figure').all()) {
            await activate(open);
            const dialog = page.getByRole('dialog');
            await activate(dialog.getByRole('button', { name: 'Zoom in on diagram' }));
            const region = dialog.getByRole('region', {
              name: 'Expanded diagram',
            });
            await region.press('End');
            await expect.poll(() => region.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
            expect.soft(await region.locator('svg').evaluateAll(labelProblems), lesson.id).toEqual([]);
            await page.keyboard.press('Escape');
            // The close handler returns focus after the native Escape event.
            await expect(page.locator('.figure-zoom')).toHaveCount(0);
            await expect(open).toBeFocused();
          }
          if (scenarios[lesson.lab]) await compareSettings(page.locator('.experiment'), lesson.lab, activate);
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

test('Conflicting evidence can rule out every candidate', { tag: '@course:' + course.id }, async ({ page }) => {
  const lesson = course.lessons.find(l => l.lab === 'anomaly-diagnosis');
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.locator('.experiment');
  const status = lab.locator('.lab-stage-badge').last();
  await lab.getByRole('button', { name: 'Reveal next case observation' }).click();
  await expect(status).toHaveText('3 causes consistent');
  await expect(lab).toContainText('Still fits · Station, Pointing, Plan');
  await lab.getByRole('combobox', { name: /Attitude error telemetry/ }).selectOption('no');
  await expect(status).toHaveText('1 cause consistent');
  await expect(lab).toContainText('Still fits · Pointing');
  await lab.getByRole('combobox', { name: /S-band signal strength/ }).selectOption('no');
  await expect(status).toHaveText('No cause survives');
  await expect(lab).toContainText('Still fits · none');
});

test('An incomplete header clears the previous decoding until reset', { tag: '@course:' + course.id }, async ({ page }) => {
  const lesson = course.lessons.find(l => l.lab === 'packet-decoder');
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.locator('.experiment');
  const header = lab.getByRole('textbox', { name: 'Primary header in hexadecimal' });
  const badge = lab.locator('.lab-stage-badge');
  await expect(badge).toContainText('38 octets');
  for (const [input, message] of [
    ['08 01', 'at least 6 bytes'],
    ['08 01 ZZ', 'only hexadecimal digits'],
    ['08 01 C0 01 00 1F 00', 'just the six header bytes'],
  ]) {
    await header.fill(input);
    await expect(badge).toHaveText('Header not decoded');
    await expect(lab.locator('.lab-status-banner')).toContainText(message);
    await expect(lab).not.toContainText('Decoded packet size');
  }
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(badge).toContainText('38 octets');
});

test('The detailed temperature plot reflects the persistence delay', { tag: '@course:' + course.id }, async ({ page }) => {
  const lesson = course.lessons.find(l => l.lab === 'telemetry-limits');
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.locator('.experiment');
  await expect(lab.getByRole('img', { name: /Synthetic battery temperature samples/ })).toHaveCount(2);
  await expect(lab).toContainText('Cautions 2 (0 from glitches) · Actions 0 (0 from glitches)');
  await expect(lab).toContainText('Delay from first high sample · 2 min');
  await lab.getByRole('slider', { name: /Persistence/ }).press('Home');
  await expect(lab).toContainText('Cautions 4 (2 from glitches) · Actions 2 (2 from glitches)');
  await expect(lab).toContainText('Delay from first high sample · 0 min');
  await lab.getByRole('slider', { name: /Caution/ }).press('End');
  await expect(lab).toContainText('The rise stays below this caution limit');
});
