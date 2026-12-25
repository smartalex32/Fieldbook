// Models of ordering between threads, vector lanes and work sent to a graphics processor.

/**
 * A writer stores a mean and then a flag. A reader loads the flag and then the mean. An edge [a, b] means that
 * the language promises that a happens before b. The answer follows from whether the edges connect the two accesses.
 */
export function publishTrace(mode, early) {
  const events = early
    ? [['load', 'R', 'ready? false'], ['data', 'W', 'mean = 290'], ['flag', 'W', 'ready = true'], ['use', 'R', 'waits']]
    : [['data', 'W', 'mean = 290'], ['flag', 'W', 'ready = true'], ['load', 'R', 'ready? true'], ['use', 'R', 'reads mean']];
  const edges = [['data', 'flag'], ['load', 'use']];
  if (mode === 'release' && !early) edges.push(['flag', 'load']);
  const reaches = (from, to) => from === to || edges.some(([a, b]) => a === from && reaches(b, to));
  return { events, edges, reads: !early, ordered: reaches('data', 'use') };
}

/** Counts for changing `count` temperatures with `lanes` lanes. A record holds a temperature and a time. */
export function laneCounts(count, lanes, layout) {
  const vectors = lanes > 1 ? Math.floor(count / lanes) : 0;
  const tail = count - vectors * lanes;
  return { vectors, tail, steps: vectors + tail, loads: vectors * (layout === 'records' ? 2 : 1) + tail };
}

/** Times in ms for `rounds` filter rounds. The CPU needs 5 ms a round, the GPU 0.8 ms plus 3 ms to send and 2 ms to return. */
export const trip = { cpu: 5, kernel: 0.8, send: 3, back: 2 };
export function offloadTimes(rounds, keep) {
  const trips = keep ? 1 : rounds;
  return { cpu: rounds * trip.cpu, gpu: rounds * trip.kernel + trips * (trip.send + trip.back), trips };
}
