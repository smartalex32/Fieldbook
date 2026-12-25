import { edge } from './scene.js';

/** Stripes that go from black to white and back `frequency` times for each pixel. */
export const stripeAt = (frequency, x) => 0.5 + 0.5 * Math.cos(2 * Math.PI * frequency * x);

/** Brightness stored in each pixel: the average of `count` samples, evenly spread inside it. */
export function sampledStripes({ frequency, count, shift = 0, pixels = 24 }) {
  return Array.from({ length: pixels }, (_, pixel) => Array.from({ length: count }, (_, k) => stripeAt(frequency, pixel + (k + 0.5) / count + shift)).reduce((sum, value) => sum + value, 0) / count);
}

/** Frequency that a picture with one value for each pixel can show in place of the real one. */
export const apparentFrequency = frequency => Math.abs(frequency - Math.round(frequency));

/** Share of the black-to-white contrast that is left after averaging `count` samples in a pixel. */
export function contrastLeft(frequency, count) {
  const part = Math.sin(Math.PI * frequency / count);
  return Math.abs(part) < 1e-9 ? 1 : Math.abs(Math.sin(Math.PI * frequency) / (count * part));
}

/**
 * What the stripe lab may say about its picture. Below half a stripe per pixel the picture is right, at exactly half (or its
 * alias at 1.5) it depends on where the samples fall, and above that the stripes are false unless averaging removes them.
 */
export function stripeVerdict({ frequency, count, shift = 0, pixels = 24 }) {
  const row = sampledStripes({ frequency, count, shift, pixels });
  const contrast = Math.max(...row) - Math.min(...row);
  const shown = apparentFrequency(frequency);
  const values = count === 1 ? 'samples' : 'averages';
  if (Math.abs(shown - 0.5) < 1e-6) {
    const limit = frequency < 1 ? 'This is exactly the limit, with two pixels for each pair of stripes.' : 'Neighbouring pixels lie one and a half stripe pairs apart.';
    if (contrast < 0.02) return { kind: 'even', contrast, text: `${limit} Here all ${values} meet the same tone, so the stripes are gone.` };
    return frequency < 1 ? { kind: 'limit', contrast, text: `${limit} The ${values} now meet different tones, but how much contrast is left depends on where the stripes lie.` }
      : { kind: 'false', contrast, text: `${limit} The ${values} now meet different tones, so stripes appear that are not in the real pattern.` };
  }
  if (frequency < 0.5) return { kind: 'real', contrast, text: 'One black and white pair is more than two pixels wide, so the picture shows the real number of stripes.' };
  const left = contrastLeft(frequency, count);
  if (count === 1) return shown < 0.005 ? { kind: 'even', contrast, text: 'Every sample meets the same place of a stripe, so the stripes vanish into one even tone.' }
    : { kind: 'false', contrast, text: `The pixels show ${shown.toFixed(2)} stripes per pixel. Those stripes are not in the real pattern.` };
  return left < 0.25 ? { kind: 'averaged', contrast, text: 'Averaging has turned stripes that are too fine for the pixels into a nearly even grey.' }
    : { kind: 'false', contrast, text: 'Averaging has made the false stripes weaker, but they are still visible.' };
}

/** Which of `count` equal lines get the upper colour, spread evenly. With a multiple of 20 lines, steps of 5% come out exactly. */
export const inkLines = (share, count) => Array.from({ length: count }, (_, k) => k).filter(k => Math.floor((k + 1) * share + 1e-9) > Math.floor(k * share + 1e-9));

const spots = { 1: [[0.5, 0.5]], 4: [[0.375, 0.125], [0.875, 0.375], [0.125, 0.625], [0.625, 0.875]] };

/** The three edge functions at one point, turned so that inside is positive. In square pixels. */
export function edgeValues([a, b, c], p) {
  const turn = edge(a, b, c) < 0 ? -1 : 1;
  return [edge(a, b, p) * turn, edge(b, c, p) * turn, edge(c, a, p) * turn];
}

/** Share of samples inside the triangle for every pixel. */
export function coverPixels({ triangle, columns, rows, count = 1 }) {
  const flat = Math.abs(edge(...triangle)) < 1e-9;
  return Array.from({ length: rows }, (_, row) => Array.from({ length: columns }, (_, column) =>
    flat ? 0 : spots[count].filter(([x, y]) => edgeValues(triangle, [column + x, row + y]).every(value => value >= 0)).length / count));
}

export const samplePlaces = count => spots[count];

/** One averaging step over a row of cells. Groups of `size` cells run one after another, as listed in `order`. */
export function computePass(values, { order, size = 4, separate, done = order.length }) {
  const input = [...values];
  const output = separate ? [...values] : input;
  for (const group of order.slice(0, done)) {
    // All runs of one group read first and write afterwards, as with a barrier inside the group.
    const cells = Array.from({ length: size }, (_, k) => group * size + k).filter(cell => cell < values.length);
    const results = cells.map(cell => (input[Math.max(0, cell - 1)] + input[cell] + input[Math.min(values.length - 1, cell + 1)]) / 3);
    cells.forEach((cell, k) => { output[cell] = results[k]; });
  }
  return output;
}
