// A single fatal reminder-process fault, with healthy booking storage throughout.
// A blocking failure is reported before this model attempts a booking write.
export function runtimeDependency({ mode, failed, handoff }) {
  const bookingUp = mode === 'separate' || !failed;
  const blocking = handoff === 'blocking';
  const confirms = bookingUp && (!blocking || !failed);
  return {
    bookingUp,
    reminderUp: !failed,
    blocking,
    confirms,
    intentPending: confirms && !blocking && failed,
  };
}

const booked = { id: 'E1', version: 1, status: 'Booked' };
const cancelled = { id: 'E2', version: 2, status: 'Cancelled' };

export const eventSequences = {
  ordered: [booked, cancelled],
  replay: [booked, booked, cancelled],
  reversed: [cancelled, booked],
};

// One booking, complete snapshots with monotonic versions, and a durable record
// of observed event IDs. Apply the indicated prefix of the chosen sequence.
// Without `guarded` the consumer applies every message in arrival order.
export function eventProjection(sequence, deliveries, guarded = true) {
  const seen = new Set();
  let version = 0;
  let status = 'Unknown';
  const steps = eventSequences[sequence].slice(0, deliveries).map(event => {
    let result = 'Applied';
    if (guarded && seen.has(event.id)) {
      result = 'Duplicate';
    } else if (guarded && event.version <= version) {
      result = 'Stale version';
    } else {
      version = event.version;
      status = event.status;
    }
    seen.add(event.id);
    return { event, result, version, status };
  });
  return { version, status, steps };
}

export const appRate = 40;
export const storageRate = 90;
export const capacityWindow = 60;

// Inputs are non-negative rates (requests/s), elapsed seconds and a whole
// number of replicas. Assume constant rates, no initial queue and no shedding.
export function bookingCapacity(arrivalRate, replicas, seconds = capacityWindow) {
  const applicationRate = replicas * appRate;
  const capacity = Math.min(applicationRate, storageRate);
  const bottleneck = applicationRate < storageRate ? 'Application'
    : applicationRate > storageRate ? 'Booking store' : 'Both stages';
  return {
    applicationRate,
    capacity,
    bottleneck,
    backlog: Math.max(0, arrivalRate - capacity) * seconds,
  };
}

export const designs = [
  { id: 'joint', name: 'Joint release', connections: 32, isolation: 3, simplicity: 5 },
  { id: 'independent', name: 'Independent service', connections: 40, isolation: 5, simplicity: 2 },
];

// Compare an integer connection ceiling and isolation weight in whole percent.
// Use integer hundredths to compare ties before converting to the display scale.
export function compareDesigns(connectionCeiling, isolationPercent) {
  const results = designs.map(design => ({
    ...design,
    points: design.connections <= connectionCeiling
      ? isolationPercent * design.isolation + (100 - isolationPercent) * design.simplicity
      : null,
  }));
  const best = Math.max(-1, ...results.filter(({ points }) => points !== null).map(({ points }) => points));
  return {
    results: results.map(({ points, ...design }) => ({ ...design, score: points === null ? null : points / 100 })),
    leaders: results.filter(({ points }) => points === best).map(({ name }) => name),
  };
}

/* Which files change, and which only need another test, for one request to change the software. */
export const changeRequests = { closure: 'Close on 25 December', reminder: 'Send reminders an hour earlier', table: 'Store the hours in a new layout', answer: 'Add the answer “staff only”' };
export const moduleDesigns = {
  copies: {
    web: { knows: ['closure', 'table', 'answer'] }, kiosk: { knows: ['closure', 'table', 'answer'] },
    reminders: { knows: ['closure', 'table', 'answer', 'reminder'] }, reporting: { knows: ['table'] },
  },
  module: {
    web: { knows: ['answer'], uses: 'availability' }, kiosk: { knows: ['answer'], uses: 'availability' },
    reminders: { knows: ['answer', 'reminder'], uses: 'availability' }, reporting: { knows: [], uses: 'availability' },
    availability: { knows: ['closure', 'table', 'answer'] },
  },
  table: {
    web: { knows: ['answer'], uses: 'availability' }, kiosk: { knows: ['answer'], uses: 'availability' },
    reminders: { knows: ['answer', 'reminder'], uses: 'availability' }, reporting: { knows: ['table'] },
    availability: { knows: ['closure', 'table', 'answer'] },
  },
};
// A new layout stays hidden behind an unchanged answer, so callers of its owner need no new test.
const visibleToCallers = { closure: true, reminder: true, table: false, answer: true };

export function changeTrace(design, change) {
  const parts = Object.entries(moduleDesigns[design]);
  const edits = parts.filter(([, { knows }]) => knows.includes(change)).map(([name]) => name);
  const checks = visibleToCallers[change]
    ? parts.filter(([name, { uses }]) => !edits.includes(name) && edits.includes(uses)).map(([name]) => name) : [];
  return { edits, checks, untouched: parts.map(([name]) => name).filter(name => !edits.includes(name) && !checks.includes(name)) };
}

/* A kiosk sends a booking and repeats it when no reply arrives. Times are in seconds. */
export function repeatRequest({ lost, sameKey, anyRoom }) {
  const bookings = [];
  const byKey = new Map();
  const messages = [];
  const events = [];
  const handle = (key, at) => {
    if (byKey.has(key)) { events.push({ at, kind: 'found', key }); return byKey.get(key); }
    if (bookings.length && !anyRoom) { events.push({ at, kind: 'taken', key }); return 'taken'; }
    const id = `R40${bookings.length + 1}`;
    bookings.push({ id, room: bookings.length ? 3 : 2, key });
    byKey.set(key, id);
    events.push({ at, kind: 'stored', key, id });
    return id;
  };
  const attempt = (key, at, loss) => {
    messages.push({ from: 0, at, arrive: at + 1, label: key, lost: loss === 'request' });
    if (loss === 'request') return null;
    const reply = handle(key, at + 1);
    messages.push({ from: 1, at: at + 2, arrive: at + 3, label: reply, lost: loss === 'reply' });
    return loss === 'reply' ? null : reply;
  };
  let reply = attempt('K17', 0, lost);
  const repeated = reply === null;
  if (repeated) reply = attempt(sameKey ? 'K17' : 'K18', 6, 'none');
  return { bookings, messages, events, reply, repeated };
}

/* Two requests for one free slot, in milliseconds. A leaves at 0 and B leaves `gap` later. */
export const raceTiming = { travel: 20, save: 40 };
export function bookingRace({ claim, gap }) {
  const { travel, save } = raceTiming;
  const checks = [travel, gap + travel];
  const firstSaved = travel + save;
  if (claim) {
    const decided = Math.max(firstSaved, checks[1]);
    return { checks, saved: [firstSaved, null], replies: [firstSaved, decided], results: ['R401', 'taken'], waits: decided > checks[1] ? [checks[1], decided] : null, active: 1 };
  }
  const bothFree = checks[1] < firstSaved;
  return { checks, saved: [firstSaved, bothFree ? checks[1] + save : null], replies: [firstSaved, bothFree ? checks[1] + save : checks[1]],
    results: ['R401', bothFree ? 'R402' : 'taken'], waits: null, active: bothFree ? 2 : 1 };
}

/* One reservation under one kind of fault, as messages between lanes. Times have no unit. */
export const runtimeLanes = { kiosk: 0, bookings: 1, reminders: 2, store: 3 };
export function runtimeTrace(options) {
  const outcome = runtimeDependency(options);
  const { kiosk, bookings, reminders, store } = runtimeLanes;
  const down = [...(outcome.bookingUp ? [] : [bookings]), ...(outcome.reminderUp ? [] : [reminders])];
  const messages = [{ from: kiosk, to: bookings, at: 2, arrive: 8, label: 'reserve', kind: 'request', lost: !outcome.bookingUp }];
  const spans = [];
  let at = 12;
  if (outcome.bookingUp && outcome.blocking) {
    messages.push({ from: bookings, to: reminders, at, arrive: at + 6, label: 'send', kind: 'request', lost: options.failed });
    if (options.failed) {
      spans.push({ lane: bookings, from: at, to: 60, kind: 'wait', label: 'waits' });
      messages.push({ from: bookings, to: kiosk, at: 62, arrive: 68, label: 'no', kind: 'failure' });
    } else {
      messages.push({ from: reminders, to: bookings, at: at + 24, arrive: at + 30, label: 'sent', kind: 'reply' });
      at += 46;
    }
  }
  if (outcome.confirms) {
    messages.push({ from: bookings, to: store, at, arrive: at + 6, label: 'save', kind: 'stored' });
    messages.push({ from: store, to: bookings, at: at + 24, arrive: at + 30, label: '', kind: 'reply' });
    const answered = Math.max(at + 34, 54);
    messages.push({ from: bookings, to: kiosk, at: answered, arrive: answered + 6, label: 'R401', kind: 'reply' });
    if (!outcome.blocking) {
      if (outcome.intentPending) spans.push({ lane: store, from: at + 6, to: 100, kind: 'pending', label: 'reminder still owed' });
      else messages.push({ from: store, to: reminders, at: 72, arrive: 78, label: 'owed', kind: 'later' });
    }
  }
  // The moments at which something has just finished, for stepping through the exchange.
  const steps = [...new Set([0, ...messages.map(({ arrive }) => arrive), ...spans.filter(({ to }) => to < 100).map(({ to }) => to), 100])].sort((a, b) => a - b);
  const answer = messages.find(({ from, to }) => from === bookings && to === kiosk);
  return { ...outcome, down, messages, spans, steps, answeredAt: answer?.arrive ?? null };
}

/* 100 invented bookings per day. Each group is [middle of a 0.05 s step, number of replies]. */
const calmReplies = [[0.075, 6], [0.125, 22], [0.175, 31], [0.225, 22], [0.275, 11], [0.325, 6], [0.375, 2]];
export const serviceDays = {
  calm: { name: 'A calm day', replies: calmReplies, unanswered: 0, busy: 5, oldest: 2 },
  pool: { name: 'All connections busy', replies: [[0.075, 4], [0.125, 18], [0.175, 26], [0.225, 20], [0.275, 10], [0.325, 6], [0.375, 3], [0.575, 2], [0.625, 4], [0.675, 2], [0.725, 1]], unanswered: 4, busy: 12, oldest: 3 },
  reminders: { name: 'Reminders are down', replies: calmReplies, unanswered: 0, busy: 5, oldest: 420 },
};
export const poolSize = 12;
export function serviceWindow(day, limit, countTimeouts = true) {
  const { replies, unanswered } = serviceDays[day];
  const answered = replies.reduce((sum, [, count]) => sum + count, 0);
  const timely = replies.filter(([middle]) => middle < limit).reduce((sum, [, count]) => sum + count, 0);
  const counted = answered + (countTimeouts ? unanswered : 0);
  return { answered, unanswered, timely, counted, rate: timely / counted, average: replies.reduce((sum, [middle, count]) => sum + middle * count, 0) / answered };
}

/* Staff of Branch A ask to cancel one booking. `check` says where the branch rule is applied. */
export function cancelRequest({ route, stored, claimed, check }) {
  const allowed = stored === 'A';
  const decided = check === 'page' ? route === 'importer' || stored === 'A' : check === 'claimed' ? claimed === 'A' : stored === 'A';
  return { allowed, cancelled: decided, correct: decided === allowed, checked: !(check === 'page' && route === 'importer') };
}

/* Twenty date changes, one a minute. The importer sends the odd ones and stays with the old writer until it is fenced. */
export const cutoverMinutes = 20;
export const cutoverReturn = 18;
export function cutoverRun({ fence, open, goBack, copyBack }) {
  const updates = Array.from({ length: cutoverMinutes }, (_, index) => {
    const minute = index + 1;
    const returned = goBack && minute > cutoverReturn;
    const oldUp = minute <= fence || returned;
    const newUp = minute > open && !returned;
    const importer = minute % 2 === 1;
    const writer = importer ? oldUp ? 'old' : newUp ? 'new' : null : newUp ? 'new' : oldUp ? 'old' : null;
    return { minute, importer, writer };
  });
  const both = Math.max(0, fence - open);
  const refused = updates.filter(({ writer }) => writer === null).length;
  const inOld = updates.filter(({ minute, writer }) => writer === 'old' || (goBack && copyBack && writer === 'new' && minute <= cutoverReturn)).map(({ minute }) => minute);
  // Everything the old writer accepted before its fence is copied across at the fence.
  const inNew = updates.filter(({ minute, writer }) => writer === 'new' || (writer === 'old' && minute <= fence)).map(({ minute }) => minute);
  const active = goBack ? inOld : inNew;
  const accepted = updates.filter(({ writer }) => writer).map(({ minute }) => minute);
  return { updates, both, refused, inOld, inNew, missing: accepted.filter(minute => !active.includes(minute)) };
}
