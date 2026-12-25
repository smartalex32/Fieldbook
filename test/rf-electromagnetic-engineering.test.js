import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { indexCatalog } from '../src/catalog/manifest.js';
import course from '../src/courses/rf-electromagnetic-engineering/course.js';
import { patches, routes, sliceEdge, twoTones } from '../src/courses/rf-electromagnetic-engineering/figures/geometry.js';
import { arrowLabels, arrowLayout, boxClearance, matchFrame } from '../src/courses/rf-electromagnetic-engineering/labs/arrow-layout.js';
import {
  boundaryPower, cableDelay, cablePulse, cascade, coilFlux, coilVoltage, detour, fieldTip, fresnelRadius,
  impedance, inputReflection, lineMoment, linkBudget, normalisedField, openingField, planeWave, probePositions, pulseStage, rayShift, receivedShare, reflection,
  reflectionMetrics, refractedAngle, sectionInput, sectionReflection, standingExtrema, standingVoltage, thermalNoiseDbm, twoPaths, VACUUM_SPEED,
} from '../src/courses/rf-electromagnetic-engineering/labs/models.js';

function close(actual, expected, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= tolerance, 'Expected ' + actual + ' within ' + tolerance + ' of ' + expected);
}

test('first standing-wave extrema match the envelope for resistive and reactive loads', () => {
  const high = standingExtrema(reflection(100, 0));
  const low = standingExtrema(reflection(25, 0));
  close(high.maxAt, 0);
  close(low.maxAt, 0.25);
  close(standingExtrema(reflection(0, 0)).minAt, 0);
  assert.equal(standingExtrema(reflection(50, 0)).maxAt, null);
  for (const load of [reflection(100, 0), reflection(25, 0), reflection(60, -25)]) {
    const { maximum, minimum, maxAt, minAt } = standingExtrema(load);
    close(standingVoltage(load, maxAt), maximum);
    close(standingVoltage(load, minAt), minimum);
  }
});

test('RF curriculum indexes with complete assessments, documented destinations and referenced labs', () => {
  const [indexed] = indexCatalog([course]).courses;
  const units = indexed.curriculum.flatMap(group => group.units);
  assert.equal(indexed.curriculum.length, 3);
  assert.equal(units.length, 6);
  assert.equal(indexed.lessons.length, 23);
  assert.equal(indexed.assessments.size, 16 + units.length + 1);
  const assessmentMinutes = 45;
  assert.equal(indexed.overview.minutes, indexed.lessons.reduce((sum, lesson) => sum + lesson.minutes, assessmentMinutes));
  assert.deepEqual(new Set(indexed.lessons.map(lesson => lesson.lab).filter(Boolean)), new Set(Object.keys(indexed.labs)));

  const plan = readFileSync(new URL('../docs/rf-electromagnetic-engineering-course-plan.md', import.meta.url), 'utf8');
  const coverage = plan.slice(plan.indexOf('## Coverage map'), plan.indexOf('## Outline'));
  const destinations = new Set([...coverage.matchAll(/`([a-z-]+)`/g)].map(match => match[1]));
  assert.deepEqual(destinations, new Set(indexed.lessonsById.keys()));
  for (const lesson of indexed.lessons) {
    assert.ok(lesson.sources.length >= 1, lesson.id);
    if (!lesson.intro) {
      assert.ok(lesson.sources.length >= 2, lesson.id);
      assert.ok(lesson.examples.length && lesson.questions.length >= 2 && lesson.knowledgeCheck, lesson.id);
    }
    assert.ok(lesson.sources.every(source => new URL(source.url).protocol === 'https:'), lesson.id);
  }
});

test('RF lesson and reference equations render with KaTeX', () => {
  const [indexed] = indexCatalog([course]).courses;
  const passages = [
    ...indexed.lessons.flatMap(lesson => [
      ...lesson.concepts.map(concept => concept.text),
      ...(lesson.examples ?? []).map(example => example.text),
      ...lesson.questions.map(question => question.answer),
    ]),
    ...course.reference.equations.map(entry => entry.text),
    ...course.reference.sheet.map(entry => entry.text),
  ];
  let total = 0;
  for (const passage of passages) {
    const equations = [...passage.matchAll(/\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g)];
    const delimiters = passage.match(/\\[()[\]]/g) ?? [];
    assert.equal(delimiters.length, equations.length * 2);
    for (const [, inline, display] of equations) {
      assert.doesNotThrow(() => katex.renderToString(inline ?? display, { displayMode: display !== undefined }));
      total += 1;
    }
  }
  assert.ok(total >= 100);
});

test('a lossless non-magnetic dielectric changes wavelength and phase speed at fixed frequency', () => {
  const air = planeWave(300e6, 1);
  const dielectric = planeWave(300e6, 4);
  close(air.speed, VACUUM_SPEED);
  close(air.wavelength, 1, 0.001);
  close(dielectric.speed, air.speed / 2);
  close(dielectric.wavelength, air.wavelength / 2);
  close(normalisedField(air.wavelength / 4, air.wavelength, 0), 0);
  close(normalisedField(air.wavelength / 4, air.wavelength, 90), 1);
  close(normalisedField(air.wavelength, air.wavelength, 0), 1);
});

test('standing waves reproduce matches, shorts and equal-power reflections of opposite sign', () => {
  const match = reflection(50, 0);
  const short = reflection(0, 0);
  const high = reflection(100, 0);
  const low = reflection(25, 0);
  close(standingVoltage(match, 0.3), 1);
  assert.equal(reflectionMetrics(match).returnLossDb, Infinity);
  close(standingVoltage(short, 0), 0);
  close(standingVoltage(short, 0.25), 2);
  assert.equal(reflectionMetrics(short).vswr, Infinity);
  close(reflectionMetrics(high).powerFraction, 1 / 9);
  close(reflectionMetrics(low).powerFraction, 1 / 9);
  close(reflectionMetrics(high).vswr, 2);
  close(standingVoltage(high, 0), 4 / 3);
  close(standingVoltage(low, 0), 2 / 3);
  const reactive = reflectionMetrics(reflection(0, 65));
  close(reactive.powerFraction, 1);
  assert.equal(reactive.vswr, Infinity);
});

test('Smith chart transforms impedance and preserves radius on a lossless line', () => {
  const load = reflection(100, 0);
  const eighthWave = inputReflection(load, 0.125);
  const [resistance, reactance] = impedance(eighthWave);
  close(resistance, 40);
  close(reactance, -30);
  close(Math.hypot(...eighthWave), Math.hypot(...load));
  close(impedance(inputReflection(load, 0.25))[0], 25);
  close(impedance(inputReflection(load, 0.50))[0], 100);
  assert.equal(impedance(inputReflection(reflection(0, 0), 0.25))[0], Infinity);

  const [loadR, loadX] = impedance(reflection(25, 60));
  close(loadR, 25);
  close(loadX, 60);
});

test('civil link model reproduces the worked example and separates propagation from receiver noise', () => {
  const baseline = { frequencyHz: 2.4e9, distanceM: 1000, bandwidthHz: 1e6, extraLossDb: 3 };
  const result = linkBudget(baseline);
  close(result.pathLossDb, 100.052, 0.002);
  close(result.receiveDbm, -71.052, 0.002);
  close(result.noiseDbm, -108.975, 0.002);
  close(result.sensitivityDbm, -95.975, 0.002);
  const doubledDistance = linkBudget({ ...baseline, distanceM: 2000 });
  close(doubledDistance.pathLossDb - result.pathLossDb, 20 * Math.log10(2));
  close(doubledDistance.noiseDbm, result.noiseDbm);
  const halfBandwidth = linkBudget({ ...baseline, bandwidthHz: 500e3 });
  close(halfBandwidth.receiveDbm, result.receiveDbm);
  close(halfBandwidth.marginDb - result.marginDb, 10 * Math.log10(2));
  const capstoneScenario = linkBudget({ ...baseline, distanceM: 2000, extraLossDb: 3 + 12 + 10 * Math.log10(2) });
  assert.equal(Math.round(capstoneScenario.marginDb), 4);
});

test('coil voltage follows the falling and rising slope of the flux', () => {
  const setup = { peak: 2, riseMs: 1, fallMs: 2, turns: 10 };
  assert.deepEqual([0.5, 1.5, 3, 5].map(t => coilVoltage(t, setup) + 0), [-20, 0, 10, 0]);
  assert.deepEqual([0, 0.5, 1.5, 3, 5].map(t => coilFlux(t, setup)), [0, 1, 2, 1, 0]);
  for (const t of [0.4, 1.4, 2.7, 4.6]) {
    const slope = (coilFlux(t + 1e-4, setup) - coilFlux(t - 1e-4, setup)) / 2e-4;
    close(coilVoltage(t, setup), -10 * slope, 1e-6);
  }
});

test('an antenna takes the mean square of the field along it', () => {
  for (const [wave, best] of [['linear', 1], ['circular', 2]]) {
    for (const turn of [0, 35, 60, 90]) {
      const [x, y] = [Math.cos(turn * Math.PI / 180), Math.sin(turn * Math.PI / 180)];
      const along = Array.from({ length: 360 }, (_, phase) => { const [ex, ey] = fieldTip(wave, phase); return (ex * x + ey * y) ** 2; });
      close(receivedShare(wave, turn), 2 * along.reduce((sum, value) => sum + value, 0) / 360 / best, 1e-9);
    }
  }
});

test('boundary shares match normal incidence, the Brewster angle and total internal reflection', () => {
  close(boundaryPower(1, 2, 0).te, 1 / 9);
  close(boundaryPower(1, 2, 0).tm, 1 / 9);
  close(boundaryPower(1, 2, Math.atan(2) * 180 / Math.PI).tm, 0);
  close(refractedAngle(1, 2, 45), 20.705, 0.001);
  assert.deepEqual(boundaryPower(2, 1, 40), { inside: null, te: 1, tm: 1 });
  // The same pair of angles returns the same share from either side.
  const inward = boundaryPower(1, 2, 50);
  close(boundaryPower(2, 1, inward.inside).te, inward.te);
  close(boundaryPower(2, 1, inward.inside).tm, inward.tm);
});

test('the Fresnel radius is where the detour reaches half a wavelength', () => {
  const { wavelength } = planeWave(2.4e9, 1);
  close(fresnelRadius(wavelength, 500, 500), 5.588, 0.001);
  close(detour(fresnelRadius(wavelength, 200, 800), 200, 800) / wavelength, 0.5, 0.001);
  close(openingField(2, 0), 1);
  close(openingField(2, 30), 0);
});

test('a cable pulse reaches the load, and a mismatched load sends its share back', () => {
  const setup = { lengthM: 2, loadReflection: reflection(100, 0)[0] };
  close(cableDelay(2), 10);
  close(cablePulse(0, 2, setup).out, 1);
  close(cablePulse(2, 12, setup).out, 1);
  close(cablePulse(2, 12, setup).back, 1 / 3);
  close(cablePulse(0, 22, setup).back, 1 / 3);
  close(cablePulse(0, 22, { ...setup, loadReflection: 0 }).back, 0);
  // A short holds the voltage at the load at zero while the pulse arrives.
  for (const time of [10.5, 12, 13.4]) {
    const { out, back } = cablePulse(2, time, { lengthM: 2, loadReflection: -1 });
    close(out + back, 0);
  }
});

test('the moving voltage on a line touches the standing-wave outline and never leaves it', () => {
  for (const load of [reflection(100, 0), reflection(0, 60), reflection(50, 0), reflection(25, -40)]) {
    for (const distance of [0, 0.1, 0.25, 0.4]) {
      const totals = Array.from({ length: 720 }, (_, k) => lineMoment(load, distance, k / 2).total);
      close(Math.max(...totals), standingVoltage(load, distance), 1e-4);
    }
  }
});

test('a quarter-wave section matches at its design frequency and not at twice that frequency', () => {
  const [resistance, reactance] = sectionInput(100, Math.sqrt(5000), 0.25);
  close(resistance, 50);
  close(reactance, 0);
  close(sectionReflection(100, Math.sqrt(5000), 500, 500), 0);
  close(sectionReflection(100, 70.7, 1000, 500), 1 / 3);
  // The section formula agrees with rotating the reflection seen on the section's own impedance.
  const viaChart = impedance(inputReflection(reflection(80, 0, 60), 0.17), 60);
  sectionInput(80, 60, 0.17).forEach((value, k) => close(value, viaChart[k]));
});

test('two paths add as arrows', () => {
  const at = options => twoPaths({ wavelengthM: 0.125, amplitude: 0.7, ...options });
  close(at({ excessM: 0 }).amplitude, 1.7);
  close(at({ excessM: 0.0625 }).amplitude, 0.3);
  close(at({ excessM: 0.0625 }).power, 0.09);
  close(at({ excessM: 0, flipped: true }).amplitude, 0.3);
  close(at({ excessM: 0.125 }).amplitude, 1.7);
});

test('cascade noise depends on the order of cable and amplifier', () => {
  const [cable, amplifier, rest] = [{ gainDb: -3, noiseDb: 3 }, { gainDb: 20, noiseDb: 1 }, { gainDb: 0, noiseDb: 8 }];
  close(cascade([amplifier, cable, rest]).noiseDb, 1.38, 0.005);
  close(cascade([cable, amplifier, rest]).noiseDb, 4.18, 0.005);
  close(cascade([cable]).noiseDb, 3);
  close(cascade([cable, amplifier]).gainDb, 17);
  close(thermalNoiseDbm(1e6), -113.975, 0.001);
  close(thermalNoiseDbm(5e5) - thermalNoiseDbm(1e6), -10 * Math.log10(2));
});

const apart = ([x1, y1, x2, y2], other) => Math.max(...Array.from({ length: 21 }, (_, k) => boxClearance([x1 + (x2 - x1) * k / 20, y1 + (y2 - y1) * k / 20, 0, 0], other)));
const reach = ([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1);

test('arrows that add never hide one another', () => {
  const scale = 66;
  for (const amplitude of [0.3, 0.7, 1]) {
    for (let degrees = 0; degrees < 360; degrees += 3) {
      const second = [amplitude * Math.cos(degrees * Math.PI / 180), amplitude * Math.sin(degrees * Math.PI / 180)];
      const { first, second: echo, sum } = arrowLayout({ x: 0, y: 0, scale, first: [1, 0], second });
      close(reach(first), scale);
      close(reach(echo), scale * amplitude);
      close(reach(sum), scale * Math.hypot(1 + second[0], second[1]));
      for (const [a, b] of [[first, echo], [echo, first], [first, sum], [sum, first]]) {
        assert.ok(reach(a) < 9 || apart(a, b) >= 9, `an arrow is covered at ${amplitude} and ${degrees} degrees`);
      }
    }
  }
  const opposed = arrowLayout({ x: 0, y: 0, scale, first: [1, 0], second: [-1, 0] });
  assert.deepEqual([opposed.first[1], opposed.second[1], opposed.sum[1]], [-10, 0, 10]);
});

test('quarter-wave arrows and their labels stay readable at every setting', () => {
  for (const width of [256, 330, 440]) {
    const { scale, x, y } = matchFrame(width);
    const frame = [4, 150, width - 4, 161 + 1.2 * scale];
    for (let section = 50; section <= 110; section += 10) {
      for (let load = 50; load <= 200; load += 25) {
        for (let frequency = 250; frequency <= 1500; frequency += 50) {
          const total = reflection(...sectionInput(load, section, 0.25 * frequency / 500));
          const front = reflection(section, 0);
          const inside = [total[0] - front[0], total[1] - front[1]];
          const arrows = arrowLayout({ x, y, scale, first: front, second: inside });
          for (const [x1, y1, x2, y2] of [arrows.first, arrows.second, arrows.sum]) {
            assert.ok(Math.min(x1, x2) > 4 && Math.max(x1, x2) < width - 4 && Math.min(y1, y2) > 146 && Math.max(y1, y2) < 173 + 1.2 * scale);
          }
          const names = [Math.hypot(...front) >= 0.005 && ['first', '1'], Math.hypot(...inside) >= 0.005 && ['second', '2'], ['sum', 'sum']].filter(Boolean);
          const labels = arrowLabels(arrows, names, frame);
          labels.forEach(({ text, x: cx, y: cy }, k) => {
            const box = [cx, cy, text.length * 3.8, 7];
            const gaps = names.map(([name]) => boxClearance(box, arrows[name]));
            assert.ok(gaps.every((gap, i) => i === k || gap >= gaps[k]), `label ${text} sits beside another arrow at ${section}, ${load}, ${frequency}, ${width}`);
            for (const [name] of names) assert.ok(boxClearance(box, arrows[name]) >= 5, `label ${text} touches an arrow at ${section}, ${load}, ${frequency}, ${width}`);
            for (const other of labels.slice(0, k)) assert.ok(Math.abs(cy - other.y) >= 16 || Math.abs(cx - other.x) >= (text.length + other.text.length) * 3.8 + 2);
          });
        }
      }
    }
  }
});

test('a quarter-wave section matches again at three quarters of a wavelength', () => {
  close(sectionReflection(100, Math.sqrt(5000), 1500, 500), 0);
  assert.ok(sectionReflection(100, 70.7, 1000, 500) ** 2 > 0.11);
});

test('the two wave probes never record the same trace', () => {
  const gap = probePositions[1] - probePositions[0];
  close(gap, 0.2);
  close(1e9 * gap / planeWave(300e6, 1).speed, 0.667, 0.001);
  for (let mhz = 150; mhz <= 600; mhz += 25) {
    for (let permittivity = 1; permittivity <= 4; permittivity += 0.25) {
      const turns = gap / planeWave(mhz * 1e6, permittivity).wavelength;
      assert.ok(turns > 0.09 && turns < 0.81, `${turns} turns at ${mhz} MHz and permittivity ${permittivity}`);
    }
  }
});

test('the arriving and returning rays stay apart near the normal', () => {
  for (let angle = 0; angle <= 85; angle += 1) {
    assert.ok(2 * (116 * Math.sin(angle * Math.PI / 180) + rayShift(116, angle)) >= 27.9);
  }
  assert.equal(rayShift(116, 7), 0);
});

test('the pulse status follows the whole pulse, not only its peak', () => {
  assert.deepEqual([1, 5, 13, 14].map(t => pulseStage(t, 10, true)), ['is leaving the source', 'travels to the load', 'is entering the load', 'was absorbed by the load']);
  assert.deepEqual([13, 23, 24].map(t => pulseStage(t, 10, false)), ['comes back', 'is reaching the source', 'has returned']);
  assert.ok(cablePulse(2, 13, { lengthM: 2, loadReflection: 0 }).out > 0);
  close(cablePulse(2, 14, { lengthM: 2, loadReflection: 0 }).out, 0);
});

test('drawings keep the geometry their captions describe', () => {
  for (const [name, [a, b, c]] of Object.entries(routes)) {
    const slope = ([x1, y1], [x2, y2]) => Math.atan2(Math.abs(y2 - y1), x2 - x1) * 180 / Math.PI;
    close(slope(a, b), slope(b, c), 0.5);
    assert.ok(b[0] > a[0] && c[0] > b[0], name);
  }
  close(patches.far - patches.source[0], 2 * (patches.near - patches.source[0]));
  close(sliceEdge(patches.near), patches.side / 2);
  close(sliceEdge(patches.far), patches.side);
  for (const edge of [-100, -90, 90, 100]) {
    close(twoTones(30)(edge), -60, 0.05);
    close(twoTones(30)(edge) - twoTones(3)(edge), 10, 0.05);
  }
  // The wide filter shows one hump and the narrow one shows two.
  assert.ok(twoTones(30)(0) > twoTones(30)(10) && twoTones(3)(0) < twoTones(3)(10) - 20);
});
