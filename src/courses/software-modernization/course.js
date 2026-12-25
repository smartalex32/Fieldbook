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
  summary: 'Learn how to find out how an existing service works, replace it one part at a time and verify that people can still do their work.',
  overview: {
    discipline: 'software-development',
    difficulty: 'Applied',
    minutes: curriculum.flatMap(group => group.units).flatMap(unit => unit.lessons)
      .reduce((total, lesson) => total + lesson.minutes, 85),
    audience: 'STEM professionals and software developers who can read a short function and want to evolve an existing service safely.',
    prerequisites: [{ label: 'Required preparation', note: 'Trace a function’s inputs and outputs in one programming language, read tables and percentages, and find the version used for a build or release in source control.' }],
    objectives: [
      'Map which parts of a system rely on each other and choose one change you can check on its own.',
      'Use Java, JavaScript and TypeScript examples to compare what programs return and what they change.',
      'Plan changes to the application programming interface (API), stored data, screens and runtime while old and new versions run together.',
      'Use the results to decide when to switch to the new version, recover from a failure and remove the old version.',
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
    'impact-map': { title: 'Find everyone a change can reach', Component: lazy(() => import('./labs/ImpactLabs.jsx').then(m => ({ default: m.ImpactMap }))) },
    'debt-break-even': { title: 'When does the work pay for itself?', Component: lazy(() => import('./labs/ImpactLabs.jsx').then(m => ({ default: m.DebtBreakEven }))) },
    'baseline-cases': { title: 'Choose cases that notice a fault', Component: lazy(() => import('./labs/ImpactLabs.jsx').then(m => ({ default: m.BaselineCases }))) },
    'route-share': { title: 'Move traffic route by route', Component: lazy(() => import('./labs/RouteLabs.jsx').then(m => ({ default: m.RouteShare }))) },
    'version-pairs': { title: 'Which versions meet during a rollout?', Component: lazy(() => import('./labs/RouteLabs.jsx').then(m => ({ default: m.VersionPairs }))) },
    'rounding-cases': { title: 'Move a fee past the halfway point', Component: lazy(() => import('./labs/RuntimeLabs.jsx').then(m => ({ default: m.RoundingCases }))) },
    'default-operators': { title: 'Follow a zero through the default', Component: lazy(() => import('./labs/RuntimeLabs.jsx').then(m => ({ default: m.DefaultOperators }))) },
    'package-doors': { title: 'Who can load the package?', Component: lazy(() => import('./labs/RuntimeLabs.jsx').then(m => ({ default: m.PackageDoors }))) },
    'operation-ledger': { title: 'Account for three loans', Component: lazy(() => import('./labs/RecoveryLabs.jsx').then(m => ({ default: m.OperationLedger }))) },
    'quiet-window': { title: 'Watch the old route long enough', Component: lazy(() => import('./labs/RecoveryLabs.jsx').then(m => ({ default: m.QuietWindow }))) },
  },
};
