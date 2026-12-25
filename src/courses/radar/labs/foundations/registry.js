import { lazy } from 'react';

const group = (load, entries) => Object.fromEntries(Object.entries(entries).map(([id, [name, title]]) => [
  id, { title, Component: lazy(async () => ({ default: (await load())[name] })) },
]));

/** Labs of units 1 to 8. */
export const foundationLabs = {
  ...group(() => import('./BasicsLabs.jsx'), {
    overview: ['EchoChainLab', 'The measurement chain'],
    pulse: ['PulseLab', 'Pulse and echo'],
    scopes: ['ScopesLab', 'Compare radar displays'],
    geometry: ['GeometryLab', 'Slant range in 3D'],
  }),
  ...group(() => import('./WavesLabs.jsx'), {
    'radar-history-and-bands': ['BandsLab', 'Wavelength, dish and beam'],
    'waves-polarization-farfield': ['PolarizationLab', 'Turn the receiving antenna'],
    'multipath-terrain-weather': ['TwoPathLab', 'Two paths that help or oppose'],
    propagation: ['PropagationLab', 'A beam over the curved Earth'],
  }),
  ...group(() => import('./SignalsLabs.jsx'), {
    'decibels-model-ledgers': ['NoiseSumLab', 'Add two noise powers'],
    range: ['RangeLab', 'Range and received power'],
    iq: ['IqLab', 'I/Q and the turning point'],
    doppler: ['DopplerLab', 'Speed from pulse to pulse'],
  }),
  ...group(() => import('./AntennaLabs.jsx'), {
    array: ['ArrayLab', 'Waves added across an antenna'],
    'civilian-antenna-families': ['CoverageLab', 'Compare beam shapes'],
    'reflector-surface': ['SurfaceLab', 'A dish with a rough surface'],
  }),
  ...group(() => import('./HardwareLabs.jsx'), {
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
  ...group(() => import('./WaveformLabs.jsx'), {
    'radar-principle-families': ['PrincipleLab', 'Which wave can measure distance?'],
    chirp: ['CompressionLab', 'Turn a long pulse into a sharp peak'],
    ambiguity: ['AmbiguityLab', 'When speed looks like delay'],
    'range-doppler': ['RangeDopplerLab', 'Sort echoes by range and speed'],
    'pulsed-coverage-and-revisit': ['CoverageTimingLab', 'Share time between range, speed and directions'],
    'radar-plot-processing': ['PlotExtractionLab', 'From cells to plots'],
    fmcw: ['FmcwLab', 'Measure with a frequency sweep'],
  }),
  ...group(() => import('./DetectionLabs.jsx'), {
    'micro-doppler': ['MicroDopplerLab', 'Doppler shifts of a turning disc'],
    'clutter-statistics-attribution': ['ClutterLab', 'False alarms from the sea'],
    'frequency-diversity': ['FrequencyLooksLab', 'Look again at another frequency'],
    detection: ['DetectionLab', 'Choose a threshold'],
    cfar: ['CfarLab', 'A threshold that follows the background'],
  }),
  ...group(() => import('./TrackingLabs.jsx'), {
    tracking: ['TrackingLab', 'Follow a drifting buoy'],
    'gating-association-lifecycle': ['GatingLab', 'Which reading belongs to which boat?'],
    'estimation-accuracy-and-models': ['EstimationLab', 'How sharp, and how exact?'],
  }),
};
