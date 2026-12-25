// Exactly two available jobs. A uses 2 ms of CPU time, waits 3 ms for I/O
// and uses 1 ms of CPU time. B uses `bWork` ms of CPU time. Dispatch costs zero.
export function executionTimeline(cores, bWork = 3) {
  const cpuRemaining = { A: 3, B: bWork };
  let readyAt = 0;
  let preferred = 'A';
  const frames = [];
  while (cpuRemaining.A + cpuRemaining.B > 0) {
    const time = frames.length;
    const other = preferred === 'A' ? 'B' : 'A';
    const runnable = [preferred, other].filter(
      job => cpuRemaining[job] && (job !== 'A' || time >= readyAt),
    );
    const running = runnable.slice(0, cores);
    frames.push({ running, waiting: time < readyAt });
    for (const job of running) {
      cpuRemaining[job]--;
      if (job === 'A' && cpuRemaining.A === 1) readyAt = time + 4;
    }
    if (running.length) preferred = running[0] === 'A' ? 'B' : 'A';
  }
  return frames;
}

// Fractions are in [0, 1], overhead is baseline time per additional core,
// cores is an integer >= 1, residence time is in seconds.
export function scaling({ cores, parallel, scaledSerial, overhead }) {
  const idealTime = 1 - parallel + parallel / cores;
  return {
    fixed: 1 / (idealTime + overhead * (cores - 1)),
    scaled: scaledSerial + cores * (1 - scaledSerial),
    ceiling: parallel < 1 ? 1 / (1 - parallel) : Infinity,
  };
}

export function occupancy(ratePerSecond, residenceSeconds) {
  return ratePerSecond * residenceSeconds;
}

export function spanBound(cores) {
  return Math.max(16 / cores, 10);
}

// Integer items. Every second, service old jobs before admitting new ones.
// Every unadmitted item is rejected immediately. The first queue is empty.
export function queueTrace({ capacity, offered, service, seconds }) {
  let queued = 0;
  return Array.from({ length: seconds }, () => {
    const completed = Math.min(queued, service);
    queued -= completed;
    const admitted = Math.min(offered, capacity - queued);
    queued += admitted;
    return { completed, admitted, rejected: offered - admitted, queued };
  });
}

export const workers = ['A', 'B'];

export function raceTrace(schedule, atomic) {
  const phase = { A: 0, B: 0 };
  const read = { A: null, B: null };
  const steps = [];
  let count = 0;
  for (const worker of schedule) {
    if (phase[worker] >= (atomic ? 1 : 2)) continue;
    if (atomic) {
      count++;
      steps.push(worker + ' increments to ' + count);
    } else if (phase[worker] === 0) {
      read[worker] = count;
      steps.push(worker + ' reads ' + count);
    } else {
      count = read[worker] + 1;
      steps.push(worker + ' writes ' + count);
    }
    phase[worker]++;
  }
  const enabled = workers.filter(worker => phase[worker] < (atomic ? 1 : 2));
  return { count, read, steps, enabled };
}

// One mutex owner per lock, no forced release or timeouts, and no operations
// other than two acquisitions followed by one collective release per worker.
export function lockTrace(schedule, ordered) {
  const order = { A: ['M1', 'M2'], B: ordered ? ['M1', 'M2'] : ['M2', 'M1'] };
  const phase = { A: 0, B: 0 };
  const owner = { M1: null, M2: null };
  const waiting = { A: null, B: null };
  const steps = [];
  const canStep = worker => phase[worker] < 3 &&
    (waiting[worker] === null || owner[waiting[worker]] === null);

  for (const worker of schedule) {
    if (!canStep(worker)) continue;
    if (phase[worker] === 2) {
      owner.M1 = null;
      owner.M2 = null;
      phase[worker]++;
      steps.push(worker + ' releases M1 and M2');
      continue;
    }
    const lock = order[worker][phase[worker]];
    if (owner[lock] === null) {
      owner[lock] = worker;
      waiting[worker] = null;
      phase[worker]++;
      steps.push(worker + ' acquires ' + lock);
    } else {
      waiting[worker] = lock;
      steps.push(worker + ' waits for ' + lock);
    }
  }

  const edges = workers.flatMap(worker => {
    const blocker = owner[waiting[worker]];
    return blocker ? [{ worker, blocker, lock: waiting[worker] }] : [];
  });
  const deadlock = edges.length === 2; // Two threads, each waiting on the other.
  return { owner, edges, deadlock, steps, enabled: workers.filter(canStep) };
}

const packet = [
  { output: 'packet start' },
  { enqueueTask: 'timer' },
  { enqueueMicrotask: 'reaction' },
  { output: 'packet end' },
];

const programs = {
  default: {
    packet,
    timer: [{ output: 'next task' }],
    reaction: [{ output: 'fulfilled promise' }],
  },
  nested: {
    packet,
    timer: [{ output: 'next task' }],
    reaction: [{ enqueueMicrotask: 'nested reaction', output: 'first reaction' }],
    'nested reaction': [{ output: 'nested reaction' }],
  },
  blocking: {
    packet: [packet[0], packet[1], packet[2], { wait: 4 }, packet[3]],
    timer: [{ output: 'next task' }],
    reaction: [{ output: 'fulfilled promise' }],
  },
};

// Scripted HTML-style event loop. One tick per instruction or dispatch;
// the blocking parse is represented as four additional busy ticks.
export function eventLoopTrace(scenario) {
  const program = programs[scenario];
  const tasks = ['packet'];
  const microtasks = [];
  const output = [];
  const frames = [];
  const capture = active => frames.push({
    active, tasks: [...tasks], microtasks: [...microtasks], output: [...output],
  });
  const run = name => {
    capture(name);
    for (const command of program[name]) {
      if (command.enqueueTask) tasks.push(command.enqueueTask);
      if (command.enqueueMicrotask) microtasks.push(command.enqueueMicrotask);
      if (command.output) output.push(command.output);
      if (command.wait) {
        for (let tick = 1; tick <= command.wait; tick++) capture('Parse tick ' + tick);
      } else {
        capture(name);
      }
    }
  };

  capture('Idle');
  while (tasks.length) {
    run(tasks.shift());
    while (microtasks.length) run(microtasks.shift());
  }
  capture('Idle');
  return frames;
}

// 64-byte lines, offsets 0/8 or 0/64. Alternating writes from cold caches;
// the model represents only dirty ownership, with no reads or evictions.
export function cacheTrace(writes, separated) {
  const ownerByLine = {};
  const lines = [0, separated ? 1 : 0];
  let invalidations = 0;
  for (let index = 0; index < writes; index++) {
    const core = index % 2;
    const line = lines[core];
    const prior = ownerByLine[line];
    if (prior !== undefined && prior !== core) invalidations++;
    ownerByLine[line] = core;
  }
  return { invalidations, states: lines.map((line, core) => ownerByLine[line] === core ? 'M' : 'I') };
}
