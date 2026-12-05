import { lazy } from 'react';
import { gridAndAc, threePhase, equipment } from './content/foundations.js';
import { network, operations } from './content/applied.js';
import { distributed, resilience } from './content/advanced.js';
import { capstone, unitChecks } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

const unit = (id, title, lessons) => ({ id, title, lessons, assessment: unitChecks[id] });
const lab = (title, exportName) => ({
  title,
  Component: lazy(() => import('./labs/PowerLabs.jsx').then(module => ({ default: module[exportName] }))),
});

const curriculum = [
  {
    id: 'foundations', title: 'Foundations',
    description: 'Read a grid one-line and model the AC quantities and equipment behind it.',
    units: [
      unit('grid-and-ac', 'Grid and sinusoidal quantities', gridAndAc),
      unit('three-phase-networks', 'Three-phase networks', threePhase),
      unit('grid-equipment', 'Grid equipment', equipment),
    ],
  },
  {
    id: 'applied', title: 'Applied',
    description: 'Solve network operating points and reason about dispatch, limits and balance.',
    units: [
      unit('network-solution', 'Network solution', network),
      unit('grid-operations', 'Scheduling and real-time control', operations),
    ],
  },
  {
    id: 'advanced', title: 'Advanced',
    description: 'Study stability and service through changing conditions, distributed controls and coupled simulations.',
    units: [
      unit('stability-and-resilience', 'Stability and resilience', resilience),
      unit('distributed-grids', 'Distributed and coupled systems', distributed),
    ],
  },
];

export default {
  id: 'power-systems-engineering',
  title: 'Power Systems Engineering',
  summary: 'Follow electricity from generators to feeders, then study grid power flow, controls, stability and microgrid operation.',
  overview: {
    discipline: 'energy',
    difficulty: 'Applied',
    minutes: curriculum.flatMap(group => group.units).reduce((sum, { lessons }) => (
      sum + 5 + lessons.reduce((study, lesson) => study + lesson.minutes, 0)
    ), 45),
    audience: 'STEM professionals learning to analyse AC networks and interpret electrical studies for grid operation and planning.',
    prerequisites: [
      { label: 'Circuit laws, Thévenin equivalents, AC phasors and ideal transformers (Electrical Engineering Fundamentals).' },
      { label: 'Complex arithmetic, algebra and basic derivatives. Numerical Methods and Optimization & Operations Research are optional preparation.' },
      { label: 'Modeling & Simulation, Distributed Simulation and Scientific & High-Performance Computing are optional preparation for the co-simulation lesson.' },
    ],
    objectives: [
      'Read a one-line and compute sinusoidal power, three-phase quantities, losses and per-unit values.',
      'Assemble bus admittances and assess AC and DC power flows, dispatch and network limits.',
      'Predict a simple frequency response and distinguish voltage, angle and small-signal study results.',
      'Interpret synthetic sequence, fault and contingency cases for protective coordination and service.',
      'Assess a connected and islanded operating point and specify a reproducible co-simulation interface.',
    ],
  },
  curriculum,
  capstone,
  glossary,
  reference,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    waveforms: lab('Waveforms and RMS phasors', 'WaveformsLab'),
    'power-triangle': lab('Move along the power triangle', 'PowerTriangleLab'),
    loading: lab('Feeder loss and transformer loading', 'LoadingLab'),
    'two-bus-flow': lab('Two-bus power flow and voltage margin', 'FlowLab'),
    frequency: lab('Balance and frequency after a demand step', 'FrequencyLab'),
    microgrid: lab('From utility connection to island', 'MicrogridLab'),
  },
};
