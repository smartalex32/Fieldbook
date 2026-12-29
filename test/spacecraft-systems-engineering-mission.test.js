import assert from 'node:assert/strict';
import { test } from 'node:test';
import { missionMass, pointingOffset, SPARE } from '../src/courses/spacecraft-systems-engineering/labs/mission.js';

function near(actual, expected, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} should be near ${expected}`);
}

test('pointing knowledge shifts the assigned 60 m pixel along one axis', () => {
  assert.deepEqual(pointingOffset(0), { metres: 0, pixels: 0 });
  for (const [angle, metres] of [[0.003, 28.79793], [0.006, 57.59587], [0.012, 115.19173], [0.02, 191.98623]]) {
    near(pointingOffset(angle).metres, metres, 0.00001);
    near(pointingOffset(angle).pixels, metres / 60, 0.000001);
  }
});

test('the growth groups and spare board reconcile with the item list', () => {
  const baseline = missionMass();
  for (const [kind, kg, growth] of [['new', 38.5, 7.7], ['modified', 12.3, 1.23], ['existing', 22.5, 1.125]]) {
    const rows = baseline.rows.filter(item => item.maturity === kind);
    near(rows.reduce((sum, item) => sum + item.massKg, 0), kg);
    near(rows.reduce((sum, item) => sum + item.allowanceKg, 0), growth);
  }
  near(baseline.policyLimitKg, 85.5);
  near(baseline.headroomKg, 2.145);
  near(missionMass({ maturity: 'existing' }).predictedKg, 80.955);
  const heavier = missionMass({ massKg: 19 });
  near(heavier.predictedKg, 86.955);
  near(heavier.headroomKg, -1.455);
  assert.equal(heavier.meetsPolicy, false);
  near(missionMass({ spare: true }).predictedKg - baseline.predictedKg, 1.54);
  assert.equal(SPARE.powerW, 4);
});

test('mass and reserve controls remain independent even above the launch limit', () => {
  for (const massKg of [8, 28]) for (const allocationKg of [75, 110]) for (const reservePercent of [5, 25]) {
    for (const [maturity, factor] of [['existing', 1.05], ['modified', 1.1], ['new', 1.2]]) {
      for (const spare of [false, true]) {
        const result = missionMass({ massKg, maturity, allocationKg, reservePercent, spare });
        const predicted = 83.355 - 19.2 + massKg * factor + (spare ? 1.54 : 0);
        near(result.predictedKg, predicted);
        near(result.marginKg, allocationKg - predicted);
        near(result.headroomKg, allocationKg * (1 - reservePercent / 100) - predicted);
        assert.equal(result.meetsPolicy, result.headroomKg >= 0);
        assert.equal(result.rows[1].massKg, 2.5);
      }
    }
  }
});
