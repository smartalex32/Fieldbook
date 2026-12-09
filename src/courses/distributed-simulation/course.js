import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { clocks, federation } from './content/foundations.js';
import { interactiveExchange, synchronization } from './content/timing.js';
import { coSimulation, hla } from './content/interfaces.js';
import { evidence, experiment } from './content/practice.js';
import { capstone, lessonChecks, unitAssessments, unitFollowUps } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

function unit(id, title, lessons) {
  return {
    id,
    title,
    lessons: lessons.map(lesson => ({
      ...lesson,
      markdown: true,
      illustration: Boolean(lesson.figureAfter),
      knowledgeCheck: lessonChecks[lesson.id],
    })),
    assessment: {
      id: id + '-assessment',
      title: 'Apply ' + title.toLowerCase(),
      questions: [unitAssessments[id], unitFollowUps[id]],
    },
  };
}

export default {
  id: 'distributed-simulation',
  title: 'Distributed Simulation',
  summary: 'Connect parts of a simulation that run in different programs. Check that they agree on the meaning and timing of the data they exchange.',
  overview: {
    discipline: 'simulation-computing',
    difficulty: 'Applied',
    minutes: 366,
    audience: 'STEM and software professionals who need to connect, operate or review civil and scientific simulations.',
    prerequisites: [
      { label: 'Basic algebra, SI units, and the ability to read a simple program and a message trace. Prior simulation, networking and distributed-systems study is optional. The course refreshes ordering and partial failure.' },
    ],
    objectives: [
      'Classify participants and specify what they exchange, when and under whose authority.',
      'Read stepped and event-driven traces, distinguish clock types, and reason about safe advance and rollback.',
      'Choose between DIS, HLA, HELICS and conventional messaging for a civil simulation or data exchange.',
      'Run and reproduce a coupled model, verify timing and numerical behaviour, and define evidence for its intended use.',
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'distributed-foundations',
      title: 'Foundations',
      description: 'Define the participants, data contracts, clocks and event rules that make up one run.',
      units: [
        unit('federation-and-contracts', 'Federation contracts', federation),
        unit('clocks-and-execution', 'Clock and execution rules', clocks),
      ],
    },
    {
      id: 'simulation-timing',
      title: 'Timing and state',
      description: 'Compare safe advance and rollback, then examine the separate problem of timely display state.',
      units: [
        unit('time-management', 'Time management', synchronization),
        unit('real-time-state', 'Real-time state exchange', interactiveExchange),
      ],
    },
    {
      id: 'federation-interfaces',
      title: 'Federation interfaces',
      description: 'Configure shared object semantics, logical time and coupled model interfaces.',
      units: [
        unit('hla-federations', 'HLA federation services', hla),
        unit('co-simulation-interfaces', 'Co-simulation interfaces', coSimulation),
      ],
    },
    {
      id: 'engineering-a-run',
      title: 'Engineering a run',
      description: 'Execute a synthetic experiment and build evidence for a repeatable, fit-for-purpose simulation.',
      units: [
        unit('applied-experiments', 'Experiments and architecture selection', experiment),
        unit('operating-and-validating', 'Operations and evidence', evidence),
      ],
    },
  ],
  capstone,
  glossary,
  reference,
  labs: {
    'federation-timeline': { title: 'Follow a position update', Component: lazy(() => import('./labs/FederationLab.jsx')) },
    'synchronization-window': { title: 'Compare safe advance and rollback', Component: lazy(() => import('./labs/SynchronizationLab.jsx')) },
    'latency-and-loss': { title: 'Render a cart through delay and loss', Component: lazy(() => import('./labs/LatencyLab.jsx')) },
    'coupling-step': { title: 'Test a communication step', Component: lazy(() => import('./labs/CouplingLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
