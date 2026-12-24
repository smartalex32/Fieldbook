import assert from 'node:assert/strict';
import test from 'node:test';
import { indexCatalog } from '../src/catalog/manifest.js';
import course from '../src/courses/renewable-energy-engineering/course.js';
import { engineShare, storageDuty, thermalStorage } from '../src/courses/renewable-energy-engineering/labs/storage-models.js';
import {
  chargeHours, chargeProfile, defaultDesign, intervalHours, presentValue, pvCurve, solarGeometry, stationDispatch, sunDirection, taperSoc, windPower,
} from '../src/courses/renewable-energy-engineering/labs/models.js';
import {
  agedPack, arrayDay, farmWakes, flowPlant, heatMachine, hydrogenChain, hydroPlant, loadDay, riverSplit, squareStore, tidalStream, unitCost, windSite,
} from '../src/courses/renewable-energy-engineering/labs/plant-models.js';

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
  close(duringTaper.soc, 1 - 0.21 * Math.exp(-0.32 / 0.42));
  close(duringTaper.currentC, 0.5 * Math.exp(-0.32 / 0.42));
  assert.deepEqual(chargeProfile({ ...inputs, elapsedHours: 4 }), { soc: 0.95, currentC: 0 });
  assert.deepEqual(chargeProfile({ ...inputs, rateC: 0, elapsedHours: 4 }), { soc: 0.2, currentC: 0 });
  close(chargeProfile({ startSoc: 0.9, rateC: 0.5, elapsedHours: 0 }).currentC, 0.5 * 0.1 / 0.21);
});

test('a higher charge rate starts its taper earlier and saves less than half the time', () => {
  // Measured by Kalk et al. (2024), Batteries 10, 267, p. 8.
  for (const [rateC, soc] of [[0.2, 0.95], [0.5, 0.79], [1, 0.63], [2, 0.29]]) close(taperSoc(rateC), soc);
  for (let rateC = 0.05; rateC < 1; rateC += 0.05) assert.ok(taperSoc(rateC + 0.05) <= taperSoc(rateC));
  const slow = chargeHours({ startSoc: 0.2, rateC: 0.5 });
  const fast = chargeHours({ startSoc: 0.2, rateC: 1 });
  close(slow, 1.18 + 0.42 * Math.log(4.2));
  close(fast, 0.43 + 0.37 * Math.log(7.4));
  assert.ok(fast > slow * 0.6 && fast < slow);
  for (const startSoc of [0.1, 0.5, 0.9]) for (const rateC of [0.1, 0.2, 0.35, 0.5, 1]) {
    const hours = chargeHours({ startSoc, rateC });
    assert.ok(chargeProfile({ startSoc, rateC, elapsedHours: hours - 1e-6 }).currentC > 0);
    close(chargeProfile({ startSoc, rateC, elapsedHours: hours + 1e-6 }).soc, 0.95);
  }
  assert.equal(chargeHours({ startSoc: 0.95, rateC: 1 }), 0);
  assert.equal(chargeHours({ startSoc: 0.2, rateC: 0 }), Infinity);
});

test('the Sun direction follows the time of day and the hemisphere', () => {
  const summer = { latitudeDeg: 45, declinationDeg: 23.4 };
  assert.equal(sunDirection({ ...summer, solarHour: 7 }), 'north-east');
  assert.equal(sunDirection({ ...summer, solarHour: 17 }), 'north-west');
  assert.equal(sunDirection({ ...summer, solarHour: 12 }), 'south');
  assert.equal(sunDirection({ latitudeDeg: -45, declinationDeg: -23.4, solarHour: 7 }), 'south-east');
  assert.equal(sunDirection({ latitudeDeg: 5, declinationDeg: 23.4, solarHour: 12 }), 'north');
});

test('storage labs reconcile heat, electric delivery and a constrained recharge', () => {
  const water = { medium: 'water', massKg: 1000, temperatureSwingK: 30, holdRetention: 0.8 };
  const sensible = thermalStorage(water);
  close(sensible.storedKwh, 125400 / 3600);
  close(sensible.heatKwh, 100320 / 3600);
  close(sensible.electricityKwh, 0.08 * 100320 / 3600);
  assert.ok(engineShare < 1 - 293.15 / 343.15);
  const latent = thermalStorage({ ...water, medium: 'phase-change', temperatureSwingK: 0 });
  close(latent.storedKwh, 150000 / 3600);
  close(latent.electricityKwh, 0.08 * 0.8 * 150000 / 3600);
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

test('new labs open on the worked answers in their lessons', () => {
  close(heatMachine({ mode: 'engine', hotK: 600, coldK: 300, quality: 0.7, inputKw: 100 }).workKw, 35);
  close(hydroPlant({ headM: 30, flowM3s: 2, volumeM3: 7200 }).energyKwh, 500.31);
  const high = riverSplit({ inflow: 3, bypass: 0.5, turbineMax: 2 });
  const low = riverSplit({ inflow: 0.8, bypass: 0.5, turbineMax: 2 });
  close(0.6 * high.turbine + 0.4 * low.turbine, 1.32);
  close(high.kept + high.turbine + high.spill, 3);
  assert.equal(riverSplit({ inflow: 0.8, bypass: 0.5, turbineMax: 2, turbineMin: 0.4 }).turbine, 0);
  close(agedPack({ nominalKwh: 70, retained: 0.75, window: 0.8 }).deliveredKwh, 37.8);
  const flow = flowPlant({ stackKw: 250, tankKwh: 2000, pumpKw: 12 });
  close(flow.netKw, 228);
  close(flow.netKwh, 1824);
  const hydrogen = hydrogenChain({ loadKw: 100, hours: 48, fuelCell: 0.5, retention: 0.9, electrolyser: 0.7 });
  close(hydrogen.tankKg, 320.32, 0.01);
  close(hydrogen.returned, 0.315);
  close(hydrogen.inputKwh * hydrogen.returned, 4800);
});

test('heat pumps and load days balance their energy', () => {
  const pump = heatMachine({ mode: 'pump', hotK: 318, coldK: 278, quality: 0.4, inputKw: 1 });
  close(pump.ideal, 7.95);
  close(pump.heatKw, pump.outdoorKw + 1);
  const day = loadDay({ baseKw: 2, processKw: 3, processHours: 3, untilHour: 14 });
  close(day.soFarKwh, 31);
  close(day.totalKwh, 57);
  close(day.peakKw, 5);
  close(loadDay({ baseKw: 2, processKw: 1.5, processHours: 6 }).totalKwh, 57);
});

test('inverter clipping loses less energy than the cut in rating', () => {
  const day = arrayDay({ panelKw: 8, inverterKw: 5, sky: 1 });
  close(day.possibleKwh, 8 * 0.96 * 24 / Math.PI, 1e-3);
  close(day.deliveredKwh + day.clippedKwh, day.possibleKwh);
  const smaller = arrayDay({ panelKw: 8, inverterKw: 4, sky: 1 });
  assert.ok(smaller.deliveredKwh / day.deliveredKwh > 0.8);
  close(arrayDay({ panelKw: 8, inverterKw: 8, sky: 1 }).clippedKwh, 0);
});

test('wind site sums a full distribution and farm wakes vanish when the wind misses the rows', () => {
  const site = windSite({ scale: 8.5, shape: 2 });
  close(site.bins.reduce((sum, bin) => sum + bin.share, 0), 1, 1e-6);
  close(site.meanSpeed, 8.5 * Math.sqrt(Math.PI) / 2, 0.02);
  assert.ok(site.meanKw > site.atMeanKw);
  const rows = farmWakes({ directionDeg: 0, spacing: 6 });
  close(rows.turbines[0].power, 1);
  close(rows.output, farmWakes({ directionDeg: 90, spacing: 6 }).output, 1e-9);
  assert.ok(farmWakes({ directionDeg: 20, spacing: 6 }).output > 0.99);
  assert.ok(farmWakes({ directionDeg: 0, spacing: 8 }).output > rows.output);
});

test('tides, pulses and discounting keep their limits', () => {
  const large = tidalStream({ springMps: 2.4, diameterM: 14, ratedKw: 250 });
  const small = tidalStream({ springMps: 2.4, diameterM: 14, ratedKw: 100 });
  assert.ok(small.meanKw < large.meanKw && small.meanKw / 100 > large.meanKw / 250);
  close(small.stillShare, large.stillShare);
  assert.equal(squareStore({ fullKj: 300, stopFraction: 0.5, pulseKw: 3.5, pulseSeconds: 60 }).enough, true);
  assert.equal(squareStore({ fullKj: 300, stopFraction: 0.6, pulseKw: 3.5, pulseSeconds: 60 }).enough, false);
  const project = { capital: 10000, upkeep: 200, yearlyKwh: 6000 };
  close(unitCost({ ...project, years: 20, rate: 0 }).perKwh, 14000 / 120000);
  const saved = rate => 1 - unitCost({ ...project, years: 20, rate }).perKwh / unitCost({ ...project, years: 10, rate }).perKwh;
  assert.ok(saved(0) > saved(0.1));
});
