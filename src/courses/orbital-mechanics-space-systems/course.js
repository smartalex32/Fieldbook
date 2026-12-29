import { lazy } from 'react';
import {
  capstone, designAssessment, dynamicsAssessment, earthAssessment, elementsAssessment,
  evidenceAssessment, gravityAssessment, operationsAssessment, withKnowledgeChecks,
} from './content/assessments.js';
import { determination, orekit, validation } from './content/evidence.js';
import { anomaly, conics, conversions, elements, energy, gravity } from './content/foundations.js';
import {
  freeFall, geometry, observingAnOrbit, observingEarth, orbitalClock, orbitChoices, predictingMotion,
  spacecraftServices,
} from './content/introductions.js';
import { environment, manoeuvres, regimes, subsystems, tle } from './content/missions.js';
import { frames, nonGravity, oblateness, propagation, time, visibility } from './content/prediction.js';
import { glossary, reference } from './content/reference.js';
import equationNotation from './content/equation-notation.js';

export default {
  id: 'orbital-mechanics-space-systems',
  equationNotation,
  defaultLessonId: 'gravity-and-state',
  title: 'Orbital Mechanics & Space Systems',
  summary: 'Predict orbits, relate them to Earth and ground stations, and assess the models and spacecraft needed for civil science missions.',
  overview: {
    discipline: 'space-systems',
    difficulty: 'Applied',
    minutes: 415,
    audience: 'STEM professionals and software engineers supporting civilian Earth observation, meteorology or spacecraft science.',
    prerequisites: [
      { label: 'Begin with sideways motion and gravity. Before the force and orbit calculations, review vector direction, speed and acceleration.' },
    ],
    objectives: [
      'Calculate a two-body orbit from a dated state and choose coordinates that remain meaningful near singularities.',
      'Transform propagated states into terrestrial geometry and identify station access and its limitations.',
      'Compare numerical and analytical propagation, quantify perturbation effects and evaluate civil orbit trades.',
      'Plan spacecraft resources, use TLEs with SGP4 and reproduce an Orekit propagation benchmark.',
      'Specify observations, covariance and independent validation evidence for an orbit prediction.',
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations of orbital motion',
      description: 'Follow a spacecraft from its inertial state to a conic and then to a time-tagged position.',
      units: [
        { id: 'central-force', title: 'Motion under gravity', lessons: withKnowledgeChecks(freeFall, gravity, energy, conics), assessment: gravityAssessment },
        { id: 'orbit-geometry', title: 'Shape, orientation and time', lessons: withKnowledgeChecks(geometry, elements, conversions, orbitalClock, anomaly), assessment: elementsAssessment },
      ],
    },
    {
      id: 'prediction',
      title: 'Predict an orbit and its ground geometry',
      description: 'Tie predictions to Earth and separate numerical and physical sources of error.',
      units: [
        { id: 'earth-geometry', title: 'Earth and observations', lessons: withKnowledgeChecks(observingEarth, frames, time, visibility), assessment: earthAssessment },
        { id: 'perturbed-dynamics', title: 'Dynamics beyond a conic', lessons: withKnowledgeChecks(predictingMotion, propagation, oblateness, nonGravity), assessment: dynamicsAssessment },
      ],
    },
    {
      id: 'civil-missions',
      title: 'Civil spacecraft missions',
      description: 'Choose an orbit, plan operations and verify a prediction for a science objective.',
      units: [
        { id: 'orbit-design', title: 'Orbit design', lessons: withKnowledgeChecks(orbitChoices, manoeuvres, regimes), assessment: designAssessment },
        { id: 'spacecraft-operations', title: 'Spacecraft and operations', lessons: withKnowledgeChecks(spacecraftServices, tle, subsystems, environment), assessment: operationsAssessment },
        { id: 'orbit-evidence', title: 'Orbit evidence', lessons: withKnowledgeChecks(observingAnOrbit, determination, validation, orekit), assessment: evidenceAssessment },
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'range-fit': { title: 'Fit a height correction', Component: lazy(() => import('./labs/RangeFitLab.jsx')) },
    'drift-spread': { title: 'Track the prediction spread', Component: lazy(() => import('./labs/DriftSpreadLab.jsx')) },
    'eclipse-reserve': { title: 'Size the eclipse battery', Component: lazy(() => import('./labs/EclipseReserveLab.jsx')) },
    'transfer-cost': { title: 'Compare the two burns', Component: lazy(() => import('./labs/TransferCostLab.jsx')) },
    'ellipse-clock': { title: 'Follow the three angles', Component: lazy(() => import('./labs/EllipseClockLab.jsx')) },
    'orbit-elements': {
      title: 'Explore orbit geometry',
      Component: lazy(() => import('./labs/OrbitElementsLab.jsx')),
    },
    'ground-track': {
      title: 'Find a ground station pass',
      Component: lazy(() => import('./labs/GroundTrackLab.jsx')),
    },
    'propagation-comparison': {
      title: 'Compare RK4 with a Kepler reference',
      Component: lazy(() => import('./labs/PropagationLabs.jsx').then(module => ({ default: module.PropagationLab }))),
    },
    perturbations: {
      title: 'Measure the effects of orbit perturbations',
      Component: lazy(() => import('./labs/PropagationLabs.jsx').then(module => ({ default: module.PerturbationLab }))),
    },
  },
};
