import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { definePerformance, diagnoseProfiles } from './content/foundations.js';
import { manageConcurrency, optimiseData, reduceWork } from './content/applied.js';
import { interactiveRuntimes, loadAndRelease } from './content/advanced.js';
import { capstone, unitAssessment } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

function unit(id, title, lessons) {
  return { id, title, lessons, assessment: unitAssessment(id) };
}

export default {
  id: 'software-performance-engineering',
  title: 'Software Performance Engineering',
  summary: 'Set performance targets, find what slows an application down and measure whether a change helps under a realistic workload.',
  overview: {
    discipline: 'software-development',
    difficulty: 'Applied',
    minutes: 565,
    audience: 'STEM professionals learning to diagnose and verify application performance, including engineers new to benchmarking or capacity testing.',
    prerequisites: [
      { label: 'Required preparation — follow a short function, convert milliseconds to seconds, compare counts per second and sort a small sample. Be ready to count offered requests separately from successful responses. The opening lessons work through these measures.' },
    ],
    objectives: [
      'Write a workload-specific latency, throughput and correctness contract.',
      'Design a representative baseline and use paired runs to quantify a change.',
      'Use profiles and traces to distinguish execution, allocation, waiting and contention.',
      'Optimise a code path, query, cache or frontend interaction while preserving results.',
      'Evaluate capacity and regressions and document a reproducible release decision.',
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'foundations', title: 'Foundations',
      description: 'State the requirement and produce evidence about where time and memory go.',
      units: [
        unit('define-performance', 'Define performance', definePerformance),
        unit('diagnose-profiles', 'Diagnose with profiles', diagnoseProfiles),
      ],
    },
    {
      id: 'applied', title: 'Applied',
      description: 'Reduce application work and control waiting, contention and data access.',
      units: [
        unit('reduce-work', 'Reduce the work', reduceWork),
        unit('manage-concurrency', 'Manage concurrency', manageConcurrency),
        unit('optimise-data', 'Optimise the data path', optimiseData),
      ],
    },
    {
      id: 'advanced', title: 'Advanced',
      description: 'Diagnose runtime and user-facing performance and make capacity and release decisions.',
      units: [
        unit('interactive-runtimes', 'Optimise interactive runtimes', interactiveRuntimes),
        unit('load-and-release', 'Load and release', loadAndRelease),
      ],
    },
  ],
  labs: {
    'flame-graph': { title: 'Explore the flame graph and call paths', Component: lazy(() => import('./labs/ProfileLabs.jsx').then(module => ({ default: module.FlameLab }))) },
    memory: { title: 'Compare allocation and retained memory', Component: lazy(() => import('./labs/ProfileLabs.jsx').then(module => ({ default: module.MemoryLab }))) },
    locality: { title: 'Walk through a table in two directions', Component: lazy(() => import('./labs/ProfileLabs.jsx').then(module => ({ default: module.LocalityLab }))) },
    codec: { title: 'Compress or send as it is', Component: lazy(() => import('./labs/ProfileLabs.jsx').then(module => ({ default: module.CodecLab }))) },
    'event-loop': { title: 'Keep the event loop free', Component: lazy(() => import('./labs/WaitingLabs.jsx').then(module => ({ default: module.EventLoopLab }))) },
    lock: { title: 'Add workers to a shared lock', Component: lazy(() => import('./labs/WaitingLabs.jsx').then(module => ({ default: module.LockLab }))) },
    queue: { title: 'Explore tails in a bounded queue', Component: lazy(() => import('./labs/WaitingLabs.jsx').then(module => ({ default: module.QueueLab }))) },
    cache: { title: 'Replay reads before and after invalidation', Component: lazy(() => import('./labs/WaitingLabs.jsx').then(module => ({ default: module.CacheLab }))) },
    load: { title: 'Raise the load on one worker', Component: lazy(() => import('./labs/LoadLabs.jsx').then(module => ({ default: module.LoadLab }))) },
    gate: { title: 'Test a release rule against noise', Component: lazy(() => import('./labs/LoadLabs.jsx').then(module => ({ default: module.GateLab }))) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
