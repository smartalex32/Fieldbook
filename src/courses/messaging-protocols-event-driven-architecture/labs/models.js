// Pure, deterministic models for the messaging labs. No React or DOM imports.
// Every function returns plain data so Node tests can check exact values.

// ---------------------------------------------------------------------------
// Routing: topic filters, topic-exchange bindings and subject filters
// ---------------------------------------------------------------------------

// MQTT 5.0 §4.7: levels split on "/". "+" matches exactly one level. "#" must be
// last and matches the parent level and any number of child levels. Wildcards at
// the first level do not match topics that start with "$" (§4.7.2).
export function matchMqtt(filter, topic) {
  const shared = /^\$share\/[^/+#]+\/(.+)$/.exec(filter);
  const pattern = (shared ? shared[1] : filter).split('/');
  const levels = topic.split('/');
  if (topic.startsWith('$') && (pattern[0] === '+' || pattern[0] === '#')) return false;
  for (let index = 0; index < pattern.length; index += 1) {
    const part = pattern[index];
    if (part === '#') return index === pattern.length - 1;
    if (index >= levels.length) return false;
    if (part !== '+' && part !== levels[index]) return false;
  }
  return pattern.length === levels.length;
}

// AMQP 0-9-1 topic exchange: words split on ".". "*" matches exactly one word,
// "#" matches zero or more words.
export function matchAmqpTopic(binding, routingKey) {
  const pattern = binding.split('.');
  const words = routingKey.split('.');
  const match = (p, w) => {
    if (p === pattern.length) return w === words.length;
    if (pattern[p] === '#') {
      for (let skip = w; skip <= words.length; skip += 1) if (match(p + 1, skip)) return true;
      return false;
    }
    if (w === words.length) return false;
    return (pattern[p] === '*' || pattern[p] === words[w]) && match(p + 1, w + 1);
  };
  return match(0, 0);
}

// NATS subjects: tokens split on ".". "*" matches one token, ">" must be last and
// matches one or more remaining tokens.
export function matchNats(filter, subject) {
  const pattern = filter.split('.');
  const tokens = subject.split('.');
  for (let index = 0; index < pattern.length; index += 1) {
    if (pattern[index] === '>') return index === pattern.length - 1 && tokens.length > index;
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
  for (const char of String(key)) {
    hash ^= char.codePointAt(0);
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
  qos0: 'At most once (QoS 0)',
  qos1: 'At least once (QoS 1, consumer ack)',
  dedup: 'At least once + idempotent store',
  qos2: 'QoS 2 hop handshake',
};

export const deliveryFailures = {
  none: 'None (healthy)',
  frame: 'Lose a frame for #2',
  crash: 'Consumer crashes after applying #2, before acknowledging',
  reorder: 'Parallel path delivers #3 before #2',
};

// Lanes: 0 Producer, 1 Broker, 2 Consumer, 3 Store (application effects).
export function deliveryTrace(contract = 'qos1', failure = 'none') {
  const steps = [];
  const applied = [];
  const keys = new Set();
  const delivered = [];
  let lost = 0;
  let duplicates = 0;
  const push = (event, from, to, tags = []) => steps.push({ event, from, to, tags, ledger: applied.length, keys: [...keys].join(', ') || '—' });
  const deliver = (id, retry = false) => {
    delivered.push(id);
    push((retry ? 'Redeliver #' : 'Deliver #') + id, 1, 2, retry ? ['DUP'] : []);
    if (contract === 'dedup' && keys.has(id)) {
      push('Skip #' + id + ' · key already stored', 2, 3, ['SKIPPED']);
      return;
    }
    if (applied.includes(id)) duplicates += 1;
    applied.push(id);
    if (contract === 'dedup') keys.add(id);
    push('Apply #' + id + (contract === 'dedup' ? ' and store key in one transaction' : ''), 2, 3, applied.filter(x => x === id).length > 1 ? ['DUP EFFECT'] : []);
  };
  const order = failure === 'reorder' ? [1, 3, 2, 4] : [1, 2, 3, 4];
  for (const id of order) {
    const lossHere = failure === 'frame' && id === 2;
    if (contract === 'qos0') {
      if (lossHere) {
        push('Publish #' + id + ' · lost in transit', 0, 1, ['LOST']);
        lost += 1;
        continue;
      }
      push('Publish #' + id, 0, 1);
      deliver(id);
      continue;
    }
    push('Publish #' + id, 0, 1);
    push('Broker stores #' + id + ' and confirms', 1, 0);
    if (contract === 'qos2') {
      deliver(id);
      if (lossHere) {
        push('PUBREC for #' + id + ' lost', 2, 1, ['LOST']);
        push('Resend PUBLISH #' + id + ' [DUP]', 1, 2, ['DUP']);
        push('Packet ID already held · not delivered again', 2, 2, ['SKIPPED']);
      }
      if (failure === 'crash' && id === 2) {
        push('Consumer crashes · session state lost', 2, 2, ['CRASH']);
        deliver(id, true);
      }
      push('PUBREC → PUBREL → PUBCOMP for #' + id, 2, 1);
      continue;
    }
    deliver(id);
    if (lossHere) {
      push('Ack for #' + id + ' lost', 2, 1, ['LOST']);
      deliver(id, true);
    } else if (failure === 'crash' && id === 2) {
      push('Consumer crashes before ack', 2, 2, ['CRASH']);
      deliver(id, true);
    }
    push('Ack #' + id, 2, 1);
  }
  let highest = 0;
  let outOfOrder = 0;
  for (const id of delivered) {
    if (id < highest) outOfOrder += 1;
    highest = Math.max(highest, id);
  }
  return {
    steps,
    metrics: {
      published: 4,
      deliveredFrames: delivered.length,
      lost,
      duplicateEffects: duplicates,
      outOfOrder,
      effects: applied.length,
    },
  };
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
  if (!(rttSeconds > 0)) return Infinity;
  return window / rttSeconds;
}

export function catchUpTime(backlog, producerRate, consumerRate) {
  if (backlog <= 0) return 0;
  if (consumerRate <= producerRate) return 'Does not catch up';
  return backlog / (consumerRate - producerRate);
}

export const flowPolicies = {
  drop: 'Drop at cap (ZeroMQ PUB, MQTT QoS 0 queue)',
  throttle: 'Throttle sender (credit, Receive Maximum)',
  log: 'Durable log (retain and replay from offset)',
};

export function backpressureHistory({
  scenario = 'mismatch', policy = 'drop', producerRate = 120, consumerRate = 80, cap = 200, offSeconds = 6, duration = 30,
} = {}) {
  const offStart = 5;
  const rows = [{ t: 0, produced: 0, delivered: 0, throttled: 0, dropped: 0, depth: 0, offline: false }];
  let depth = 0;
  let dropped = 0;
  let throttled = 0;
  let delivered = 0;
  let peak = 0;
  let reconnectBacklog = null;
  for (let t = 1; t <= duration; t += 1) {
    const offline = scenario === 'disconnect' && t > offStart && t <= offStart + offSeconds;
    const capacity = offline ? 0 : consumerRate;
    let offered = producerRate;
    let accepted = offered;
    let stepThrottled = 0;
    let stepDropped = 0;
    if (policy === 'throttle') {
      accepted = Math.max(0, Math.min(offered, cap - depth + capacity));
      stepThrottled = offered - accepted;
    }
    const available = depth + accepted;
    const served = Math.min(capacity, available);
    depth = available - served;
    if (policy === 'drop' && depth > cap) {
      stepDropped = depth - cap;
      depth = cap;
    }
    dropped += stepDropped;
    throttled += stepThrottled;
    delivered += served;
    peak = Math.max(peak, depth);
    if (scenario === 'disconnect' && t === offStart + offSeconds) reconnectBacklog = depth;
    rows.push({ t, produced: offered, delivered: served, throttled: stepThrottled, dropped: stepDropped, depth, offline });
  }
  const bounded = policy !== 'log';
  const saturation = bounded ? timeToSaturation(producerRate, consumerRate, cap) : 'No cap (lag grows)';
  let catchUp = null;
  if (scenario === 'disconnect') {
    catchUp = offSeconds === 0 ? 0 : catchUpTime(reconnectBacklog ?? 0, policy === 'throttle' ? 0 : producerRate, consumerRate);
  }
  return {
    rows,
    metrics: {
      saturation,
      peak,
      dropped,
      throttled,
      throughput: delivered / duration,
      catchUp,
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

export function recoveryPlan({ outageHours = 6, bufferHours = 12, linkKbps = 1000 } = {}) {
  const { rate, messageBytes } = coastal;
  const produced = rate * outageHours * 3600;
  const stored = rate * Math.min(outageHours, bufferHours) * 3600;
  const lost = produced - stored;
  const linkRate = linkMessageRate(linkKbps, messageBytes);
  const spare = linkRate - rate;
  const drainSeconds = stored === 0 ? 0 : spare > 0 ? stored / spare : Infinity;
  const utilisation = rate / linkRate;
  const series = [];
  const end = Math.min(48, outageHours + (Number.isFinite(drainSeconds) ? drainSeconds / 3600 : 48) + 1);
  for (let hour = 0; hour <= end + 1e-9 && series.length < 120; hour += 0.5) {
    let backlog;
    if (hour <= outageHours) backlog = rate * Math.min(hour, bufferHours) * 3600;
    else backlog = spare > 0 ? Math.max(0, stored - spare * (hour - outageHours) * 3600) : stored + Math.max(0, -spare) * (hour - outageHours) * 3600;
    series.push({ hour, backlog });
  }
  return {
    produced, stored, lost, linkRate, spare, drainSeconds, utilisation, series,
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
    remove: [true, true, 'Wire-compatible, but old readers silently see the default value. Reserve the number and name.'],
    rename: [true, true, 'Binary encoding uses the field number, so names can change. JSON and text formats break.'],
    widen: [true, 'conditional', 'int32 and int64 share a wire type. Old readers truncate values above the int32 range.'],
    retype: [false, false, 'A length-delimited string and a varint number are different wire types.'],
  },
  json: {
    add: [true, true, 'Readers with an open content model ignore unknown properties and treat the optional one as absent.'],
    remove: [true, false, 'New readers no longer require it. Old readers still list it as required and reject new data.'],
    rename: [false, false, 'Each side finds its required property missing.'],
    widen: [true, false, 'New readers accept old values. Old readers with a 32-bit maximum reject larger values.'],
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
  return { backward, forward, reason, needs, verdict, affected, mitigation };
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
  httpOnly: 'Receiver accepts only HTTPS',
  brokerless: 'No central server or broker',
  realtimeQos: 'Deadline and liveliness QoS between peers',
};

// 2 native, 1 possible with a caveat or add-on, 0 disqualifies.
const capability = {
  'MQTT 5': [2, 2, 0, 2, 2, 1, 0, 0, 0],
  CoAP: [2, 0, 0, 1, 2, 0, 0, 2, 0],
  DDS: [1, 1, 1, 2, 1, 0, 0, 2, 2],
  'AMQP / RabbitMQ': [0, 2, 1, 2, 2, 1, 0, 1, 0],
  'Apache Kafka': [0, 2, 2, 2, 1, 0, 0, 0, 0],
  'NATS JetStream': [1, 2, 2, 2, 2, 1, 0, 0, 0],
  ZeroMQ: [1, 0, 0, 2, 2, 0, 0, 2, 0],
  WebSocket: [0, 0, 0, 1, 1, 2, 1, 2, 0],
  'Server-sent events': [0, 0, 1, 1, 0, 2, 1, 2, 0],
  gRPC: [0, 0, 0, 0, 2, 1, 1, 2, 0],
  'HTTP webhooks': [0, 1, 0, 1, 0, 0, 2, 2, 0],
};

export const caveats = {
  'MQTT 5': 'Retained message keeps the last value only; history needs another store.',
  CoAP: 'Client–server over UDP; Observe gives updates, not durable queues.',
  DDS: 'Peer discovery usually needs multicast on one network; not for browsers.',
  'AMQP / RabbitMQ': 'Broker-based; replay needs a RabbitMQ stream rather than a queue.',
  'Apache Kafka': 'Heavyweight clients; not for devices or browsers.',
  'NATS JetStream': 'Core NATS alone is at-most-once; durability needs JetStream.',
  ZeroMQ: 'Brokerless library: no durable log, PUB drops at the high-water mark.',
  WebSocket: 'Transport only: no broker, acknowledgement or replay unless you build it.',
  'Server-sent events': 'Server-to-browser only; resume needs the server to keep events by ID.',
  gRPC: 'Point-to-point calls and streams; no fan-out or retention.',
  'HTTP webhooks': 'Sender retries over HTTPS; receiver must verify signatures and deduplicate.',
};

export const hopPresets = {
  station: ['Station → gateway', ['constrained', 'offline']],
  backhaul: ['Gateway → centre', ['offline', 'replay', 'fanout']],
  bus: ['Centre service bus', ['replay', 'fanout', 'requestReply']],
  vessel: ['Survey vessel onboard', ['brokerless', 'realtimeQos', 'fanout']],
  dashboard: ['Centre → operator dashboard', ['browser', 'fanout']],
  partner: ['Centre → partner agency', ['httpOnly', 'offline']],
};

export function rankProtocols(selected = []) {
  const keys = Object.keys(requirements);
  const indexes = selected.map(key => keys.indexOf(key)).filter(index => index >= 0);
  return Object.entries(capability).map(([name, scores], order) => {
    const missing = indexes.filter(index => scores[index] === 0).map(index => keys[index]);
    const score = indexes.reduce((sum, index) => sum + scores[index], 0);
    return { name, score, max: indexes.length * 2, missing, disqualified: missing.length > 0, caveat: caveats[name], order };
  }).sort((a, b) => (a.disqualified - b.disqualified) || (b.score - a.score) || (a.order - b.order));
}

export function capabilityTable() {
  return Object.entries(capability).map(([name, scores]) => ({ name, scores }));
}
