import { lazy } from 'react';
import { capstone, knowledgeChecks, unitAssessment } from './content/assessments.js';
import { continuous } from './content/continuous.js';
import { discreteDecisions, networks } from './content/discrete.js';
import { decisionModels, linearOptimization } from './content/foundations.js';
import { optimizationPractice } from './content/practice.js';
import { glossary, reference } from './content/reference.js';
import { scheduling } from './content/scheduling.js';
import { tradeoffs } from './content/uncertainty.js';
import equationNotation from './content/equation-notation.js';

function unit(id, title, lessons) {
  return {
    id,
    title,
    lessons: lessons.map(lesson => ({
      ...lesson,
      markdown: true,
      minutes: lesson.minutes ?? 12,
      illustration: Boolean(lesson.figureAfter),
      knowledgeCheck: knowledgeChecks[lesson.id],
    })),
    assessment: unitAssessment(id, title),
  };
}

export default {
  id: 'optimization-operations-research',
  equationNotation,
  title: 'Optimization & Operations Research',
  summary: 'Turn a real choice into a model, find options that meet its limits and explain which one best serves the goal.',
  overview: {
    discipline: 'applied-mathematics',
    difficulty: 'Foundations',
    minutes: 437,
    audience: 'STEM practitioners and software engineers who need to plan resources, design trade-offs and explain solver results.',
    prerequisites: [
      { label: 'Algebra is enough for the early formulation path. Matrix products and transposes enter with dual bounds, derivatives with continuous optimisation, and expectation and sampling variability with uncertain decisions. Each path links the relevant refresher.' },
      { label: 'Basic Python is optional for running the solver and simulation snippets. Hand calculations and browser labs are available throughout.' },
    ],
    objectives: [
      'Formulate an optimisation model with explicit domains, units, constraints and a time of decision.',
      'Solve linear, integer, network and scheduling examples and construct independent feasibility and optimality evidence.',
      'Explain how convexity, derivatives, multipliers and relaxations affect the claims a solver can support.',
      'Compare trade-offs and policies under uncertainty, including queues and finite simulation budgets.',
      'Select a solver family and document a verified witness, a bound or limitation, and the validation needed for deployment.',
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'State the model, check feasibility and establish what linear optimisation can prove.',
      units: [
        unit('decision-models', 'Decision models', decisionModels),
        unit('linear-optimization', 'Linear optimization', linearOptimization),
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Allocate indivisible resources, move goods and build schedules with auditable constraints.',
      units: [
        unit('discrete-decisions', 'Discrete decisions', discreteDecisions),
        unit('networks-logistics', 'Networks and logistics', networks),
        unit('time-scheduling', 'Scheduling over time', scheduling),
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Evaluate nonlinear decisions, conflicting objectives, uncertainty and finite search evidence.',
      units: [
        unit('continuous-decisions', 'Continuous decisions', continuous),
        unit('tradeoffs-uncertainty', 'Trade-offs and uncertainty', tradeoffs),
        unit('optimization-practice', 'Optimization practice', optimizationPractice),
      ],
    },
  ],
  reference,
  glossary,
  capstone,
  labs: {
    'upgrade-branches': { title: 'Close the gap', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'route-capacity': { title: 'Find the limiting links', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'route-time': { title: 'Choose the fastest path', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'court-rests': { title: 'Find the earliest last match', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'store-tariff': { title: 'Pay now or later', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'kit-demand': { title: 'Compare average kit bills', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'desk-rate': { title: 'Count minutes in the queue', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'annealing': { title: 'Try the same draw twice', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'feasible-region': { title: 'Find the feasible workload mix', Component: lazy(() => import('./labs/FeasibleRegion.jsx')) },
    'objective-search': { title: 'Search an objective surface', Component: lazy(() => import('./labs/ObjectiveSearch.jsx')) },
    'schedule-search': { title: 'Build and bound a workshop schedule', Component: lazy(() => import('./labs/ScheduleSearch.jsx')) },
    'pareto-front': { title: 'Explore infrastructure trade-offs', Component: lazy(() => import('./labs/ParetoFront.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
