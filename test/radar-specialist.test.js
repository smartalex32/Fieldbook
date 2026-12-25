import assert from 'node:assert/strict';
import test from 'node:test';
import { curriculum } from '../src/courses/radar/content/curriculum.js';
import {
  excessPath, groupSpeed, losChange, phaseDegrees, radialUncertainty, rainRate,
  reflectorLoss, specialistModels, waveguideCutoffs, wrappedPhase,
} from '../src/courses/radar/labs/specialist-models.js';

const almost = (actual, expected, tolerance) => assert.ok(
  Math.abs(actual - expected) < tolerance,
  'Expected ' + actual + ' within ' + tolerance + ' of ' + expected,
);

test('The specialist models reproduce the lessons’ worked examples and limiting cases', () => {
  const [first, second, third] = waveguideCutoffs(24, 10);
  almost(first, 6.25, 0.01);
  almost(second, 12.5, 0.01);
  almost(third, 15, 0.02);
  assert.equal(groupSpeed(first, first), 0);
  almost(groupSpeed(10, first), 0.78, 0.01);

  almost(reflectorLoss(1, 30), 0.76, 0.01);
  almost(reflectorLoss(1, 10), 6.86, 0.01);
  almost(rainRate(40, 200, 1.6), 11.53, 0.01);
  assert.ok(radialUncertainty(10, 0.1) > radialUncertainty(45, 0.1));
  almost(radialUncertainty(90, 0.1), 0.1, 1e-12);
  almost(losChange(20, 60), 10, 1e-12);
  assert.equal(phaseDegrees(28, 56), 360);
  assert.equal(wrappedPhase(360), 0);
  assert.equal(excessPath(8, 0), 0);
  almost(excessPath(8, Math.sqrt(33)), 6, 1e-12);
});

test('Each specialist lab is wired to a lesson and stays finite at its control limits', () => {
  const lessons = curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const registered = lessons.filter(lesson => lesson.lab === 'specialist-model').map(lesson => lesson.labOptions.model);
  // These lessons replaced the shared chart with a lab of their own, registered under the lesson ID.
  const replaced = { platform: 'moving-platform-clutter', spectrum: 'spectrum-coordination-and-scheduling', rainfall: 'weather-radar-hydrology', ocean: 'hf-ocean-current-radar', airport: 'airport-weather-and-surface-radar', marine: 'marine-arpa-relative-motion', automotive: 'automotive-mimo-and-perception', presence: 'mmwave-presence-and-privacy', insar: 'insar-phase-and-deformation', passive: 'civilian-passive-bistatic-radar' };
  for (const id of Object.values(replaced)) assert.equal(lessons.find(lesson => lesson.id === id).lab, id);
  assert.deepEqual(new Set([...registered, ...Object.keys(replaced)]), new Set(Object.keys(specialistModels)));

  for (const [id, model] of Object.entries(specialistModels)) {
    for (const setting of ['min', 'initial', 'max']) {
      const values = Object.fromEntries(model.controls.map(control => [control.id, control[setting]]));
      const { curves, marker, metrics } = model.evaluate(values);
      const points = curves.flatMap(curve => curve.points);
      if (marker) points.push(marker);
      assert.ok(points.flat().every(Number.isFinite), id + ' ' + setting);
      assert.ok(metrics.every(([, value]) => !/NaN|Infinity/.test(value)), id + ' ' + setting);
      for (const [x, y] of points) {
        assert.ok(x >= model.x.domain[0] && x <= model.x.domain[1], id + ' x range');
        assert.ok(y >= model.y.domain[0] && y <= model.y.domain[1], id + ' y range');
      }
    }
  }
});
