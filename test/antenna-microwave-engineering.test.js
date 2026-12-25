import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { assessmentHref, courseHref, createCatalog } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import course from '../src/courses/antenna-microwave-engineering/course.js';
import { apertureCut, aperturePatternAt, circularTaperEfficiency, rectangularField, rectangularTaperEfficiency, stripWeight } from '../src/courses/antenna-microwave-engineering/labs/aperture-models.js';
import { calibrationAxis, calibrationSweep, directivityBound, upTo } from '../src/courses/antenna-microwave-engineering/labs/calibration-models.js';
import { abs } from '../src/courses/antenna-microwave-engineering/labs/complex.js';
import { analyticReflection, fieldFrames, numericalPhaseVelocity, reflectionExperiment, ringing, ringingSpectrumDb } from '../src/courses/antenna-microwave-engineering/labs/fdtd-models.js';
import { runsInside, smithLabelSpots } from '../src/courses/antenna-microwave-engineering/labs/drawing-helpers.js';
import { dipoleFieldLoops, echoesMerge, echoResponse, echoShape, edgePhaseDeg, feedNoise, finiteDistanceField, hornShare, loadedQ, outwardFlow, patchImpedance, pointingLossDb, resonatorTransmission, shortDipoleResistance, smallAntennaLimit } from '../src/courses/antenna-microwave-engineering/labs/field-models.js';
import { dB, effectiveArea, farFieldDistance, freeSpaceLossDb, friisPower, mismatchEfficiency, patchDimensions, reactiveNearFieldLimit, reflectorGain, ruzeEfficiency, skinDepth, systemTemperature } from '../src/courses/antenna-microwave-engineering/labs/link-models.js';
import { blockedMatchCircles, fractionalBandwidth, gammaOf, impedanceOf, lineInput, lSection, lSectionGamma, matchTrajectory, mismatchLossDb, quarterWaveImpedance, rotateToward, singleStub, stubGamma } from '../src/courses/antenna-microwave-engineering/labs/matching-models.js';
import { evaluateNetwork, magnitudeDb, normalisedDelay, shiftReference } from '../src/courses/antenna-microwave-engineering/labs/network-models.js';
import { analysePatternCut, arrayFactor, arrayFieldAt, dipoleFieldAtElevation, directivityFromElevation, gratingLobes, halfPowerBeamwidth, halfPowerLobe, halfPowerSectors, normalisedDb, relativePower, maxGratingFreeSpacing, secondBeamStatus } from '../src/courses/antenna-microwave-engineering/labs/pattern-models.js';
import { ellipse, fieldAt, polarisationLossFactor, receivers, receiverTrace, waveJones } from '../src/courses/antenna-microwave-engineering/labs/polarisation-models.js';
import { bands, bounceAngleDeg, C0, circularCutoffHz, CIRCULAR_ROOTS, cutoffHz, propagation, singleModeWindow, transverseField, transverseVector } from '../src/courses/antenna-microwave-engineering/labs/waveguide-models.js';

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} within ${tolerance} of ${expected}`);
}

const plan = readFileSync(new URL('../docs/antenna-microwave-engineering-course-plan.md', import.meta.url), 'utf8');
const catalog = createCatalog([...definitions.filter(definition => definition.id !== course.id), course], { legacyCourseId: 'radar' });
const registered = catalog.coursesById.get(course.id);

test('course order, lab options and assessment links resolve against the published catalog', () => {
  const earlier = new Set();
  const labs = new Set();
  const units = registered.curriculum.flatMap(group => group.units);
  assert.equal(units.length, 9);
  assert.equal(catalog.resolveRoute(courseHref(course)).lesson.id, 'from-current-to-wave');
  for (const unit of units) {
    const [intro] = unit.lessons;
    assert.ok(intro.intro && !intro.lab && !intro.examples && !intro.questions.length);
    assert.ok(unit.lessons.find(lesson => !lesson.intro).prerequisites.includes(intro.id));
    assert.equal(unit.assessment.questions.length, 3);
    for (const question of unit.assessment.questions) {
      assert.ok(unit.lessons.some(lesson => lesson.id === question.lessonId), question.id);
    }
    for (const lesson of unit.lessons) {
      assert.ok(plan.includes('`' + lesson.id + '`'), lesson.id);
      assert.ok(lesson.sources.length, lesson.id);
      assert.ok(lesson.intro || (lesson.questions.length && lesson.examples.length), lesson.id);
      for (const prerequisite of lesson.prerequisites ?? []) assert.ok(earlier.has(prerequisite), `${lesson.id} requires ${prerequisite}`);
      if (lesson.lab) {
        assert.ok(lesson.labPrompt, lesson.id);
        labs.add(lesson.lab);
      }
      earlier.add(lesson.id);
      assert.equal(catalog.resolveRoute(courseHref(course, lesson)).lesson.id, lesson.id);
    }
  }
  assert.equal(earlier.size, 45);
  assert.deepEqual(labs, new Set(Object.keys(course.labs)));
  for (const assessment of registered.assessments.values()) {
    if (assessment.scope !== 'Knowledge check') assert.equal(catalog.resolveRoute(assessmentHref(course, assessment)).assessment.id, assessment.id);
  }
  const readingGuide = readFileSync(new URL('../src/courses/antenna-microwave-engineering/content/reading-guide.md', import.meta.url), 'utf8');
  for (const [, courseId, lessonId] of (plan + readingGuide + JSON.stringify(course)).matchAll(/#course\/([a-z0-9-]+)\/([a-z0-9-]+)/g)) {
    assert.equal(catalog.resolveRoute(`#course/${courseId}/${lessonId}`).lesson?.id, lessonId);
  }
});

test('math in all lesson explanations, worked examples and reveals parses', () => {
  const visit = (value, label) => {
    if (typeof value === 'string') {
      assert.ok(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value), label);
      for (const [, , formula] of value.matchAll(/(\$\$?)([^$]+)\1/g)) {
        assert.doesNotThrow(() => katex.renderToString(formula, { throwOnError: true, strict: 'ignore' }), `${label}: ${formula}`);
      }
    } else if (value && typeof value === 'object') {
      for (const entry of Object.values(value)) visit(entry, label);
    }
  };
  for (const lesson of registered.lessons) visit(lesson, lesson.id);
  for (const entry of course.reference.equations) {
    for (const [, formula] of entry.text.matchAll(/\\\((.+?)\\\)/g)) assert.doesNotThrow(() => katex.renderToString(formula));
  }
});

test('radiation cuts share the same axes, nulls and physical power scale', () => {
  const dipole = alpha => dipoleFieldAtElevation(alpha, 0.5);
  assert.equal(dipole(-Math.PI / 2), 0);
  assert.equal(dipole(Math.PI / 2), 0);
  assert.equal(relativePower(dipole(Math.PI / 2), dipole(0)), 0);
  assert.equal(normalisedDb(0, 1), -30);
  near(10 * Math.log10(directivityFromElevation(dipole)), 2.15, 0.01);
  near(halfPowerBeamwidth(dipole), 78.08, 0.02);
  near(halfPowerBeamwidth(Math.cos), 90, 0.001);
  assert.equal(halfPowerBeamwidth(() => 0), null);
  const settings = { count: 8, spacing: 0.5, steerDeg: 30 };
  const field = alpha => arrayFieldAt({ ...settings, alpha });
  near(field(Math.PI / 6), 1);
  near(directivityFromElevation(field), 8, 1e-6);
  const { lowerDeg, upperDeg } = halfPowerLobe(field);
  near(field(lowerDeg * Math.PI / 180) ** 2, 0.5, 2e-6);
  near(field(upperDeg * Math.PI / 180) ** 2, 0.5, 2e-6);
  assert.ok((lowerDeg + upperDeg) / 2 > 30, 'Half-power crossings are asymmetric for a scanned beam');
  near(arrayFactor({ alpha: Math.asin(0.25), count: 8, spacing: 0.5 }), 0);
  near(analysePatternCut(alpha => arrayFieldAt({ ...settings, steerDeg: 0, alpha, taper: 'chebyshev' }), { steerDeg: 0 }).secondaryDb, -30, 0.005);
  assert.deepEqual(gratingLobes({ spacing: maxGratingFreeSpacing(30), steerDeg: 30 }), [-90]);
  near(gratingLobes({ spacing: 0.75, steerDeg: 30 })[0], -56.44269, 1e-5);
  assert.deepEqual(gratingLobes({ spacing: 0.65, steerDeg: 30 }), []);
});

test('beam landmarks follow the commanded lobe when aliases tie or exceed its peak', () => {
  const broadside = analysePatternCut(alpha => arrayFieldAt({ alpha, count: 8, spacing: 1, steerDeg: 0 }), { steerDeg: 0 });
  near(broadside.peakAngle, 0);
  near(broadside.lowerDeg, -3.20, 0.01);
  near(broadside.upperDeg, 3.20, 0.01);
  near(broadside.firstNulls[0], -Math.asin(1 / 8) * 180 / Math.PI, 1e-5);
  near(broadside.firstNulls[1], Math.asin(1 / 8) * 180 / Math.PI, 1e-5);
  assert.equal(broadside.secondaryDb, 0);

  const steerDeg = 60;
  const field = alpha => arrayFieldAt({ alpha, count: 8, spacing: 1.5, steerDeg, element: 'dipole' });
  const scanned = analysePatternCut(field, { steerDeg });
  assert.ok(scanned.peakAngle > 50 && scanned.peakAngle < steerDeg);
  assert.ok(scanned.strongest > scanned.peak);
  near(field(scanned.lowerDeg * Math.PI / 180) ** 2 / scanned.peak ** 2, 0.5, 1e-5);
  near(field(scanned.upperDeg * Math.PI / 180) ** 2 / scanned.peak ** 2, 0.5, 1e-5);
  assert.ok(scanned.secondaryDb > 0);
});

test('the array status is judged from the total pattern, not from the array factor alone', () => {
  const judge = settings => {
    const field = alpha => arrayFieldAt({ count: 8, ...settings, alpha });
    const beam = analysePatternCut(field, { steerDeg: settings.steerDeg });
    return { ...secondBeamStatus({ fieldAt: field, copies: gratingLobes(settings), beam }), beam };
  };
  assert.equal(judge({ spacing: 0.5, steerDeg: 30 }).kind, 'one-beam');
  assert.equal(judge({ spacing: 0.75, steerDeg: 30 }).kind, 'full-copy');
  assert.equal(judge({ spacing: 0.65, steerDeg: 30 }).kind, 'strong-lobe');
  assert.equal(judge({ spacing: 0.5, steerDeg: 60, taper: 'hamming' }).kind, 'strong-lobe');
  assert.equal(judge({ spacing: 1, steerDeg: 0, element: 'dipole' }).kind, 'hidden-copy');
  near(judge({ spacing: 0.75, steerDeg: 30, element: 'dipole' }).copyDb, -4.54, 0.01);
  const stronger = judge({ spacing: 0.75, steerDeg: 60, element: 'dipole' });
  assert.equal(stronger.kind, 'stronger-copy');
  near(stronger.copyDb, 5.63, 0.01);
  near(stronger.beam.secondaryDb, stronger.copyDb, 0.01);
  // Whatever the settings, "one main beam" and "hidden" never sit beside a lobe within 3 dB of the beam.
  for (const element of ['isotropic', 'dipole']) for (const taper of ['uniform', 'hamming']) for (const count of [2, 5, 8]) for (const spacing of [0.5, 0.65, 0.8, 1.2]) for (const steerDeg of [0, 30, 60]) {
    const { kind, beam } = judge({ count, spacing, steerDeg, element, taper });
    if (['one-beam', 'hidden-copy'].includes(kind)) assert.ok(beam.secondaryDb <= -3, `${element} ${taper} ${count} ${spacing} ${steerDeg}`);
  }
});

test('every direction above half power is shaded, also when tilted lobes appear beside the main one', () => {
  const cut = length => halfPowerSectors(alpha => dipoleFieldAtElevation(alpha, length));
  assert.equal(cut(0.5).length, 1);
  near(cut(0.5)[0][1] - cut(0.5)[0][0], 78.08, 0.12);
  // Beside the tilted beams, broadside itself stays above half power: at 1.5 λ it is only 2.9 dB down.
  for (const length of [1.4, 1.45, 1.5]) assert.equal(cut(length).length, 3);
  near(cut(1.5)[1][1], 1.8, 0.05);
  near(cut(1.5)[2][1] - cut(1.5)[2][0], halfPowerBeamwidth(alpha => dipoleFieldAtElevation(alpha, 1.5)), 0.12);
});

test('wire worked examples keep one antenna from start to finish', () => {
  const reflection = resistance => Math.abs(resistance - 50) / (resistance + 50);
  near(-20 * Math.log10(reflection(70)), 15.6, 0.05);
  near(mismatchLossDb(reflection(70)), 0.12, 0.005);
  near(-20 * Math.log10(reflection(35)), 15.1, 0.05);
  // The longest dipole inside the 25 mm sphere, at 433.92 MHz.
  const resistance = shortDipoleResistance(0.05 / 0.6909, true);
  near(resistance, 1.03, 0.005);
  near(resistance / (resistance + 1), 0.51, 0.005);
  near(10 * Math.log10(resistance / (resistance + 1)), -2.9, 0.05);
});

test('fixed leakage has a finite return loss interval except at exact cancellation', () => {
  const bound = directivityBound(30, -25);
  near(bound.lowDb, 21.12, 0.005);
  near(bound.highDb, 32.18, 0.005);
  assert.deepEqual(directivityBound(25, -30), bound, 'Swapping the magnitudes preserves both endpoints');
  assert.equal(directivityBound(40, -40).highDb, Infinity);
  const directivityOnly = directivityBound(20, -30);
  near(directivityOnly.lowDb, 17.61, 0.005);
  near(directivityOnly.highDb, 23.30, 0.005);
  const raw = calibrationSweep({ deviceReturnLossDb: 20, directivityDb: -30, sourceMatchDb: -20 });
  near(Math.min(...raw.rows.map(row => row.rawDb)), 17.33, 0.005);
  near(Math.max(...raw.rows.map(row => row.rawDb)), 22.97, 0.005);
  const clippedCase = calibrationSweep({ deviceReturnLossDb: 40, directivityDb: -40, sourceMatchDb: -20, loadReturnLossDb: 40 });
  assert.ok(Math.max(...clippedCase.rows.map(row => row.correctedDb)) > 60);
});

test('the calibration chart holds every low reading and breaks curves that rise above it', () => {
  for (const device of [10, 20, 30, 40]) for (const directivityDb of [-45, -30, -15]) for (const sourceMatchDb of [-40, -10]) for (const loadReturnLossDb of [Infinity, 30]) {
    const { rows } = calibrationSweep({ deviceReturnLossDb: device, directivityDb, sourceMatchDb, loadReturnLossDb });
    const { low, high, step } = calibrationAxis(rows, device);
    assert.ok(rows.every(row => Math.min(row.rawDb, row.correctedDb, row.trueDb) >= low) && device + 14 <= high);
    assert.ok(low % 4 === 0 && step % 4 === 0 && high === low + 4 * step);
  }
  // A spike above the top becomes two parts that end on the edge, never a flat line along it.
  const { runs, beyond } = runsInside([[0, 0], [1, 5], [2, 15], [3, 5]], 0, 10);
  assert.deepEqual(runs, [[[0, 0], [1, 5], [1.5, 10]], [[2.5, 10], [3, 5]]]);
  assert.deepEqual(beyond.map(({ side, x }) => [side, x]), [[1, 2]]);
  assert.deepEqual(runsInside([[0, -50], [1, -60]], -40, 0).runs, []);
});

test('a blocked L-section is explained by two circles that never meet', () => {
  for (const [resistance, reactance, topology] of [[100, 0, 'series-first'], [60, 80, 'series-first'], [25, 0, 'shunt-first'], [30, -15, 'shunt-first']]) {
    const load = { resistance, reactance, topology };
    assert.equal(lSection(load).feasible, false);
    const { reach, finish } = blockedMatchCircles(load);
    const onCircle = ([re, im], { centre, radius }) => near(Math.hypot(re - centre, im), radius, 1e-9);
    // The first part really follows the solid circle, and the match lies on the dashed one.
    for (const added of [-90, 0, 40]) onCircle(gammaOf(topology === 'series-first' ? [resistance, reactance + added] : (() => {
      const size = resistance ** 2 + reactance ** 2;
      const [g, b] = [resistance / size, -reactance / size + added / 2500];
      return [g / (g * g + b * b), -b / (g * g + b * b)];
    })()), reach);
    onCircle([0, 0], finish);
    assert.ok(Math.abs(reach.centre - finish.centre) > reach.radius + finish.radius);
  }
});

test('Smith chart numbers keep clear of the matching paths at phone and desktop size', () => {
  for (const [width, r] of [[280, 124], [440, 154]]) {
    const [x, y] = [width / 2, r + 26];
    const at = ([a, b]) => [x + r * a, y - r * b];
    const ring = ([cx, cy], size) => Array.from({ length: 25 }, (_, k) => [cx + size * Math.cos(k * Math.PI / 12), cy + size * Math.sin(k * Math.PI / 12)]);
    for (const resistance of [30, 75, 100, 200]) for (const reactance of [-40, 0, 40]) for (const topology of ['shunt-first', 'series-first']) for (const branch of ['low-pass', 'high-pass']) {
      const load = { resistance, reactance, topology };
      const design = lSection({ ...load, branch });
      if (!design.feasible) continue;
      const { first, second, node } = matchTrajectory({ ...load, ...design });
      const spots = smithLabelSpots({ x, y, r, labels: [0.2, 0.5, 1, 2, 5], paths: [ring(at(first[0]), 7), ring(at(node), 7), ring([x, y], 9), first.map(at), second.map(at)] });
      for (const { room, value } of spots) assert.ok(room > 3, `${JSON.stringify(load)} ${branch} covers ${value}`);
      // Once one number stands to the right of its circle, so do the rest, so no two share a space.
      const sides = spots.map(spot => spot.side);
      assert.deepEqual(sides, [...sides].sort((a, b) => a - b));
      assert.ok(['0.5', '1', '2', '5'].every(value => spots.some(spot => String(spot.value) === value)));
    }
  }
});

test('the network and filter lessons quote values that their models give', () => {
  // A resistive divider of three 50/3 Ω arms gives each output a quarter of the power.
  const arm = 50 / 3;
  const branch = (arm + 50) / 2;
  near((branch / (arm + branch) * 50 / (arm + 50)) ** 2, 0.25);
  near(60 * Math.log(2.3), 50, 0.05);
  near(60 / 1.5 * Math.log(3.5), 50, 0.2);
  const through = (order, ratio) => abs(evaluateNetwork({ network: 'chebyshev', parameter: order, ratio }).s21) ** 2;
  near(through(3, 1.167), 0.5, 0.002);
  near(20 * Math.log10(abs(evaluateNetwork({ network: 'chebyshev', parameter: 7, ratio: 2 }).s21)), -64.9, 0.05);
  near(720 * 30 / 99.9308, 216.1, 0.05);
  const passing = Object.values({ a: [1, 0], b: [2, 0], c: [0, 1], d: [1, 1] }).filter(([m, n]) => cutoffHz({ a: 15.8e-3, b: 7.9e-3, m, n }) < 20e9);
  assert.equal(passing.length, 3);
  near(systemTemperature({ antennaK: 30, lineLossDb: 2, lnaNoiseK: 50 }), 279, 0.5);
});

test('P1 lesson examples retain separate directivity, mismatch and power-balance witnesses', () => {
  near(directivityFromElevation(Math.cos), 1.5, 1e-10);
  near(directivityFromElevation(alpha => 1 + Math.sin(alpha)), 3, 1e-10);
  const realisedGain = 15 + dB(mismatchEfficiency(10)) + 6.2;
  near(realisedGain, 20.74, 0.005);
  near(realisedGain - dB(mismatchEfficiency(14)), 20.92, 0.005);
  const reflectionScale = 299792458 / (2 * 2e9);
  near(reflectionScale * 1.95, 0.146, 0.0002);
  near(299792458 / (2 * 10e6), 15, 0.02);
  near(0.2 ** 2 + 0.98 ** 2, 1.0004);
  near(2 * 0.6 ** 2, 0.72);
  near(2 * (0.6 / Math.sqrt(2) + 0.6 / Math.sqrt(2)) ** 2, 1.44);

  const lesson = id => registered.lessons.find(lesson => lesson.id === id);
  assert.match(lesson('current-element-radiation').concepts.at(-1).text, /peak directivity is 3, or 4\.77 dBi/);
  assert.match(lesson('network-analyser-measurements').examples[0].text, /146 mm of reflection distance/);
  assert.match(lesson('antenna-ranges-and-pattern-tests').questions.at(-1).answer, /20\.92\$ dBi/);
  assert.match(lesson('is-the-simulation-credible').questions.at(-1).answer, /If the inputs are exact, the one-port excitation bound fails/);
});

test('polarisation handedness, axes and receive power use the same viewing convention', () => {
  const right = waveJones(1, -90);
  const left = waveJones(1, 90);
  near(fieldAt(1, -90, 90)[1], 1);
  near(fieldAt(1, 90, 90)[1], -1);
  assert.equal(ellipse(1, -90).tiltDeg, null);
  assert.match(ellipse(1, -90).sense, /^Right/);
  assert.match(ellipse(1, 90).sense, /^Left/);
  assert.equal(ellipse(0, 90).axialRatio, Infinity);
  assert.equal(ellipse(1, 180).kind, 'Linear');
  near(polarisationLossFactor(right, receivers.rhcp.jones), 1);
  assert.equal(polarisationLossFactor(left, receivers.rhcp.jones), 0);
  near(polarisationLossFactor(right, receivers.vertical.jones), 0.5);
  assert.deepEqual(receiverTrace('vertical', 5)[0], [0, 1]);
  assert.ok(receiverTrace('vertical').every(([x]) => x === 0));
  assert.ok(receiverTrace('horizontal').every(([, y]) => y === 0));
  near(polarisationLossFactor(waveJones(0.5, -90), receivers.rhcp.jones), 0.9);
});

test('WR-90 dispersion and field boundaries agree with closed-form witnesses', () => {
  const geometry = { ...bands.wr90, m: 1, n: 0, kind: 'TE' };
  const fc = cutoffHz(geometry);
  near(fc / 1e9, 6.55714, 1e-5);
  near(singleModeWindow(geometry).highHz, 2 * fc, 1e-5);
  near(circularCutoffHz(0.01, CIRCULAR_ROOTS.TE11) / 1e9, 8.785, 0.001);
  near(circularCutoffHz(0.01, CIRCULAR_ROOTS.TM01) / 1e9, 11.474, 0.001);
  const at = propagation({ ...geometry, frequencyHz: fc });
  assert.ok(!at.propagates && at.atCutoff);
  assert.equal(at.attenuationDbPerMm, 0);
  const below = propagation({ ...geometry, frequencyHz: 5e9 });
  assert.ok(!below.propagates && !below.atCutoff);
  near(below.attenuationDbPerMm, 0.772, 0.002);
  assert.ok(Number.isFinite(propagation({ ...geometry, frequencyHz: 0 }).attenuationDbPerMm));
  const above = propagation({ ...geometry, frequencyHz: 10e9 });
  near(above.groupVelocityOverC, 0.755, 1e-4);
  near(above.groupVelocityOverC * above.phaseVelocityOverC, 1);
  near(above.guideWavelength * 1000, 39.71, 0.02);
  near(transverseField(geometry, 0, 0.5), 0);
  near(transverseField(geometry, 0.5, 0), 1);
  near(transverseField({ ...geometry, m: 2 }, 0.5, 0.5), 0);
  near(transverseField({ ...geometry, n: 1, kind: 'TM' }, 0.5, 0.5), 0);
});

test('Smith chart sign and all matchable controls reach the centre at the design frequency', () => {
  const gamma = gammaOf([100, 0]);
  near(gamma[0], 1 / 3);
  near(quarterWaveImpedance(100), 70.710678, 1e-6);
  near(mismatchLossDb(abs(gamma)), 0.5115, 0.0001);
  near(rotateToward(gamma, Math.PI / 4)[1], -1 / 3);
  near(impedanceOf(gamma)[0], 100);
  near(lineInput([100, 0], Math.PI / 2)[0], 25);
  assert.equal(lSection({ resistance: 100, reactance: 0, topology: 'series-first' }).feasible, false);
  for (let resistance = 10; resistance <= 200; resistance += 5) {
    for (let reactance = -100; reactance <= 100; reactance += 5) {
      const load = { resistance, reactance };
      for (const topology of ['shunt-first', 'series-first']) {
        for (const branch of ['low-pass', 'high-pass']) {
          const design = lSection({ ...load, topology, branch });
          if (!design.feasible) continue;
          near(abs(lSectionGamma({ ...load, topology, ...design })), 0);
          const trajectory = matchTrajectory({ ...load, topology, ...design });
          near(abs(trajectory.second.at(-1)), 0);
        }
      }
      const solutions = singleStub(load);
      assert.equal(solutions.length, resistance === 50 && reactance === 0 ? 1 : 2);
      for (const solution of solutions) near(abs(stubGamma({ ...load, ...solution })), 0);
    }
  }
  assert.deepEqual(singleStub({ resistance: 50, reactance: 0 }), [{ distance: 0, stubLength: 0, susceptance: 0 }]);
  assert.deepEqual(fractionalBandwidth(() => [0, 0]), { low: 0.5, high: 1.5, width: 1, clipped: true });
});

test('microwave networks preserve power and phase conventions at both ports', () => {
  for (const [network, parameter, expectedDb] of [['quarter', 100, 0], ['butterworth', 3, -3.0103], ['chebyshev', 3, -0.5], ['pad', 6, -6], ['pad', 0, 0]]) {
    const at = evaluateNetwork({ network, parameter, ratio: 1 });
    near(magnitudeDb(at.s21), expectedDb, 1e-5);
    for (const ratio of [0.2, 0.75, 1, 1.8, 2]) {
      const s = evaluateNetwork({ network, parameter, ratio });
      near(abs(s.s12), abs(s.s21));
      near(abs(s.s11) ** 2 + abs(s.s21) ** 2, network === 'pad' ? 10 ** (-parameter / 10) : 1);
      near(abs(s.s22) ** 2 + abs(s.s12) ** 2, network === 'pad' ? 10 ** (-parameter / 10) : 1);
    }
  }
  const unshifted = evaluateNetwork({ network: 'quarter', parameter: 100, ratio: 0.5 });
  const shifted = shiftReference(unshifted, Math.PI / 4);
  near(shifted.s11[0], unshifted.s11[1]);
  near(shifted.s11[1], -unshifted.s11[0]);
  assert.deepEqual(shifted.s22, unshifted.s22);
  near(normalisedDelay({ network: 'pad', parameter: 6, ratio: 1, referenceShiftTheta: Math.PI / 2 }), 0.25);
});

test('aperture, calibration, numerical convergence and capstone calculations have independent witnesses', () => {
  near(rectangularField('uniform', 10, 0), 1);
  near(rectangularField('uniform', 10, 0.1), 0);
  near(circularTaperEfficiency('parabolic'), 0.75);
  near(rectangularTaperEfficiency('cosine'), 8 / Math.PI ** 2);
  near(rectangularTaperEfficiency('cosine') ** 2, 0.657, 0.0001);
  const atEdge = apertureCut({ shape: 'rectangular', taper: 'cosineSquared', sizeWavelengths: 2 });
  assert.equal(atEdge.firstNullDeg, 180);
  assert.equal(atEdge.sidelobeDb, null);
  const inputs = { deviceReturnLossDb: 20, directivityDb: -30, sourceMatchDb: -20 };
  assert.ok(calibrationSweep(inputs).rawSpanDb > 4);
  near(calibrationSweep(inputs).correctedSpanDb, 0);
  assert.ok(calibrationSweep({ ...inputs, loadReturnLossDb: 30 }).correctedSpanDb > 2);
  near(analyticReflection(4), -1 / 3);
  near(numericalPhaseVelocity(8, 1), 1);
  const simulate = (cellsPerWavelength, epsilonR) => reflectionExperiment({ cellsPerWavelength, courant: 0.8, epsilonR });
  assert.equal(simulate(8, 1).reflectedPeak.field, 0);
  const pulses = reflectionExperiment({ cellsPerWavelength: 20, courant: 1, epsilonR: 4 });
  near(pulses.incidentPeak.timePeriods, 5.75);
  near(pulses.reflectedPeak.timePeriods, 14.15);
  near(pulses.reflectedPeak.field / Math.abs(pulses.incidentPeak.field), -0.35210, 0.00001);
  assert.ok(Math.abs(simulate(40, 4).simulatedMagnitude - 1 / 3) < 0.01);
  assert.ok(Math.abs(simulate(8, 4).simulatedMagnitude - 1 / 3) > 0.1);
  near(farFieldDistance(3, 1.42e9), 85.26, 0.02);
  near(dB(reflectorGain(3, 1.42e9, 0.6)), 30.78, 0.02);
  near(systemTemperature({ antennaK: 40, lineLossDb: 1, lnaNoiseK: 60 }), 190.62, 0.01);
  near(mismatchEfficiency(15), 0.96838, 1e-5);
  near(ruzeEfficiency(0, 1.42e9), 1);
  near(freeSpaceLossDb(2000, 5.8e9), 113.74, 0.02);
  near(effectiveArea(100, 5.8e9), 0.0213, 0.0001);
  near(dB(friisPower({ transmitW: 0.1, gainTx: 100, gainRx: 10, distanceM: 2000, frequencyHz: 5.8e9 })) + 30, -63.74, 0.02);
  near(reactiveNearFieldLimit(2, 10e9), 10.1, 0.05);
  near(skinDepth(2.45e9, 5.8e7) * 1e6, 1.34, 0.01);
  near(patchDimensions({ frequencyHz: 2.45e9, epsilonR: 4.4, heightM: 1.6e-3 }).length, 0.0288, 0.0002);
});

test('field drawings agree with the closed forms for radiation, distance and small size', () => {
  // Averaged over a cycle, the same power crosses every sphere, however much sloshes back and forth near the wire.
  for (const radius of [0.05, 0.16, 0.5, 2]) {
    const steps = 360;
    near(Array.from({ length: steps }, (_, k) => outwardFlow(radius, 2 * Math.PI * k / steps)).reduce((sum, flow) => sum + flow) / steps, 1, 1e-9);
  }
  // A field line has no long straight piece, and it runs the other way round in the next group of loops.
  for (const [phase, reach] of [[0.4, 2.4], [1, 1.6], [2.9, 2]]) for (const level of [0.3, 0.55, 0.85]) {
    const loops = dipoleFieldLoops(phase, level, reach);
    const ways = loops.map(loop => {
      let area = 0;
      loop.forEach((point, i) => {
        const next = loop[(i + 1) % loop.length];
        assert.ok(point.every(Number.isFinite));
        assert.ok(Math.hypot(next[0] - point[0], next[1] - point[1]) < 0.3, `${phase} ${level} has a false edge`);
        area += point[0] * next[1] - next[0] * point[1];
      });
      return Math.sign(area);
    });
    assert.ok(ways.length > 1 && ways.every((way, k) => !k || way === -ways[k - 1]));
  }
  // Far away an evenly lit slot has the sinc pattern. At 2D²/λ its first null is still partly filled.
  const size = 8;
  for (const angle of [0, 3, 10, 20]) {
    const x = Math.PI * size * Math.sin(angle * Math.PI / 180);
    near(finiteDistanceField(size, 1e6, angle), x ? Math.abs(Math.sin(x) / x) : 1, 1e-3);
  }
  const nullAngle = Math.asin(1 / size) * 180 / Math.PI;
  assert.ok(finiteDistanceField(size, 0.25 * 2 * size ** 2, nullAngle) > 3 * finiteDistanceField(size, 2 * size ** 2, nullAngle));
  near(edgePhaseDeg(size, 2 * size ** 2), 22.5);
  near(shortDipoleResistance(0.1, true), 1.974, 1e-3);
  near(shortDipoleResistance(0.1), 4 * shortDipoleResistance(0.1, true));
  near(smallAntennaLimit(0.025 / 0.6909).q, 89.5, 0.1);
  near(100 * smallAntennaLimit(0.025 / 0.6909).bandwidth, 0.79, 0.005);
});

test('opening, horn, dish and patch models agree with independent sums', () => {
  // Adding the strips of a round opening gives the same pattern as its Bessel form.
  for (const [shape, taper] of [['circular', 'uniform'], ['circular', 'parabolic'], ['circular', 'parabolicSquared'], ['rectangular', 'cosine']]) {
    for (const angle of [2, 5, 11]) {
      const delay = Math.PI * 10 * Math.sin(angle * Math.PI / 180);
      let [field, most] = [0, 0];
      for (let i = 0; i < 20000; i++) {
        const s = Math.sin(Math.PI * ((i + 0.5) / 20000 - 0.5));
        const strip = stripWeight({ shape, taper }, s) * Math.sqrt(1 - s * s);
        field += strip * Math.cos(delay * s);
        most += strip;
      }
      near(Math.abs(field / most), aperturePatternAt({ shape, taper, sizeWavelengths: 10 }, angle), 1e-5);
    }
  }
  // With no lag a horn keeps the taper efficiency of its field. The useful width peaks at the lesson's design targets.
  near(hornShare(2, 1e9), 1, 1e-6);
  near(hornShare(2, 1e9, 'cosine'), 8 / Math.PI ** 2, 1e-4);
  const best = taper => Array.from({ length: 141 }, (_, i) => 1 + i * 0.05).reduce((a, w) => w * hornShare(w, 6, taper) > a * hornShare(a, 6, taper) ? w : a);
  near(best('uniform'), Math.sqrt(12), 0.15);
  near(best('cosine'), Math.sqrt(18), 0.15);
  near(pointingLossDb(0.73, 1.46), 3);
  const matched = Math.acos(Math.sqrt(0.2)) / Math.PI;
  near(patchImpedance({ edge: 250, inset: matched, q: 40, ratio: 1 })[0], 50);
  near(28.8 * matched, 10.15, 0.01);
  near(Math.abs(patchImpedance({ edge: 250, inset: 0, q: 40, ratio: 1 + 1 / 80 })[1]), 125, 1);
});

test('guide, resonator, echo, noise and simulation views balance', () => {
  // The bounce angle gives both speeds. A wall never carries a sideways electric field.
  const { a, b } = bands.wr90;
  const at = propagation({ a, b, m: 1, n: 0, frequencyHz: 7e9 });
  const angle = bounceAngleDeg(at.fc, 7e9) * Math.PI / 180;
  near(Math.cos(angle), at.groupVelocityOverC, 1e-12);
  near(1 / Math.cos(angle), at.phaseVelocityOverC, 1e-12);
  assert.equal(bounceAngleDeg(at.fc, 6e9), null);
  for (const mode of [{ kind: 'TE', m: 1, n: 1, a, b }, { kind: 'TM', m: 1, n: 1, a, b }]) {
    near(transverseVector(mode, 0.3, 0)[0], 0);
    near(transverseVector(mode, 0, 0.3)[1], 0);
  }
  near(C0 / 7e9 / at.groupVelocityOverC, at.guideWavelength, 1e-12);
  assert.equal(loadedQ(1000, 1000), 500);
  near(abs(resonatorTransmission({ unloaded: 1000, external: 1000, ratio: 1 })), 0.5);
  near(abs(resonatorTransmission({ unloaded: 1000, external: 1000, ratio: 1 + 1 / 1000 })) ** 2, 0.125, 1e-3);
  // Half height at half the quoted 1.95/B width, and a far echo folds back by the repeat distance.
  near(echoShape(0), 1);
  near(echoShape(1.95 / 2), 0.5, 0.01);
  const setup = { echoes: [{ at: 3, size: 0.06 }], spanHz: 2e9, points: 31, speed: C0 };
  near(echoResponse(setup, 0).range, 2.248, 1e-3);
  near(echoResponse(setup, 3 - echoResponse(setup, 0).range).size, 0.06, 1e-9);
  // The merge rule agrees with the number of peaks in the drawn curve, wherever nothing folds back.
  for (let span = 0.5; span <= 4; span += 0.5) for (let fault = 0.6; fault < 2.96; fault += 0.05) {
    const drawn = Array.from({ length: 401 }, (_, i) => echoResponse({ echoes: [{ at: 0.5, size: 0.1 }, { at: fault, size: 0.06 }], spanHz: span * 1e9, points: 201, speed: C0 }, 3 * i / 400).size);
    const peaks = drawn.filter((size, i) => size > 0.02 && size > drawn[i - 1] && size >= drawn[i + 1]).length;
    assert.equal(peaks, echoesMerge(fault - 0.5, 1.95 * C0 / (2 * span * 1e9)) ? 1 : 2, `${span} GHz, ${fault} m`);
  }
  const example = { antennaK: 30, lossDb: 0.5, cableK: 290, amplifierK: 50 };
  near(feedNoise(example).total, systemTemperature({ antennaK: 30, lineLossDb: 0.5, lnaNoiseK: 50 }), 1e-9);
  near(feedNoise({ ...example, lossDb: 3, amplifierFirst: true }).total, 30 + 50 + 290 * (10 ** 0.3 - 1) / 100, 1e-9);
  // The spectrum in the drawing is the transform of the signal beside it, and stopping early lowers and widens the peak.
  const transform = (ratio, end) => {
    let [re, im] = [0, 0];
    for (let k = 0; k < 8000; k++) {
      const t = end * (k + 0.5) / 8000;
      re += ringing.at(t) * Math.cos(2 * Math.PI * ringing.cycles * ratio * t);
      im += ringing.at(t) * Math.sin(2 * Math.PI * ringing.cycles * ratio * t);
    }
    return Math.hypot(re, im) * end / 8000;
  };
  for (const ratio of [0.6, 0.85, 1, 1.05, 1.4]) near(ringingSpectrumDb(ratio, 3), 20 * Math.log10(transform(ratio, 3) / transform(1, 40)), 0.01);
  assert.ok(ringingSpectrumDb(1, 3) < -4 && ringingSpectrumDb(0.95, 3) < ringingSpectrumDb(1, 3) && ringingSpectrumDb(0.9, 3) > ringingSpectrumDb(0.9));
  // The drawn frames are the same run that the probe records.
  const run = { cellsPerWavelength: 20, courant: 1, epsilonR: 4 };
  const { frames, probeCell } = fieldFrames(run);
  const record = reflectionExperiment(run);
  for (const frame of [57, 142]) near(frames[frame][probeCell], record.incident[2 * frame] + record.reflected[2 * frame], 1e-6);
});

test('the printed calibration swing does not depend on how finely the phase is sampled', () => {
  for (const deviceReturnLossDb of [10, 20, 30, 40]) for (const directivityDb of [-45, -40, -30, -20, -15]) for (const sourceMatchDb of [-40, -20, -10]) for (const loadReturnLossDb of [30, 40, 50, Infinity]) {
    const inputs = { deviceReturnLossDb, directivityDb, sourceMatchDb, loadReturnLossDb };
    const [shown, fine] = [calibrationSweep(inputs), calibrationSweep({ ...inputs, points: 7201 })];
    for (const key of ['rawSpanDb', 'correctedSpanDb']) {
      const [a, b] = [shown[key], fine[key]];
      assert.ok(Math.abs(a - b) < 0.02 || upTo(a, 20) === upTo(b, 20), `${JSON.stringify(inputs)} ${key}: ${a} and ${b}`);
    }
  }
  assert.equal(upTo(1.744, 20), '1.74 dB');
  assert.equal(upTo(42.73, 20), 'over 20 dB');
});
