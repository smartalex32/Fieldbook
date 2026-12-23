import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { indexCatalog } from '../src/catalog/manifest.js';
import course from '../src/courses/computer-networking/course.js';
import { diagrams } from '../src/courses/computer-networking/content/diagrams.js';
import {
  deliverPackets, dhcpMessages, dhcpScenarios, frameReads, ipv4Prefix, longestMatch, packetPath, queueTrace,
  queueWindow, retryTrace, switchFrame, tcpMessages, tcpScenarios, topologyTrace,
} from '../src/courses/computer-networking/labs/models.js';

test('standalone networking course links media, practice, assessment and coverage', () => {
  const { courses: [indexed] } = indexCatalog([course]);
  const units = course.curriculum.flatMap(group => group.units);
  const plan = readFileSync(new URL('../docs/computer-networking-course-plan.md', import.meta.url), 'utf8');

  assert.equal(indexed.id, 'computer-networking');
  assert.equal(course.curriculum.length, 3);
  assert.equal(units.length, 7);
  assert.equal(indexed.lessons.length, 21);
  assert.equal(indexed.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0) + 90, course.overview.minutes);
  assert.deepEqual(
    Object.keys(course.labs).sort(),
    [...new Set(indexed.lessons.map(lesson => lesson.lab).filter(Boolean))].sort(),
  );
  assert.deepEqual(
    Object.keys(diagrams).sort(),
    indexed.lessons.flatMap(lesson => [
      ...(lesson.figureAfter ? [lesson.id] : []), ...Object.values(lesson.conceptFigures ?? {}).flat(),
    ]).sort(),
  );
  for (const lesson of indexed.lessons) {
    assert.ok(plan.includes('`' + lesson.id + '`'), lesson.id);
    assert.ok(lesson.sources.length > 0, lesson.id);
    assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
    assert.ok(lesson.questions.length >= 2, lesson.id);
    if (lesson.lab) assert.ok(lesson.labPrompt, lesson.id);
  }
  for (const unit of units) {
    assert.ok(unit.assessment.questions.length >= 2, unit.id);
    const lessonIds = new Set(unit.lessons.map(lesson => lesson.id));
    for (const item of unit.assessment.questions) assert.ok(lessonIds.has(item.lessonId), item.id);
  }
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  assert.deepEqual(
    [...outline.matchAll(/\| `([a-z-]+)` — /g)].map(([, id]) => id),
    indexed.lessons.map(lesson => lesson.id),
  );
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  for (const [, id] of coverage.matchAll(/`([a-z-]+)`/g)) assert.ok(indexed.lessonsById.has(id), id);
  assert.equal(indexed.assessments.size, indexed.lessons.length + units.length + 1);
  assert.equal(course.capstone.questions.length, 4);
  assert.equal(course.capstone.criteria.length, 5);
});

test('lesson and reference formulas parse in the app’s supported delimiters', () => {
  const { courses: [indexed] } = indexCatalog([course]);
  const options = { throwOnError: true, strict: 'error' };
  const texts = indexed.lessons.flatMap(lesson => [...lesson.concepts, ...(lesson.examples ?? [])].map(entry => entry.text));
  for (const prose of texts) {
    for (const [, inline] of prose.matchAll(/\$([^$]+)\$/g)) {
      assert.doesNotThrow(() => katex.renderToString(inline, options));
    }
  }
  for (const { text } of course.reference.equations) {
    for (const [, display, inline] of text.matchAll(/\\\[([^]*?)\\\]|\\\(([^]*?)\\\)/g)) {
      assert.doesNotThrow(() => katex.renderToString(display ?? inline, { ...options, displayMode: Boolean(display) }));
    }
  }
});

test('IPv4 computation uses unsigned ranges and handles /0, /31 and /32', () => {
  assert.deepEqual(ipv4Prefix('192.0.2.77', 26), {
    addressCount: 64, first: '192.0.2.64', last: '192.0.2.127',
    mask: '255.255.255.192', interiorCount: 62,
  });
  assert.deepEqual(ipv4Prefix('198.51.100.40', 0), {
    addressCount: 4294967296, first: '0.0.0.0', last: '255.255.255.255',
    mask: '0.0.0.0', interiorCount: 4294967294,
  });
  assert.deepEqual(ipv4Prefix('192.0.2.77', 31), {
    addressCount: 2, first: '192.0.2.76', last: '192.0.2.77',
    mask: '255.255.255.254', interiorCount: 0,
  });
  assert.deepEqual(ipv4Prefix('255.255.255.255', 32), {
    addressCount: 1, first: '255.255.255.255', last: '255.255.255.255',
    mask: '255.255.255.255', interiorCount: 0,
  });
  assert.throws(() => ipv4Prefix('192.0.2.256', 26), RangeError);
  assert.throws(() => ipv4Prefix('192.0.2.77', 33), RangeError);
});

test('the forwarder chooses the longest installed matching route', () => {
  assert.equal(longestMatch('192.0.2.127').length, 26);
  assert.equal(longestMatch('192.0.2.128').length, 24);
  assert.equal(longestMatch('203.0.113.1').length, 0);
  assert.equal(longestMatch('203.0.113.1', []), null);
});

test('the switch preserves link addressing while the router rebuilds the frame', () => {
  const [sensor, bridge, router, collector] = packetPath;
  for (const hop of packetPath) {
    assert.equal(hop.sourceIp, '192.0.2.77');
    assert.equal(hop.destinationIp, '198.51.100.40');
  }
  assert.equal(sensor.sourceMac, bridge.sourceMac);
  assert.equal(sensor.destinationMac, bridge.destinationMac);
  assert.equal(sensor.ttl, bridge.ttl);
  assert.notEqual(bridge.sourceMac, router.sourceMac);
  assert.notEqual(bridge.destinationMac, router.destinationMac);
  assert.equal(bridge.ttl - router.ttl, 1);
  assert.equal(router.destinationMac, collector.destinationMac);
  assert.equal(router.ttl, collector.ttl);
});

test('TCP peers establish separately and wait independently during teardown', () => {
  const { handshake, retransmit, close } = tcpScenarios;
  assert.deepEqual(handshake.steps[3].slice(1), ['ESTABLISHED', 'SYN-RECEIVED']);
  assert.deepEqual(handshake.steps.at(-1).slice(1), ['ESTABLISHED', 'ESTABLISHED']);
  assert.match(handshake.steps.at(-1)[0], /ACK 105/);
  assert.match(retransmit.steps[2][0], /seq 100/);
  assert.deepEqual(retransmit.steps[2].slice(1), ['SYN-SENT', 'LISTEN']);
  assert.deepEqual(close.steps[5].slice(1), ['TIME-WAIT', 'LAST-ACK']);
  assert.deepEqual(close.steps.at(-1).slice(1), ['CLOSED', 'CLOSED']);
});

test('DHCP initial offer remains tentative and renewal preserves a valid lease', () => {
  const { acquire, missing, renew } = dhcpScenarios;
  assert.deepEqual(acquire.steps[2].slice(1), ['SELECTING', 'Tentative offer']);
  assert.deepEqual(acquire.steps.at(-1).slice(1), ['BOUND', '192.0.2.77/26']);
  assert.deepEqual(missing.steps.at(-1).slice(1), ['INIT', 'None']);
  assert.deepEqual(renew.steps[1].slice(1), ['RENEWING', '192.0.2.77/26']);
});

test('topology model stops at the earliest missing evidence or denied crossing', () => {
  const statuses = (client, service, fault) => topologyTrace(client, service, fault).map(gate => gate.status);
  assert.deepEqual(statuses('sensor', 'collector', 'healthy'), Array(6).fill('Confirmed'));
  assert.deepEqual(statuses('operations', 'dashboard', 'healthy'), Array(6).fill('Confirmed'));
  assert.deepEqual(statuses('operations', 'collector', 'listener'),
    ['Confirmed', 'Confirmed', 'Stopped', 'Unobserved', 'Unobserved', 'Unobserved']);
  assert.deepEqual(statuses('sensor', 'collector', 'name'),
    ['Stopped', 'Unobserved', 'Unobserved', 'Unobserved', 'Unobserved', 'Unobserved']);
  assert.deepEqual(statuses('sensor', 'collector', 'listener'),
    ['Confirmed', 'Confirmed', 'Confirmed', 'Stopped', 'Unobserved', 'Unobserved']);
  assert.deepEqual(statuses('sensor', 'collector', 'backend'),
    ['Confirmed', 'Confirmed', 'Confirmed', 'Confirmed', 'Confirmed', 'Stopped']);
});

test('queue model reproduces the worked overload and conservative limiting cases', () => {
  const baseline = { bulkRate: 6, alertRate: 1, capacity: 8, buffer: 4, priority: false };
  const samples = queueTrace(baseline);
  assert.equal(samples.length, queueWindow + 1);
  for (const row of samples.slice(1)) {
    assert.equal(row.queued, 0);
    assert.equal(row.totalDropped, 0);
    assert.equal(row.alertServed, 1);
    assert.equal(row.bulkServed, 6);
  }
  const overload = { ...baseline, bulkRate: 10 };
  const [, first, second] = queueTrace({ ...overload, priority: true });
  assert.equal(first.queued, 3);
  assert.equal(second.queued, 4);
  assert.equal(second.totalDropped, 2);
  assert.equal(second.alertServed, 1);
  assert.equal(second.bulkServed, 7);

  const noBuffer = queueTrace({ ...overload, buffer: 0 }).at(-1);
  assert.equal(noBuffer.totalDropped, 24);
  assert.equal(noBuffer.queued, 0);

  const priorityOnly = queueTrace({ ...overload, alertRate: 9, priority: true }).at(-1);
  assert.equal(priorityOnly.alertServed, 8);
  assert.equal(priorityOnly.bulkServed, 0);

  const noTraffic = queueTrace({ ...baseline, alertRate: 0, bulkRate: 0 }).at(-1);
  assert.deepEqual(noTraffic, { second: 8, queued: 0, alertQueued: 0, bulkQueued: 0, dropped: 0, totalDropped: 0, alertServed: 0, bulkServed: 0 });
});

test('each model interval accounts for offered work, service, waiting and drops', () => {
  for (const priority of [false, true]) {
    for (const alertRate of [0, 1, 8, 9]) {
      for (const buffer of [0, 1, 4, 12]) {
        const samples = queueTrace({ bulkRate: 10, alertRate, capacity: 8, buffer, priority });
        for (const row of samples.slice(1)) {
          const previous = samples[row.second - 1];
          const service = row.bulkServed + row.alertServed;
          const incoming = previous.queued + 10 + alertRate;
          assert.ok(Math.abs(incoming - service - row.queued - row.dropped) < 1e-9);
          assert.ok(service <= 8 + 1e-9);
          assert.ok(row.queued <= buffer);
        }
      }
    }
  }
});

test('every protocol step has its drawn message or an explicit gap', () => {
  for (const [scenarios, messages] of [[tcpScenarios, tcpMessages], [dhcpScenarios, dhcpMessages]]) {
    assert.deepEqual(Object.keys(messages), Object.keys(scenarios));
    for (const id of Object.keys(scenarios)) assert.equal(messages[id].length, scenarios[id].steps.length, id);
  }
});

test('a switch learns the sender and floods only while the receiver is unknown', () => {
  const first = switchFrame({}, 'S', 'G');
  assert.deepEqual(first.outputs, [2, 3, 4]);
  assert.deepEqual(first.table, { S: 1 });
  const reply = switchFrame(first.table, 'G', 'S');
  assert.deepEqual(reply.outputs, [1]);
  assert.equal(reply.flooded, false);
  assert.deepEqual(switchFrame(reply.table, 'S', 'G').outputs, [2]);
});

test('loss holds back the right packets for each transport', () => {
  const alert = transport => deliverPackets(transport, 2)[2];
  assert.equal(alert('tcp').readableAt, 85);
  assert.equal(alert('quic').readableAt, 45);
  assert.equal(alert('udp').readableAt, 45);
  assert.equal(deliverPackets('udp', 2)[1].readableAt, null);
  assert.ok(deliverPackets('tcp', 0).every(packet => packet.readableAt === packet.arrivesAt));
});

test('stream reads can hold part of a record or finish two at once', () => {
  assert.deepEqual(frameReads(15).map(read => read.newRecords), [0, 0, 1, 0, 0, 1]);
  assert.equal(frameReads(15)[2].held, 2);
  assert.equal(frameReads(86)[0].newRecords, 2);
  assert.equal(frameReads(43)[0].held, 0);
});

test('a retry stores a second row only when the first was stored and the ID changed', () => {
  assert.equal(retryTrace('receipt', false).rows, 2);
  assert.equal(retryTrace('receipt', true).rows, 1);
  assert.equal(retryTrace('request', false).rows, 1);
  assert.equal(retryTrace('none', false).attempts, 1);
});

test('the catalog rejects a concept figure that no concept can host', () => {
  const withFigures = conceptFigures => ({
    ...course,
    curriculum: course.curriculum.map((group, groupIndex) => ({
      ...group,
      units: group.units.map((unit, unitIndex) => groupIndex + unitIndex > 0 ? unit : {
        ...unit, lessons: unit.lessons.map((lesson, index) => index > 0 ? lesson : { ...lesson, conceptFigures }),
      }),
    })),
  });
  assert.throws(() => indexCatalog([withFigures({ 'No such concept': 'shared-link' })]), /known concept and a figure ID/);
  assert.throws(() => indexCatalog([withFigures({ 'Divide the work': 'Not an ID' })]), /known concept and a figure ID/);
  assert.doesNotThrow(() => indexCatalog([withFigures({ 'Divide the work': 'shared-link' })]));
});
