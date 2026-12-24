import { lazy } from 'react';
import {
  capstone, integrationAssessment, knowledgeChecks, motionAssessment, navigationAssessment,
  representationAssessment, responseAssessment, stateDesignAssessment, tuningAssessment,
} from './content/assessments.js';
import { practicalControlLessons, responseLessons } from './content/classical.js';
import { motionLessons, representationLessons } from './content/foundations.js';
import { integrationLessons } from './content/integration.js';
import { navigationLessons } from './content/navigation.js';
import { glossary, reference } from './content/reference.js';
import { stateDesignLessons } from './content/state-design.js';
import equationNotation from './content/equation-notation.js';

function unit(id, title, lessons, assessment) {
  return {
    id,
    title,
    assessment,
    lessons: lessons.map(lesson => ({
      ...lesson,
      markdown: true,
      illustration: Boolean(lesson.figureAfter || lesson.conceptFigures),
      knowledgeCheck: knowledgeChecks[lesson.id],
    })),
  };
}

export default {
  id: 'guidance-navigation-control',
  equationNotation,
  defaultLessonId: 'gnc-roles',
  title: 'Guidance, Navigation & Control',
  summary: 'Model how a vehicle moves, estimate where it is from sensors and use feedback to follow a chosen path.',
  overview: {
    discipline: 'robotics-autonomy',
    difficulty: 'Applied',
    minutes: 405,
    audience: 'STEM professionals and software engineers learning feedback and navigation for civil robots, industrial drives and civilian spacecraft attitude.',
    prerequisites: [
      { label: 'Begin with desired motion, measurements and commands. Matrix arithmetic, differential equations and complex numbers enter with the mathematical plant models.' },
    ],
    objectives: [
      'Distinguish guidance, navigation and control and describe a plant with consistent units, frames and timing.',
      'Predict the response and stability of a linear model using transfer functions, state space and frequency response.',
      'Tune a sampled feedback controller and assess constraints, observability and estimator limitations.',
      'Compare state feedback, linear quadratic regulation and model predictive control for civilian plants.',
      'Propagate and correct a navigation estimate and use it in a reproducible tracking and verification exercise.',
    ],
  },
  curriculum: [
    {
      id: 'plant-and-feedback-foundations',
      title: 'Plant and Feedback Foundations',
      description: 'Identify the signals in the loop and represent the plant from forces to state updates.',
      units: [
        unit('motion-models', 'Motion and models', motionLessons, motionAssessment),
        unit('feedback-representations', 'Feedback representations', representationLessons, representationAssessment),
      ],
    },
    {
      id: 'analysis-and-controller-design',
      title: 'Analysis and Controller Design',
      description: 'Read response and stability evidence, then choose a practical feedback design.',
      units: [
        unit('response-stability', 'Response and stability', responseLessons, responseAssessment),
        unit('practical-feedback', 'Practical feedback', practicalControlLessons, tuningAssessment),
        unit('state-based-design', 'State-based design', stateDesignLessons, stateDesignAssessment),
      ],
    },
    {
      id: 'navigation-and-integration',
      title: 'Navigation and Integration',
      description: 'Estimate where a civil robot is, track its reference and test how well it performs.',
      units: [
        unit('navigation', 'Navigation', navigationLessons, navigationAssessment),
        unit('civil-mobile-robotics', 'Civil mobile robotics', integrationLessons, integrationAssessment),
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  labs: {
    'frame-velocity': { title: 'Turn one motion into map speeds', Component: lazy(() => import('./labs/FrameLab.jsx')) },
    'cart-force': { title: 'Push a cart to a steady speed', Component: lazy(() => import('./labs/CartForceLab.jsx')) },
    'loop-gain': { title: 'Hold a conveyor at its speed', Component: lazy(() => import('./labs/ConveyorLab.jsx')) },
    'local-slope': { title: 'Replace a curve with a line', Component: lazy(() => import('./labs/SlopeLab.jsx')) },
    'feedback-step-bode': { title: 'Explore feedback response', Component: lazy(() => import('./labs/Feedback.jsx')) },
    'pole-modes': { title: 'Move a pole and watch the motion', Component: lazy(() => import('./labs/ModeLab.jsx')) },
    'pid-terms': { title: 'Build a command from three terms', Component: lazy(() => import('./labs/PidLab.jsx')) },
    'pid-tuning-stability': { title: 'Tune a sampled loop under limits', Component: lazy(() => import('./labs/Tuning.jsx')) },
    'place-poles': { title: 'Bring a carriage home', Component: lazy(() => import('./labs/PolesLab.jsx')) },
    'effort-price': { title: 'Find the cheapest gain', Component: lazy(() => import('./labs/EffortLab.jsx')) },
    'receding-horizon': { title: 'Plan, move and plan again', Component: lazy(() => import('./labs/FeederLab.jsx')) },
    'drift-and-fix': { title: 'Watch a small bias grow', Component: lazy(() => import('./labs/DriftLab.jsx')) },
    'navigation-uncertainty': { title: 'Predict uncertainty through a fix outage', Component: lazy(() => import('./labs/Navigation.jsx')) },
    'pure-pursuit': { title: 'Follow an aisle round a corner', Component: lazy(() => import('./labs/PursuitLab.jsx')) },
    'wheel-limits': { title: 'Keep the curve within wheel limits', Component: lazy(() => import('./labs/WheelLimitsLab.jsx')) },
    'inspection-replay': { title: 'Replay the inspection run', Component: lazy(() => import('./labs/ReplayLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
