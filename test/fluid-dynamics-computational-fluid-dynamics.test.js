import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import course from '../src/courses/fluid-dynamics-computational-fluid-dynamics/course.js';
import {
  blasiusSpeed, boundaryLayer, cylinderField, cylinderSurface, laminarSpeed, pipeBudget, pipeFlow, stagnationRatios, traceHeights,
} from '../src/courses/fluid-dynamics-computational-fluid-dynamics/labs/flow-models.js';
import {
  diffusionProfile, exactVelocity, methods, pressureSequences, threeGridEstimate,
} from '../src/courses/fluid-dynamics-computational-fluid-dynamics/labs/discrete-models.js';
import { cellCounts, pulseSpans, schemes, transportPulse } from '../src/courses/fluid-dynamics-computational-fluid-dynamics/labs/transport-model.js';

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance, 'Expected ' + expected + ', got ' + actual);
}

test('CFD plan, routes, preparation, practice, and reviews agree with the manifest', () => {
  const catalog = createCatalog([...definitions.filter(entry => entry.id !== course.id), course]);
  const indexed = catalog.resolveRoute('#course/' + course.id + '/overview').course;
  const plan = readFileSync(new URL('../docs/' + course.id + '-course-plan.md', import.meta.url), 'utf8');
  const units = course.curriculum.flatMap(group => group.units);
  const lessons = indexed.lessons;
  assert.equal(units.length, 7);
  assert.equal(lessons.length, 32);
  assert.equal(lessons.reduce((total, lesson) => total + lesson.minutes, 0), course.overview.minutes);
  assert.equal(indexed.assessments.size, 8);
  const scope = '#course/' + course.id;
  assert.equal(catalog.resolveRoute(scope).lesson.id, units[0].lessons[0].id);
  assert.equal(catalog.resolveRoute(scope + '/sources').page, 'sources');
  assert.equal(catalog.resolveRoute(scope + '/reference').page, 'reference');
  for (const unit of units) {
    assert.equal(unit.lessons[0].intro, true);
    assert.ok(unit.lessons[1].prerequisites.includes(unit.lessons[0].id));
    assert.ok(unit.assessment.questions.length >= 3);
    assert.ok(unit.assessment.questions.every(question => unit.lessons.some(lesson => lesson.id === question.lessonId)));
  }
  for (const lesson of lessons) {
    assert.ok(plan.includes('`' + lesson.id + '`'), lesson.id + ' is missing from the plan');
    assert.equal(catalog.resolveRoute(scope + '/' + lesson.id).lesson.id, lesson.id);
    assert.ok(lesson.sources.every(({ url }) => url.startsWith('https://')));
    if (!lesson.intro) {
      assert.ok(lesson.examples.length > 0);
      assert.ok(lesson.questions.length > 0);
    }
    for (const { text } of [...lesson.concepts, ...(lesson.examples ?? []), ...lesson.questions.map(item => ({ text: item.answer }))]) {
      for (const [, math] of text.matchAll(/\$([^$\n]+)\$/g)) {
        assert.doesNotThrow(() => katex.renderToString(math, { throwOnError: true, strict: 'ignore' }), lesson.id + ': ' + math);
      }
    }
  }
  assert.equal(catalog.resolveRoute(scope + '/assessment/' + course.capstone.id).page, 'assessment');
  assert.deepEqual([...new Set(lessons.flatMap(lesson => lesson.lab ?? []))].sort(), Object.keys(course.labs).sort());
});

test('exact flow traces share the oldest point and coincide when the field is steady', () => {
  assert.deepEqual(traceHeights(2, 0.5, 1), [1, 0.25, 0.75]);
  assert.deepEqual(traceHeights(2, 0.5, 2), [2, 1, 1]);
  assert.deepEqual(traceHeights(3, 0, 1.5), [0, 0, 0]);
});

test('the pipe witness closes with both pressure equations and transition reports no unique loss', () => {
  const baseline = pipeFlow(0.02);
  assert.equal(baseline.reynolds, 200);
  assert.equal(baseline.regime, 'Laminar');
  near(baseline.friction, 0.32);
  near(baseline.pressureLoss, 19.2);
  near(baseline.pressureLoss, baseline.friction * 3 / 0.01 * 1000 * 0.02 ** 2 / 2);
  near(laminarSpeed(0.02, 0), 0.04);
  near(laminarSpeed(0.02, 0.5), 0.03);
  assert.equal(laminarSpeed(0.02, 1), 0);
  assert.deepEqual(pipeFlow(0), { reynolds: 0, regime: 'Laminar', friction: null, pressureLoss: 0 });
  for (const speed of [0.23, 0.30, 0.40]) {
    assert.equal(pipeFlow(speed).regime, 'Transition');
    assert.equal(pipeFlow(speed).pressureLoss, null);
    assert.equal(pipeFlow(speed).friction, null);
  }
  assert.equal(pipeFlow(0.5).regime, 'Turbulent');
  assert.ok(pipeFlow(0.5, 0.005).pressureLoss > pipeFlow(0.5, 0).pressureLoss);
});

test('Blasius air reference, zero-Mach limit, and cylinder pressure witnesses', () => {
  const plate = boundaryLayer(2, 0.5, 1.5e-5);
  near(plate.reynolds, 66666.6666667, 1e-6);
  near(plate.thickness, 0.009682458, 1e-9);
  near(plate.skinFriction, 0.002572, 2e-7);
  near(blasiusSpeed(0), 0);
  near(blasiusSpeed(5), 0.99, 0.002);
  near(blasiusSpeed(8), 1, 5e-6);
  const air = stagnationRatios(0.8);
  near(air.soundSpeed, 340.29, 0.01);
  near(air.temperature, 1.128, 1e-8);
  near(air.pressure, 1.52434, 1e-7);
  for (const name of ['temperature', 'pressure', 'density']) assert.equal(stagnationRatios(0)[name], 1);
  assert.equal(cylinderField(0, 0, 0.5), null);
  assert.deepEqual(cylinderField(1, 0, 0.5), { u: 0, v: -0 });
  assert.deepEqual(cylinderSurface(90, 0.5), { coefficient: -3, relativePressure: -375, speed: 1 });
  for (const angle of [30, 150, 210, 330]) {
    assert.equal(cylinderSurface(angle, 0.5).coefficient, 0);
    assert.equal(cylinderSurface(angle, 0.5).relativePressure, 0);
  }
  near(cylinderSurface(0, 0.5).coefficient, cylinderSurface(180, 0.5).coefficient);
});

test('three independently discretized diffusion balances converge against common exact samples', () => {
  const centreWitnesses = { difference: 1.0530292875, volume: 0.9480594490, element: 1.0002730651 };
  const exactCentre = exactVelocity(0.5);
  assert.equal(exactCentre, 1);
  for (const [id, centre] of Object.entries(centreWitnesses)) {
    const grids = [4, 8, 16, 32].map(size => diffusionProfile(id, size));
    near(grids[0].velocity(0.5), centre, 5e-10);
    for (const grid of grids) {
      assert.ok(grid.residual < 1e-12);
      near(grid.velocity(0), 0);
      near(grid.velocity(1), 0);
    }
    near(grids[0].rmsError / grids[1].rmsError, 4, 0.25);
    assert.ok(grids[0].rmsError > grids.at(-1).rmsError * 50);
    near(Math.log2(grids[2].rmsError / grids[3].rmsError), 2, 0.06);
  }
  assert.equal(diffusionProfile('discontinuous-galerkin', 4), null);
  assert.equal(diffusionProfile('volume', 0), null);
  assert.equal(diffusionProfile('element', 256), null);
});

test('the four-cell volume solver balances the integrated source with signed outward fluxes', () => {
  const width = 0.25;
  const viscosity = 0.01;
  const { points } = diffusionProfile('volume', 4);
  for (let i = 1; i < points.length - 1; i++) {
    const [centre, velocity] = points[i];
    const [left, leftVelocity] = points[i - 1];
    const [right, rightVelocity] = points[i + 1];
    const leftFlux = viscosity * (velocity - leftVelocity) / (centre - left);
    const rightFlux = viscosity * (velocity - rightVelocity) / (right - centre);
    const source = viscosity * Math.PI * (Math.cos(Math.PI * (centre - width / 2)) - Math.cos(Math.PI * (centre + width / 2)));
    near(leftFlux + rightFlux - source, 0);
  }
});

test('three-grid estimate only reports order and allowance for shrinking, same-sign differences', () => {
  const witness = threeGridEstimate(...pressureSequences.systematic);
  near(witness.order, 2);
  near(witness.extrapolated, 10);
  near(witness.uncertainty, 0.03125);
  near(witness.gci, 0.3117206983);
  assert.equal(threeGridEstimate(...pressureSequences.equal).order, undefined);
  assert.equal(threeGridEstimate(...pressureSequences.oscillatory).gci, undefined);
  assert.equal(threeGridEstimate(1, 0.25, 0).gci, null);
  assert.equal(threeGridEstimate(1, NaN, 0).order, undefined);
});

test('the tracer conserves signed mass and refinement improves error at the same physical time', () => {
  const coarse = transportPulse('upwind', 40, 0.5, 20);
  const fine = transportPulse('upwind', 80, 0.5, 40);
  near(coarse.timeStep, 0.05);
  near(coarse.numericalDiffusivity, 0.025);
  near(coarse.time, fine.time);
  near(coarse.time, 1);
  near(coarse.mass, 0.8);
  near(fine.mass, 0.8);
  near(coarse.max, 0.921646118164, 1e-10);
  assert.ok(coarse.rmsError > fine.rmsError);
  assert.ok(fine.max > coarse.max);
  const oneCellShift = transportPulse('upwind', 40, 1, 35);
  near(oneCellShift.numericalDiffusivity, 0);
  near(oneCellShift.rmsError, 0);
  const exactStart = transportPulse('upwind', 40, 0.5, 0);
  assert.deepEqual(exactStart.computed, exactStart.exact);
  assert.equal(transportPulse('upwind', 0, 0.5, 0), null);
  assert.equal(transportPulse('upwind', 40, 0.5, -1), null);
});

test('transport playback stops on the first rejected step and retains the last trace', () => {
  for (const [scheme, rejected] of Object.entries({ laxWendroff: 19, centred: 26, upwind: 35 })) {
    const last = transportPulse(scheme, 40, 1.2, rejected - 1);
    assert.equal(last.nextStep, rejected);
    const stopped = transportPulse(scheme, 40, 1.2, last.nextStep);
    assert.equal(stopped.nextStep, null);
    assert.equal(stopped.haltedAt, rejected);
    assert.deepEqual(stopped.computed, last.computed);
    near(stopped.time, 0.12 * (rejected - 1));
  }
  assert.equal(transportPulse('upwind', 40, 0.5, 40).nextStep, null);
});

test('transport edge values stay finite and an unstable step halts before the display cap', () => {
  for (const scheme of Object.keys(schemes)) {
    for (const cells of cellCounts) {
      for (const courant of [0, 0.5, 1, 1.2]) {
        const run = transportPulse(scheme, cells, courant, 40);
        assert.equal(run.computed.length, cells);
        assert.ok(run.computed.every(value => Number.isFinite(value) && Math.abs(value) <= 1e4));
        near(run.mass, 0.8, 1e-9);
      }
    }
  }
  const centred = transportPulse('centred', 40, 1.2, 40);
  assert.equal(centred.haltedAt, centred.steps + 1);
  assert.ok(centred.steps < 40);
  assert.equal(centred.numericalDiffusivity, null);
  assert.ok(centred.min < 0);
  const secondOrder = transportPulse('laxWendroff', 40, 0.5, 20);
  assert.equal(secondOrder.stable, true);
  assert.ok(secondOrder.min < 0);
});

test('a change in K adds fitting loss without changing the scale or inventing a transition total', () => {
  const loss = pipeFlow(.5, .001).pressureLoss;
  const before = pipeBudget(loss, .5, 0);
  const after = pipeBudget(loss, .5, .8);
  near(after.scale, before.scale);
  near(after.total - before.total, 100);
  near(after.fittings, 100);
  const transition = pipeBudget(pipeFlow(.3).pressureLoss, .3, .8);
  near(transition.fittings, 36);
  assert.equal(transition.total, null);
  near(pipeFlow(.02, 0, .02).pressureLoss, 4.8);
  near(pipeFlow(.005, 0, .02).pressureLoss, 1.2);
});

test('the maximum error compares stored speeds at nodes or cell centres', () => {
  const volume = diffusionProfile('volume', 4);
  near(volume.maxPointError, .0242, 5e-5);
  assert.ok(diffusionProfile('element', 4).maxPointError < .001);
  for (const id of Object.keys(methods)) {
    const { points, maxPointError } = diffusionProfile(id, 8);
    near(maxPointError, Math.max(...points.map(([y, u]) => Math.abs(u - Math.sin(Math.PI * y)))));
  }
});

test('exact pulse edges follow partial cells and wrap without changing width', () => {
  for (const displacement of [0, .03, .15, .3, 2.7, 3.2, 9.78]) {
    const spans = pulseSpans(displacement);
    near(spans.reduce((length, [a,b]) => length + b - a, 0), .8);
    assert.ok(spans.every(([a,b]) => a >= 0 && b <= 4 && a < b));
  }
  near(pulseSpans(.3)[0][0], 1.1);
  near(pulseSpans(.3)[0][1], 1.9);
  assert.equal(pulseSpans(2.7).length, 2);
});
