import { lazy } from 'react';
import foundations from './foundations.js';
import orchestration from './orchestration.js';
import operations from './operations.js';
import platforms from './platforms.js';
import { glossary } from './glossary.js';

export default {
  id: 'containerization',
  title: 'Containerization',
  summary: 'Learn how containers run, ship and scale, then choose the infrastructure to build and operate them.',
  curriculum: [foundations, orchestration, operations, platforms],
  glossary,
  labs: {
    pull: { title: 'Estimate a registry pull', Component: lazy(() => import('./PullLab.jsx')) },
    placement: { title: 'Place a Pod', Component: lazy(() => import('./PlacementLab.jsx')) },
    rollout: { title: 'Budget a rolling update', Component: lazy(() => import('./RolloutLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
