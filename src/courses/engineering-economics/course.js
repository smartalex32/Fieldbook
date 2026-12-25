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

const lab = (title, component, load) => ({ title, Component: lazy(() => load().then(module => ({ default: module[component] }))) });
const loadTime = () => import('./labs/TimeLabs.jsx');
const loadWorth = () => import('./labs/WorthLabs.jsx');
const loadOwnership = () => import('./labs/OwnershipLabs.jsx');
const loadAccounting = () => import('./labs/AccountingLabs.jsx');
const loadUncertainty = () => import('./labs/UncertaintyLabs.jsx');
const minutes = curriculum.flatMap(group => group.units).reduce((total, item) =>
  total + item.assessment.minutes + item.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0), capstone.minutes);

export default {
  id: 'engineering-economics',
  title: 'Engineering Economics',
  summary: 'Learn to compare what engineering options cost and deliver over time, from buying equipment to keeping it in service or replacing it.',
  overview: {
    discipline: 'technical-leadership',
    difficulty: 'Foundations',
    minutes,
    audience: 'Engineers and STEM professionals who need to compare investments, service plans or changes to existing systems.',
    prerequisites: [{ label: 'Required preparation', note: 'Solve a simple equation for one unknown, read where a line crosses an axis, work with percentages and keep track of units in a calculation.' }],
    objectives: [
      'Record when money goes out or comes in and say whose costs, service needs and prices you counted.',
      'Compare costs in today’s money or as an equivalent annual amount. Check when shortcuts such as payback can lead to a different choice.',
      'Compare keeping equipment with replacing it. Explain when depreciation can change an actual payment in the model.',
      'Show which changes in the inputs would reverse your recommendation and give a colleague enough information to repeat the calculation.',
    ],
  },
  curriculum, glossary, reference, capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'discount-ledger': lab('Compare the timing of receipts', 'DiscountLedgerLab', loadTime),
    'changing-series': lab('Value payments that grow', 'ChangingSeriesLab', loadTime),
    'price-basis': lab('Match the rate to the money', 'PriceBasisLab', loadTime),
    'npv-build': lab('Build a net present value', 'NpvBuildLab', loadWorth),
    'return-profile': lab('Inspect an NPV profile and its roots', 'ReturnProfileLab', loadWorth),
    'break-even': lab('Find the sales that cover the costs', 'BreakEvenLab', loadWorth),
    'pump-life-cycle': lab('Compare pump life-cycle ledgers', 'LifeCycleLab', loadOwnership),
    'study-window': lab('Cover the same years of service', 'StudyWindowLab', loadOwnership),
    'defender-replacement': lab('Compare defender and challenger costs', 'ReplacementLab', loadOwnership),
    'economic-life': lab('Find the cheapest year to replace', 'EconomicLifeLab', loadOwnership),
    'book-value': lab('Share a cost over its life', 'BookValueLab', loadAccounting),
    'tax-year': lab('See what a deduction is worth', 'TaxYearLab', loadAccounting),
    'energy-switch': lab('Find the pump cost switching price', 'EnergySwitchLab', loadUncertainty),
    'scenario-mix': lab('Weigh three possible outcomes', 'ScenarioLab', loadUncertainty),
    'pump-duty': lab('Compare pumps over a real year', 'DutyLab', loadUncertainty),
    'platform-move': lab('Follow the cost of a platform move', 'MigrationLab', loadUncertainty),
  },
};
