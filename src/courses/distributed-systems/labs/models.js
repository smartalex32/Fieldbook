// Each function returns a bounded synthetic history. Step labels present what
// happened; the structured state is the evidence shown in the lab and tested.
export function exchangeHistory(fault = 'healthy', deadlineMs = 100) {
  const delivered = fault !== 'request';
  const replyMs = fault === 'slow' ? 140 : 60;
  const frames = [
    { atMs: 0, label: 'Kiosk sends a reservation request.', holds: 0, caller: 'Waiting', transfer: [0, 1, !delivered] },
  ];
  if (delivered) {
    frames.push({ atMs: 20, label: 'Service receives the request.', holds: 0, caller: 'Waiting' });
    frames.push({
      atMs: 40, label: fault === 'reply' ? 'Service commits the hold. The reply is lost.' : 'Service commits the hold and sends a reply.',
      holds: 1, caller: 'Waiting', transfer: [1, 0, fault === 'reply'],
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
    { process: 0, atMs: 20, label: 'A sends an update to B.', transfer: [0, 1] },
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

  return [
    { label: 'All replicas start at version 0.', copies: old, writeCopies: 0 },
    {
      label: partitioned ? 'C loses both links to the majority side.' : 'All replicas can exchange messages.',
      copies: old, writeCopies: 0, partitioned,
    },
    {
      label: 'A writes version 1 and sends it to the reachable followers.',
      copies, writeCopies: copies.filter(version => version === 1).length, partitioned, transfer: [0, 1],
    },
    {
      label: initialRead === null ? 'C cannot reach a read quorum.' : 'C returns the version from its read policy.',
      copies, writeCopies: copies.filter(version => version === 1).length, partitioned, readVersion: initialRead,
    },
    {
      label: partitioned ? 'The link heals. A repairs C’s old copy before the next read.' : 'The healthy replicas already agree.',
      copies: repaired, writeCopies: 3, transfer: partitioned ? [0, 2] : undefined,
    },
    { label: 'C reads again after convergence.', copies: repaired, writeCopies: 3, readVersion: read(repaired) },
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
    transfer: voters.length > 1 ? [candidate, voters.find(voter => voter !== candidate)] : undefined,
  });
  const finalRoles = roles.map((role, index) => index === candidate && elected ? 'Leader' : role);
  frames.push({
    label: elected ? 'A majority elects the candidate.' : 'No majority is reachable. No new leader is elected.',
    term, roles: finalRoles, votes: voters.length, copies: 0, committed: false, isolated,
    transfer: elected ? [voters.find(voter => voter !== candidate), candidate] : undefined,
  });
  if (elected) {
    frames.push({
      label: 'The new leader durably appends a current-term entry.',
      term, roles: finalRoles, votes: voters.length, copies: 1, committed: false, isolated,
      transfer: [candidate, voters.find(voter => voter !== candidate)],
    });
    frames.push({
      label: 'A voting majority has the current-term entry. The leader commits it.',
      term, roles: finalRoles, votes: voters.length, copies: voters.length, committed: true, isolated,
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
