import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { catalog } from '../src/courses.js';
import { indexCatalog } from '../src/catalog/manifest.js';
import manifest from '../src/courses/messaging-protocols-event-driven-architecture/course.js';
import {
  assignRange, backpressureHistory, capabilityTable, catchUpTime, deliveryContracts,
  deliveryFailures, deliveryTrace, hashKey, matchAmqpTopic, matchMqtt, matchNats, partitionScenario,
  rankProtocols, recoveryPlan, replayPositions, routeMessage, schemaVerdict, timeToSaturation,
  windowThroughput,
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
  assert.equal(figureIds.length, 9);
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
  assert.equal(rankProtocols(['browser', 'fanout'], 'browser')[0].name, 'WebSocket');
  assert.equal(capabilityTable().length, 15);
  assert.equal(rankProtocols([]).every(candidate => candidate.max === 0 && !candidate.disqualified), true);
});
