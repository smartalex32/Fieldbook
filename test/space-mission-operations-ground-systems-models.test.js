import assert from 'node:assert/strict';
import test from 'node:test';
import {
  activityLoad, bufferedMbit, deliveryBatch, deliveryHistory, guardCheck, modeCheck, recoveryHold, riverSurvey, temperature,
} from '../src/courses/space-mission-operations-ground-systems/labs/cases.js';
import {
  anomalyScenarios, hypotheses, batteryTemperatureDay, carrierToNoiseDensity, clockCorrelation, contactPlan, dailyAverageTemperatures,
  dailyVolume, decodePrimaryHeader, diagnose, eclipseMinutes, energyTimeline, findPasses, fitTrend, footprint,
  freeSpaceLoss, groundTrack, limitEvents, limitReport, look, mulberry32, orbitalPeriod, passLinkProfile, recorderTimeline,
  requestsConflict, scheduleRequests, scheduleStations, sequenceGaps, slantRange, stations, supportedRate, trackShift,
} from '../src/courses/space-mission-operations-ground-systems/labs/models.js';

// Witnesses were computed with an independent Python script before these models were written.
// See the plan's "Reference cases computed before implementation".
const near = (actual, expected, tolerance, label) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label ?? ''} expected ${expected} ± ${tolerance}, got ${actual}`);

test('orbit geometry matches the stated witnesses and limiting cases', () => {
  near(orbitalPeriod(600), 5801.2318, 1e-3, 'period');
  near(86400 / orbitalPeriod(600), 14.8934, 1e-4, 'orbits per day');
  near(trackShift(600).degrees, 24.1718, 1e-3, 'shift');
  near(trackShift(600).equatorKm, 2690.79, 0.05, 'shift km');
  const cases = [[0, 23.9335, 2830.859], [5, 19.4200, 2329.032], [10, 15.8247, 1932.257]];
  for (const [mask, lambda, rho] of cases) {
    near(footprint(600, mask).centralAngleDeg, lambda, 1e-3, `lambda ${mask}`);
    near(footprint(600, mask).slantRangeKm, rho, 1e-2, `rho ${mask}`);
  }
  near(slantRange(600, 90), 600, 1e-9, 'zenith range equals altitude');
  near(footprint(600, 90).centralAngleDeg, 0, 1e-9, 'footprint shrinks to a point at 90°');
  const [first] = groundTrack({ hours: 0.1 });
  near(first[0].latDeg, 0, 1e-9, 'starts on the equator');
  near(first[0].lonDeg, 0, 1e-9, 'starts at Greenwich');
});

test('propagated passes reproduce the independent 24 h contact counts', () => {
  const plan = contactPlan({ maskDeg: 5 });
  near(plan.byStation.highmoor.count, 11, 0); near(plan.byStation.highmoor.totalMin, 89.68, 0.02);
  near(plan.byStation.calder.count, 4, 0); near(plan.byStation.calder.totalMin, 37.32, 0.02);
  near(plan.byStation.southreach.count, 4, 0); near(plan.byStation.southreach.totalMin, 34.34, 0.02);
  const zero = findPasses(stations.highmoor, { maskDeg: 0 });
  const ten = findPasses(stations.highmoor, { maskDeg: 10 });
  assert.equal(zero.length, 11); near(zero.reduce((s, p) => s + p.durationS, 0) / 60, 123.22, 0.02);
  assert.equal(ten.length, 9); near(ten.reduce((s, p) => s + p.durationS, 0) / 60, 59.74, 0.02);
  const best = plan.byStation.highmoor.passes[9];
  near(best.start, 76227.1, 0.2); near(best.maxElevationDeg, 84.84, 0.05);
  // At the rise time the elevation equals the mask, and no pass is longer than an overhead pass.
  near(look(best.start, stations.highmoor).elevationDeg, 5, 1e-6, 'rise at mask');
  assert.ok(plan.passes.every(pass => pass.durationS < 2 * footprint(600, 5).centralAngleDeg / 360 * orbitalPeriod(600) + 30));
  assert.equal(findPasses(stations.highmoor, { maskDeg: 89 }).length, 0);
  const boundary = findPasses(stations.highmoor, { maskDeg: 5, durationS: 82306 }).at(-1);
  assert.equal(boundary.truncatedEnd, true);
  near(boundary.start, 82022.765, 1e-3);
  assert.equal(boundary.end, 82306);
  const equator = { id: 'equator', latDeg: 0, lonDeg: 0 };
  assert.equal(findPasses(equator, { maskDeg: 90, durationS: 60 }).length, 0);
  assert.deepEqual(findPasses(equator, { durationS: 60 }),
    [{ station: 'equator', start: 0, end: 60, durationS: 60, maxElevationDeg: 90, truncatedEnd: true }]);
  const clipped = findPasses(stations.highmoor, { durationS: best.start + 60 }).at(-1);
  near(clipped.start, best.start, 1e-6, 'clipped window retains rise');
  near(clipped.durationS, 60, 1e-6, 'clipped window ends at the horizon');
});

test('pass link volumes separate fixed and adaptive rate policies', () => {
  near(freeSpaceLoss(600, 8.2e9), 166.287, 1e-3); near(freeSpaceLoss(2329.03, 8.2e9), 178.068, 1e-3);
  near(carrierToNoiseDensity(600), 94.313, 1e-2); near(carrierToNoiseDensity(2329.03), 82.53, 1e-2);
  assert.equal(supportedRate(carrierToNoiseDensity(2329.03), { policy: 'fixed' }), 0, 'fixed rate fails at the 5° edge');
  assert.equal(supportedRate(carrierToNoiseDensity(600), { policy: 'fixed' }), 50e6);
  assert.equal(supportedRate(200), 150e6, 'adaptive rate is capped');
  assert.equal(supportedRate(50), 0, 'low carrier density falls below the minimum adaptive rate');
  assert.throws(() => freeSpaceLoss(0, 8.2e9), RangeError);
  const volumes = { fixed: [169.90, 169.85, 169.80], adaptive: [457.70, 403.34, 333.06] };
  for (const policy of ['fixed', 'adaptive']) [0, 5, 10].forEach((mask, k) =>
    near(dailyVolume('highmoor', { maskDeg: mask, policy }) / 1e9, volumes[policy][k], 0.1, `${policy} ${mask}`));
  const pass = findPasses(stations.highmoor)[0];
  const profile = passLinkProfile(pass, stations.highmoor, { policy: 'fixed' });
  assert.equal(profile.usableS, 0, 'a 9° pass carries nothing at the fixed rate');
  assert.ok(profile.samples.every(sample => Number.isFinite(sample.cn0)));
});

test('station scheduling policies match the exhaustive witness', () => {
  const at5 = policy => scheduleStations({ policy, turnaroundMin: 5 });
  assert.deepEqual(at5('priority').served, ['R2', 'R3', 'R6', 'R8', 'R10']);
  assert.equal(at5('priority').weightedValue, 100);
  assert.deepEqual(at5('earliest').served, ['R1', 'R3', 'R5', 'R6', 'R8', 'R9']);
  assert.equal(at5('earliest').weightedValue, 140);
  assert.deepEqual(at5('volume').served, ['R1', 'R4', 'R5', 'R7', 'R8', 'R9']);
  assert.equal(at5('volume').volumeGbit, 66);
  assert.deepEqual(at5('optimal').served, ['R1', 'R3', 'R5', 'R6', 'R8', 'R10']);
  assert.equal(at5('optimal').weightedValue, 142);
  assert.equal(scheduleStations({ policy: 'optimal', turnaroundMin: 0 }).weightedValue, 149);
  assert.equal(scheduleStations({ policy: 'optimal', turnaroundMin: 10 }).weightedValue, 122);
  for (const policy of ['priority', 'earliest', 'volume']) assert.ok(at5(policy).weightedValue <= at5('optimal').weightedValue);
  assert.throws(() => scheduleStations({ policy: 'missing' }), RangeError);
});

test('spare daily capacity cannot recover images lost before the first contact', () => {
  const passes = [1800, 23400, 45000, 66600].map(start => ({ start, end: start + 8 * 60 }));
  const day = recorderTimeline({ passes, initialGbit: 250, capacityGbit: 256, imagingRateBps: 20e6, downlinkRateBps: 90e6 });
  near(day.generatedGbit, 108, 1e-9); // 15 imaging sessions in this 24-hour window.
  near(day.downlinkedGbit, 172.8, 1e-9);
  near(day.lostGbit, 1.2, 1e-9);
  assert.ok(day.rows.some(row => row.t < passes[0].start && row.lostGbit > 0));
  // At 20 Mbit/s, the remaining 6 Gbit fills in 300 s. Resolve the next 10 s step on the graph.
  const firstLoss = day.profile.findIndex(row => row.lostGbit > 0);
  assert.deepEqual(day.profile[firstLoss - 1], { t: 1460, fillGbit: 256, lostGbit: 0 });
  assert.deepEqual(day.profile[firstLoss], { t: 1470, fillGbit: 256, lostGbit: 0.2 });
});

test('recorder fill balances generation, downlink and loss', () => {
  const all = recorderTimeline();
  near(all.generatedGbit, 540, 1e-6); near(all.peakGbit, 127.0, 0.01); near(all.endGbit, 15.0, 0.01); near(all.lostGbit, 0, 1e-9);
  const one = recorderTimeline({ stationIds: ['highmoor'] });
  near(one.peakGbit, 240.0, 0.01); near(one.endGbit, 40.0, 0.01);
  const full = recorderTimeline({ imagingMinPerOrbit: 10, downlinkRateBps: 150e6, stationIds: ['highmoor'] });
  near(full.peakGbit, 256, 1e-6); near(full.lostGbit, 104.5, 0.01);
  near(full.downlinkedGbit, 796.5, 0.01); near(full.endGbit, 39, 0.01);
  for (const run of [all, one, full]) near(40 + run.generatedGbit - run.downlinkedGbit - run.lostGbit, run.endGbit, 1e-6, 'conservation');
  const idle = recorderTimeline({ imagingMinPerOrbit: 0, stationIds: [] , initialGbit: 12 });
  near(idle.endGbit, 12, 1e-9, 'no imaging and no contact leaves the recorder unchanged');
  const imagingStart = 0.2 * orbitalPeriod(600);
  const concurrent = recorderTimeline({ capacityGbit: 40, passes: [{ start: imagingStart, end: imagingStart + 360 }] });
  const firstContact = concurrent.rows.find(row => row.contact && row.imaging);
  near(firstContact.fillGbit, 40, 1e-9, 'equal simultaneous flows hold at capacity');
  near(firstContact.lostGbit, 0, 1e-9, 'equal simultaneous flows do not overflow');
});

test('energy timeline reproduces eclipse geometry and the analytic battery check', () => {
  near(eclipseMinutes(600, 0), 35.488, 1e-3); near(eclipseMinutes(600, 30), 33.340, 1e-3);
  near(eclipseMinutes(600, 60), 19.215, 1e-3); assert.equal(eclipseMinutes(600, 70), 0);
  near(energyTimeline().minSoc, 0.81478, 1e-5, 'default eclipse including discharge efficiency');
  near(energyTimeline({ betaDeg: 0 }).minSoc, 0.80285, 1e-5);
  near(energyTimeline({ betaDeg: 0, imagingMin: 20, imagingPhase: 0.45 }).minSoc, 0.72877, 1e-5);
  near(energyTimeline({ power: { dischargeEfficiency: 1 } }).minSoc, 0.83330, 1e-5);
  assert.equal(energyTimeline({ betaDeg: 70 }).minSoc, 1);
  assert.equal(energyTimeline({ betaDeg: 0, imagingMin: 40, imagingPhase: 0.4, arrayW: 300 }).belowFloor, true);
});

test('energy balance wraps recurring loads, bounds charge and stops exactly at the requested horizon', () => {
  const periodHours = 5801.2318 / 3600;
  const wrapCases = [0.1, 0.9].map(imagingPhase => energyTimeline({
    arrayW: 0, betaDeg: 70, orbits: 1, imagingMin: 20, imagingPhase,
    power: { downlinkMin: 40 },
  }));
  const loadWh = 180 * periodHours + 120 * 20 / 60 + 90 * 40 / 60;
  for (const run of wrapCases) {
    near(run.endSoc, 1 - loadWh / (600 * 0.9), 1e-8);
    near(run.rows.at(-1).t, 5801.2318 / 60, 1e-6);
  }
  const highLoad = energyTimeline({ betaDeg: 0, imagingMin: 50, imagingPhase: 0.4, arrayW: 100, orbits: 5 });
  assert.equal(highLoad.depleted, true);
  assert.equal(highLoad.minSoc, 0);
  assert.equal(highLoad.endSoc, 0);
  assert.ok(highLoad.rows.every(row => row.soc >= 0 && row.soc <= 1));
  const demandWh = 5 * (180 * periodHours + 120 * 50 / 60 + 90 * 10 / 60 - 100 * (periodHours - 35.4877113 / 60));
  near(highLoad.unservedWh, demandWh - 600 * 0.9, 1e-5);
  const partial = energyTimeline({ orbits: 1.4 });
  near(partial.rows.at(-1).t, 1.4 * 5801.2318 / 60, 1e-6);
  assert.ok(partial.rows.every(row => row.t <= partial.rows.at(-1).t));
  assert.equal(energyTimeline({ orbits: 0 }).endSoc, 1);
  assert.throws(() => energyTimeline({ power: { capacityWh: 0 } }), RangeError);
  assert.throws(() => energyTimeline({ power: { dischargeEfficiency: 0 } }), RangeError);
});

test('space packet headers decode field by field and sequence gaps respect the wrap', () => {
  const header = decodePrimaryHeader('08 64 C0 2A 00 1F');
  assert.deepEqual([header.version, header.type, header.secondaryHeader, header.apid, header.segmentation, header.sequenceCount, header.dataFieldOctets, header.packetOctets],
    [0, 'telemetry', true, 100, 'unsegmented', 42, 32, 38]);
  const idle = decodePrimaryHeader('07FFC0000000');
  assert.equal(idle.apid, 2047); assert.equal(idle.idle, true); assert.equal(idle.dataFieldOctets, 1);
  assert.equal(decodePrimaryHeader('1864').ok, false);
  assert.equal(decodePrimaryHeader('ZZ 08 64 C0 2A 00 1F').ok, false);
  assert.equal(decodePrimaryHeader('08?64 C0 2A 00 1F').ok, false);
  assert.equal(decodePrimaryHeader('08 64 C0 2A 00 1F F').ok, false);
  assert.equal(decodePrimaryHeader('1864 4000 FFFF').type, 'telecommand');
  assert.equal(decodePrimaryHeader('1864 4000 FFFF').packetOctets, 65542);
  assert.deepEqual(sequenceGaps([16382, 16383, 0, 2]), { gaps: [{ after: 0, missing: 1, repeated: false }], missing: 1 });
  assert.equal(sequenceGaps([5, 5, 6]).gaps[0].repeated, true);
  assert.deepEqual(sequenceGaps([10, 9, 11]), {
    gaps: [{ after: 10, missing: 0, repeated: false, reordered: true }], missing: 0,
  });
  assert.throws(() => sequenceGaps([0, -2]), RangeError);
});

test('seeded noise and clock correlation match the Python mirror', () => {
  const random = mulberry32(1);
  near(random(), 0.6270739406, 1e-10); near(random(), 0.0027357212, 1e-10);
  const witnesses = [
    [true, 3, 2.9991, -0.0245, 14.4377, -0.1126], [true, 8, 3.0009, -0.0327, 29.2755, 0.0912], [true, 12, 3.0003, -0.0223, 28.4746, 0.0325],
    [false, 3, 2.8910, 7.7630, 685.6738, -3.3313], [false, 8, 2.9730, 7.3069, 1186.6285, 3.5810], [false, 12, 3.0038, 6.6513, 1211.5083, 7.2828],
  ];
  for (const [correctDelay, pairs, drift, offset, rms, error] of witnesses) {
    const fit = clockCorrelation({ correctDelay, pairs });
    near(fit.driftPpm, drift, 2e-4, 'drift'); near(fit.offsetMs, offset, 2e-4, 'offset');
    near(fit.rmsResidualUs, rms, 2e-3, 'rms'); near(fit.extrapolationErrorMs, error, 2e-4, 'error');
  }
});

test('limit persistence and trend projection match the seeded witnesses', () => {
  const day = batteryTemperatureDay();
  near(Math.max(...day), 31.3717, 1e-4);
  assert.deepEqual(limitEvents(day, 26, 1), [300, 900, 1107, 1154]);
  assert.deepEqual(limitEvents(day, 26, 0), [300, 900, 1107, 1154]);
  assert.deepEqual(limitEvents(day, 30, 2), [301]);
  assert.deepEqual(limitEvents(day, 26, 3), [1109, 1156]);
  assert.deepEqual(limitEvents(day, 30, 3), []);
  assert.deepEqual(limitEvents(day, 26, 5), [1111, 1158]);
  const strict = limitReport(day, { persistence: 1 });
  assert.equal(strict.falseAlarms, 4); assert.equal(strict.alarmDelayMin, 0);
  const tuned = limitReport(day, { persistence: 3 });
  assert.equal(tuned.falseAlarms, 0); assert.equal(tuned.alarmDelayMin, 2);
  assert.equal(limitReport(day, { persistence: 200 }).realDetected, false);
  const series = dailyAverageTemperatures();
  const fits = [[10, 0.07445, 0.01618, 91.32], [30, 0.06078, 0.00319, 99.43], [60, 0.05972, 0.00096, 100.34]];
  for (const [days, slope, se, crossing] of fits) {
    const fit = fitTrend(series, { days });
    near(fit.slope, slope, 1e-5); near(fit.slopeSe, se, 1e-5); near(fit.crossingDay, crossing, 0.01);
    assert.ok(fit.earliestDay < fit.crossingDay);
  }
  const shortFit = fitTrend(series, { days: 10, limit: 26 });
  near(shortFit.meanDay, 54.5, 0);
  near(shortFit.meanTemperature, 23.25883, 1e-5);
  near(shortFit.earliestDay, 80.16, 0.01);
  near(shortFit.latestDay, 119.64, 0.01);
  near(fitTrend(series, { days: 10, limit: 25 }).earliestDay, 70.80, 0.01);
  assert.equal(fitTrend(Array(10).fill(20)).status, 'no-upward-crossing');
  const exceeded = fitTrend(series, { days: 10, limit: 22 });
  assert.equal(exceeded.status, 'already-at-or-above');
  assert.equal(exceeded.crossingDay, null);
  assert.deepEqual(fitTrend([20, 21]), {
    status: 'insufficient-data', crossingDay: null, earliestDay: null, latestDay: null,
  });
});

test('orbit, link, schedule and trend models reject invalid domains', () => {
  for (const altitudeKm of [-1, 0, NaN, Infinity]) {
    assert.throws(() => orbitalPeriod(altitudeKm), RangeError);
  }
  assert.throws(() => freeSpaceLoss(600, Infinity), RangeError);
  assert.throws(() => requestsConflict(scheduleRequests[0], scheduleRequests[1], -5), RangeError);
  for (const policy of ['priority', 'optimal']) {
    assert.throws(() => scheduleStations({ policy, turnaroundMin: -5, requests: [] }), RangeError);
  }
  assert.throws(() => fitTrend([20, 21, 22], { days: NaN }), RangeError);
  assert.throws(() => fitTrend([20, 21, 22], { limit: Infinity }), RangeError);
  assert.throws(() => fitTrend([20, NaN, 22]), RangeError);
});

test('anomaly diagnosis removes inconsistent hypotheses and proposes the most discriminating test', () => {
  assert.deepEqual(diagnose({}), { consistent: ['transmitter', 'station', 'pointing', 'plan', 'battery'], nextTest: 'transmitter', split: 2 });
  assert.deepEqual(diagnose({ transmitter: true }).consistent, ['station', 'pointing', 'plan']);
  for (const { id, expects } of hypotheses) assert.deepEqual(diagnose(expects).consistent, [id]);
  assert.deepEqual(diagnose({ command: false }).consistent, ['plan']);
  assert.deepEqual(diagnose({ transmitter: true, attitude: false }).consistent, ['pointing']);
  assert.deepEqual(diagnose({ transmitter: true, attitude: false, sband: false }).consistent, []);
  assert.deepEqual(diagnose(anomalyScenarios.pointing).consistent, ['pointing']);
  assert.deepEqual(diagnose(anomalyScenarios.battery).consistent, ['battery']);
  assert.deepEqual(diagnose({ sband: false }).consistent, [], 'evidence no hypothesis predicts leaves none standing');
});

test('each map counts once, including a stored revision whose receipt was lost', () => {
  for (const late of [0, 1, 2, 10]) {
    const batch = deliveryBatch(late);
    assert.equal(batch.percentage, (10 - late) * 10);
    assert.equal(batch.hours.filter(hours => hours > 6).length, late);
  }
  assert.deepEqual(deliveryHistory(false, 'B'), { sends: ['B', 'B'], stored: 1 });
  assert.deepEqual(deliveryHistory(true, 'B'), { sends: ['B'], stored: 1 });
  for (const receipt of [true, false]) {
    assert.deepEqual(deliveryHistory(receipt, 'C'), { sends: ['B', 'C'], stored: 2 });
  }
});

test('a nine-minute pass buffers only after the outage and demand adds only during overlap', () => {
  assert.deepEqual([0, 4, 9].map(t => bufferedMbit(t)), [0, 0, 300]);
  assert.deepEqual([0, 4, 9].map(failure => bufferedMbit(9, failure)), [540, 300, 0]);
  for (let offset = 0; offset <= 8; offset++) {
    const { overlap, peak, watts } = activityLoad(offset);
    assert.equal(overlap, Math.max(0, 6 - offset));
    assert.equal(peak, offset < 6 ? 390 : 300);
    assert.equal(watts.reduce((a, b) => a + b), 16 * 180 + 6 * (90 + 120));
  }
});

test('quality, time since switch and active mode determine the temperature decision', () => {
  assert.equal(temperature(2731, false), null);
  assert.deepEqual([0, 2000, 2731, 4095].map(n => temperature(n)), [-40, 0, 14.62, 41.9]);
  for (const safe of [true, false]) {
    assert.equal(modeCheck(safe, 0).reading, 'Pending');
    assert.equal(modeCheck(safe, 1).wait, 9);
    assert.equal(modeCheck(safe, 9).reading, 'Pending');
    for (const t of [10, 15]) assert.equal(modeCheck(safe, t).reading, safe ? 'Caution' : 'Clear');
  }
});

test('approval cannot replace missing temperatures or stale evidence', () => {
  for (const charge of [70, 78, 79, 80, 90]) for (const passes of [0, 1, 2]) for (const approval of [true, false]) {
    assert.equal(recoveryHold(charge, passes, approval) === null, charge >= 80 && passes === 2 && approval);
  }
  assert.deepEqual(recoveryHold(78, 1, false), ['2 more percentage points of charge', 'one more good pass', 'approval']);
  assert.deepEqual(recoveryHold(80, 0, false), ['two consecutive good passes', 'approval']);
  for (const age of [0, 2, 3, 7, 10, null]) for (const plan of [true, false]) for (const station of [true, false]) {
    assert.equal(guardCheck(plan, station, age).eligible, plan && station && [0, 2].includes(age));
  }
});

test('only a four-minute strip covers the priority reach and meets the deadline', () => {
  for (let minutes = 1; minutes <= 6; minutes++) {
    const result = riverSurvey(minutes);
    assert.equal(result.data, 100 * 60 * minutes / 1000);
    assert.equal(result.covered, Math.min(4, minutes));
    assert.equal(result.reading, minutes < 4 ? 'Partial reach' : minutes > 4 ? 'Too large' : 'Fits and covers');
  }
});
