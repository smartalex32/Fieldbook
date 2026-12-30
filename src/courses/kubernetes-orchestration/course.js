import { illustrated } from './content/placements.js';
import { lazy } from 'react';
import { desiredState, placement } from './content/foundations.js';
import { accessAndData, defensiveBoundaries } from './content/boundaries.js';
import { delivery, recovery } from './content/operations.js';
import { assessments, capstone } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

function unit(id, title, lessons) {
  return { id, title, lessons: lessons.map(illustrated), assessment: assessments[id] };
}

function lab(title, name) {
  return { title, Component: lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module[name] }))) };
}

export default {
  id: 'kubernetes-orchestration',
  title: 'Kubernetes & Orchestration',
  summary: 'Learn how Kubernetes chooses where containers run, sends requests to them and keeps their data available through updates and failures.',
  overview: {
    discipline: 'cloud-devops',
    difficulty: 'Applied',
    minutes: 413,
    audience: 'STEM professionals and software engineers operating containerised applications on shared infrastructure.',
    objectives: [
      'Trace a change from the Kubernetes application programming interface (API) to a worker machine and check what happens to the running workload.',
      'Check which machines have room for a new copy. Predict how many copies are needed as demand changes and how many can serve requests during an update.',
      'Follow requests and storage through the cluster and choose which workloads can access each resource.',
      'Rehearse a release while the site is offline. Verify that people can reach the service after a failure and check which data you recovered.',
    ],
    prerequisites: [
      { label: 'Required preparation', note: 'Tell a container image from a running process, read an indented configuration file, follow a web request by name and port, and read small tables and proportions.' },
      { label: 'The Cedar cases run entirely in the browser. No Kubernetes installation or account is needed.' },
    ],
  },
  curriculum: [
    {
      id: 'cluster-foundations',
      title: 'Cluster foundations',
      description: 'Describe what should run, then check where it fits and how many copies can stay available during an update.',
      units: [
        unit('desired-state', 'Desired state and workloads', desiredState),
        unit('placement-and-change', 'Placement and change', placement),
      ],
    },
    {
      id: 'workload-boundaries',
      title: 'Workload boundaries',
      description: 'Keep routes and data stable and give each workload the access it needs.',
      units: [
        unit('access-and-data', 'Access and data', accessAndData),
        unit('defensive-boundaries', 'Configuration and defence', defensiveBoundaries),
      ],
    },
    {
      id: 'production-operation',
      title: 'Production operation',
      description: 'Review changes, diagnose stalled work and rehearse recovery at a constrained site.',
      units: [
        unit('delivery-and-extensions', 'Delivery and extensions', delivery),
        unit('recovery-and-site', 'Recovery and site constraints', recovery),
      ],
    },
  ],
  labs: {
    'match-set': lab('Match Pod labels', 'Match'),
    'booked-room': lab('Compare bookings with use', 'Room'),
    'cedar-ratio': lab('Scale three readers', 'Ratio'),
    'claim-location': lab('Place a reader beside its data', 'Claim'),
    'rotation-count': lab('Test the new grant', 'Grants'),
    'policy-intersection': lab('Check both network gates', 'Policy'),
    'count-owner': lab('Compare two writers', 'Ownership'),
    'replay-backup': lab('Resume a backup', 'Retry'),
    'sync-health': lab('Compare sync with health', 'Health'),
    'rack-fault': lab('Lose a rack', 'Quorum'),
    'cedar-decision': lab('Review the Cedar evidence', 'Decision'),
    reconciliation: lab('Follow a replica request', 'ReconciliationLab'),
    scheduling: lab('Place a Cedar Pod', 'SchedulingLab'),
    rollout: lab('Step a rolling deployment', 'RolloutLab'),
    network: lab('Trace a Cedar request', 'NetworkLab'),
    recovery: lab('Rehearse failure recovery', 'RecoveryLab'),
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
