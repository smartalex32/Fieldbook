import { lazy } from 'react';

function loadGroup(importModule, exportName, ids) {
  return ids.map(id => [
    id,
    lazy(async () => ({ default: (await importModule())[exportName][id] })),
  ]);
}

const standalone = [
  ['range-doppler', lazy(async () => ({ default: (await import('./range-doppler.jsx')).RangeDoppler }))],
  ['geometry', lazy(async () => ({ default: (await import('./geometry.jsx')).Geometry }))],
  ['ambiguity', lazy(async () => ({ default: (await import('./ambiguity.jsx')).Ambiguity }))],
  ['gpr', lazy(async () => ({ default: (await import('./gpr.jsx')).GroundRadar }))],
  ['micro-doppler', lazy(async () => ({ default: (await import('./micro-doppler.jsx')).MicroDoppler }))],
];

export const labs = Object.fromEntries([
  ...loadGroup(() => import('./core.jsx'), 'coreLabs', ['pulse', 'range', 'doppler', 'array', 'chirp', 'propagation']),
  ...loadGroup(() => import('./extra.jsx'), 'extraLabs', ['detection', 'tracking', 'weather', 'imaging', 'overview', 'iq', 'scopes']),
  ...loadGroup(() => import('./special.jsx'), 'specialLabs', ['fmcw', 'cfar', 'matching']),
  ...loadGroup(() => import('./engineering.jsx'), 'engineeringLabs', ['pipeline', 'evidence']),
  ...standalone,
]);

export const labTitles = {
  pulse: 'Pulse and echo', range: 'Range and received power', doppler: 'Doppler sampling',
  array: 'Antenna pattern in 3D', chirp: 'Chirps and compression', propagation: 'Propagation geometry',
  detection: 'Thresholds and detection', tracking: 'Tracking a drifting buoy', imaging: 'Synthetic aperture',
  weather: 'Weather radar sweep', overview: 'The measurement chain',
  iq: 'I/Q and the rotating phasor', scopes: 'Compare radar displays',
  fmcw: 'FMCW beat frequency', cfar: 'CFAR in uneven clutter', matching: 'Transmission-line reflections', 'range-doppler': 'Range–Doppler map',
  pipeline: 'Latency and deadline budget', evidence: 'Rare events and validation', geometry: 'Slant range in 3D', ambiguity: 'Delay–Doppler ambiguity', gpr: 'Ground-penetrating radargram', 'micro-doppler': 'Micro-Doppler spectrogram',
};
