import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import radar from '../src/courses/radar/course.js';
import { enteringLobes, gratingAngles, halfPowerWidth, roughParts, rowPower } from '../src/courses/radar/labs/foundations/antenna-models.js';
import { twoEchoes } from '../src/courses/radar/labs/foundations/basics-models.js';
import { background, cfarScene, clutterField, detector, falseAlarmRate, tails, thresholdFactor, twoPathPower, upperRate } from '../src/courses/radar/labs/foundations/detection-models.js';
import { cableDelay, coupler, groupSpeed, guide, mismatch, noiseChain, waveguideCutoffs } from '../src/courses/radar/labs/foundations/hardware-models.js';
import { assign, combine, gateDistance, pairCost, rangeScatter, reportedPeak, trackBuoy, trackLife } from '../src/courses/radar/labs/foundations/tracking-models.js';
import { boatHidden, compressed, dopplerLimits, dopplerResponse, mismatchResponse, secondSeen, speedRow, strongestDelay, sweepBeat, wrappedDoppler } from '../src/courses/radar/labs/foundations/waveform-models.js';
import { beamAtStorm, beamShadows, polarizationShare } from '../src/courses/radar/labs/foundations/waves-models.js';

const units = radar.curriculum.flatMap(group => group.units).slice(0, 8);
const lessons = units.flatMap(unit => unit.lessons);
const near = (actual, expected, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not ${expected}`);

test('radar units 1 to 8 place every captioned drawing once beside an existing concept', async () => {
  assert.equal(lessons.length, 53);
  const captions = Object.assign({}, ...await Promise.all(units.map(async unit => (await import(`../src/courses/radar/content/diagrams/${unit.id}.js`)).default)));
  const folder = new URL('../src/courses/radar/figures/', import.meta.url);
  const source = readdirSync(folder).map(file => readFileSync(new URL(file, folder), 'utf8')).join('\n');
  const placed = [];
  for (const lesson of lessons) {
    const titles = lesson.concepts.map(concept => concept.title);
    if (lesson.figureAfter) {
      assert.ok(titles.includes(lesson.figureAfter), `${lesson.id} places its main drawing after a missing concept`);
      placed.push(lesson.id);
    }
    for (const [title, figures] of Object.entries(lesson.conceptFigures ?? {})) {
      assert.ok(titles.includes(title), `${lesson.id} has no concept called ${title}`);
      placed.push(...[figures].flat());
    }
    assert.ok(lesson.figureAfter || lesson.conceptFigures || lesson.lab, `${lesson.id} has no drawing or lab`);
    assert.ok(lesson.intuition, `${lesson.id} has no everyday opening`);
    assert.ok(!lesson.lab || lesson.labPrompt, `${lesson.id} has a lab without a prompt`);
  }
  assert.deepEqual([...placed].sort(), Object.keys(captions).sort());
  const names = Object.values(captions).map(([title]) => title);
  assert.deepEqual(names.filter((title, k) => names.indexOf(title) !== k), [], 'two drawings share a title');
  for (const figure of placed) {
    assert.ok(new RegExp(`(^|[\\s{,])'?${figure}'?: \\[`, 'm').test(source), `${figure} is not drawn`);
    const [title, caption] = captions[figure];
    assert.ok(title && caption, `${figure} needs a title and a caption`);
    assert.doesNotMatch(title + caption, /—/, `${figure} has an em dash`);
  }
});

test('wave and hardware models conserve power and match the practice answers', () => {
  near(10 * Math.log10(polarizationShare(60)), -6.0206, 1e-4);
  near(noiseChain({ loss: 2, gain: 20 }).figure, 4.69, 0.005);
  const { gamma } = mismatch(100);
  near(gamma, 1 / 3);
  assert.equal(mismatch(50).gamma, 0);
  near(cableDelay(2) / cableDelay(1), 2);
  const x = guide(10, 22.86, 10.16);
  near(x.modes[0].cutoff, 6.557, 0.01);
  assert.deepEqual(x.modes.map(mode => mode.open), [true, false, false]);
  assert.equal(guide(6, 22.86, 10.16).wavelength, null);
});

test('array beam repeats exactly where the elements add in step', () => {
  const row = { count: 8, spacing: 1.2, steer: 0 };
  assert.ok(gratingAngles(row).length > 0);
  for (const angle of gratingAngles(row)) near(rowPower(row, angle), rowPower(row, 0), 1e-6);
  assert.ok(halfPowerWidth({ count: 16, spacing: 0.5 }) < halfPowerWidth({ count: 8, spacing: 0.5 }));
});

test('waveform models give the compressed peak at zero and the beat of the course example', () => {
  assert.ok(Math.abs(compressed(0, 10, 5)) >= Math.abs(compressed(0.05, 10, 5)));
  near(sweepBeat({ distance: 36, bandwidth: 75, duration: 2 }).beat, 9);
  near(sweepBeat({ distance: 37, bandwidth: 75, duration: 2 }).beat, 9.25);
});

test('detection models keep their mean and hold the designed false-alarm rate', () => {
  for (const kind of ['even', 'spiky']) {
    let mean = 0;
    for (let x = 0; x < 200; x += 0.01) mean += 0.01 * tails[kind](x + 0.005);
    near(mean, 1, 0.001);
  }
  const values = ['scattered', 'crests'].map(layout => clutterField('spiky', layout).sort((a, b) => a - b));
  assert.deepEqual(values[0], values[1]);
  for (const method of ['mean', 'larger', 'smaller', 'rank']) near(falseAlarmRate(method, 7, thresholdFactor(method, 7, 0.01)), 0.01, 1e-6);
  near(thresholdFactor('mean', 8, 1e-4), 16 * (1e-4 ** (-1 / 16) - 1), 1e-6);
  near(detector(0, true)(3), Math.exp(-3));
  near(detector(10, false)(0), 1, 0.01);
  near(twoPathPower(0, 9), 0);
  near(twoPathPower(150 / 9, 9), 4);
  near(upperRate(1000), 0.003, 1e-4);
});

test('tracking filter weighs a prediction and a reading by their variances', () => {
  assert.equal(combine(106, 1, 108, 1).estimate, 107);
  const update = combine(228, 9, 220, 18);
  near(update.estimate, 225.33, 0.005);
  near(update.variance, 6);
  const balanced = trackBuoy({ trust: 6, change: 0.2 });
  assert.ok(balanced.estimateError < balanced.readingError);
  assert.ok(trackBuoy({ trust: 6, change: 0.02 }).estimateError > 2 * balanced.estimateError);
  const lost = trackBuoy({ trust: 6, change: 0.2, gap: true }).scans.slice(15, 20);
  assert.ok(lost.every((scan, k) => scan.reading === null && scan.estimate === scan.prediction && (k === 0 || scan.variance > lost[k - 1].variance)));
  for (const trust of [2, 20]) for (const change of [0.02, 1.5]) assert.ok(trackBuoy({ trust, change }).scans.every(scan => scan.variance > 0 && scan.gain > 0 && scan.gain < 1));
});

test('gates, assignment and track life follow the rules of the lesson', () => {
  near(gateDistance([1000, 2000], [1008, 2015], [4, 10]), 6.25);
  const costs = [[1.2, 2.5], [2, 7.5]];
  assert.deepEqual(assign(costs, 9.21, 'nearest'), [0, 1]);
  assert.deepEqual(assign(costs, 9.21, 'total'), [1, 0]);
  near(pairCost(costs, [0, 1], 9.21), 8.7);
  near(pairCost(costs, [1, 0], 9.21), 4.5);
  assert.deepEqual(assign([[20], [20]], 9.21, 'total'), [null, null]);
  assert.deepEqual(trackLife([1, 0, 0, 0, 0]), ['tentative', 'tentative', 'tentative', 'deleted', 'deleted']);
  assert.deepEqual(trackLife([1, 1, 1, 0, 1]), ['tentative', 'tentative', 'confirmed', 'coasting', 'confirmed']);
});

test('two merged echoes have one peak halfway, and more bandwidth separates them', () => {
  near(reportedPeak(1, 75), 37.5, 0.5);
  assert.ok(Math.abs(reportedPeak(10, 75)) < 2);
  near(rangeScatter(1, 20), 5.85, 0.01);
  near(rangeScatter(2, 20), rangeScatter(1, 20) / 2);
});

test('radar units 1 to 8 use every practice abbreviation in the reading first', () => {
  const abbreviations = value => new Set((JSON.stringify(value).replace(/\\+[a-zA-Z]+/g, ' ').match(/\b[A-Z][A-Za-z]*[A-Z][A-Za-z]*\b/g) ?? []).map(word => word.replace(/s$/, '')));
  const known = new Set(['MHz', 'GHz', 'kHz']);
  for (const { id, summary, intuition, concepts, labPrompt, questions } of lessons) {
    for (const word of abbreviations([summary, intuition, concepts, labPrompt])) known.add(word);
    assert.deepEqual([...abbreviations(questions)].filter(word => !known.has(word)), [], `${id} asks about an abbreviation it never used`);
  }
});

test('echoes separate only when the power between their peaks falls by half', () => {
  near(twoEchoes({ widthUs: 1, separation: 0 }).ratio, 1);
  const close = twoEchoes({ widthUs: 1, separation: 140 });
  near(close.ratio, 0.57, 0.005);
  assert.equal(close.separate, false);
  assert.equal(twoEchoes({ widthUs: 1, separation: 300 }).separate, true);
});

test('a ridge and the horizon cut different parts of a low beam', () => {
  const wide = { k: 4 / 3, antenna: 0.03, storm: 150 };
  const flat = beamAtStorm({ ...wide, elevation: 0, ridge: 0 });
  assert.deepEqual(beamShadows(flat, 20), [[flat.low, flat.sea, 20]]);
  const ridge = beamAtStorm({ ...wide, elevation: 0, ridge: 0.3 });
  assert.deepEqual(beamShadows(ridge, 20), [[ridge.low, ridge.sea, 20], [ridge.sea, Math.min(ridge.high, ridge.from), undefined]]);
  const high = beamAtStorm({ ...wide, elevation: 5, ridge: 0 });
  assert.deepEqual(beamShadows(high, 20), []);
});

test('the map of speeds shows the side lobes that hide the boat, and the status agrees', () => {
  const set = { speed: 5, count: 28, tapered: false, cancel: false };
  const ground = tapered => Math.max(...speedRow({ ...set, tapered, object: false }).filter(([v]) => Math.abs(v - 5) < 1).map(([, level]) => level));
  assert.ok(ground(false) > 0, 'the ground alone is stronger than the boat near +5 m/s');
  assert.ok(ground(true) < -10, 'the taper lowers it');
  const row = speedRow(set);
  near(row[0][0], -dopplerLimits(28).limit);
  near(row.at(-1)[0], dopplerLimits(28).limit);
  assert.equal(boatHidden(set), true);
  assert.equal(boatHidden({ ...set, tapered: true }), false);
});

test('delay, Doppler and compression models name what they can and cannot separate', () => {
  near(mismatchResponse('code', 0, 0), 1);
  near(mismatchResponse('code', 1 / 26, 0), 0.5, 0.02);
  near(mismatchResponse('code', 1 / 13, 0), 0, 1e-9);
  assert.equal(strongestDelay('code', 0).clear, true);
  near(strongestDelay('up', 2).delay, -0.2, 0.03);
  assert.equal(strongestDelay('pulse', 0).clear, true);
  near(sweepBeat({ distance: 120, bandwidth: 150, duration: 2 }).cell, 1.67, 0.005);
  assert.equal(secondSeen({ pulse: 2, bandwidth: 5, gap: 50, weaker: 20, tapered: false }), false);
});

test('coupler readings span both ways in which the leak can add', () => {
  near(coupler(0.1, 14).low, 0.099, 0.001);
  const none = coupler(0, 14);
  near(none.low, none.high);
  near(coupler(1, 30).low, 10 * (1 - 10 ** (-30 / 20)) ** 2);
});

test('extra beams at the edge of the pattern are counted or announced', () => {
  assert.deepEqual(gratingAngles({ count: 8, spacing: 1, steer: 0 }).map(Math.round), [-90, 90]);
  const row = { count: 16, spacing: 0.65, steer: 30 };
  assert.deepEqual(gratingAngles(row), []);
  assert.deepEqual(enteringLobes(row), [-90]);
  for (const steer of [0, 30]) assert.deepEqual(enteringLobes({ count: 16, spacing: 0.5, steer }), []);
});

test('the drawn parts of a rough dish add up to the printed loss', () => {
  for (const [wave, kept] of [[30, 0.84], [10, 0.21]]) {
    const [x, y] = roughParts(1, wave).reduce(([a, b], [u, v]) => [a + u, b + v], [0, 0]);
    near(x * x + y * y, kept, 0.005);
  }
});

test('labs of detection and tracking show the numbers that their prompts name', () => {
  const powers = [[5, 9], [17, 9], [17, 3]].map(([step, extra]) => twoPathPower(step, extra));
  assert.deepEqual(powers.map(power => power >= 2), [false, true, false]);
  const { boats, cells } = cfarScene('step');
  const alarms = method => cells.flatMap((v, k) => { const level = background(cells, k, 7, method); return level !== null && v > thresholdFactor(method, 7, 0.01) * level ? [k] : []; });
  assert.deepEqual(alarms('smaller'), [30, 41, 46, 50, 75]);
  assert.deepEqual(alarms('larger').filter(k => boats.includes(k)), [30, 75]);
  near(trackBuoy({ trust: 6, change: 0.2 }).readingError, 6);
  // The lower chart of the tracking lab spans 45 m, or 90 m when a run needs it.
  for (const trust of [2, 6, 20]) for (const change of [0.02, 0.2, 1.16, 1.5]) for (const gap of [false, true]) {
    assert.ok(trackBuoy({ trust, change, gap }).scans.every(scan => Math.abs(scan.innovation ?? 0) < 85));
  }
  near(gateDistance([0, 0], [4, 16], [4, 10]), 3.56);
  near(gateDistance([0, 0], [16, 4], [4, 10]), 16.16);
  const example = combine(150, 4, 156, 12);
  assert.deepEqual([example.gain, example.estimate, example.variance], [0.25, 151.5, 3]);
  assert.match(lessons.find(({ id }) => id === 'radar-display-formats').concepts.at(-1).text, /C-scope uses angles for both axes/);
});

test('waveguide cutoffs and Doppler folding match hand calculations', () => {
  const [first, second, third] = waveguideCutoffs(24, 10);
  near(first, 6.25, 0.01);
  near(second, 12.5, 0.01);
  near(third, 15, 0.02);
  assert.equal(groupSpeed(first, first), 0);
  near(groupSpeed(10, first), 0.78, 0.01);
  assert.equal(wrappedDoppler(700, 1000), -300);
  assert.equal(wrappedDoppler(-700, 1000), 300);
  near(dopplerResponse(1, 12, true)[0], 1);
  near(dopplerResponse(1 / 12, 12, false)[0], 0);
});
