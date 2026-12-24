export const probeTicks = 3;

/**
 * One tick of the sampling tree. The sequence rechecks its conditions from the left every tick, and
 * the fallback enters the hold when the sequence fails. `lowered` counts completed ticks of probe motion.
 */
export function tickMission({ fresh, stopped, lowered }) {
  const position = fresh ? 'success' : 'failure';
  const base = !fresh ? 'not asked' : stopped ? 'success' : 'failure';
  const allowed = fresh && stopped;
  const next = allowed ? Math.min(probeTicks, lowered + 1) : lowered;
  const probe = !allowed ? (lowered > 0 && lowered < probeTicks ? 'halted' : 'not asked') : next === probeTicks ? 'success' : 'running';
  const sequence = !allowed ? 'failure' : probe;
  return { position, base, probe, sequence, hold: allowed ? 'not asked' : 'running', root: allowed ? sequence : 'running', lowered: next };
}
