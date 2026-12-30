import { lazy } from 'react';
import { data, probability, models } from './content/foundations.js';
import { inference } from './content/inference.js';
import { experiments, regression } from './content/applications.js';
import { assessments, capstone, checks } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';
import equationNotation from './content/equation-notation.js';

function unit(id, title, lessons, assessment) {
  return {
    id, title, assessment,
    lessons: lessons.map(lesson => ({
      ...lesson,
      markdown: true,
      illustration: Boolean(lesson.figureAfter),
      knowledgeCheck: checks[lesson.id],
    })),
  };
}

export default {
  id: 'probability-statistics-data-analysis',
  equationNotation,
  title: 'Probability, Statistics & Data Analysis',
  summary: 'Learn to collect data you can trust, describe uncertainty and use statistics to make decisions.',
  overview: {
    discipline: 'applied-mathematics',
    difficulty: 'Foundations',
    minutes: 350,
    audience: 'STEM professionals who collect, analyse or review evidence from measurements, logs and experiments.',
    prerequisites: [
      { label: 'Secondary-school algebra, percentages, data tables and coordinate graphs.' },
      { label: 'Calculus is optional and used only in derivation panels.' },
    ],
    objectives: [
      'Define a measurement protocol, target population and defensible sampling design.',
      'Choose a probability model and calculate event and sampling probabilities.',
      'Estimate uncertainty and interpret intervals and tests for means and proportions.',
      'Fit and diagnose a regression and interpret coefficients in their original units.',
      'Design a controlled experiment and justify a decision from reproducible evidence.',
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Data and probability foundations',
      description: 'Describe what was observed, model what could happen, and predict how an estimate varies.',
      units: [
        unit('data-and-sampling', 'Data and sampling', data, assessments.data),
        unit('probability-rules', 'Probability rules', probability, assessments.probability),
        unit('probability-models', 'Probability models and sampling variation', models, assessments.models),
      ],
    },
    {
      id: 'statistical-evidence',
      title: 'Statistical evidence and decisions',
      description: 'Estimate effects with uncertainty, check fitted models and plan controlled comparisons.',
      units: [
        unit('inference-and-uncertainty', 'Inference and uncertainty', inference, assessments.inference),
        unit('regression', 'Regression', regression, assessments.regression),
        unit('experimental-design', 'Experimental design', experiments, assessments.experiments),
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  labs: {
    'missing-durations': { title: 'Count the unknown refills', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'late-count': { title: 'Count late jobs', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'fill-tail': { title: 'Move the fill limit', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'repeat-budget': { title: 'Separate shared and independent errors', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'test-tail': { title: 'Count unusually high results', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'common-mix': { title: 'Give both lines the same workload mix', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'fan-effect': { title: 'Change the closed case reading', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'pair-target': { title: 'Plan the number of pairs', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'alert-rates': { title: 'Read an alert', Component: lazy(() => import('./labs/AlertLab.jsx')) },
    'sample-precision': { title: 'Precision of a sample proportion', Component: lazy(() => import('./labs/PrecisionLab.jsx')) },
    'calibration-influence': { title: 'Move a calibration point', Component: lazy(() => import('./labs/InfluenceLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
