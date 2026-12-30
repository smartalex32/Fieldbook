import { lazy } from 'react';
import foundations from './foundations.js';
import orchestration from './orchestration.js';
import operations from './operations.js';
import platforms from './platforms.js';
import { pagesLocalAssessment, pagesCapstone } from './assessments.js';
import equationNotation from './equation-notation.js';
import { glossary } from './glossary.js';

export default {
  id: 'containerization',
  title: 'Containerization',
  summary: 'Learn how containers run, ship and scale, then choose the infrastructure to build and operate them.',
  overview: {
    discipline: 'cloud-devops',
    difficulty: 'Applied',
    minutes: 510,
    audience:
      'Developers and platform engineers packaging an application and planning its deployment and operation.',
    objectives: [
      'Build and inspect a container image, then run connected services with persistent data.',
      'Reason about placement, readiness and capacity during an update.',
      'Choose a delivery and recovery model with observable evidence.',
    ],
    prerequisites: [
      {
        label:
          'Be ready to read a command with arguments, follow a Hypertext Transfer Protocol (HTTP) request and response, and recognise a service port such as 8080. Linux and Computer Networking are optional background.',
      },
      {
        label: 'Optional security refresher: network and system primer',
        courseId: 'security-plus',
        lessonId: 'network-and-system-primer',
      },
      {
        label:
          'For optional exercises, use a running Docker Engine and shell for the container and image commands, plus Docker Compose and curl for the local Pages stack. Applying the Kubernetes manifest requires kubectl and access to a cluster such as kind or minikube. In-page labs and supplied traces run in the browser.',
      },
    ],
  },
  reference: {
    sheet: [
      {
        title: 'Check host and service paths',
        text: 'A localhost request checks a published port. An in-stack request checks name resolution and the internal service path.',
        lessonId: 'compose-a-stack',
      },
      {
        title: 'Collect release evidence',
        text: 'Track the image digest, rollout readiness, application response and recovery evidence.',
        lessonId: 'choose-a-stack',
      },
    ],
  },
  capstone: pagesCapstone,
  equationNotation,
  curriculum: [
    {
      ...foundations,
      units: foundations.units.map((unit) =>
        unit.id === 'local-applications' ? { ...unit, assessment: pagesLocalAssessment } : unit,
      ),
    },
    orchestration,
    operations,
    platforms,
  ],
  glossary,
  labs: {
    'release-evidence': {
      title: 'Match records to a release',
      Component: lazy(() => import('./PlatformLabs.jsx').then((m) => ({ default: m.TrustLab }))),
    },
    'drift-replay': {
      title: 'Check a manual change',
      Component: lazy(() => import('./PlatformLabs.jsx').then((m) => ({ default: m.DriftLab }))),
    },
    'retry-count': {
      title: 'Count possible repeat calls',
      Component: lazy(() => import('./PlatformLabs.jsx').then((m) => ({ default: m.RetryLab }))),
    },
    'restore-check': {
      title: 'Compare both recovery targets',
      Component: lazy(() => import('./PlatformLabs.jsx').then((m) => ({ default: m.RestoreLab }))),
    },
    'first-view': {
      title: 'Time the first request',
      Component: lazy(() => import('./PlatformLabs.jsx').then((m) => ({ default: m.ColdLab }))),
    },
    'renderer-queue': {
      title: 'Drain the rendering queue',
      Component: lazy(() => import('./PlatformLabs.jsx').then((m) => ({ default: m.QueueLab }))),
    },
    'probe-gate': {
      title: 'Follow repeated health checks',
      Component: lazy(() => import('./ClusterLabs.jsx').then((m) => ({ default: m.ProbeLab }))),
    },
    'packed-node': {
      title: 'Fit complete Pods on one node',
      Component: lazy(() => import('./ClusterLabs.jsx').then((m) => ({ default: m.PackingLab }))),
    },
    'batch-waves': {
      title: 'Schedule parallel conversions',
      Component: lazy(() => import('./ClusterLabs.jsx').then((m) => ({ default: m.WavesLab }))),
    },
    'read-settings': {
      title: 'Follow a setting into Pages',
      Component: lazy(() => import('./ClusterLabs.jsx').then((m) => ({ default: m.SettingsLab }))),
    },
    'endpoint-choice': {
      title: 'Filter destinations for Pages',
      Component: lazy(() => import('./ClusterLabs.jsx').then((m) => ({ default: m.ServiceLab }))),
    },
    'scaling-preview': {
      title: 'Check a scaling suggestion',
      Component: lazy(() => import('./ClusterLabs.jsx').then((m) => ({ default: m.ScaleLab }))),
    },
    'drain-window': {
      title: 'Finish a request before shutdown',
      Component: lazy(() => import('./LocalLabs.jsx').then((m) => ({ default: m.DrainLab }))),
    },
    'layer-view': {
      title: 'Hide a folder or leave it out',
      Component: lazy(() => import('./LocalLabs.jsx').then((m) => ({ default: m.LayerLab }))),
    },
    'cache-boundary': {
      title: 'Find the first changed input',
      Component: lazy(() => import('./LocalLabs.jsx').then((m) => ({ default: m.CacheLab }))),
    },
    'tunnel-budget': {
      title: 'Fit a packet inside the tunnel',
      Component: lazy(() => import('./LocalLabs.jsx').then((m) => ({ default: m.TunnelLab }))),
    },
    'file-lifetime': {
      title: 'Follow four saved markers',
      Component: lazy(() => import('./LocalLabs.jsx').then((m) => ({ default: m.FileLab }))),
    },
    pull: { title: 'Estimate a registry pull', Component: lazy(() => import('./PullLab.jsx')) },
    placement: { title: 'Place a Pod', Component: lazy(() => import('./PlacementLab.jsx')) },
    rollout: { title: 'Budget a rolling update', Component: lazy(() => import('./RolloutLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
