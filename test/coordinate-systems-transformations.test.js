import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import katex from 'katex';
import { courseEquationTerms } from './fixtures/equation-terms.js';
import React from 'react';
import Markdown from 'react-markdown';
import { renderToStaticMarkup } from 'react-dom/server';
import remarkMath from 'remark-math';
import { createCatalog } from '../src/catalog.js';
import course from '../src/courses/coordinate-systems-transformations/course.js';
import {
  add, cameraCoordinates, dot, angularCoordinates, applyMatrix, applyTransform, axisAngleQuaternion, axisAngleRotation, axisRotation,
  cartesianFromCylindrical, cartesianFromSpherical, eulerRotation, identity, inverseRigid, multiply, polarJacobian, project,
  quaternionRotation, radians, rigidTransform, scale, slerp, subtract, transformCovariance, transpose, yawPaths,
} from '../src/courses/coordinate-systems-transformations/labs/geometry.js';
import {
  ecefToEnu, ecefToEnuBasis, ecefToToyInertial, enuToNed, geodeticToEcef, station, wgs84,
} from '../src/courses/coordinate-systems-transformations/labs/earth.js';
import {
  covarianceContour, mastPlan, stationChain, yawCovariance,
} from '../src/courses/coordinate-systems-transformations/labs/station.js';

function near(actual, expected, tolerance = 1e-10) {
  if (Array.isArray(expected)) {
    assert.equal(actual.length, expected.length);
    expected.forEach((value, i) => near(actual[i], value, tolerance));
    return;
  }
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≠ ${expected} within ${tolerance}`);
}

const catalog = createCatalog([course]);
const indexed = catalog.coursesById.get(course.id);

test('course indexes standalone with cumulative checks, cited lessons and each lab in use', () => {
  const units = indexed.curriculum.flatMap(group => group.units);
  assert.deepEqual(indexed.curriculum.map(group => group.id), ['foundations', 'applied', 'advanced']);
  assert.equal(indexed.lessons[0].id, 'coordinates-and-frames');
  assert.ok(units.every(unit => unit.assessment.questions.length >= 2));
  assert.ok(indexed.lessons.every(lesson =>
    lesson.examples.length && lesson.questions.length && lesson.knowledgeCheck.questions.length &&
    lesson.sources.every(source => source?.url.startsWith('https://'))));
  assert.deepEqual(new Set(indexed.lessons.flatMap(lesson => lesson.lab ? [lesson.lab] : [])), new Set(Object.keys(course.labs)));
  const route = '#course/' + course.id;
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute(route + '/' + page).page, page);
  }
  for (const assessment of [...units.map(unit => unit.assessment), course.capstone]) {
    assert.equal(catalog.resolveRoute(route + '/assessment/' + assessment.id).assessment.id, assessment.id);
  }
  assert.equal(indexed.assessments.get(course.capstone.id).scope, 'Capstone');
  assert.ok(indexed.overview.minutes > indexed.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0));
});

test('course plan maps the coverage and ordered prerequisites to published IDs', async () => {
  const plan = await readFile(new URL('../docs/coordinate-systems-transformations-course-plan.md', import.meta.url), 'utf8');
  const [coverage, outline] = plan.split('## Coverage map')[1].split('## Outline');
  const ids = new Set([...indexed.lessonsById.keys(), course.capstone.id]);
  for (const [, id] of coverage.matchAll(/`([a-z-]+)`/g)) assert.ok(ids.has(id), id);
  const rows = [...outline.matchAll(/^\| [^|]+ \| `([a-z-]+)` · [^|]+ \| ([^|]+) \|/gm)];
  assert.deepEqual(rows.map(row => row[1]), indexed.lessons.map(lesson => lesson.id));
  for (const [, id, prerequisites] of rows) {
    const expected = prerequisites.trim() === 'Entry preparation' ? [] : prerequisites.trim().split(', ');
    assert.deepEqual(indexed.lessonsById.get(id).prerequisites ?? [], expected, id);
  }
});

test('lesson equations survive Markdown parsing and reference math renders', () => {
  for (const lesson of indexed.lessons) {
    const passages = [
      ...lesson.concepts.flatMap(({ text, details, derivation }) => [text, details, derivation]),
      ...lesson.examples.map(({ text }) => text),
      ...lesson.questions.map(({ answer }) => answer),
    ].filter(Boolean);
    for (const text of passages) {
      const equations = [...text.matchAll(/(\$\$?)([^$]+)\1/g)];
      const markup = renderToStaticMarkup(React.createElement(Markdown, {
        remarkPlugins: [remarkMath],
        components: {
          code({ className, children }) {
            if (!className?.includes('language-math')) return null;
            katex.renderToString(children.trim(), { throwOnError: true });
            return React.createElement('span', { className: 'parsed-equation' });
          },
        },
        children: text,
      }));
      assert.equal([...markup.matchAll(/class="parsed-equation"/g)].length, equations.length, lesson.id);
    }
  }
  for (const { text } of course.reference.equations) {
    for (const [, formula] of text.matchAll(/\\\(([\s\S]*?)\\\)/g)) {
      assert.doesNotThrow(() => katex.renderToString(formula, { throwOnError: true }));
    }
  }
});

test('polar and spatial coordinates distinguish horizontal and slant radius and handle singular axes', () => {
  near(cartesianFromCylindrical(8, Math.PI / 3, 0), [4, 4 * Math.sqrt(3), 0]);
  const recovered = angularCoordinates([-3, -4, 12]);
  near(recovered.radiusM, 5);
  near(recovered.rangeM, 13);
  near(cartesianFromSpherical(recovered.rangeM, recovered.azimuthRad, recovered.elevationRad), [-3, -4, 12]);
  assert.equal(angularCoordinates([0, 0, 12]).azimuthRad, null);
  assert.equal(angularCoordinates([0, 0, 12]).elevationRad, Math.PI / 2);
  assert.equal(angularCoordinates([0, 0, 0]).elevationRad, null);
  const zenith = cartesianFromSpherical(10, 2, Math.PI / 2);
  near(zenith, [0, 0, 10]);
  assert.equal(angularCoordinates(zenith).azimuthRad, null);
});

test('active and passive basis probes differ and Euler products respect chronological order', () => {
  const z = axisRotation('Z', Math.PI / 2);
  near(applyMatrix(z, [2, 1, 0]), [-1, 2, 0]);
  near(applyMatrix(transpose(z), [2, 1, 0]), [1, -2, 0]);
  const angles = [90, 90, 0].map(radians);
  near(applyMatrix(eulerRotation('ZYX', angles, true), [1, 0, 0]), [0, 0, -1]);
  near(applyMatrix(eulerRotation('ZYX', angles, false), [1, 0, 0]), [0, 1, 0]);
  near(eulerRotation('ZYX', [40, 35, 15].map(radians), true),
    eulerRotation('XYZ', [15, 35, 40].map(radians), false));
  const lockedA = eulerRotation('ZYX', [40, 90, 15].map(radians), true);
  const lockedB = eulerRotation('ZYX', [60, 90, 35].map(radians), true);
  near(lockedA, lockedB);
  near(multiply(transpose(lockedA), lockedA), identity);
  assert.ok(Math.abs(eulerRotation('ZYX', [40, 80, 15].map(radians), true)[0][0] -
    eulerRotation('ZYX', [60, 80, 35].map(radians), true)[0][0]) > 0.04);
});

test('Rodrigues and Hamilton quaternions agree for an inclined hinge and opposite signs', () => {
  const axis = [1, 1, 0];
  const alpha = Math.PI / 2;
  const rotation = axisAngleRotation(axis, alpha);
  const quaternion = axisAngleQuaternion(axis, alpha);
  near(applyMatrix(rotation, [1, 0, 0]), [0.5, 0.5, -1 / Math.sqrt(2)]);
  near(quaternionRotation(quaternion), rotation);
  near(quaternionRotation(scale(quaternion, -1)), rotation);
  near(applyMatrix(rotation, axis), axis);
  assert.throws(() => axisAngleRotation([0, 0, 0], 1), RangeError);
  assert.throws(() => quaternionRotation([0, 0, 0, 0]), RangeError);
});

test('SLERP takes the short branch at steady rate and handles coincident orientations', () => {
  const start = axisAngleQuaternion([0, 0, 1], radians(170));
  const end = axisAngleQuaternion([0, 0, 1], radians(-170));
  const basis = [1, 0, 0];
  for (const [fraction, angle] of [[0, 170], [0.25, 175], [0.5, 180], [0.75, 185], [1, 190]]) {
    const interpolated = slerp(start, end, fraction);
    near(Math.hypot(...interpolated), 1);
    near(applyMatrix(quaternionRotation(interpolated), basis),
      [Math.cos(radians(angle)), Math.sin(radians(angle)), 0]);
    near(quaternionRotation(slerp(start, scale(end, -1), fraction)), quaternionRotation(interpolated));
  }
  near(slerp(start, scale(start, -1), 0.5), start);
  near(Math.hypot(...slerp([1, 0, 0, 0], axisAngleQuaternion([0, 0, 1], 1e-6), 0.43)), 1);
});

test('rigid mapping uses offset for points, composes in labelled order and inverts', () => {
  const mount = rigidTransform(identity, [2, 0, 1]);
  const pose = rigidTransform(axisRotation('Z', Math.PI / 2), [3, 4, 0]);
  const full = multiply(pose, mount);
  near(applyTransform(full, [0, 0, 0]), [3, 6, 1]);
  near(applyTransform(full, [1, 0, 0], 0), [0, 1, 0]);
  near(applyTransform(inverseRigid(full), [3, 6, 1]), [0, 0, 0]);
  near(applyTransform(inverseRigid(full), applyTransform(full, [8, 2, -1])), [8, 2, -1]);
});

test('WGS 84 equator and pole, ENU orientation and round trip', () => {
  const a = 6378137;
  near(geodeticToEcef(0, 0, 100), [a + 100, 0, 0], 1e-8);
  near(geodeticToEcef(0, -Math.PI / 2, 100), [0, -a - 100, 0], 1e-8);
  near(geodeticToEcef(Math.PI / 2, 0, 0), [0, 0, 6356752.314245179], 1e-7);
  // At 45°N a unit ellipsoid normal points equally up and out in the meridian plane.
  const atSeaLevel = geodeticToEcef(station.latitudeRad, station.longitudeRad, 0);
  const anchor = geodeticToEcef(station.latitudeRad, station.longitudeRad, station.heightM);
  near(subtract(anchor, atSeaLevel), [0, -120 / Math.sqrt(2), 120 / Math.sqrt(2)], 1e-8);
  const delta = [1, 2, 3];
  near(ecefToEnu(add(anchor, delta), anchor, station.latitudeRad, station.longitudeRad),
    [1, 5 / Math.sqrt(2), 1 / Math.sqrt(2)], 1e-8);
  near(ecefToEnu(anchor, anchor, station.latitudeRad, station.longitudeRad), [0, 0, 0]);
  const basis = ecefToEnuBasis(0, Math.PI / 2);
  near(applyMatrix(basis, [5, 0, 0]), [-5, 0, 0]);
  near(applyMatrix(transpose(basis), [-5, 0, 0]), [5, 0, 0]);
  near(enuToNed([4, 6, 2]), [6, 4, -2]);
});

test('toy Earth spin has a fixed axis and rotates +X to +Y at a quarter turn', () => {
  const quarter = Math.PI / (2 * wgs84.nominalSpinRadPerSecond);
  const p = [100, 0, 20];
  near(ecefToToyInertial(p, 0), p);
  near(ecefToToyInertial(p, quarter), [0, 100, 20]);
  near(ecefToToyInertial([0, 0, 20], quarter), [0, 0, 20]);
});

test('station lab baseline and capstone agree with independent world and Earth benchmarks', () => {
  const common = { mountYawRad: 0, bodyYawRad: Math.PI / 2, bodyEastM: 10 };
  const lab = stationChain({ ...common, pointSensorM: [4, 0, 1] });
  near(lab.originWorldM, [10, 4, 2]);
  near(lab.pointBodyM, [5, 0, 3]);
  near(lab.pointWorldM, [10, 8, 3]);
  const pointSensorM = [2, 1, 0];
  const result = stationChain({ ...common, pointSensorM });
  near(result.pointWorldM, [9, 6, 2]);
  const ecef = add(geodeticToEcef(0, 0, 100), applyMatrix(transpose(ecefToEnuBasis(0, 0)), result.pointWorldM));
  near(ecef, [6378239, 9, 6]);
  near(enuToNed(result.pointWorldM), [6, 9, -2]);
  near(applyTransform(inverseRigid(result.sensorToWorld), result.pointWorldM), pointSensorM);
  for (const heading of [89, 91]) {
    const shifted = stationChain({ ...common, pointSensorM, bodyYawRad: radians(heading) });
    near(Math.hypot(...subtract(shifted.pointWorldM, result.pointWorldM)), 2 * Math.sqrt(10) * Math.sin(radians(0.5)));
  }
});

test('covariance rotates and range-bearing uncertainty scales into the transverse direction', () => {
  near(yawCovariance(Math.PI / 4, 2, 1), [[2.5, 1.5], [1.5, 2.5]]);
  near(yawCovariance(Math.PI / 2, 0.2, 0.1), [[0.01, 0], [0, 0.04]]);
  near(yawCovariance(2.1, 2, 2), [[4, 0], [0, 4]]);
  const contour = covarianceContour(Math.PI / 2, 2, 1);
  near(contour[0], [0, 2]);
  near(contour[16], [-1, 0]);
  near(contour.at(-1), contour[0]);
  near(transformCovariance(polarJacobian(50, 0), [[0.04, 0], [0, 0.0001]]), [[0.04, 0], [0, 0.25]]);
});

test('the projected camera preserves up and foreshortens depth from above', () => {
  const tilt = radians(24);
  near(project([1, 0, 0], 0), [1, 0]);
  near(project([0, 1, 0], 0), [0, Math.sin(tilt)]);
  near(project([0, 1, 0], 90), [1, 0]);
  for (const view of [-180, -45, 0, 38, 90, 180]) {
    near(project([0, 0, 10], view), [0, 10 * Math.cos(tilt)]);
  }
});

test('SLERP and raw traces sample the same instant across the display boundary', () => {
  const normal = yawPaths(170, -170, false);
  const flipped = yawPaths(170, -170, true);
  near(flipped.endQuaternion, scale(normal.endQuaternion, -1));
  near(normal.paths[50].short, [-1, 0, 0]);
  near(normal.paths[50].raw, [1, 0, 0]);
  for (const [index, sample] of normal.paths.entries()) {
    near(sample.t, index / 100);
    near(sample.short, flipped.paths[index].short);
    near(sample.raw, flipped.paths[index].raw);
  }
  for (const index of [0, 100]) near(normal.paths[index].raw, normal.paths[index].short);
  const full = yawPaths(-180, 180, false);
  near(full.paths[50].short, [-1, 0, 0]);
  near(full.paths[50].raw, [1, 0, 0]);
});

import {
  turn, ruler, hinge, picture, pinTip, orderProbe, stored, equatorialTravel, swept,
  turnedAxes, reflectedAxes, localGlobe, anchorDifference, storedQuarterTurn, secondTurn,
} from '../src/courses/coordinate-systems-transformations/labs/illustrations.js';

test('an active turn and a change of ruler use opposite signs', () => {
  near(turn(90),[[-1,2],[1,-2]]);
  for (const angle of [-180,0,180]) near(...turn(angle));
  for (let a=-180;a<=180;a++) {
    const [x,y,z]=hinge(a);
    near(x+y,1);
    near(Math.hypot(x-.5,y-.5,z),Math.SQRT1_2);
    near(z,-Math.sin(radians(a))/Math.SQRT2);
  }
});
test('global rounding loses centimetres and the equator moves about 465 metres per second',()=>{
  near([.02,.25,.26,.75,1].map(d=>stored(d)[0]),[0,0,.5,1,1]);
  near(stored(.02)[1],.02,1e-8);
  near(equatorialTravel(1),465.10108489755,1e-7);
  near(swept(0,Math.PI/2,7).at(-1),[0,7]);
});

test('a tangent frame measures a drop at constant spherical height', async () => {
  const { tangentDrop } = await import('../src/courses/coordinate-systems-transformations/labs/illustrations.js');
  const r = 6371000;
  for (const length of [0, 10000, 20000, 1000000]) {
    assert.ok(Math.abs(tangentDrop(length) - (r - r * Math.cos(length / r))) < 1e-8);
  }
  assert.ok(Math.abs(tangentDrop(10000) - 7.84806) < 1e-5);
  assert.ok(1e12 / (2 * r) - tangentDrop(1000000) > 150);
});

test('equation pop-ups give complete definitions in the lesson context', () => {
  const terms = courseEquationTerms(indexed);
  for (const { where, key, explanation } of terms) {
    assert.ok(explanation?.trim(), where + ' ' + key);
    assert.doesNotMatch(explanation, /[\uE000-\uF8FF]|^(?:In |Of |Own )|(?:-| of| at| about| with| only needs)\.$/u, where + ' ' + key);
  }
  const matches = terms.filter(term => term.where === 'axis-angle' && term.key === 'v′');
  assert.ok(matches.length);
  for (const term of matches) assert.match(term.explanation, /rotated vector/i);
});

function cross([a, b, c], [d, e, f]) {
  return [b * f - c * e, c * d - a * f, a * e - b * d];
}

// A screen alone loses depth. The signed area of two projected arrows (with
// SVG y reversed) must equal the towards-viewer component of their cross product.
function checkCamera(axes, view, elevation = 24, handedness = 1) {
  const camera = axes.map(v => cameraCoordinates(v, view, elevation));
  const pixels = axes.map(v => picture(v, 0, 0, 1, view, elevation));
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    const k = (i + 2) % 3;
    const [x, y] = pixels[i];
    const [u, v] = pixels[j];
    near(cross(camera[i], camera[j]), scale(camera[k], handedness));
    near(y * u - x * v, handedness * camera[k][2]);
    const positive = applyMatrix(axisAngleRotation(axes[k], Math.PI / 2), axes[i]);
    near(positive, scale(axes[j], handedness));
    near(picture(positive, 0, 0, 1, view, elevation), scale(pixels[j], handedness));
  }
}

test('the camera preserves handedness and positive quarter turns in every spatial view', () => {
  for (let view = -180; view <= 180; view++) checkCamera(identity, view);
  checkCamera(identity, 135, 0);
  checkCamera(identity, 0, 90);
  near(pinTip(0), [100, 131]);
  near(pinTip(90), [188, 219]);
  near(pinTip(-90), [188, 43]);
  near(orderProbe('XZ'), [0, 0, 1]);
  near(orderProbe('ZX'), [-1, 0, 0]);
});

test('ruler projections add to the fixed tip and the dropped lines are perpendicular', () => {
  for (let angle = -180; angle <= 180; angle++) {
    const { axes, readings, fixed, feet } = ruler(angle);
    near(fixed, [2, 1]);
    near(add(...feet), fixed);
    near(axes[0][0] * axes[1][1] - axes[0][1] * axes[1][0], 1);
    axes.forEach((axis, i) => near(dot(subtract(fixed, feet[i]), axis), 0));
    near(readings, applyMatrix(axisRotation('Z', radians(-angle)), [2, 1, 0]).slice(0, 2));
  }
  near(ruler(90).feet, [[0, 1], [2, 0]]);
});

test('the illustrated frames, moving hinges and quaternion agree on positive turns', () => {
  checkCamera(identity, 38, 34); // right hand
  checkCamera(identity, 28, 30); // raised post
  checkCamera(identity, 20); // anchor subtraction
  checkCamera(turnedAxes, 38);
  checkCamera(reflectedAxes, 38, 24, -1);
  near(turnedAxes, [[0, 1, 0], [-1, 0, 0], [0, 0, 1]]);
  near(transpose(quaternionRotation(storedQuarterTurn)), turnedAxes);
  for (const moving of [true, false]) {
    const [first, hingeAxis] = turnedAxes;
    near(secondTurn(moving, 0), first);
    for (let angle = 0; angle <= 90; angle++) {
      const turn = axisAngleRotation(moving ? hingeAxis : identity[1], radians(angle));
      near(secondTurn(moving, angle), applyMatrix(turn, first));
    }
    for (const sequence of ['ZYX', 'XYZ', 'ZXZ']) {
      const triad = transpose(eulerRotation(sequence, [40, 90, 15].map(radians), moving));
      checkCamera(triad, 38);
      if (moving && sequence === 'ZYX') near(triad[0], [0, 0, -1]);
    }
  }
  near(secondTurn(true, 90), [0, 0, -1]);
  near(secondTurn(false, 90), [0, 1, 0]);
});

test('the globe and local frames preserve the tangent plane and the right-hand rule', () => {
  const { axes, anchor, corners } = localGlobe();
  checkCamera(identity, 55, 14);
  checkCamera(axes, 55, 14);
  near(anchor, [Math.cos(radians(40)), 0, Math.sin(radians(40))]);
  for (const corner of corners) near(dot(subtract(corner, anchor), anchor), 0);
  const [east, north, up] = ecefToEnuBasis(0, 0);
  checkCamera([east, north, up], 42);
  checkCamera([north, east, scale(up, -1)], 42);
  const example = anchorDifference();
  near(subtract(example.point, example.anchor), [2, 4, 6]);
  near(subtract(example.enlarged, example.anchor), [8e5, 1.6e6, 2.4e6]);
});

test('the two mast plans follow yaw but keep the same local scale when the base moves', () => {
  checkCamera(identity, 0, 0);
  const plan = (bodyEastM, bodyYaw, mountYaw = 0, reach = 4) => mastPlan(stationChain({
    pointSensorM: [reach, 0, 1], mountYawRad: radians(mountYaw), bodyYawRad: radians(bodyYaw), bodyEastM,
  }));
  near(plan(10, 0).sensor, [1, 0, 2]);
  near(plan(10, 0).tip, [5, 0, 3]);
  near(plan(10, 90).sensor, [0, 1, 2]);
  near(plan(10, 90).tip, [0, 5, 3]);
  for (const east of [0, 10, 12]) {
    for (const yaw of [-180, -90, 0, 90, 180]) {
      for (const mounting of [-180, 0, 45, 180]) {
        for (const reach of [0, 4, 8]) {
          const { base, sensor, tip } = plan(east, yaw, mounting, reach);
          near(base, [east, 3, 0]);
          near(Math.hypot(...sensor.slice(0, 2)), 1);
          near(Math.hypot(...subtract(tip, sensor).slice(0, 2)), reach);
          assert.ok(Math.hypot(...tip.slice(0, 2)) < 10);
        }
      }
    }
  }
});
