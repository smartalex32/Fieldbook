import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { expectLessonFigures } from './fixtures/course-experience.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

const radar = catalog.coursesById.get('radar');
const unitIds = [
  'arrays-and-imaging', 'systems-engineering', 'validation-and-evidence', 'radar-capstone',
  'weather-and-environment', 'traffic-and-navigation', 'earth-observation', 'military-history-and-public-service',
];
const curriculum = radar.curriculum
  .map(group => ({ ...group, units: group.units.filter(unit => unitIds.includes(unit.id)) }))
  .filter(group => group.units.length);
const lessons = curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));

/** Each prompt followed step by step: a slider with its value, a choice or a switch, then the results that the prompt names. */
const followed = {
  'digital-beamforming-adaptive': [[[], ['sum 0%', 'cancelled', '−3.4 dB']], [['Buoy'], ['sum 45%']], [[['Beacon direction', 30]], ['sum 100%', '0.0 dB']]],
  'moving-platform-clutter': [[[['Look direction', 0]], ['closing +60 m/s']], [[['Look direction', 90]], ['closing 0 m/s']], [[['Look direction', 180]], ['closing −60 m/s']]],
  'mimo-virtual-apertures': [[[], ['8 different positions', '−12.8 dB']], [[['Transmitter separation', 3]], ['−5.9 dB']], [[['Transmitter separation', 1]], ['6 different positions']]],
  'sar-coherent-imaging': [[[], ['2.25 m']], [[['Path length', 60]], ['0.75 × 0.75 m']], [[['Path error', 6]], ['52%']]],
  'rf-coexistence-assurance': [[[], ['11.8 dB', '4.8 dB', 'echo missed']], [['Beside the echo'], ['Ratio now11.8 dB', 'echo missed']], [[['Interference power', 60]], ['False plots4']]],
  'spectrum-coordination-and-scheduling': [[[], ['5, needs 6']], [[['Spare looks', 1]], ['both limits met']], [[['Spare looks', 3]], ['8, needs 6', 'scan too long']]],
  'requirements-trade-budgets': [[[], ['40.0 km', 'the horizon']], [[['Horizon', 60]], ['43.6 km', 'noise']], [[['Dwell in each direction', 16]], ['51.9 km', 'scan too slow']]],
  'interfaces-lifecycle-safety': [[[], ['309.0 m']], [[['Delay removed', 60]], ['300.0 m', 'range correct']], [[['Delay inside', 80]], ['off by 3.0 m']]],
  'software-contracts-realtime': [[[], ['60 ms', 'none late']], [[['Slow updates', 4]], ['99th percentile100 ms']], [[['Pulses in one group', 128]], ['200 of 200']]],
  'pipeline-testing-hmi': [[[], ['last seen 6 s ago']], [[['Missed scans', 6]], ['64 m', 'yes']], [[['Turn after the last scan', 90]], ['Ferry inside the ringno']]],
  'echo-synthesis-monte-carlo': [[[], ['1.50', 'still open']], [[['Cells tested', 4]], ['requirement shown']], [['1 in 10 million', ['Cells tested', 100]], ['requirement not met']]],
  'uncertainty-discrepancy-hil': [[[], ['± 3.6 m']], [[['Runs', 200]], ['averages 8.8 m apart', '± 0.6 m']], [['Add the delay to the model'], ['averages 0.2 m apart']]],
  'research-claims-reproduction': [[[], ['85%', '80.5%', '0.25']], [[['Baseline detection', 30]], ['45%', '34.5%']]],
  'ablations-scientific-reporting': [[[], ['87.4%', '86.6%', 'new method ahead']], [[['Share of hard scenes', 40]], ['old method ahead']]],
  'capstone-echo-chain': [[[], ['−9.8 m/s', 'speed wraps']], [[['Closing speed', 10]], ['both correct']], [[['Samples late', 4]], ['12,030 m']]],
  'capstone-acceptance-review': [[[], ['DecisionHold']], [[['Coverage', 95]], ['DecisionAccept']], [[['Detection trials', 100]], ['Failed checks0', 'Open checks1']]],
  'civil-radar-landscape': [[[], ['rain fills the beam']], [[['Distance', 40]], ['−12.0 dB', '−6.0 dB']], [[['Width of the shower', 1], ['Distance', 150]], ['beam wider than the rain']]],
  'weather-radar': [[[], ['±26.8 m/s', '+20.0 m/s']], [[['Wind speed', 40]], ['some speeds are wrong', '−13.5 m/s']], [[['Pulse rate', 1600]], ['all speeds are right', '94 km']], [['Reflectivity'], ['strongest: 55 dBZ']], [[['Pulse rate', 2000]], ['strongest shower out of range', '75 km']]],
  'wind-profilers-scatterometers': [[[], ['2.0 m/s', '7.0 m/s']], [['Use the vertical beam'], ['7.7 m/s']]],
  'weather-radar-hydrology': [[[], ['10.0 mm/h']], [[['Distance to the town', 160]], ['melting snow', '×3.2']], [[['Distance to the town', 200]], ['×0.3']]],
  'hf-ocean-current-radar': [[[], ['11.8 cm/s']], [[['Angle between the views', 90]], ['a circle']]],
  'atmospheric-research-radars': [[[], ['11.7 °C', 'error +1.7 °C']], [['Take the wind away'], ['error 0.0 °C']]],
  'air-traffic-surveillance': [[[], ['460 m']], [['Use primary radar'], ['47 m', 'Identity12 s old']]],
  'marine-navigation-radar': [[[], ['4.8 m', '29.0 km']], [[['Antenna height', 30], ['Distance', 30]], ['top 6.7 m visible']], [[['Antenna height', 15], ['Target height', 1], ['Distance', 45]], ['nothing visible', 'hidden up to 50 m here']]],
  'automotive-industrial': [[[], ['67 kHz']], [[['Level', 4]], ['80 kHz', '53 kHz']], [[['Level', 8]], ['step is under the liquid', 'no echo']]],
  'coexistence-safety': [[[], ['1.0 kW', '1 MW']], [[['Pulse length', 2]], ['2.0 kW', '1 MW']]],
  'airport-weather-and-surface-radar': [[[], ['480 m']], [[['Age of the scan', 5]], ['2,400 m']]],
  'marine-arpa-relative-motion': [[[], ['1.00 NM', '30 min']], [[['Direction error', 5]], ['0.73 NM']]],
  'automotive-mimo-and-perception': [[[], ['47°', '2.8°']], [['Correct for motion'], ['at 0.0°']], [[['Closing speed', 10]], ['±9.6 m/s', 'at −10.8°']]],
  'mmwave-presence-and-privacy': [[[], ['108°', 'no jumps']], [[['Movement', 2.5]], ['360°', '6 jumps']]],
  'sar-earth-observation': [[[], ['near slope too short', '2.6 m']], [[['Slope of the hill', 40]], ['layover']], [[['Angle from vertical', 60], ['Slope of the hill', 50]], ['in shadow']]],
  'radar-altimetry': [[[], ['0.0 ns', '9.5 ns']], [[['Sea level', 0.5]], ['−3.3 ns', '9.5 ns']]],
  'ground-penetrating-radar': [[[], ['6.7 ns']], [[['Relative permittivity', 16]], ['13.3 ns']]],
  'spaceborne-sar-polarimetry-products': [[[], ['90°']], [['Detected'], ['phase not kept', '1.00 and 1.00']]],
  'insar-phase-and-deformation': [[[], ['25 mm', 'correct']], [[['Sinking on the right', 80]], ['66 mm', 'correct']], [['River in the middle'], ['wrong by one fringe']]],
  'gpr-infrastructure-survey': [[[], ['sides do not fit', '0.45 m']], [[['Assumed permittivity', 9]], ['arcs match', '0.30 m']]],
  'civilian-passive-bistatic-radar': [[[], ['3.3 km', '11.0 µs']], [[['Place along the line', 6], ['Distance from the line', 3.75]], ['3.3 km']]],
  'planetary-delay-doppler-radar': [[[], ['one spot']], [[['Your latitude', 20]], ['two spots']]],
  'radar-in-military-history': [[[], ['37 to 85 km', '4 min']], [['Historian, later'], ['37 to 62 km']], [['In the room, then', ['Time', 18]], ['120 km']]],
  'military-weather-and-flight-safety': [[['Reflectivity'], ['strongest: 55 dBZ']], [['Velocity'], ['all speeds are right']]],
  'civil-radar-instrument-case-studies': [[[], ['+4.0 cm']], [[['Correction', 4]], ['0.0 cm']], [['Later passes'], ['+0.5 cm']]],
};

async function apply(lab, step) {
  if (Array.isArray(step)) return lab.getByRole('slider', { name: step[0], exact: true }).fill(String(step[1]));
  const choice = lab.getByRole('radio', { name: step, exact: true });
  return (await choice.count() ? choice : lab.getByRole('checkbox', { name: step, exact: true })).click();
}

test('every lab of the application units shows the results its prompt names', async ({ page }) => {
  test.setTimeout(120_000);
  expect(Object.keys(followed)).toEqual(lessons.filter(lesson => lesson.lab).map(lesson => lesson.id));
  for (const lesson of lessons.filter(({ lab }) => lab)) {
    await page.goto('/' + courseHref(radar, lesson));
    const lab = page.getByRole('region', { name: radar.labs[lesson.lab].title, exact: true });
    await expect(lab.locator('.lab-stage-plot').first(), lesson.id).toBeVisible();
    const results = lab.locator('.lab-stage-badge, .lab-metrics');
    for (const [steps, wanted] of followed[lesson.id]) {
      for (const step of steps) await apply(lab, step);
      for (const text of wanted) {
        await expect.poll(async () => (await results.allTextContents()).join(' '), `${lesson.id} after ${JSON.stringify(steps)}`).toContain(text);
      }
    }
  }
});

for (const colorScheme of ['light', 'dark']) {
  test(`every equation of the application units explains its symbols in ${colorScheme}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    let checked = 0;
    const undefinedTerms = [];
    for (const lesson of lessons) {
      await page.goto('/' + courseHref(radar, lesson));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
      await expectLessonFigures(page, lesson);
      if (lesson.lab) await expect(page.locator('.experiment .lab-stage-plot').first()).toBeVisible();
      const hidden = page.getByRole('button', { name: 'Reveal answer' });
      while (await hidden.count()) await hidden.first().press('Enter');
      for (const equation of await page.getByRole('main').locator('.equation-trigger:visible').all()) {
        await equation.press('Enter');
        const definitions = page.getByRole('tooltip');
        await expect(definitions, lesson.id).toBeVisible();
        const text = await definitions.textContent();
        if (text.includes('Definition unavailable')) undefinedTerms.push(`${lesson.id}: ${text}`);
        await page.keyboard.press('Escape');
        await expect(definitions, lesson.id).toHaveCount(0);
        checked += 1;
      }
    }
    expect(undefinedTerms).toEqual([]);
    expect(checked).toBeGreaterThan(100);
  });
}

test('radar images keep the same greys in light and dark, with strong echoes light', async ({ page }) => {
  for (const [id, selector] of [['sar-earth-observation', '.static-illustration svg'], ['how-a-surface-becomes-a-radar-image', '.static-illustration svg'], ['sar-earth-observation', '.experiment svg'], ['spaceborne-sar-polarimetry-products', '.experiment svg']]) {
    await page.goto('/' + courseHref(radar, lessons.find(lesson => lesson.id === id)));
    await expect(page.locator(selector).locator('[fill^="rgb("]').first(), id).toBeVisible();
    const greys = async colorScheme => {
      await page.emulateMedia({ colorScheme });
      return page.locator(selector).locator('[fill^="rgb("]').evaluateAll(cells => cells.map(cell => getComputedStyle(cell).fill));
    };
    const light = await greys('light');
    expect(light.length, id).toBeGreaterThan(1);
    expect(await greys('dark'), id).toEqual(light);
  }
});

test('lab pictures and their spoken labels stay true at the ends of the sliders', async ({ page }) => {
  const open = async id => {
    const lesson = lessons.find(item => item.id === id);
    await page.goto('/' + courseHref(radar, lesson));
    const lab = page.getByRole('region', { name: radar.labs[lesson.lab].title, exact: true });
    await expect(lab.locator('.lab-stage-plot').first(), id).toBeVisible();
    return lab;
  };
  const hill = await open('sar-earth-observation');
  await apply(hill, ['Slope of the hill', 0]);
  const strip = hill.locator('.lab-stage-plot').nth(1).locator('[fill^="rgb("]');
  await expect.poll(async () => new Set(await strip.evaluateAll(cells => cells.map(cell => cell.getAttribute('fill')))).size).toBe(1);
  await apply(hill, ['Slope of the hill', 50]);
  await expect(hill.getByRole('img', { name: /The near slope is turned over and takes \d+ percent/ })).toBeVisible();
  await expect((await open('insar-phase-and-deformation')).getByRole('img', { name: /with 1 jump\./ })).toBeVisible();
  const asteroid = await open('planetary-delay-doppler-radar');
  await apply(asteroid, ['Turned by', 90]);
  await apply(asteroid, ['Your latitude', 60]);
  await expect(asteroid.getByRole('img', { name: /1 spot is on the near side/ })).toBeVisible();
});

checkCoursePictures({ ...radar, curriculum });
