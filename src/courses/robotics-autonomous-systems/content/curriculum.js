import { bodies, geometry } from './foundations.js';
import { motion, estimation } from './applied.js';
import { navigation } from './navigation.js';
import { operations } from './operations.js';
import { checks } from './assessments.js';

export const curriculum = [
  {
    id: 'foundations', title: 'Foundations',
    description: 'Describe robot bodies and compute the geometry of their observations and tools.',
    units: [
      { id: 'robot-bodies', title: 'Robot bodies and measurements', lessons: bodies, assessment: checks.bodies },
      { id: 'manipulator-geometry', title: 'Manipulator geometry', lessons: geometry, assessment: checks.geometry },
    ],
  },
  {
    id: 'applied', title: 'Applied',
    description: 'Model and control robot motion, then estimate a changing state from imperfect measurements.',
    units: [
      { id: 'motion-feedback', title: 'Motion and feedback', lessons: motion, assessment: checks.motion },
      { id: 'perception-mapping', title: 'Perception, estimation and maps', lessons: estimation, assessment: checks.estimation },
    ],
  },
  {
    id: 'advanced', title: 'Advanced',
    description: 'Plan collision-aware motion and justify an autonomous mission’s behaviour and evidence.',
    units: [
      { id: 'route-feasibility', title: 'Collision-aware navigation', lessons: navigation, assessment: checks.navigation },
      { id: 'operation-evidence', title: 'Autonomy and operational evidence', lessons: operations, assessment: checks.operations },
    ],
  },
];
