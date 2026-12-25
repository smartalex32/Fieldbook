// Small calculations behind the drawings and labs. Every number is public and far too small to protect anything.
import { modularPower, modularTrace } from './models.js';

/** Decides one delivery to the collector. `checks` says which rules are switched on. */
export function admitReading(last, delivery, checks) {
  if (checks.tag && !delivery.tagFits) return { stored: false, reason: 'tag' };
  if (checks.sequence && delivery.sequence <= last) return { stored: false, reason: 'repeat' };
  return { stored: true, reason: null };
}

/** Where each position 0 to m − 1 lands when it is multiplied by k modulo m. */
export function multiplyMap(modulus, multiplier) {
  const targets = Array.from({ length: modulus }, (_, value) => (value * multiplier) % modulus);
  return { targets, reached: new Set(targets).size, inverse: modularTrace(multiplier, modulus, 1).inverse };
}

export function letterCounts(text) {
  const counts = Array(26).fill(0);
  for (const letter of text) counts[letter.charCodeAt(0) - 65] += 1;
  return counts;
}

export function vigenere(text, keyword) {
  return Array.from(text, (letter, index) =>
    String.fromCharCode(65 + (letter.charCodeAt(0) + keyword.charCodeAt(index % keyword.length) - 130) % 26)).join('');
}

/** One value has the given share. The other `count` − 1 values split the rest evenly. */
export function loadedSource(share, count, guesses) {
  const rest = (1 - share) / (count - 1);
  const shares = [share, ...Array(count - 1).fill(rest)];
  return { shares, minEntropy: -Math.log2(Math.max(...shares)), hit: shares.slice(0, guesses).reduce((sum, value) => sum + value, 0) };
}

/** Bytes sent for a message in 16-byte blocks with PKCS#7 padding, and in a counter or stream mode. */
export function messageLayout(bytes) {
  const blocks = Math.floor(bytes / 16) + 1;
  return { blocks, paddedBytes: blocks * 16, padding: blocks * 16 - bytes, streamBlocks: Math.ceil(bytes / 64), counterBlocks: Math.ceil(bytes / 16) };
}

/** Toy block cipher: a keyed rearrangement of the 256 byte values. A real block has 16 bytes, not one. */
export function toyBlock(byte, key) {
  let value = byte;
  for (let round = 0; round < 4; round += 1) {
    value = ((value ^ ((key >> (round * 2)) & 255)) * 167 + 29 * round + 11) % 256;
    value = ((value << 3) | (value >> 5)) & 255;
  }
  return value;
}

/** Encrypts a list of one-byte blocks. `start` is the first counter, or the starting value for chaining. */
export function encryptBlocks(blocks, mode, key, start = 0) {
  if (mode === 'ecb') return blocks.map(block => toyBlock(block, key));
  if (mode === 'ctr') return blocks.map((block, index) => block ^ toyBlock((start + index) % 256, key));
  let previous = start;
  return blocks.map(block => { previous = toyBlock(block ^ previous, key); return previous; });
}

/** Chance that at least two of `draws` even draws from `size` values are equal. */
export function repeatChance(draws, size) {
  let allDifferent = 1;
  for (let index = 1; index < draws; index += 1) allDifferent *= Math.max(0, 1 - index / size);
  return 1 - allDifferent;
}

/** Password checks that fit in memory, and how fast one such machine could test guesses. */
export function passwordCost({ memory, seconds, logins, serverMemory }) {
  const fits = Math.floor(serverMemory / memory);
  return { needed: memory * logins, fits, guessesPerDay: fits / seconds * 86400 };
}

export const curve = { p: 11, a: 1, b: 6, base: [2, 7], order: 13 };

/** Points of y² = x³ + x + 6 with whole-number coordinates modulo 11. */
export function curvePoints() {
  const { p, a, b } = curve;
  const points = [];
  for (let x = 0; x < p; x += 1) for (let y = 0; y < p; y += 1) if ((y * y - x ** 3 - a * x - b) % p === 0) points.push([x, y]);
  return points;
}

function addPoints(first, second) {
  const { p, a } = curve;
  const mod = value => ((value % p) + p) % p;
  if (!first) return second;
  if (!second) return first;
  const [x1, y1] = first;
  const [x2, y2] = second;
  if (x1 === x2 && mod(y1 + y2) === 0) return null;
  const [top, bottom] = x1 === x2 ? [3 * x1 * x1 + a, 2 * y1] : [y2 - y1, x2 - x1];
  const slope = mod(mod(top) * modularTrace(mod(bottom), p, 1).inverse);
  const x = mod(slope * slope - x1 - x2);
  return [x, mod(slope * (x1 - x) - y1)];
}

/** The base point added to itself `times` times, with every point on the way. `null` is the group’s zero. */
export function curveWalk(times) {
  const steps = [];
  let point = null;
  for (let index = 0; index < times; index += 1) steps.push(point = addPoints(point, curve.base));
  return steps;
}

/** Toy agreement in which someone in the middle replaces both public values with their own. */
export function swappedAgreement(alice, bob, middle) {
  const share = modularPower(5, middle, 23);
  return { share, withAlice: modularPower(share, alice, 23), withBob: modularPower(share, bob, 23) };
}

/** Backups made on days 1 to `day`. Version 4 takes over on day `cutover`, and version 3 is destroyed on day `destroyed`. */
export function backupState({ day, cutover, destroyed, keepDays }) {
  const retired = destroyed !== null && day >= destroyed;
  const backups = Array.from({ length: day }, (_, index) => index + 1).filter(made => day - made < keepDays).map(made => {
    const version = made < cutover ? 3 : 4;
    return { made, version, readable: version === 4 || !retired };
  });
  return { backups, lost: backups.filter(backup => !backup.readable).length, needOld: backups.filter(backup => backup.version === 3).length };
}

/** Bytes rewritten when the wrapping key or the data keys change. A wrapped 256-bit key takes 40 bytes with AES key wrap. */
export function rewrapCost({ objects, megabytes, change }) {
  const keys = objects * 40;
  return change === 'kek' ? { keys, payload: 0 } : { keys, payload: objects * megabytes * 1e6 };
}

/** Counter values used by a writer that is copied after `snapshotAt` writes and later put back to that copy. */
export function counterHistory({ before, snapshotAt, after, block }) {
  const first = Array.from({ length: before }, (_, index) => index + 1);
  // With reserved blocks the durable record already covers the whole block, so a restored writer starts at the next one.
  const resume = block ? Math.ceil(before / block) * block + 1 : snapshotAt + 1;
  const second = Array.from({ length: after }, (_, index) => resume + index);
  return { first, second, repeated: second.filter(value => value <= before) };
}

/** Years in which data recorded under the old scheme is still sensitive after the assumed break. */
export function migrationExposure({ secretFor, migration, breakYear, start = 2027 }) {
  const lastOld = start + migration;
  const sensitiveUntil = lastOld + secretFor;
  return { lastOld, sensitiveUntil, exposed: Math.max(0, sensitiveUntil - Math.max(breakYear, start)), safeBefore: breakYear - secretFor };
}

/** Two tiny pictures of a thermometer, one byte per pixel, 10 wide and 12 high. The second reading is higher. */
export function thermometerPicture(level) {
  const [paper, glass, liquid] = [232, 96, 160];
  return Array.from({ length: 120 }, (_, index) => {
    const x = index % 10;
    const y = Math.floor(index / 10);
    if (y >= 8) {
      const distance = Math.hypot(x - 4.5, y - 9);
      return distance < 1.6 ? liquid : distance < 2.6 ? glass : paper;
    }
    if (y === 0) return x === 4 || x === 5 ? glass : paper;
    if (x === 3 || x === 6) return glass;
    return x === 4 || x === 5 ? y >= 8 - level ? liquid : paper : paper;
  });
}
