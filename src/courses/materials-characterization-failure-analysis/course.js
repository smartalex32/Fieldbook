import { illustrate } from './content/drawings.js';
import { lazy } from 'react';
import { assessments, capstone } from './content/assessments.js';
import { evidence, images } from './content/evidence-and-images.js';
import { heating, patterns } from './content/patterns-and-heating.js';
import { mechanical } from './content/mechanical.js';
import { inspection } from './content/inspection.js';
import { investigation } from './content/investigation.js';
import { glossary, notation, reference } from './content/reference.js';

function unit(id, title, lessons) {
  return { id, title, lessons: lessons.map(illustrate), assessment: assessments[id] };
}

const curriculum = [
  {
    id: 'material-evidence', title: 'Foundations · Material evidence',
    description: 'Start with the decision, then plan specimens, controls and sampling.',
    units: [unit('evidence', 'Design the evidence', evidence)],
  },
  {
    id: 'complementary-measurements', title: 'Applied · Complementary measurements',
    description: 'Read images, material patterns, heating and mechanical test results with their limits.',
    units: [
      unit('images', 'Compare images', images),
      unit('patterns', 'Identify phases and chemical signals', patterns),
      unit('heating', 'Test thermal history', heating),
      unit('mechanical', 'Test mechanical response', mechanical),
    ],
  },
  {
    id: 'failure-and-qualification', title: 'Advanced · Failure and qualification',
    description: 'Locate hidden indications, test failure explanations and defend a scoped decision.',
    units: [unit('inspection', 'Inspect without cutting', inspection), unit('investigation', 'Investigate and decide', investigation)],
  },
];

const minutes = curriculum.flatMap(group => group.units).reduce(
  (total, unit) => total + 8 + unit.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0), 50,
);

export default {
  id: 'materials-characterization-failure-analysis',
  title: 'Materials Characterization & Failure Analysis',
  summary: 'Choose complementary material measurements and use traceable specimen evidence to investigate failures and make qualification decisions.',
  overview: {
    discipline: 'physics-materials',
    difficulty: 'Foundations',
    minutes,
    audience: 'STEM practitioners learning to interpret material and failure evidence for composites, electronics, aircraft hardware and nanomaterials.',
    prerequisites: [
      { label: 'Required preparation', note: 'Read a graph and its slope, convert SI prefixes, rearrange a ratio and take a square root. The course teaches laboratory concepts from the beginning.' },
      { label: 'Optional refresher · Calibration and instrument response', courseId: 'instrumentation-measurement-science', lessonId: 'read-a-calibration-curve', note: 'Compare a reading with a known reference before estimating uncertainty.' },
      { label: 'Optional refresher · Sampling and uncertainty', courseId: 'probability-statistics-data-analysis', lessonId: 'sampling-designs', note: 'Plan what to sample and what the sample represents.' },
      { label: 'Optional refresher · Engineering stress and strain', courseId: 'mechanical-engineering-materials-science', lessonId: 'tensile-test-and-stress-strain-curve', note: 'Turn force and extension into comparable quantities.' },
      { label: 'Optional refresher · Material evidence across lots', courseId: 'advanced-materials-nanotechnology', lessonId: 'evidence-across-production-lots', note: 'Separate evidence for one specimen from evidence for a process.' },
      { label: 'Optional refresher · Preserve evidence', courseId: 'root-cause-analysis', lessonId: 'preserve-evidence', note: 'Retain records and describe coverage gaps when investigating a failure.' },
    ],
    objectives: [
      'Design a representative specimen plan with controls and a traceable measurement history.',
      'Choose complementary image, diffraction, spectroscopy, thermal, mechanical and nondestructive methods.',
      'Read stress–strain, fatigue, diffraction and inspection data while carrying their numerical and measurement limits.',
      'Separate observations, possible causes, method capability and material qualification decisions.',
    ],
  },
  curriculum, glossary, reference, capstone,
  equationNotation: notation,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'projection': { title: 'Separate two projected centres', Component: lazy(() => import('./labs/Projection.jsx')) },
    'edge-crack': { title: 'Change the crack length and the pull', Component: lazy(() => import('./labs/EdgeCrack.jsx')) },
    'uncertainty': { title: 'Compare the two sources of uncertainty', Component: lazy(() => import('./labs/Uncertainty.jsx')) },
    microstructure: { title: 'Sample prepared microstructure fields', Component: lazy(() => import('./labs/Microstructure.jsx')) },
    detectors: { title: 'Compare detector views of one section', Component: lazy(() => import('./labs/Detectors.jsx')) },
    diffraction: { title: 'Compare overlapping material patterns', Component: lazy(() => import('./labs/Diffraction.jsx')) },
    spectra: { title: 'Compare a film and its spectral blank', Component: lazy(() => import('./labs/Spectra.jsx')) },
    thermal: { title: 'Compare heat flow and mass change', Component: lazy(() => import('./labs/Thermal.jsx')) },
    'stress-strain': { title: 'Convert tensile force and extension', Component: lazy(() => import('./labs/StressStrain.jsx')) },
    fatigue: { title: 'Read fatigue failures and runouts', Component: lazy(() => import('./labs/Fatigue.jsx')) },
    ultrasound: { title: 'Locate a pulse-echo indication', Component: lazy(() => import('./labs/Ultrasound.jsx')) },
    dossier: { title: 'Build a failure dossier', Component: lazy(() => import('./labs/Dossier.jsx')) },
  },
};
