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
