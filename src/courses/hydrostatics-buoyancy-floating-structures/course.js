import { lazy } from 'react';
import { waterAtRest, equilibrium } from './content/foundations.js';
import { upright, finiteHeel } from './content/stability.js';
import { evidence, decisions } from './content/applications.js';
import { capstone, reviews } from './content/assessments.js';
import { equationNotation, glossary, reference } from './content/reference.js';

function unit(id, title, lessons, review) {
  return { id, title, lessons, assessment: { id: id + '-review', title: title + ' review', questions: reviews[review] } };
}

export default {
  id: 'hydrostatics-buoyancy-floating-structures',
  title: 'Hydrostatics, Buoyancy & Floating Structures',
  summary: 'Calculate how still water loads, floats and rights research vessels, offshore platforms and submerged instruments.',
  overview: {
    discipline: 'physics-materials',
    difficulty: 'Foundations',
    minutes: 380,
    audience: 'STEM professionals learning to reason about the static loads and stability of civilian marine structures.',
    objectives: [
      'Calculate the force and centre of pressure on a flat submerged face.',
      'Balance weight, buoyancy and moments to estimate draft, heel and trim.',
      'Read a righting-arm curve and distinguish initial metacentric height from finite-angle stability.',
      'Check displacement and restoring moments against independent geometry and outline a validation test.',
    ],
    prerequisites: [
      { label: 'Required preparation', note: 'Read a linear graph, convert metres and kilograms, find rectangle area and rearrange a one-step equation. The course teaches the nautical concepts from the start.' },
      { label: 'Optional refresher · Pressure and buoyancy', courseId: 'physics-for-engineers', lessonId: 'pressure-and-buoyancy', note: 'Review force per area before working through water pressure.' },
      { label: 'Optional refresher · Rigid-body rotation', courseId: 'physics-for-engineers', lessonId: 'rigid-body-rotation', note: 'Review moment arms before checking static balance.' },
      { label: 'Optional refresher · Point and polygon position', courseId: 'computational-geometry', lessonId: 'polygon-containment', note: 'Review points on and inside a boundary before clipping a cross section.' },
      { label: 'Optional refresher · Numerical quadrature', courseId: 'numerical-methods', lessonId: 'numerical-quadrature', note: 'Review weighted sums before integrating a hull from sections.' },
      { label: 'Further study · Mechanical Engineering & Materials Science', courseId: 'mechanical-engineering-materials-science', note: 'Extend static force calculations to structural loads and deformation. Continue into Fluid Dynamics for waves, drag and moving-water loads.' },
    ],
  },
  curriculum: [
    {
      id: 'foundations', title: 'Foundations',
      description: 'Work from liquid pressure to force balance and displacement.',
      units: [
        unit('water-at-rest', 'Water at rest', waterAtRest, 'pressure'),
        unit('floating-and-submerged-equilibrium', 'Floating and submerged equilibrium', equilibrium, 'equilibrium'),
      ],
    },
    {
      id: 'engineering-practice', title: 'Engineering practice',
      description: 'Follow the gravity and buoyancy lines as a loaded body tilts.',
      units: [
        unit('upright-response', 'Upright response', upright, 'upright'),
        unit('finite-heel', 'Finite heel', finiteHeel, 'finite'),
      ],
    },
    {
      id: 'advanced-application', title: 'Advanced application',
      description: 'Check model predictions and set the limits of a hydrostatic review.',
      units: [
        unit('model-evidence', 'Model evidence', evidence, 'modelling'),
        unit('engineering-decisions', 'Engineering decisions', decisions, 'decisions'),
      ],
    },
  ],
  glossary, reference, equationNotation, capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'pressure-panel': { title: 'Find loads on a submerged panel', Component: lazy(() => import('./labs/PressureLab.jsx')) },
    loading: { title: 'Load the research pontoon', Component: lazy(() => import('./labs/LoadingLab.jsx')) },
    stability: { title: 'Heel the sealed pontoon', Component: lazy(() => import('./labs/StabilityLab.jsx')) },
    stations: { title: 'Integrate a hull from stations', Component: lazy(() => import('./labs/StationLab.jsx')) },
    instrument: { title: 'Lower an instrument through two layers', Component: lazy(() => import('./labs/InstrumentLab.jsx')) },
  },
};
