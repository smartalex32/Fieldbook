// Models that run one abstract operation at a time in an order that the learner picks.

/** Keeps the choices that are possible under `trace`, so that one order can be tried under another rule. */
export function possible(schedule, trace) {
  return schedule.reduce((kept, worker) => trace(kept).enabled.includes(worker) ? [...kept, worker] : kept, []);
}

/** Writer adds a 300 K sample to one 280 K sample while a reader copies the pair. 'one' guards both fields together. */
export function pairTrace(schedule, guard) {
  const state = { count: 1, sum: 280 };
  const seen = {};
  const done = { W: 0, R: 0 };
  let holder = null;
  const log = [];
  const canStep = worker => done[worker] < 2 && (guard !== 'one' || holder === null || holder === worker);
  for (const worker of schedule) {
    if (!canStep(worker)) continue;
    holder = worker;
    const field = done[worker] === 0 ? 'count' : 'sum';
    if (worker === 'W') {
      state[field] += field === 'count' ? 1 : 300;
      log.push({ worker, text: field === 'count' ? '+ 1' : '+ 300' });
    } else {
      seen[field] = state[field];
      log.push({ worker, text: String(state[field]) });
    }
    done[worker]++;
    if (done[worker] === 2) holder = null;
  }
  const mean = done.R === 2 ? seen.sum / seen.count : null;
  return { ...state, seen, mean, valid: mean === null ? null : mean === 280 || mean === 290, holder: guard === 'one' ? holder : null, log, enabled: ['W', 'R'].filter(canStep) };
}

/** Two workers record the largest value seen. A brings 30 and B brings 25. The peak starts at 20. */
export const samples = { A: 30, B: 25 };
export function peakTrace(schedule, method) {
  const seen = { A: null, B: null };
  const finished = { A: false, B: false };
  const log = [];
  let peak = 20;
  let refused = 0;
  for (const worker of schedule) {
    if (finished[worker]) continue;
    const mine = samples[worker];
    if (seen[worker] === null) {
      seen[worker] = peak;
      if (peak >= mine) finished[worker] = true;
      log.push({ worker, text: String(peak), message: peak >= mine ? `${worker} sees ${peak}. That is already at least ${mine}, so ${worker} stops.` : `${worker} sees ${peak} and wants to store ${mine}.` });
    } else if (method === 'store' || seen[worker] === peak) {
      const before = peak;
      peak = mine;
      finished[worker] = true;
      log.push({ worker, text: `= ${mine}`, kind: before > mine ? 'bad' : 'good', message: before > mine ? `${worker} stores ${mine} over ${before}. The peak has fallen.` : method === 'store' ? `${worker} stores ${mine} without looking again.` : `The peak is still ${before}, so ${worker} replaces it with ${mine}.` });
    } else {
      const expected = seen[worker];
      seen[worker] = peak;
      refused++;
      if (peak >= mine) finished[worker] = true;
      log.push({ worker, text: 'no', kind: 'hold', message: `${worker} expected ${expected} but the peak is ${peak}. Nothing is stored. ${peak >= mine ? `${peak} is already at least ${mine}, so ${worker} stops.` : `${worker} will try again and expect ${peak}.`}` });
    }
  }
  return { peak, seen, refused, log, enabled: ['A', 'B'].filter(worker => !finished[worker]) };
}

/** One packet, two consumers and a closing producer around a monitor. `check` is 'while' or 'if'. */
export function monitorTrace(check, packets = 1) {
  const items = [];
  const place = { P: 'away', C1: 'away', C2: 'away' };
  const got = { C1: null, C2: null };
  const steps = [];
  let closed = false;
  let fault = false;
  const note = message => steps.push({ message, items: [...items], place: { ...place }, got: { ...got }, closed, fault });
  const sleep = name => { place[name] = 'asleep'; };
  const enter = name => { for (const who of Object.keys(place)) if (place[who] === 'inside') place[who] = 'away'; place[name] = 'inside'; };
  const wake = () => { for (const who of ['C1', 'C2']) if (place[who] === 'asleep') place[who] = 'door'; };
  note('The queue is empty and nobody is inside the monitor.');
  for (const name of ['C1', 'C2']) {
    enter(name); note(`${name} takes the monitor and looks. The queue is empty and still open.`);
    sleep(name); note(`${name} waits. It gives the monitor back and falls asleep.`);
  }
  for (let k = 0; k < packets; k++) {
    if (!k) enter('P');
    items.push(41 + k);
  }
  note(`The producer P puts in ${packets === 1 ? 'packet 41' : 'packets 41 and 42'}.`);
  wake(); note('P wakes everybody in the wait set. They still need the monitor, so they go to the door.');
  enter('C1'); got.C1 = items.shift(); note(`C1 gets in first, sees an item and takes packet ${got.C1}.`);
  enter('C2');
  if (check === 'while' && !items.length) {
    note('C2 gets in next and looks again. The queue is empty.');
    sleep('C2'); note('C2 goes back to sleep. Being woken did not promise it an item.');
  } else if (items.length) {
    got.C2 = items.shift(); note(`C2 gets in and takes packet ${got.C2}.`);
  } else {
    fault = true; got.C2 = 'error'; note('C2 does not look again. It takes from an empty queue, which is an error.');
    return steps;
  }
  enter('P'); closed = true; note('P closes the queue. No more packets can come.');
  if (place.C2 === 'asleep') {
    wake(); note('Closing also wakes the sleepers. Otherwise C2 would sleep for ever.');
    enter('C2'); got.C2 = 'closed'; note('C2 looks again. The queue is empty and closed, so C2 stops.');
  } else {
    place.P = 'away'; note('Both consumers have their packets and nobody is asleep.');
  }
  return steps;
}
