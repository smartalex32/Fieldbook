export const workloads = {
  mixed: [
    { name: 'Compute', arrival: 0, bursts: [8] },
    { name: 'Poll', arrival: 1, bursts: [1, 3, 1] },
    { name: 'Spool', arrival: 3, bursts: [3] },
  ],
  simultaneous: [
    { name: 'Compute', arrival: 0, bursts: [8] },
    { name: 'Poll', arrival: 0, bursts: [1, 2, 1] },
    { name: 'Spool', arrival: 0, bursts: [5] },
  ],
};

export function earliestEligible(tasks) {
  return tasks.filter(task => task.lag >= -1e-9)
    .sort((a, b) => a.deadline - b.deadline || a.order - b.order)[0];
}

// Bursts alternate CPU service and I/O sleep, in integer ms. Every CPU burst is
// positive. Switches between distinct tasks cost fixed time, excluding idle dispatch.
// The fair variant accumulates fluid service lag while runnable and renews virtual
// requests at slice boundaries. It starts sleepers with neutral lag.
export function simulateSchedule(workload, { policy, quantum, switchCost, computeWeight }) {
  const tasks = workload.map((task, order) => ({
    ...task,
    order,
    weight: task.name === 'Compute' ? computeWeight : 1,
    readyAt: task.arrival,
    remaining: task.bursts[0],
    burstIndex: 0,
    lag: 0,
    runtime: 0,
    deadline: null,
    request: 0,
    enqueued: null,
    first: null,
    end: null,
    switchIns: 0,
  }));
  const timeline = [];
  let now = 0;
  let sequence = 0;
  let virtualTime = 0;
  let switches = 0;
  let last = null;
  let running = null;
  const append = (label, duration) => {
    if (duration === 0) return;
    const previous = timeline.at(-1);
    if (previous?.label === label) previous.end += duration;
    else timeline.push({ label, start: now, end: now + duration });
    now += duration;
  };

  while (tasks.some(task => task.end === null)) {
    const ready = tasks.filter(task => task.end === null && task.readyAt <= now);
    const arrived = ready.filter(task => task.enqueued === null)
      .sort((a, b) => a.readyAt - b.readyAt || a.order - b.order);
    for (const task of arrived) {
      task.enqueued = sequence++;
      task.runtime = Math.max(task.runtime, virtualTime);
    }
    if (running && running.request === 0) {
      running.enqueued = sequence++;
      running = null;
    }
    if (!ready.length) {
      const nextArrival = Math.min(...tasks.filter(task => task.end === null).map(task => task.readyAt));
      append('Idle', nextArrival - now);
      last = null;
      continue;
    }
    if (policy === 'eevdf') {
      for (const task of ready) {
        if (task.request > 0) continue;
        const slice = task.name === 'Poll' ? 1 : quantum;
        task.request = Math.min(slice, task.remaining);
        task.deadline = task.runtime + task.request / task.weight;
      }
    }

    if (!running) {
      if (policy === 'eevdf') {
        // With changed queue membership, all carried lags can be negative.
        running = earliestEligible(ready) ?? ready.sort((a, b) => b.lag - a.lag || a.order - b.order)[0];
      } else {
        running = ready.sort((a, b) => a.enqueued - b.enqueued)[0];
        running.request = policy === 'fifo' ? running.remaining : Math.min(quantum, running.remaining);
      }
      if (last && last !== running) {
        switches++;
        running.switchIns++;
        // Dispatch reserves the next task through the illustrated switch interval.
        append('Switch', switchCost);
      }
      running.first ??= now;
    }

    if (policy === 'eevdf') {
      const active = tasks.filter(task => task.end === null && task.readyAt <= now);
      const totalWeight = active.reduce((sum, task) => sum + task.weight, 0);
      for (const task of active) task.lag += task.weight / totalWeight;
      running.lag -= 1;
      running.runtime += 1 / running.weight;
      virtualTime += 1 / totalWeight;
    }
    append(running.name, 1);
    running.remaining--;
    running.request--;
    last = running;
    if (running.remaining === 0) {
      const sleep = running.bursts[running.burstIndex + 1];
      if (sleep === undefined) running.end = now;
      else {
        running.readyAt = now + sleep;
        running.burstIndex += 2;
        running.remaining = running.bursts[running.burstIndex];
        running.enqueued = null;
        running.lag = 0;
      }
      running.request = 0;
      running = null;
    }
  }
  return {
    timeline,
    switches,
    switchTime: switches * switchCost,
    elapsed: now,
    metrics: tasks.map(({ name, first, arrival, end, switchIns }) => ({
      name, response: first - arrival, turnaround: end - arrival, switchIns,
    })),
  };
}

/** What each task was doing between its arrival and its end, read back from the CPU timeline. */
export function taskSpans(workload, timeline) {
  return workload.map(({ name, arrival, bursts }) => {
    const spans = [];
    let at = arrival;
    let burst = 0;
    let left = bursts[0];
    for (const { start, end } of timeline.filter(interval => interval.label === name)) {
      if (start > at) spans.push({ kind: 'waiting', from: at, to: start });
      spans.push({ kind: 'running', from: start, to: end });
      left -= end - start;
      at = end;
      if (left === 0 && burst + 1 < bursts.length) {
        spans.push({ kind: 'sleeping', from: at, to: at + bursts[burst + 1] });
        at += bursts[burst + 1];
        burst += 2;
        left = bursts[burst];
      }
    }
    return { name, arrival, spans };
  });
}

/** Tasks by state during the millisecond that starts at `time`. Waiting tasks are listed longest wait first. */
export function tasksAt(tasks, time) {
  const state = { running: [], waiting: [], sleeping: [], 'not here yet': [], finished: [] };
  for (const { name, arrival, spans } of tasks) {
    const index = spans.findIndex(span => span.from <= time && time < span.to);
    const span = spans[index];
    const kind = span?.kind ?? (time < arrival ? 'not here yet' : 'finished');
    // A newcomer joins the queue before a task that is preempted at the same moment.
    state[kind].push({ name, since: span?.from, preempted: spans[index - 1]?.kind === 'running' });
  }
  state.waiting.sort((a, b) => a.since - b.since || a.preempted - b.preempted);
  return Object.fromEntries(Object.entries(state).map(([kind, list]) => [kind, list.map(task => task.name)]));
}
