import assert from 'node:assert/strict';
import test from 'node:test';
import radar from '../src/courses/radar/course.js';
import { lessonModels } from '../src/courses/radar/labs/lesson-models.js';

test('Radar lesson-specific models cover the control domain without invalid results', () => {
  const lessons = radar.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  for (const [id, model] of Object.entries(lessonModels)) {
    assert.equal(lessons.find(lesson => lesson.id === id)?.lab, id);

    const inputs = model.controls.reduce((combinations, { id: key, min, initial, max }) =>
      combinations.flatMap(values => [min, initial, max].map(value => ({ ...values, [key]: value }))), [{}]);
    for (const values of inputs) {
      const { curves, marker, metrics } = model.evaluate(values);
      const points = [...curves.flatMap(({ points }) => points), ...(marker ? [marker] : [])];
      const context = id + ' ' + JSON.stringify(values);
      for (const [x, y] of points) {
        assert.ok(Number.isFinite(x) && Number.isFinite(y), context);
        assert.ok(x >= model.x.domain[0] - 1e-9 && x <= model.x.domain[1] + 1e-9, context + ' x = ' + x);
        assert.ok(y >= model.y.domain[0] - 1e-9 && y <= model.y.domain[1] + 1e-9, context + ' y = ' + y);
      }
      assert.ok(metrics.every(([, value]) => !/NaN|Infinity/.test(value)), context);
    }
  }
});

test('Radar lesson models reproduce independent practice benchmarks', () => {
  const metrics = (id, values) => Object.fromEntries(lessonModels[id].evaluate(values).metrics);
  assert.equal(metrics('waves-polarization-farfield', { angle: 60 })['Relative level'], '-6.02 dB');
  assert.equal(metrics('receiver-noise-calibration', { loss: 2, gain: 20 })['Noise figure'], '4.69 dB');
  assert.equal(metrics('gating-association-lifecycle', { east: 8, north: 15 })['Squared distance'], '6.25');
  assert.equal(metrics('capstone-acceptance-review', { coverage: 92, age: 92 })['Review decision'], 'Hold');
  assert.equal(metrics('capstone-acceptance-review', { coverage: 95, age: 100 })['Review decision'], 'Accept');
  const planetary = lessonModels['planetary-delay-doppler-radar'].evaluate({ latitude: 60, look: 0 });
  assert.ok(Math.abs(planetary.marker[1] - 3.33564) < 1e-5);
  assert.equal(Object.fromEntries(planetary.metrics)['North–south separation'], '1.73 km');
});
