// Models that lay work out over time. All times are in milliseconds or in whole time units.

/** Two fetches under one caller. North fails at `failAt`. South would need 800 ms and `cleanup` ms to stop tidily. */
export function scopeTrace(policy, failAt, cleanup, normal = 800) {
  const asked = policy !== 'all' && failAt < normal;
  const southWork = asked ? failAt : normal;
  const southEnd = asked ? failAt + cleanup : normal;
  const heard = policy === 'scope' ? Math.max(failAt, southEnd) : failAt;
  return { southWork, southEnd, heard, unowned: Math.max(0, southEnd - heard), asked };
}

const slice = 5;
/**
 * Four equal tasks. 'lock' threads calculate in turns of 5 ms. 'free' threads and processes have a core each.
 * Each process task also costs `send` ms. Waiting tasks need no core, so every kind of worker overlaps them.
 */
export function runtimeTrace({ runner, work, workers, size, send, tasks = 4 }) {
  const lanes = Array.from({ length: workers }, () => []);
  if (runner === 'lock' && work === 'calculate') {
    const left = lanes.map(() => 0);
    let next = 0;
    let time = 0;
    let turn = 0;
    const refill = k => { if (!left[k] && next < tasks) { left[k] = size; lanes[k].task = next++; } };
    lanes.forEach((_, k) => refill(k));
    while (left.some(Boolean)) {
      if (left[turn]) {
        const last = lanes[turn].at(-1);
        if (last && last.to === time && last.task === lanes[turn].task) last.to += slice;
        else lanes[turn].push({ from: time, to: time + slice, task: lanes[turn].task, kind: 'work' });
        time += slice;
        left[turn] -= slice;
        refill(turn);
      }
      turn = (turn + 1) % workers;
    }
    return { lanes: lanes.map(lane => [...lane]), elapsed: time };
  }
  const free = lanes.map(() => 0);
  for (let task = 0; task < tasks; task++) {
    const k = free.indexOf(Math.min(...free));
    if (runner === 'process') { lanes[k].push({ from: free[k], to: free[k] + send, task, kind: 'send' }); free[k] += send; }
    lanes[k].push({ from: free[k], to: free[k] + size, task, kind: work === 'wait' ? 'wait' : 'work' });
    free[k] += size;
  }
  return { lanes, elapsed: Math.max(...free) };
}

/** Dependency graphs: [name, time, names that must finish first]. */
export const graphs = {
  tiles: [['read', 2, []], ['A', 6, ['read']], ['B', 6, ['read']], ['merge', 2, ['A', 'B']]],
  phases: [['read', 1, []], ['A', 2, ['read']], ['B', 4, ['read']], ['C', 8, ['read']], ['merge', 1, ['A', 'B', 'C']]],
};

/** Starts ready work as soon as a core is free, longest remaining path first. */
export function scheduleGraph(name, cores) {
  const nodes = graphs[name];
  const by = Object.fromEntries(nodes.map(([id, time, needs]) => [id, { id, time, needs }]));
  const tail = id => by[id].time + Math.max(0, ...nodes.filter(([, , needs]) => needs.includes(id)).map(([next]) => tail(next)));
  const finish = {};
  const free = Array(cores).fill(0);
  const placed = [];
  while (placed.length < nodes.length) {
    const ready = nodes.map(([id]) => id).filter(id => finish[id] === undefined && by[id].needs.every(need => finish[need] !== undefined));
    const start = (id, core) => Math.max(free[core], 0, ...by[id].needs.map(need => finish[need]));
    const options = ready.flatMap(id => free.map((_, core) => ({ id, core, from: start(id, core) })));
    options.sort((a, b) => a.from - b.from || tail(b.id) - tail(a.id) || a.core - b.core);
    const pick = options[0];
    placed.push({ ...pick, to: pick.from + by[pick.id].time });
    finish[pick.id] = free[pick.core] = pick.from + by[pick.id].time;
  }
  const path = [];
  for (let ready = nodes.filter(([, , needs]) => !needs.length); ready.length;) {
    const [id] = ready.reduce((best, node) => tail(node[0]) > tail(best[0]) ? node : best);
    path.push(id);
    ready = nodes.filter(([, , needs]) => needs.includes(id));
  }
  const work = nodes.reduce((sum, [, time]) => sum + time, 0);
  const span = path.reduce((sum, id) => sum + by[id].time, 0);
  return { placed, path, work, span, bound: Math.max(work / cores, span), elapsed: Math.max(...Object.values(finish)) };
}

/**
 * Each parent runs for 1 unit, needs a child of 2 units and then 1 unit to finish. 'wait' keeps the worker
 * for the parent until the child is done. 'hand' frees it and queues the last part when the child ends.
 */
export function poolTrace(style, workers, parents) {
  const queue = Array.from({ length: parents }, (_, k) => ({ kind: 'parent', id: k }));
  const slots = Array(workers).fill(null);
  const childDone = Array(parents).fill(false);
  const frames = [];
  let finished = 0;
  const length = { parent: 1, child: 2, finish: 1 };
  for (let time = 0; time < 60; time++) {
    for (let k = 0; k < workers; k++) if (!slots[k] && queue.length) { const job = queue.shift(); slots[k] = { ...job, left: length[job.kind] }; }
    const waiting = slots.map(job => job?.kind === 'blocked' && !childDone[job.id]);
    frames.push({ time, slots: slots.map((job, k) => job && { kind: job.kind === 'blocked' ? waiting[k] ? 'blocked' : 'finish' : job.kind, id: job.id }), queue: queue.map(job => ({ ...job })), finished });
    const moving = slots.some((job, k) => job && !waiting[k]);
    if (!moving) return { frames, stuck: finished < parents, finished };
    const ended = [];
    slots.forEach((job, k) => {
      if (!job || waiting[k]) return;
      job.left--;
      if (job.left > 0) return;
      ended.push([job, k]);
    });
    for (const [job, k] of ended) {
      slots[k] = null;
      if (job.kind === 'parent') { queue.push({ kind: 'child', id: job.id }); if (style === 'wait') slots[k] = { kind: 'blocked', id: job.id, left: 1 }; }
      if (job.kind === 'child') { childDone[job.id] = true; if (style === 'hand') queue.push({ kind: 'finish', id: job.id }); }
      if (job.kind === 'finish' || job.kind === 'blocked') finished++;
    }
    if (finished === parents) { frames.push({ time: time + 1, slots: slots.map(() => null), queue: [], finished }); return { frames, stuck: false, finished }; }
  }
  return { frames, stuck: true, finished };
}
