import { lazy } from 'react';
import { curriculum } from './content/curriculum.js';
import { radarGlossary } from './content/glossary.js';
import { radarEquationNotation } from './content/equation-notation.js';
import { radarCapstone } from './content/assessments.js';
import { labs } from './labs/registry.js';

export default {
  id: 'radar',
  title: 'Radar Engineering',
  defaultLessonId: 'what-is-radar',
  summary: 'Learn radar engineering from the first echo to signal processing, system validation, and specialist applications.',
  overview: {
    discipline: 'electromagnetics-photonics',
    difficulty: 'Foundations',
    minutes: 1178,
    audience: 'STEM professionals learning how civil radar measures and represents the physical world.',
    objectives: [
      'Explain how echoes support estimates of range, direction and motion.',
      'Read radar plots and distinguish measurement limits from display behavior.',
      'Use synthetic observations to evaluate a measurement claim.',
    ],
    prerequisites: [
      { label: 'Start with high-school arithmetic, units and simple graphs. The first unit explains radio waves and echoes.' },
      { label: 'The signals unit introduces decibels and phase before the signal-processing calculations. The detection and tracking units build from reports and measurements to probability and uncertainty.' },
    ],
  },
  reference: {
    sheet: [
      { title: 'Reading a plan view', text: 'Check whether distance is measured along the line of sight or along the ground. Read the legend before interpreting color.', lessonId: 'from-echo-to-display' },
      { title: 'Interpreting a blank area', text: 'Check coverage, display settings and nearby obstructions. A display summarizes evidence from the measurement process.', lessonId: 'what-is-radar' },
    ],
    equations: [
      { title: 'Range from a round trip', text: '\\[R = \\frac{c\\tau}{2}\\] Here \\(R\\) is range, \\(c\\) is wave speed and \\(\\tau\\) is round-trip delay. Use consistent units and colocated transmit and receive positions.', lessonId: 'how-an-echo-measures-distance' },
      { title: 'Range error from a timing offset', text: '\\[\\Delta R = \\frac{c\\,\\Delta\\tau}{2}\\] With the same colocated geometry, a timing offset \\(\\Delta\\tau\\) of 0.1 microsecond yields a range offset \\(\\Delta R\\) of about 15 metres in air.', lessonId: 'how-an-echo-measures-distance' },
      { title: 'Power ratio in decibels', text: '\\[L_\\mathrm{dB} = 10\\log_{10}(P_2/P_1)\\] The two powers \\(P_1\\) and \\(P_2\\) must be positive and measured in the same units. A power ratio of 2 is approximately 3.01 dB.', lessonId: 'decibels-model-ledgers' },
    ],
  },
  capstone: radarCapstone,
  legacyLabLessons: {
    range: 'radar-history-and-bands',
    propagation: 'waves-polarization-farfield',
    weather: 'clutter-statistics-attribution',
    detection: 'frequency-diversity',
    pipeline: 'interfaces-lifecycle-safety',
  },
  curriculum,
  glossary: radarGlossary,
  equationNotation: radarEquationNotation,
  labs,
  Illustration: lazy(() => import('./StaticIllustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
