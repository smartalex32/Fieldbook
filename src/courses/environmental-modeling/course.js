import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import boundaries from './content/boundaries.js';
import water from './content/water.js';
import atmosphere from './content/atmosphere.js';
import ecology from './content/ecology.js';
import transport from './content/transport.js';
import numerics from './content/numerics.js';
import evidence from './content/evidence.js';
import decisions from './content/decisions.js';
import { assessments, capstone } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

function unit(id, title, lessons, assessment) {
  return { id, title, lessons: lessons.map(lesson => ({ illustration: false, ...lesson })), assessment };
}

export default {
  id: 'environmental-modeling',
  equationNotation,
  title: 'Environmental Modeling & Engineering',
  defaultLessonId: 'what-crosses-the-boundary',
  summary: 'Model water, air and ecosystems, then use evidence to compare engineering choices in a fictional watershed.',
  overview: {
    discipline: 'energy',
    difficulty: 'Foundations',
    minutes: 587,
    audience: 'STEM professionals learning how environmental processes, observations and models inform engineering decisions.',
    prerequisites: [
      { label: 'Start with algebra, rates and units, basic statistics and the ability to read a short loop or array operation.' },
      { label: 'The course refreshes calculus before stock updates, population rates before coupled processes, and spatial coordinates before geographic calculations.' },
    ],
    objectives: [
      'Close water, energy and contaminant budgets at a defined boundary and time scale.',
      'Interpret hydrological, atmospheric and ecological models under stated assumptions.',
      'Verify numerical results, evaluate them against observations and propagate relevant uncertainty.',
      'Compare infrastructure and conservation choices, then set monitoring criteria that can change a decision.',
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Account for water and other quantities, then follow a storm from the basin divide to its outlet.',
      units: [
        unit('boundaries-and-evidence', 'Boundaries and evidence', boundaries, assessments.boundaries),
        unit('water-in-the-basin', 'Water in the basin', water, assessments.water),
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Model air, habitat and material transport across Alder Creek and Willow Bend.',
      units: [
        unit('air-and-climate', 'Atmosphere and climate', atmosphere, assessments.atmosphere),
        unit('ecology-and-habitat', 'Ecology and habitat', ecology, assessments.ecology),
        unit('environmental-transport', 'Environmental transport', transport, assessments.transport),
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Build defensible models from numerical methods and observations, then choose and monitor an intervention.',
      units: [
        unit('numerical-and-spatial-models', 'Numerical and spatial models', numerics, assessments.numerics),
        unit('observations-and-uncertainty', 'Observations and uncertainty', evidence, assessments.evidence),
        unit('engineering-decisions', 'Engineering decisions', decisions, assessments.decisions),
      ],
    },
  ],
  capstone,
  glossary,
  reference,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    basin: {
      title: 'Rainfall partition and basin hydrograph',
      Component: lazy(() => import('./labs/WaterLabs.jsx').then(module => ({ default: module.BasinLab }))),
    },
    groundwater: {
      title: 'Hydraulic head and signed groundwater flow',
      Component: lazy(() => import('./labs/WaterLabs.jsx').then(module => ({ default: module.GroundwaterLab }))),
    },
    energy: {
      title: 'Atmospheric energy balance and adjustment',
      Component: lazy(() => import('./labs/DynamicsLabs.jsx').then(module => ({ default: module.EnergyLab }))),
    },
    atmosphere: {
      title: 'Wind, mixing and concentration enhancement',
      Component: lazy(() => import('./labs/DynamicsLabs.jsx').then(module => ({ default: module.AtmosphereLab }))),
    },
    population: {
      title: 'Logistic growth and carrying capacity',
      Component: lazy(() => import('./labs/DynamicsLabs.jsx').then(module => ({ default: module.PopulationLab }))),
    },
    'predator-prey': {
      title: 'Predator–prey feedback and equilibrium',
      Component: lazy(() => import('./labs/DynamicsLabs.jsx').then(module => ({ default: module.PredatorPreyLab }))),
    },
    transport: {
      title: 'Conservative transport and decay',
      Component: lazy(() => import('./labs/WaterLabs.jsx').then(module => ({ default: module.TransportLab }))),
    },
    connectivity: {
      title: 'Least-cost habitat routes',
      Component: lazy(() => import('./labs/DecisionLabs.jsx').then(module => ({ default: module.ConnectivityLab }))),
    },
    uncertainty: {
      title: 'Paired storm trials and runoff uncertainty',
      Component: lazy(() => import('./labs/DecisionLabs.jsx').then(module => ({ default: module.UncertaintyLab }))),
    },
  },
};
