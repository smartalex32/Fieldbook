import { forecasts, observations, shadeGroups } from '../study/cedar-basin.js';

const mean = values => values.length ? values.reduce((total, value) => total + value, 0) / values.length : null;

export const comparisonBars = [
  { label: 'Valley', value: 20 },
  { label: 'Ridge', value: 22 },
];

// Values are °C. The ratio concerns displayed length and depends on the origin.
export function barLengths(baselineC) {
  const lengths = comparisonBars.map(({ value }) => Math.max(0, value - baselineC));
  return { lengths, ratio: lengths[0] > 0 ? lengths[1] / lengths[0] : null };
}

export const distributionValues = [18, 19, 19, 20, 20, 21, 22, 22, 24, 25, 26];
export const flaggedValue = 35;
export const distributionDomain = [17, 35];

// Edges increase strictly. Bins use [left, right) except the last, which includes the right edge.
export function distribution(values, edges) {
  const valid = values.filter(Number.isFinite).sort((a, b) => a - b);
  const bins = edges.slice(1).map((right, index) => {
    const left = edges[index];
    const isLast = index === edges.length - 2;
    const count = valid.filter(value => value >= left && (value < right || (isLast && value === right))).length;
    return { left, right, count, density: valid.length ? count / (valid.length * (right - left)) : 0 };
  });
  const middle = Math.floor(valid.length / 2);
  const median = valid.length % 2 ? valid[middle] : mean(valid.slice(Math.max(0, middle - 1), middle + 1));
  return { bins, count: valid.length, mean: mean(valid), median };
}

function meanAt(terrain, exposure) {
  return shadeGroups.find(group => group.terrain === terrain && group.exposure === exposure).meanC;
}

function ridgeShare(exposure) {
  const groups = shadeGroups.filter(group => group.exposure === exposure);
  return groups.find(group => group.terrain === 'Ridge').count / groups.reduce((total, group) => total + group.count, 0);
}

export const observedOpenRidgeShare = ridgeShare('Open');
export const observedShadeRidgeShare = ridgeShare('Shade');

// Ridge shares describe composition within each exposure group.
export function shadeContrast(openRidgeShare) {
  const valleyOpen = meanAt('Valley', 'Open');
  const valleyShade = meanAt('Valley', 'Shade');
  const ridgeOpen = meanAt('Ridge', 'Open');
  const ridgeShade = meanAt('Ridge', 'Shade');
  const combine = (valley, ridge, ridgeShare) => (1 - ridgeShare) * valley + ridgeShare * ridge;
  const contrast = (open, shade) => ({ open, shade, delta: shade - open });
  return {
    pooled: contrast(combine(valleyOpen, ridgeOpen, openRidgeShare), combine(valleyShade, ridgeShade, observedShadeRidgeShare)),
    valley: contrast(valleyOpen, valleyShade),
    ridge: contrast(ridgeOpen, ridgeShade),
  };
}

// One fitted offset with four independent Gaussian calibration errors of known standard deviation (K).
export function intervalHalfWidth(noiseK, target, calibrationCount = 4) {
  return 1.96 * noiseK * Math.sqrt(1 / calibrationCount + (target === 'prediction' ? 1 : 0));
}

export function compareForecasts(model, regime, halfWidthK) {
  const rows = forecasts.filter(row => regime === 'All' || row.regime === regime).map(row => {
    const estimateC = model === 'candidate' ? row.candidateC : row.baselineC;
    return { ...row, estimateC, residualK: row.observedC - estimateC };
  });
  const residuals = rows.map(({ residualK }) => residualK);
  return {
    rows,
    biasK: mean(residuals),
    maeK: mean(residuals.map(Math.abs)),
    inside: residuals.filter(value => Math.abs(value) <= halfWidthK).length,
  };
}

// A value describes a signed residual in K. Missing cells have no numeric palette position.
export function colourPosition(value, limitK, palette) {
  if (!Number.isFinite(value)) return null;
  const lower = palette === 'sequential' ? 0 : -limitK;
  const input = palette === 'sequential' ? Math.abs(value) : value;
  const position = (input - lower) / (limitK - lower);
  return { position: Math.min(1, Math.max(0, position)), clipped: position < 0 || position > 1 };
}

// Filter the valid paired records first. A null range means no active brush.
export function linkedObservations({ terrain, exposure, interval }, rows = observations) {
  const eligible = rows.filter(row => row.quality === 'valid'
    && Number.isFinite(row.temperatureC) && Number.isFinite(row.windMs)
    && (terrain === 'All' || row.terrain === terrain)
    && (exposure === 'All' || row.exposure === exposure));
  const selected = interval === null ? [] : eligible.filter(row => row.hour >= interval[0] && row.hour <= interval[1]);
  return { eligible, selected };
}

export function sampleCosine(toneHz, rateHz, durationS = 2) {
  return Array.from({ length: durationS * rateHz }, (_, index) => {
    const seconds = index / rateHz;
    return { seconds, valueK: Math.cos(2 * Math.PI * toneHz * seconds) };
  });
}

// Rectangular window and a one-sided amplitude spectrum. Direct DFT suits this small fixture.
export function amplitudeSpectrum(samples, rateHz) {
  const count = samples.length;
  if (count === 0) return [];
  return Array.from({ length: Math.floor(count / 2) + 1 }, (_, bin) => {
    let real = 0;
    let imaginary = 0;
    samples.forEach(({ valueK }, index) => {
      const phase = 2 * Math.PI * bin * index / count;
      real += valueK * Math.cos(phase);
      imaginary -= valueK * Math.sin(phase);
    });
    const mirrored = bin !== 0 && 2 * bin !== count;
    return { hz: bin * rateHz / count, magnitudeK: Math.hypot(real, imaginary) * (mirrored ? 2 : 1) / count };
  });
}
