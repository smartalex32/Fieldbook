/* Models for the lessons on records and instruments. */

/** Invented log: minutes and distance in km. The object covers at most 6 km a minute. */
export const logEntries = [[0, 95], [8, 61], [19, 20]];
const fastest = 6;
/** Distances that fit the log at a minute. Only entries that `reader` can know are used. */
export function possibleRange(minute, reader) {
  const known = logEntries.filter(([at]) => reader === 'historian' || at <= minute);
  const low = Math.max(0, ...known.map(([at, km]) => km - fastest * Math.abs(minute - at)));
  const high = Math.min(...known.map(([at, km]) => km + fastest * Math.abs(minute - at)));
  const last = logEntries.filter(([at]) => at <= minute).at(-1);
  return { low, high, last, age: minute - last[0] };
}

/** Altimeter minus tide gauge in cm for passes used to choose the correction and for later passes. */
export const passes = { first: [6, 2, 5, 3, 7, 1], later: [3, 6, 4.5, 1.5, 7, 5] };
export function comparison(set, correction) {
  const values = passes[set].map(v => v - correction);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return { values, mean, scatter: Math.sqrt(values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (values.length - 1)) };
}
