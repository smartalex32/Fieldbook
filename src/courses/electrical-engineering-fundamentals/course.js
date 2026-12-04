import { lazy } from 'react';
import { linearNetworks, quantities } from './content/foundations.js';
import { energyStorage, sinusoidal } from './content/applied.js';
import { instrumentation, powerAndDevices } from './content/advanced.js';
import { capstone, unitChecks } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

const unit = (id, title, lessons, assessment) => ({ id, title, lessons, assessment });

export default {
  id: 'electrical-engineering-fundamentals',
  title: 'Electrical Engineering Fundamentals',
  summary: 'Analyse circuits in time and frequency, then design and verify a virtual sensor front end from its power supply to its digitised output.',
  overview: {
    discipline: 'sensors',
    difficulty: 'Foundations',
    minutes: 383,
    audience: 'STEM professionals learning circuit and electronics fundamentals for signals, sensing and power.',
    prerequisites: [
      { label: 'Secondary-school algebra, scientific notation and basic physical units.' },
      { label: 'The Applied group uses derivatives, exponential decay and complex arithmetic. Review first-order balances and phasors before modelling transients or AC.' },
    ],
    objectives: [
      'Compute signed voltages, currents, power and terminal equivalents in linear circuits.',
      'Predict first- and second-order transients and sinusoidal frequency response.',
      'Calculate AC power, balanced three-phase totals and ideal transformer ratios.',
      'Evaluate amplifier, converter, logic and regulator choices for an acquisition chain.',
      'Design and verify a virtual sensor front end with stated loading, bandwidth and return-path assumptions.',
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Start with charge and energy, then solve direct-current resistor networks.',
      units: [
        unit('electrical-quantities', 'Electrical quantities', quantities, unitChecks.quantities),
        unit('linear-networks', 'Linear networks', linearNetworks, unitChecks.linearNetworks),
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Predict switching transients and frequency response for circuits with energy storage.',
      units: [
        unit('energy-storage', 'Energy storage and switching', energyStorage, unitChecks.storage),
        unit('sinusoidal-circuits', 'Sinusoidal circuits', sinusoidal, unitChecks.sinusoidal),
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Apply circuit models to power, devices and a complete measurement chain.',
      units: [
        unit('power-and-devices', 'AC power and devices', powerAndDevices, unitChecks.devices),
        unit('instrumentation', 'Instrumentation and supplies', instrumentation, unitChecks.instrumentation),
      ],
    },
  ],
  capstone,
  glossary,
  reference,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    ohm: {
      title: 'Voltage, current and resistance',
      Component: lazy(() => import('./labs/CircuitsLab.jsx').then(module => ({ default: module.OhmLab }))),
    },
    divider: {
      title: 'Loaded voltage divider',
      Component: lazy(() => import('./labs/CircuitsLab.jsx').then(module => ({ default: module.DividerLab }))),
    },
    transients: {
      title: 'RC, RL and RLC step responses',
      Component: lazy(() => import('./labs/ResponseLabs.jsx').then(module => ({ default: module.TransientLab }))),
    },
    phasors: {
      title: 'Phase, waveforms and AC power',
      Component: lazy(() => import('./labs/ResponseLabs.jsx').then(module => ({ default: module.PhasorLab }))),
    },
    'frequency-response': {
      title: 'Impedance and filter response',
      Component: lazy(() => import('./labs/ResponseLabs.jsx').then(module => ({ default: module.FrequencyLab }))),
    },
  },
};
