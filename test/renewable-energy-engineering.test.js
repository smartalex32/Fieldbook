import assert from 'node:assert/strict';
import test from 'node:test';
import { indexCatalog } from '../src/catalog/manifest.js';
import course from '../src/courses/renewable-energy-engineering/course.js';
import { storageDuty, thermalStorage } from '../src/courses/renewable-energy-engineering/labs/storage-models.js';
import {
  chargeProfile, defaultDesign, intervalHours, presentValue, pvCurve, solarGeometry, stationDispatch, windPower,
} from '../src/courses/renewable-energy-engineering/labs/models.js';

function close(actual, expected, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} to be within ${tolerance} of ${expected}`);
}

test('renewable energy independently indexes all lessons, labs and assessments', () => {
  const [indexed] = indexCatalog([course]).courses;
  assert.equal(indexed.id, 'renewable-energy-engineering');
  assert.equal(indexed.overview.discipline, 'energy');
  assert.equal(indexed.lessons.length, 31);
  assert.equal(indexed.assessments.size, 40);
  const questions = [...indexed.assessments.values()].flatMap(assessment => assessment.questions);
  assert.equal(questions.length, 60);
  assert.ok(questions.every(question => indexed.lessonsById.has(question.lessonId)));
  assert.equal(indexed.lessons.reduce((total, lesson) => total + lesson.minutes, 0), 502);
  const usedLabs = new Set();
  for (const lesson of indexed.lessons) {
    assert.ok(lesson.outcome && lesson.examples.length && lesson.questions.length && lesson.sources.length, lesson.id);
    if (lesson.lab) {
      assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
      usedLabs.add(lesson.lab);
    }
  }
  assert.deepEqual(usedLabs, new Set(Object.keys(course.labs)));
  assert.ok(course.capstone.task && course.capstone.criteria.length === 5);
});

test('charging matches the constant-current interval, then tapers and terminates', () => {
  const inputs = { startSoc: 0.2, rateC: 0.5 };
  const atOneHour = chargeProfile({ ...inputs, elapsedHours: 1 });
  close(atOneHour.soc, 0.7);
  close(atOneHour.currentC, 0.5);
  const duringTaper = chargeProfile({ ...inputs, elapsedHours: 1.5 });
  close(duringTaper.soc, 0.905526689451797);
  close(duringTaper.currentC, 0.236183276370507);
  assert.deepEqual(chargeProfile({ ...inputs, elapsedHours: 4 }), { soc: 0.95, currentC: 0 });
  assert.deepEqual(chargeProfile({ ...inputs, rateC: 0, elapsedHours: 4 }), { soc: 0.2, currentC: 0 });
  close(chargeProfile({ startSoc: 0.9, rateC: 0.5, elapsedHours: 0 }).currentC, 0.25);
});

test('storage labs reconcile heat, electric delivery and a constrained recharge', () => {
  const water = { medium: 'water', massKg: 1000, temperatureSwingK: 30, holdRetention: 0.8 };
  const sensible = thermalStorage(water);
  close(sensible.storedKwh, 125400 / 3600);
  close(sensible.heatKwh, 100320 / 3600);
  close(sensible.electricityKwh, 30096 / 3600);
  const latent = thermalStorage({ ...water, medium: 'phase-change', temperatureSwingK: 0 });
  close(latent.storedKwh, 150000 / 3600);
  close(latent.electricityKwh, 10);
  assert.deepEqual(thermalStorage({ ...water, massKg: 0 }), { storedKwh: 0, heatKwh: 0, electricityKwh: 0 });
  assert.equal(thermalStorage({ ...water, holdRetention: 0 }).heatKwh, 0);

  const design = { inventoryKwh: 150, retention: 0.8, dischargeKw: 4, outageHours: 24, rechargeHours: 8 };
  const daily = storageDuty(design);
  close(daily.deliveredKwh, 96);
  close(daily.shortageKwh, 0);
  close(daily.endingKwh, 0);
  close(daily.refillGapKwh, 78);
  close(storageDuty({ ...design, dischargeKw: 3 }).shortageKwh, 24);
  close(storageDuty({ ...design, outageHours: 48 }).shortageKwh, 96);
  close(storageDuty({ ...design, rechargeHours: 24 }).refillGapKwh, 0);
  close(storageDuty({ ...design, rechargeHours: 0 }).refillGapKwh, 150);
  close(storageDuty({ ...design, inventoryKwh: 0 }).shortageKwh, 96);
  close(storageDuty({ ...design, outageHours: 0 }).shortageKwh, 0);
});

test('solar geometry matches equinox, mirrored solstice and polar night limits', () => {
  const equinox = { latitudeDeg: 45, declinationDeg: 0, solarHour: 12, tiltDeg: 45 };
  const noon = solarGeometry(equinox);
  close(noon.elevationDeg, 45);
  close(noon.horizontalBeam, Math.SQRT1_2);
  close(noon.tiltedBeam, 1);
  assert.equal(solarGeometry({ ...equinox, solarHour: 0 }).tiltedBeam, 0);
  assert.equal(solarGeometry({ ...equinox, solarHour: 6 }).tiltedBeam, 0);
  const north = solarGeometry({ ...equinox, declinationDeg: 23.4, tiltDeg: 21.6 });
  const south = solarGeometry({ ...equinox, latitudeDeg: -45, declinationDeg: -23.4, tiltDeg: 21.6 });
  close(north.elevationDeg, 68.4);
  close(north.tiltedBeam, 1);
  assert.deepEqual(north, south);
  const winter = solarGeometry({ ...equinox, latitudeDeg: 75, declinationDeg: -23.4 });
  close(winter.elevationDeg, -8.4);
  assert.equal(winter.tiltedBeam, 0);
});

test('PV power endpoints and interior peak match the synthetic analytic case', () => {
  const reference = pvCurve(1000, 25);
  assert.deepEqual(reference.point(0), { currentA: 10, powerW: 0 });
  assert.deepEqual(reference.point(40), { currentA: 0, powerW: 0 });
  close(reference.peakVoltageV, 30.3934274261);
  close(reference.peakPowerW, 270.163799343);
  assert.ok(reference.point(30.2).powerW < reference.peakPowerW);
  assert.ok(reference.point(30.6).powerW < reference.peakPowerW);
  close(pvCurve(500, 25).peakPowerW, 135.0818996715);
  close(pvCurve(1000, 75).openCircuitV, 34);
});

test('the electrical wind curve honours rated and cut-out regimes and the ideal ceiling', () => {
  for (const [speed, expected] of [[0, 0], [3, 0], [6, 800 / 9], [12, 800], [24.99, 800], [25, 0], [30, 0]]) {
    close(windPower(speed).electricalKw, expected);
  }
  close(windPower(12).incidentKw, 2078.16354035);
  close(windPower(12).betzKw, 1231.50432021, 1e-8);
  for (let speed = 0; speed <= 30; speed += 0.25) {
    const power = windPower(speed);
    assert.ok(power.electricalKw <= power.betzKw, speed);
  }
});

test('station reproduces exact-fraction candidate oracles across both traces', () => {
  // Expected values came from a separate rational-arithmetic ledger.
  const cases = [
    [8, 4, 12, 7.2, 23 / 3, 0, 23 / 3, 16 / 3],
    [8, 4, 24, 0.99, 0, 0, 0, 367 / 30],
    [10, 4, 24, 0, 6, 277 / 60, 6, 359 / 20],
    [8, 6, 24, 0, 29 / 6, 17 / 3, 323 / 54, 24],
  ];
  const feasible = [];
  for (const [pvKw, windKw, batteryKwh, shortage, curtailment, end, nominalCurtailment, nominalEnd] of cases) {
    const design = { ...defaultDesign, pvKw, windKw, batteryKwh };
    const nominal = stationDispatch(design);
    const stress = stationDispatch({ ...design, eveningOutage: true });
    close(nominal.demandKwh, 69);
    close(nominal.unservedKwh, 0);
    close(nominal.curtailedKwh, nominalCurtailment);
    close(nominal.endStoredKwh, nominalEnd);
    close(stress.unservedKwh, shortage);
    close(stress.curtailedKwh, curtailment);
    close(stress.endStoredKwh, end);
    if (stress.unservedKwh < 1e-9) {
      const installed = pvKw * 1000 + windKw * 1600 + batteryKwh * 400 + 2000;
      const embodied = pvKw * 500 + windKw * 700 + batteryKwh * 90 + 200;
      feasible.push([presentValue([installed, 1000, -500], 0.05), embodied]);
    }
  }
  assert.equal(feasible.length, 2);
  close(feasible[0][0], 28498.86621315193);
  close(feasible[1][0] - feasible[0][0], 1200);
  assert.deepEqual(feasible.map(([, inventory]) => inventory), [10160, 10560]);
});

test('dispatch respects both ledgers across capacity and scenario limits', () => {
  for (const pvKw of [0, 8, 12]) {
    for (const windKw of [0, 4, 8]) {
      for (const batteryKwh of [0, 1, 12, 30]) {
        for (const converterKw of [0, 1, 4, 8]) {
          for (const eveningOutage of [false, true]) {
            for (const shiftLoad of [false, true]) {
              const run = stationDispatch({ pvKw, windKw, batteryKwh, converterKw, eveningOutage, shiftLoad });
              let start = 0;
              for (const row of run.rows) {
                const served = row.demandKwh - row.unservedKwh;
                close(row.generationKwh + row.dischargeKwh, served + row.chargeKwh + row.curtailedKwh);
                close(start + row.chargeKwh - row.dischargeKwh - row.lostKwh, row.storedKwh);
                assert.ok(row.storedKwh >= 0 && row.storedKwh <= batteryKwh);
                assert.ok(row.chargeKwh >= 0 && row.dischargeKwh >= 0);
                assert.ok(row.chargeKwh <= converterKw * intervalHours);
                assert.ok(row.dischargeKwh <= converterKw * intervalHours);
                assert.equal(row.chargeKwh * row.dischargeKwh, 0);
                start = row.storedKwh;
              }
              close(run.demandKwh, 69);
              close(run.generationKwh, run.demandKwh - run.unservedKwh + run.curtailedKwh + run.lostKwh + run.endStoredKwh);
            }
          }
        }
      }
    }
  }
  const empty = stationDispatch({ ...defaultDesign, pvKw: 0, windKw: 0 });
  close(empty.unservedKwh, 69);
  close(empty.endStoredKwh, 0);
  const shift = stationDispatch({ ...defaultDesign, eveningOutage: true, shiftLoad: true });
  close(shift.unservedKwh, 4.2);
  close(shift.rows[4].demandKw, 4);
  close(shift.rows[6].demandKw, 2);
});

test('discounted generation and storage costs use the right delivered energy', () => {
  const cost = presentValue([1000, 110], 0.10);
  close(cost, 1100);
  close(cost / presentValue([0, 100], 0.10), 12.10);
  close(presentValue([1000, 165], 0.10) / presentValue([0, 80], 0.10), 15.8125);
});
