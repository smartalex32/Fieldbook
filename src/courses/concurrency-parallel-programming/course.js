import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { execution, synchronisation } from './content/foundations.js';
import { asynchronous, decomposition } from './content/architectures.js';
import { acceleration, memory } from './content/hardware.js';
import {
  accelerationReview, asynchronousReview, capstone, decompositionReview,
  executionReview, memoryReview, synchronisationReview,
} from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

const curriculum = [
  {
    id: 'foundations', title: 'Execution and coordination',
    description: 'Trace scheduling decisions and protect shared program state.',
    units: [
      { id: 'execution-and-scaling', title: 'Execution and scaling', lessons: execution, assessment: executionReview },
      { id: 'shared-state', title: 'Shared state and synchronisation', lessons: synchronisation, assessment: synchronisationReview },
    ],
  },
  {
    id: 'applied', title: 'Concurrent architectures',
    description: 'Bound a telemetry pipeline and decide where independent work should execute.',
    units: [
      { id: 'asynchronous-architectures', title: 'Bounded asynchronous architectures', lessons: asynchronous, assessment: asynchronousReview },
      { id: 'parallel-decomposition', title: 'Runtime and parallel decomposition', lessons: decomposition, assessment: decompositionReview },
    ],
  },
  {
    id: 'advanced', title: 'Hardware and evidence',
    description: 'Reason about cache lines, language guarantees and accelerator costs, then build a reproducible case for the result.',
    units: [
      { id: 'hardware-memory', title: 'Memory, visibility and progress', lessons: memory, assessment: memoryReview },
      { id: 'acceleration-and-evidence', title: 'Acceleration and evidence', lessons: acceleration, assessment: accelerationReview },
    ],
  },
];

const minutes = curriculum.flatMap(group => group.units).flatMap(unit => unit.lessons)
  .reduce((sum, lesson) => sum + lesson.minutes, 135);

export default {
  id: 'concurrency-parallel-programming',
  title: 'Concurrency & Parallel Programming',
  summary: 'Learn how programs do work at the same time, keep shared data consistent and measure when more cores make a job faster.',
  overview: {
    discipline: 'software-development',
    difficulty: 'Applied',
    minutes,
    audience: 'Software developers and STEM professionals building responsive interfaces, backend pipelines or numerical simulations.',
    objectives: [
      'Trace work through OS schedulers and event loops, and distinguish concurrency, parallelism and asynchronous completion.',
      'Preserve shared-state invariants and diagnose lost updates, deadlock, starvation and weak publication.',
      'Design bounded pipelines with observable cancellation and explicit ownership.',
      'Choose a parallel decomposition and validate performance and correctness with matched baselines and reproducible schedules.',
    ],
    prerequisites: [
      { label: 'Follow functions, collections and changes to shared state in one language. Pseudocode and traces explain the core ideas before examples in different languages.' },
      { label: 'Use ratios and elementary algebra. The first unit introduces process and thread concepts. Linux and Numerical Methods are optional background.' },
      { label: 'Optional for runnable examples: a terminal with Java 21, Node, Python 3.11+ or a C++20 compiler.' },
    ],
  },
  equationNotation,
  curriculum,
  glossary,
  reference,
  capstone,
  labs: {
    'execution-timeline': { title: 'Trace CPU and I/O work', Component: lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module.ExecutionLab }))) },
    scaling: { title: 'Explore scaling and occupancy', Component: lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module.ScalingLab }))) },
    interleavings: { title: 'Choose an interleaving', Component: lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module.InterleavingLab }))) },
    queue: { title: 'Bound an observation queue', Component: lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module.QueueLab }))) },
    'event-loop': { title: 'Step a browser event loop', Component: lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module.EventLoopLab }))) },
    'cache-layout': { title: 'Compare two counter layouts', Component: lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module.CacheLab }))) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
