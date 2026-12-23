/**
 * The logger takes the lock at 0 ms. At 1 ms the sampler asks for it and the filter becomes ready.
 * `level` is the priority each span runs at: 0 low, 1 middle, 2 high.
 */
export function lockTrace({ filterMs, holdMs, inheritance }) {
  const order = inheritance
    ? [['Logger', holdMs, 2], ['Sampler', 1, 2], ['Filter', filterMs, 1]]
    : [['Filter', filterMs, 1], ['Logger', holdMs, 0], ['Sampler', 1, 2]];
  let time = 1;
  const spans = [{ task: 'Logger', from: 0, to: 1, level: 0 }];
  for (const [task, length, level] of order) {
    spans.push({ task, from: time, to: time + length, level });
    time += length;
  }
  const released = spans.findLast(({ task }) => task === 'Logger').to;
  return { spans, released, wait: released - 1, end: time };
}
