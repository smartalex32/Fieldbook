import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import course from '../src/courses/lidar-engineering-point-cloud-processing/course.js';
import {
  C, detectReturns, detection, fmcwBeat, fmcwResolution, foldedRange, forestWaveform, maxDetectableRange,
  phaseTrials, pulsedTrials, rangeFromDelay, rangeResolution, receivedPower, unambiguousRange, unwrapTwoTone,
} from '../src/courses/lidar-engineering-point-cloud-processing/labs/ranging-models.js';
import {
  bathymetricDelay, bathymetricDepth, boresightRollError, densityQualityLevel, errorBudget, footprint, normaliseIntensity, patternPoints,
  placeReturn, pulsesInWindow, scanDensity, waterLoss,
} from '../src/courses/lidar-engineering-point-cloud-processing/labs/scanning-models.js';
import {
  applyTransform, localGeometry, multiply4, projectPoints, radiusOutliers, ransacTrials, scoreFlags,
  statisticalOutliers, voxelDownsample, wallSection, wrenScene, yawTransform,
} from '../src/courses/lidar-engineering-point-cloud-processing/labs/cloud-models.js';
import {
  applyPose, icpProblem, loopDrift, poseError, rigidFit2D, runIcp,
} from '../src/courses/lidar-engineering-point-cloud-processing/labs/registration-models.js';
import { filterTerrain, terrainTransect } from '../src/courses/lidar-engineering-point-cloud-processing/labs/surface-models.js';
import {
  bankPoints, bankTilt, gorgeHeight, gorgePoints, lineTries, longestSide, meshHeight, mixedSection, neighbourhood, triangulate, within,
} from '../src/courses/lidar-engineering-point-cloud-processing/labs/shape-models.js';
import { changeThreshold, detailAt, laneChange, quantisation } from '../src/courses/lidar-engineering-point-cloud-processing/labs/delivery-models.js';

const plan = readFileSync(new URL('../docs/lidar-engineering-point-cloud-processing-course-plan.md', import.meta.url), 'utf8');
const near = (actual, expected, tolerance = 1e-9) => assert.ok(
  Math.abs(actual - expected) <= tolerance, `${actual} differs from ${expected} by more than ${tolerance}`,
);
const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);

test('course independently indexes the planned sequence and links every first practice to its orientation', () => {
  const catalog = createCatalog([course]);
  assert.equal(catalog.courses.length, 1);
  assert.equal(units.length, 10);
  assert.equal(lessons.length, 43);
  assert.deepEqual([...plan.matchAll(/^\d+\. `([\w-]+)` —/gm)].map(match => match[1]), lessons.map(lesson => lesson.id));
  for (const unit of units) {
    const [opening, firstPractice] = unit.lessons;
    assert.equal(opening.intro, true, opening.id);
    assert.deepEqual(opening.questions, []);
    for (const field of ['examples', 'knowledgeCheck', 'lab', 'applications']) assert.equal(opening[field], undefined);
    assert.ok(firstPractice.prerequisites.includes(opening.id));
    assert.equal(unit.assessment.id, unit.id + '-review');
    assert.ok(unit.assessment.questions.every(question => unit.lessons.some(lesson => lesson.id === question.lessonId)));
  }
  const seen = new Set();
  for (const lesson of lessons) {
    assert.ok(lesson.sources.length >= 2);
    assert.ok(lesson.prerequisites?.every(id => seen.has(id)) ?? true, lesson.id);
    if (lesson.intro) assert.deepEqual(lesson.questions, []);
    else {
      assert.ok(lesson.examples?.length > 0, lesson.id);
      assert.ok(lesson.questions.length >= 2, lesson.id);
    }
    seen.add(lesson.id);
  }
  const sourcePage = readFileSync(new URL('../src/courses/lidar-engineering-point-cloud-processing/Sources.jsx', import.meta.url), 'utf8');
  assert.match(sourcePage, /section\('Coverage map', 'Outline'\)/);
  assert.match(plan, /^## Coverage map$/m);
  assert.ok(lessons.every(lesson => lesson.figureAfter || lesson.conceptFigures));
  assert.deepEqual(new Set(lessons.flatMap(lesson => lesson.lab ?? [])), new Set(Object.keys(course.labs)));
  assert.equal(lessons.filter(lesson => lesson.knowledgeCheck).length, 3);
  assert.ok(course.capstone.task && course.capstone.criteria.length >= 6);
  assert.equal(course.overview.minutes, lessons.reduce((sum, lesson) => sum + lesson.minutes, 150));
});

test('lesson and reference equations render with KaTeX and do not expose empty notation keys', () => {
  let count = 0;
  for (const { concepts, examples = [], questions } of lessons) {
    for (const input of [...concepts.map(row => row.text), ...examples.map(row => row.text), ...questions.map(row => row.answer)]) {
      for (const [, formula] of input.matchAll(/\$([^$\n]+)\$/g)) {
        assert.doesNotThrow(() => katex.renderToString(formula, { throwOnError: true }), formula);
        count++;
      }
    }
  }
  assert.ok(count > 40);
  for (const { text } of course.reference.equations) {
    for (const [, formula] of text.matchAll(/\\\((.+?)\\\)/g)) {
      assert.doesNotThrow(() => katex.renderToString(formula, { throwOnError: true }), formula);
    }
  }
  for (const symbols of Object.values(course.equationNotation)) {
    for (const [key, definition] of Object.entries(symbols)) assert.ok(key && definition);
  }
});

test('pulsed delay, phase wraps and sweep predictions have independent closed-form witnesses', () => {
  near(rangeFromDelay(4e-6), 599.584916);
  near(unambiguousRange(400e3), 374.7405725);
  near(foldedRange(599.584916, 400e3), 224.8443435);
  near(foldedRange(unambiguousRange(400e3), 400e3), 0);
  near(unwrapTwoTone(1.5, 51, C / 10), 51.5);
  near(fmcwBeat(51.5, 1e9, 0.001), 343571.01805, 0.01);
  near(fmcwResolution(1e9), 0.149896229);
  const quiet = pulsedTrials({ rangeM: 80, jitterPs: 0, biasPs: 0, binPs: 0 });
  near(quiet.std, 0);
  near(quiet.rmse, 0);
  const phase = { rangeM: 51.5, modulationHz: 30e6, coarseModulationHz: 1e6, phaseNoiseDeg: 0 };
  near(phaseTrials(phase).mean, 51.5);
  assert.deepEqual(phaseTrials(phase), phaseTrials(phase));
  assert.equal(phaseTrials({ ...phase, rangeM: 200 }).coarseStatus, 'Outside coarse interval');
  assert.equal(phaseTrials({ ...phase, rangeM: 149.89, phaseNoiseDeg: 1 }).coarseStatus, 'Near coarse wrap');
});

test('signal attenuation, threshold boundaries and unresolved echo pairs are deterministic', () => {
  const signal = { peakPowerW: 30, reflectance: 0.3, apertureDiameterM: 0.08, extinctionPerKm: 0.2 };
  near(receivedPower({ ...signal, rangeM: 1000 }) / receivedPower({ ...signal, rangeM: 500 }), 0.25 * Math.exp(-0.2));
  assert.equal(receivedPower({ ...signal, rangeM: 500, incidenceDeg: 100 }), 0);
  const empty = detection({ signalW: 0, darkNoiseW: 0, backgroundNoiseW: 0, thresholdFactor: 3 });
  assert.equal(empty.detected, false);
  assert.equal(empty.snr, null);
  near(detection({ signalW: 8e-9, darkNoiseW: 2e-9, backgroundNoiseW: 0, thresholdFactor: 3 }).probability, 0.8413447, 1e-6);
  const closeSignal = { ...signal, peakPowerW: 0.02, reflectance: 0.5, apertureDiameterM: 0.08, extinctionPerKm: 0 };
  near(maxDetectableRange(closeSignal, 32e-6), 0.5);
  const forest = forestWaveform({ pulseWidthNs: 4, understoreyHeightM: 2 });
  assert.deepEqual(detectReturns(forest.samples, 0.2, 4).map(item => item.timeNs), [10, 143.4, 156.8]);
  const merged = forestWaveform({ pulseWidthNs: 12, understoreyHeightM: 0 });
  assert.equal(detectReturns(merged.samples, 0.2, 4).length, 2);
  assert.equal(detectReturns(merged.samples, 2, 0).length, 0);
  const tall = forestWaveform({ pulseWidthNs: 0, understoreyHeightM: 5, canopyHeightM: 30 });
  assert.ok(tall.samples.every(([, power]) => Number.isFinite(power)));
  assert.ok(tall.samples.at(-1)[0] > tall.surfaces.at(-1).timeNs);
  near(rangeResolution(4), 0.599584916);
});

test('footprint sizing and pulse density agree with analytic results and screen density only', () => {
  const nadir = footprint(1000, 0.5, 0);
  assert.equal(nadir.minor, nadir.major);
  assert.equal(nadir.minor, 0.5);
  const edge = footprint(1000, 0.5, 20);
  near(edge.range, 1064.1777725, 1e-6);
  near(edge.minor, 0.532089, 1e-6);
  near(edge.major, 0.566237, 1e-6);
  assert.deepEqual(footprint(1000, 0, 0), footprint(1000, 0.2, 0));
  const setup = { heightM: 1200, fullAngleDeg: 40, prfHz: 400000, speedMs: 60, scanHz: 60 };
  const pass = scanDensity(setup);
  near(pass.width, 873.52856, 1e-5);
  near(pass.density, 7.631882, 1e-5);
  near(pass.alongSpacing, 0.5);
  assert.match(densityQualityLevel(pass.density), /QL2 density/);
  assert.equal(scanDensity({ ...setup, pattern: 'elliptical' }).linesPerSecond, 120);
  assert.ok(patternPoints({ ...setup, maxPoints: 40 }).length <= 40);
});

test('the rings of a Palmer scanner cross at the edge, so no gap is given there', () => {
  const setup = { heightM: 1200, fullAngleDeg: 40, prfHz: 400000, speedMs: 60, scanHz: 60 };
  assert.equal(scanDensity(setup).edgeAlongGap, 1);
  assert.equal(scanDensity({ ...setup, pattern: 'parallel' }).edgeAlongGap, 1);
  assert.equal(scanDensity({ ...setup, pattern: 'elliptical' }).edgeAlongGap, null);
  const reach = 1200 * Math.tan(Math.PI / 9);
  const count = left => pulsesInWindow({ ...setup, pattern: 'elliptical', left, size: 5 }).length;
  assert.ok(count(reach - 5) > 10 * count(-2.5));
});

test('the largest errors in the budget lab stay inside its fixed scales', () => {
  const worst = 100 * errorBudget({ heightM: 2000, scanAngleDeg: 30, sigmaRangeM: 0.1, sigmaAngleMrad: 0.3, sigmaGnssZM: 0.1 }).vertical;
  const shift = 100 * boresightRollError(2000, 30, 0.3);
  assert.ok(worst < 40);
  assert.ok(worst + shift < 75);
});

test('the lab prompts on speed, height and the wall can be followed', () => {
  const aircraft = { heightM: 2400, fullAngleDeg: 40, prfHz: 400e3, speedMs: 40, scanHz: 60 };
  assert.ok(scanDensity(aircraft).density < 7);
  assert.ok(scanDensity({ ...aircraft, fullAngleDeg: 30 }).density > 7);

  // Seen from the road, a 90 degree fan 2.5 m up reaches 20 m above the scanner and stops at the foot of the wall.
  const wall = { heightM: 20, fullAngleDeg: 90, prfHz: 600e3, speedMs: 15, scanHz: 100, mountM: 2.5 };
  const strip = scanDensity(wall);
  assert.ok(Math.abs(strip.width - 22.5) < 1e-9);
  const share = (45 + Math.atan(2.5 / 20) * 180 / Math.PI) / 90;
  assert.ok(Math.abs(strip.density - share * 600e3 / (22.5 * 15)) < 1e-6);
  assert.equal(scanDensity({ ...wall, speedMs: 30 }).edgeAlongGap, 2 * strip.edgeAlongGap);
  // A narrow fan never reaches the road, so nothing is cut off.
  assert.deepEqual(scanDensity({ ...wall, fullAngleDeg: 10 }), scanDensity({ ...wall, fullAngleDeg: 10, mountM: undefined }));
});

test('the ground filter loses both bank crests, brings them back with plants, and has a clean setting', () => {
  const run = (slope, thresholdM) => filterTerrain({ points: terrainTransect(20), windowM: 5, slope, thresholdM, cellM: 1 }).classified;
  const lost = points => points.filter(p => p.cls === 2 && !p.ground).map(p => p.x);
  const kept = points => points.filter(p => p.cls !== 2 && p.ground).length;
  assert.deepEqual(lost(run(0.1, 0.3)), [33.25]);
  assert.deepEqual(lost(run(0, 0.3)), [10.75, 11.25, 11.75, 33.25, 33.75]);
  assert.deepEqual([lost(run(0, 1)).length, kept(run(0, 1))], [0, 9]);
  assert.deepEqual([lost(run(0.15, 0.3)).length, kept(run(0.15, 0.3))], [0, 0]);
});

test('uncertainty mirrors on opposite looks while roll bias changes sign', () => {
  const config = { heightM: 1000, sigmaRangeM: 0.02, sigmaAngleMrad: 0.2 };
  const positive = errorBudget({ ...config, scanAngleDeg: 20 });
  const negative = errorBudget({ ...config, scanAngleDeg: -20 });
  near(positive.horizontal, 0.200117, 1e-6);
  near(positive.vertical, 0.075181, 1e-6);
  assert.deepEqual(positive, negative);
  assert.equal(negative.dominant, 'Pointing');
  near(errorBudget({ ...config, scanAngleDeg: 20, sigmaGnssZM: 0.03 }).vertical, 0.080943, 1e-4);
  const nadir = errorBudget({ ...config, scanAngleDeg: 0, sigmaGnssZM: 0.03 });
  near(nadir.vertical, Math.hypot(0.02, 0.03));
  assert.equal(nadir.terms.pointingVertical, 0);
  near(boresightRollError(1000, -20, 0.2), -boresightRollError(1000, 20, 0.2));
  const bottom = bathymetricDepth({ inWaterDelayNs: 48, incidenceDeg: 30 });
  near(bottom.depth, 5.013, 0.003);
});

test('point identity, orthographic projection and rigid transform compose consistently', () => {
  const first = wrenScene();
  assert.deepEqual(first, wrenScene());
  assert.ok(first.length <= 200);
  for (let i = 0; i < first.length; i++) {
    const { ret, of } = first[i];
    assert.equal(ret, 1);
    assert.deepEqual(first.slice(i, i + of).map(point => [point.ret, point.of]),
      Array.from({ length: of }, (_, j) => [j + 1, of]));
    i += of - 1;
  }
  const projection = projectPoints([{ x: 21, y: 22, z: 5 }], 0, 0)[0];
  near(projection.u, 2);
  near(projection.v, 3);
  const rotate = yawTransform(90, 0, 0, 0);
  const translate = yawTransform(0, 10, 20, 3);
  const mapped = applyTransform(multiply4(translate, rotate), [2, 0, 1]);
  mapped.forEach((value, i) => near(value, [10, 22, 4][i]));
  assert.deepEqual(localGeometry([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]]).normal, [0, 0, 1]);
  assert.equal(localGeometry([[1, 0, 0], [-1, 0, 0], [0, 0, 0]]).normalReliable, false);
  assert.equal(ransacTrials(0.99, 0.5, 3), 35);
});

test('outlier decisions differ by support and voxel centroids preserve occupancy', () => {
  const points = [{ x: 0, z: 0 }, { x: 0.1, z: 0 }, { x: 0.2, z: 0 }, { x: 4, z: 4, outlier: true }];
  assert.deepEqual(radiusOutliers(points, 0.25, 2).flagged, [false, false, false, true]);
  assert.deepEqual(statisticalOutliers(points, 2, 1).flagged, [false, false, false, true]);
  assert.deepEqual(statisticalOutliers(points.slice(0, 1), 0, 2).flagged, [false]);
  const binned = voxelDownsample(points, 1);
  assert.equal(binned[0].n, 3);
  near(binned[0].x, 0.1);
  assert.deepEqual(voxelDownsample(points, 0), []);
  const wall = wallSection();
  const score = scoreFlags(wall, statisticalOutliers(wall, 8, 1.5).flagged);
  assert.equal(score.caught + score.missed, 14);
  assert.ok(score.caught > 0);
});

test('fixed pairs recover the analytical pose while ICP honors gate, local fitting and zero error', () => {
  const source = [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]];
  const pose = { theta: Math.PI / 12, tx: 2, ty: -1 };
  const target = applyPose(source, pose);
  const fixed = rigidFit2D(source, target);
  near(fixed.theta, pose.theta);
  near(fixed.tx, 2);
  near(fixed.ty, -1);
  near(Math.sqrt(source.reduce((square, point, i) => square + Math.hypot(point[0] - target[i][0], point[1] - target[i][1]) ** 2, 0) / source.length), 2.0405, 0.0001);
  assert.ok(poseError(runIcp({ source, target }).at(-1).pose, pose).shift > 0.5);
  assert.equal(runIcp({ source, target: source }).at(-1).status, 'Exact match');
  assert.equal(runIcp({ source, target: source }).at(-1).iteration, 0);
  const gated = runIcp({ source, target: target.map(([x, y]) => [x + 10, y]), maxDistance: 0.05 }).at(-1);
  assert.equal(gated.rmse, null);
  assert.equal(gated.used, 0);
  assert.equal(gated.status, 'Too few pairs');
  const problem = icpProblem('embankment', 5, 0.5);
  const fitted = runIcp({ ...problem, method: 'trimmed', maxDistance: 3, maxIterations: 100 });
  assert.ok(fitted.at(-1).rejected > 0 && fitted.length <= 21);
  const corridor = icpProblem('corridor', 15, 2);
  const wallFit = runIcp({ ...corridor, method: 'plane', maxDistance: 3 }).at(-1);
  assert.equal(wallFit.used, corridor.source.length);
  assert.ok(wallFit.planeRmse < 0.02);
  assert.ok(poseError(wallFit.pose, corridor.truth).shift > 1.5);
});

test('LiDAR teaching presets reveal cycle slips, terrain loss and unsupported model inputs', () => {
  const options = { rangeM: 51.5, modulationHz: 30e6, phaseNoiseDeg: 0.5 };
  const close = phaseTrials({ ...options, coarseModulationHz: 1e6 });
  assert.ok(close.rmse < 0.008 && close.cycleSlips === 0);
  const far = phaseTrials({ ...options, coarseModulationHz: 0.1e6 });
  assert.ok(far.cycleRisk && far.cycleSlips > 0);
  const terrain = { points: terrainTransect(20, 41), slope: 0.05, thresholdM: 0.5, cellM: 1 };
  assert.ok(filterTerrain({ ...terrain, windowM: 18 }).rejectGround > filterTerrain({ ...terrain, windowM: 8 }).rejectGround);
  const edge = filterTerrain({ ...terrain, windowM: 8, points: [{ x: 40, z: 10, cls: 5 }] });
  assert.equal(edge.classified[0].ground, false);
  assert.equal(scanDensity({ heightM: 1000, fullAngleDeg: 0, prfHz: 400e3, speedMs: 60, scanHz: 60 }), null);
  assert.equal(footprint(1000, 0.5, 90), null);
  assert.equal(normaliseIntensity(100, 200, 100, 90), null);
  assert.equal(bathymetricDepth({ inWaterDelayNs: 40, incidenceDeg: 45, refractiveIndex: 0.5 }), null);
  assert.equal(quantisation(0, 20_000), null);
  assert.equal(detailAt({ level: 3, distanceM: 0, heightPx: 800, fieldDeg: 60 }), null);
});

test('loop closure removes endpoint drift while retaining error in intermediate poses', () => {
  const config = { stepM: 2, headingBiasDeg: 0.25, scaleErrorPct: 1 };
  const raw = loopDrift({ ...config, closeLoop: false });
  const corrected = loopDrift({ ...config, closeLoop: true });
  assert.equal(corrected.pathLength, 160);
  assert.equal(raw.gap, corrected.gap);
  assert.ok(raw.gap > 0.2);
  near(Math.hypot(...corrected.estimate.at(-1)), 0);
  assert.ok(corrected.maxError > 0);
  assert.ok(Number.isFinite(loopDrift({ ...config, stepM: 100, closeLoop: true }).maxError));
  near(loopDrift({ stepM: 2, headingBiasDeg: 0, scaleErrorPct: 0, closeLoop: true }).maxError, 0);
});

test('ground classification preserves unsupported cells and separates terrain from the upper surface', () => {
  const inputs = { windowM: 4, slope: 0.15, thresholdM: 0.5, cellM: 1 };
  const flat = filterTerrain({ ...inputs, points: [{ x: 1.25, z: 0, cls: 2 }, { x: 1.25, z: 3, cls: 5 }] });
  const measured = flat.cells[1];
  assert.deepEqual([measured.dtm, measured.dsm, measured.chm], [0, 3, 3]);
  assert.equal(flat.cells[0].dtm, null);
  assert.equal(flat.cells[0].chm, null);
  const points = terrainTransect();
  const baseline = filterTerrain({ ...inputs, points });
  const expanded = filterTerrain({ ...inputs, points, windowM: 13, thresholdM: 0.2 });
  assert.deepEqual(points, terrainTransect());
  assert.ok(baseline.rmse > 0);
  assert.ok(expanded.rejectGround >= baseline.rejectGround);
  assert.equal(filterTerrain({ ...inputs, points: [] }).rmse, null);
});

test('LAS integer rounding, projected error and independent change propagation match closed forms', () => {
  assert.deepEqual(quantisation(0.001, 20000), { count: 20000000, maxError: 0.0005, span: 2147483.647, fits: true });
  assert.equal(quantisation(0.000001, 20000).fits, false);
  const view = { distanceM: 100, heightPx: 800, fieldDeg: 60 };
  near(detailAt({ ...view, level: 3 }).pixels, 3.4641016151);
  near(detailAt({ ...view, level: 4 }).pixels, 1.7320508076);
  near(changeThreshold(0.05, 0.08), 0.18490603, 1e-7);
  const change = { sigma1M: 0.05, sigma2M: 0.08, factor: 1.96, depthM: 0.24 };
  assert.deepEqual(laneChange(change), laneChange(change));
  assert.ok(laneChange({ ...change, factor: 2.96 }).detected <= laneChange(change).detected);
  const unchanged = laneChange({ ...change, sigma1M: 0, sigma2M: 0, depthM: 0 });
  assert.equal(unchanged.threshold, 0);
  assert.equal(unchanged.detected, 0);
  assert.equal(unchanged.volume, 0);
});

test('one placed return, the delay in water and pulses in a small square match closed forms', () => {
  const pose = { heightM: 120, scanAngleDeg: 20, rollDeg: 6 };
  assert.ok(placeReturn(pose).error.every(value => Math.abs(value) < 1e-9));
  const { range, error } = placeReturn({ ...pose, useRoll: false, lagMs: 20 });
  near(range, 133.512231, 1e-5);
  near(error[0], range * Math.sin(20 * Math.PI / 180) - 120 * Math.tan(26 * Math.PI / 180));
  near(error[1], 1.2);
  near(error[2], 120 - range * Math.cos(20 * Math.PI / 180));
  for (const incidenceDeg of [0, 20, 30]) {
    near(bathymetricDepth({ inWaterDelayNs: bathymetricDelay({ depthM: 5, incidenceDeg }), incidenceDeg }).depth, 5);
  }
  near(waterLoss(5, 0), 1);
  near(waterLoss(5, 0.1), Math.exp(-1));

  const setup = { heightM: 1200, fullAngleDeg: 40, prfHz: 400000, speedMs: 60, scanHz: 60 };
  const width = scanDensity(setup).width;
  const inside = points => points.every(([x, y]) => x >= 0 && x <= 5 && y >= 0 && y <= 5);
  for (const pattern of ['zigzag', 'parallel', 'elliptical']) {
    for (const left of [-2.5, width / 2 - 5]) {
      const points = pulsesInWindow({ ...setup, pattern, left, size: 5 });
      assert.ok(points.length > 50 && inside(points), pattern);
    }
  }
  // A spinning mirror sweeps equal angles in equal times, so its pulses thin out towards the edge by cos² of the angle.
  const across = left => pulsesInWindow({ ...setup, pattern: 'parallel', left, size: 20 }).length;
  near(across(width / 2 - 20) / across(-10), Math.cos(19.6 * Math.PI / 180) ** 2, 0.02);
});

test('sharing the turn error closes the loop and leaves only the length error', () => {
  const drift = { headingBiasDeg: 0.3, scaleErrorPct: 1 };
  const worst = options => loopDrift({ ...drift, ...options }).maxError;
  assert.ok(worst({ closeLoop: true, shareTurn: false }) > worst({ closeLoop: false }));
  near(worst({ closeLoop: true, shareTurn: true }), 0.01 * Math.hypot(40, 40), 1e-6);
});

test('neighbourhood directions, line search and triangles agree with independent geometry', () => {
  const line = Array.from({ length: 9 }, (_, k) => [k, k * Math.tan(Math.PI / 6)]);
  const flat = neighbourhood(line);
  near(flat.tiltDeg, 30, 1e-9);
  near(flat.least, 0, 1e-9);
  near(flat.normal[0] * Math.cos(Math.PI / 6) + flat.normal[1] * Math.sin(Math.PI / 6), 0, 1e-9);
  const bank = bankPoints(0);
  near(neighbourhood(within(bank, [6, 1], 0.6)).tiltDeg, bankTilt(6), 1e-6);

  const section = mixedSection();
  const tries = lineTries(section, 0.1, 40);
  assert.deepEqual(tries, lineTries(section, 0.1, 40));
  let best = 0;
  tries.forEach((attempt, k) => {
    assert.notEqual(attempt.sample[0], attempt.sample[1]);
    assert.ok(attempt.sample.every(index => attempt.near[index]));
    if (attempt.support > tries[best].support) best = k;
    assert.equal(attempt.best, best);
  });
  assert.deepEqual([...new Set(tries.map(attempt => attempt.best + 1))], [1, 2, 6, 15, 24]);

  assert.equal(triangulate([[0, 0], [4, 0], [4, 3], [0, 3.1]]).length, 2);
  const points = gorgePoints();
  const triangles = triangulate(points);
  const area = triangles.reduce((sum, corners) => {
    const [[ax, ay], [bx, by], [cx, cy]] = corners.map(index => points[index]);
    return sum + Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2;
  }, 0);
  assert.ok(area > 0.85 * 40 * 24 && area < 40 * 24);
  near(meshHeight(points, triangles, points[10][0], points[10][1]), points[10][2], 1e-9);
  assert.ok(meshHeight(points, triangles, 20, 12) - gorgeHeight(20, 12) > 7);
  const short = triangles.filter(corners => longestSide(points, corners) <= 10);
  assert.equal(meshHeight(points, short, 20, 12), null);
});
