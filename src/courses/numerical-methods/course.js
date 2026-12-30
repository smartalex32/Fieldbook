import { lazy } from 'react';
import { errorLessons, rootLessons } from './content/foundations.js';
import { linearLessons } from './content/linear.js';
import { approximationLessons } from './content/approximation.js';
import { dynamicsLessons } from './content/dynamics.js';
import { advancedLessons } from './content/advanced.js';
import {
  advancedAssessment, approximationAssessment, capstone, errorAssessment,
  knowledgeChecks, linearAssessment, rootAssessment, timeAssessment,
} from './content/assessments.js';
import { glossary, reference } from './content/reference.js';
import equationNotation from './content/equation-notation.js';

function readingLessons(lessons) {
  return lessons.map(lesson => ({ ...lesson, illustration: Boolean(lesson.figureAfter), markdown: true, knowledgeCheck: knowledgeChecks[lesson.id] }));
}

export default {
  id: 'numerical-methods',
  equationNotation,
  title: 'Numerical Methods',
  summary: 'Choose ways to approximate engineering calculations. Check how much the answer changes when you refine the calculation.',
  overview: {
    discipline: 'applied-mathematics',
    difficulty: 'Foundations',
    minutes: 310,
    audience: 'STEM professionals and software engineers who need to compute and verify results from equations, sampled signals and simulations.',
    prerequisites: [
      { label: 'The worked examples and browser labs can be followed by hand. Read loops for solver pseudocode and write functions and loops for the independent implementation and capstone.' },
    ],
    objectives: [
      'Distinguish roundoff, truncation and discretization error and predict how conditioning affects their propagation.',
      'Select a root or linear solver and relate stopping evidence to the accuracy of the solution.',
      'Interpolate or fit data and choose differentiation and quadrature rules from the available samples.',
      'Select a time integrator, interpret stiffness and compare common spatial discretizations.',
      'Document a reproducible refinement study and separate numerical verification from physical validation.',
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Represent numbers, separate errors and solve a scalar equation with a meaningful bound.',
      units: [
        { id: 'numerical-error', title: 'Numerical error', lessons: readingLessons(errorLessons), assessment: errorAssessment },
        { id: 'root-solvers', title: 'Root solvers', lessons: readingLessons(rootLessons), assessment: rootAssessment },
      ],
    },
    {
      id: 'applied-methods',
      title: 'Applied Methods',
      description: 'Solve coupled equations and recover engineering quantities from discrete observations.',
      units: [
        { id: 'linear-solvers', title: 'Linear solvers', lessons: readingLessons(linearLessons), assessment: linearAssessment },
        { id: 'approximation-and-calculus', title: 'Approximation and calculus', lessons: readingLessons(approximationLessons), assessment: approximationAssessment },
      ],
    },
    {
      id: 'advanced-practice',
      title: 'Advanced Practice',
      description: 'Choose time and space discretizations, optimize a model and verify an engineering result.',
      units: [
        { id: 'time-integration', title: 'Time integration', lessons: readingLessons(dynamicsLessons), assessment: timeAssessment },
        { id: 'engineering-verification', title: 'Engineering computation and verification', lessons: readingLessons(advancedLessons), assessment: advancedAssessment },
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  labs: {
    'clock-spacing': { title: 'Add one second to a long count', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'trapezia': { title: 'Refine the flow estimate', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'local-budget': { title: 'Try a step against its allowance', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'offset-steps': { title: 'Follow four adjustments', Component: lazy(() => import('./labs/Experiment.jsx')) },
    'root-comparison': { title: 'Compare bisection, Newton and secant', Component: lazy(() => import('./labs/Roots.jsx')) },
    'linear-convergence': { title: 'Compare residual and solution error', Component: lazy(() => import('./labs/Linear.jsx')) },
    'interpolation-comparison': { title: 'Inspect interpolation between samples', Component: lazy(() => import('./labs/Interpolation.jsx')) },
    'difference-error': { title: 'Explore the derivative error curve', Component: lazy(() => import('./labs/Differences.jsx')) },
    'ode-comparison': { title: 'Compare time integrators on a decay', Component: lazy(() => import('./labs/Decay.jsx')) },
    'diffusion-refinement': { title: 'Refine an explicit heat calculation', Component: lazy(() => import('./labs/Diffusion.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
