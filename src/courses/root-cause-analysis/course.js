import { lazy } from 'react';
import { actions, cases } from './content/advanced.js';
import { discrimination, hypotheses, logic } from './content/applied.js';
import { capstone, reviews } from './content/assessments.js';
import { evidence, framing } from './content/foundations.js';
import { glossary, reference } from './content/reference.js';

const unit = (id, title, lessons, assessment) => ({ id, title, lessons, assessment });
const curriculum = [
  {
    id: 'foundations', title: 'Foundations', description: 'Define a discrepancy and assemble reproducible evidence.',
    units: [
      unit('define-the-problem', 'Define the problem', framing, reviews.framing),
      unit('collect-and-order', 'Collect and order evidence', evidence, reviews.evidence),
    ],
  },
  {
    id: 'applied', title: 'Applied', description: 'Generate candidate accounts, model combinations and discriminate with controlled tests.',
    units: [
      unit('generate-hypotheses', 'Generate and connect hypotheses', hypotheses, reviews.hypotheses),
      unit('fault-logic-and-barriers', 'Fault logic and barriers', logic, reviews.logic),
      unit('discriminate-between-accounts', 'Discriminate between accounts', discrimination, reviews.discrimination),
    ],
  },
  {
    id: 'advanced', title: 'Advanced', description: 'Carry the method into technical cases and verify corrective actions.',
    units: [
      unit('investigate-technical-systems', 'Investigate systems and models', cases, reviews.cases),
      unit('corrections-and-effectiveness', 'Corrections and effectiveness', actions, reviews.actions),
    ],
  },
];

const lab = (title, load) => ({ title, Component: lazy(load) });
const minutes = curriculum.flatMap(group => group.units).reduce((total, item) =>
  total + item.assessment.minutes + item.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0), capstone.minutes);

export default {
  id: 'root-cause-analysis',
  title: 'Root Cause Analysis',
  summary: 'Learn to investigate unexpected results in engineering systems, test what caused them and check whether a fix worked.',
  overview: {
    discipline: 'systems-lifecycle',
    difficulty: 'Foundations',
    minutes,
    audience: 'Engineers and technical operators investigating software, simulation, performance or infrastructure discrepancies.',
    prerequisites: [{ label: 'Required preparation', note: 'Find a record by its identifier in a short log, calculate a ratio and use the everyday meanings of AND and OR.' }],
    objectives: [
      'Describe what you expected, what happened, who was affected and what you still need to check.',
      'Use records to work out which events came first and design tests that tell possible causes apart.',
      'Trace a wrong result to the step that produced it in examples you can repeat.',
      'Give each fix an owner, check its effect under comparable conditions and say what would reopen the investigation.',
    ],
  },
  curriculum, glossary, reference, capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'event-timeline': lab('Compare two clock intervals', () => import('./labs/TimelineLab.jsx')),
    'fault-combinations': lab('Test fault-tree combinations', () => import('./labs/FaultTreeLab.jsx')),
    'diagnostic-replay': lab('Replay the Cedar evidence', () => import('./labs/ReplayLab.jsx')),
    'performance-mix': lab('Separate the build from the workload', () => import('./labs/MixLab.jsx')),
    'queue-balance': lab('Balance a stalled queue', () => import('./labs/QueueLab.jsx')),
    'effectiveness-window': lab('Check the follow-up window', () => import('./labs/EffectivenessLab.jsx')),
  },
};
