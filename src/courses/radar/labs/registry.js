import { createElement, lazy } from 'react';
import { applicationLabs } from './applications/registry.js';
import { lessonModels } from './lesson-models.js';

const ModelLab = lazy(() => import('./SpecialistLab.jsx'));

function lazyView(loadModule, select) {
  return lazy(async () => ({ default: select(await loadModule()) }));
}

function labGroup(loadModule, exportName, titles) {
  return Object.fromEntries(Object.entries(titles).map(([id, title]) => [
    id, { title, Component: lazyView(loadModule, module => module[exportName][id]) },
  ]));
}

export const labs = {
  ...labGroup(() => import('./core.jsx'), 'coreLabs', {
    pulse: 'Pulse and echo',
    range: 'Range and received power',
    doppler: 'Doppler sampling',
    array: 'Antenna pattern in 3D',
    chirp: 'Chirps and compression',
    propagation: 'Propagation geometry',
  }),
  ...labGroup(() => import('./extra.jsx'), 'extraLabs', {
    detection: 'Thresholds and detection',
    tracking: 'Tracking a drifting buoy',
    weather: 'Weather radar sweep',
    imaging: 'Synthetic aperture',
    overview: 'The measurement chain',
    iq: 'I/Q and the rotating phasor',
    scopes: 'Compare radar displays',
  }),
  ...labGroup(() => import('./special.jsx'), 'specialLabs', {
    fmcw: 'FMCW beat frequency',
    cfar: 'CFAR in uneven clutter',
    matching: 'Transmission-line reflections',
  }),
  ...labGroup(() => import('./engineering.jsx'), 'engineeringLabs', {
    pipeline: 'Latency and deadline budget',
    evidence: 'Rare events and validation',
  }),
  'range-doppler': {
    title: 'Range–Doppler map',
    Component: lazyView(() => import('./range-doppler.jsx'), module => module.RangeDoppler),
  },
  geometry: {
    title: 'Slant range in 3D',
    Component: lazyView(() => import('./geometry.jsx'), module => module.Geometry),
  },
  ambiguity: {
    title: 'Delay–Doppler ambiguity',
    Component: lazyView(() => import('./ambiguity.jsx'), module => module.Ambiguity),
  },
  gpr: {
    title: 'Ground-penetrating radargram',
    Component: lazyView(() => import('./gpr.jsx'), module => module.GroundRadar),
  },
  'micro-doppler': {
    title: 'Micro-Doppler spectrogram',
    Component: lazyView(() => import('./micro-doppler.jsx'), module => module.MicroDoppler),
  },
  'specialist-model': {
    title: 'Explore the measurement model',
    Component: ModelLab,
  },
  ...Object.fromEntries(Object.entries(lessonModels).map(([id, definition]) => [id, {
    title: definition.title,
    Component: () => createElement(ModelLab, { definition }),
  }])),
  ...applicationLabs,
};
