// Each function returns a bounded synthetic history. Step labels present what
// happened; the structured state is the evidence shown in the lab and tested.
export function exchangeHistory(fault = 'healthy', deadlineMs = 100) {
  const delivered = fault !== 'request';
  const replyMs = fault === 'slow' ? 140 : 60;
  const frames = [
    { atMs: 0, label: 'Kiosk sends a reservation request.', holds: 0, caller: 'Waiting' },
  ];
  if (delivered) {
    frames.push({ atMs: 20, label: 'Service receives the request.', holds: 0, caller: 'Waiting' });
    frames.push({
      atMs: 40, label: fault === 'reply' ? 'Service commits the hold. The reply is lost.' : 'Service commits the hold and sends a reply.',
      holds: 1, caller: 'Waiting',
    });
  }
  // The control sets 60–160 ms. An arrival at the deadline counts as on time.
  if (!delivered || fault === 'reply' || replyMs > deadlineMs) {
    frames.push({ atMs: deadlineMs, label: 'Deadline expires without a reply.', holds: Number(delivered), caller: 'Unknown' });
  }
  if (delivered && fault !== 'reply') {
    const onTime = replyMs <= deadlineMs;
    frames.push({
      atMs: replyMs, label: onTime ? 'Kiosk receives confirmation.' : 'Reply arrives after the kiosk has stopped waiting.',
      holds: 1, caller: onTime ? 'Confirmed' : 'Unknown',
    });
  }
  return frames;
}

export function compareVectors(left, right) {
  const smaller = left.some((value, index) => value < right[index]);
  const larger = left.some((value, index) => value > right[index]);
  if (smaller && larger) return 'Concurrent';
  if (smaller) return 'Before';
  if (larger) return 'After';
  return 'Equal';
}

// Indices address fixed process identities. A receive references a prior send.
// Wall-clock offset is attached to C only and leaves the causal history intact.
export function clockHistory(offsetMs = 0) {
  const schedule = [
    { process: 0, atMs: 10, label: 'A records a shelf count.' },
    { process: 1, atMs: 15, label: 'B records its own count.' },
    { process: 0, atMs: 20, label: 'A sends an update to B.' },
    { process: 2, atMs: 25, label: 'C records an independent count.' },
    { process: 1, atMs: 40, label: 'B receives A’s update.', receive: 2 },
  ];
  const scalars = [0, 0, 0];
  const vectors = Array.from({ length: 3 }, () => [0, 0, 0]);
  const events = [];
  for (const step of schedule) {
    const { process, atMs, receive } = step;
    const message = events[receive];
    scalars[process] = Math.max(scalars[process], message?.scalar ?? 0) + 1;
    const vector = vectors[process].map((value, index) =>
      Math.max(value, message?.vector[index] ?? 0) + Number(index === process));
    vectors[process] = vector;
    events.push({
      ...step,
      wallMs: atMs + (process === 2 ? offsetMs : 0),
      scalar: scalars[process],
      vector,
      vectors: [...vectors],
    });
  }
  return events;
}

export const replicaMajority = size => Math.floor(size / 2) + 1;

// One writer on A, a synchronous delivery stage and one client reading from C.
// There is no concurrent write, automatic failover or membership change.
export function replicaHistory(partitioned = false, quorumRead = false) {
  const old = [0, 0, 0];
  const copies = partitioned ? [1, 1, 0] : [1, 1, 1];
  const reachableFromC = partitioned ? [copies[2]] : [copies[2], copies[0]];
  const threshold = quorumRead ? 2 : 1;
  const read = nodes => nodes.length < threshold ? null : Math.max(...nodes);
  const initialRead = read(quorumRead ? reachableFromC : [copies[2]]);
  const repaired = [1, 1, 1];
  // Node 3 is the reader. A quorum read also asks A.
  const ask = [{ from: 3, to: 2, kind: 'ask' }, ...(quorumRead ? [{ from: 2, to: 0, kind: 'ask', lost: partitioned }] : [])];
  const answer = quorumRead ? [{ from: 0, to: 2, kind: 'answer', lift: 64 }] : [];

  return [
    { label: 'All replicas start at version 0.', copies: old, writeCopies: 0 },
    {
      label: partitioned ? 'C loses both links to the majority side.' : 'All replicas can exchange messages.',
      copies: old, writeCopies: 0, partitioned,
    },
    {
      label: 'A writes version 1 and sends it to the reachable followers.',
      copies, writeCopies: copies.filter(version => version === 1).length, partitioned,
      messages: [{ from: 0, to: 1, kind: 'copy' }, { from: 0, to: 2, kind: 'copy', lost: partitioned }],
    },
    {
      label: initialRead === null ? 'C cannot reach a read quorum.' : 'C returns the version from its read policy.',
      copies, writeCopies: copies.filter(version => version === 1).length, partitioned, readVersion: initialRead, messages: partitioned ? ask : [...ask, ...answer],
    },
    {
      label: partitioned ? 'The link heals. A repairs C’s old copy before the next read.' : 'The healthy replicas already agree.',
      copies: repaired, writeCopies: 3, messages: partitioned ? [{ from: 0, to: 2, kind: 'copy' }] : [],
    },
    { label: 'C reads again after convergence.', copies: repaired, writeCopies: 3, readVersion: read(repaired), messages: [...ask.map(message => ({ ...message, lost: false })), ...answer] },
  ];
}

// Scripted election and one new entry, with durable votes and empty initial
// logs. Fixed reachability abstracts away asynchronous delivery and races.
export function electionHistory(scenario = 'healthy') {
  const majority = replicaMajority(3);
  const isolated = scenario !== 'healthy';
  const candidate = isolated ? 1 : 0;
  const term = isolated ? 2 : 1;
  const voters = { healthy: [0, 1, 2], partition: [1, 2], unavailable: [1] }[scenario];
  const elected = voters.length >= majority;
  const others = [0, 1, 2].filter(voter => voter !== candidate);
  const toOthers = kind => others.map(to => ({ from: candidate, to, kind, lost: !voters.includes(to) }));
  const fromVoters = others.filter(voter => voters.includes(voter)).map(from => ({ from, to: candidate, kind: 'reply' }));
  const frames = [
    {
      label: isolated ? 'A still believes it leads term 1 on its isolated side.' : 'All voters start as followers.',
      term: isolated ? 1 : 0, roles: isolated ? ['Leader', 'Follower', scenario === 'unavailable' ? 'Unavailable' : 'Follower'] : Array(3).fill('Follower'),
      votes: 0, copies: 0, committed: false, isolated,
    },
  ];
  if (isolated) {
    frames.push({
      label: 'A appends locally. One copy cannot commit.',
      term: 1, roles: frames[0].roles, votes: 0, copies: 1, committed: false, isolated,
    });
  }
  // C is unavailable in the third case; roles describe each local view.
  const roles = isolated ? ['Leader (term 1)', 'Candidate', scenario === 'unavailable' ? 'Unavailable' : 'Follower']
    : ['Candidate', 'Follower', 'Follower'];
  frames.push({
    label: 'Candidate increments its term and votes for itself.',
    term, roles, votes: 1, copies: 0, committed: false, isolated,
    messages: toOthers('request'),
  });
  const finalRoles = roles.map((role, index) => index === candidate && elected ? 'Leader' : role);
  frames.push({
    label: elected ? 'A majority elects the candidate.' : 'No majority is reachable. No new leader is elected.',
    term, roles: finalRoles, votes: voters.length, copies: 0, committed: false, isolated,
    messages: fromVoters,
  });
  if (elected) {
    frames.push({
      label: 'The new leader durably appends a current-term entry.',
      term, roles: finalRoles, votes: voters.length, copies: 1, committed: false, isolated,
      messages: toOthers('append'),
    });
    frames.push({
      label: 'A voting majority has the current-term entry. The leader commits it.',
      term, roles: finalRoles, votes: voters.length, copies: voters.length, committed: true, isolated,
      messages: fromVoters,
    });
  }
  return frames;
}

// Six one-second windows. Requests are whole counts; workers together serve
// up to capacity per window, then at most 30 requests can remain queued.
export function capacityHistory({ offersPerSecond = 90, workerFault = false, backpressure = false } = {}) {
  const frames = [{ second: 0, capacity: 100, offered: 0, deferred: 0, served: 0, queued: 0, rejected: 0 }];
  const buffer = 30;
  for (let second = 1; second <= 6; second += 1) {
    const capacity = workerFault && second <= 3 ? 50 : 100;
    const waiting = frames.at(-1).queued;
    const offered = offersPerSecond;
    const admitted = backpressure ? Math.min(offered, Math.max(0, capacity - waiting)) : offered;
    const served = Math.min(waiting + admitted, capacity);
    const excess = waiting + admitted - served;
    frames.push({
      second, capacity, offered, served,
      queued: Math.min(excess, buffer),
      rejected: Math.max(0, excess - buffer),
      deferred: offered - admitted,
    });
  }
  return frames;
}

// Two handlers add a hold for one free copy. Without atomic steps each looks first and adds later,
// so `order` can put the other handler's step in between.
export function interleaveHistory(order, atomic = false) {
  const list = [];
  const seen = {};
  return order.map(who => {
    if (atomic) {
      const free = list.length === 0;
      if (free) list.push(who);
      return { who, action: free ? 'add' : 'refuse', list: [...list] };
    }
    if (!Object.hasOwn(seen, who)) {
      seen[who] = list.length;
      return { who, action: 'look', saw: list.length, list: [...list] };
    }
    if (seen[who] === 0) list.push(who);
    return { who, action: seen[who] === 0 ? 'add' : 'refuse', list: [...list] };
  });
}

// Share of joins that meet the limit when every call must meet it.
export const fanoutSuccess = (calls, callSuccess, shared = false) => shared ? callSuccess : callSuccess ** calls;

// One queued job, at most one crash and one replacement worker. The two steps of a worker are the save and the
// acknowledgement. The queue offers the job again at 44 ms unless an acknowledgement arrived before then.
export function redeliveryHistory({ crash = 'between', ackFirst = false, remembers = false } = {}) {
  const [queue, first, second, store] = [0, 1, 2, 3];
  const crashAt = { none: null, start: 12, between: 24 }[crash];
  const messages = [{ kind: 'job', from: queue, to: first, at: 0, arrive: 8 }];
  const saves = [];
  const work = (worker, start, until = Infinity) => {
    const [saveAt, ackAt] = ackFirst ? [start + 20, start + 8] : [start + 8, start + 20];
    if (saveAt < until) {
      const repeat = remembers && saves.length > 0;
      messages.push({ kind: repeat ? 'repeat' : 'save', from: worker, to: store, at: saveAt, arrive: saveAt + 6 });
      if (!repeat) saves.push(saveAt + 6);
    }
    if (ackAt < until) messages.push({ kind: 'ack', from: worker, to: queue, at: ackAt, arrive: ackAt + 6 });
    return ackAt < until;
  };
  const acknowledged = work(first, 8, crashAt ?? Infinity);
  if (!acknowledged) {
    messages.push({ kind: 'job', from: queue, to: second, at: 44, arrive: 52 });
    work(second, 52);
  }
  messages.sort((left, right) => left.at - right.at);
  return {
    messages, saves, crashAt,
    deliveries: messages.filter(({ kind }) => kind === 'job').length,
    moments: [...new Set([0, ...messages.map(({ arrive }) => arrive), ...(crashAt === null ? [] : [crashAt])])].sort((left, right) => left - right),
  };
}

// Real-time order of two readings that are each within a known bound.
export function intervalOrder({ a, b, boundA, boundB }) {
  if (a + boundA < b - boundB) return 'A first';
  if (b + boundB < a - boundA) return 'B first';
  return 'Open';
}

// Smallest possible number of replicas shared by a write set and a read set.
export const quorumOverlap = (replicas, written, read) => Math.max(0, written + read - replicas);

// One write and one read of one object. The answer is legal when some instant inside each operation explains it.
export function placeRead({ writeStart = 8, writeEnd = 22, readStart, readEnd, sawWrite }) {
  const [writeMiddle, readMiddle] = [(writeStart + writeEnd) / 2, (readStart + readEnd) / 2];
  if (sawWrite) {
    if (readEnd < writeStart) return { legal: false };
    const read = Math.max(readMiddle, Math.min(readEnd, writeStart + 2));
    return { legal: true, read, write: Math.max(writeStart, Math.min(writeMiddle, read - 2)) };
  }
  if (readStart > writeEnd) return { legal: false };
  const read = Math.min(readMiddle, Math.max(readStart, writeEnd - 2));
  return { legal: true, read, write: Math.min(writeEnd, Math.max(writeMiddle, read + 2)) };
}

// Voters split into two groups that cannot reach each other. Stopped voters are taken from the first group before the second.
export function voterGroups({ voters, cutOff = 0, stopped = 0 }) {
  const need = replicaMajority(voters);
  const sizes = [voters - cutOff, cutOff];
  const down = [Math.min(stopped, sizes[0]), Math.max(0, stopped - sizes[0])];
  return {
    need, canLose: voters - need,
    groups: sizes.map((size, index) => ({ size, live: size - down[index], canDecide: size - down[index] >= need })).filter(({ size }) => size > 0),
  };
}

// A lease of 20 s. Worker A pauses 5 s in and writes 2 s after it wakes. Worker B takes over at 20 s and writes at 25 s.
export function fencingHistory({ pause, check = true }) {
  const wakes = 5 + pause;
  const writes = [
    { worker: 'A', token: 14, at: wakes + 2 },
    { worker: 'B', token: 15, at: 25 },
  ].sort((left, right) => left.at - right.at);
  let highest = 14;
  return {
    wakes, leaseEnds: 20,
    writes: writes.map(write => {
      const accepted = !check || write.token >= highest;
      if (accepted) highest = Math.max(highest, write.token);
      return { ...write, accepted, highest, lateOwner: write.worker === 'A' && write.at > 20 };
    }),
  };
}

// One transfer over two shards in milliseconds. The coordinator saves its decision at 35 ms and may crash before that,
// or after telling East only. It comes back at 105 ms and reads its own log. Without a saved decision it aborts.
// A West that gives up undoes its part 30 ms after its yes vote.
export function commitHistory({ crash = 'none', west = 'waits' } = {}) {
  const [coordinator, eastLane, westLane] = [0, 1, 2];
  const decided = { none: 35, before: null, after: 35 }[crash];
  const down = crash === 'none' ? null : { from: crash === 'before' ? 31 : 45, to: 105 };
  const decision = west === 'refuses' || crash === 'before' ? 'abort' : 'commit';
  const told = { east: crash === 'before' ? 109 : 37, west: crash === 'none' ? 37 : 109 };
  const messages = [
    { from: coordinator, to: eastLane, at: 2, arrive: 10, kind: 'prepare' },
    { from: coordinator, to: westLane, at: 2, arrive: 10, kind: 'prepare' },
    { from: eastLane, to: coordinator, at: 18, arrive: 26, kind: 'yes' },
    { from: westLane, to: coordinator, at: 18, arrive: 26, kind: west === 'refuses' ? 'no' : 'yes' },
    { from: coordinator, to: eastLane, at: told.east, arrive: told.east + 8, kind: decision },
    { from: coordinator, to: westLane, at: told.west, arrive: told.west + 8, kind: decision },
  ];
  const givesUp = west === 'gives up' && told.west + 8 > 48 ? 48 : null;
  const finish = { east: told.east + 8, west: west === 'refuses' ? 18 : givesUp ?? told.west + 8 };
  const outcome = { east: decision, west: west === 'refuses' || givesUp ? 'abort' : decision };
  return {
    messages, decision, decided: crash === 'before' ? 107 : decided, down, givesUp, finish, outcome,
    whole: outcome.east === outcome.west,
    moments: [...new Set([10, 26, 35, ...(down ? [down.from, down.to] : []), ...(givesUp ? [givesUp] : []), told.east + 8, told.west + 8])].sort((a, b) => a - b),
  };
}

// Three local steps with undo steps in reverse order. A call takes 5 units each way and 3 at the service.
// With `lostReply` the first answer of the seat service never arrives, and the workflow repeats the call under the same key.
export function sagaHistory({ fails = 'none', lostReply = false } = {}) {
  const services = ['seats', 'supplies', 'mail'];
  const messages = [];
  const changes = [];
  const state = { seats: 'free', supplies: 'free', mail: 'not sent' };
  let clock = 2;
  const call = (service, kind, result, lost = false) => {
    const lane = services.indexOf(service) + 1;
    messages.push({ from: 0, to: lane, at: clock, arrive: clock + 5, kind });
    if (state[service] !== result) {
      state[service] = result;
      changes.push({ service, state: result, at: clock + 5 });
    }
    messages.push({ from: lane, to: 0, at: clock + 8, arrive: clock + 13, kind: result === 'refused' ? 'no' : 'yes', lost });
    clock += lost ? 26 : 16;
  };
  if (lostReply) call('seats', 'hold', 'held', true);
  call('seats', 'hold', 'held');
  call('supplies', 'reserve', fails === 'supplies' ? 'refused' : 'reserved');
  if (fails !== 'supplies') call('mail', 'send', fails === 'mail' ? 'refused' : 'sent');
  if (fails === 'mail') call('supplies', 'release', 'released');
  if (fails !== 'none') call('seats', 'release', 'released');
  const end = clock - 3;
  return {
    messages, changes, end, result: fails === 'none' ? 'confirmed' : 'cancelled',
    moments: [...new Set([...messages.map(({ at, arrive, lost }) => lost ? at + 5 : arrive)])].sort((a, b) => a - b),
  };
}

// Most calls that reach each layer for one request, when every attempt fails. The reader is layer 0.
export function retryCalls({ layers, attempts, owner = 'every' }) {
  return Array.from({ length: layers + 1 }, (_, depth) => owner === 'every' ? attempts ** depth : depth === layers ? attempts : 1);
}
