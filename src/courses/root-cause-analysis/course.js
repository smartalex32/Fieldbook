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

const loadLabs = () => import('./labs/AnalysisLabs.jsx');
const lab = (title, component) => ({ title, Component: lazy(() => loadLabs().then(module => ({ default: module[component] }))) });
const minutes = curriculum.flatMap(group => group.units).reduce((total, item) =>
  total + item.assessment.minutes + item.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0), capstone.minutes);

export default {
  id: 'root-cause-analysis',
  title: 'Root Cause Analysis',
  summary: 'Turn an observed engineering discrepancy into a testable causal account and verify what the corrective action changed.',
  overview: {
    discipline: 'systems-lifecycle',
    difficulty: 'Foundations',
    minutes,
    audience: 'Engineers and technical operators investigating software, simulation, performance or infrastructure discrepancies.',
    prerequisites: [{ label: 'Start with basic logs and identifiers, ratios, and the everyday meanings of AND and OR.' }],
    objectives: [
      'Define a discrepancy with an explicit expectation, scope, impact and uncertain evidence.',
      'Reconstruct event order and compare several causal mechanisms using logical and controlled evidence.',
      'Isolate a mechanism in reproducible software, numerical, performance and service examples.',
      'Select owned corrective actions and verify effectiveness with comparable exposure and a reopening rule.',
    ],
  },
  curriculum, glossary, reference, capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'event-timeline': lab('Compare two clock intervals', 'TimelineLab'),
    'fault-combinations': lab('Test fault-tree combinations', 'FaultTreeLab'),
    'diagnostic-replay': lab('Replay the Cedar evidence', 'ReplayLab'),
    'effectiveness-window': lab('Check the follow-up window', 'EffectivenessLab'),
  },
};
