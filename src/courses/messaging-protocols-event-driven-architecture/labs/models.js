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
  const segments = Array.from({ length: P }, () => []);
  let sequence = 0;
  for (const [station, count] of stationLoads) {
    const used = new Set();
    for (let index = 0; index < count; index += 1) {
      const partition = keyStrategy === 'station' ? partitionFor(station, P) : sequence % P;
      perPartition[partition] += 1;
      if (segments[partition].at(-1)?.station === station) segments[partition].at(-1).count += 1;
      else segments[partition].push({ station, count: 1 });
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
    // Records of each partition as runs of one station.
    segments,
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
  qos0: 'At most once, no retry',
  qos1: 'At least once',
  dedup: 'Same, with an inbox',
  qos2: 'MQTT QoS 2 to the consumer',
};

export const deliveryFailures = {
  none: 'Nothing',
  frame: 'A packet for message 2 is lost',
  crash: 'The consumer crashes after alert 2',
  reorder: 'Message 3 overtakes message 2',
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
    if (contract === 'qos2') record('Hand to application', 'Consumer', 'Consumer', retry ? ['REPEAT'] : []);
    else record('Offer to application', 'Broker', 'Consumer', retry ? ['REPEAT'] : []);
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
  const publish = nextId => {
    id = nextId;
    metrics.published += 1;
    if (contract === 'qos0' && id === 2 && failure === 'frame') {
      metrics.lost += 1;
      record('Publication lost', 'Producer', 'Broker', ['LOST MESSAGE']);
      return false;
    }
    record('Publish event', 'Producer', 'Broker');
    if (contract !== 'qos0') {
      record(contract === 'qos2' ? 'Broker accepts the event' : 'Publisher confirm', 'Broker', 'Producer');
    }
    return true;
  };
  const handOver = nextId => {
    id = nextId;
    const loseFrame = id === 2 && failure === 'frame';
    const crash = id === 2 && failure === 'crash';
    if (contract === 'qos0') {
      deliver();
      if (crash) record('Application stops after committing', 'Consumer', 'Consumer', ['CRASH']);
      return;
    }
    if (contract === 'qos2') {
      mqttExchange(loseFrame);
      if (crash) {
        record('Application stops after committing, so the producer gets no receipt', 'Consumer', 'Consumer', ['CRASH']);
        record('Producer sends the same event again as a new publication', 'Producer', 'Broker', ['REPEAT']);
        mqttExchange(false, true);
      }
      return;
    }
    deliver();
    if (loseFrame || crash) {
      if (crash) record('Application crashes before acknowledging', 'Consumer', 'Consumer', ['CRASH']);
      else record('Application acknowledgement lost', 'Consumer', 'Broker', ['LOST FRAME']);
      record('Broker makes work eligible for redelivery', 'Broker', 'Broker');
      deliver(true);
    }
    record('Application acknowledgement', 'Consumer', 'Broker');
  };
  // Each round publishes its messages first and then hands them over. In the
  // reordered run, 2 leaves the producer before 3 and reaches the consumer after it.
  const rounds = failure === 'reorder' ? [[[1], [1]], [[2, 3], [3, 2]], [[4], [4]]] : [1, 2, 3, 4].map(next => [[next], [next]]);
  for (const [published, delivered] of rounds) {
    const stored = published.filter(publish);
    delivered.filter(next => stored.includes(next)).forEach(handOver);
  }
  return { steps, metrics };
}

// The label beside an arrow and one plain sentence for every event of a trace.
const stepWords = [
  [/^Publish event/, 'publish', 'The producer sends message # to the broker.'],
  [/^Publication lost/, 'publish', 'Message # is lost on its way to the broker.'],
  [/^Producer sends/, 'publish again', 'The producer never hears that the alert was saved, so it sends message # again as a new one.'],
  [/^Publisher confirm|^Broker accepts/, 'confirm', 'The broker confirms that it has message #.'],
  [/^Offer/, 'message', 'The broker sends message # to the consumer.'],
  [/^Hand to/, 'to the program', 'The consumer’s MQTT client hands message # to the program behind it.'],
  [/^Commit effect and/, 'alert + key', 'The consumer saves the alert and the key of message # together.'],
  [/^Commit/, 'alert', 'The consumer saves the alert for message #.'],
  [/^Identity already/, 'key known', 'The key of message # is already in the inbox, so no second alert is saved.'],
  [/^Application acknowledgement lost/, 'done', 'The acknowledgement for message # is lost.'],
  [/^Application acknowledgement/, 'done', 'The consumer tells the broker that message # is done.'],
  [/crashes|stops/, 'crash', 'The consumer crashes after it has saved the alert for message #.'],
  [/^Broker makes/, 'offers it again', 'The broker has no acknowledgement for message #, so it will send it again.'],
  [/^Reconnect/, 'reconnect', 'The consumer connects again and continues its old session.'],
  [/^PUBLISH with/, 'PUBLISH', 'The broker sends message # with a new packet number, so the consumer cannot see that it is a repeat.'],
  [/^Resend/, 'PUBLISH', 'The broker sends message # again with the same packet number.'],
  [/^PUBLISH/, 'PUBLISH', 'The broker sends message # to the consumer.'],
  [/^Receiver recognises/, 'same number', 'The consumer knows this packet number, so it will hand message # over only once.'],
  [/^PUBREC lost/, 'PUBREC', 'The receipt for message # is lost.'],
  [/^PUBREC/, 'PUBREC', 'The consumer confirms that it has received message #.'],
  [/^PUBREL/, 'PUBREL', 'The broker tells the consumer that it may hand message # over.'],
  [/^PUBCOMP/, 'PUBCOMP', 'The consumer confirms that the exchange for message # is complete.'],
];

export function describeStep({ id, event }) {
  const [, name, sentence] = stepWords.find(([pattern]) => pattern.test(event)) ?? [];
  return name ? { name, sentence: sentence.replace('#', id) } : null;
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
    retype: [false, false, 'A length-delimited string and a varint number are different wire types. Many parsers skip the field without an error, and some refuse the message.'],
  },
  json: {
    add: [true, true, 'Readers with an open content model ignore unknown properties and treat the optional one as absent.'],
    remove: [true, false, 'New readers no longer require it. Old readers still list it as required and reject new data.'],
    rename: [false, false, 'Each side finds its required property missing.'],
    widen: [true, 'conditional', 'Old readers with a 32-bit maximum reject larger values. JavaScript Number readers also lose integer precision beyond 9,007,199,254,740,991. Use a separately specified string representation or exact integer handling for the full range.'],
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

/**
 * What a reader makes of one message, field by field: [field, value in the message, value the program gets, state].
 * read: understood. default: filled in or skipped as intended. blank: decoded, but the program needs a value. cut: altered.
 * fail: the message or the field is refused.
 */
export function schemaReads(format = 'avro', change = 'add') {
  const number = format === 'protobuf';
  const read = (field, value) => [field, value, value, 'read'];
  const station = read('station', '07');
  const refused = (field, value) => [field, value, null, 'fail'];
  const skipped = (field, value) => [field, value, 'skipped', 'default'];
  const pair = {
    add: { backward: [read('level', '1.6'), ['salinity', null, 'none', 'default']], forward: [read('level', '1.6'), skipped('salinity', '31.4')] },
    remove: { backward: [read('level', '1.6'), skipped('unit', 'm')], forward: [read('level', '1.6'), number ? ['unit', null, 'empty', 'blank'] : refused('unit', null)] },
    rename: number ? { backward: [read('field 2', '1.6')], forward: [read('field 2', '1.6')] }
      : { backward: [skipped('waterLevel', '1.6'), refused('level', null)], forward: [skipped('level', '1.6'), refused('waterLevel', null)] },
    widen: { backward: [read('count', '82')], forward: [number ? ['count', '3 billion', '−1.29 billion', 'cut'] : refused('count', '3 billion')] },
    retype: number ? { backward: [['count', '“82”', 'no value', 'blank']], forward: [['count', '83', 'no value', 'blank']] }
      : { backward: [refused('count', '“82”')], forward: [refused('count', '83')] },
  }[change];
  return { backward: [station, ...pair.backward], forward: [station, ...pair.forward] };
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
  WebSocket: [0, 0, 0, 1, 1, 2, 0, 2, 0],
  'Server-sent events': [0, 0, 1, 1, 0, 2, 0, 2, 0],
  gRPC: [0, 0, 0, 0, 2, 1, 0, 2, 0],
  'HTTP webhooks': [0, 1, 0, 1, 0, 0, 2, 2, 0],
  'Redis Streams': [0, 2, 2, 2, 1, 0, 0, 0, 0],
  STOMP: [0, 1, 0, 1, 1, 1, 0, 0, 0],
};

export const caveats = {
  'MQTT 5': 'Session state can cover receiver outages. An offline sender needs its own spool, and a retained value is only the latest. A browser connects over WebSocket.',
  CoAP: 'Observe gives resource updates over a client–server exchange. Add a store for history.',
  DDS: 'Peer discovery usually needs multicast on one network; not for browsers.',
  'AMQP 1.0': 'Links carry transfers. Retention and fan-out depend on the addressed endpoint.',
  'RabbitMQ (AMQP 0-9-1)': 'Route to queues with exchange bindings. Replay requires a stream.',
  'Core NATS': 'Live subjects and request–reply. Use JetStream or an application store for history. A browser connects over the server’s WebSocket listener.',
  'Apache Kafka': 'Heavyweight clients; not for devices or browsers.',
  'NATS JetStream': 'Stores and replays messages. To reach a browser, add the server’s WebSocket listener and a NATS client in the page, or a gateway.',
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

// ---------------------------------------------------------------------------
// Fan-out and competing workers
// ---------------------------------------------------------------------------

/** Who receives each reading. The alert workers take turns. The archive has its own copy, or joins their queue. */
const alertWorkers = ['Alert A', 'Alert B', 'Alert C', 'Alert D'];
const alertQueueOf = ({ workers, archiveShares }) => [...alertWorkers.slice(0, workers), ...(archiveShares ? ['Archive'] : [])];

/** Publish one more reading. Its receivers are settled now, so later changes leave it alone. */
export function publishReading(messages, { workers = 2, archiveShares = false } = {}) {
  const queue = alertQueueOf({ workers, archiveShares });
  const taker = queue[(queue.indexOf(messages.at(-1)?.taker) + 1) % queue.length];
  return [...messages, { id: messages.length + 1, taker, receivers: ['Forecast', ...(archiveShares ? [] : ['Archive']), taker] }];
}

export function fanoutHistory(messages, { workers = 2, archiveShares = false } = {}) {
  const alertQueue = alertQueueOf({ workers, archiveShares });
  const receivedBy = name => messages.filter(message => message.receivers.includes(name)).map(({ id }) => id);
  const shown = alertWorkers.filter(name => alertQueue.includes(name) || receivedBy(name).length);
  return {
    messages, alertQueue,
    receivers: ['Forecast', 'Archive', ...shown].map(name => {
      const gone = alertWorkers.includes(name) && !alertQueue.includes(name);
      return { name, gone, shares: gone || alertQueue.includes(name), received: receivedBy(name) };
    }),
  };
}

/** Compare a filter with a route level by level, and stop at the first difference. */
export function compareLevels(model, pattern, topic) {
  const separator = model === 'mqtt' ? '/' : '.';
  const parts = pattern.replace(/^\$share\/[^/]+\//, '').split(separator);
  const levels = topic.split(separator);
  const rows = [];
  for (let index = 0; index < Math.max(parts.length, levels.length); index += 1) {
    const [part, level] = [parts[index], levels[index]];
    if (part === '#' || part === '>') {
      const rest = levels.slice(index);
      const fits = part === '#' || rest.length > 0;
      rows.push({ part, level: rest.join(separator), wildcard: true, fits });
      return { rows, matches: fits };
    }
    const wildcard = part === '+' || part === '*';
    const fits = part !== undefined && level !== undefined && (wildcard || part === level);
    rows.push({ part, level, wildcard, fits });
    if (!fits) return { rows, matches: false };
  }
  return { rows, matches: true };
}

// ---------------------------------------------------------------------------
// One worker, one queue and one message that can never succeed
// ---------------------------------------------------------------------------

export const poisonQueue = ['E18', 'E19', 'E20', 'E21', 'E22', 'E23'];

/** One attempt per turn. A failed message returns to the front, or leaves for the dead letters at the limit (0 means no limit). */
export function poisonHistory({ limit = 0, turns = 10, bad = 'E20' } = {}) {
  const frames = [{ turn: 0, queue: [...poisonQueue], saved: [], dead: [], attempts: 0, tried: null, result: null }];
  let attempts = 0;
  for (let turn = 1; turn <= turns; turn += 1) {
    const { queue: [tried, ...rest], saved, dead } = frames.at(-1);
    if (tried === undefined) break;
    attempts += tried === bad ? 1 : 0;
    if (tried !== bad) frames.push({ turn, queue: rest, saved: [...saved, tried], dead, attempts, tried, result: 'saved' });
    else if (limit > 0 && attempts >= limit) frames.push({ turn, queue: rest, saved, dead: [...dead, tried], attempts, tried, result: 'dead' });
    else frames.push({ turn, queue: [tried, ...rest], saved, dead, attempts, tried, result: 'failed' });
  }
  return frames;
}

// ---------------------------------------------------------------------------
// Late and repeated versions at a display
// ---------------------------------------------------------------------------

export const versionArrivals = [41, 43, 42, 43];

/** What a display does with each arrival. `shown` lists every number it has displayed, in order. */
export function versionHistory(policy = 'any', arrivals = versionArrivals) {
  const frames = [{ arrival: null, action: 'start', shown: [], held: [], ignored: [] }];
  for (const arrival of arrivals) {
    let { shown, held, ignored } = frames.at(-1);
    const current = shown.at(-1) ?? null;
    let action = 'shown';
    if (policy === 'any' || current === null || (policy === 'higher' && arrival > current)) shown = [...shown, arrival];
    else if (arrival <= current || held.includes(arrival)) { ignored = [...ignored, arrival]; action = 'ignored'; }
    else {
      held = [...held, arrival].sort((a, b) => a - b);
      shown = [...shown];
      while (held[0] === shown.at(-1) + 1) shown.push(held.shift());
      action = shown.length > frames.at(-1).shown.length ? 'shown' : 'held';
    }
    frames.push({ arrival, action, shown, held: [...held], ignored });
  }
  return frames;
}

// ---------------------------------------------------------------------------
// Repair a range of a retained log
// ---------------------------------------------------------------------------

/** Positions are whole numbers. `end` is the next position to be written, and the bad range includes both of its ends. */
export function repairPlan({ start = 1300, retained = 400, end = 1600, bad = [1300, 1500] } = {}) {
  const floor = Math.max(0, end - retained);
  const from = Math.max(start, floor);
  const total = bad[1] - bad[0] + 1;
  const repaired = Math.max(0, Math.min(bad[1], end - 1) - Math.max(bad[0], from) + 1);
  const expired = Math.min(total, Math.max(0, floor - bad[0]));
  return { floor, from, end, read: end - from, total, repaired, expired, skipped: total - repaired - expired };
}

// ---------------------------------------------------------------------------
// Batches on one link
// ---------------------------------------------------------------------------

/** A batch leaves when it is full or when the linger time is over, whichever comes first. */
export function batchPlan({ batch = 1, lingerMs = 500, copies = 1, rate = coastal.rate, bodyBytes = coastal.messageBytes, headerBytes = 40 } = {}) {
  const size = Math.min(batch, Math.floor(rate * lingerMs / 1000 + 1e-9) + 1);
  const bytesEach = bodyBytes + headerBytes / size;
  return { size, bytesEach, bitRate: rate * copies * bytesEach * 8, oldestWaitMs: size < batch ? lingerMs : (size - 1) * 1000 / rate };
}

// ---------------------------------------------------------------------------
// CoAP confirmable request with a sleeping receiver
// ---------------------------------------------------------------------------

/** The wait doubles after each of at most four retransmissions (RFC 7252, section 4.2). Transit takes 0.5 s each way. */
export function coapExchange({ initial = 2, wakesAt = 0, retransmissions = 4, transit = 0.5 } = {}) {
  const sends = Array.from({ length: retransmissions + 1 }, (_, index) => initial * (2 ** index - 1));
  const giveUpAt = initial * (2 ** (retransmissions + 1) - 1);
  const heard = sends.findIndex(at => at + transit >= wakesAt);
  const used = heard < 0 ? sends : sends.slice(0, heard + 1);
  const acknowledgedAt = heard < 0 ? null : sends[heard] + 2 * transit;
  return { sends: used, heard: heard < 0 ? null : heard, acknowledgedAt, giveUpAt, all: sends };
}

// ---------------------------------------------------------------------------
// Browser resume after a lost connection
// ---------------------------------------------------------------------------

/** One event a second. The server keeps the newest `kept` events and the browser last saw event `last`. */
export function resumePlan({ away = 10, kept = 40, last = 80 } = {}) {
  const newest = last + away;
  const oldest = Math.max(1, newest - kept + 1);
  const missed = away;
  const replay = last + 1 >= oldest;
  return { newest, oldest, missed, replay, gone: replay ? 0 : oldest - (last + 1), sent: replay ? missed : 0 };
}

// ---------------------------------------------------------------------------
// Database change, event and consumer effect
// ---------------------------------------------------------------------------

/**
 * One correction. `design` is direct, outbox or inbox (an outbox with a consumer inbox). `crash` is none, saved (after the
 * database commit) or published (after the broker accepted the event). Times are in seconds.
 */
export function outboxHistory({ design = 'direct', crash = 'none' } = {}) {
  const messages = [];
  const direct = design === 'direct';
  const stopAt = crash === 'none' ? null : crash === 'saved' ? 3 : 7;
  const backAt = stopAt === null ? null : stopAt + 4;
  const publishes = crash === 'saved' ? (direct ? [] : [8]) : crash === 'published' && !direct ? [4, 12] : [4];
  for (const at of publishes) messages.push({ kind: 'event', at, arrive: at + 2 }, { kind: 'deliver', at: at + 3, arrive: at + 5 });
  const arrivals = publishes.map(at => at + 5);
  const effects = design === 'inbox' ? arrivals.slice(0, 1) : arrivals;
  const markedAt = direct || !publishes.length ? null : publishes.at(-1) + 3;
  return {
    messages, stopAt, backAt, savedAt: 2, effects, repeats: arrivals.filter(at => !effects.includes(at)), markedAt,
    moments: [...new Set([0, 2, stopAt, backAt, markedAt, ...messages.flatMap(({ at, arrive }) => [at, arrive])].filter(at => at !== null))].sort((a, b) => a - b),
  };
}

// ---------------------------------------------------------------------------
// Event store, snapshot and a read view that trails behind
// ---------------------------------------------------------------------------

export const calibrationEvents = [
  ['Installed', null], ['Approved', 0.04], ['Revoked', null], ['Approved', 0.01], ['Requested', undefined], ['Approved', 0.03],
  ['Revoked', null], ['Requested', undefined], ['Requested', undefined], ['Approved', 0.02], ['Approved', 0.03], ['Revoked', null],
];

/** Correction in metres after the first `version` events. null means uncalibrated. A request changes nothing. */
export function calibrationAt(version, snapshot = null) {
  let correction = snapshot ? snapshot.correction : null;
  const from = snapshot ? snapshot.version : 0;
  for (const [, value] of calibrationEvents.slice(from, version)) if (value !== undefined) correction = value;
  return { version, correction, replayed: Math.max(0, version - from) };
}

export function projectionPlan({ version = 11, behind = 1, useSnapshot = true, snapshotAt = 10 } = {}) {
  const usable = useSnapshot && version >= snapshotAt;
  const snapshot = usable ? { version: snapshotAt, correction: calibrationAt(snapshotAt).correction } : null;
  const viewVersion = Math.max(0, version - behind);
  return { snapshot, write: calibrationAt(version, snapshot), view: calibrationAt(viewVersion) };
}

// ---------------------------------------------------------------------------
// Event-time window with late readings
// ---------------------------------------------------------------------------

/** Minutes after 10:00: when the level was measured and when it arrived. */
export const windowReadings = [
  { event: 2, arrival: 2, level: 1.2 }, { event: 5, arrival: 6, level: 1.5 }, { event: 8, arrival: 8.5, level: 1.8 },
  { event: 12, arrival: 12, level: 2 }, { event: 9, arrival: 15, level: 1.9 }, { event: 16, arrival: 16.5, level: 2.1 }, { event: 20, arrival: 20, level: 2.2 },
];

/**
 * The watermark trails the newest event time by `lag` minutes. It closes the window (0, 10] when it reaches 10. A reading for
 * the closed window still revises the result while the watermark is below 10 + `allowed`.
 */
export function windowRun({ lag = 0, allowed = 5, end = 10 } = {}) {
  let newest = -Infinity;
  const values = [];
  const results = [];
  const rows = windowReadings.map(reading => {
    const before = newest - lag;
    newest = Math.max(newest, reading.event);
    const watermark = newest - lag;
    const inside = reading.event > 0 && reading.event <= end;
    const late = inside && before >= end;
    const kept = inside && (!late || before < end + allowed);
    if (kept) values.push(reading.level);
    const mean = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
    if (watermark >= end && mean !== null && (results.length === 0 || (late && kept))) results.push({ at: reading.arrival, mean, count: values.length });
    return { ...reading, inside, late, kept, watermark };
  });
  return { rows, results, dropped: rows.filter(({ inside, kept }) => inside && !kept).length };
}
