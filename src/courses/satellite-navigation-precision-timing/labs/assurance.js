import { coverageMinutes } from './observations.js';

// Integer minutes. An outage ending at the start of the job does not overlap it.
export function outage(start) {
  const available = [
    [0, start],
    [start + 1, 10],
  ].filter(([a, b]) => a < b);
  return { available, fraction: coverageMinutes(available) / 10, interrupted: start < 7 && start + 1 > 2 };
}

// Constant bias in m/s², zero initial errors. Drift is signed metres.
export function inertialGap(seconds, bias) {
  const velocity = seconds * bias;
  return { velocity, drift: 0.5 * velocity * seconds };
}

export const sampleErrors = [30, 120, -70, null];

// A single timely warning, numbered from 1. Zero means no warning.
export function audit(alert) {
  const reports = sampleErrors.map((error, i) => {
    if (error === null) return { error, status: 'Missing' };
    const outside = Math.abs(error) > 100;
    const warned = alert === i + 1;
    const status = outside ? (warned ? 'Detected' : 'Miss') : warned ? 'False alert' : 'Usable';
    return { error, warned, status };
  });
  const values = sampleErrors.filter((v) => v !== null);
  const count = (status) => reports.filter((row) => row.status === status).length;
  return {
    reports,
    misses: count('Miss'),
    falseAlerts: count('False alert'),
    usable: count('Usable'),
    labelled: values.length,
    mean: values.reduce((sum, v) => sum + v, 0) / values.length,
    rms: Math.sqrt(values.reduce((sum, v) => sum + v * v, 0) / values.length),
  };
}
