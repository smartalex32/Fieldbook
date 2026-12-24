import { observations } from '../study/cedar-basin.js';
import { mean } from './models.js';

const range = (count, at) => Array.from({ length: count }, (_, index) => at(index));

// A dashboard designed for a desk screen, in CSS pixels.
export const deskWidth = 1200;
export const designText = 14;
export const designButton = 44;
const stackBelow = 800;

/** Panels as [x, y, width, height] in CSS pixels, with the text and button sizes a reader gets. */
export function dashboardLayout(width, method) {
  const desk = [[20, 20, 760, 330], [800, 20, 380, 330], [20, 370, 1160, 190]];
  const scale = width / deskWidth;
  if (method === 'shrink') return { panels: desk.map(panel => panel.map(value => value * scale)), height: 580 * scale, textPx: designText * scale, buttonPx: designButton * scale, overflow: 0 };
  if (method === 'cut') return { panels: desk, height: 580, textPx: designText, buttonPx: designButton, overflow: deskWidth - width };
  const inner = width - 40;
  const panels = width < stackBelow ? [[20, 20, inner, 230], [20, 270, inner, 230], [20, 520, inner, 190]]
    : [[20, 20, inner * 0.66, 330], [40 + inner * 0.66, 20, inner * 0.34 - 20, 330], [20, 370, inner, 190]];
  return { panels, height: width < stackBelow ? 730 : 580, textPx: designText, buttonPx: designButton, overflow: 0 };
}

export const streamLength = 96;
export const streamGap = [62, 75];
export const spikeC = 32;

/** One reading per second. A single spike and a stretch without readings. */
export const streamReadings = spikeAt => range(streamLength, index => index >= streamGap[0] && index <= streamGap[1] ? null
  : index === spikeAt ? spikeC : 21 + 1.6 * Math.sin(index / 13) + 0.35 * Math.sin(index * 2.1));

/**
 * Display points as [index, value]. A null stands wherever a reading is missing between two kept points, so the
 * line breaks at every gap. A mean sits at the mean time of the readings it used.
 */
export function reduceReadings(values, size, method) {
  const kept = range(Math.ceil(values.length / size), bucket => {
    const start = bucket * size;
    const present = values.slice(start, start + size).map((value, offset) => [start + offset, value]).filter(([, value]) => value !== null);
    if (method === 'skip') return values[start] === null ? [] : [[start, values[start]]];
    if (!present.length) return [];
    if (method === 'mean') return [[mean(present.map(([at]) => at)), mean(present.map(([, value]) => value))]];
    const low = present.reduce((best, item) => item[1] < best[1] ? item : best);
    const high = present.reduce((best, item) => item[1] > best[1] ? item : best);
    return low === high ? [low] : [low, high].sort((a, b) => a[0] - b[0]);
  }).flat();
  return kept.flatMap((point, index) => {
    const from = index ? Math.ceil(kept[index - 1][0]) : point[0];
    const missing = index ? values.slice(from, Math.ceil(point[0])).indexOf(null) : -1;
    return missing < 0 ? [point] : [[from + missing, null], point];
  });
}

// The live feed goes on after the study was published. R1 also got a corrected value for hour 4.
const later = { V1: 16, V2: 15, R1: 18, R2: 17 };
const latest = [
  ...observations.map(row => row.station === 'R1' && row.hour === 4 ? { ...row, temperatureC: 27, quality: 'valid' } : row),
  ...Object.entries(later).map(([station, temperatureC]) => ({ id: station + '/7', station, hour: 7, temperatureC, quality: 'valid' })),
];

/** Station means from a saved or a live input, with or without readings that failed a check. */
export function rerunStations({ input, keepSuspect }) {
  const rows = (input === 'saved' ? observations : latest).filter(row => row.quality === 'valid' || (keepSuspect && row.quality === 'suspect'));
  const stations = ['V1', 'V2', 'R1', 'R2'].map(station => ({ station, meanC: mean(rows.filter(row => row.station === station).map(row => row.temperatureC)) }));
  return { count: rows.length, stations };
}
