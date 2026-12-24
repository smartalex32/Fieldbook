import { lazy } from 'react';
import { gridAndAc, threePhase, equipment } from './content/foundations.js';
import { network, operations } from './content/applied.js';
import { distributed, resilience } from './content/advanced.js';
import { capstone, unitChecks } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';
import equationNotation from './content/equation-notation.js';

const unit = (id, title, lessons) => ({ id, title, lessons, assessment: unitChecks[id] });
const lab = (title, load) => ({ title, Component: lazy(load) });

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
  equationNotation,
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
      { label: 'The grid walkthrough is open to new learners. Before the AC-network sequence, complete Electrical Engineering Fundamentals or bring equivalent circuit and complex-arithmetic skills.' },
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
    waveforms: lab('Waveforms and RMS phasors', () => import('./labs/WaveLab.jsx')),
    'three-phase': lab('Compare three phase currents and their neutral', () => import('./labs/ThreePhaseLab.jsx')),
    'power-triangle': lab('Move along the power triangle', () => import('./labs/PowerTriangleLab.jsx')),
    'rotor-slip': lab('Race the rotor against the field', () => import('./labs/RotorLab.jsx')),
    loading: lab('Feeder loss and transformer loading', () => import('./labs/LoadingLab.jsx')),
    'two-bus-flow': lab('Two-bus power flow and voltage margin', () => import('./labs/FlowLab.jsx')),
    dispatch: lab('Schedule two generators', () => import('./labs/DispatchLab.jsx')),
    frequency: lab('Balance and frequency after a demand step', () => import('./labs/FrequencyLab.jsx')),
    'rotor-swing': lab('Swing a rotor through an event', () => import('./labs/AngleLab.jsx')),
    'sequence-patterns': lab('Build three currents from three patterns', () => import('./labs/SequenceLab.jsx')),
    'fault-current': lab('Find the current in a fault', () => import('./labs/FaultLab.jsx')),
    'route-outage': lab('Lose one of two routes', () => import('./labs/RoutesLab.jsx')),
    'inverter-limit': lab('Share an inverter between two jobs', () => import('./labs/InverterLab.jsx')),
    microgrid: lab('From utility connection to island', () => import('./labs/MicrogridLab.jsx')),
  },
};
