// Register-to-register timing for one clock cycle. Times are in picoseconds.
export const clockToOutput = 40;
export const setup = 20;

/** When each logic path delivers its value, and whether both arrive before the setup window of the next edge. */
export function clockTiming({ period, paths }) {
  const arrivals = paths.map(delay => clockToOutput + delay);
  const shortest = Math.max(...arrivals) + setup;
  const deadline = period - setup;
  return { arrivals, deadline, shortest, slack: period - shortest, late: arrivals.map(arrival => arrival > deadline) };
}

export const gigahertz = period => 1000 / period;
