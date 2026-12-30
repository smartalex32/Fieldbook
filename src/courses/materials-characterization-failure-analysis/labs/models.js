import {
  baselineAreaMm2, compositeEcho, compositeRecords, compressionRecords, postLoadAreaMm2, referenceLoadKn, retentionGate,
} from '../content/composite-case.js';

const between = (value, low, high) => Number.isFinite(value) && value >= low && value <= high;
const positive = value => Number.isFinite(value) && value > 0;
const decimals = (value, digits) => Number(value.toFixed(digits));

import { section } from './sections.js';

const fields = {
  A: { id: 'C-04-A', ...section('A'), widthUm: 240 },
  B: { id: 'C-04-B', ...section('B'), widthUm: 240 },
  unscaled: { id: 'C-04-A copy', ...section('A'), widthUm: null },
  unusable: { id: 'C-04-X', voidCells: null, widthUm: null },
};

export function microstructure(field = 'A', sample = 'selected', rows = 10) {
  const active = Object.hasOwn(fields, field) ? fields[field] : fields.A;
  const companion = active === fields.B ? fields.A : fields.B;
  const parts = sample === 'both' ? [active, companion] : [active];
  const counts = parts.map(part => {
    if (!part.voidCells) return { part, counted: 0, marked: null };
    const counted = part === active ? Math.max(0, Math.min(10, Math.floor(rows))) * 10 : 100;
    return { part, counted, marked: part.voidCells.filter(index => index < counted).length };
  });
  const counted = counts.reduce((sum, item) => sum + item.counted, 0);
  const marked = counts.reduce((sum, item) => sum + (item.marked ?? 0), 0);
  const omitted = counts.filter(item => item.marked == null).length;
  return { active, companion, parts, counts, omitted, counted, marked,
    fraction: counted ? marked / counted : null };
}

export const wavelengthNm = 0.15406;

export function braggAngle(spacingNm, wavelength = wavelengthNm, order = 1) {
  if (!positive(spacingNm) || !positive(wavelength) || !Number.isInteger(order) || order < 1) return null;
  const argument = order * wavelength / (2 * spacingNm);
  return argument <= 1 ? 2 * Math.asin(argument) * 180 / Math.PI : null;
}

// Unit-height peak at zero. Width is the full distance between the half-height points.
export function gaussian(distance, width) {
  return Math.exp(-4 * Math.LN2 * (distance / width) ** 2);
}

const spacings = { A: [0.2027, 0.1500], B: [0.2027, 0.1450] };

// Each grain shows one family of planes. The first spacing occurs in both
// phases, so a shared peak can select grains from either phase.
const powder = [
  ['A', 1, 35], ['A', 1, 0], ['B', 2, -42], ['A', 2, 64], ['A', 2, 0],
  ['B', 1, 26], ['B', 1, 0], ['B', 2, 0], ['A', 2, 52],
].map(([candidate, line, tilt], i) => ({
  id: i + 1, candidate, spacing: spacings[candidate][line - 1], tilt,
}));

export function powderGrains(candidates, peak) {
  return powder.filter(grain => candidates.includes(grain.candidate)).map(grain => ({
    ...grain, active: grain.tilt === 0 && grain.spacing === peak?.spacing,
  }));
}

export function phasePattern({ mixture = 'A', width, offset = 0 } = {}) {
  const fwhm = between(width, 0.2, 1) ? width : 0.4;
  const shift = between(offset, -0.4, 0.4) ? offset : 0;
  const candidates = mixture === 'both' ? ['A', 'B'] : [mixture === 'B' ? 'B' : 'A'];
  const lines = candidates.flatMap(candidate => spacings[candidate].map((spacing, index) => {
    const nominal = braggAngle(spacing);
    return { candidate, spacing, index: index + 1, nominal, centre: nominal + shift,
      height: (index === 0 ? 1 : 0.5) / candidates.length };
  }));
  const baseline = 0.035;
  const intensity = x => lines.reduce((sum, line) =>
    sum + line.height * gaussian(x - line.centre, fwhm), baseline);
  const values = Array.from({ length: 351 }, (_, i) => {
    const x = (350+i)/10;
    return [x, intensity(x)];
  });
  const peaks = lines.filter((line,i) => line.index === 2 || !i);
  return { lines, peaks, values, baseline, fwhm, shift, candidates, intensity };
}

export function energyBin(bin) {
  const a = 30 * gaussian(bin-3,1.35);
  const b = 40 * gaussian(bin-3.5,1);
  return {a,b,background:10,total:10+a+b};
}

const filmRecords = {
  raman: {
    x: [1300, 1350, 1450, 1540, 1580, 1620, 1750, 1900],
    specimen: [0.13, 0.32, 0.17, 0.25, 0.70, 0.29, 0.17, 0.14],
    blank: [0.10, 0.13, 0.13, 0.16, 0.20, 0.16, 0.14, 0.12], primary: 4,
  },
  infrared: {
    x: [1300, 1400, 1500, 1580, 1650, 1730, 1800, 1900],
    specimen: [0.11, 0.23, 0.17, 0.14, 0.25, 0.61, 0.20, 0.12],
    blank: [0.10, 0.17, 0.12, 0.12, 0.15, 0.43, 0.14, 0.11], primary: 5,
  },
};

export function filmSpectrum(mode = 'raman', selected) {
  const record = filmRecords[mode] ?? filmRecords.raman;
  const index = Number.isInteger(selected) && between(selected, 0, record.x.length - 1) ? selected : record.primary;
  const rows = record.x.map((x, index) => ({ x, specimen: record.specimen[index],
    blank: record.blank[index], difference: decimals(record.specimen[index] - record.blank[index], 2) }));
  return { rows, selected: rows[index], index };
}

export function specificEnergy(flowMw, seconds, initialMg) {
  if (!positive(initialMg) || !Array.isArray(flowMw) || flowMw.length < 2 ||
    !flowMw.every(value => Number.isFinite(value)) || !positive(seconds)) return null;
  const energyMilliJ = flowMw.slice(1).reduce((total, flow, index) => total + (flow + flowMw[index]) * seconds / 2, 0);
  return energyMilliJ / initialMg;
}

export function massLoss(initialMg, residualMg) {
  return positive(initialMg) && Number.isFinite(residualMg) && residualMg >= 0
    ? 100 * (initialMg - residualMg) / initialMg : null;
}

export function thermalScan(second = false) {
  const correctedMw = second ? [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] : [0, 0, 0, 0, 6, 0, 0, 1, 3, 1, 0];
  const finalMass = [10, 10, 10, 10, 10, 10, 10, 9.8, 8.8, 8.2, 8.2];
  const rows = correctedMw.map((flow, index) => ({
    tempC: 20 + index * 20, timeS: index * 40, flowMw: flow, massMg: second ? 8.2 : finalMass[index],
  }));
  return {
    rows, rate: 30, featureEnergy: specificEnergy(correctedMw.slice(3, 6), 40, rows[0].massMg),
    loss: massLoss(rows[0].massMg, rows.at(-1).massMg),
  };
}

const tensileRecord = [[0, 0], [2, 0.025], [4, 0.050], [4.5, 0.120], [4.8, 0.250], [4.4, 0.320]];

export function engineeringCurve(areaMm2 = 20, gaugeMm = 50) {
  if (!positive(areaMm2) || !positive(gaugeMm)) return null;
  const rows = tensileRecord.map(([forceKn, extensionMm]) => ({
    forceKn, extensionMm, stressMpa: forceKn * 1000 / areaMm2, strain: extensionMm / gaugeMm,
  }));
  return { rows, modulusGpa: rows[1].stressMpa / rows[1].strain / 1000,
    maxStressMpa: Math.max(...rows.map(row => row.stressMpa)) };
}

// Mode I, wide plate. Convert the edge length from millimetres to metres for MPa√m.
export function openingValue(lengthMm, stressMpa) {
  return 1.12 * stressMpa * Math.sqrt(Math.PI * lengthMm / 1000);
}

// Illustrative loading branch. Strain is in percent, stress in MPa.
// At 0.09% the slope changes continuously from 2000 MPa per percentage point.
export function loadingStress(percent) {
  return percent <= 0.09 ? 2000 * percent : 240 - 60 * Math.exp(-(percent - 0.09) / 0.03);
}

export function proofPoint() {
  let low = 0.2, high = 0.33;
  for (let i=0; i<48; i++) {
    const mid=(low+high)/2;
    if (loadingStress(mid) > (mid - 0.2)*2000) low=mid;
    else high=mid;
  }
  return {percent:low, stress:loadingStress(low)};
}

// Constant slope between the two recorded readings, continuous at each join.
export function creepStrain(hours) {
  const steady = 0.002 + (hours-10)*0.00003;
  return steady - 0.000009 * Math.max(10-hours,0)**2 + 0.000017 * Math.max(hours-30,0)**2;
}

export function cycleExtremes(amplitude, ratio = 0.1) {
  const high = 2 * amplitude / (1 - ratio);
  const low = high * ratio;
  return { high, low, mean: (high + low) / 2 };
}

const fatigueCases = {
  120: [[800000, 'failure'], [1000000, 'runout'], [1000000, 'runout']],
  180: [[200000, 'failure'], [300000, 'failure'], [400000, 'failure']],
};

export function fatigueSummary(amplitudeMpa = 120, records) {
  const group = Object.hasOwn(fatigueCases, amplitudeMpa) ? amplitudeMpa : 120;
  const input = records ?? fatigueCases[group];
  const rows = input.map(([cycles, status], index) => ({ id: 'B-F' + group + '-' + (index + 1), cycles, status }))
    .filter(({ cycles, status }) => Number.isSafeInteger(cycles) && cycles > 0 && ['failure', 'runout'].includes(status));
  const failures = rows.filter(row => row.status === 'failure').map(row => row.cycles).sort((a, b) => a - b);
  const complete = rows.length > 0 && rows.length === failures.length;
  const hi = Math.floor(failures.length / 2);
  return {
    rows, omitted: input.length - rows.length, failures: failures.length,
    median: complete ? (failures[hi] + failures[Math.ceil(failures.length / 2) - 1]) / 2 : null,
  };
}

// The centres lie on the original ray. Resolve their separation perpendicular to the new ray.
export function projection(angle) {
  const radians = angle * Math.PI / 180;
  return { spacing: 10 * Math.sin(radians), along: 10 * Math.cos(radians) };
}

export const echoDelays = { available: 10, missing: null, wall: 50 / 3, late: 20 };

export function echoDepth(delayUs, { speed, thickness } = compositeEcho) {
  if (delayUs == null) return { status: 'missing', depth: null };
  if (!positive(delayUs) || !positive(speed) || !positive(thickness)) return { status: 'invalid', depth: null };
  const predicted = speed * delayUs / 2;
  if (Math.abs(predicted - thickness) < 1e-9) return { status: 'wall', depth: null };
  return predicted > thickness ? { status: 'outside', depth: null } : { status: 'localised', depth: predicted };
}

export function retention(loadKn, referenceKn) {
  return Number.isFinite(loadKn) && loadKn >= 0 && positive(referenceKn) ? 100 * loadKn / referenceKn : null;
}

export const dossierCases = {
  composite: {
    title: 'C-17 composite mounting plate',
    records: [compositeRecords.intake, compositeRecords.map, compositeRecords.opposite, compositeRecords.decision],
    alternatives: 'The response could reflect manufacturing separation, handling damage or an inspection artefact. An ordinary insert echo would be expected to repeat on a matched sound insert. A change in coupling could change echo strength and mapped extent.',
    followup: 'Seek a pre-handling scan with insert coverage to date the earlier response. Compare retained parts or use another view that can distinguish separation from other reflectors.',
  },
  electronics: {
    title: 'E-17 electronics connector',
    records: [
      ['E-17-I1', '08:30', 'Intake', 'Wet service and intermittent continuity are reported. Arrival photographs show handling marks.'],
      ['E-17-U1', '09:15', 'Pre-cut inspection', 'Continuity drops intermittently during a documented bench comparison. The matched unreturned connector stays continuous.'],
      ['E-17-S1', '11:35', 'Independent views', 'A registered section shows a gap and an elemental signal in nearby residue. The resin blank does not show the same signal.'],
      ['E-17-L1', '12:00', 'Decision record', 'Hold the return and companion units for triage. Establish when the gap and residue appeared.'],
    ],
    alternatives: 'Handling damage, heat-related changes and deposited contamination remain plausible. A cut gap can also be a preparation artefact.',
    followup: 'Compare an independently prepared joint and a preserved residue control with the electrical and exposure records.',
  },
  aerospace: {
    title: 'A-12 aircraft instrument bracket',
    records: [
      ['A-12-I1', '08:30', 'Intake', 'A surface pit is noted near the break. The log documents repeated loads but has a gap before the return.'],
      ['A-12-U1', '09:15', 'Pre-cleaning inspection', 'Candidate origin is near the pit. The matching face is partly obscured by rubbing.'],
      ['A-12-S1', '11:35', 'Independent views', 'Bands and a final dimpled region appear on the preserved face. A matched spare has shallow pits without cracks.'],
      ['A-12-L1', '12:00', 'Decision record', 'Hold the bracket and schedule inspection of comparable components. Record the cyclic growth and pit timing hypotheses separately.'],
    ],
    alternatives: 'Repeated loading, corrosion-assisted initiation and post-break surface damage leave different evidence in protected and rubbed regions.',
    followup: 'Register the candidate origin on both faces and compare verified load and wet-exposure histories before assigning a root cause.',
  },
};

export function dossier(caseId = 'composite', stage = 1, hasPreloadMap = true, loadKn = 216) {
  const entry = Object.hasOwn(dossierCases, caseId) ? dossierCases[caseId] : dossierCases.composite;
  const count = Number.isInteger(stage) && between(stage, 1, 4) ? stage : 1;
  const composite = entry === dossierCases.composite;
  const records = entry.records.slice(0, count);
  if (composite && count >= 2 && !hasPreloadMap) {
    const [id, time, kind] = compositeRecords.map;
    records[1] = [id, time, kind, 'Record withheld. The map delay, coverage and baseline area are unavailable.', 'Unavailable'];
  }
  const hasCompression = composite && count >= 3;
  const finalCompositeStage = composite && count === 4;
  const measured = hasCompression ? retention(loadKn, referenceLoadKn) : null;
  if (composite && count >= 2) records.splice(1, 0, compositeRecords.setup);
  if (hasCompression) {
    const compression = compressionRecords(measured == null ? null : loadKn);
    if (finalCompositeStage) records.splice(-1, 0, ...compression, compositeRecords.postMap, compositeRecords.section);
    else records.push(...compression);
  }

  const timing = !composite || count < 2 ? null : count === 2
    ? hasPreloadMap ? 'U1 records a response before loading.' : 'Awaiting the opposite-face inspection.'
    : hasPreloadMap ? 'U1 and O1 record responses before the 10:20 load.' : 'O1 still records a response before the 10:20 load.';
  const active = composite && count === 3 ? compositeRecords.opposite : records.at(-1);
  const mapDepth = composite && count >= 2 && hasPreloadMap ? echoDepth(echoDelays.available).depth : null;
  return { active, mapDepth, title: entry.title, alternatives: entry.alternatives, followup: entry.followup, records, retention: measured,
    areaChange: finalCompositeStage && hasPreloadMap ? postLoadAreaMm2 - baselineAreaMm2 : null,
    timing: finalCompositeStage ? timing + ' The later cut establishes local separation at 11:35. Its start time and cause remain open.' : timing,
    disposition: !finalCompositeStage || measured == null ? 'Release decision pending.'
      : measured < retentionGate ? 'Hold. Retention is below the teaching gate. Keep the C-17 pieces as evidence and hold other plates from lot L-08.'
        : 'Retention gate met. Keep the cut pieces as evidence. Hold other plates from lot L-08. Production evidence and release approval remain pending.',
  };
}

// Independent standard uncertainties on the same thickness scale, in micrometres.
export function filmBand(calibration) {
  const reading = 0.12;
  const centre = 4.18;
  const combined = Math.hypot(reading, calibration);
  return { reading, calibration, combined, centre, low: centre - combined, high: centre + combined };
}
