import { frameTiming } from './models.js';

/** Runs a list of frame lengths through one accumulator. All times are milliseconds. `rate` is one speed or a list with a speed for each frame. */
export function frameLoop(lengths, { rate = 1, limit = 5, tickMs = 10 } = {}) {
  let remainder = 0;
  let clock = 0;
  let ticks = 0;
  let discarded = 0;
  return lengths.map((elapsed, index) => {
    const speed = Array.isArray(rate) ? rate[index] : rate;
    const before = remainder;
    const run = frameTiming({ elapsed, rate: speed, limit, tickMs, remainder });
    clock += elapsed;
    ticks += run.ticks;
    discarded += run.discarded;
    remainder = run.residual;
    // Positions of a marker that moves 1 mm in each simulated millisecond.
    const current = ticks * tickMs;
    const previous = Math.max(0, ticks - 1) * tickMs;
    return { elapsed, clock, before, added: elapsed * speed, rate: speed, ran: run.ticks, ticks, residual: run.residual, dropped: run.discarded, discarded, previous, current,
      drawn: previous + run.blend * (current - previous) };
  });
}

/**
 * A computer that needs `cost` ms of work for each tick, called once per frame. Work makes the frame longer,
 * and a longer frame asks for more ticks. `limit` bounds the ticks in one frame.
 */
export function overload({ cost, limit = Infinity, frames = 8, tickMs = 10, drawing = 4 }) {
  const result = [];
  let elapsed = 20;
  let balance = 0;
  for (let index = 0; index < frames; index += 1) {
    balance += elapsed;
    const due = Math.floor(balance / tickMs);
    const ticks = Math.min(due, limit);
    balance -= due * tickMs;
    elapsed = drawing + ticks * cost;
    result.push({ ticks, length: elapsed, dropped: (due - ticks) * tickMs });
  }
  return result;
}

/** Commands sorted for one tick. `rule` is the declared order: by sequence number or by arrival. */
export function orderCommands(commands, rule) {
  return [...commands].sort((a, b) => a.tick - b.tick || (rule === 'sequence' ? a.sequence - b.sequence : a.arrival - b.arrival));
}

/** One tick of a small colony on a line of tiles. Later commands for the same worker replace earlier ones. */
export function runQueue(commands, { rule, through, start = [2, 6] }) {
  const workers = start.map((tile, id) => ({ id, tile, goal: null }));
  const history = [{ tick: 0, applied: [], workers: workers.map(worker => ({ ...worker })) }];
  for (let tick = 1; tick <= through; tick += 1) {
    const applied = orderCommands(commands.filter(command => command.tick === tick), rule);
    for (const command of applied) workers[command.worker].goal = command.tile;
    for (const worker of workers) {
      if (worker.goal !== null) worker.tile += Math.sign(worker.goal - worker.tile);
      if (worker.tile === worker.goal) worker.goal = null;
    }
    history.push({ tick, applied, workers: workers.map(worker => ({ ...worker })) });
  }
  return history;
}

/** Repeatable whole numbers from 1 to 6. The same seed always gives the same rolls. */
export function dice(seed) {
  let state = seed >>> 0;
  return () => {
    state = Math.imul(state, 1664525) + 1013904223 >>> 0;
    return 1 + Math.floor(state / 2 ** 32 * 6);
  };
}

/** The same three orders reach two computers at different times. */
const orders = [
  { sequence: 1, worker: 0, tile: 7, tick: 2 },
  { sequence: 2, worker: 0, tile: 0, tick: 2 },
  { sequence: 3, worker: 1, tile: 4, tick: 4 },
];
const computers = [['Computer A', [2, 1, 3]], ['Computer B', [1, 2, 3]]].map(([name, arrival]) => ({ name, orders: orders.map((order, index) => ({ ...order, arrival: arrival[index] })) }));
/** Both computers run eight ticks under one rule. The third order can be left out. */
export const queueRuns = (rule, extra) => computers.map(copy => ({ ...copy, history: runQueue(copy.orders.filter(order => extra || order.sequence < 3), { rule, through: 8 }) }));
