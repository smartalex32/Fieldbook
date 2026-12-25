import { dbToPower, mulberry32, powerToDb, toRadians } from './common.js';

/**
 * Mix independent canonical mechanisms by power. Each pure basis has unit total Pauli power.
 * The volume is a cloud of thin dipoles turned at random, so its HV is a third of its VV.
 */
export function scatteringPowers({ surface, doubleBounce, volume, band }) {
  const volumeScale = band === 'l' ? 0.65 : 1;
  const cornerScale = band === 'l' ? 1.25 : 1;
  const even = doubleBounce * cornerScale;
  const rotated = volume * volumeScale;
  const co = (surface + even) / 2 + 3 * rotated / 8;
  const cross = rotated / 8;
  const pauli = [surface + rotated / 2, even + rotated / 4, rotated / 4];
  return { hh: co, hv: cross, vv: co, pauli, ratio: co > 0 ? cross / co : null };
}

export const FLOOD_WIDTH = 64;
export const FLOOD_HEIGHT = 48;
export const MINIMUM_DROP_DB = 5;
export const SCENE_ZONES = ['Open water', 'Field and marsh', 'Woodland', 'Levee and buildings'];
const optDry = [[49, 103, 134], [146, 146, 65], [50, 103, 53], [175, 152, 130]];
const optWater = [37, 107, 150];

export function floodScene({ wind, vegetation, threshold, cloud, night, seed = 664 }) {
  const random = mulberry32(seed);
  // The cloud grows from one corner. Ranking the cells makes the setting equal to the share of cells it hides.
  const cloudOrder = [];
  let hits = 0;
  let misses = 0;
  let extras = 0;
  let permanent = 0;
  const cells = Array.from({ length: FLOOD_WIDTH * FLOOD_HEIGHT }, (_, i) => {
    const x = i % FLOOD_WIDTH;
    const y = Math.floor(i / FLOOD_WIDTH);
    const zone = Math.floor(x / 16);
    const water = zone === 0;
    const flooded = !water && ((x - 31) / 19) ** 2 + ((y - 25) / 15) ** 2 < 1;
    const harvested = !flooded && x >= 19 && x <= 27 && y >= 3 && y <= 10;
    const shadow = !water && x > 55 && y > 5 && y < 15;
    const scatter = (random() - 0.5) * 5;
    const change = (random() - 0.5) * 3;
    const beforeDb = (water ? -23 : [-23, -11, -9, -3][zone]) + scatter;
    const nominal = flooded ? -23 + 9 * wind + (zone === 2 ? 17 * vegetation : 0)
      : water ? -23 + 9 * wind : beforeDb - (harvested ? 6.5 : 0);
    const afterDb = powerToDb(dbToPower(nominal + (flooded || water ? scatter : 0) + change), -30);
    cloudOrder.push([0.69 * x / (FLOOD_WIDTH - 1) + 0.25 * y / (FLOOD_HEIGHT - 1) + 0.06 * random(), i]);
    const detected = !shadow && !water && afterDb < threshold && beforeDb - afterDb >= MINIMUM_DROP_DB;
    if (water) permanent++;
    if (flooded && !shadow) {
      if (detected) hits++;
      else misses++;
    }
    if (!flooded && detected) extras++;
    return { x, y, zone, water, flooded, harvested, shadow, beforeDb, afterDb, detected };
  });
  const cloudy = new Set(cloudOrder.sort(([a], [b]) => a - b).slice(0, Math.round(cells.length * cloud / 100)).map(([, i]) => i));
  const values = cells.map((cell, i) => {
    const opticalValid = !cloudy.has(i) && !night;
    const opticalWater = cell.flooded && cell.zone !== 2;
    const groundColor = cell.harvested ? [180, 149, 107] : optDry[cell.zone];
    const optical = night ? [17, 22, 40] : cloudy.has(i) ? [193, 196, 203] : opticalWater || cell.water ? optWater : groundColor;
    return { ...cell, opticalValid, opticalDetected: opticalValid && opticalWater, optical };
  });
  const count = test => values.filter(test).length;
  const visible = count(cell => cell.opticalValid);
  const jointlyObserved = count(cell => cell.opticalValid && !cell.shadow);
  const optDetections = count(cell => cell.opticalDetected);
  return { values, hits, misses, extras, visible, permanent, jointlyObserved, optDetections };
}

/** Fraunhofer smooth-surface boundary λ / (32 cos θi), in the units of the wavelength. */
export const smoothBoundary = (wavelength, incidenceDeg) => wavelength / (32 * Math.cos(toRadians(incidenceDeg)));

/** Beta and gamma nought in decibels for a sigma nought on level ground. */
export function areaConventions({ sigmaDb, incidenceDeg }) {
  const sigma = dbToPower(sigmaDb);
  return { sigma, betaDb: 10 * Math.log10(sigma / Math.sin(toRadians(incidenceDeg))), gammaDb: 10 * Math.log10(sigma / Math.cos(toRadians(incidenceDeg))) };
}

/**
 * Made-up crop in linear power. Cover grows from 0 at day 30 to 1 at day 110 and drops at the harvest.
 * Cover adds cross-polarised return. Bare soil gives the co-polarised return, which wet soil doubles.
 */
export function cropReturn({ day, harvest = 160, wetSoil = false }) {
  const grown = Math.min(1, Math.max(0, (day - 30) / 80));
  const cover = day >= harvest ? 0 : grown * grown * (3 - 2 * grown);
  const vv = 0.10 * (wetSoil ? 2 - cover : 1);
  const vh = 0.01 * (wetSoil ? 2 - cover : 1) + 0.03 * cover;
  return { cover, vv, vh, ratio: vh / vv };
}

/**
 * Row of 20 m cells across a bright bank with water on one side and a field on the other, in linear power.
 * The later image is moved by `shift` cells and only the field changes, by `changeDb`.
 */
export const BANK_CELLS = 24;
export function bankComparison({ shift = 0, changeDb = 0 }) {
  const surface = (x, later) => x < 9 ? 0.01 : x < 12 ? 0.5 : 0.1 * (later ? dbToPower(changeDb) : 1);
  const before = Array.from({ length: BANK_CELLS }, (_, k) => surface(k, false));
  const after = Array.from({ length: BANK_CELLS }, (_, k) => { const at = k - shift; const low = Math.floor(at); const part = at - low; return surface(low, true) * (1 - part) + surface(low + 1, true) * part; });
  return { before, after, change: before.map((value, k) => 10 * Math.log10(after[k] / value)) };
}

/**
 * Strength of one cell of an ice surface that has moved `moved` columns. `changed` is the share of its texture that is new.
 */
export function iceCell({ row, col, moved = 0, changed = 0, seed = 77 }) {
  const from = col - moved;
  const texture = start => mulberry32(seed + start + 1000 * row + from + 400)();
  return (1 - changed) * texture(0) + changed * texture(90_000);
}

/** Correlation between a patch of the first image and the patch `trial` columns along in the later image. */
export function textureMatch({ moved, trial, changed = 0, size = 9, seed = 77 }) {
  const places = Array.from({ length: size * size }, (_, k) => [Math.floor(k / size), k % size]);
  const first = places.map(([row, col]) => iceCell({ row, col, seed }));
  const second = places.map(([row, col]) => iceCell({ row, col: col + trial, moved, changed, seed }));
  const mean = list => list.reduce((sum, value) => sum + value, 0) / list.length;
  const [a, b] = [mean(first), mean(second)];
  const dot = (p, u, q, v) => p.reduce((sum, value, k) => sum + (value - u) * (q[k] - v), 0);
  return dot(first, a, second, b) / Math.sqrt(dot(first, a, first, a) * dot(second, b, second, b));
}

/** Share of the mirror-like reflection that a randomly rough surface keeps. Height and wavelength share one unit. */
export const mirrorShare = ({ height, wavelength, incidenceDeg }) => Math.exp(-((4 * Math.PI * height * Math.cos(toRadians(incidenceDeg)) / wavelength) ** 2));
