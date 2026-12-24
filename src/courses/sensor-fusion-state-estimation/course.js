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
import {
  believableUncertainty, framesAndSpread, nonlinearShapes, observationsAndEstimates, predictAndCorrect, sameTimeEvidence, streamsAndOrigins,
} from './content/introductions.js';
import { glossary, reference } from './content/reference.js';
import equationNotation from './content/equation-notation.js';

export default {
  id: 'sensor-fusion-state-estimation',
  equationNotation,
  title: 'Sensor Fusion & State Estimation',
  defaultLessonId: 'state-and-measurements',
  summary: 'Combine sensor readings to estimate how something is moving. Check how much confidence to place in the estimate.',
  overview: {
    discipline: 'robotics-autonomy',
    difficulty: 'Advanced',
    minutes: 326,
    audience: 'Learners with engineering maths and probability who want to combine civil sensor measurements and evaluate estimated motion.',
    prerequisites: [
      { label: 'Begin with the measurement story and school algebra. The numerical lessons build on the preparation below. The capstone uses basic array calculations.' },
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
        { id: 'states-frames-uncertainty', title: 'States, frames and uncertainty', assessment: stateAssessment, lessons: [observationsAndEstimates, framesAndSpread, stateAndMeasurements, framesAndTransforms, covarianceAndEllipses] },
        { id: 'same-epoch-estimation', title: 'Same-epoch estimation', assessment: staticAssessment, lessons: [sameTimeEvidence, bayesianEstimation, weightedLeastSquares] },
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Estimate a moving state and manage measurements across sensor streams.',
      units: [
        { id: 'moving-state', title: 'Filtering a moving state', assessment: filteringAssessment, lessons: [predictAndCorrect, recursiveEstimation, kalmanFilter, measurementTiming] },
        { id: 'measurement-streams', title: 'Combining measurement streams', assessment: streamsAssessment, lessons: [streamsAndOrigins, fusionArchitectures, measurementAssociation] },
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Compare nonlinear approximations and assess estimator consistency.',
      units: [
        { id: 'nonlinear-estimation', title: 'Nonlinear filters', assessment: nonlinearAssessment, lessons: [nonlinearShapes, extendedKalmanFilter, unscentedKalmanFilter, particleFilter] },
        { id: 'estimator-evidence', title: 'Estimator evidence', assessment: evidenceAssessment, lessons: [believableUncertainty, estimatorConsistency] },
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'map-a-reading': { title: 'Put a reading on the map', Component: lazy(() => import('./labs/FrameLab.jsx')) },
    'covariance-ellipse': { title: 'Rotate a covariance ellipse', Component: lazy(() => import('./labs/CovarianceLab.jsx')) },
    'two-bays': { title: 'Weigh a label against habit', Component: lazy(() => import('./labs/BaysLab.jsx')) },
    'weighted-fit': { title: 'Fit two uneven readings', Component: lazy(() => import('./labs/FitLab.jsx')) },
    'motion-prediction': { title: 'Let doubt grow while you wait', Component: lazy(() => import('./labs/PredictLab.jsx')) },
    'kalman-correction': { title: 'Correct with one reading', Component: lazy(() => import('./labs/KalmanLab.jsx')) },
    'cart-trajectory': { title: 'Follow a survey cart', Component: lazy(() => import('./labs/TrajectoryLab.jsx')) },
    'shared-evidence': { title: 'Combine two linked estimates', Component: lazy(() => import('./labs/SharedLab.jsx')) },
    'match-readings': { title: 'Match readings to carts', Component: lazy(() => import('./labs/MatchLab.jsx')) },
    'nonlinear-comparison': { title: 'Compare nonlinear updates', Component: lazy(() => import('./labs/NonlinearLab.jsx')) },
  },
};
