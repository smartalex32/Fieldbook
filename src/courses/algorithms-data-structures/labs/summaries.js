/** Small fixed mixing function, so that every run sets the same positions. */
export function position(key, seed, size) {
  let h = Math.imul(seed + 1, 0x9e3779b1) ^ 0xa56f3332;
  for (const letter of String(key)) h = Math.imul(h ^ letter.charCodeAt(0), 0x01000193) ^ (h >>> 15);
  // Names such as e11 and e12 differ in one letter, so the result is stirred twice more.
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) % size;
}

export const bloomPositions = (key, hashes, size) => Array.from({ length: hashes }, (_, seed) => position(key, seed, size));

export const sensorKeys = Array.from({ length: 24 }, (_, k) => 'e' + (k + 11));

/** Filter after inserting `keys`, with a check of `probe`. */
export function bloomState(keys, hashes, size, probe) {
  const bits = Array(size).fill(0);
  for (const key of keys) for (const at of bloomPositions(key, hashes, size)) bits[at] = 1;
  const checked = bloomPositions(probe, hashes, size);
  const maybe = checked.every(at => bits[at]);
  return { bits, checked, maybe, inserted: keys.includes(probe), full: bits.reduce((a, b) => a + b, 0) };
}

/** Share of `trials` keys that were never inserted but pass the check. */
export function falseAlarms(keys, hashes, size, trials = 400) {
  const bits = bloomState(keys, hashes, size, 'x').bits;
  let wrong = 0;
  for (let k = 0; k < trials; k++) if (bloomPositions('absent' + k, hashes, size).every(at => bits[at])) wrong++;
  return wrong / trials;
}

export const idealFalseAlarms = (n, hashes, size) => (1 - Math.exp(-hashes * n / size)) ** hashes;
