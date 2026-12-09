import { lazy } from 'react';
import { accounting, evidence, uncertainty } from './content/advanced.js';
import { capstone, reviews } from './content/assessments.js';
import { decision, time } from './content/foundations.js';
import { lifecycle, replacement } from './content/ownership.js';
import { glossary, reference } from './content/reference.js';
import { measures } from './content/worth.js';

const unit = (id, title, lessons, assessment) => ({ id, title, lessons, assessment });
const curriculum = [
  {
    id: 'foundations', title: 'Foundations', description: 'Define a decision, identify relevant cash flows and compare equivalent values across time.',
    units: [unit('decision-and-ledger', 'Decision and ledger', decision, reviews.decision), unit('time-and-price-basis', 'Time and price basis', time, reviews.time)],
  },
  {
    id: 'applied', title: 'Applied', description: 'Rank feasible options using worth, ownership cost, replacements and accounting effects.',
    units: [
      unit('investment-measures', 'Investment measures', measures, reviews.measures),
      unit('life-cycle-and-service', 'Life cycle and service', lifecycle, reviews.lifecycle),
      unit('keep-or-replace', 'Keep or replace', replacement, reviews.replacement),
      unit('accounting-effects', 'Accounting effects', accounting, reviews.accounting),
    ],
  },
  {
    id: 'advanced', title: 'Advanced', description: 'Test uncertain inputs and record an auditable engineering recommendation.',
    units: [unit('sensitivity-and-uncertainty', 'Sensitivity and uncertainty', uncertainty, reviews.uncertainty), unit('engineering-recommendation', 'Engineering recommendation', evidence, reviews.evidence)],
  },
];

const loadLabs = () => import('./labs/EconomicsLabs.jsx');
const lab = (title, component) => ({ title, Component: lazy(() => loadLabs().then(module => ({ default: module[component] }))) });
const minutes = curriculum.flatMap(group => group.units).reduce((total, item) =>
  total + item.assessment.minutes + item.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0), capstone.minutes);

export default {
  id: 'engineering-economics',
  title: 'Engineering Economics',
  summary: 'Compare costs and benefits across time and evaluate decisions about systems, service and replacement.',
  overview: {
    discipline: 'technical-leadership',
    difficulty: 'Foundations',
    minutes,
    audience: 'Engineers and STEM professionals who need to compare investments, service plans or changes to existing systems.',
    prerequisites: [{ label: 'Start with school algebra, graph reading, percentages and the ability to track units.' }],
    objectives: [
      'Build a dated and signed ledger at a stated service, scope and price basis.',
      'Calculate present, annual and lifecycle values, and identify when shortcut measures can change a ranking.',
      'Compare the cost of retaining or replacing an asset and explain the role of depreciation in a stated cash model.',
      'Use switching values and scenarios to write a reproducible engineering recommendation.',
    ],
  },
  curriculum, glossary, reference, capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'discount-ledger': lab('Compare the timing of receipts', 'DiscountLedgerLab'),
    'return-profile': lab('Inspect an NPV profile and its roots', 'ReturnProfileLab'),
    'pump-life-cycle': lab('Compare pump life-cycle ledgers', 'LifeCycleLab'),
    'defender-replacement': lab('Compare defender and challenger costs', 'ReplacementLab'),
    'energy-switch': lab('Find the pump cost switching price', 'EnergySwitchLab'),
  },
};
