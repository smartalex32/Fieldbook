import { devices, expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { openCourseUnits } from './fixtures/course-navigation.js';
import { labMetric, openLab } from './fixtures/picture-checks.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

const course = catalog.coursesById.get('communications-engineering');

const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const labLessons = [...new Map(lessons.filter(lesson => lesson.lab).map(lesson => [lesson.lab, lesson])).values()];

test.describe.configure({ mode: 'parallel' });

checkCourseExperience(course.id, { checkConsole: true });
checkCoursePictures(course);

for (const [width, colorScheme] of [[320, 'light'], [320, 'dark'], [1280, 'light'], [1280, 'dark']]) {
  test(`lab boundaries and controls at ${width}px in ${colorScheme} with 200% text`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const lesson of labLessons) {
      await test.step(lesson.lab, async () => {
        const lab = await openLab(page, course, lesson.id);
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
        for (const role of ['slider', 'combobox', 'img']) {
          for (const item of await lab.getByRole(role).all()) await expect(item).toHaveAccessibleName(/\S/);
        }
        for (const slider of await lab.getByRole('slider').all()) {
          const initial = await slider.inputValue();
          const [min, max] = await slider.evaluate(element => [element.min, element.max]);
          for (const [key, value] of [['Home', min], ['End', max]]) {
            await slider.press(key);
            await expect(slider).toBeFocused();
            await expect(slider).toHaveValue(value);
            await expect(lab.locator('.lab-metrics')).not.toContainText(/\b(?:NaN|Infinity)\b/);
            expect(await lab.locator('svg path[d*="NaN"], svg path[d*="Infinity"]').count()).toBe(0);
          }
          await reset.press('Enter');
          await expect(reset).toBeFocused();
          await expect(slider).toHaveValue(initial);
        }
        for (const select of await lab.getByRole('combobox').all()) {
          const initial = await select.inputValue();
          const alternative = await select.locator('option').evaluateAll((options, value) =>
            options.find(option => !option.disabled && option.value !== value)?.value, initial,
          );
          if (alternative === undefined) continue;
          await select.selectOption(alternative);
          await expect(select).toHaveValue(alternative);
          await expect(lab.locator('.lab-metrics')).not.toContainText(/\b(?:NaN|Infinity)\b/);
          await reset.press('Enter');
          await expect(select).toHaveValue(initial);
        }
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      });
    }
    expect(errors).toEqual([]);
  });
}

for (const [width, colorScheme] of [[320, 'dark'], [1280, 'light']]) {
  test(`each unit leads from its introduction into practice at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const main = page.getByRole('main');
    for (const { lessons: unitLessons } of units) {
      const [intro] = unitLessons;
      const practice = unitLessons.find(lesson => !lesson.intro);
      await page.goto('/' + courseHref(course, practice));
      const preparation = (await openCourseUnits(page)).getByRole('link', { name: intro.title, exact: true });
      await expect(preparation).toHaveAttribute('href', courseHref(course, intro));
      await preparation.press('Enter');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(intro.title);
      for (const next of unitLessons.slice(1, unitLessons.indexOf(practice) + 1)) {
        await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(next.title);
      }
    }
  });
}

test('foundation and waveform labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'link-chain');
  await expect(labMetric(lab, 'Airtime')).toHaveText('256 ms');
  await expect(labMetric(lab, 'Radio active')).toHaveText('0.427%');
  await lab.getByRole('slider', { name: 'Extra bits' }).fill('128');
  await expect(labMetric(lab, 'Airtime')).toHaveText('320 ms');
  await lab.getByRole('slider', { name: 'Time between reports' }).fill('30');
  await expect(labMetric(lab, 'Airtime')).toHaveText('320 ms');
  await expect(labMetric(lab, 'Radio active')).toHaveText('1.067%');

  lab = await openLab(page, course, 'thermal-noise-and-budget');
  await expect(labMetric(lab, 'Link margin')).toHaveText('9.33 dB');
  const excess = lab.getByRole('slider', { name: 'Excess loss' });
  await excess.fill('32');
  await expect(labMetric(lab, 'Link margin')).toHaveText('−2.67 dB');
  await excess.fill('20');
  await lab.getByRole('slider', { name: 'Distance' }).fill('2');
  await expect(labMetric(lab, 'Link margin')).toHaveText('3.31 dB');

  lab = await openLab(page, course, 'entropy-and-information');
  await expect(labMetric(lab, 'Information, I(X;Y)')).toHaveText('0.456 bits');
  await lab.getByRole('slider', { name: 'Labels flipped' }).fill('50');
  await expect(labMetric(lab, 'Information, I(X;Y)')).toHaveText('0.000 bits');

  lab = await openLab(page, course, 'bandwidth-and-capacity');
  await lab.getByRole('radio', { name: '4', exact: true }).click();
  await expect(labMetric(lab, 'Noiseless rate')).toHaveText('50.00 kbit/s');
  await expect(labMetric(lab, 'Capacity')).toHaveText('28.96 kbit/s');

  lab = await openLab(page, course, 'constellations');
  await lab.getByRole('slider', { name: 'I weight' }).fill('0.6');
  await expect(labMetric(lab, 'Phase')).toHaveText('45.0°');
  await lab.getByRole('radio', { name: 'Many symbols in noise' }).click();
  await expect(labMetric(lab, 'Gap between nearest points')).toHaveText('1.41');
  await lab.getByRole('radio', { name: '16-QAM' }).click();
  await expect(labMetric(lab, 'Gap between nearest points')).toHaveText('0.63');

  lab = await openLab(page, course, 'measuring-error');
  await expect(labMetric(lab, 'Predicted bit error')).toHaveText('7.86%');
  await lab.getByRole('slider', { name: 'Energy per bit' }).fill('6');
  await expect(labMetric(lab, 'Predicted bit error')).toHaveText('0.24%');

  lab = await openLab(page, course, 'pulse-shaping-and-eyes');
  await lab.getByRole('slider', { name: 'Echo gain' }).fill('0.5');
  await expect(labMetric(lab, 'Opening on this chart')).toHaveText('1.00');
});

test('coding and receiver labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'parity-checksum-crc');
  await expect(labMetric(lab, 'Parity check')).toHaveText('missed');
  await expect(labMetric(lab, 'Cyclic redundancy check')).toHaveText('caught');
  for (const bit of [6, 2, 4]) await lab.getByRole('checkbox', { name: `Bit ${bit}` }).click();
  await expect(labMetric(lab, 'Parity check')).toHaveText('caught');
  await expect(labMetric(lab, 'Cyclic redundancy check')).toHaveText('missed');

  lab = await openLab(page, course, 'interleaving-and-retries');
  await expect(labMetric(lab, 'Fate of word A')).toHaveText('1 payload bit wrong');
  await lab.getByRole('radio', { name: 'Interleaved' }).click();
  await expect(lab.getByText('both words recovered', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Burst length' }).fill('3');
  await expect(lab.getByText('1 word damaged', { exact: true })).toBeVisible();

  lab = await openLab(page, course, 'convolutional-and-viterbi');
  await expect(labMetric(lab, 'Decoded message')).toHaveText('10');
  await expect(labMetric(lab, 'Lowest cost')).toHaveText('1');
  await lab.getByRole('checkbox', { name: 'Bit 4' }).click();
  await expect(labMetric(lab, 'Lowest cost')).toHaveText('0');

  lab = await openLab(page, course, 'timing-and-carrier');
  await lab.getByRole('slider', { name: 'Echo' }).fill('0.9');
  await lab.getByRole('slider', { name: 'Noise' }).fill('1.5');
  await expect(lab.getByText('highest at 6, a false start', { exact: true })).toBeVisible();
  await lab.getByRole('radio', { name: 'Follow the phase' }).click();
  await expect(labMetric(lab, 'Estimated offset')).toHaveText('125 Hz');
  await expect(lab.getByText('estimate is right', { exact: true })).toBeVisible();
  for (const offset of ['250', '-250']) {
    await lab.getByRole('slider', { name: 'Real frequency offset' }).fill(offset);
    await expect(lab.getByText('two answers fit', { exact: true })).toBeVisible();
    await expect(labMetric(lab, 'Angle seen')).toHaveText('±180°');
    await expect(labMetric(lab, 'Estimated offset')).toHaveText('±250 Hz');
  }
  await lab.getByRole('slider', { name: 'Real frequency offset' }).fill('600');
  await lab.getByRole('slider', { name: 'Time between pilots' }).fill('2.5');
  await expect(lab.getByText('two answers fit, both wrong', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Time between pilots' }).fill('2');
  await lab.getByRole('slider', { name: 'Real frequency offset' }).fill('300');
  await expect(lab.getByText('1 whole turn was missed', { exact: true })).toBeVisible();
  await expect(labMetric(lab, 'Estimated offset')).toHaveText('−200 Hz');
  await lab.getByRole('slider', { name: 'Time between pilots' }).fill('1.5');
  await expect(labMetric(lab, 'Estimated offset')).toHaveText('300 Hz');
  await lab.getByRole('slider', { name: 'Real frequency offset' }).fill('600');
  await lab.getByRole('slider', { name: 'Time between pilots' }).fill('4');
  await expect(lab.getByText('2 whole turns were missed', { exact: true })).toBeVisible();

  lab = await openLab(page, course, 'channel-estimation-and-equalisation');
  await expect(labMetric(lab, 'Gain at this tone')).toHaveText('0.50');
  await lab.getByRole('slider', { name: 'Echo gain' }).fill('1');
  await expect(labMetric(lab, 'To undo the path')).toHaveText('not possible');
  await lab.getByRole('slider', { name: 'Tone', exact: true }).fill('1');
  await expect(labMetric(lab, 'To undo the path')).toHaveText('× 0.71, turn +45°');
});

test('sharing and system labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'multiplexing-and-spreading');
  await expect(labMetric(lab, 'Decision')).toHaveText('reads −1, wrong');
  await lab.getByRole('slider', { name: 'Early by' }).fill('0');
  for (const strength of ['4', '0.5']) {
    await lab.getByRole('slider', { name: 'Strength compared with A' }).fill(strength);
    await expect(labMetric(lab, 'Average')).toHaveText('+1.00');
  }

  lab = await openLab(page, course, 'ofdm-guard-and-overhead');
  await expect(labMetric(lab, 'Do they separate?')).toHaveText('no');
  for (const turns of ['1', '2']) {
    await lab.getByRole('slider', { name: 'Extra turns' }).fill(turns);
    await expect(labMetric(lab, 'Do they separate?')).toHaveText('yes');
  }

  lab = await openLab(page, course, 'mimo-and-adaptation');
  await expect(labMetric(lab, 'Largest error ÷ noise')).toHaveText('1.4×');
  await lab.getByRole('slider', { name: 'Angle between the arrows' }).fill('0');
  await expect(labMetric(lab, 'Streams that fit')).toHaveText('1');

  lab = await openLab(page, course, 'software-defined-radio');
  await expect(lab.getByText('too loud', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Peak level' }).fill('1');
  await expect(lab.getByText('capture is good', { exact: true })).toBeVisible();
  await expect(labMetric(lab, 'Samples cut off')).toHaveText('0 of 17');
  await lab.getByRole('slider', { name: 'Tone' }).fill('4');
  await expect(lab.getByText('at half the sample rate', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Tone' }).fill('7');
  await expect(labMetric(lab, 'Tone the software sees')).toHaveText('1.0 kHz');

  lab = await openLab(page, course, 'telemetry-and-iot');
  await expect(lab.getByText('most goes on listening', { exact: true })).toBeVisible();
  await lab.getByRole('radio', { name: 'Send only' }).click();
  await expect(labMetric(lab, 'Sending, on average')).toHaveText('0.512 mW');
  await expect(labMetric(lab, 'Reports never delivered')).toHaveText('10%');
  await lab.getByRole('slider', { name: 'Time between reports' }).press('End');
  await expect(lab.getByText('most goes on sleeping', { exact: true })).toBeVisible();

  lab = await openLab(page, course, 'link-evaluation');
  await expect(labMetric(lab, 'Chance of a clean run')).toHaveText('37%');
  await lab.getByRole('slider', { name: 'Reports sent' }).fill('3');
  await expect(labMetric(lab, 'Is this link ruled out?')).toHaveText('yes, by a clean run');
});

test('interleaving and reset respond to phone touch', async ({ browser, baseURL }) => {
  const device = devices['Pixel 7'];
  const page = await browser.newPage({ ...device, baseURL, reducedMotion: 'reduce' });
  try {
    const lab = await openLab(page, course, 'hamming-block-codes');
    await lab.getByRole('radio', { name: 'Interleaved' }).tap();
    await expect(lab.getByRole('radio', { name: 'Interleaved' })).toBeChecked();
    await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
    await expect(lab.getByRole('radio', { name: 'Word by word' })).toBeChecked();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(device.viewport.width);
  } finally {
    await page.close();
  }
});
