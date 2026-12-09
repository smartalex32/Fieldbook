import { lazy } from 'react';
import { desiredState, placement } from './content/foundations.js';
import { accessAndData, defensiveBoundaries } from './content/boundaries.js';
import { delivery, recovery } from './content/operations.js';
import { assessments, capstone } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

function unit(id, title, lessons) {
  return { id, title, lessons, assessment: assessments[id] };
}

function lab(title, name) {
  return { title, Component: lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module[name] }))) };
}

export default {
  id: 'kubernetes-orchestration',
  title: 'Kubernetes & Orchestration',
  summary: 'Learn to place, deploy and recover container workloads while keeping cluster changes, traffic and data under control.',
  overview: {
    discipline: 'infrastructure',
    difficulty: 'Applied',
    minutes: 413,
    audience: 'STEM professionals and software engineers operating containerised applications on shared infrastructure.',
    objectives: [
      'Trace a desired-state change from the Kubernetes API to a worker and verify its effect on the workload.',
      'Use per-node requests, readiness and rollout budgets to predict placement, release and scaling decisions.',
      'Trace traffic and storage paths and choose defensive boundaries for identities, credentials and workloads.',
      'Rehearse a versioned release and verify service and data recovery at a restricted site.',
    ],
    prerequisites: [
      { label: 'Be ready to distinguish an image from its running process, read an indented configuration, follow a web request by name and port, and work with proportions and small tables.' },
      { label: 'The Cedar cases run entirely in the browser. No Kubernetes installation or account is needed.' },
    ],
  },
  curriculum: [
    {
      id: 'cluster-foundations',
      title: 'Cluster foundations',
      description: 'Follow desired state into a workload and keep placement and deployment within clear budgets.',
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
