export const period = 100;
export const totalWork = 200;

/**
 * Shares 200 ms of CPU work equally among threads on idle CPUs, under a quota in ms per
 * 100 ms period. All threads run together, so they spend quota `threads` times as fast.
 */
export function quotaRun(quota, threads) {
  const spans = [];
  let left = totalWork / threads;
  let paused = 0;
  let throttled = 0;
  for (let start = 0; left > 1e-9; start += period) {
    const ran = Math.min(period, quota / threads, left);
    spans.push({ kind: 'running', from: start, to: start + ran });
    left -= ran;
    if (left > 1e-9 && ran < period) {
      spans.push({ kind: 'paused', from: start + ran, to: start + period });
      paused += period - ran;
      throttled += 1;
    }
  }
  return { spans, paused, throttled, finish: spans.at(-1).to, unlimited: totalWork / threads };
}
