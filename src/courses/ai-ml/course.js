import { lazy } from 'react';
import foundations from './content/foundations.js';
import classicalAdvanced from './content/classical-advanced.js';
import deepLearning from './content/deep-learning.js';
import generativeAi from './content/generative-ai.js';
import rlProduction from './content/rl-production.js';
import additions from './content/additions.js';
import glossary from './content/glossary.js';
import { aiMlEquationNotation } from './content/equation-notation.js';
import {
  designEntryLesson, foundationsAssessment, mathTransition, mlCapstone, policyTransition, preferenceTransition,
} from './content/learning-design.js';
import { figurePlaces } from './content/figure-places.js';
import labs from './labs/registry.js';

const curriculum = [foundations, classicalAdvanced, deepLearning, generativeAi, rlProduction].map(group => ({
  ...group,
  units: group.units.map(unit => ({ ...unit, lessons: [...unit.lessons] })),
}));
const units = new Map(curriculum.flatMap(group => group.units.map(unit => [unit.id, unit])));
for (const { unitId, beforeLessonId, lesson } of additions) {
  const unit = units.get(unitId);
  if (!unit) throw new Error('Unknown AI/ML unit for ' + lesson.id + ': ' + unitId);
  const index = beforeLessonId ? unit.lessons.findIndex(item => item.id === beforeLessonId) : unit.lessons.length;
  if (index < 0) throw new Error('Unknown insertion point for ' + lesson.id + ': ' + beforeLessonId);
  unit.lessons.splice(index, 0, lesson);
}
const supervised = units.get('classical-supervised');
const [framing] = supervised.lessons.splice(0, 1);
curriculum[0].units.unshift({ id: 'prediction-framing', title: 'Frame a learning problem', lessons: [framing] });
supervised.assessment = foundationsAssessment;
units.get('math-framing').assessment = mathTransition;
units.get('adaptation-alignment').assessment = preferenceTransition;
units.get('reinforcement-learning').assessment = policyTransition;
for (const group of curriculum) {
  for (const unit of group.units) {
    unit.lessons = unit.lessons.map(lesson => ({ ...designEntryLesson(lesson), ...figurePlaces[lesson.id] }));
  }
}

export default {
  id: 'ai-ml',
  title: 'AI & Machine Learning',
  summary: 'Learn how models learn from data, make predictions, generate content and run in applications. Practise with worked problems and labs.',
  defaultLessonId: 'foundations-math-vectors',
  overview: {
    discipline: 'ai-data',
    difficulty: 'Advanced',
    minutes: 960,
    audience: 'Software engineers and STEM professionals preparing to evaluate, build or operate machine learning systems.',
    objectives: [
      'Frame a prediction problem and evaluate a baseline on suitable held-out data.',
      'Explain when classical, neural and generative approaches fit a problem.',
      'Choose deployment evidence and monitoring signals for a real decision.',
    ],
    prerequisites: [
      { label: 'Programming and basic data handling.' },
      { label: 'Start with problem framing. For the mathematics unit, be ready to read arrays, multiply small matrices, apply the chain rule and interpret conditional probabilities.' },
    ],
  },
  reference: {
    sheet: [
      { title: 'Prediction boundary', text: 'Record the prediction time, the unit of prediction and how far ahead the outcome is observed.', lessonId: 'foundations-sup-framing' },
      { title: 'Validation boundary', text: 'Fit preprocessing and choose settings using development data. Use held-out observations for the final evaluation.', lessonId: 'foundations-sup-gen' },
    ],
    equations: [
      { title: 'Linear prediction', text: '\\[\\hat y = \\mathbf{w}^\\top\\mathbf{x} + b\\] The prediction is the weighted sum of the input features plus the intercept.', lessonId: 'foundations-math-vectors' },
      { title: 'Mean squared error', text: '\\[\\mathrm{MSE} = \\frac{1}{n}\\sum_{i=1}^{n}(y_i - \\hat y_i)^2\\] Here \\(n\\) is the number of observations, \\(y_i\\) the measurement and \\(\\hat y_i\\) its prediction. The error is in squared measurement units.', lessonId: 'foundations-sup-erm' },
      { title: 'Precision and recall', text: '\\[\\mathrm{Precision}=\\frac{TP}{TP+FP},\\qquad \\mathrm{Recall}=\\frac{TP}{TP+FN}\\] True positives \\(TP\\) are correctly flagged positives, false positives \\(FP\\) are incorrect flags and false negatives \\(FN\\) are missed positives. Each ratio requires a positive denominator.', lessonId: 'foundations-sup-class' },
    ],
  },
  capstone: mlCapstone,
  curriculum,
  glossary,
  equationNotation: aiMlEquationNotation,
  labs,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
