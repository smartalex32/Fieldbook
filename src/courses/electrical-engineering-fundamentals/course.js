import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { circuit, cycles, measurement, memory, network, power } from './content/introductions.js';
import { linearNetworks, quantities } from './content/foundations.js';
import { energyStorage, sinusoidal } from './content/applied.js';
import { instrumentation, powerAndDevices } from './content/advanced.js';
import { capstone, unitChecks } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

const unit = (id, title, lessons, assessment) => ({ id, title, lessons, assessment });

export default {
  id: 'electrical-engineering-fundamentals',
  equationNotation,
  defaultLessonId: 'charge-field-voltage',
  title: 'Electrical Engineering Fundamentals',
  summary: 'Learn how circuits respond over time and at different frequencies, then design and check the circuit that turns a sensor signal into digital readings.',
  overview: {
    discipline: 'physics-materials',
    difficulty: 'Foundations',
    minutes: 415,
    audience: 'STEM professionals learning circuit and electronics fundamentals for signals, sensing and power.',
    prerequisites: [
      { label: 'Secondary-school algebra, scientific notation and basic physical units.' },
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
        unit('electrical-quantities', 'Electrical quantities', [circuit, ...quantities], unitChecks.quantities),
        unit('linear-networks', 'Linear networks', [network, ...linearNetworks], unitChecks.linearNetworks),
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Predict switching transients and frequency response for circuits with energy storage.',
      units: [
        unit('energy-storage', 'Energy storage and switching', [memory, ...energyStorage], unitChecks.storage),
        unit('sinusoidal-circuits', 'Sinusoidal circuits', [cycles, ...sinusoidal], unitChecks.sinusoidal),
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Apply circuit models to power, devices and a complete measurement chain.',
      units: [
        unit('power-and-devices', 'AC power and devices', [power, ...powerAndDevices], unitChecks.devices),
        unit('instrumentation', 'Instrumentation and supplies', [measurement, ...instrumentation], unitChecks.instrumentation),
      ],
    },
  ],
  capstone,
  glossary,
  reference,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'fork': { title: 'Follow a current split', Component: lazy(() => import('./labs/Experiments.jsx')) },
    'turns': { title: 'Change the turns ratio', Component: lazy(() => import('./labs/Experiments.jsx')) },
    'clip': { title: 'Trace a diode limiter', Component: lazy(() => import('./labs/Experiments.jsx')) },
    'sampling': { title: 'Sample a 50 Hz tone', Component: lazy(() => import('./labs/Experiments.jsx')) },
    'buck': { title: 'Average the switch voltage', Component: lazy(() => import('./labs/Experiments.jsx')) },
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
