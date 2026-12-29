import { lazy } from 'react';
import { capstone, lessonChecks, unitReviews } from './content/assessments.js';
import { boundaries } from './content/boundaries.js';
import { refactoringLessons, extension } from './content/evolution.js';
import { construction, designPrinciples } from './content/foundations.js';
import { glossary } from './content/glossary.js';
import { patternFamilies } from './content/pattern-families.js';

function unit(id, title, lessons, assessment) {
  return {
    id,
    title,
    assessment,
    lessons: lessons.map(lesson => ({
      ...lesson,
      markdown: true,
      illustration: Boolean(lesson.figureAfter),
      knowledgeCheck: {
        id: lesson.id + '-check',
        title: 'Check your understanding',
        questions: lessonChecks.filter(question => question.lessonId === lesson.id),
      },
    })),
  };
}

export default {
  id: 'software-design-patterns',
  title: 'Software Design Patterns',
  summary: 'Learn to choose software design patterns using small examples from a weather app and a drawing editor.',
  overview: {
    discipline: 'software-development',
    difficulty: 'Applied',
    minutes: 458,
    audience: 'Developers and technical leads who design, test and evolve application, library or frontend code.',
    objectives: [
      'Decide what callers need to know and what a part of the program can handle for them.',
      'Choose a classic design pattern or a simpler option based on what needs to change.',
      'Use Java or TypeScript to design parts you can test, from a database operation to a station picker.',
      'Change code in small steps, check that it still works, and explain the design you chose.',
    ],
    prerequisites: [
      { label: 'Required preparation: In Java, follow a constructor, a field, an interface method and a test assertion. In TypeScript, follow a typed function, an object field, a method call and a test assertion. Either language is sufficient for core exercises.' },
      { label: 'The worked traces and rendered lab outcomes support either language. To run the optional code examples, use the corresponding Java or TypeScript setup in Sources.' },
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Give callers clear promises and decide how to create and connect the parts.',
      units: [
        unit('design-principles', 'Modularity and design principles', designPrinciples, unitReviews.designPrinciples),
        unit('construction', 'Inversion of control and construction', construction, unitReviews.construction),
      ],
    },
    {
      id: 'applied',
      title: 'Applied patterns',
      description: 'Follow calls between objects and decide who owns stored data and screen state.',
      units: [
        unit('collaboration', 'Structural and behavioural design', patternFamilies, unitReviews.collaboration),
        unit('application-boundaries', 'Functional, data and presentation boundaries', boundaries, unitReviews.boundaries),
      ],
    },
    {
      id: 'advanced',
      title: 'Evolution and trade-offs',
      description: 'Check behaviour as you change code, add a file format and explain when a pattern is worth using.',
      units: [
        unit('safe-refactoring', 'Refactoring and code smells', refactoringLessons, unitReviews.refactoring),
        unit('selecting-patterns', 'Extension and pattern selection', extension, unitReviews.selection),
      ],
    },
  ],
  labs: {
    'snap-rules': { title: 'Swap the rule that a shape asks', Component: lazy(() => import('./labs/EditorLabs.jsx').then(({ SnapLab }) => ({ default: SnapLab }))) },
    'injected-clock': { title: 'Choose the time for a test', Component: lazy(() => import('./labs/ServiceLabs.jsx').then(({ ClockLab }) => ({ default: ClockLab }))) },
    'lab-pat-01': { title: 'Classify a wrapper by its intent', Component: lazy(() => import('./labs/WrapperLabs.jsx').then(({ BoundaryLab }) => ({ default: BoundaryLab }))) },
    'wrapper-order': { title: 'Put a timer outside or inside a retry', Component: lazy(() => import('./labs/WrapperLabs.jsx').then(({ WrapperOrderLab }) => ({ default: WrapperOrderLab }))) },
    'lab-pat-02': { title: 'Trace a command history', Component: lazy(() => import('./labs/EditorLabs.jsx').then(({ HistoryLab }) => ({ default: HistoryLab }))) },
    'connection-modes': { title: 'Cancel a connection before it answers', Component: lazy(() => import('./labs/ServiceLabs.jsx').then(({ ConnectionLab }) => ({ default: ConnectionLab }))) },
    'commit-boundary': { title: 'Let the second write fail', Component: lazy(() => import('./labs/ChangeLabs.jsx').then(({ CommitLab }) => ({ default: CommitLab }))) },
    'station-selection': { title: 'Share selection across components', Component: lazy(() => import('./labs/ServiceLabs.jsx').then(({ SelectionLab }) => ({ default: SelectionLab }))) },
    'lab-pat-03': { title: 'Run fixtures through a refactoring', Component: lazy(() => import('./labs/ChangeLabs.jsx').then(({ RefactoringLab }) => ({ default: RefactoringLab }))) },
    'packet-registry': { title: 'Send a packet through the registry', Component: lazy(() => import('./labs/ChangeLabs.jsx').then(({ PacketLab }) => ({ default: PacketLab }))) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  capstone,
  reference: {
    sheet: [
      { title: 'Review a contract', text: 'Say what goes in, what comes out and what can go wrong. Run the same test against every replacement.', lessonId: 'pat-solid-principles-tradeoffs' },
      { title: 'Choose where construction varies', text: 'A Factory Method lets a subclass choose what to create. An Abstract Factory makes matching parts. A Builder works in steps. A Prototype copies an existing object. Startup can make one object and pass it to everyone who needs it.', lessonId: 'pat-creational-patterns-modern' },
      { title: 'Read wrapper intent', text: 'An Adapter translates a call or its result. A Facade gives several operations one entry point. A Proxy controls access. A Decorator adds a job around the same call.', lessonId: 'pat-structural-adapter-facade-proxy' },
      { title: 'Combine or share parts', text: 'Composite lets shapes and groups answer the same call. Bridge lets shapes and renderers vary separately. Flyweight lets placements share a read-only outline and keep separate positions.', lessonId: 'pat-structural-decorator-composite' },
      { title: 'Trace a request', text: 'A Strategy is a rule you can swap. A Command stores a request. A Memento saves state for restore. A Chain of Responsibility offers a request to handlers in order.', lessonId: 'pat-behavioral-strategy-command' },
      { title: 'Trace collaboration', text: 'Observer lets listeners hear about changes. State gives each mode its own actions. Mediator coordinates parts. Template Method fixes the order of steps. Iterator gives you items one at a time.', lessonId: 'pat-behavioral-observer-state' },
      { title: 'Check what will change', text: 'A Visitor or a function can handle every kind in a fixed list. A new kind means updating the existing operations. An Interpreter can evaluate a saved rule such as “fresh AND from Hill.”', lessonId: 'pat-functional-alternatives-adts' },
      { title: 'Define a write boundary', text: 'A Repository lets the app find and save objects. A Unit of Work tracks what to write. A database transaction lets related writes succeed or fail together.', lessonId: 'pat-enterprise-data-boundaries' },
      { title: 'Keep one owner for shared screen state', text: 'Let the closest shared parent hold the selection. Update the filter and clear a hidden selection in one action. Calculate visible rows from the filter.', lessonId: 'pat-frontend-component-patterns' },
      { title: 'Check a refactoring', text: 'Save test inputs and their expected results. Include inputs with more than one error. Rerun the same cases after each step and record any deliberate changes separately.', lessonId: 'pat-refactoring-toward-patterns' },
    ],
  },
};
