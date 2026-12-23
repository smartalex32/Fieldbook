import assert from 'node:assert/strict';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { catalog as publishedCatalog } from '../src/courses.js';
import { learningRecordKey, readLearningRecords } from '../src/learning.js';
import definition from '../src/courses/edge-computing-iot-architecture/course.js';
import {
  affineQuantize, availability, defaultPlacement, drainSeconds, filterSeries, flashLifetime, gatewayPower,
  hydrograph, inferenceEstimate, latencyComparison, latencyCurve, latencyPhases, mergeStrategies, nodeEnergy, ntpOffset,
  outagePlan, placementPlan, quantizeWeight, reconcile, replicaAt, sampleWeights, thresholdCounts, transmissionSeconds,
} from '../src/courses/edge-computing-iot-architecture/labs/models.js';
import { diagrams } from '../src/courses/edge-computing-iot-architecture/content/diagrams.js';
import { exchange, radioPerHour } from '../src/courses/edge-computing-iot-architecture/labs/exchange-model.js';
import { admission, healthView, monthlyCosts, slotState } from '../src/courses/edge-computing-iot-architecture/labs/fleet-model.js';
import { clockExchange, contactPlan, spoolContents, uploadState } from '../src/courses/edge-computing-iot-architecture/labs/recovery-model.js';
import { windowState } from '../src/courses/edge-computing-iot-architecture/labs/window-model.js';
import { releaseCases, rolloutStrategies, simulateRollout } from '../src/courses/edge-computing-iot-architecture/labs/ota-model.js';

const close = (actual, expected, tolerance, label) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label ?? ''} expected ${expected} ± ${tolerance}, got ${actual}`);

test('latency model matches the hand-calculated crossover and M/M/1 wait', () => {
  const idle = latencyComparison({ payloadKb: 120, linkKbps: 1000, rttMs: 120, background: 0, localMs: 800, cloudMs: 50 });
  close(idle.transmit, 0.96, 1e-12, 'transmission');
  close(idle.remote, 1.13, 1e-12, 'remote');
  assert.equal(idle.faster, 'local');
  close(idle.crossoverKbps, 960 / 0.63, 0.1, 'crossover');
  const busy = latencyComparison({ payloadKb: 120, linkKbps: 1000, rttMs: 120, background: 0.5, localMs: 800, cloudMs: 50 });
  close(busy.wait, 0.96, 1e-12, 'wait at rho 0.5');
  close(busy.crossoverKbps, 2 * 960 / 0.63, 0.1, 'busy crossover');
  // At the crossover rate the two paths take the same time.
  const at = latencyComparison({ payloadKb: 120, linkKbps: idle.crossoverKbps, rttMs: 120, localMs: 800, cloudMs: 50 });
  close(at.remote, at.local, 1e-4, 'equal at crossover');
  // A gateway faster than the round trip alone never loses, so no crossover exists.
  assert.equal(latencyComparison({ localMs: 100, rttMs: 120 }).crossoverKbps, null);
  assert.equal(transmissionSeconds(1000, 0), Infinity);
  assert.equal(latencyComparison({ linkKbps: 0 }).remote, null);
  assert.equal(latencyComparison({ linkKbps: 0 }).wait, null);
  const saturated = latencyComparison({ background: 1 });
  assert.equal(saturated.saturated, true);
  assert.equal(saturated.remote, null);
  assert.equal(saturated.crossoverKbps, null);
  assert.equal(latencyComparison({ payloadKb: 0 }).crossoverKbps, null);
  assert.ok(latencyCurve({}).every(point => Number.isFinite(point.remote)));
  assert.ok(latencyCurve({ background: 1 }).every(point => point.remote === null));
});

test('placement reports deadlines, offline behaviour and backhaul volume for the basin', () => {
  const base = placementPlan();
  const byId = Object.fromEntries(base.rows.map(row => [row.id, row]));
  assert.equal(byId.trigger.meets, true);
  assert.equal(byId.trigger.offline, 'continues');
  assert.equal(byId.smoke.bytesPerDay, 6_336_000);
  assert.equal(byId.aggregate.offline, 'deferred');
  assert.equal(byId.forecast.offline, 'stale');
  const moved = placementPlan({ placement: { ...defaultPlacement, trigger: 'gateway', smoke: 'cloud' } });
  const movedById = Object.fromEntries(moved.rows.map(row => [row.id, row]));
  close(movedById.trigger.latency, 6.005, 1e-9, 'trigger via gateway');
  assert.equal(movedById.trigger.meets, false);
  assert.equal(movedById.smoke.bytesPerDay, 345_600_000);
  assert.equal(movedById.smoke.offline, 'waits');
  close(moved.capacity, 10_800_000_000, 1, 'link capacity per day');
  close(movedById.smoke.bytesPerDay / moved.capacity, 0.032, 1e-4, 'smoke utilisation');
  const impossible = placementPlan({ placement: { ...defaultPlacement, forecast: 'gateway', smoke: 'device' } });
  assert.ok(impossible.rows.filter(row => !row.feasible).length === 2);
  assert.ok(impossible.rows.every(row => row.feasible || row.reason));
  const slow = placementPlan({ placement: { ...defaultPlacement, smoke: 'cloud' }, linkKbps: 32 });
  assert.ok(slow.utilisation > 1, 'a 32 kbit/s link cannot carry raw images');
  close(placementPlan({ pricePerGb: 8 }).monthlyCost, base.bytesPerDay * 30 / 1e9 * 8, 1e-9, 'monthly cost');
});

test('filtering bounds deadband error, honours heartbeats and shows mean aggregation hiding the peak', () => {
  const series = hydrograph();
  assert.equal(series.length, 1440);
  assert.deepEqual(series, hydrograph(), 'seeded series is reproducible');
  const all = filterSeries({ policy: 'all' });
  assert.equal(all.messages, 1440);
  assert.equal(all.maxError, 0);
  for (const deadband of [1, 2, 5, 20, 50]) {
    const result = filterSeries({ policy: 'deadband', deadband, heartbeat: 60 });
    assert.ok(result.maxError < deadband, `hold error stays below ${deadband} mm`);
    assert.ok(result.messages >= 24, 'heartbeat sends at least once an hour');
    const gaps = result.sent.slice(1).map((item, index) => item.minute - result.sent[index].minute);
    assert.ok(gaps.every(gap => gap <= 60));
  }
  assert.equal(filterSeries({ policy: 'deadband', deadband: 0 }).messages, 1440);
  const meanOnly = filterSeries({ policy: 'window', window: 15, includeMax: false });
  const withMax = filterSeries({ policy: 'window', window: 15, includeMax: true });
  assert.equal(meanOnly.messages, 96);
  assert.ok(meanOnly.peakError > 10, 'a 15-minute mean understates the peak');
  assert.equal(withMax.peakError, 0);
  assert.equal(withMax.bytes, 96 * 40);
});

test('resource budgets reproduce the node, gateway and flash witnesses', () => {
  const normal = nodeEnergy();
  // Over 300 s there are five 0.5 s readings, one 0.4 s transmission and one 0.2 s receive window.
  const normalCurrent = (5 * 0.5 * 8 + 0.4 * 40 + 0.2 * 12 + 296.9 * 0.01) / 300;
  const stormCurrent = (6 * 0.5 * 8 + 0.4 * 40 + 0.2 * 12 + 56.4 * 0.01) / 60;
  close(normal.average, normalCurrent, 1e-9, 'average current');
  close(normal.normal.sleep, 296.9 * 0.01 / 300, 1e-12, 'normal sleep contribution');
  close(normal.storm.sleep, 56.4 * 0.01 / 60, 1e-12, 'storm sleep contribution');
  close(normal.years, 8.6, 0.01, 'normal life');
  close(nodeEnergy({ stormShare: 1 }).average, stormCurrent, 1e-9, 'storm current');
  close(nodeEnergy({ stormShare: 1 }).years, 1.655, 0.01, 'storm life');
  assert.throws(() => nodeEnergy({ sampleSeconds: 1, uplinkSeconds: 1 }), RangeError);
  const mixed = nodeEnergy({ stormShare: 0.25 });
  close(mixed.average, 0.75 * normalCurrent + 0.25 * stormCurrent, 1e-9, 'weighted current');
  const solar = gatewayPower();
  close(solar.generationWh, 135, 1e-9, 'generation');
  close(solar.loadWh, (6 + 3.22 * 60 / 3600) * 24, 1e-9, 'load');
  close(solar.balanceWh, -10.288, 1e-3, 'deficit');
  close(solar.autonomyDays, 600 / solar.loadWh, 1e-9, 'autonomy');
  assert.ok(solar.daysToEmpty > 50);
  assert.equal(gatewayPower({ panelW: 120 }).daysToEmpty, null);
  assert.equal(gatewayPower({ baseW: 0, modemW: 0, inferencesPerHour: 0 }).autonomyDays, null);
  close(flashLifetime().years, 5000 / 365.25, 1e-12, 'flash at 2 GB/day');
  close(flashLifetime({ writeGbPerDay: 20 }).years, 1.37, 0.01, 'flash at 20 GB/day');
  assert.equal(flashLifetime({ writeGbPerDay: 0 }).days, null);
});

test('latency phases add up to the cloud path', () => {
  const options = { payloadKb: 120, linkKbps: 1000, rttMs: 120, background: 0.5, localMs: 800, cloudMs: 50 };
  const phases = latencyPhases(options);
  assert.deepEqual(phases.map(([name]) => name), ['wait', 'send', 'travel', 'compute', 'return']);
  close(phases.at(-1)[2], latencyComparison(options).remote, 1e-9, 'end of the last phase');
  assert.deepEqual(latencyPhases({ ...options, background: 1 }), []);
});

test('one weight rounds to the lesson code and an outlier widens the steps', () => {
  const map = affineQuantize(sampleWeights, 8);
  const stored = quantizeWeight(0.5, map, 8);
  assert.equal(stored.code, 166);
  close(stored.restored, 0.50196, 1e-5, 'restored weight');
  assert.ok(affineQuantize([...sampleWeights, 6], 8).scale > 3 * map.scale);
});

test('alert thresholds trade missed smoke against false alerts', () => {
  const { found, falseAlerts, recall, precision } = thresholdCounts(5);
  assert.deepEqual([found, falseAlerts, recall, precision], [36, 24, 0.9, 0.6]);
  assert.equal(thresholdCounts(4).found, 38);
  assert.equal(thresholdCounts(0).alerts, 1000);
  assert.equal(thresholdCounts(10).precision, null);
  assert.throws(() => thresholdCounts(0.5), RangeError);
});

test('stream windows drop, correct or wait for the late reading', () => {
  const first = settings => windowState({ now: 36, wait: 2, policy: 'drop', ...settings }).windows[0];
  close(first({}).rate, 16 / 3, 1e-9, 'rate without the 13:24 reading');
  assert.equal(first({}).late.length, 1);
  assert.equal(first({ policy: 'correct' }).rate, 8);
  assert.equal(first({ policy: 'correct' }).revised, true);
  assert.equal(first({ wait: 4 }).late.length, 1);
  assert.equal(first({ wait: 5 }).late.length, 0);
  assert.equal(windowState({ now: 20, wait: 2, policy: 'drop' }).watermark, null);
  assert.throws(() => windowState({ now: 20, wait: 2, policy: 'other' }), RangeError);
});

test('a sleeping node repeats with doubling waits and gives up after five tries', () => {
  assert.equal(exchange({ mode: 'once', lost: 1 }).knows, false);
  close(exchange({ mode: 'receipt', lost: 1 }).radioSeconds, 1.7, 1e-9, 'one lost try');
  const failed = exchange({ mode: 'receipt', lost: 5 });
  assert.deepEqual(failed.tries.map(attempt => attempt.at), [0, 2, 6, 14, 30]);
  assert.equal(failed.delivered, false);
  assert.equal(failed.finish, 62);
  const hour = radioPerHour({ mode: 'connection', lost: 0, readingsPerHour: 12 });
  close(hour.readings, 12 * 0.7, 1e-9, 'readings');
  close(hour.keepAlives, 48 * 0.7, 1e-9, 'keep-alives');
  assert.throws(() => exchange({ mode: 'receipt', lost: 6 }), RangeError);
});

test('lab models reject invalid inputs at the boundary', () => {
  for (const settings of [{ payloadKb: -10 }, { linkKbps: -1 }, { background: NaN }, { rttMs: Infinity }]) {
    assert.throws(() => latencyComparison(settings), RangeError);
  }
  for (const settings of [{ sampleSeconds: -5 }, { stormUplinkSeconds: 0 }, { stormShare: NaN }, { stormShare: 1.1 }, { capacityMah: Infinity }]) {
    assert.throws(() => nodeEnergy(settings), RangeError);
  }
  for (const settings of [{ panelW: -10 }, { depth: 1.1 }, { sunHours: Infinity }, { inferenceJ: NaN }]) {
    assert.throws(() => gatewayPower(settings), RangeError);
  }
  assert.throws(() => flashLifetime({ writeGbPerDay: -2 }), RangeError);
  assert.throws(() => flashLifetime({ amplification: 0 }), RangeError);
  assert.throws(() => flashLifetime({ ratingTb: Infinity }), RangeError);
  for (const settings of [{ strategy: 'unknown' }, { release: 'unknown' }, { stage: 3.5 }, { approvedWaves: -1 }, { rollback: 'false' }]) {
    assert.throws(() => simulateRollout(settings), RangeError);
  }
});

test('inference estimates follow the roofline rule and quantization error stays within half a step', () => {
  const fp32 = inferenceEstimate({ precision: 'fp32', device: 'cpu' });
  assert.equal(fp32.weightBytes, 14e6);
  close(fp32.latencyMs, 805, 1e-9, 'CPU FP32');
  const int8 = inferenceEstimate({ precision: 'int8', device: 'cpu' });
  assert.equal(int8.weightBytes, 3.5e6);
  close(int8.latencyMs, 1.6e9 / 6e9 * 1000 + 5, 1e-9, 'CPU INT8');
  assert.ok(fp32.latencyMs / int8.latencyMs < 4, 'a quarter of the bytes is not a quarter of the time');
  close(inferenceEstimate({ precision: 'int8', device: 'npu' }).latencyMs, 9, 1e-9, 'NPU INT8');
  assert.equal(inferenceEstimate({ precision: 'fp32', device: 'npu' }).supported, false);
  const memoryBound = inferenceEstimate({ precision: 'int8', device: 'npu', parameters: 60e6, operations: 1e9 });
  assert.equal(memoryBound.bound, 'memory');
  assert.equal(inferenceEstimate({ parameters: 600e6, precision: 'fp32', memoryBudgetMb: 512 }).fits, false);
  const q8 = affineQuantize(sampleWeights, 8);
  close(q8.scale, 2 / 255, 1e-12, 'scale');
  assert.equal(q8.zero, 102);
  assert.ok(q8.maxError <= q8.bound + 1e-12);
  close(q8.restored[q8.quantized.indexOf(q8.zero)] ?? 0, 0, 1e-12, 'zero is exact');
  const q4 = affineQuantize(sampleWeights, 4);
  assert.ok(q4.rms > q8.rms * 10, 'four bits are much coarser');
  assert.deepEqual(affineQuantize([0, 0, 0]).restored, [0, 0, 0]);
  assert.throws(() => affineQuantize([]), RangeError);
  assert.throws(() => affineQuantize([-1, 1], 0), RangeError);
  assert.throws(() => inferenceEstimate({ device: 'gpu' }), RangeError);
});

test('outage spool reproduces fill, loss, drain and priority delivery witnesses', () => {
  const plan = outagePlan({ outageHours: 12, spoolMb: 64, linkKbps: 256, overflow: 'newest', order: 'priority' });
  close(plan.totalRate, 2004.8556, 1e-4, 'arrival rate');
  close(plan.fillSeconds, 31_922.5, 0.1, 'fill time');
  close(plan.lostBytes, 22_609_760, 1, 'lost bytes');
  close(plan.drainSeconds, 2133.7, 0.1, 'drain time');
  close(plan.urgentSeconds, 4.84, 0.01, 'priority delivery');
  const oldest = outagePlan({ outageHours: 12, spoolMb: 64, linkKbps: 256, overflow: 'oldest' });
  close(oldest.storedBytes, plan.storedBytes, 1e-7, 'same bytes in a steady data mix');
  close(outagePlan({ order: 'fifo' }).urgentSeconds, 2000, 1e-9, 'FIFO delivery');
  const evict = outagePlan({ overflow: 'images' });
  assert.equal(evict.lost.reading, 0);
  assert.equal(evict.lost.alert, 0);
  close(evict.lost.image, 22_609_760, 1, 'images absorb the loss');
  close(plan.retainedWindows.image[1], plan.fillSeconds / 3600, 1e-10, 'drop newest preserves the early interval');
  close(oldest.retainedWindows.image[0], 12 - plan.fillSeconds / 3600, 1e-10, 'drop oldest preserves the most recent interval');
  assert.equal(oldest.retainedWindows.image[1], 12);
  assert.deepEqual(evict.retainedWindows.reading, [0, 12]);
  assert.deepEqual(evict.retainedWindows.alert, [0, 12]);
  close(evict.retainedWindows.image[0], 3.1402, 0.001, 'image-first retains the recent images');
  const long = outagePlan({ outageHours: 60 });
  assert.ok(long.samples.some(sample => sample.hour === 60), 'plot includes reconnect even after long outages');
  assert.ok(long.samples.at(-1).backlog < 1e-6);
  const short = outagePlan({ outageHours: 2 });
  assert.equal(short.lostBytes, 0);
  assert.equal(short.fillSeconds, null);
  assert.equal(outagePlan({ linkKbps: 16 }).drainSeconds, null, 'a link slower than arrivals never drains');
  const disconnectedEmpty = outagePlan({ outageHours: 0, linkKbps: 0 });
  assert.equal(disconnectedEmpty.drainSeconds, 0);
  assert.equal(disconnectedEmpty.urgentSeconds, 0);
  assert.equal(disconnectedEmpty.storedBytes, 0);
  assert.equal(disconnectedEmpty.lostBytes, 0);
  assert.ok(Object.values(outagePlan({ spoolMb: 0 }).retainedWindows).every(window => window === null));
  assert.ok(plan.samples.some(sample => sample.hour === 12));
  assert.ok(plan.samples.some(sample => Math.abs(sample.hour - (12 + plan.drainSeconds / 3600)) < 1e-10 && sample.backlog < 1e-6));
  assert.ok(outagePlan({ linkKbps: 0 }).samples.every(sample => Number.isFinite(sample.backlog)));
  const extended = outagePlan({ outageHours: 60 });
  assert.ok(extended.samples.some(sample => sample.hour === 60 && sample.backlog > 0));
  assert.ok(extended.samples.some(sample => sample.hour > 60 && sample.backlog === 0));
  close(drainSeconds(2_592_000 * 200, 1000, 120 * 200), 5132.7, 0.1, 'Messaging course witness (about 5,133 s)');
});

test('reconciliation strategies lose, hold or merge the partition edits as planned', () => {
  const record = reconcile({ strategy: 'record-lww' });
  assert.equal(record.merged.winner, 'cloud');
  assert.equal(record.merged.count, 10_040);
  assert.deepEqual(record.lostFlags, ['sensor-cleaned']);
  assert.equal(reconcile({ strategy: 'record-lww', skewMinutes: 10 }).merged.winner, 'gateway');
  const field = reconcile({ strategy: 'field-lww', skewMinutes: 60 });
  assert.equal(field.merged.offset, 12);
  assert.equal(field.merged.count, 10_360);
  assert.deepEqual(field.lostFlags, ['icing', 'turbidity-spike']);
  assert.equal(reconcile({ strategy: 'field-lww', skewMinutes: -60 }).merged.offset, 9);
  const vector = reconcile({ strategy: 'version-vector' });
  assert.deepEqual(vector.conflicts, ['offset', 'flags', 'count']);
  assert.equal(vector.converged, false);
  for (const skew of [-60, 0, 60]) {
    const crdt = reconcile({ strategy: 'crdt', skewMinutes: skew });
    assert.equal(crdt.merged.count, 10_400);
    assert.equal(crdt.countError, 0);
    assert.deepEqual(crdt.merged.flags, ['icing', 'sensor-cleaned', 'turbidity-spike']);
    assert.deepEqual(crdt.merged.offsetSiblings, [12, 9]);
    assert.equal(crdt.merged.offset, 12);
    assert.deepEqual(crdt.expected.preservedFlags, crdt.merged.flags);
  }
  assert.equal(Object.keys(mergeStrategies).length, 4);
  assert.throws(() => reconcile({ strategy: 'unknown' }), RangeError);
});

test('worked-example helpers match RFC 5905 and availability arithmetic', () => {
  const sample = ntpOffset({ t1: 0, t2: 2400.06, t3: 2400.07, t4: 0.13 });
  close(sample.offset, 2400, 1e-9, 'offset');
  close(sample.delay, 0.12, 1e-9, 'delay');
  close(availability(97, 3), 0.97, 1e-12, 'availability');
  assert.throws(() => availability(0, 0), RangeError);
});

test('staged updates contain cold-boot regressions and keep every device accounted for', () => {
  const staged = simulateRollout({ stage: 3, release: 'cold-boot' });
  assert.equal(staged.updated, 9);
  assert.equal(staged.recovered, 1);
  assert.equal(staged.held, 190);
  assert.equal(staged.degraded, 0);
  assert.equal(staged.halted, true);
  const all = simulateRollout({ stage: 1, release: 'cold-boot', strategy: 'all', rollback: false });
  assert.equal(all.updated, 180);
  assert.equal(all.degraded, 20);
  assert.equal(all.held, 0);
  for (const strategy of Object.keys(rolloutStrategies)) {
    for (const release of Object.keys(releaseCases)) {
      for (const stage of [0, 1, 2, 3]) {
        const result = simulateRollout({ stage, strategy, release });
        assert.equal(result.updated + result.held + result.recovered + result.rejected + result.degraded, 200);
      }
    }
  }
});

test('the update gate rejects ineligible packages and manual advancement requires approval', () => {
  const bad = simulateRollout({ stage: 3, release: 'rejected' });
  assert.equal(bad.rejected, 10);
  assert.equal(bad.held, 190);
  assert.equal(bad.updated, 0);
  assert.equal(simulateRollout({ stage: 0 }).held, 200);
  assert.equal(simulateRollout({ stage: 3 }).updated, 200);
  assert.equal(simulateRollout({ stage: 3, strategy: 'manual' }).updated, 10);
  assert.equal(simulateRollout({ stage: 3, strategy: 'manual', approvedWaves: 1 }).updated, 60);
  assert.equal(simulateRollout({ stage: 3, strategy: 'manual', approvedWaves: 2 }).updated, 200);
});

test('the spool view keeps, loses and sends the hours that the outage plan reports', () => {
  const settings = { outageHours: 12, spoolMb: 64, linkKbps: 256, overflow: 'newest', order: 'priority' };
  const atReturn = spoolContents(settings);
  close(atReturn.image.to, 8.8674, 1e-3, 'last hour kept');
  assert.equal(atReturn.image.sent, 0);
  close(spoolContents(settings, { hour: 4 }).backlog, 4 * 3600 * 2004.8556, 1, 'level after four hours');
  // Priority clears the readings within five seconds and has barely touched the images.
  const urgent = spoolContents(settings, { after: 5 });
  assert.equal(urgent.urgent.sent, urgent.urgent.to);
  assert.ok(urgent.image.sent < 0.1);
  // Oldest first reaches the last saved reading after 64 MB / 32,000 B/s.
  const oldest = { ...settings, order: 'fifo' };
  assert.ok(spoolContents(oldest, { after: 1990 }).urgent.sent < atReturn.urgent.to);
  close(spoolContents(oldest, { after: 2000 }).urgent.sent, atReturn.urgent.to, 1e-9, 'all outage records sent');
  assert.ok(spoolContents(settings, { after: 2134 }).backlog < 1);
  const imagesFirst = { ...oldest, overflow: 'images' };
  close(spoolContents(imagesFirst, { after: 2000 }).image.sent, 12, 1e-6, 'images-first in arrival order');
  const slow = spoolContents({ ...settings, spoolMb: 256, linkKbps: 16 }, { after: 3600 });
  assert.ok(slow.backlog > slow.plan.storedBytes, 'a slow link lets the store grow');
});

test('contacts empty the store only when they carry more than arrives', () => {
  const settings = { backlogMb: 20, contactMinutes: 10, setupMinutes: 2, rateKBps: 20, arrivalMb: 0 };
  close(contactPlan({ ...settings, contactMinutes: 12 }).perContactMb, 12, 1e-12, 'practice answer');
  assert.equal(contactPlan(settings).clearedAt, 3);
  assert.equal(contactPlan({ ...settings, arrivalMb: 9.6 }).shrinks, false);
  assert.equal(contactPlan({ ...settings, setupMinutes: 12 }).perContactMb, 0);
  assert.throws(() => contactPlan({ ...settings, rateKBps: NaN }), RangeError);
});

test('unequal delays shift the clock estimate by half of their difference', () => {
  close(clockExchange({ ahead: 4, out: 1.8, back: 1.8 }).error, 0, 1e-12, 'equal delays');
  close(clockExchange({ ahead: -4, out: 1.4, back: 0.4 }).offset, -3.5, 1e-12, 'slow way out');
  close(clockExchange({ ahead: 0, out: 0.2, back: 1.8 }).error, -0.8, 1e-12, 'slow way back');
  close(clockExchange({ ahead: 7, out: 0.5, back: 0.3 }).delay, 0.8, 1e-12, 'round trip');
  assert.throws(() => clockExchange({ ahead: 0, out: -1, back: 0 }), RangeError);
});

test('an upload keeps its cursor at the gap and stores each repeat once', () => {
  const ok = count => Array(count).fill('arrives');
  const gap = uploadState([...ok(5), 'lost', 'silent', ...ok(3)]);
  assert.equal(gap.cursor, 850);
  assert.deepEqual([gap.stored.size, gap.confirmed.size, gap.next], [9, 8, 5]);
  const filled = uploadState([...ok(5), 'lost', 'silent', ...ok(4)]);
  assert.deepEqual([filled.cursor, filled.repeats, filled.next], [900, 0, 6]);
  const done = uploadState([...ok(5), 'lost', 'silent', ...ok(5)]);
  assert.deepEqual([done.stored.size, done.repeats, done.next], [10, 1, null]);
  assert.throws(() => uploadState(['other']), RangeError);
});

test('admission stops at the first failed check', () => {
  assert.equal(admission({ visitor: 'current', cluster: 3 }).admitted, true);
  assert.deepEqual(['stranger', 'copy', 'retired', 'current'].map(visitor => admission({ visitor, cluster: 4 }).stop), [0, 1, 2, 3]);
  assert.throws(() => admission({ visitor: 'current', cluster: 5 }), RangeError);
});

test('stale signals separate a silent node from a lost gateway or backhaul', () => {
  const view = fault => healthView({ fault, minutes: 90, limit: 30 });
  assert.deepEqual(view('node').looksLike, ['node']);
  assert.deepEqual(view('gateway').looksLike, ['gateway', 'backhaul']);
  assert.deepEqual(view('gateway').ages, view('backhaul').ages);
  assert.deepEqual(healthView({ fault: 'node', minutes: 10, limit: 30 }).looksLike, ['none']);
  assert.throws(() => healthView({ fault: 'node', minutes: 10, limit: 0 }), RangeError);
});

test('two firmware slots always leave an approved version', () => {
  const at = settings => slotState({ release: 'healthy', recovery: true, powerCut: false, step: 4, ...settings });
  assert.deepEqual([at({}).starts, at({}).b.state], ['B', 'approved']);
  assert.deepEqual([at({ release: 'cold-boot' }).starts, at({ release: 'cold-boot' }).stuck], ['A', false]);
  assert.equal(at({ release: 'cold-boot', recovery: false }).stuck, true);
  assert.deepEqual([at({ release: 'rejected', step: 2 }).starts, at({ release: 'rejected', step: 2 }).last], ['A', 2]);
  for (const step of [0, 1, 2]) assert.equal(at({ step, powerCut: true }).starts, 'A');
  assert.throws(() => at({ step: 5 }), RangeError);
});

test('monthly costs reproduce the worked break-even price', () => {
  const costs = monthlyCosts({ price: 8, upfront: 600, months: 36, support: 20 });
  close(costs.breakEven, 3.6026, 1e-4, 'break-even');
  close(costs.cloud - costs.local, 81.42 - 36.67, 0.01, 'saving at 8 units');
  const even = monthlyCosts({ price: costs.breakEven, upfront: 600, months: 36, support: 20 });
  close(even.cloud, even.local, 1e-9, 'equal at break-even');
  assert.throws(() => monthlyCosts({ price: 8, upfront: 600, months: 0, support: 20 }), RangeError);
});

test('each copy shows only its own edits before the link returns', () => {
  assert.deepEqual([replicaAt('gateway', 0).edits, replicaAt('cloud', 0).edits], [0, 0]);
  assert.deepEqual([replicaAt('gateway', 70).offset, replicaAt('cloud', 70).offset], [12, 9]);
  assert.deepEqual([replicaAt('gateway', 100).count, replicaAt('cloud', 100).count], [360, 40]);
});

test('course manifest matches the plan and every practice has a reachable review', () => {
  const catalog = createCatalog([definition]);
  const course = catalog.coursesById.get(definition.id);
  const base = '#course/' + definition.id;
  const units = definition.curriculum.flatMap(group => group.units);
  assert.deepEqual(units.map(unit => unit.id), [
    'computing-tiers', 'placement', 'edge-data', 'edge-ai', 'field-protocols',
    'offline-first', 'synchronization', 'device-trust', 'fleet-operations', 'edge-systems',
  ]);
  assert.equal(course.lessons.length, 46);
  assert.equal(course.assessments.size, 47);
  assert.equal(course.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0) + units.length * 5 + 90, course.overview.minutes);
  assert.equal(catalog.resolveRoute(base).lesson.id, 'edge-orientation');
  assert.equal(catalog.resolveRoute(base + '/reference').page, 'reference');
  assert.equal(catalog.resolveRoute(base + '/sources').page, 'sources');
  assert.equal(catalog.resolveRoute(base + '/assessment/' + course.capstone.id).page, 'assessment');
  assert.equal(course.capstone.criteria.length, 6);
  assert.equal(course.capstone.questions.length, 4);

  const seenLabs = new Set();
  for (const unit of units) {
    const [intro, ...practices] = unit.lessons;
    assert.equal(intro.intro, true);
    assert.deepEqual(intro.questions, []);
    for (const field of ['lab', 'knowledgeCheck', 'examples']) assert.equal(intro[field], undefined);
    assert.deepEqual(unit.assessment.questions.map(item => item.lessonId), practices.map(lesson => lesson.id));
    for (const [index, lesson] of practices.entries()) {
      assert.deepEqual(lesson.prerequisites, [unit.lessons[index].id]);
      assert.equal(lesson.examples.length, 1);
      assert.ok(lesson.questions.length >= 2);
      assert.ok(lesson.outcome?.trim() && lesson.outcome !== lesson.summary, lesson.id);
      assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
      assert.equal(catalog.resolveRoute(base + '/' + lesson.id).lesson.id, lesson.id);
      if (lesson.lab) {
        assert.equal(lesson.labOptions.kind, lesson.lab);
        assert.ok(definition.labs[lesson.lab]);
        seenLabs.add(lesson.lab);
      }
    }
  }
  assert.deepEqual([...seenLabs].sort(), Object.keys(definition.labs).sort());
  assert.equal(course.lessons.filter(lesson => lesson.illustration).length, 46);
  const placed = course.lessons.flatMap(lesson => {
    const titles = lesson.concepts.map(concept => concept.title);
    for (const title of Object.keys(lesson.conceptFigures ?? {})) assert.ok(titles.includes(title), `${lesson.id}: ${title}`);
    return [...(lesson.figureAfter ? [lesson.id] : []), ...Object.values(lesson.conceptFigures ?? {}).flat()];
  });
  assert.deepEqual(placed.toSorted(), Object.keys(diagrams).toSorted());
  for (const lesson of course.lessons) {
    assert.ok(lesson.sources.length > 0, lesson.id);
    if (lesson.figureAfter) assert.ok(lesson.concepts.some(concept => concept.title === lesson.figureAfter));
    for (const match of (lesson.relevance ?? '').matchAll(/#course\/([^/)]+)\/([^)]+)/g)) {
      assert.ok(publishedCatalog.coursesById.get(match[1])?.lessonsById.has(match[2]), match[0]);
    }
  }
});

test('revised assessments keep their routes and invalidate old scores only', () => {
  const course = publishedCatalog.coursesById.get(definition.id);
  assert.ok([...course.assessments.values()].every(assessment => assessment.revision === 2));
  const knowledgeChecks = course.lessons.flatMap(lesson => lesson.knowledgeCheck?.questions ?? []);
  const review = course.assessments.get('placement-review');
  assert.ok([0, 1, 2].every(key => knowledgeChecks.slice(0, 12).some(question => question.correct === key)));
  const lastLesson = 'latency-budgets';
  const saved = revision => ({
    getItem(key) {
      assert.equal(key, learningRecordKey);
      return JSON.stringify({ [course.id]: {
        lastLesson,
        scores: { [review.id]: { correct: 3, total: 4, revision } },
      } });
    },
  });
  assert.deepEqual(readLearningRecords(saved(1), [course])[course.id], { lastLesson, scores: {} });
  assert.equal(readLearningRecords(saved(2), [course])[course.id].scores[review.id].correct, 3);
});

test('a cut backhaul blocks delivery, retains local trigger timing and marks cloud inputs stale', () => {
  const placement = { ...defaultPlacement, smoke: 'cloud' };
  const online = placementPlan({ placement });
  const offline = placementPlan({ placement, outage: true });
  const byId = Object.fromEntries(offline.rows.map(row => [row.id, row]));

  assert.equal(byId.trigger.meets, true);
  assert.equal(byId.trigger.latency, online.rows[0].latency);
  assert.equal(byId.smoke.latency, null);
  assert.equal(byId.smoke.meets, false);
  assert.equal(byId.smoke.onlineLatency, online.rows[1].latency);
  assert.equal(byId.smoke.bytesPerDay, 0);
  assert.equal(byId.smoke.queuedBytesPerDay, 345_600_000);
  assert.equal(byId.aggregate.offline, 'deferred');
  assert.equal(byId.aggregate.latency, null);
  assert.equal(byId.aggregate.meets, false);
  assert.equal(byId.forecast.latency, 240);
  assert.equal(byId.forecast.meets, null);
  assert.equal(offline.queuedBytesPerDay, online.bytesPerDay);
  assert.equal(offline.bytesPerDay, 0);
  assert.equal(offline.utilisation, null);
  assert.equal(offline.monthlyCost, null);
  assert.equal(placementPlan({ placement, linkKbps: 0 }).outage, true);
});
