// 100,000 samples per second, and 2.1 ms of CPU work for every 256 samples.
export const sampleMs = 0.01;
const workPerSample = 2.1 / 256;

/**
 * Two halves filled in turn. The CPU starts `delay` ms after a half is full and needs the whole
 * half until it finishes. The work is always shorter than one fill, so reads never queue up.
 */
export function halfBuffers({ samples, delay, horizon }) {
  const fill = samples * sampleMs;
  const work = samples * workPerSample;
  const late = Math.max(0, delay + work - fill);
  const fills = Array.from({ length: Math.ceil(horizon / fill) }, (_, index) => ({
    half: 'AB'[index % 2], from: index * fill, to: (index + 1) * fill,
  }));
  return {
    fill, work, spare: fill - delay - work,
    overwritten: Math.min(samples, Math.floor(late / sampleMs + 1e-6)),
    fills,
    reads: fills.map(({ half, to }) => ({ half, from: to + delay, to: to + delay + work, reuse: to + fill })),
  };
}
