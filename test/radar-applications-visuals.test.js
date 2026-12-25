import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { curriculum } from '../src/courses/radar/content/curriculum.js';
import {
  arrayPower, arraySum, beamWidth, channelSteps, crossResolution, groundClosing, lineArray, nulledResponse, nullKeeps,
  rangeHistory, sarResponse, slantPosition, slantResolution, strongestSidelobe, toDb, twoWayPhase, virtualPositions,
} from '../src/courses/radar/labs/applications/array-models.js';
import { cfarScene, designOutcome, percentile, predictionRadius, reportedRange, scanReport, sharedScan, turnError, updateTimes } from '../src/courses/radar/labs/applications/system-models.js';
import { alertEvidence, claimReadings, mapPeak, modelAgainstBench, pooled, reviewChecks, wilson } from '../src/courses/radar/labs/applications/evidence-models.js';
import { cBandFringe, depthFrom, detour, equalDetour, fringePieces, fringeProfile, groundCell, groundTime, inShadow, seaShift, shadowEnd, slopeScale, speckleField, spotOnAsteroid } from '../src/courses/radar/labs/applications/earth-models.js';
import { comparison, possibleRange } from '../src/courses/radar/labs/applications/record-models.js';
import { averagePower, beatKhz, burstCentre, channelPhases, chestPhases, closestApproach, hiddenHeight, horizonKm, phaseJumps, powerDensity, reportScene, roundTripPhase, seenAngle, seenAngles, slotLimit, slotPhase, stepCovered, tankEcho, trafficTrack, twoShips } from '../src/courses/radar/labs/applications/traffic-models.js';
import { clearRangeKm, currentErrors, echoFade, groundDrop, nyquist, rainAloft, rainFrom, sideView, soundSpeed, soundTemperature, stormAt, stormCells, stormCore, tiltedReading, windFromTilted, wrapSpeed } from '../src/courses/radar/labs/applications/weather-models.js';

const near = (actual, expected, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);
const root = new URL('../src/courses/radar/', import.meta.url);
const captionFolder = new URL('content/diagrams/', root);
const units = curriculum.flatMap(group => group.units);
const mine = ['arrays-and-imaging', 'systems-engineering', 'validation-and-evidence', 'radar-capstone', 'weather-and-environment', 'traffic-and-navigation', 'earth-observation', 'military-history-and-public-service'];

for (const id of mine) {
  test(`${id} places every captioned drawing once beside an existing concept`, async () => {
    const { default: diagrams } = await import(new URL(`${id}.js`, captionFolder));
    const source = readFileSync(new URL(`figures/${id}.jsx`, root), 'utf8');
    const placed = [];
    for (const lesson of units.find(unit => unit.id === id).lessons) {
      const titles = lesson.concepts.map(concept => concept.title);
      if (lesson.figureAfter) {
        assert.ok(titles.includes(lesson.figureAfter), `${lesson.id} places its main drawing after a missing concept`);
        placed.push(lesson.id);
      }
      for (const [title, figures] of Object.entries(lesson.conceptFigures ?? {})) {
        assert.ok(titles.includes(title), `${lesson.id} has no concept called ${title}`);
        placed.push(...[figures].flat());
      }
      assert.ok(lesson.figureAfter || lesson.conceptFigures, `${lesson.id} has no drawing`);
      assert.ok(lesson.intuition, `${lesson.id} has no everyday opening`);
      if (lesson.lab) assert.ok(lesson.labPrompt, `${lesson.id} has a lab without a task`);
    }
    assert.deepEqual([...placed].sort(), Object.keys(diagrams).sort());
    for (const figure of placed) {
      assert.ok(source.includes(`'${figure}': [`), `${figure} is not drawn`);
      const [title, caption] = diagrams[figure];
      assert.ok(title && caption, `${figure} needs a title and a caption`);
    }
  });
}

test('No drawing of these units shares an ID with another', () => {
  const ids = readdirSync(captionFolder).flatMap(file => [...readFileSync(new URL(file, captionFolder), 'utf8').matchAll(/^ {2}'?([a-z0-9-]+)'?: \[/gm)].map(match => match[1]));
  assert.equal(new Set(ids).size, ids.length);
});

test('A null removes one direction and its channel arrows still add up to the response', () => {
  const eight = lineArray(8);
  near(arrayPower(eight, 0), 1);
  near(nulledResponse(eight, 6, 6), 0);
  for (const [angle, blocked] of [[0, 6], [6, 6], [-20, 6], [0, null]]) {
    const total = channelSteps(eight, angle, blocked).reduce(([re, im], step) => [re + step[0], im + step[1]], [0, 0]);
    near(total[0], blocked === null ? arraySum(eight, angle)[0] : nulledResponse(eight, angle, blocked));
    near(total[1], 0);
  }
  near(10 * Math.log10(nullKeeps(eight, 6)), -3.44, 0.01);
  near(nullKeeps(eight, 30), 1);
});

test('Virtual positions, ground speeds and synthetic apertures match the worked examples', () => {
  const receive = [0, 0.5, 1, 1.5];
  assert.deepEqual(virtualPositions([0, 2], receive).map(([at]) => at), [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]);
  assert.equal(virtualPositions([0, 1], receive).length, 6);
  assert.equal(virtualPositions([0, 1], receive).reduce((sum, [, count]) => sum + count, 0), 8);
  const side = separation => { const places = virtualPositions([0, separation], receive).map(([at]) => at); return strongestSidelobe(places); };
  near(side(2), -12.8, 0.1);
  near(side(3), -5.9, 0.1);

  near(groundClosing(60, 60), 30);
  near(groundClosing(60, 90), 0);
  near(groundClosing(60, 180), -60);

  near(slantResolution(200), 0.75, 0.001);
  near(crossResolution(0.03, 3000, 60), 0.75);
  near(rangeHistory(3000, 30), 0.15, 0.001);
  near(twoWayPhase(3.75, 30), 90);
  const point = { aperture: 60, range: 3000, wavelength: 0.03 };
  near(sarResponse({ ...point, across: 0 }), 1);
  assert.ok(sarResponse({ ...point, across: 0.75 }) < 0.05);
  assert.ok(sarResponse({ ...point, across: 0, error: 0.006 }) < 0.6);
  assert.ok(slantPosition(193, 90, 40) < slantPosition(130, 0, 40), 'the hilltop comes first');
  assert.equal(toDb(0), -40);
});

test('System labs give the results their tasks name', () => {
  const across = cfarScene({ interference: 4, placement: 'across' });
  near(across.snrDb, 11.76, 0.01);
  near(across.sinrDb, 4.77, 0.01);
  assert.equal(across.found, false);
  const beside = cfarScene({ interference: 4, placement: 'beside' });
  near(beside.sinrDb, beside.snrDb);
  assert.equal(beside.found, false);
  assert.deepEqual(cfarScene({ interference: 0 }).hits, [18]);
  assert.equal(cfarScene({ interference: 60, placement: 'beside' }).falsePlots, 4);

  assert.equal(sharedScan({ lost: 3, spare: 0 }).valid, 5);
  assert.deepEqual(sharedScan({ lost: 3, spare: 1 }), { repeated: 1, valid: 6, time: 4.5 });
  assert.deepEqual(sharedScan({ lost: 3, spare: 3 }), { repeated: 3, valid: 8, time: 5.5 });

  const start = designOutcome({ gainDb: 6.5, dwellMs: 8, horizonKm: 40 });
  near(start.thermalKm, 43.6, 0.05);
  assert.equal(start.rangeKm, 40);
  assert.equal(start.scanS, 3.5);
  const longer = designOutcome({ gainDb: 6.5, dwellMs: 16, horizonKm: 60 });
  assert.ok(longer.rangeKm >= 45 && longer.scanS > 4);
  assert.ok(designOutcome({ gainDb: 8, dwellMs: 8, horizonKm: 60 }).rangeKm >= 45, 'one design meets both limits');

  near(reportedRange(300, 60, 0), 309, 0.01);
  near(reportedRange(300, 60, 60), 300);
  near(reportedRange(300, 80, 60), 303, 0.01);
});

test('Tail latency and a stale track behave as described', () => {
  const usual = updateTimes({ pulses: 64, computeMs: 10, slowPercent: 0 });
  const slow = updateTimes({ pulses: 64, computeMs: 10, slowPercent: 4 });
  assert.deepEqual([percentile(usual, 50), percentile(usual, 99)], [60, 60]);
  assert.deepEqual([percentile(slow, 50), percentile(slow, 99)], [60, 100]);
  assert.equal(slow.filter(time => time > 80).length, 8);
  assert.equal(percentile(updateTimes({ pulses: 128, computeMs: 10, slowPercent: 0 }), 50), 92);

  near(predictionRadius(6), 38.2, 0.1);
  assert.ok(predictionRadius(12) > predictionRadius(6));
  assert.ok(turnError(8, 6, 20) < predictionRadius(6));
  assert.ok(turnError(8, 12, 90) > predictionRadius(12));
  assert.equal(turnError(8, 6, 0), 0);
});

test('Evidence limits distinguish shown, open and failed', () => {
  near(alertEvidence(2e6, 1e-6).upper * 1e6, 1.5, 0.01);
  assert.equal(alertEvidence(2e6, 1e-6).verdict, 'open');
  assert.equal(alertEvidence(4e6, 1e-6).verdict, 'shown');
  assert.equal(alertEvidence(4e6, 1e-7).verdict, 'open');
  assert.equal(alertEvidence(1e8, 1e-7).verdict, 'failed');
  const all = alertEvidence(1e8, 1e-7);
  assert.ok(all.lower < all.estimate && all.estimate < all.upper);

  const [few, many] = [5, 200].map(runs => modelAgainstBench({ runs, delayNs: 60, included: false }));
  assert.ok(many.spread < few.spread);
  near(many.gap, 9, 0.6);
  near(modelAgainstBench({ runs: 200, delayNs: 60, included: true }).gap, 0, 0.6);
});

test('Claims, scene mixes and the capstone reproduce the numbers in the lessons', () => {
  const claim = claimReadings(70);
  assert.equal(claim.points, 85);
  near(claim.relative, 80.5);
  near(pooled('new', 20), 87.4);
  near(pooled('old', 20), 86.6);
  assert.ok(pooled('new', 40) < pooled('old', 40));

  const fast = mapPeak({ rangeKm: 12, speed: 20, pulses: 64, lateSamples: 4 });
  assert.equal(fast.limit, 15);
  assert.equal(fast.cell, 0.46875);
  near(fast.apparent, -10, fast.cell / 2);
  assert.equal(fast.bin, 1604);
  near(fast.rangeKm, 12.03);
  near(mapPeak({ rangeKm: 12, speed: 10, pulses: 64, lateSamples: 0 }).apparent, 10, 0.25);
  for (let speed = -30; speed <= 30; speed += 1) for (const pulses of [32, 64, 128]) {
    const { apparent, limit } = mapPeak({ rangeKm: 12, speed, pulses, lateSamples: 0 });
    assert.ok(apparent >= -limit && apparent < limit, `${speed} m/s with ${pulses} pulses`);
  }

  const failed = values => reviewChecks({ coverage: 95, ageMs: 92, trials: 800, ...values }).filter(check => check.verdict !== 'pass').map(check => [check.name, check.verdict]);
  assert.deepEqual(failed({}), []);
  assert.deepEqual(failed({ coverage: 92 }), [['Coverage', 'fail']]);
  assert.deepEqual(failed({ trials: 100 }), [['Detection', 'open']]);
  assert.ok(wilson(0.93, 100)[1] > 0.9);
});

test('the weather and ocean models give the numbers named in the lessons', () => {
  const near = (value, wanted, by) => assert.ok(Math.abs(value - wanted) <= by, `${value} is not ${wanted}`);
  near(echoFade(40, 10).aircraft, -12, 0.1); near(echoFade(40, 10).rain, -6, 0.1);
  near(echoFade(150, 1).rain - echoFade(75, 1).rain, -12, 0.1);
  near(nyquist(1000), 26.8, 0.1); near(clearRangeKm(1000), 150, 0.1); near(wrapSpeed(40, 26.75), -13.5, 0.01);
  near(tiltedReading(7, 0.2), 2, 0.05); near(windFromTilted(tiltedReading(7, 0.2), 0), 7.7, 0.1);
  near(rainFrom(rainAloft(10, 60).z), 10, 0.01); near(rainFrom(rainAloft(10, 160).z) / 10, 3.2, 0.1); near(rainFrom(rainAloft(10, 200).z) / 10, 0.32, 0.01);
  near(currentErrors(35, 5).across, 11.8, 0.1); near(currentErrors(90, 5).along, 5, 0.001);
  near(soundTemperature(soundSpeed(10) + 1), 11.7, 0.05);
});

test('the traffic models give the numbers named in the lessons', () => {
  const near = (value, wanted, by) => assert.ok(Math.abs(value - wanted) <= by, `${value} is not ${wanted}`);
  near(trafficTrack({ now: 24, stop: 12, primary: false }).error, 460, 5); near(trafficTrack({ now: 24, stop: 12, primary: true }).error, 50, 5);
  near(hiddenHeight(15, 25), 4.8, 0.05); near(horizonKm(15, 10), 29, 0.05); near(horizonKm(30, 10), 35.6, 0.05);
  near(beatKhz(5, 2), 67, 0.5); near(beatKhz(6, 2), 80, 0.01);
  near(averagePower(1e6, 1, 1000), 1000, 1e-6); near(powerDensity(1000, 2500, 100) / powerDensity(1000, 2500, 200), 4, 1e-9);
  near(burstCentre(1) - burstCentre(0), 0.48, 1e-9);
  assert.deepEqual(closestApproach([3, 1], [-6, 0]), { time: 0.5, distance: 1 });
  assert.equal(closestApproach([3, 1], [6, 0]).time, 0);
  const turn = 5 * Math.PI / 180; near(closestApproach([3, 1], [-6 * Math.cos(turn), -6 * Math.sin(turn)]).distance, 0.73, 0.006);
  near(slotPhase(5, 50), 47, 0.5); near(slotLimit(50), 9.6, 0.05);
  near(seenAngle(channelPhases({ velocity: 5, slot: 50 })), 2.8, 0.05); near(seenAngle(channelPhases({ velocity: 5, slot: 50, corrected: true })), 0, 0.05);
  assert.ok(Math.abs(seenAngle(channelPhases({ velocity: 10, slot: 50, corrected: true }))) > Math.abs(seenAngle(channelPhases({ velocity: 10, slot: 50 }))));
  near(roundTripPhase(0.75, 5), 108, 1e-9); near(roundTripPhase(2.5, 5), 360, 1e-9);
});

test('the Earth observation models give the numbers named in the lessons', () => {
  near(slopeScale(20, 35), 0.48, 0.005); near(slopeScale(35, 35), 0, 1e-9); assert.ok(slopeScale(40, 35) < 0);
  near(groundCell(100, 35), 2.6, 0.05); near(groundCell(100, 20), 4.4, 0.05); near(groundCell(100, 50), 2, 0.05);
  near(seaShift(0.5), 3.33, 0.01);
  near(groundTime(0.5, 0, 4), 6.7, 0.05); near(groundTime(0.5, 0, 16), 13.3, 0.05);
  near(depthFrom(6, 4), 0.45, 1e-9); near(depthFrom(6, 9), 0.3, 1e-9);
  const steady = fringeProfile({ sunk: 30, gap: true }).at(-1); near(steady.real, 24.6, 0.05); near(steady.joined, steady.real, 1e-6);
  const whole = fringeProfile({ sunk: 80, gap: false }).at(-1); near(whole.joined, whole.real, 1e-6);
  const lost = fringeProfile({ sunk: 80, gap: true }).at(-1); near(lost.real - lost.joined, 28, 1e-6);
  near(detour([4, 4]).extra, 3.31, 0.01); near(detour([6, 3.75]).extra, detour([4, 4]).extra, 0.02);
  const spots = view => [30, -30].map(latitude => spotOnAsteroid({ latitude, longitude: 40, view }));
  const [north, south] = spots(0); near(north.depth, south.depth, 1e-9); near(north.speed, south.speed, 1e-9);
  const [nearer, farther] = spots(20); assert.ok(nearer.depth < farther.depth - 100);
});

test('the record models give the numbers named in the lessons', () => {
  const { low, high, age } = possibleRange(12, 'operator'); assert.deepEqual([low, high, age], [37, 85, 4]);
  const later = possibleRange(12, 'historian'); assert.deepEqual([later.low, later.high], [37, 62]);
  near(comparison('first', 0).mean, 4); near(comparison('first', 4).mean, 0); near(comparison('later', 4).mean, 0.5);
  near(comparison('later', 4).scatter, comparison('later', 0).scatter);
});

test('Readouts follow the state at the edges of each lab', () => {
  assert.equal(scanReport({ valid: 0, time: 4 }), 'no valid data');
  assert.equal(scanReport({ valid: 4, time: 6 }), 'requirement not met: 4 of 6 looks');
  assert.equal(scanReport({ valid: 6, time: 6 }), 'complete, but late');
  assert.equal(scanReport({ valid: 6, time: 5 }), 'full quality');
  const { limit } = mapPeak({ rangeKm: 12, speed: 0 });
  assert.equal(mapPeak({ rangeKm: 12, speed: limit }).wraps, true);
  assert.equal(mapPeak({ rangeKm: 12, speed: -limit }).wraps, false);
  assert.ok(beamWidth(lineArray(16)) < 0.55 * beamWidth(lineArray(8)));
});

test('The echo map reports the strongest shower only while it is inside the clear range', () => {
  const strongest = km => Math.max(...stormCells(km).map(cell => cell.dbz));
  near(strongest(150), stormCore.dbz, 0.01);
  near(stormAt(stormCore.km, stormCore.bearing), stormCore.dbz, 1e-9);
  assert.ok(strongest(clearRangeKm(2000)) < stormCore.dbz - 3);
  assert.ok(stormCells(75).every(cell => cell.to <= 75));
  for (const bearing of [30, 60, 200, 250]) near(stormAt(40, bearing), 22, 1e-9);
});

test('A straight beam over the curved ground keeps one scale for heights and drop', () => {
  near(groundDrop(200), 2.35, 0.02);
  const beam = km => km * Math.tan(0.5 * Math.PI / 180);
  const y = [0, 100, 200].map(km => sideView(km, groundDrop(km) + beam(km)));
  near(y[0] - y[1], y[1] - y[2], 1e-9);
});

test('A covered step sends no echo and a two-way tie shows both directions', () => {
  assert.equal(stepCovered(5.5), false);
  assert.equal(stepCovered(8), true);
  near(tankEcho(4, 8, 4), 0, 1e-6);
  near(tankEcho(4, 5, 4), 0.5, 1e-3);
  assert.equal(seenAngles(channelPhases({ velocity: 5, slot: 50, corrected: false })).length, 1);
  assert.equal(seenAngles(channelPhases({ velocity: 1, slot: 10, corrected: false })).length, 1);
  const tie = seenAngles(channelPhases({ velocity: 2 * slotLimit(50), slot: 50, corrected: false }));
  assert.equal(tie.length, 2);
  near(tie[0], -tie[1]);
});

test('Phase jumps are counted from the reported samples', () => {
  assert.equal(phaseJumps(chestPhases(2.5, 10)), 0);
  assert.equal(phaseJumps(chestPhases(2.5, 5)), 6);
  assert.ok(Math.max(...chestPhases(2.5, 10)) <= 180);
});

test('Drawings of arrival order and relative motion agree with their geometry', () => {
  const [x, y] = reportScene.aircraft;
  const lengths = reportScene.stations.map(([u, v]) => Math.hypot(u - x, v - y));
  assert.deepEqual(lengths, [...lengths].sort((a, b) => a - b));
  assert.deepEqual(twoShips.other.map((v, k) => v - twoShips.own[k]), [-60, 60]);
});

test('Hill shadow, fringes, speckle and equal detours follow the formulas in the lessons', () => {
  assert.equal(inShadow(20, 60), false);
  assert.equal(inShadow(50, 60), true);
  near(shadowEnd(50, 60), 2.064, 0.001);
  near(shadowEnd(30, 60), 1, 1e-9);
  const pieces = fringePieces(3);
  assert.equal(pieces.length, 4);
  near(pieces.at(-1).at(-1)[0], 3 * cBandFringe);
  for (const [[from, low], [to, high]] of pieces) near((high - low) / (to - from), 360 / cBandFringe, 1e-6);
  const { one, averaged } = speckleField();
  const mean = list => list.reduce((a, b) => a + b) / list.length;
  const scatter = list => Math.sqrt(mean(list.map(v => (v - mean(list)) ** 2))) / mean(list);
  near(averaged[0][0], mean(one.slice(0, 4).flatMap(row => row.slice(0, 4))), 1e-9);
  near(mean(averaged.flat()), mean(one.flat()), 1e-9);
  assert.ok(Math.abs(scatter(one.flat()) - 1) < 0.05 && Math.abs(scatter(averaged.flat()) - 0.25) < 0.02);
  const { a, b, focus } = equalDetour;
  for (const turn of [0.4, 1.1, 2.3]) {
    const [x, y] = [a * Math.cos(turn), b * Math.sin(turn)];
    near(Math.hypot(x - focus, y) + Math.hypot(x + focus, y), 2 * a, 1e-9);
  }
});
