import { advanceColony, createColony } from './colony.js';

const benchmarkTicks = 240;

// A warm-up and three timed, fresh runs. Time excludes terrain generation and drawing.
export function measureColony(seed, now = () => performance.now()) {
  advanceColony(createColony(seed), benchmarkTicks);
  const totals = Array.from({ length: 3 }, () => {
    const initial = createColony(seed);
    const start = now();
    advanceColony(initial, benchmarkTicks);
    return now() - start;
  });
  const means = totals.map(time => time / benchmarkTicks);
  const medianPerTick = [...means].sort((left, right) => left - right)[1];
  return { ticksPerRun: benchmarkTicks, means, medianPerTick };
}
