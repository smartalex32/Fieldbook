import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import {
  calculusAssessment, capstone, complexAssessment, dynamicsAssessment, linearAssessment, quantitiesAssessment,
} from './content/assessments.js';
import { calculusLessons } from './content/calculus.js';
import { dynamics } from './content/dynamics.js';
import { linearModels } from './content/linear.js';
import { complexRepresentation, quantities } from './content/quantities.js';
import { glossary, reference } from './content/reference.js';

function readingLessons(lessons) {
  return lessons.map(lesson => ({ ...lesson, markdown: true }));
}

const curriculum = [
  {
    id: 'representations',
    title: 'Quantities and representations',
    description: 'Check physical scales and describe periodic quantities.',
    units: [
      { id: 'quantity-functions', title: 'Quantities and functions', lessons: readingLessons(quantities), assessment: quantitiesAssessment },
      { id: 'complex-representation', title: 'Complex representation', lessons: readingLessons(complexRepresentation), assessment: complexAssessment },
    ],
  },
  {
    id: 'geometry-and-change',
    title: 'Geometry and change',
    description: 'Represent coupled quantities, local rates and accumulated change.',
    units: [
      { id: 'linear-models', title: 'Linear models', lessons: readingLessons(linearModels), assessment: linearAssessment },
      { id: 'calculus', title: 'Calculus', lessons: readingLessons(calculusLessons), assessment: calculusAssessment },
    ],
  },
  {
    id: 'dynamic-models',
    title: 'Dynamic models',
    description: 'Predict how systems respond and compare model choices against a decision.',
    units: [
      { id: 'dynamics-and-decisions', title: 'Dynamics and decisions', lessons: readingLessons(dynamics), assessment: dynamicsAssessment },
    ],
  },
];

const labs = {
    'rise-window': { title: 'Measure the rise over a shorter interval', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'ditch-width': { title: 'Fit the liner to the ditch', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'drive-frequency': { title: 'Find the largest steady movement', Component: lazy(() => import('./labs/Experiment.jsx')) },
  'phasor-sum': { title: 'Add two vibration phasors', Component: lazy(() => import('./labs/PhasorLab.jsx')) },
  'sensor-fit': { title: 'Fit a level sensor', Component: lazy(() => import('./labs/SensorFitLab.jsx')) },
  'storage-pulse': { title: 'Route a storage pulse', Component: lazy(() => import('./labs/StoragePulseLab.jsx')) },
};

export default {
  id: 'applied-engineering-mathematics',
  equationNotation,
  title: 'Applied Engineering Mathematics',
  summary: 'Learn to check units, describe quantities that affect one another and predict how engineering systems respond to change.',
  overview: {
    discipline: 'applied-mathematics',
    difficulty: 'Foundations',
    minutes: 313,
    audience: 'STEM professionals using mathematics to interpret measurements and screen engineering models.',
    prerequisites: [{ label: 'Secondary-school algebra and the ability to read graphs. Calculus and linear algebra are taught in the course.' }],
    objectives: [
      'Audit equations with units, characteristic scales and domain checks.',
      'Combine periodic measurements using consistent amplitude, phase and time conventions.',
      'Solve a small coupled system and use projections, residuals and modes to explain its behaviour.',
      'Compute instantaneous sensitivities and accumulate changing rates with the correct units.',
      'Solve elementary dynamic balances and justify an engineering choice with margins and model evidence.',
    ],
  },
  curriculum,
  capstone,
  glossary,
  reference,
  labs,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
