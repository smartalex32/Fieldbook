export const preamble = [1, 1, 1, -1, -1, 1, -1];
export const preambleStart = 4;

// Fixed values from a unit normal distribution, so one noise setting always gives one trace.
const jitter = [0.42, -0.91, 0.18, 1.07, -0.35, 0.77, -1.21, 0.26, -0.58, 0.94, -0.12, 1.31, -0.83, 0.05, -1.02, 0.61, 0.33, -0.47];

/** Received samples: silence, the known pattern, then silence. An echo arrives two samples late. */
export function receivedTrace({ noise = 0, echo = 0 }) {
  const sent = k => preamble[k - preambleStart] ?? 0;
  return jitter.map((value, k) => sent(k) + echo * sent(k - 2) - noise * value);
}

const dotAt = (trace, start, reference = preamble) => reference.reduce((sum, value, k) => sum + value * trace[start + k], 0);

/** Score of the known pattern at every start position that fits. */
export function matchScores(trace, reference = preamble) {
  const scores = Array.from({ length: trace.length - reference.length + 1 }, (_, start) => dotAt(trace, start, reference));
  return { scores, best: scores.indexOf(Math.max(...scores)) };
}

/** Phase change between two pilots, and the frequency offset it suggests. Only the angle within one turn can be seen. At exactly half a turn, `half` is true and the turn could have gone either way. */
export function pilotRotation({ offsetHz, spacingMs }) {
  const turns = offsetHz * spacingMs / 1000;
  const wrapped = turns - Math.round(turns);
  return { turns, half: Math.abs(Math.abs(wrapped) - 0.5) < 1e-9, turnsMissed: Math.abs(Math.round(turns)), seenDegrees: 360 * wrapped, estimateHz: wrapped * 1000 / spacingMs, repeatHz: 1000 / spacingMs };
}
