import { lazy } from 'react';
import { reviews, capstone } from './content/assessments.js';
import { discovery, behaviour } from './content/understand.js';
import { strategy, coexistence } from './content/change.js';
import { toolchain } from './content/toolchain.js';
import { release } from './content/release.js';
import { glossary, reference } from './content/reference.js';

const curriculum = [
  {
    id: 'understand',
    title: 'Understand the existing system',
    description: 'Recover dependencies and establish the behaviour an increment must preserve.',
    units: [
      { id: 'discovery', title: 'Discover the existing system', lessons: discovery, assessment: reviews.discovery },
      { id: 'behaviour', title: 'Preserve behaviour', lessons: behaviour, assessment: reviews.behaviour },
    ],
  },
  {
    id: 'change',
    title: 'Change one boundary at a time',
    description: 'Design incremental routes, compatible interfaces, data movement and frontend overlap.',
    units: [
      { id: 'strategy', title: 'Design the migration', lessons: strategy, assessment: reviews.strategy },
      { id: 'coexistence', title: 'Handle overlap', lessons: coexistence, assessment: reviews.coexistence },
    ],
  },
  {
    id: 'deliver',
    title: 'Upgrade, switch and retire',
    description: 'Verify language and runtime changes, then manage live cutover and recovery.',
    units: [
      { id: 'toolchain', title: 'Change the toolchain', lessons: toolchain, assessment: reviews.toolchain },
      { id: 'release', title: 'Control release and retirement', lessons: release, assessment: reviews.release },
    ],
  },
];

export default {
  id: 'software-modernization',
  title: 'Software Modernization',
  summary: 'Learn how to recover the architecture of a live system, migrate it in steps and use evidence to switch, recover and retire earlier software.',
  overview: {
    discipline: 'software',
    difficulty: 'Applied',
    minutes: curriculum.flatMap(group => group.units).flatMap(unit => unit.lessons)
      .reduce((total, lesson) => total + lesson.minutes, 85),
    audience: 'STEM professionals and software developers who can read a short function and want to evolve an existing service safely.',
    prerequisites: [
      { label: 'Required preparation · Trace inputs and outputs in one language, read tables and simple percentages, and follow a build or release in source control.' },
      { label: 'Optional refresher · Decompose by responsibility and change', courseId: 'software-architecture-system-design', lessonId: 'modules-and-dependencies', note: 'Refresh how software modules depend on each other before recovering an existing architecture.' },
      { label: 'Optional refresher · Equivalence partitions and boundaries', courseId: 'software-testing-quality-engineering', lessonId: 'partitions-boundaries', note: 'Refresh how to choose representative inputs and boundary values before recording earlier behaviour.' },
      { label: 'Optional refresher · Choose a rollout that can recover', courseId: 'devsecops-ci-cd', lessonId: 'deployment-recovery', note: 'Refresh rollout and recovery strategies before planning a cutover with live data.' },
    ],
    objectives: [
      'Recover a dependency map and choose a bounded modernisation increment.',
      'Capture current behaviour and verify observable contracts and effects in Java and JavaScript/TypeScript.',
      'Sequence API, data, frontend and runtime changes through a period of coexistence.',
      'Apply cutover, recovery and retirement criteria using reconciled evidence.',
    ],
  },
  curriculum,
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'notice-data': {
      title: 'Notice Data',
      Component: lazy(() => import('./labs/NoticeData.jsx')),
    },
    'workshop-cutover': {
      title: 'Workshop Cutover',
      Component: lazy(() => import('./labs/WorkshopCutover.jsx')),
    },
  },
};
