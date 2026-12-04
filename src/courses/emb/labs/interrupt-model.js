export const interruptClockMHz = 48;
export const interruptHorizon = 200;
export const entryCycles = 12;
export const pulseCycles = 8;
export const defaultArrivals = [20, 40];

// Integer cycle boundaries, one pulse per source. A smaller priority number is more urgent.
// Entry is indivisible in this model; return is instantaneous. Polling reads raw pin levels
// only when foreground is running, at multiples of pollCycles. No masks or wait states.
export function simulateInterrupts({
  mode = 'interrupt', priorities = [3, 1], handlerCycles = 28, pollCycles = 32,
  arrivals = defaultArrivals,
} = {}) {
  const pulses = arrivals.map((arrival, index) => ({
    index, arrival, priority: priorities[index], firstService: null, complete: null,
  }));
  const stack = [];
  const pending = [];
  const spans = [];

  for (let cycle = 0; cycle < interruptHorizon; cycle++) {
    let active = stack.at(-1);
    if (mode === 'interrupt') {
      pending.push(...pulses.filter(pulse => pulse.arrival === cycle));
      pending.sort((a, b) => a.priority - b.priority || a.arrival - b.arrival || a.index - b.index);
      if (pending.length && (!active || (!active.entry && pending[0].priority < active.pulse.priority))) {
        active = { pulse: pending.shift(), entry: entryCycles, remaining: handlerCycles };
        stack.push(active);
      }
    } else if (!active && cycle % pollCycles === 0) {
      const detected = pulses.find(pulse =>
        pulse.firstService === null && cycle >= pulse.arrival && cycle < pulse.arrival + pulseCycles);
      if (detected) {
        active = { pulse: detected, entry: 0, remaining: handlerCycles };
        stack.push(active);
      }
    }
    let state = 'Main';
    if (active?.entry) {
      state = 'Entry ' + (active.pulse.index + 1);
      active.entry--;
    } else if (active) {
      state = 'Service ' + (active.pulse.index + 1);
      active.pulse.firstService ??= cycle;
      active.remaining--;
      if (active.remaining === 0) {
        active.pulse.complete = cycle + 1;
        stack.pop();
      }
    }
    const previous = spans.at(-1);
    if (previous?.state === state) previous.end++;
    else spans.push({ start: cycle, end: cycle + 1, state });
  }

  return {
    spans,
    pulses: pulses.map(pulse => ({
      ...pulse, latency: pulse.firstService === null ? null : pulse.firstService - pulse.arrival,
    })),
  };
}
