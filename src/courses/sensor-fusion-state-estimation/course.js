import { lazy } from 'react';
import {
  capstone, evidenceAssessment, filteringAssessment, nonlinearAssessment,
  stateAssessment, staticAssessment, streamsAssessment,
} from './content/assessments.js';
import {
  bayesianEstimation, covarianceAndEllipses, framesAndTransforms,
  stateAndMeasurements, weightedLeastSquares,
} from './content/foundations.js';
import {
  fusionArchitectures, kalmanFilter, measurementAssociation, measurementTiming, recursiveEstimation,
} from './content/applied.js';
import {
  estimatorConsistency, extendedKalmanFilter, particleFilter, unscentedKalmanFilter,
} from './content/advanced.js';
import { glossary, reference } from './content/reference.js';

export default {
  id: 'sensor-fusion-state-estimation',
  title: 'Sensor Fusion & State Estimation',
  summary: 'Learn to combine noisy observations into timed estimates of motion and test what their reported uncertainty describes.',
  overview: {
    discipline: 'sensors',
    difficulty: 'Foundations',
    minutes: 282,
    audience: 'STEM professionals and software engineers working with civil sensor measurements and tracking data.',
    prerequisites: [
      { label: 'Start with vectors, matrix multiplication, introductory probability and algebra.' },
      { label: 'Refresh derivatives and Gaussian moments for nonlinear estimation. Basic array programming helps with the capstone.' },
      { label: 'Familiarity with sample timing and correlation helps when diagnosing measurement streams.' },
    ],
    objectives: [
      'Specify state, coordinate frame, acquisition epoch and measurement covariance at a sensor boundary.',
      'Calculate static and timed estimates using weighted observations and recursive filtering.',
      'Choose a fusion and association policy that accounts for shared evidence and missing information.',
      'Compare nonlinear filtering approximations and build a reproducible consistency evidence record.',
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Describe observations in space and time and combine same-epoch evidence.',
      units: [
        { id: 'states-frames-uncertainty', title: 'States, frames and uncertainty', assessment: stateAssessment, lessons: [stateAndMeasurements, framesAndTransforms, covarianceAndEllipses] },
        { id: 'same-epoch-estimation', title: 'Same-epoch estimation', assessment: staticAssessment, lessons: [bayesianEstimation, weightedLeastSquares] },
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Estimate a moving state and manage measurements across sensor streams.',
      units: [
        { id: 'moving-state', title: 'Filtering a moving state', assessment: filteringAssessment, lessons: [recursiveEstimation, kalmanFilter, measurementTiming] },
        { id: 'measurement-streams', title: 'Combining measurement streams', assessment: streamsAssessment, lessons: [fusionArchitectures, measurementAssociation] },
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Compare nonlinear approximations and assess estimator consistency.',
      units: [
        { id: 'nonlinear-estimation', title: 'Nonlinear filters', assessment: nonlinearAssessment, lessons: [extendedKalmanFilter, unscentedKalmanFilter, particleFilter] },
        { id: 'estimator-evidence', title: 'Estimator evidence', assessment: evidenceAssessment, lessons: [estimatorConsistency] },
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'covariance-ellipse': { title: 'Rotate a covariance ellipse', Component: lazy(() => import('./labs/CovarianceLab.jsx')) },
    'cart-trajectory': { title: 'Follow a survey cart', Component: lazy(() => import('./labs/TrajectoryLab.jsx')) },
    'nonlinear-comparison': { title: 'Compare nonlinear updates', Component: lazy(() => import('./labs/NonlinearLab.jsx')) },
  },
};
