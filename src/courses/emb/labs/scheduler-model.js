// C and T are positive integer milliseconds, D = T. A, B, C break ties in that order.
export const schedulerPresets = {
  'rta-pass': [[1, 4], [2, 6], [2, 10]],
  'policy-split': [[2, 5], [4, 7]],
  'proof-example': [[2, 5], [1, 10], [8, 25]],
};

const makeTasks = pairs => pairs.map(([execution, period], index) => ({
  execution, period, name: 'ABC'[index], index,
}));

export function analyseTasks(pairs) {
  const tasks = makeTasks(pairs).toSorted((a, b) => a.period - b.period || a.index - b.index);
  const utilisation = tasks.reduce((sum, task) => sum + task.execution / task.period, 0);
  // The UI permits periods up to 25 ms and at most three tasks. Integer products
  // let us compare exactly at U = 1 instead of relying on floating-point sums.
  const denominator = tasks.reduce((product, task) => product * task.period, 1);
  const demand = tasks.reduce((sum, task) => sum + task.execution * (denominator / task.period), 0);
  const rmBound = tasks.length * (2 ** (1 / tasks.length) - 1);
  const responses = tasks.map((task, index) => {
    const higher = tasks.slice(0, index);
    const iterations = [task.execution];
    while (iterations.at(-1) <= task.period) {
      const current = iterations.at(-1);
      const next = higher.reduce((demand, peer) =>
        demand + Math.ceil(current / peer.period) * peer.execution, task.execution);
      if (next === current) break;
      iterations.push(next);
    }
    const value = iterations.at(-1);
    return { task: task.name, deadline: task.period, value, iterations, meets: value <= task.period };
  });
  return {
    utilisation, rmBound, rmPass: utilisation <= rmBound,
    edfPass: demand <= denominator, responses,
  };
}

// Integer-tick equivalent to an event simulation for these integer inputs.
// A job may finish at its deadline. Late jobs continue, so later jobs can also miss.
export function scheduleTasks(pairs, policy, horizon) {
  const tasks = makeTasks(pairs);
  const ready = [];
  const misses = [];
  const spans = [];
  for (let time = 0; time <= horizon; time++) {
    for (const job of ready) {
      if (job.deadline === time) {
        misses.push({ task: job.task.name, release: job.release, time, remaining: job.remaining });
      }
    }
    if (time === horizon) break;
    for (const task of tasks) {
      if (time % task.period === 0) {
        ready.push({ task, release: time, deadline: time + task.period, remaining: task.execution });
      }
    }
    ready.sort((a, b) => (policy === 'RM' ? a.task.period - b.task.period : a.deadline - b.deadline)
      || a.task.index - b.task.index || a.release - b.release);
    const job = ready[0];
    const state = job?.task.name ?? 'Idle';
    const previous = spans.at(-1);
    if (previous?.state === state && previous.release === job?.release) previous.end++;
    else spans.push({ start: time, end: time + 1, state, release: job?.release });
    if (job && --job.remaining === 0) ready.shift();
  }
  return { spans, misses };
}
