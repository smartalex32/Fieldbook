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

const lab = (title, load) => ({ title, Component: lazy(load) });

function unit(id, title, lessons, assessment) {
  return { id, title, lessons: lessons.map(lesson => ({ markdown: true, ...lesson })), assessment };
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
    basin: lab('Rainfall partition and basin hydrograph', () => import('./labs/BasinLab.jsx')),
    groundwater: lab('Hydraulic head and signed groundwater flow', () => import('./labs/GroundwaterLab.jsx')),
    energy: lab('Atmospheric energy balance and adjustment', () => import('./labs/EnergyLab.jsx')),
    atmosphere: lab('Wind, mixing and concentration enhancement', () => import('./labs/AtmosphereLab.jsx')),
    population: lab('Logistic growth and carrying capacity', () => import('./labs/PopulationLab.jsx')),
    'predator-prey': lab('Predator–prey feedback and equilibrium', () => import('./labs/PredatorPreyLab.jsx')),
    transport: lab('Conservative transport and decay', () => import('./labs/TransportLab.jsx')),
    connectivity: lab('Least-cost habitat routes', () => import('./labs/ConnectivityLab.jsx')),
    uncertainty: lab('Paired storm trials and runoff uncertainty', () => import('./labs/UncertaintyLab.jsx')),
    'wetland-store': lab('A disturbed wetland and its outlet rule', () => import('./labs/WetlandStoreLab.jsx')),
    reservoir: lab('Reservoir rule through a storm', () => import('./labs/ReservoirLab.jsx')),
    ensemble: lab('Forecast runs that drift apart', () => import('./labs/EnsembleLab.jsx')),
    'storm-load': lab('Sampling a storm load', () => import('./labs/StormLoadLab.jsx')),
    oxygen: lab('Oxygen below a waste-water pipe', () => import('./labs/OxygenLab.jsx')),
    'step-size': lab('Time step and numerical error', () => import('./labs/StepSizeLab.jsx')),
    spread: lab('Spread from cell to cell', () => import('./labs/SpreadLab.jsx')),
    'update-state': lab('Combine a forecast and a reading', () => import('./labs/UpdateLab.jsx')),
    'fit-storm': lab('Fit one storm and test another', () => import('./labs/FitStormLab.jsx')),
    project: lab('Soak up or hold back a storm', () => import('./labs/ProjectLab.jsx')),
    'life-cycle': lab('Building against running emissions', () => import('./labs/LifeCycleLab.jsx')),
    trigger: lab('Trigger rules and false alarms', () => import('./labs/TriggerLab.jsx')),
  },
};
