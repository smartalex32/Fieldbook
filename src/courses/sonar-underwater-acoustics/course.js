import { lazy } from 'react';
import { applicationsReview, boundariesReview, capstone, correctionsReview, mappingReview,
  platformsReview, signalsReview, sonarReview, speedReview, wavesReview } from './content/assessments.js';
import { instruments, signals } from './content/instruments.js';
import { mapping, platforms } from './content/mapping.js';
import { equationNotation, glossary, reference } from './content/reference.js';
import { boundaries, speed, waves } from './content/sound.js';
import { applications, corrections } from './content/survey.js';

const unit = (id, title, lessons, assessment) => ({ id, title, lessons, assessment });

export default {
  id: 'sonar-underwater-acoustics',
  title: 'Sonar & Underwater Acoustics',
  summary: 'Learn how sound travels under water and how echoes, recordings and currents inform a coastal survey.',
  overview: {
    discipline: 'signal-processing-sensing',
    difficulty: 'Applied',
    minutes: 654,
    audience: 'STEM professionals who work with hydrographic, ocean robotics or environmental acoustic data.',
    prerequisites: [
      { label: 'Required preparation · Read graphs and use algebra and right triangles', note: 'Read line graphs and tables, rearrange equations, use scientific notation and calculate base-10 logarithms and right-triangle ratios.' },
      { label: 'Optional refresher · Waves and phase', courseId: 'physics-for-engineers', lessonId: 'waves-and-phase', note: 'Review frequency, amplitude and phase before the first practice lesson.' },
      { label: 'Optional refresher · Exponents and logarithms', courseId: 'applied-engineering-mathematics', lessonId: 'exponentials-and-logarithms', note: 'Review base-10 logs before the decibel lesson.' },
      { label: 'Optional refresher · A spectrum from a short record', courseId: 'digital-signal-processing', lessonId: 'a-spectrum-from-a-short-record', note: 'Review frequency bins before the spectrogram lesson.' },
      { label: 'Optional refresher · Variation and uncertainty', courseId: 'probability-statistics-data-analysis', lessonId: 'variation-and-uncertainty', note: 'Review dispersion and units before the survey uncertainty budget.' },
    ],
    objectives: [
      'Relate pressure, particle motion, wavelength and acoustic levels using the appropriate references.',
      'Use a sound-speed profile and an attenuation model to explain changes in path, travel time and received level.',
      'Interpret a calibrated echo or recording, choose an analysis window and distinguish timing, resolution and Doppler.',
      'Reconstruct depth and current from acoustic observations with named units, angles and reference frames.',
      'Build a coastal survey report that documents uncertainty, coverage and competing interpretations.',
    ],
  },
  curriculum: [
    {
      id: 'sound-in-water', title: 'Sound in water',
      description: 'Follow a pressure wave through layers, across boundaries and over distance.',
      units: [
        unit('sound-waves-in-water', 'Sound waves in water', waves, wavesReview),
        unit('sound-speed-and-refraction', 'Sound speed and refraction', speed, speedReview),
        unit('boundaries-and-losses', 'Boundaries and losses', boundaries, boundariesReview),
      ],
    },
    {
      id: 'instruments-and-signals', title: 'Instruments and signals',
      description: 'Follow sound through the instrument chain and interpret evidence in a recording.',
      units: [
        unit('transducers-and-sonar-equations', 'Transducers and sonar equations', instruments, sonarReview),
        unit('echoes-and-spectra', 'Echoes and spectra', signals, signalsReview),
      ],
    },
    {
      id: 'hydrography-and-applications', title: 'Hydrography and ocean applications',
      description: 'Reconstruct depth, measure currents and assess observations in a synthetic coastal survey.',
      units: [
        unit('seafloor-mapping-systems', 'Seafloor mapping systems', mapping, mappingReview),
        unit('currents-positioning-and-platforms', 'Currents, positioning and platforms', platforms, platformsReview),
        unit('corrections-and-uncertainty', 'Corrections and uncertainty', corrections, correctionsReview),
        unit('ocean-applications', 'Ocean applications', applications, applicationsReview),
      ],
    },
  ],
  glossary,
  equationNotation,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'ts-profile': { title: 'Build a sound-speed cast', Component: lazy(() => import('./labs/SpeedLabs.jsx').then(module => ({ default: module.CastLab }))) },
    'ray-paths': { title: 'Trace rays through a profile', Component: lazy(() => import('./labs/SpeedLabs.jsx').then(module => ({ default: module.RayLab }))) },
    'boundary-reflection': { title: 'Reflect sound at an interface', Component: lazy(() => import('./labs/PropagationLabs.jsx').then(module => ({ default: module.ReflectionLab }))) },
    'propagation-loss': { title: 'Follow a sound as it grows weaker', Component: lazy(() => import('./labs/PropagationLabs.jsx').then(module => ({ default: module.PropagationLab }))) },
    'echo-reconstruction': { title: 'Choose an echo and reconstruct depth', Component: lazy(() => import('./labs/EchoLabs.jsx').then(module => ({ default: module.EchoLab }))) },
    'spectrogram': { title: 'Inspect a spectrogram', Component: lazy(() => import('./labs/SpectrogramLab.jsx')) },
    'current-profile': { title: 'Resolve a current profile', Component: lazy(() => import('./labs/SurveyLabs.jsx').then(module => ({ default: module.CurrentLab }))) },
    'swath-refraction': { title: 'Reconstruct a swath', Component: lazy(() => import('./labs/EchoLabs.jsx').then(module => ({ default: module.SwathLab }))) },
    'hydrophone-phase': { title: 'Compare two hydrophones', Component: lazy(() => import('./labs/ArrayLabs.jsx').then(module => ({ default: module.PhaseLab }))) },
    'beam-pattern': { title: 'Shape and steer a beam', Component: lazy(() => import('./labs/ArrayLabs.jsx').then(module => ({ default: module.BeamLab }))) },
    'side-scan-shadow': { title: 'Cast an acoustic shadow', Component: lazy(() => import('./labs/SideScanLab.jsx').then(module => ({ default: module.ShadowLab }))) },
    'datum-reduction': { title: 'Reduce a sounding to chart datum', Component: lazy(() => import('./labs/SurveyLabs.jsx').then(module => ({ default: module.DatumLab }))) },
    'tvu-budget': { title: 'Compare vertical uncertainty with an allowance', Component: lazy(() => import('./labs/SurveyLabs.jsx').then(module => ({ default: module.UncertaintyLab }))) },
  },
};
