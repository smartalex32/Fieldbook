import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  deckContactAngle, floodedPontoon, heeledPontoon, instrumentDefaults, integrateStations, layeredInstrument,
  layeredPressure, loadingDefaults, panelDefaults, polygonProperties, pontoonLoading, pressurePanel, stationsDefaults, wallSidedArm,
} from '../src/courses/hydrostatics-buoyancy-floating-structures/labs/models.js';

function close(actual, expected, tolerance = 1e-9) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance, `${actual} ≠ ${expected}`);
}

test('pressure resultant balances moments of a triangular and a trapezoidal diagram', () => {
  const panel = pressurePanel(panelDefaults);
  close(panel.force, 19620);
  close(panel.pressureDepth, 4 / 3);
  close(panel.moment, 26160);
  const deep = pressurePanel({ ...panelDefaults, topDepth: 3 });
  close(deep.force, 78480);
  close(deep.pressureDepth, 4 + 1 / 12);
  const zero = pressurePanel({ ...panelDefaults, height: 0 });
  assert.equal(zero.force, 0);
  assert.equal(zero.moment, 0);
  assert.equal(zero.pressureDepth, null);
  assert.equal(zero.centroidDepth, null);
});

test('upright pontoon matches all preflight witnesses and separates shifts from additions', () => {
  const baseline = pontoonLoading(loadingDefaults);
  for (const [key, value] of Object.entries({
    mass: 9000, weight: 88290, targetVolume: 9, draft: 0.5, kb: 0.25, transverseMoment: 13.5,
    longitudinalMoment: 54, bm: 1.5, gm: 0.9, longitudinalGM: 5.4, freeboard: 0.7,
  })) close(baseline[key], value);
  close(baseline.gravityPoint.z, 0.85);
  const shifted = pontoonLoading({ ...loadingDefaults, transverse: 1.5, longitudinal: 2.7 });
  close(shifted.mass, 9000);
  close(shifted.gravityPoint.x, 0.1);
  close(shifted.list, 6.3401917459);
  close(shifted.bowDraft, 0.6);
  close(shifted.sternDraft, 0.4);
  const added = pontoonLoading({ ...loadingDefaults, ballastMass: 900 });
  close(added.draft, 0.55);
  close(added.gravityPoint.z, 7785 / 9900);
});

test('list stops at either deck edge even below 10 degrees, independently of trim', () => {
  for (const transverse of [-1.5, 1.5]) {
    const load = { ...loadingDefaults, hullDepth: 0.75, transverse };
    const before = pontoonLoading({ ...load, payloadHeight: 6 });
    assert.ok(Math.abs(before.list) > 9 && Math.abs(before.list) < 10);
    for (const payloadHeight of [6.05, 6.35]) {
      const result = pontoonLoading({ ...load, payloadHeight });
      assert.equal(result.list, null);
      close(result.trimAngle, 0);
    }
  }
});

test('local trim stops when an end reaches the deck or emerges', () => {
  for (const longitudinal of [-3, 3]) {
    const tooDeep = pontoonLoading({ ...loadingDefaults, hullDepth: 0.75, ballastMass: 4000, longitudinal });
    assert.equal(tooDeep.status, 'floating');
    assert.equal(tooDeep.trimAngle, null);
    assert.equal(tooDeep.bowDraft, null);
    assert.equal(tooDeep.sternDraft, null);

    const shallowDraft = { ...loadingDefaults, hullDepth: 1.5, beam: 5, payloadHeight: 114, longitudinal };
    const emerging = pontoonLoading(shallowDraft);
    assert.equal(emerging.trimAngle, null);
    assert.equal(emerging.bowDraft, null);
    assert.equal(emerging.sternDraft, null);
  }
  // In the baseline example a 2.7 m shift gives 0.6 m bow draft exactly.
  const deckContact = pontoonLoading({ ...loadingDefaults, hullDepth: 0.6, longitudinal: 2.7 });
  assert.equal(deckContact.trimAngle, null);
  assert.equal(deckContact.bowDraft, null);
  assert.equal(deckContact.sternDraft, null);
});

test('free surface uses actual displacement mass, with quarter correction after subdivision', () => {
  const input = { ...loadingDefaults, ballastMass: 1000 };
  const fixed = pontoonLoading(input);
  const slack = pontoonLoading({ ...input, tank: 'slack' });
  const split = pontoonLoading({ ...input, tank: 'split' });
  close(slack.gravityPoint.z, fixed.gravityPoint.z);
  close(slack.freeSurfaceCorrection, 2 / 15);
  close(split.freeSurfaceCorrection, 1 / 30);
  close(slack.effectiveGM, fixed.gm - 2 / 15);
  close(split.effectiveLongitudinalGM, slack.effectiveLongitudinalGM);
  assert.equal(pontoonLoading({ ...loadingDefaults, tank: 'slack' }).freeSurfaceCorrection, 0);
});

test('polygon moments preserve centroid under reversed winding and handle zero area', () => {
  const triangle = [[0, 0], [3, 0], [0, 6]];
  assert.deepEqual(polygonProperties(triangle), { area: 9, centroid: [1, 2] });
  assert.deepEqual(polygonProperties(triangle.toReversed()), { area: 9, centroid: [1, 2] });
  assert.deepEqual(polygonProperties([[0, 0], [1, 0]]), { area: 0, centroid: null });
});

test('finite-angle section agrees with closed-form wall-sided arms and 90° side strip', () => {
  for (const angle of [-15, -5, 0, 5, 15]) {
    const point = heeledPontoon(loadingDefaults, angle);
    const phase = angle * Math.PI / 180;
    close(point.area, 1.5);
    const reference = wallSidedArm(pontoonLoading(loadingDefaults), angle);
    close(reference, Math.sin(phase) * (0.9 + 0.75 * Math.tan(phase) ** 2));
    close(point.rightingArm, reference);
  }
  close(heeledPontoon(loadingDefaults, 0.001).rightingArm / (Math.PI / 180000), 0.9, 1e-8);
  close(heeledPontoon(loadingDefaults, 90).rightingArm, -0.25);
  close(heeledPontoon(loadingDefaults, -90).rightingArm, 0.25);
  const shifted = { ...loadingDefaults, transverse: 1.5 };
  const moved = heeledPontoon(shifted, 15);
  close(wallSidedArm(pontoonLoading(shifted), 15), moved.rightingArm);
  close(moved.initialArm, 0.9 * Math.sin(Math.PI / 12) - 0.1 * Math.cos(Math.PI / 12));
  close(heeledPontoon(shifted, 0).rightingArm, -0.1);
  close(heeledPontoon(shifted, 30).rightingArm - heeledPontoon(loadingDefaults, 30).rightingArm, -0.05 * Math.sqrt(3));
});

test('same GM has different finite-angle behaviour and independently predicted wetting', () => {
  const shallow = { ...loadingDefaults, hullDepth: 0.75 };
  close(pontoonLoading(shallow).gm, pontoonLoading(loadingDefaults).gm);
  for (const input of [shallow, loadingDefaults]) {
    const onset = deckContactAngle(0.5, input.hullDepth);
    close(heeledPontoon(input, onset).lowDeckClearance, 0);
    assert.ok(heeledPontoon(input, onset - 0.1).lowDeckClearance > 0);
    assert.ok(heeledPontoon(input, onset + 0.1).lowDeckClearance < 0);
    for (let angle = -90; angle <= 90; angle += 2.5) {
      const point = heeledPontoon(input, angle);
      close(point.volumeResidual, 0);
      close(point.rightingArm, -heeledPontoon(input, -angle).rightingArm);
    }
  }
  assert.ok(heeledPontoon(loadingDefaults, 25).rightingArm > heeledPontoon(shallow, 25).rightingArm);
});

test('loss of reserve and negative initial stiffness have finite status outputs', () => {
  const immersed = { ...loadingDefaults, hullDepth: 0.75, ballastMass: 4500 };
  assert.equal(pontoonLoading(immersed).status, 'immersed');
  assert.equal(pontoonLoading({ ...immersed, ballastMass: 4550 }).status, 'overloaded');
  assert.equal(heeledPontoon(immersed, 45), null);
  const almostImmersed = { ...immersed, ballastMass: 4499 };
  const point = heeledPontoon(almostImmersed, 90);
  close(point.volumeResidual, 0);
  assert.ok(Number.isFinite(point.rightingArm));
  const topHeavy = { ...loadingDefaults, payloadHeight: 16 };
  assert.ok(pontoonLoading(topHeavy).gm < 0);
  assert.equal(pontoonLoading(topHeavy).list, null);
});

test('section quadrature recovers known volume and second-order trapezoid refinement', () => {
  const coarse = integrateStations(stationsDefaults);
  const fine = integrateStations({ ...stationsDefaults, intervals: 4 });
  close(coarse.analytical, 8);
  close(coarse.trapezoid, 7.5);
  close(fine.trapezoid, 7.875);
  close((coarse.analytical - coarse.trapezoid) / (fine.analytical - fine.trapezoid), 4);
  for (const intervals of [2, 4, 8, 16, 24]) {
    close(integrateStations({ ...stationsDefaults, intervals }).simpson, 8);
    close(integrateStations({ ...stationsDefaults, taper: 0, intervals }).trapezoid, 9);
    close(integrateStations({ ...stationsDefaults, draft: 0, intervals }).simpson, 0);
  }
  assert.throws(() => integrateStations({ ...stationsDefaults, intervals: 3 }), RangeError);
});

test('layered instrument matches neutral, homogeneous and boundary force witnesses', () => {
  const baseline = layeredInstrument(instrumentDefaults);
  close(baseline.netUp, 0);
  close(baseline.displacedMass, 101.25);
  close(baseline.buoyancyOffset, 0.25 * 1.25 / 101.25);
  for (const [offset, force] of [[-1, -12.2625], [-0.5, -12.2625], [0.5, 12.2625], [1, 12.2625]]) {
    const point = layeredInstrument({ ...instrumentDefaults, offset });
    close(point.netUp, force);
    close(point.buoyancyOffset, 0);
    close((point.bottomPressure - point.topPressure) * 0.1, point.buoyancy);
  }
  close(layeredPressure(3, 1025), 29430);
  close(layeredPressure(4, 1025) - layeredPressure(3, 1025), 10055.25);
  const uniform = layeredInstrument({ ...instrumentDefaults, lowerDensity: 1000 });
  close(uniform.buoyancyOffset, 0);
  close(uniform.netUp, -12.2625);
});

test('a fully submerged pressure panel rejects negative or nonfinite lengths', () => {
  for (const invalid of [{ topDepth: -1 }, { height: -1 }, { height: NaN }, { topDepth: Infinity }]) {
    assert.throws(() => pressurePanel({ ...panelDefaults, ...invalid }), RangeError);
  }
});

test('inclined face uses vertical depth for pressure and full face area for force', () => {
  const angled = pressurePanel({ ...panelDefaults, inclination: 30 });
  close(angled.force, 9810);
  close(angled.pressureDepth, 2 / 3);
  close(angled.pressureAlongFace, 4 / 3);
  close(angled.moment, 13080);
  const flat = pressurePanel({ ...panelDefaults, inclination: 0, topDepth: 2 });
  close(flat.pressureAlongFace, 1);
  close(flat.pressureDepth, 2);
  assert.equal(pressurePanel({ ...panelDefaults, inclination: 0 }).pressureDepth, null);
});

test('independent Batch 17 witness distinguishes bilge emergence from deck contact', () => {
  const input = { ...loadingDefaults, hullDepth: 1.5 };
  close(deckContactAngle(1, 1.5), 18.4349488229);
  close(deckContactAngle(0.5, 1.5), 36.8698976458);
  close(heeledPontoon(input, 20).rightingArm, 0.33867814003);
  close(heeledPontoon(input, deckContactAngle(0.5, 1.5)).lowDeckClearance, 0);
  assert.ok(heeledPontoon(input, 33.69).lowDeckClearance > 0.07);
  const atZero = pontoonLoading({ ...input, payloadHeight: 15.05 });
  close(atZero.gm, 0);
});

test('midship flooding loses buoyant area and stops at the deck limit', () => {
  const input = { density: 1000, hullDepth: 1.2, floodedLength: 1.5, permeability: 0.95 };
  const flooded = floodedPontoon(input);
  close(flooded.intactDraft, 0.5);
  close(flooded.effectiveArea, 13.725);
  close(flooded.lostAtIntactDraft, 2.1375);
  close(flooded.draft, 9 / 13.725);
  close(floodedPontoon({ ...input, floodedLength: 0 }).draft, 0.5);
  close(floodedPontoon({ ...input, permeability: 0 }).draft, 0.5);
  for (const floodedLength of [3.75, 6]) {
    const result = floodedPontoon({ ...input, floodedLength, permeability: 1 });
    assert.equal(result.status, 'deck-limit');
    assert.equal('draft' in result, false);
  }
});

test('panel and loading prompts change the quantities shown in the drawings', () => {
  const deep = pressurePanel({ ...panelDefaults, topDepth: 1 });
  close(deep.topPressure, 9810);
  close(deep.bottomPressure, 29430);
  close(pressurePanel({ ...panelDefaults, height: 1 }).force, 4905);
  const heavier = pontoonLoading({ ...loadingDefaults, ballastMass: 900 });
  close(heavier.reserve, 11.7);
  close(heavier.draft, 0.55);
  for (const [tank, correction] of [['fixed', 0], ['slack', 2 / 15], ['split', 1 / 30]]) {
    const r = pontoonLoading({ ...loadingDefaults, tank, ballastMass: 1000 });
    close(r.gravityPoint.z, 0.78);
    close(r.effectiveGM, 5 / 18 + 1.35 - 0.78 - correction);
  }
});

test('the sealed comparisons use unrounded force lines and conserve wet area', () => {
  for (const [angle, hullDepth, arm, clearance] of [
    [10, 1.2, 0.16033, 0.42889], [10, 0.75, 0.15972, -0.01447],
    [25, 1.2, 0.40059, 0.01562], [30, 1.2, 0.42493, -0.10538],
    [40, 1.2, 0.38383, -0.34386], [40, 0.75, 0.04699, -0.99831],
  ]) {
    const result = heeledPontoon({ ...loadingDefaults, hullDepth }, angle);
    close(result.area, 1.5);
    close(result.rightingArm, arm, 0.000005);
    close(result.lowDeckClearance, clearance, 0.000006);
    const shifted = heeledPontoon({ ...loadingDefaults, hullDepth, transverse: 1.5 }, angle);
    close(shifted.rightingArm, result.rightingArm - 0.1 * Math.cos(angle * Math.PI / 180));
  }
  const offset = { ...loadingDefaults, transverse: 1.5 };
  assert.ok(heeledPontoon(offset, 6.27).rightingArm < 0);
  assert.ok(heeledPontoon(offset, 6.28).rightingArm > 0);
  const moved = heeledPontoon(offset, 30);
  close(moved.rightingArm, 0.33832, 0.000005);
  close(moved.rightingMoment / 1000, 29.87, 0.005);
});

test('station refinement reaches the lesson tolerance at sixteen intervals', () => {
  for (let intervals = 2; intervals <= 24; intervals += 2) {
    const result = integrateStations({ ...stationsDefaults, intervals });
    close(8 - result.trapezoid, 2 / intervals ** 2);
    close(result.simpson, 8);
    assert.equal(8 - result.trapezoid < 0.01, intervals >= 16);
  }
});

test('trim and list limits identify which side reaches the deck and why', () => {
  const trim = pontoonLoading({ ...loadingDefaults, longitudinal: 2.7, hullDepth: .75, ballastMass: 4000 });
  assert.equal(trim.trimLimits.deck, true);
  assert.equal(trim.trimLimits.emerges, false);
  assert.equal(trim.trimLimits.steep, false);
  assert.equal(trim.listLimits.deck, false);
  close(trim.freeboard, 1 / 36);
  close(trim.trimLimits.shift, .096, .001);
  const list = pontoonLoading({ ...loadingDefaults, transverse: 1.5, payloadHeight: 10 });
  assert.equal(list.listLimits.steep, true);
  assert.equal(list.trimAngle, 0);
  assert.equal(pontoonLoading({ ...loadingDefaults, payloadHeight: 15.05 }).listLimits.stiffness, 'zero');
  assert.equal(pontoonLoading({ ...loadingDefaults, payloadHeight: 16.05 }).listLimits.stiffness, 'negative');
});

test('both flooding accounts give the same draft with a fixed or varying flooded volume', () => {
  const draft = (9 + 1.5) / 18;
  close(18 * draft - 1.5, 9);
  for (const density of [1000, 1025]) {
    const result = floodedPontoon({ density, hullDepth: 1.2, floodedLength: 1.5, permeability: .95 });
    const added = result.draft * 1.5 * 3 * .95 * density;
    close((9000 + added) / (18 * density), result.draft);
    if (density === 1000) close(added, 2803, .5);
  }
});

test('the two sealed curves support the marked peaks, positive ranges and work estimates', () => {
  for (const [hullDepth, peak, arm, zero, area] of [[1.2, 30.6, .425, 72.1, .198], [.75, 18, .204, 44.3, .096]]) {
    const settings = { ...loadingDefaults, hullDepth };
    const at = angle => heeledPontoon(settings, angle).rightingArm;
    close(at(peak), arm, .0005);
    assert.ok(at(peak - .2) < at(peak) && at(peak + .2) < at(peak));
    assert.ok(at(zero - .05) > 0 && at(zero + .05) < 0);
    let sum = 0;
    for (let i = 0; i < 400; i++) sum += at((i + .5) / 10);
    close(sum * Math.PI / 1800, area, .0005);
  }
  const shifted = angle => heeledPontoon({ ...loadingDefaults, transverse: 1.5 }, angle);
  assert.ok(shifted(6.27).rightingArm < 0 && shifted(6.28).rightingArm > 0);
  close(shifted(5).initialArm, -.021, .0005);
});
