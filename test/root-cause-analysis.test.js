import assert from 'node:assert/strict';
import test from 'node:test';
import { baseline, effectiveness, events, failureRate, faultModels, followUps, interval, minimalSets, mixedMean,
  orderRelation, parseStationReading, queueRun, replayBuild, replaySteps, reportReplay, requestGroups, stationSamples } from '../src/courses/root-cause-analysis/labs/models.js';

test('independent clock bounds distinguish overlap, touched endpoints and strict order', () => {
  const [ingress, worker] = events;
  const compare = bound => orderRelation(interval(ingress.time, bound), interval(worker.time, bound));
  assert.equal(compare(4), 'Both orders and coincidence are possible');
  assert.equal(compare(2), 'First precedes or coincides with second');
  assert.equal(compare(1), 'First strictly precedes second');
  assert.equal(orderRelation([14, 18], [10, 14]), 'Second precedes or coincides with first');
  assert.equal(orderRelation([12, 12], [12, 12]), 'Times coincide');
});

test('fault tree enumerates sufficient sets once for a shared dependency', () => {
  assert.deepEqual(minimalSets(faultModels.report), [['Q', 'R'], ['C']]);
  assert.deepEqual(minimalSets(faultModels.shared), [['A', 'B'], ['C']]);
  assert.ok(!faultModels.report.active({ Q: true, R: false, C: false }));
  assert.ok(faultModels.report.active({ Q: true, R: true, C: false }));
  assert.ok(faultModels.shared.active({ A: false, B: false, C: true }));
});

test('order reversal moves the wrong report row until the key includes station identity', () => {
  const replay = (samples, stationAware) =>
    reportReplay(samples, stationAware).map(row => [row.station, row.output, row.source, row.hit]);
  assert.deepEqual(replay(stationSamples, false), [['A', 23, 'A', false], ['B', 23, 'A', true]]);
  assert.deepEqual(replay(stationSamples.toReversed(), false), [['B', 31, 'B', false], ['A', 31, 'B', true]]);
  assert.deepEqual(replay(stationSamples, true), [['A', 23, 'A', false], ['B', 31, 'B', false]]);
  assert.deepEqual(replay(stationSamples.toReversed(), true), [['B', 31, 'B', false], ['A', 23, 'A', false]]);
  const later = { ...stationSamples[1], date: '2030-01-18' };
  assert.deepEqual(replay([stationSamples[0], later], false), [['A', 23, 'A', false], ['B', 31, 'B', false]]);
});

test('effectiveness screen requires matched exposure, a sufficient denominator and an inclusive ceiling', () => {
  assert.equal(failureRate(baseline), 2);
  assert.deepEqual(effectiveness(followUps.matched, 0.5), { rate: 0.5, passes: true, reasons: [] });
  assert.equal(effectiveness(followUps.short, 1).reasons[0], 'Observation window has too few eligible runs');
  assert.equal(effectiveness(followUps.changed, 1).reasons[0], 'Workload does not match the baseline');
  assert.equal(effectiveness(followUps.repeated, 1).reasons[0], 'Observed failure rate exceeds the ceiling');
});

test('the versioned Cedar runs isolate parser and key changes against retained inputs', () => {
  const runs = Object.fromEntries(replaySteps.filter(step => step.parser).map(step => [step.id, step]));
  assert.throws(() => parseStationReading(' 23 ', 'P3'), RangeError);
  assert.equal(parseStationReading(' 23 ', 'P4'), 23);
  assert.throws(() => parseStationReading(' ', 'P4'), RangeError);
  const outcome = id => replayBuild(stationSamples, runs[id]).map(({ record, raw, input, output }) => [record, raw, input, output]);
  assert.deepEqual(outcome('RUN-4'), [['C14-A', '23', 23, 23], ['C14-B', '31', 31, 23]]);
  assert.deepEqual(outcome('RUN-P'), outcome('RUN-3'));
  assert.deepEqual(outcome('RUN-K'), outcome('RUN-P'));
  assert.equal(runs['RUN-P'].parser, runs['RUN-4'].parser);
  assert.notEqual(runs['RUN-4'].key, runs['RUN-K'].key);
});

test('the overall mean follows the mix while each group is slower by the same amount', () => {
  const mean = (build, slowShare) => Number(mixedMean(requestGroups[build], slowShare).toFixed(6));
  assert.deepEqual([mean('old', 0.8), mean('new', 0.2)], [72, 52]);
  assert.deepEqual([mean('old', 0.5), mean('new', 0.5)], [60, 64]);
  assert.equal(mean('new', 0.8), 76);
  assert.equal(mean('old', 0.6), mean('new', 0.5));
});

test('the queue count balances at every setting and stalls when no worker is allowed', () => {
  assert.equal(queueRun({}).ending, 45);
  assert.deepEqual([queueRun({ start: 0, workers: 2 }).completed, queueRun({ start: 0 }).completed], [40, 0]);
  for (let workers = 0; workers <= 2; workers++) for (let arrivals = 0; arrivals <= 8; arrivals++) {
    const { arrived, completed, ending, lengths } = queueRun({ arrivals, workers });
    assert.equal(5 + arrived, completed + ending);
    assert.ok(Math.min(...lengths) >= 0);
  }
});

test('the repaired key and the parser-only build are one configuration, and two different samples expose the day-only key', () => {
  const run = id => replaySteps.find(step => step.id === id);
  const settings = id => [run(id).parser, run(id).key];
  assert.deepEqual(settings('RUN-K'), settings('RUN-P'));
  assert.deepEqual([settings('RUN-3')[1], settings('RUN-4')[0]], [settings('RUN-P')[1], settings('RUN-K')[0]]);
  for (let a = 1; a <= 20; a++) for (let b = 1; b <= 20; b++) {
    const samples = stationSamples.map((sample, index) => ({ ...sample, raw: String(index ? b : a) }));
    const wrong = id => replayBuild(samples, run(id)).some(row => row.input !== row.output);
    assert.equal(wrong('RUN-4'), a !== b);
    assert.equal(wrong('RUN-K'), false);
  }
});
