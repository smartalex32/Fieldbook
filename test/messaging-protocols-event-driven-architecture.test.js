import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { catalog } from '../src/courses.js';
import { indexCatalog } from '../src/catalog/manifest.js';
import manifest from '../src/courses/messaging-protocols-event-driven-architecture/course.js';
import {
  assignRange, backpressureHistory, batchPlan, calibrationAt, calibrationEvents, capabilityTable, catchUpTime, coapExchange,
  compareLevels, deliveryContracts, deliveryFailures, deliveryTrace, describeStep, fanoutHistory, hashKey, matchAmqpTopic, matchMqtt, matchNats,
  outboxHistory, partitionScenario, publishReading, poisonHistory, poisonQueue, projectionPlan, rankProtocols, recoveryPlan, repairPlan, replayPositions,
  resumePlan, routeMessage, routingModels, rollouts, schemaChanges, schemaFormats, schemaReads, schemaVerdict, timeToSaturation, versionHistory,
  windowReadings, windowRun, windowThroughput,
} from '../src/courses/messaging-protocols-event-driven-architecture/labs/models.js';

test('the course implements the planned sequence, preparation, practice and reviews', () => {
  const { courses: [course] } = indexCatalog([manifest]);
  const plan = readFileSync(new URL('../docs/messaging-protocols-event-driven-architecture-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.slice(plan.indexOf('## Outline'), plan.indexOf('### Capstone'));
  const expected = [...outline.matchAll(/^\| `([a-z0-9-]+)` —/gm)].map(match => match[1]);
  assert.equal(expected.length, 47);
  assert.deepEqual(course.lessons.map(lesson => lesson.id), expected);
  assert.equal(course.overview.minutes, course.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0) + 11 * 5 + 90);
  assert.match(plan, /^## Coverage map$/m);

  const labIds = [];
  const figureIds = [];
  const units = course.curriculum.flatMap(group => group.units);
  assert.equal(units.length, 11);
  for (const unit of units) {
    const [intro, ...practice] = unit.lessons;
    assert.equal(intro.intro, true);
    assert.deepEqual(intro.questions, []);
    assert.ok(intro.concepts.length >= 2 && intro.sources.length);
    assert.ok(practice[0].prerequisites.includes(intro.id));
    assert.deepEqual(unit.assessment.questions.map(item => item.lessonId), practice.map(lesson => lesson.id));
    for (const lesson of practice) {
      assert.ok(lesson.concepts.length >= 2 && lesson.examples.length && lesson.sources.length, lesson.id);
      assert.ok(lesson.questions.length >= 2 && lesson.questions.length <= 4, lesson.id);
      assert.equal(lesson.knowledgeCheck.questions.length, 1);
      if (lesson.lab) {
        assert.equal(lesson.labOptions.kind, lesson.lab);
        assert.ok(lesson.labPrompt);
        labIds.push(lesson.lab);
      }
    }
    for (const lesson of unit.lessons) {
      if (lesson.illustration) figureIds.push(lesson.id);
      for (const match of (lesson.relevance ?? '').matchAll(/#course\/([a-z0-9-]+)\/([a-z0-9-]+)/g)) {
        assert.ok(catalog.coursesById.get(match[1])?.lessonsById.has(match[2]), match[0]);
      }
      assert.ok(lesson.sources.every(({ label, url }) => label.trim() && new URL(url).protocol === 'https:'));
    }
  }
  assert.equal(figureIds.length, 47);
  assert.deepEqual(labIds.sort(), Object.keys(course.labs).sort());
  assert.equal(course.capstone.questions.length, 4);
  assert.equal(course.capstone.criteria.length, 5);
  assert.equal(course.assessments.size, 48);
  assert.ok(course.glossary.length >= 50);
  assert.ok(course.reference.equations.length);
  assert.equal(course.Illustration.$$typeof, Symbol.for('react.lazy'));
  assert.equal(course.Sources.$$typeof, Symbol.for('react.lazy'));
  assert.ok(Object.values(course.labs).every(lab => lab.Component.$$typeof === Symbol.for('react.lazy')));
});

test('routing applies distinct wildcard boundaries and serves one shared recipient', () => {
  assert.equal(matchMqtt('bay/#', 'bay'), true);
  assert.equal(matchMqtt('', ''), false);
  assert.equal(matchMqtt('bay/a#', 'bay/alpha'), false);
  assert.equal(matchMqtt('bay/#/last', 'bay/station/last'), false);
  assert.equal(matchMqtt('$share//bay/#', 'bay/station'), false);
  assert.equal(matchMqtt('bay/+/level', 'bay/station/tide/level'), false);
  assert.equal(matchMqtt('bay/+/level', 'bay//level'), true);
  assert.equal(matchMqtt('#', '$SYS/health'), false);
  assert.equal(matchMqtt('$share/health/$SYS/#', '$SYS/health'), true);
  assert.equal(matchNats('bay.>', 'bay'), false);
  assert.equal(matchNats('bay.>', 'bay.station'), true);
  assert.equal(matchNats('>', ''), false);
  assert.equal(matchNats('bay.*.level', 'bay..level'), false);
  assert.equal(matchNats('bay.>.level', 'bay.station.level'), false);
  assert.equal(matchAmqpTopic('*', ''), false);
  assert.equal(matchAmqpTopic('#', ''), true);
  assert.equal(matchAmqpTopic(Array(50).fill('#').concat('last').join('.'), Array(50).fill('first').join('.')), false);
  assert.equal(matchAmqpTopic('bay.#', 'bay'), true);
  assert.equal(matchAmqpTopic('bay.#.flood', 'bay.station.alert.flood'), true);
  for (const model of ['mqtt', 'amqp', 'nats']) {
    const matches = routeMessage(model, 'flood').rows.filter(row => row.status === 'DELIVERED');
    assert.deepEqual(matches.map(row => row.subscriber), ['Archive', 'Alert worker A']);
    assert.equal(routeMessage(model, 'heartbeat').deliveries, 1);
  }
});

test('six partitions bound group concurrency and a station key keeps its records together', () => {
  assert.equal(hashKey('Forlì'), 0xe7e795db);
  assert.deepEqual(assignRange(6, 4), [[0, 1], [2, 3], [4], [5]]);
  const crowded = partitionScenario({ consumers: 8 });
  assert.equal(crowded.active, 6);
  assert.equal(crowded.idle, 2);
  assert.equal(crowded.orderedStations, 6);
  assert.equal(partitionScenario({ keyStrategy: 'roundRobin' }).orderedStations, 0);
  const failed = partitionScenario({ consumers: 4, failFirst: true });
  assert.equal(failed.consumers[0].status, 'OFFLINE');
  assert.deepEqual(failed.counts, [2, 2, 2]);
  assert.equal(failed.consumers.reduce((count, worker) => count + worker.messages, 0), 44);
  assert.equal(partitionScenario({ consumers: 1, failFirst: true }).active, 0);
});

test('lost receipt can create five attempts but only four effects with a transactional inbox', () => {
  const basic = deliveryTrace('qos1', 'frame');
  const protectedEffect = deliveryTrace('dedup', 'frame');
  assert.equal(basic.metrics.deliveryAttempts, 5);
  assert.equal(basic.metrics.duplicateEffects, 1);
  assert.equal(protectedEffect.metrics.effects, 4);
  assert.equal(protectedEffect.metrics.deliveryAttempts, 5);
  assert.equal(protectedEffect.metrics.duplicateEffects, 0);
  assert.equal(deliveryTrace('qos0', 'frame').metrics.lost, 1);
  const atMostOnceCrash = deliveryTrace('qos0', 'crash');
  assert.ok(atMostOnceCrash.steps.some(row => row.tags.includes('CRASH')));
  assert.equal(atMostOnceCrash.metrics.deliveryAttempts, 4);
  assert.equal(deliveryTrace('dedup', 'reorder').metrics.outOfOrder, 1);
  const swapped = deliveryTrace('qos1', 'reorder').steps;
  const at = (event, id) => swapped.findIndex(step => step.id === id && step.event === event);
  assert.ok(at('Publish event', 2) < at('Publish event', 3));
  assert.ok(at('Offer to application', 3) < at('Offer to application', 2));
  assert.equal(deliveryTrace('dedup', 'crash').metrics.duplicateEffects, 0);
  assert.deepEqual(protectedEffect.steps.at(-1).keys, [1, 2, 3, 4]);
});

test('MQTT QoS 2 resumes a persistent exchange and uses directional frames', () => {
  const lost = deliveryTrace('qos2', 'frame');
  const handshake = lost.steps.filter(row => row.id === 2 && /^(PUBREC|PUBREL|PUBCOMP)$/.test(row.event));
  assert.deepEqual(handshake.map(({ event, from, to }) => [event, from, to]), [
    ['PUBREC', 'Consumer', 'Broker'], ['PUBREL', 'Broker', 'Consumer'], ['PUBCOMP', 'Consumer', 'Broker'],
  ]);
  const reconnect = lost.steps.findIndex(row => row.event.startsWith('Reconnect'));
  const resend = lost.steps.findIndex(row => row.event.startsWith('Resend'));
  assert.ok(reconnect >= 0 && resend > reconnect);
  assert.equal(lost.metrics.effects, 4);
  assert.equal(lost.metrics.deliveryAttempts, 4);
  assert.equal(deliveryTrace('qos2', 'crash').metrics.duplicateEffects, 1);
  for (const contract of Object.keys(deliveryContracts)) {
    for (const failure of Object.keys(deliveryFailures)) {
      const run = deliveryTrace(contract, failure);
      assert.ok(run.steps.length <= 64);
      assert.deepEqual(run.steps.at(-1).metrics, run.metrics);
      assert.ok(run.steps.every(step => describeStep(step)?.sentence.endsWith('.')));
      assert.equal(run.metrics.outOfOrder, failure === 'reorder' ? 1 : 0);
    }
  }
});

test('capacity arithmetic and the throttled reconnect estimate agree with live arrivals', () => {
  assert.equal(timeToSaturation(120, 80, 200), 5);
  assert.equal(timeToSaturation(80, 120, 200), 'Never (stable)');
  assert.equal(windowThroughput(4, 0.05), 80);
  assert.equal(windowThroughput(4, 0), null);
  assert.equal(backpressureHistory({ duration: 0 }).metrics.throughput, 0);
  assert.equal(catchUpTime(600, 50, 80), 20);
  const dropped = backpressureHistory();
  assert.equal(dropped.rows[5].depth, 200);
  assert.equal(dropped.rows[6].dropped, 40);
  const throttle = backpressureHistory({ policy: 'throttle', scenario: 'disconnect' });
  assert.equal(throttle.metrics.catchUp, 'Does not catch up');
  assert.equal(throttle.rows.at(-1).depth, 200);
  const spare = backpressureHistory({
    policy: 'throttle', scenario: 'disconnect', producerRate: 80, consumerRate: 120,
  });
  assert.equal(spare.metrics.catchUp, 5);
  assert.equal(spare.rows[16].depth, 0);
  assert.equal(backpressureHistory({ scenario: 'disconnect', offSeconds: 0 }).metrics.catchUp, 0);
});

test('retention floor reports gaps and each queue policy accounts for every offer', () => {
  assert.deepEqual(replayPositions(13, 3, 5), { floor: 8, committed: 3, cursor: 8, logEnd: 13, expired: 5 });
  for (const policy of ['log', 'drop', 'throttle']) {
    const result = backpressureHistory({
      policy, scenario: 'disconnect', producerRate: 120, consumerRate: 160, offSeconds: 15, cap: 200, retained: 200,
    });
    let outstanding = 0;
    for (const row of result.rows) {
      outstanding += row.produced - row.delivered - row.throttled - row.dropped;
      assert.equal(row.depth, outstanding, policy + ' at tick ' + row.t);
      assert.ok(row.depth >= 0);
    }
    assert.equal(result.rows.at(-1).depth, 0);
    if (policy === 'log') {
      assert.equal(result.metrics.dropped, 1720);
      assert.equal(result.rows[20].positions.committed, 600);
      assert.equal(result.rows[20].positions.floor, 2200);
    }
  }
});

test('coastal recovery checks known storage, rates and impossible catch-up', () => {
  const normal = recoveryPlan();
  assert.equal(normal.stored, 2_592_000);
  assert.equal(normal.storedBytes, 518_400_000);
  assert.equal(normal.linkRate, 625);
  assert.equal(normal.spare, 505);
  assert.ok(Math.abs(normal.drainSeconds - 5132.673267) < 1e-5);
  assert.equal(recoveryPlan({ bufferHours: 4 }).lost, 864_000);
  assert.equal(recoveryPlan({ linkKbps: 192 }).drainSeconds, null);
  assert.equal(recoveryPlan({ outageHours: 0, linkKbps: 0 }).drainSeconds, 0);
  const corner = recoveryPlan({ outageHours: 24, bufferHours: 24, linkKbps: 0 });
  assert.ok(corner.series.length <= 120);
  assert.ok(corner.series.every(row => row.backlog <= corner.capacity && row.backlog >= 0));
  assert.equal(corner.drainSeconds, null);
  assert.equal(corner.lostAfterReconnect, 10_368_000);
  const fullAndSlow = recoveryPlan({ outageHours: 6, bufferHours: 4, linkKbps: 150 });
  assert.equal(fullAndSlow.series.at(-1).backlog, 1_728_000);
  assert.equal(fullAndSlow.lostAfterReconnect, 3_969_000);
  assert.equal(fullAndSlow.lost, 864_000);
});

test('schema and protocol decisions consider exact rollout and capability scope', () => {
  assert.equal(schemaVerdict('avro', 'add', 'mixed').verdict, 'COMPATIBLE');
  assert.equal(schemaVerdict('avro', 'remove', 'producers').verdict, 'BREAKING');
  assert.equal(schemaVerdict('avro', 'remove', 'consumers').verdict, 'COMPATIBLE');
  assert.equal(schemaVerdict('protobuf', 'widen', 'mixed').verdict, 'CONDITIONAL');
  assert.equal(schemaVerdict('protobuf', 'rename', 'mixed').verdict, 'COMPATIBLE');
  const removed = schemaVerdict('protobuf', 'remove', 'mixed');
  assert.equal(removed.wireForward, true);
  assert.equal(removed.verdict, 'BREAKING');
  assert.equal(schemaVerdict('json', 'rename', 'mixed').verdict, 'BREAKING');
  const vessel = rankProtocols(['brokerless', 'realtimeQos', 'fanout']);
  assert.equal(vessel[0].name, 'DDS');
  assert.equal(vessel.filter(candidate => !candidate.disqualified).length, 1);
  const partner = rankProtocols(['httpOnly', 'offline']);
  assert.equal(partner[0].name, 'HTTP webhooks');
  assert.equal(partner[0].score, 3);
  assert.deepEqual(rankProtocols(['httpOnly']).filter(candidate => !candidate.disqualified).map(({ name }) => name), ['HTTP webhooks']);
  assert.equal(schemaVerdict('json', 'widen', 'producers').verdict, 'CONDITIONAL');
  assert.equal(rankProtocols(['browser', 'fanout'], 'browser')[0].name, 'WebSocket');
  assert.equal(capabilityTable().length, 15);
  assert.equal(rankProtocols([]).every(candidate => candidate.max === 0 && !candidate.disqualified), true);
});

test('every reading reaches each independent receiver and exactly one worker of the shared queue', () => {
  for (const workers of [1, 2, 3, 4]) {
    for (const archiveShares of [false, true]) {
      const sent = Array.from({ length: 6 }).reduce(list => publishReading(list, { workers, archiveShares }), []);
      const { receivers, messages } = fanoutHistory(sent, { workers, archiveShares });
      const received = name => receivers.find(receiver => receiver.name === name).received;
      assert.deepEqual(received('Forecast'), [1, 2, 3, 4, 5, 6]);
      const shared = receivers.filter(receiver => receiver.shares).flatMap(receiver => receiver.received);
      assert.deepEqual(shared.sort(), [1, 2, 3, 4, 5, 6]);
      assert.equal(received('Archive').length < 6, archiveShares);
      assert.ok(messages.every(message => message.receivers.length === (archiveShares ? 2 : 3)));
    }
  }
});

test('a later change of the workers leaves published readings where they are', () => {
  const three = [1, 2, 3].reduce(list => publishReading(list, { workers: 2 }), []);
  const received = (list, settings) => Object.fromEntries(fanoutHistory(list, settings).receivers.map(receiver => [receiver.name, receiver.received]));
  assert.deepEqual(received(three, { workers: 3 }), { Forecast: [1, 2, 3], Archive: [1, 2, 3], 'Alert A': [1, 3], 'Alert B': [2], 'Alert C': [] });
  const five = [4, 5].reduce(list => publishReading(list, { workers: 3 }), three);
  const shares = { workers: 3, archiveShares: true };
  assert.deepEqual(received([6, 7, 8].reduce(list => publishReading(list, shares), five), shares).Archive, [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(received(three, { workers: 1 })['Alert B'], [2]);
});

test('a full log keeps a level backlog and deletes what the consumer cannot reach', () => {
  const { rows } = backpressureHistory({ policy: 'log', producerRate: 200, consumerRate: 20 });
  assert.equal(rows[20].depth, rows[19].depth);
  assert.equal(rows[20].dropped, 180);
});

test('the level comparison agrees with each routing matcher', () => {
  const matchers = { mqtt: matchMqtt, nats: matchNats };
  for (const [model, matches] of Object.entries(matchers)) {
    const separator = model === 'mqtt' ? '/' : '.';
    const rest = model === 'mqtt' ? '#' : '>';
    const one = model === 'mqtt' ? '+' : '*';
    for (const topic of [['bay'], ['bay', 'station-07', 'alert', 'flood'], ['bay', 'station-07', 'tide', 'level'], ['system', 'heartbeat']]) {
      for (const pattern of [['bay', rest], ['bay', one, 'alert', rest], ['bay', one, 'tide', 'level'], ['system', rest], ['bay', one]]) {
        const [filter, route] = [pattern.join(separator), topic.join(separator)];
        assert.equal(compareLevels(model, filter, route).matches, matches(filter, route), `${model} ${filter} ${route}`);
      }
    }
  }
  assert.ok(Object.keys(routingModels).includes('amqp'));
});

test('a message that never succeeds blocks its queue until a limit moves it aside', () => {
  for (let limit = 0; limit <= 5; limit += 1) {
    for (const frame of poisonHistory({ limit })) {
      assert.deepEqual([...frame.queue, ...frame.saved, ...frame.dead].sort(), poisonQueue, 'every message is in one place');
    }
  }
  const blocked = poisonHistory({ limit: 0 }).at(-1);
  assert.deepEqual(blocked.saved, ['E18', 'E19']);
  const limited = poisonHistory({ limit: 3 }).at(-1);
  assert.deepEqual([limited.saved.length, limited.dead, limited.queue.length], [5, ['E20'], 0]);
});

test('the three display rules treat a late version differently', () => {
  assert.deepEqual(versionHistory('any').at(-1).shown, [41, 43, 42, 43]);
  assert.deepEqual(versionHistory('higher').at(-1).shown, [41, 43]);
  const gap = versionHistory('gap');
  assert.deepEqual(gap[2].held, [43]);
  assert.deepEqual(gap.at(-1).shown, [41, 42, 43]);
});

test('a repair, a batch and a resumed stream account for every record', () => {
  for (let start = 1000; start <= 1590; start += 10) {
    for (let retained = 100; retained <= 600; retained += 50) {
      const plan = repairPlan({ start, retained });
      assert.equal(plan.repaired + plan.expired + plan.skipped, plan.total);
    }
  }
  assert.deepEqual([repairPlan({ start: 1300, retained: 400 }).repaired, repairPlan({ start: 1300, retained: 200 }).expired], [201, 100]);
  const batch = batchPlan({ batch: 10, lingerMs: 500, copies: 1 });
  assert.deepEqual([batch.bytesEach, batch.oldestWaitMs], [204, 75]);
  assert.equal(batchPlan({ batch: 10, lingerMs: 500, copies: 3 }).bitRate, 3 * batch.bitRate);
  assert.equal(batchPlan({ batch: 50, lingerMs: 0, copies: 1 }).size, 1);
  for (let away = 0; away <= 90; away += 1) {
    const plan = resumePlan({ away, kept: 40 });
    assert.equal(plan.replay, away <= 40);
    assert.equal(plan.replay ? plan.sent : plan.gone + 40, away);
  }
});

test('a sleeping receiver hears the first copy sent after it wakes', () => {
  assert.deepEqual(coapExchange({ initial: 2, wakesAt: 40 }).sends, [0, 2, 6, 14, 30]);
  assert.equal(coapExchange({ initial: 2, wakesAt: 40 }).acknowledgedAt, null);
  assert.equal(coapExchange({ initial: 2, wakesAt: 40 }).giveUpAt, 62);
  assert.equal(coapExchange({ initial: 3, wakesAt: 40 }).heard, 4);
  assert.equal(coapExchange({ initial: 2, wakesAt: 10 }).heard, 3);
  assert.equal(coapExchange({ initial: 2, wakesAt: 0 }).heard, 0);
});

test('field-by-field reading agrees with the verdict for every schema change', () => {
  for (const format of Object.keys(schemaFormats)) {
    for (const change of Object.keys(schemaChanges)) {
      const reads = schemaReads(format, change);
      const verdict = schemaVerdict(format, change, Object.keys(rollouts)[2]);
      for (const direction of ['backward', 'forward']) {
        const works = reads[direction].every(([, , , state]) => ['read', 'default'].includes(state));
        assert.equal(works, verdict[direction] === true, `${format} ${change} ${direction}`);
      }
    }
  }
});

test('the outbox prevents a missing event and the inbox prevents a repeated effect', () => {
  const effects = (design, crash) => outboxHistory({ design, crash }).effects.length;
  assert.deepEqual(['none', 'saved', 'published'].map(crash => effects('direct', crash)), [1, 0, 1]);
  assert.deepEqual(['none', 'saved', 'published'].map(crash => effects('outbox', crash)), [1, 1, 2]);
  assert.deepEqual(['none', 'saved', 'published'].map(crash => effects('inbox', crash)), [1, 1, 1]);
});

test('a snapshot gives the same state as a full replay and a late view can differ', () => {
  for (let version = 1; version <= calibrationEvents.length; version += 1) {
    const [quick, full] = [true, false].map(useSnapshot => projectionPlan({ version, behind: 0, useSnapshot }));
    assert.equal(quick.write.correction, full.write.correction);
    assert.equal(full.write.replayed, version);
  }
  const late = projectionPlan({ version: 12, behind: 2 });
  assert.deepEqual([late.write.correction, late.write.replayed, late.view.correction], [null, 2, 0.02]);
  assert.equal(calibrationAt(0).correction, null);
});

test('a watermark that waits longer sends one complete result', () => {
  const early = windowRun({ lag: 0, allowed: 5 });
  assert.deepEqual(early.results.map(({ at, mean }) => [at, Number(mean.toFixed(3))]), [[12, 1.5], [15, 1.6]]);
  const patient = windowRun({ lag: 3, allowed: 5 });
  assert.deepEqual(patient.results.map(({ at, mean }) => [at, Number(mean.toFixed(3))]), [[16.5, 1.6]]);
  assert.equal(windowRun({ lag: 0, allowed: 0 }).dropped, 1);
  for (let lag = 0; lag <= 10; lag += 1) {
    for (let allowed = 0; allowed <= 10; allowed += 1) {
      const run = windowRun({ lag, allowed });
      assert.equal(run.rows.filter(row => row.kept).length + run.dropped, windowReadings.filter(({ event }) => event <= 10).length);
    }
  }
});
