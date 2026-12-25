import { createElement, lazy } from 'react';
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

function foundationLabs(loadModule, entries) {
  return Object.fromEntries(Object.entries(entries).map(([id, [name, title]]) => [
    id, { title, Component: lazyView(loadModule, module => module[name]) },
  ]));
}

export const labs = {
  ...labGroup(() => import('./extra.jsx'), 'extraLabs', {
    weather: 'Weather radar sweep',
    imaging: 'Synthetic aperture',
  }),
  ...labGroup(() => import('./engineering.jsx'), 'engineeringLabs', {
    pipeline: 'Latency and deadline budget',
    evidence: 'Rare events and validation',
  }),
  gpr: {
    title: 'Ground-penetrating radargram',
    Component: lazyView(() => import('./gpr.jsx'), module => module.GroundRadar),
  },
  'specialist-model': {
    title: 'Explore the measurement model',
    Component: ModelLab,
  },
  ...Object.fromEntries(Object.entries(lessonModels).map(([id, definition]) => [id, {
    title: definition.title,
    Component: () => createElement(ModelLab, { definition }),
  }])),
  // Units 1 to 8.
  ...foundationLabs(() => import('./foundations/BasicsLabs.jsx'), {
    overview: ['EchoChainLab', 'The measurement chain'],
    pulse: ['PulseLab', 'Pulse and echo'],
    scopes: ['ScopesLab', 'Compare radar displays'],
    geometry: ['GeometryLab', 'Slant range in 3D'],
  }),
  ...foundationLabs(() => import('./foundations/WavesLabs.jsx'), {
    'radar-history-and-bands': ['BandsLab', 'Wavelength, dish and beam'],
    'waves-polarization-farfield': ['PolarizationLab', 'Turn the receiving antenna'],
    'multipath-terrain-weather': ['TwoPathLab', 'Two paths that help or oppose'],
    propagation: ['PropagationLab', 'A beam over the curved Earth'],
  }),
  ...foundationLabs(() => import('./foundations/SignalsLabs.jsx'), {
    'decibels-model-ledgers': ['NoiseSumLab', 'Add two noise powers'],
    range: ['RangeLab', 'Range and received power'],
    iq: ['IqLab', 'I/Q and the turning point'],
    doppler: ['DopplerLab', 'Speed from pulse to pulse'],
  }),
  ...foundationLabs(() => import('./foundations/AntennaLabs.jsx'), {
    array: ['ArrayLab', 'Waves added across an antenna'],
    'civilian-antenna-families': ['CoverageLab', 'Compare beam shapes'],
    'reflector-surface': ['SurfaceLab', 'A dish with a rough surface'],
  }),
  ...foundationLabs(() => import('./foundations/HardwareLabs.jsx'), {
    'transmitters-tr-isolation': ['TransmitterLab', 'Pulse power, heat and the blind start'],
    'rf-transmitter-families': ['CoherenceLab', 'Adding echoes in step'],
    matching: ['MatchingLab', 'A wave meets the end of a line'],
    'rf-subassemblies': ['CouplerLab', 'Measure the wave that comes back'],
    'receiver-noise-calibration': ['ReceiverNoiseLab', 'Noise and overload in a receiver'],
    'receiver-architectures': ['MixerLab', 'Two signals, one output frequency'],
    'radar-bench-measurement': ['ReferencePlaneLab', 'Move the zero point of a measurement'],
    'waveguide-modes': ['WaveguideLab', 'Which waves fit in a guide'],
    'bench-delay': ['BenchLab', 'Find and remove a fixed delay'],
  }),
  ...foundationLabs(() => import('./foundations/WaveformLabs.jsx'), {
    'radar-principle-families': ['PrincipleLab', 'Which wave can measure distance?'],
    chirp: ['CompressionLab', 'Turn a long pulse into a sharp peak'],
    ambiguity: ['AmbiguityLab', 'When speed looks like delay'],
    'range-doppler': ['RangeDopplerLab', 'Sort echoes by range and speed'],
    'pulsed-coverage-and-revisit': ['CoverageTimingLab', 'Share time between range, speed and directions'],
    'radar-plot-processing': ['PlotExtractionLab', 'From cells to plots'],
    fmcw: ['FmcwLab', 'Measure with a frequency sweep'],
  }),
  ...foundationLabs(() => import('./foundations/DetectionLabs.jsx'), {
    'micro-doppler': ['MicroDopplerLab', 'Doppler shifts of a turning disc'],
    'clutter-statistics-attribution': ['ClutterLab', 'False alarms from the sea'],
    'frequency-diversity': ['FrequencyLooksLab', 'Look again at another frequency'],
    detection: ['DetectionLab', 'Choose a threshold'],
    cfar: ['CfarLab', 'A threshold that follows the background'],
  }),
  ...foundationLabs(() => import('./foundations/TrackingLabs.jsx'), {
    tracking: ['TrackingLab', 'Follow a drifting buoy'],
    'gating-association-lifecycle': ['GatingLab', 'Which reading belongs to which boat?'],
    'estimation-accuracy-and-models': ['EstimationLab', 'How sharp, and how exact?'],
  }),
};
