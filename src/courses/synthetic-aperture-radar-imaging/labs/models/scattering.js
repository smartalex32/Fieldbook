import { dbToPower, mulberry32, powerToDb } from './common.js';

/** Mix independent canonical mechanisms by power. Each pure basis has unit total Pauli power. */
export function scatteringPowers({ surface, doubleBounce, volume, band }) {
  const volumeScale = band === 'l' ? 0.65 : 1;
  const cornerScale = band === 'l' ? 1.25 : 1;
  const even = doubleBounce * cornerScale;
  const rotated = volume * volumeScale;
  const co = (surface + even) / 2 + rotated / 4;
  const cross = rotated / 4;
  const pauli = [surface + rotated / 4, even + rotated / 4, rotated / 2];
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
  let hits = 0;
  let misses = 0;
  let extras = 0;
  let visible = 0;
  let permanent = 0;
  let jointlyObserved = 0;
  let optDetections = 0;
  const values = Array.from({ length: FLOOD_WIDTH * FLOOD_HEIGHT }, (_, i) => {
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
    const cloudy = 100 * (0.69 * x / (FLOOD_WIDTH - 1) + 0.25 * y / (FLOOD_HEIGHT - 1) + 0.06 * random()) < cloud;
    const opticalValid = !cloudy && !night;
    const detected = !shadow && !water && afterDb < threshold && beforeDb - afterDb >= MINIMUM_DROP_DB;
    const opticalDetected = opticalValid && flooded && zone !== 2;
    if (opticalDetected) optDetections++;
    if (water) permanent++;
    if (opticalValid) visible++;
    if (opticalValid && !shadow) jointlyObserved++;
    if (flooded && !shadow) {
      if (detected) hits++;
      else misses++;
    }
    if (!flooded && detected) extras++;
    const groundColor = harvested ? [180, 149, 107] : optDry[zone];
    const optical = night ? [17, 22, 40] : cloudy ? [193, 196, 203] : (flooded && zone !== 2) || water ? optWater : groundColor;
    return { x, y, zone, water, flooded, harvested, shadow, opticalValid, opticalDetected, optical, beforeDb, afterDb, detected };
  });
  return { values, hits, misses, extras, visible, permanent, jointlyObserved, optDetections };
}
