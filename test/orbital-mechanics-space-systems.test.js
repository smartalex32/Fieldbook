import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import katex from 'katex';
import React from 'react';
import Markdown from 'react-markdown';
import { renderToStaticMarkup } from 'react-dom/server';
import remarkMath from 'remark-math';
import { createCatalog } from '../src/catalog.js';
import { compareForces, compareSteps } from '../src/courses/orbital-mechanics-space-systems/labs/propagation-model.js';
import { driftSpread, speedOffsets, upCorrection, weightedMean } from '../src/courses/orbital-mechanics-space-systems/labs/evidence-model.js';
import { reserve, transfer } from '../src/courses/orbital-mechanics-space-systems/labs/mission-model.js';
import { ascendingCrossing, ellipseReading, circularDrop, energyTerms, orbitElements, orbitReading, orbitSize, sweptArc } from '../src/courses/orbital-mechanics-space-systems/labs/orbit-geometry.js';
import { diagrams } from '../src/courses/orbital-mechanics-space-systems/content/diagrams.js';
import course from '../src/courses/orbital-mechanics-space-systems/course.js';
import {
  acceleration, conicState, cross, dot, dragAcceleration, EARTH_RADIUS, EARTH_SPIN, earthFixedPosition,
  eccentricAnomaly, integrate, J2, j2Acceleration, keplerState, maximumDrawnAnomaly, MU, nodalRate,
  norm, orbitPath, peakElevation, period, projectOrbit, RAD, SOLAR_PRESSURE, specificEnergy, sphericalAngles,
  splitGroundTrack, stationElevation, subtract, trackSample, visibilityWindows, wrapSigned,
} from '../src/courses/orbital-mechanics-space-systems/labs/orbit-model.js';

function near(actual, expected, tolerance) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' differs from ' + expected + ' by more than ' + tolerance);
}

function nearVector(actual, expected, tolerance) {
  near(norm(subtract(actual, expected)), 0, tolerance);
}

const catalog = createCatalog([course]);
const indexed = catalog.coursesById.get(course.id);

test('standalone orbit course resolves overview, lessons, references and scored evidence', () => {
  const route = '#course/' + course.id;
  assert.equal(catalog.resolveRoute(route).lesson.id, 'gravity-and-state');
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute(route + '/' + page).page, page);
  }
  assert.equal(indexed.lessons.length, 28);
  assert.equal(indexed.assessments.size, 28);
  const units = indexed.curriculum.flatMap(group => group.units);
  assert.equal(units.length, 7);
  for (const unit of units) {
    assert.ok(unit.assessment.questions.length >= 3);
    const visited = new Set(unit.assessment.questions.map(question => question.lessonId));
    assert.deepEqual(visited, new Set(unit.lessons.filter(lesson => !lesson.intro).map(lesson => lesson.id)));
  }
  for (const lesson of indexed.lessons) {
    assert.equal(catalog.resolveRoute(route + '/' + lesson.id).lesson.id, lesson.id);
    if (!lesson.intro) assert.ok(lesson.examples.length > 0 && lesson.questions.length > 0 && lesson.knowledgeCheck.questions.length > 0);
    assert.ok(lesson.sources.length > 0 && lesson.sources.every(source => source.url.startsWith('https://')));
    if (lesson.lab) assert.ok(lesson.labPrompt && lesson.labModelNote);
  }
  for (const assessment of [...units.map(unit => unit.assessment), course.capstone]) {
    assert.equal(catalog.resolveRoute(route + '/assessment/' + assessment.id).assessment.id, assessment.id);
  }
  assert.deepEqual(new Set(indexed.lessons.flatMap(lesson => lesson.lab ? [lesson.lab] : [])), new Set(Object.keys(course.labs)));
  assert.equal(indexed.overview.minutes, indexed.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0) + 7 * 8 + 48);
});

test('source map and outline agree with lesson IDs, dependencies and media', async () => {
  const plan = await readFile(new URL('../docs/orbital-mechanics-space-systems-course-plan.md', import.meta.url), 'utf8');
  const [coverage, outline] = plan.split('## Coverage map')[1].split('## Outline');
  for (const [, id] of coverage.matchAll(/\x60([a-z0-9-]+)\x60/g)) assert.ok(indexed.lessonsById.has(id), id);
  const rows = [...outline.matchAll(/^\| [^|]+ \| \x60([a-z0-9-]+)\x60 \| [^|]+ \| ([^|]+) \| ([^|]+) \|$/gm)];
  assert.deepEqual(rows.map(row => row[1]), indexed.lessons.map(lesson => lesson.id));
  for (const [, id, prerequisites, media] of rows) {
    const expected = prerequisites.trim() === 'Entry' ? [] : [...prerequisites.matchAll(/\x60([a-z0-9-]+)\x60/g)].map(match => match[1]);
    const lesson = indexed.lessonsById.get(id);
    assert.deepEqual(lesson.prerequisites ?? [], expected, id);
    assert.equal(Boolean(lesson.lab), media.startsWith('Lab') || ['ellipse-clock', 'transfer-cost', 'eclipse-reserve', 'range-fit', 'drift-spread'].includes(lesson.lab), id);
    // The later visual plan adds in-flow drawings to the original outline.
    assert.equal(lesson.illustration, media.trim() === 'Figure' || Object.hasOwn(diagrams, lesson.mainFigure ?? id), id);
  }
});

test('lesson equations survive Markdown parsing and the reference equations typeset', () => {
  for (const lesson of indexed.lessons) {
    const passages = [
      ...lesson.concepts.flatMap(concept => [concept.text, concept.details, concept.derivation]),
      ...(lesson.examples ?? []).map(example => example.text),
      ...lesson.questions.map(question => question.answer),
    ].filter(Boolean);
    for (const text of passages) {
      assert.ok(!text.includes('\\n\\n'), lesson.id + ' has a literal paragraph escape');
      const expected = [...text.matchAll(/(\$\$?)([^$]+)\1/g)].length;
      let parsed = 0;
      renderToStaticMarkup(React.createElement(Markdown, {
        remarkPlugins: [remarkMath],
        components: {
          code({ className, children }) {
            if (className?.includes('language-math')) {
              assert.doesNotThrow(() => katex.renderToString(children.trim(), { throwOnError: true }), lesson.id);
              parsed++;
            }
            return null;
          },
        },
        children: text,
      }));
      assert.equal(parsed, expected, lesson.id);
    }
  }
  for (const item of [...course.reference.sheet, ...course.reference.equations]) {
    for (const [, expression, inline] of item.text.matchAll(/\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g)) {
      katex.renderToString(expression ?? inline, { throwOnError: true });
    }
  }
});

test('conics have correct apsides, specific energies and finite plotted branches', () => {
  const periapsis = 7e6;
  for (const e of [0, 0.125, 0.99, 1, 1.01, 1.6]) {
    const el = { periapsis, eccentricity: e };
    const state = conicState(el);
    near(norm(state.position), periapsis, 1e-8);
    near(specificEnergy(state), MU * (e - 1) / (2 * periapsis), 1e-7);
    near(dot(state.position, state.velocity), 0, 1e-8);
    assert.ok(orbitPath(el).flat().every(Number.isFinite));
    if (e >= 1) {
      near(norm(conicState(el, maximumDrawnAnomaly(e)).position), 4 * periapsis, 1e-6);
    }
  }
  const apogee = conicState({ periapsis, eccentricity: 0.125 }, Math.PI);
  near(norm(apogee.position), 9e6, 1e-8);
  near(norm(apogee.velocity), 6225.176316, 1e-6);
});

test('the spatial view uses directed Cartesian rotation and handles circular angle equivalence', () => {
  const polar = conicState({ periapsis: 7e6, eccentricity: 0.1, inclination: Math.PI / 2, raan: Math.PI / 2 });
  nearVector(polar.position, [0, 7e6, 0], 1e-8);
  nearVector(polar.velocity, [0, 0, Math.sqrt(MU * 1.1 / 7e6)], 1e-8);
  const circular = { periapsis: 7e6, eccentricity: 0, inclination: 55 * RAD };
  const split = conicState({ ...circular, argument: 35 * RAD }, 70 * RAD);
  const combined = conicState(circular, 105 * RAD);
  nearVector(split.position, combined.position, 1e-8);
  nearVector(split.velocity, combined.velocity, 1e-8);
  nearVector(projectOrbit([0, 0, 5], 0, 0), [0, 5], 1e-12);
  nearVector(projectOrbit([0, 0, 5], 0, Math.PI / 2), [0, 0], 1e-12);
});

test('elliptic phase agrees with Kepler residual and circular quarter-period fixture', () => {
  for (const mean of [-13, -0.001, 0, 1.8, 7]) {
    const E = eccentricAnomaly(mean, 0.999);
    near(E - 0.999 * Math.sin(E), wrapSigned(mean), 1e-13);
  }
  const el = { periapsis: 7e6, eccentricity: 0 };
  near(period(7e6), 5828.51668, 0.00001);
  const state = keplerState(el, period(7e6) / 4);
  nearVector(state.position, [0, 7e6, 0], 1e-8);
  nearVector(state.velocity, [-Math.sqrt(MU / 7e6), 0, 0], 1e-8);
});

test('Earth spin shifts one-orbit longitude west and leaves ideal GEO fixed', () => {
  const radius = 7e6;
  const start = [radius, 0, 0];
  near(sphericalAngles(earthFixedPosition(start, period(radius))).longitude / RAD, -24.3525, 0.001);
  const geoRadius = Math.cbrt(MU / EARTH_SPIN ** 2);
  const geo = { periapsis: geoRadius, eccentricity: 0 };
  near(geoRadius - EARTH_RADIUS, 35786035, 2);
  const site = { longitude: 0, latitude: 0 };
  near(trackSample(geo, site, 23000).longitude, 0, 1e-12);
  near(trackSample(geo, site, 23000).elevation, Math.PI / 2, 1e-12);
});

test('station access matches an analytic circular pass and omits longitude seam chords', () => {
  const station = { longitude: 0, latitude: 0 };
  const el = { periapsis: 7e6, eccentricity: 0 };
  const rate = Math.sqrt(MU / el.periapsis ** 3) - EARTH_SPIN;
  near(stationElevation([el.periapsis, 0, 0], station), Math.PI / 2, 1e-12);
  near(stationElevation([-el.periapsis, 0, 0], station), -Math.PI / 2, 1e-12);
  const sampleAt = t => trackSample(el, station, t);
  const samples = Array.from({ length: 481 }, (_, index) => sampleAt(index * 25));
  const cases = [10, 30].map(mask => visibilityWindows(samples, t => sampleAt(t).elevation, mask * RAD));
  const expectedEnd = (Math.acos(EARTH_RADIUS / el.periapsis * Math.cos(10 * RAD)) - 10 * RAD) / rate;
  near(cases[0][0][0], 0, 0);
  near(cases[0][0][1], expectedEnd, 2e-6);
  assert.ok(cases[1][0][1] < cases[0][0][1]);
  assert.deepEqual(visibilityWindows(samples.map(sample => ({ ...sample, elevation: -1 })), () => -1, 0), []);
  const parts = splitGroundTrack(samples);
  assert.ok(parts.length > 1);
  assert.equal(parts.flat().length, samples.length);
  for (const part of parts) {
    for (let index = 1; index < part.length; index++) {
      assert.ok(Math.abs(part[index].longitude - part[index - 1].longitude) <= Math.PI);
    }
  }
});

test('polar tracks terminate on both sides without assigning a longitude to the pole', () => {
  const elements = { periapsis: 7e6, eccentricity: 0, inclination: 90 * RAD };
  const quarter = period(elements.periapsis) / 4;
  const station = { longitude: 0, latitude: 0 };
  const samples = [quarter - 20, quarter, quarter + 20].map(elapsed => trackSample(elements, station, elapsed));
  assert.equal(samples[1].longitude, null);
  near(samples[1].latitude, Math.PI / 2, 1e-12);
  const [approach, departure] = splitGroundTrack(samples);
  assert.equal(approach.at(-1).longitude, samples[0].longitude);
  assert.equal(departure[0].longitude, samples[2].longitude);
  assert.equal(approach.at(-1).latitude, departure[0].latitude);
  assert.ok(Number.isFinite(samples[1].elevation));
});

test('RK4 converges toward Kepler at one common epoch and preserves invariants under refinement', () => {
  const el = { periapsis: 7e6, eccentricity: 0.2 };
  const initial = conicState(el);
  const duration = period(el.periapsis / (1 - el.eccentricity));
  const reference = keplerState(el, duration);
  const finalH = [];
  const errors = [60, 30, 15].map(maxStep => {
    const { samples, step } = integrate(initial, duration, maxStep);
    const end = samples.at(-1);
    assert.ok(step <= maxStep);
    assert.equal(end.elapsed, duration);
    finalH.push(norm(subtract(cross(end.position, end.velocity), cross(initial.position, initial.velocity))));
    return norm(subtract(end.position, reference.position));
  });
  assert.ok(errors[0] / errors[1] > 15 && errors[1] / errors[2] > 15);
  assert.ok(errors[2] < 0.06);
  assert.ok(finalH[2] < finalH[1] && finalH[1] < finalH[0]);
});

test('force models respect scaling and motion direction and separate from the central baseline', () => {
  const radius = EARTH_RADIUS + 500000;
  const initial = conicState({ periapsis: radius, eccentricity: 0, inclination: 98 * RAD });
  nearVector(j2Acceleration([radius, 0, 0]), [-1.5 * J2 * MU * EARTH_RADIUS ** 2 / radius ** 4, 0, 0], 1e-12);
  near(nodalRate(7e6, 0, 98 * RAD) * 86400 / RAD, 1.0013, 0.001);
  near(nodalRate(7e6, 0, 82 * RAD), -nodalRate(7e6, 0, 98 * RAD), 1e-20);
  near(nodalRate(7e6, 0, Math.PI / 2), 0, 1e-20);

  const drag = dragAcceleration(initial.position, initial.velocity, 0.02);
  const relative = subtract(initial.velocity, cross([0, 0, EARTH_SPIN], initial.position));
  assert.ok(dot(drag, relative) < 0);
  nearVector(dragAcceleration(initial.position, initial.velocity, 0.02, 2), drag.map(value => 2 * value), 1e-15);
  const central = acceleration(initial.position, initial.velocity);
  nearVector(subtract(acceleration(initial.position, initial.velocity, { radiation: true, areaPerMass: 0.02 }), central),
    [SOLAR_PRESSURE * 1.3 * 0.02, 0, 0], 1e-15);

  const baseline = integrate(initial, 7200, 20).samples.at(-1);
  assert.deepEqual(integrate(initial, 7200, 20, { areaPerMass: 0.02 }).samples.at(-1), baseline);
  const dragged = integrate(initial, 7200, 20, { drag: true, areaPerMass: 0.02 }).samples.at(-1);
  assert.ok(specificEnergy(dragged) < specificEnergy(baseline));
  const oblate = integrate(initial, 7200, 20, { j2: true }).samples.at(-1);
  assert.ok(norm(subtract(oblate.position, baseline.position)) > 1000);
});

test('coastal science capstone gives a single clipped window and positive averaged drift', () => {
  const radius = EARTH_RADIUS + 600000;
  const elements = { periapsis: radius, eccentricity: 0, inclination: 98 * RAD };
  const site = { longitude: 0, latitude: 0 };
  const span = 2 * period(radius);
  const sampleAt = time => trackSample(elements, site, time);
  const samples = Array.from({ length: 481 }, (_, index) => sampleAt(span * index / 480));
  for (const [mask, end] of [[10, 252.104], [30, 122.159]]) {
    const windows = visibilityWindows(samples, time => sampleAt(time).elevation, mask * RAD);
    assert.equal(windows.length, 1);
    assert.equal(windows[0][0], 0);
    near(windows[0][1], end, 0.001);
  }
  near(nodalRate(radius, 0, 98 * RAD) * 86400 / RAD, 1.01235, 0.00001);
});

test('the ten-second fall, opposing velocities and signed energy agree with the teaching cases', () => {
  const { drop, along } = circularDrop(7000, 10);
  near(drop, 406.73, 0.01);
  near(2 * circularDrop(7000, 1).along, 15092.1, 0.1);
  near(along, 75459, 1);
  nearVector(energyTerms(7000, 7.5), [28.125, -56.94291943, -28.81791943], 1e-7);
  near(norm(acceleration([7e6, 0, 0])), 8.1347028, 1e-7);
  near(norm(acceleration([14e6, 0, 0])), 2.0336757, 1e-7);
  near(period(8e6), 7121.08163, 1e-5);
});

test('equal times near and far sweep equal areas despite a twofold speed change', () => {
  const orbit = orbitElements(7000, 1 / 3);
  const area = angle => {
    const arc = sweptArc(orbit, angle, -1 / 16, 1 / 16, 512);
    return arc.slice(1).reduce((sum, point, i) => sum + cross(arc[i], point)[2] / 2, 0);
  };
  const expected = Math.PI * 10.5e6 ** 2 * Math.sqrt(8 / 9) / 8;
  for (const angle of [0, Math.PI]) near(area(angle) / expected, 1, 0.000003);
  near(orbitReading(orbit, 0).speed / orbitReading(orbit, 180).speed, 2, 1e-12);
  assert.deepEqual(sweptArc(orbitElements(7000, 1), 0, 0, 1), []);
});

test('orbit gauge, clipping and phase controls agree on both sides of escape', () => {
  for (const q of [6500, 7000, 14000]) {
    for (const e of [0, 0.2, 0.6, 0.99, 1, 1.01, 1.4, 1.6]) {
      const elements = orbitElements(q, e, 55, 35, 25);
      const size = orbitSize(elements);
      assert.equal(size.far === null, e >= 1);
      assert.equal(size.duration === null, e >= 1);
      for (const phase of [-size.maxPhase, 0, size.maxPhase]) {
        const reading = orbitReading(elements, phase);
        near(reading.radius / (1000 * q), phase === 0 ? 1 : e >= 1 ? 4 : (1 + e) / (1 - e), 1e-9);
        near(specificEnergy(reading), size.energy, 1e-6);
      }
    }
  }
});

test('node landmarks and circular phase conventions survive camera changes', () => {
  const at = (tilt, argument, e = 0) => orbitElements(7000, e, tilt, 90, argument);
  const first = orbitReading(at(55, 35), 70);
  const second = orbitReading(at(55, 0), 105);
  nearVector(first.position, second.position, 1e-8);
  nearVector(first.velocity, second.velocity, 1e-10);
  near(first.position[2] / 1000, 5538.681, 0.001);
  nearVector(ascendingCrossing(at(55, 35)), [0, 7e6, 0], 1e-8);
  for (const tilt of [0, 180]) {
    assert.equal(ascendingCrossing(at(tilt, 35)), null);
    near(orbitReading(at(tilt, 35), 70).position[2], 0, 1e-8);
  }
  assert.equal(ascendingCrossing(at(55, 180, 1.4)), null);
  nearVector(projectOrbit([1, 2, 3], 0, Math.PI / 2), [1, 2], 1e-12);
});

test('the first six lessons place the planned drawings in reading order', () => {
  const ids = indexed.lessons.slice(0, 6).flatMap(lesson => {
    const figures = lesson.concepts.flatMap(({ title }) => title === lesson.figureAfter
      ? [lesson.mainFigure ?? lesson.id] : lesson.conceptFigures?.[title] ?? []);
    assert.ok(lesson.illustration);
    return figures;
  });
  assert.deepEqual(ids, [
    'why-a-satellite-stays-up', 'turn-arrows',
    'fork-state', 'gravity-and-state', 'radius-law',
    'energy-ledger', 'normal-hand', 'equal-slices',
    'focus-family', 'apsis-rule', 'period-rail',
    'hinged-card', 'date-dot', 'node-angles', 'circle-origin',
  ]);
  for (const id of ids) assert.ok(diagrams[id]?.every(Boolean), id);
});

test('clock keeps a full revolution and projects the helper circle to the actual ellipse', () => {
  for (const e of [0, 0.25, 0.35]) {
    for (const f of [0, 0.25, 0.5, 0.75, 1]) {
      const { x, y, E, mean, angle } = ellipseReading(f, e);
      assert.ok(Math.abs(E - e * Math.sin(E) - mean) < 1e-12);
      const state = keplerState(orbitElements(10000 * (1 - e), e), period(1e7) * f);
      assert.ok(Math.hypot(x * 1000 - state.position[0], y * 1000 - state.position[1]) < 1e-6);
      if (f === 1) assert.ok(Math.abs(angle - 2 * Math.PI) < 1e-12);
    }
  }
  const { x, y } = ellipseReading(0.25, 0.25);
  assert.deepEqual([Math.round(x), Math.round(y)], [-4903, 9399]);
});

test('the equatorial pass starts in view and ends sooner as the mask rises', () => {
  const orbit = orbitElements(EARTH_RADIUS / 1000 + 600, 0, 55);
  const sample = t => trackSample(orbit, { latitude: 0, longitude: 0 }, t);
  for (const [mask, expected] of [[10, 264.83], [30, 128.32]]) {
    const [[start, end]] = visibilityWindows([sample(0), sample(300)], t => sample(t).elevation, mask * RAD);
    assert.equal(start, 0);
    assert.equal(Number(end.toFixed(2)), expected);
  }
});

test('peak elevation uses the first visible pass, including an overhead start, and both laps on a miss', () => {
  const elements = orbitElements((EARTH_RADIUS + 600000) / 1000, 0, 55);
  const duration = 2 * period(elements.periapsis);
  for (const [latitude, time, degrees] of [[0,0,90], [10,142.64,41.84], [20,286.96,21.10], [85,null,null]]) {
    const station = { latitude: latitude * RAD, longitude: 0 };
    const sample = t => trackSample(elements, station, t);
    const samples = Array.from({length:481}, (_, i) => sample(duration * i / 480));
    const [window] = visibilityWindows(samples, t => sample(t).elevation, 10 * RAD);
    const peak = peakElevation(samples, sample, window);
    if (time === null) {
      assert.equal(window, undefined);
      assert.ok(peak.elevation < 10 * RAD);
      assert.ok(samples.every(p => p.elevation <= peak.elevation));
    } else {
      near(peak.elapsed, time, 0.01);
      near(peak.elevation / RAD, degrees, 0.01);
    }
  }
});

test('the three maximum steps land on the same final time and recover the displayed metre gaps', () => {
  const initial = conicState(orbitElements(7000, 0.2));
  const duration = period(8750000);
  for (const [limit, gap] of [[120, 388.064], [60, 18.363], [30, 0.968]]) {
    const { samples, step } = integrate(initial, duration, limit);
    assert.ok(step <= limit);
    assert.equal(samples.at(-1).elapsed, duration);
    near(norm(subtract(samples.at(-1).position, initial.position)), gap, 0.0005);
  }
  near(nodalRate(EARTH_RADIUS + 500000, 0, 98 * RAD) * 86400 / RAD, 1.06481, 0.000005);
});

test('tangent transfers start and finish at the two circular radii', () => {
  for (const outer of [7000, 9000, 14000]) {
    const { first, second, departure, arrival, coast } = transfer(outer);
    const ellipse = orbitElements(7000, (outer - 7000) / (outer + 7000));
    near(norm(conicState(ellipse).velocity), (departure + first) * 1000, 1e-8);
    near(norm(conicState(ellipse, Math.PI).velocity), (arrival - second) * 1000, 1e-8);
    assert.equal(coast === 0, outer === 7000);
  }
  assert.equal(Math.round(transfer(9000).coast), 3561);
});

test('battery input, retained energy and delivery losses balance at both limits', () => {
  for (const minutes of [0, 16, 32, 48]) {
    const { delivered, nominal } = reserve(minutes);
    assert.equal(delivered, 0.75 * minutes);
    near(nominal * 0.72, delivered, 1e-12);
  }
  assert.equal(reserve(32).nominal.toFixed(2), '33.33');
});

test('range fits preserve sign, weight precise observations and combine independent errors', () => {
  for (const m of [-20, -12, 0, 12, 20]) near(0.8 * upCorrection(m), m, 1e-10);
  near(weightedMean([[30, 10], [-10, 20]]), 22, 1e-10);
  const offsets = speedOffsets(600);
  near(offsets[20][1], 19.4, 0.1);
  near(offsets[60][1], 43.6, 0.1);
  near(speedOffsets(period(7e6)).at(-1)[1], -1749, 1);
  for (const [seconds, expected] of [[0,20],[200,28.28],[600,63.25]]) {
    near(driftSpread(seconds).combined, expected, 0.005);
  }
});

test('all 67 in-flow drawings have a unique place, title and caption', () => {
  const ids = indexed.lessons.flatMap(lesson => lesson.concepts.flatMap(({ title }) =>
    title === lesson.figureAfter ? [lesson.mainFigure ?? lesson.id] : lesson.conceptFigures[title] ?? []));
  assert.equal(ids.length, 67);
  assert.equal(new Set(ids).size, 67);
  assert.deepEqual(ids.sort(), Object.keys(diagrams).sort());
  assert.equal(indexed.lessons.filter(lesson => lesson.lab).length, 12);
  for (const [title, caption] of Object.values(diagrams)) assert.ok(title && caption);
});

test('energy, node and force readouts cover extreme and coincident paths', () => {
  for (const [e, step] of [[0, 10], [0.55, 180]]) {
    const { series, momentumDrift } = compareSteps(e, step);
    assert.ok(series.every(s => Number.isFinite(s.separation) && Number.isFinite(s.drift)));
    assert.ok(Number.isFinite(momentumDrift));
    assert.equal(series[0].drift, 0);
  }
  const polar = compareForces(1, 90, { j2: true });
  near(polar.rate, 0, 1e-12);
  assert.ok(polar.difference.at(-1).separation > 0);
  const vacuum = compareForces(1, 10, { drag: true, densityScale: 0, areaPerMass: 0.005 });
  assert.equal(vacuum.axisDelta, 0);
  assert.ok(vacuum.difference.every(s => s.separation === 0));
  const all = compareForces(6, 170, { j2: true, radiation: true, drag: true, areaPerMass: 0.1, densityScale: 5 });
  assert.ok(all.dragMag < 8e-5 && all.srpMag < 6e-7);
  near(all.srpMag, 5.928e-7, 1e-15);
  assert.equal(all.dominant, 'Earth oblateness (J2)');
});
