import { lazy } from 'react';
import { pathsAndDistributions, signals } from './content/foundations.js';
import { operations, serviceLevels, telemetry } from './content/applied.js';
import { deployment, diagnosis } from './content/advanced.js';
import { assessments, capstone } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

function unit(id, title, lessons) {
  return { id, title, lessons, assessment: assessments[id] };
}

const serviceLevelLab = name => lazy(() => import('./labs/ServiceLevelLabs.jsx')
  .then(module => ({ default: module[name] })));

export default {
  id: 'observability-reliability-engineering',
  title: 'Observability & Reliability Engineering',
  summary: 'Instrument a distributed service, measure user-facing reliability and use evidence to diagnose failures, contain overload and verify recovery.',
  overview: {
    discipline: 'infrastructure',
    difficulty: 'Applied',
    minutes: 385,
    audience: 'STEM professionals who can read application code, run a shell command and interpret basic distributions.',
    objectives: [
      'Choose telemetry signals, instruments and dimensions for a user journey.',
      'Correlate metrics, logs and traces across a bounded collection and storage pipeline.',
      'Define service-level measurements, compute error budgets and design an actionable alert.',
      'Diagnose saturation and cascading failures and verify a degraded mode or restore.',
      'Replay five plausible symptoms and justify a reliability decision with matched evidence.',
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Measure the user journey, model the latency distribution and follow a distributed operation.',
      units: [
        unit('signals', 'Observe a service', signals),
        unit('paths-and-distributions', 'Paths and distributions', pathsAndDistributions),
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Collect evidence, specify objectives and respond to overload and data loss.',
      units: [
        unit('telemetry-pipeline', 'Telemetry pipeline', telemetry),
        unit('service-levels', 'Service levels', serviceLevels),
        unit('resilient-operations', 'Resilient operations', operations),
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Diagnose and test reliability across runtimes, deployment conditions and service dependencies.',
      units: [
        unit('diagnostic-practice', 'Diagnostic practice', diagnosis),
        unit('deployment-and-evidence', 'Deploy and verify', deployment),
      ],
    },
  ],
  labs: {
    traces: { title: 'Trace a station reading', Component: lazy(() => import('./labs/TraceLab.jsx')) },
    histograms: { title: 'Explore histogram precision', Component: lazy(() => import('./labs/HistogramLab.jsx')) },
    availability: { title: 'Compare operating and restoration time', Component: serviceLevelLab('AvailabilityLab') },
    objectives: { title: 'Measure a service-level objective', Component: serviceLevelLab('ObjectiveLab') },
    burn: { title: 'Evaluate a paired burn-rate alert', Component: serviceLevelLab('BurnLab') },
    cascade: { title: 'Replay overload and retries', Component: lazy(() => import('./labs/CascadeLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
