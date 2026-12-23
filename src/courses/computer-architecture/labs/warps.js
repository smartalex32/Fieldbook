// GPU warps of 32 threads: divergent branches, and hiding a memory wait by switching warps. One instruction per cycle.

export const warpSize = 32;

/** Two warps in which `share` of every 32 threads take path A. Sorted threads fill the first warp with A before the second. */
export function divergence({ share, lengthA, lengthB, sorted }) {
  const counts = sorted ? [Math.min(warpSize, 2 * share), Math.max(0, 2 * share - warpSize)] : [share, share];
  const warps = counts.map(a => {
    const spans = [...(a > 0 ? [{ path: 'A', steps: lengthA, threads: a }] : []), ...(a < warpSize ? [{ path: 'B', steps: lengthB, threads: warpSize - a }] : [])];
    return { a, spans, steps: spans.reduce((sum, { steps }) => sum + steps, 0), useful: spans.reduce((sum, { steps, threads }) => sum + steps * threads, 0) };
  });
  const steps = warps.reduce((sum, warp) => sum + warp.steps, 0);
  return { warps, steps, laneUse: warps.reduce((sum, { useful }) => sum + useful, 0) / (warpSize * steps) };
}

export const warpsNeeded = (latency, work) => Math.ceil(1 + latency / work);

/** Each warp works, waits for memory and joins the queue again. Returns the work spans that start before `until`. */
export function warpTimeline({ warps, work, latency, until }) {
  const ready = Array(warps).fill(0);
  const spans = [];
  let time = 0;
  while (time < until) {
    const warp = ready.indexOf(Math.min(...ready));
    const start = Math.max(time, ready[warp]);
    if (start >= until) break;
    time = start + work;
    ready[warp] = time + latency;
    spans.push({ warp, start, end: time });
  }
  return spans;
}

/** Long-run share of time in which the core has a warp to run. */
export const busyShare = ({ warps, work, latency }) => Math.min(1, warps * work / (work + latency));
