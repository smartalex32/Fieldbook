// Durations are milliseconds. Discard full excess ticks and retain the fractional remainder.
export function frameTiming({ elapsed, rate, limit, tickMs = 10, remainder = 0 }) {
  const available = elapsed * rate + remainder;
  const due = Math.floor(available / tickMs);
  const ticks = Math.min(due, limit);
  const residual = available - due * tickMs;
  const blend = residual / tickMs;
  // From the origin, a marker travels at a constant 1 m/s.
  const current = ticks * tickMs / 1000;
  const previous = Math.max(0, ticks - 1) * tickMs / 1000;
  const rendered = previous + blend * (current - previous);
  return { ticks, residual, discarded: (due - ticks) * tickMs, blend, previous, current, rendered };
}

// Work counts for a dense 2-component query. The illustrative sparse ID lists are sorted.
export function queryWork(count, matchPercent, layout) {
  const matches = Math.floor(count * matchPercent / 100);
  return {
    visits: layout === 'records' ? count : matches,
    lookups: layout === 'sparse' ? matches : 0,
    matches,
    displacement: matches * 2,
  };
}

// Falling point for one second from rest at +2 m/s², on an axis positive down.
export function integrateMotion(steps, method) {
  const duration = 1;
  const h = duration / steps;
  const positions = [0];
  let velocity = 0;
  for (let index = 0; index < steps; index += 1) {
    const previous = velocity;
    velocity += 2 * h;
    positions.push(positions.at(-1) + (method === 'explicit' ? previous : velocity) * h);
  }
  return { positions, velocity, error: positions.at(-1) - 1 };
}

// A point starts at 0 m and moves towards the 2–2.5 m slab during one 0.5 s step.
export function slabContact(speed, mode) {
  const end = speed * 0.5;
  const discrete = end >= 2 && end <= 2.5;
  const swept = end >= 2;
  return { end, discrete, swept, hit: mode === 'swept' ? swept : discrete, impactSeconds: swept ? 2 / speed : null };
}

// One cell per tick until a stop command applies at the start of tick 3.
function travel(state, stop) {
  const tick = state.tick + 1;
  const moving = state.moving && !stop;
  return { tick, moving, position: state.position + Number(moving) };
}

function motionTrace(from, through, stopAt) {
  const states = [from];
  while (states.at(-1).tick < through) {
    const current = states.at(-1);
    states.push(travel(current, current.tick + 1 === stopAt));
  }
  return states;
}

function motionEffects(states) {
  return states.slice(1).flatMap((state, index) => {
    const previous = states[index];
    if (state.position !== previous.position) return [{ kind: 'move', id: 'move:' + state.tick + ':' + state.position }];
    if (previous.moving && !state.moving) return [{ kind: 'stop', id: 'stop:' + state.tick }];
    return [];
  });
}

// Synthetic transport. Snapshots are sent every two ticks with equal one-way delay.
// The delay covers the command, and the prediction uses a six-tick restore window.
export function transportTrace(now, delay, buffer, deduplicate = true) {
  const target = now - buffer;
  const delivered = Array.from({ length: Math.max(0, Math.floor((now - delay) / 2) + 1) }, (_, index) => index * 2);
  const before = delivered.findLast(tick => tick <= target) ?? null;
  const after = delivered.find(tick => tick >= target) ?? null;

  const initial = { tick: 0, position: 0, moving: true };
  const authoritative = motionTrace(initial, now, 3);
  const arrival = 3 + delay;
  if (now < arrival) {
    return { target, before, after, correction: 'pending', replayTicks: null, position: now,
      authorityPosition: authoritative.at(-1).position, correctionDistance: null,
      effectCount: 0, duplicateEffects: 0, cancelledMoves: 0, converged: null,
      traces: { authoritative, shown: motionTrace(initial, now, null), corrected: [] } };
  }

  const speculative = motionTrace(initial, arrival, null);
  const checkpoint = speculative.find(state => state.tick === 2);
  const canRestore = arrival - checkpoint.tick <= 6;
  // A complete state needs the same time on the way, so the newest one that can have arrived is that of tick 3.
  const restored = canRestore ? checkpoint : authoritative[arrival - delay];
  const correctedTrace = motionTrace(restored, arrival, canRestore ? 3 : null);
  const corrected = correctedTrace.at(-1);
  const present = motionTrace(corrected, now, null).at(-1);
  const confirmed = authoritative.at(-1);
  // In this fixture, the correction and the authority's confirmation both carry the stop.
  const confirmedEffects = motionEffects(authoritative);
  const confirmedIds = new Set(confirmedEffects.map(event => event.id));
  const cancelledMoves = motionEffects(speculative).filter(event => !confirmedIds.has(event.id)).length;
  const deliveries = [...motionEffects(canRestore ? correctedTrace : authoritative), ...confirmedEffects]
    .filter(event => event.kind === 'stop').map(event => event.id);
  const effectCount = deduplicate ? new Set(deliveries).size : deliveries.length;
  return { target, before, after, correction: canRestore ? 'replayed' : 'resynchronised',
    replayTicks: canRestore ? arrival - checkpoint.tick : null, restoredTick: restored.tick,
    position: present.position, authorityPosition: confirmed.position,
    correctionDistance: speculative.at(-1).position - corrected.position, effectCount, cancelledMoves,
    duplicateEffects: deliveries.length - effectCount,
    converged: present.position === confirmed.position && present.moving === confirmed.moving,
    traces: { authoritative, shown: speculative, corrected: motionTrace(restored, now, canRestore ? 3 : null) } };
}

export function frameCost(cpu, gpu) {
  return { serial: cpu + gpu, idealPeriod: Math.max(cpu, gpu) };
}

/** Pictures that pass through two stages in turn. A stage works on one picture at a time. Returns the spans of both stages in ms. */
export function pipeline(stages) {
  let free = 0;
  let done = 0;
  return stages.map(({ cpu, gpu }) => {
    const first = [free, free + cpu];
    const start = Math.max(first[1], done);
    done = start + gpu;
    free = start;
    return { cpu: first, gpu: [start, done] };
  });
}

export const frameBudget = 1000 / 60;

// Predicted CPU/GPU work, in ms. With ideal overlap, steady throughput follows the slower stage.
export function budgetEstimate(cpuLoad, gpuLoad) {
  const samples = [0, 0.8, 0.3, 0.2, 1.2, 0.5, 2.4, 0.9].map((jitter, index) => {
    const cpu = 3 + 0.12 * cpuLoad + jitter;
    const gpu = 2 + 0.14 * gpuLoad + (index % 3) * 0.4;
    return { cpu, gpu, frame: frameCost(cpu, gpu).idealPeriod };
  });
  const peak = samples.reduce((slowest, sample) => sample.frame > slowest.frame ? sample : slowest);
  const average = stage => samples.reduce((sum, sample) => sum + sample[stage], 0) / samples.length;
  return { samples, peak, slower: average('cpu') >= average('gpu') ? 'CPU' : 'GPU', misses: samples.filter(sample => sample.frame > frameBudget).length,
    mean: samples.reduce((sum, sample) => sum + sample.frame, 0) / samples.length };
}
