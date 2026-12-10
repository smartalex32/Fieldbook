// Pure, deterministic models for the messaging labs. No React or DOM imports.
// Every function returns plain data so Node tests can check exact values.

// ---------------------------------------------------------------------------
// Routing: topic filters, topic-exchange bindings and subject filters
// ---------------------------------------------------------------------------

// MQTT 5.0 §4.7: levels split on "/". "+" matches exactly one level. "#" must be
// last and matches the parent level and any number of child levels. Wildcards at
// the first level do not match topics that start with "$" (§4.7.2).
export function matchMqtt(filter, topic) {
  if (!filter || !topic || /[+#\0]/.test(topic) || filter.includes('\0')) return false;
  const shared = /^\$share\/[^/+#]+\/(.+)$/.exec(filter);
  if (filter.startsWith('$share/') && !shared) return false;
  const pattern = (shared ? shared[1] : filter).split('/');
  if (pattern.some((level, index) => (level.includes('#') && (level !== '#' || index !== pattern.length - 1))
    || (level.includes('+') && level !== '+'))) return false;

  const levels = topic.split('/');
  if (topic.startsWith('$') && (pattern[0] === '+' || pattern[0] === '#')) return false;
  for (let index = 0; index < pattern.length; index += 1) {
    const part = pattern[index];
    if (part === '#') return true;
    if (index >= levels.length) return false;
    if (part !== '+' && part !== levels[index]) return false;
  }
  return pattern.length === levels.length;
}

// AMQP 0-9-1 topic exchange: words split on ".". "*" matches exactly one word,
// "#" matches zero or more words. Each row records matches after that part of
// the pattern so consecutive "#" wildcards do not repeat the same search.
export function matchAmqpTopic(binding, routingKey) {
  const pattern = binding ? binding.split('.') : [];
  const words = routingKey ? routingKey.split('.') : [];
  let suffix = Array(words.length + 1).fill(false);
  suffix[words.length] = true;
  for (const token of pattern.reverse()) {
    const matches = Array(words.length + 1).fill(false);
    if (token === '#') {
      matches[words.length] = suffix[words.length];
      for (let index = words.length - 1; index >= 0; index -= 1) {
        matches[index] = suffix[index] || matches[index + 1];
      }
    } else {
      for (let index = words.length - 1; index >= 0; index -= 1) {
        matches[index] = (token === '*' || token === words[index]) && suffix[index + 1];
      }
    }
    suffix = matches;
  }
  return suffix[0];
}

// NATS subjects use nonempty, dot-separated tokens. "*" matches one token and
// a terminal ">" matches one or more remaining tokens.
export function matchNats(filter, subject) {
  if (/[*>\s\0]/.test(subject) || /[\s\0]/.test(filter)) return false;
  const pattern = filter.split('.');
  const tokens = subject.split('.');
  if (tokens.some(token => !token) || pattern.some((token, index) => !token
    || (token.includes('*') && token !== '*')
    || (token.includes('>') && (token !== '>' || index !== pattern.length - 1)))) return false;
  for (let index = 0; index < pattern.length; index += 1) {
    if (pattern[index] === '>') return tokens.length > index;
    if (index >= tokens.length) return false;
    if (pattern[index] !== '*' && pattern[index] !== tokens[index]) return false;
  }
  return pattern.length === tokens.length;
}

const stationMessages = [
  ['tide', 'station-07', 'tide', 'level'],
  ['salinity', 'station-12', 'salinity', 'raw'],
  ['flood', 'station-07', 'alert', 'flood'],
  ['heartbeat', null, 'heartbeat', null],
];

function messageName(model, [, station, kind, detail]) {
  const separator = model === 'mqtt' ? '/' : '.';
  const parts = station ? ['bay', station, kind, detail] : ['system', kind];
  return parts.join(separator);
}

// Each subscription: [subscriber, pattern, group or null]. A group shares one copy.
export const routingModels = {
  mqtt: {
    label: 'MQTT 5 topic filters',
    match: matchMqtt,
    subscriptions: [
      ['Dashboard', 'bay/+/tide/level', null],
      ['Archive', 'bay/#', null],
      ['Alert worker A', '$share/alerts/bay/+/alert/#', 'alerts'],
      ['Alert worker B', '$share/alerts/bay/+/alert/#', 'alerts'],
      ['Quality control', 'bay/+/+/raw', null],
      ['Operations monitor', 'system/#', null],
    ],
  },
  amqp: {
    label: 'AMQP 0-9-1 topic exchange',
    match: matchAmqpTopic,
    subscriptions: [
      ['Dashboard', 'bay.*.tide.level', null],
      ['Archive', 'bay.#', null],
      ['Alert worker A', 'bay.*.alert.*', 'alerts queue'],
      ['Alert worker B', 'bay.*.alert.*', 'alerts queue'],
      ['Quality control', 'bay.*.*.raw', null],
      ['Operations monitor', 'system.#', null],
    ],
  },
  nats: {
    label: 'NATS subjects',
    match: matchNats,
    subscriptions: [
      ['Dashboard', 'bay.*.tide.level', null],
      ['Archive', 'bay.>', null],
      ['Alert worker A', 'bay.*.alert.>', 'alerts'],
      ['Alert worker B', 'bay.*.alert.>', 'alerts'],
      ['Quality control', 'bay.*.*.raw', null],
      ['Operations monitor', 'system.>', null],
    ],
  },
};

export const routingMessages = stationMessages.map(([id]) => id);

export function routeMessage(model, messageId) {
  const config = routingModels[model];
  const message = stationMessages.find(([id]) => id === messageId);
  const topic = messageName(model, message);
  const servedGroups = new Set();
  const rows = config.subscriptions.map(([subscriber, pattern, group]) => {
    const matched = config.match(pattern, topic);
    let status = matched ? 'DELIVERED' : 'NO MATCH';
    if (matched && group) {
      if (servedGroups.has(group)) status = 'SHARED · NOT THIS ONE';
      servedGroups.add(group);
    }
    return { subscriber, pattern, group, matched, status };
  });
  const deliveries = rows.filter(row => row.status === 'DELIVERED').length;
  const modes = [];
  if (rows.some(row => row.matched && !row.group)) modes.push('Fan-out');
  if (rows.some(row => row.matched && row.group)) modes.push(model === 'amqp' ? 'Competing' : 'Shared');
  return { topic, rows, deliveries, mode: modes.join(' + ') || 'None' };
}

// ---------------------------------------------------------------------------
// Partitions and consumer groups
// ---------------------------------------------------------------------------

// 32-bit FNV-1a. A stable teaching hash; real clients use their own partitioners.
export function hashKey(key) {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(String(key))) {
    hash ^= byte;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

export function partitionFor(key, partitions) {
  return hashKey(key) % partitions;
}

// Range assignment: sorted partitions and consumers, the first P mod C consumers
// receive one extra partition. Consumers beyond P stay idle.
export function assignRange(partitions, consumers) {
  if (consumers <= 0) return [];
  const base = Math.floor(partitions / consumers);
  const extra = partitions % consumers;
  const result = [];
  let next = 0;
  for (let index = 0; index < consumers; index += 1) {
    const count = base + (index < extra ? 1 : 0);
    result.push(Array.from({ length: count }, (_, offset) => next + offset));
    next += count;
  }
  return result;
}

export const stationLoads = [
  ['station-01', 12], ['station-02', 9], ['station-03', 8],
  ['station-04', 6], ['station-05', 5], ['station-06', 4],
];

export function partitionScenario({ partitions = 6, consumers = 4, keyStrategy = 'station', failFirst = false } = {}) {
  const P = Math.max(1, Math.round(partitions));
  const names = Array.from({ length: Math.max(1, Math.round(consumers)) }, (_, index) => 'C' + (index + 1));
  const live = failFirst ? names.slice(1) : names;
  const perPartition = Array.from({ length: P }, () => 0);
  const stationPartitions = new Map();
  let sequence = 0;
  for (const [station, count] of stationLoads) {
    const used = new Set();
    for (let index = 0; index < count; index += 1) {
      const partition = keyStrategy === 'station' ? partitionFor(station, P) : sequence % P;
      perPartition[partition] += 1;
      used.add(partition);
      sequence += 1;
    }
    stationPartitions.set(station, [...used].sort((a, b) => a - b));
  }
  const assignment = assignRange(P, live.length);
  const consumersView = names.map(name => {
    if (!live.includes(name)) return { name, partitions: [], messages: 0, status: 'OFFLINE' };
    const owned = assignment[live.indexOf(name)];
    const messages = owned.reduce((sum, partition) => sum + perPartition[partition], 0);
    return { name, partitions: owned, messages, status: owned.length ? 'ACTIVE' : 'IDLE' };
  });
  const active = consumersView.filter(view => view.status === 'ACTIVE');
  const total = perPartition.reduce((sum, value) => sum + value, 0);
  const busiest = active.length ? Math.max(...active.map(view => view.messages)) : 0;
  const ordered = [...stationPartitions.values()].filter(list => list.length === 1).length;
  return {
    partitions: P,
    perPartition,
    consumers: consumersView,
    counts: assignment.map(list => list.length),
    active: active.length,
    idle: consumersView.filter(view => view.status === 'IDLE').length,
    total,
    busiest,
    // Ratio of the busiest consumer's share to an even share among active consumers.
    skew: active.length ? busiest / (total / active.length) : 0,
    orderedStations: ordered,
    stationPartitions: Object.fromEntries(stationPartitions),
  };
}

// ---------------------------------------------------------------------------
// Delivery trace: contracts and injected failures
// ---------------------------------------------------------------------------

export const deliveryContracts = {
  qos0: 'At most once (no retry)',
  qos1: 'At least once (application acknowledgement)',
  dedup: 'At least once + transactional inbox',
  qos2: 'MQTT QoS 2 on the subscriber hop',
};

export const deliveryFailures = {
  none: 'None (healthy)',
  frame: 'Lose a frame for message 2',
  crash: 'Application crashes after applying message 2',
  reorder: 'Parallel paths deliver 3 before 2',
};

// One bounded teaching run, with no real network. In the QoS 2 case the
// subscriber session survives a lost protocol frame, but its application
// ledger and the broker have no shared transaction.
export function deliveryTrace(contract = 'qos1', failure = 'none') {
  const steps = [];
  const applied = new Set();
  const keys = new Set();
  const metrics = { published: 0, deliveryAttempts: 0, lost: 0, duplicateEffects: 0, outOfOrder: 0, effects: 0 };
  let highest = 0;
  let id = 0;
  const record = (event, from, to, tags = []) => {
    steps.push({ id, event, from, to, tags, metrics: { ...metrics }, keys: [...keys] });
  };
  const deliver = (retry = false) => {
    metrics.deliveryAttempts += 1;
    if (id < highest) metrics.outOfOrder += 1;
    highest = Math.max(highest, id);
    record('Offer to application', 'Broker', 'Consumer', retry ? ['REPEAT'] : []);
    if (contract === 'dedup' && keys.has(id)) {
      record('Identity already committed', 'Consumer', 'Store', ['SKIPPED']);
      return;
    }
    const duplicate = applied.has(id);
    if (duplicate) metrics.duplicateEffects += 1;
    metrics.effects += 1;
    applied.add(id);
    if (contract === 'dedup') keys.add(id);
    record(contract === 'dedup' ? 'Commit effect and inbox key' : 'Commit effect',
      'Consumer', 'Store', duplicate ? ['DUP EFFECT'] : []);
  };
  const mqttExchange = (loseReceipt, freshPublish = false) => {
    record(freshPublish ? 'PUBLISH with a fresh packet identity for the same event' : 'PUBLISH', 'Broker', 'Consumer');
    if (loseReceipt) {
      record('PUBREC lost before broker receives it', 'Consumer', 'Broker', ['LOST FRAME']);
      record('Reconnect and resume the persistent session', 'Consumer', 'Broker');
      record('Resend PUBLISH with the same packet identity', 'Broker', 'Consumer', ['DUP PACKET']);
      record('Receiver recognises the in-progress exchange', 'Consumer', 'Consumer', ['HELD']);
    }
    record('PUBREC', 'Consumer', 'Broker');
    record('PUBREL', 'Broker', 'Consumer');
    deliver(freshPublish);
    record('PUBCOMP', 'Consumer', 'Broker');
  };
  const order = failure === 'reorder' ? [1, 3, 2, 4] : [1, 2, 3, 4];
  for (const nextId of order) {
    id = nextId;
    const loseFrame = id === 2 && failure === 'frame';
    const crash = id === 2 && failure === 'crash';
    metrics.published += 1;
    if (contract === 'qos0' && loseFrame) {
      metrics.lost += 1;
      record('Publication lost', 'Producer', 'Broker', ['LOST MESSAGE']);
      continue;
    }
    record('Publish event', 'Producer', 'Broker');
    if (contract === 'qos0') {
      deliver();
      if (crash) record('Application stops after committing', 'Consumer', 'Consumer', ['CRASH']);
      continue;
    }
    record(contract === 'qos2' ? 'Broker accepts on upstream hop (abstracted)' : 'Publisher confirm',
      'Broker', 'Producer');
    if (contract === 'qos2') {
      mqttExchange(loseFrame);
      if (crash) {
        record('Application stops after committing; upstream job has no effect receipt', 'Consumer', 'Consumer', ['CRASH']);
        record('Upstream job resubmits the same event as a new publication', 'Producer', 'Broker', ['REPEAT']);
        mqttExchange(false, true);
      }
      continue;
    }
    deliver();
    if (loseFrame || crash) {
      if (crash) record('Application crashes before acknowledging', 'Consumer', 'Consumer', ['CRASH']);
      else record('Application acknowledgement lost', 'Consumer', 'Broker', ['LOST FRAME']);
      record('Broker makes work eligible for redelivery', 'Broker', 'Broker');
      deliver(true);
    }
    record('Application acknowledgement', 'Consumer', 'Broker');
  }
  return { steps, metrics };
}

// ---------------------------------------------------------------------------
// Backpressure and replay (seconds scale)
// ---------------------------------------------------------------------------

export function timeToSaturation(producerRate, consumerRate, cap) {
  if (producerRate <= consumerRate) return 'Never (stable)';
  return cap / (producerRate - consumerRate);
}

// A sender limited to W unacknowledged messages and a round trip of rtt seconds
// can sustain at most W / rtt messages per second.
export function windowThroughput(window, rttSeconds) {
  if (!(rttSeconds > 0)) return null;
  return window / rttSeconds;
}

export function catchUpTime(backlog, producerRate, consumerRate) {
  if (backlog <= 0) return 0;
  if (consumerRate <= producerRate) return 'Does not catch up';
  return backlog / (consumerRate - producerRate);
}

export const flowPolicies = {
  drop: 'Drop when the queue is full',
  throttle: 'Throttle upstream admission',
  log: 'Retain and replay from a log',
};

// Offsets here count records in one contiguous, zero-based log. Real log
// positions can have gaps. 'committed' is the next recorded position to read.
export function replayPositions(logEnd, committed, retained) {
  const floor = Math.max(0, logEnd - retained);
  return { floor, committed, cursor: Math.max(floor, committed), logEnd,
    expired: Math.max(0, floor - committed) };
}

export function backpressureHistory({
  scenario = 'mismatch', policy = 'drop', producerRate = 120, consumerRate = 80,
  cap = 200, offSeconds = 6, duration = 30, retained = 2000,
} = {}) {
  const offStart = 5;
  const log = policy === 'log';
  const rows = [{ t: 0, produced: 0, delivered: 0, throttled: 0, dropped: 0, depth: 0, offline: false,
    ...(log ? { positions: replayPositions(0, 0, retained) } : {}) }];
  let depth = 0;
  let dropped = 0;
  let throttled = 0;
  let delivered = 0;
  let peak = 0;
  let reconnectBacklog = null;
  let firstFull = null;
  let elapsedToClear = null;
  let committed = 0;
  for (let t = 1; t <= duration; t += 1) {
    const offline = scenario === 'disconnect' && t > offStart && t <= offStart + offSeconds;
    const capacity = offline ? 0 : consumerRate;
    const accepted = policy === 'throttle' ? Math.min(producerRate, cap - depth + capacity) : producerRate;
    const stepThrottled = producerRate - accepted;
    const positions = log ? replayPositions(t * producerRate, committed, retained) : null;
    const previousFloor = rows.at(-1).positions?.floor ?? 0;
    const expired = positions ? Math.max(0, positions.floor - Math.max(committed, previousFloor)) : 0;
    const available = positions ? positions.logEnd - positions.cursor : depth + accepted;
    const served = Math.min(capacity, available);
    depth = available - served;
    const overflow = policy === 'drop' ? Math.max(0, depth - cap) : 0;
    depth -= overflow;
    const stepDropped = expired + overflow;
    // The during-tick replay cursor shows where the read would start.
    // Buffer retention can pass the committed position while the reader is offline.
    if (log) committed = served ? positions.cursor + served : committed;
    dropped += stepDropped;
    throttled += stepThrottled;
    delivered += served;
    peak = Math.max(peak, depth);
    if (!log && depth === cap && firstFull === null) firstFull = t;
    if (scenario === 'disconnect') {
      const reconnect = offStart + offSeconds;
      if (t === reconnect) reconnectBacklog = depth;
      if (t >= reconnect && elapsedToClear === null && depth === 0) elapsedToClear = t - reconnect;
    }
    rows.push({ t, produced: producerRate, delivered: served, throttled: stepThrottled,
      dropped: stepDropped, cumulativeDropped: dropped, depth, offline, positions });
  }
  const saturation = log ? 'Log retention applies'
    : scenario === 'disconnect' ? firstFull ?? 'Below cap in this run'
      : timeToSaturation(producerRate, consumerRate, cap);
  return {
    rows,
    metrics: {
      saturation, peak, dropped, throttled, throughput: duration > 0 ? delivered / duration : 0, reconnectBacklog, elapsedToClear,
      catchUp: scenario === 'disconnect' ? catchUpTime(offSeconds === 0 ? 0 : reconnectBacklog ?? 0, producerRate, consumerRate) : null,
    },
  };
}

// ---------------------------------------------------------------------------
// Coastal outage recovery (hours scale)
// ---------------------------------------------------------------------------

export const coastal = { rate: 120, messageBytes: 200 };

export function linkMessageRate(linkKbps, messageBytes = coastal.messageBytes) {
  return (linkKbps * 1000) / (8 * messageBytes);
}

// Hours are nonnegative. Payload service is a fluid rate in messages/s.
// The same drop-new policy and fixed spool capacity apply before and after reconnect.
export function recoveryPlan({ outageHours = 6, bufferHours = 12, linkKbps = 1000 } = {}) {
  const { rate, messageBytes } = coastal;
  const capacity = rate * bufferHours * 3600;
  const produced = rate * outageHours * 3600;
  const stored = Math.min(produced, capacity);
  const lost = produced - stored;
  const linkRate = linkMessageRate(linkKbps, messageBytes);
  const spare = linkRate - rate;
  const drainSeconds = stored === 0 ? 0 : spare > 0 ? stored / spare : null;
  const drainHour = drainSeconds === null ? null : outageHours + drainSeconds / 3600;
  const end = spare < 0 || drainHour === null ? 48 : Math.min(48, drainHour + 1);
  const points = new Set([end, outageHours]);
  for (let hour = 0; hour < end; hour += 0.5) points.add(hour);
  if (drainHour !== null && drainHour <= end) points.add(drainHour);
  const series = [...points].sort((a, b) => a - b).map(hour => {
    if (hour <= outageHours) {
      return { hour, backlog: Math.min(capacity, rate * hour * 3600), reconnectLoss: 0 };
    }
    const demand = hour === drainHour ? 0 : Math.max(0, stored - spare * (hour - outageHours) * 3600);
    return { hour, backlog: Math.min(capacity, demand), reconnectLoss: Math.max(0, demand - capacity) };
  });
  return {
    produced, capacity, stored, lost, linkRate, spare, drainSeconds, series,
    lostAfterReconnect: series.at(-1).reconnectLoss,
    storedBytes: stored * messageBytes,
  };
}

// ---------------------------------------------------------------------------
// Schema evolution
// ---------------------------------------------------------------------------

export const schemaFormats = { avro: 'Apache Avro', protobuf: 'Protocol Buffers (proto3)', json: 'JSON + JSON Schema' };
export const schemaChanges = {
  add: 'Add an optional field with a default',
  remove: 'Remove a field old readers require',
  rename: 'Rename a field (no alias)',
  widen: 'Widen int32 → int64',
  retype: 'Change a field’s type (string → number)',
};
export const rollouts = {
  consumers: 'Upgrade consumers first (needs backward)',
  producers: 'Upgrade producers first (needs forward)',
  mixed: 'Mixed fleet in any order (needs full)',
};

// backward: a reader on the new schema reads data written with the old schema.
// forward: a reader on the old schema reads data written with the new schema.
const schemaRules = {
  avro: {
    add: [true, true, 'Old data lacks the field, so new readers use the default. Old readers ignore the extra field.'],
    remove: [true, false, 'New readers ignore the old field. Old readers have no default for the missing field and fail.'],
    rename: [false, false, 'Avro resolves fields by name. Without an alias each side finds a missing field with no default.'],
    widen: [true, false, 'Avro promotes int to long for new readers. Old int readers cannot read long data.'],
    retype: [false, false, 'string and long have no promotion rule in either direction.'],
  },
  protobuf: {
    add: [true, true, 'A new field number is skipped by old readers. New readers see the default when it is absent.'],
    remove: [true, false, 'Old readers can decode the binary message and see the default or an absent field. Their application requires the removed value. Reserve the number and name.'],
    rename: [true, true, 'Binary encoding uses the field number, so names can change. JSON and text formats break.'],
    widen: [true, 'conditional', 'int32 and int64 share a wire type. Old readers truncate values above the int32 range.'],
    retype: [false, false, 'A length-delimited string and a varint number are different wire types.'],
  },
  json: {
    add: [true, true, 'Readers with an open content model ignore unknown properties and treat the optional one as absent.'],
    remove: [true, false, 'New readers no longer require it. Old readers still list it as required and reject new data.'],
    rename: [false, false, 'Each side finds its required property missing.'],
    widen: [true, false, 'Old readers with a 32-bit maximum reject larger values. JavaScript Number readers also lose integer precision beyond 9,007,199,254,740,991. Use a separately specified string representation or exact integer handling for the full range.'],
    retype: [false, false, 'The declared type no longer validates in either direction.'],
  },
};

export function schemaVerdict(format = 'avro', change = 'add', rollout = 'mixed') {
  const [backward, forward, reason] = schemaRules[format][change];
  const needs = rollout === 'consumers' ? ['backward'] : rollout === 'producers' ? ['forward'] : ['backward', 'forward'];
  const status = { backward, forward };
  const failing = needs.filter(direction => status[direction] !== true);
  const conditional = failing.length > 0 && failing.every(direction => status[direction] === 'conditional');
  const verdict = failing.length === 0 ? 'COMPATIBLE' : conditional ? 'CONDITIONAL' : 'BREAKING';
  const affected = failing.map(direction => direction === 'backward' ? 'New reader, old data (v1 → v2 reader)' : 'Old reader, new data (v2 → v1 reader)');
  let mitigation = 'None needed';
  if (verdict !== 'COMPATIBLE') {
    mitigation = change === 'rename' && format === 'avro' ? 'Add an alias or add-copy-then-remove'
      : change === 'remove' ? 'Upgrade consumers first or keep the field with a default'
        : change === 'widen' ? 'Upgrade consumers first and bound values until they finish'
          : 'Publish a new field or a new topic version';
  }
  const wireForward = format === 'protobuf' && change === 'remove' ? true : forward;
  return { backward, forward, wireForward, reason, needs, verdict, affected, mitigation };
}

// ---------------------------------------------------------------------------
// Protocol selection
// ---------------------------------------------------------------------------

export const requirements = {
  constrained: 'Constrained device or lossy link',
  offline: 'Hold data while a receiver is offline',
  replay: 'Replay history to rebuild state',
  fanout: 'Fan out to many independent receivers',
  requestReply: 'Request–reply',
  browser: 'Deliver directly to a browser',
  httpOnly: 'Receiver accepts HTTPS callbacks only',
  brokerless: 'Direct peers without a central broker',
  realtimeQos: 'Deadline and liveliness QoS between peers',
};

// 2 native, 1 possible with a caveat or add-on, 0 disqualifies.
const capability = {
  'MQTT 5': [2, 2, 0, 2, 2, 1, 0, 0, 0],
  CoAP: [2, 0, 0, 1, 2, 0, 0, 2, 0],
  DDS: [1, 1, 1, 2, 1, 0, 0, 2, 2],
  'AMQP 1.0': [0, 1, 1, 1, 2, 0, 0, 1, 0],
  'RabbitMQ (AMQP 0-9-1)': [0, 2, 1, 2, 2, 0, 0, 0, 0],
  'Core NATS': [1, 0, 0, 2, 2, 1, 0, 0, 0],
  'Apache Kafka': [0, 2, 2, 2, 1, 0, 0, 0, 0],
  'NATS JetStream': [1, 2, 2, 2, 2, 1, 0, 0, 0],
  ZeroMQ: [1, 0, 0, 2, 2, 0, 0, 2, 0],
  WebSocket: [0, 0, 0, 1, 1, 2, 1, 2, 0],
  'Server-sent events': [0, 0, 1, 1, 0, 2, 1, 2, 0],
  gRPC: [0, 0, 0, 0, 2, 1, 1, 2, 0],
  'HTTP webhooks': [0, 1, 0, 1, 0, 0, 2, 2, 0],
  'Redis Streams': [0, 2, 2, 2, 1, 0, 0, 0, 0],
  STOMP: [0, 1, 0, 1, 1, 1, 0, 0, 0],
};

export const caveats = {
  'MQTT 5': 'Session state can cover receiver outages. An offline sender needs its own spool, and a retained value is only the latest.',
  CoAP: 'Observe gives resource updates over a client–server exchange. Add a store for history.',
  DDS: 'Peer discovery usually needs multicast on one network; not for browsers.',
  'AMQP 1.0': 'Links carry transfers. Retention and fan-out depend on the addressed endpoint.',
  'RabbitMQ (AMQP 0-9-1)': 'Route to queues with exchange bindings. Replay requires a stream.',
  'Core NATS': 'Live subjects and request–reply. Use JetStream or an application store for history.',
  'Apache Kafka': 'Heavyweight clients; not for devices or browsers.',
  'NATS JetStream': 'Core NATS alone is at-most-once; durability needs JetStream.',
  ZeroMQ: 'Brokerless library: no durable log, PUB drops at the high-water mark.',
  WebSocket: 'Transport only: no broker, acknowledgement or replay unless you build it.',
  'Server-sent events': 'Server-to-browser only; resume needs the server to keep events by ID.',
  gRPC: 'Point-to-point calls and streams; no fan-out or retention.',
  'HTTP webhooks': 'Add a durable sender retry queue. The receiver verifies signatures and deduplicates.',
  'Redis Streams': 'Budget memory, configure persistence and test trimming and pending entries.',
  STOMP: 'Destinations and persistence depend on the broker. Browser access requires a compatible gateway or WebSocket transport.',
};

export const hopPresets = {
  station: ['Station → gateway', ['constrained', 'offline']],
  backhaul: ['Gateway → centre', ['offline', 'replay', 'fanout']],
  bus: ['Centre service bus', ['replay', 'fanout', 'requestReply']],
  vessel: ['Survey vessel onboard', ['brokerless', 'realtimeQos', 'fanout']],
  dashboard: ['Centre → operator dashboard', ['browser', 'fanout']],
  partner: ['Centre → partner agency', ['httpOnly', 'offline']],
};

export function rankProtocols(selected = [], primary = null) {
  const keys = Object.keys(requirements);
  const primaryIndex = keys.indexOf(primary);
  const indexes = [...new Set(selected)].map(key => keys.indexOf(key)).filter(index => index >= 0);
  return Object.entries(capability).map(([name, scores], order) => {
    const missing = indexes.filter(index => scores[index] === 0).map(index => keys[index]);
    const score = indexes.reduce((sum, index) => sum + scores[index], 0);
    return { name, score, max: indexes.length * 2, primaryFit: scores[primaryIndex] ?? 0, missing,
      disqualified: missing.length > 0, caveat: caveats[name], order };
  }).sort((a, b) => (a.disqualified - b.disqualified) || (b.score - a.score) || (b.primaryFit - a.primaryFit) || (a.order - b.order));
}

export function capabilityTable() {
  return Object.entries(capability).map(([name, scores]) => ({ name, scores }));
}
