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
  summary: 'Design object and component seams for software that can change, using Java, TypeScript, civil telemetry and a modular editor.',
  overview: {
    discipline: 'software',
    difficulty: 'Applied',
    minutes: 458,
    audience: 'Developers and technical leads who design, test and evolve application, library or frontend code.',
    objectives: [
      'Evaluate a seam by what it hides, which changes it absorbs and which behavioural promises it preserves.',
      'Choose among the Gang of Four patterns and simpler alternatives using the constraint that actually varies.',
      'Construct testable object, persistence and frontend boundaries using Java or TypeScript.',
      'Refactor incrementally, test observable behaviour and record the evidence for adopting or omitting a pattern.',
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
      description: 'Define local contracts, separate independent variation and make construction explicit.',
      units: [
        unit('design-principles', 'Modularity and design principles', designPrinciples, unitReviews.designPrinciples),
        unit('construction', 'Inversion of control and construction', construction, unitReviews.construction),
      ],
    },
    {
      id: 'applied',
      title: 'Applied patterns',
      description: 'Trace object collaboration and choose contracts for data and component state.',
      units: [
        unit('collaboration', 'Structural and behavioural design', patternFamilies, unitReviews.collaboration),
        unit('application-boundaries', 'Functional, data and presentation boundaries', boundaries, unitReviews.boundaries),
      ],
    },
    {
      id: 'advanced',
      title: 'Evolution and trade-offs',
      description: 'Refactor with evidence, assemble extensions and justify the smallest useful design.',
      units: [
        unit('safe-refactoring', 'Refactoring and code smells', refactoringLessons, unitReviews.refactoring),
        unit('selecting-patterns', 'Extension and pattern selection', extension, unitReviews.selection),
      ],
    },
  ],
  labs: {
    'lab-pat-01': { title: 'Classify a wrapper by its intent', Component: lazy(() => import('./labs/BoundaryLab.jsx')) },
    'lab-pat-02': { title: 'Trace a command history', Component: lazy(() => import('./labs/HistoryLab.jsx')) },
    'lab-pat-03': { title: 'Run fixtures through a refactoring', Component: lazy(() => import('./labs/RefactoringLab.jsx')) },
    'station-selection': { title: 'Share selection across components', Component: lazy(() => import('./labs/SelectionLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  capstone,
  reference: {
    sheet: [
      { title: 'Review a contract', text: 'Name valid inputs, result and failure promises, state ownership and invariants. Test every replacement through the same sequence.', lessonId: 'pat-solid-principles-tradeoffs' },
      { title: 'Choose where construction varies', text: 'A Factory Method is an overridable creation step. An Abstract Factory supplies a product family. A Builder assembles a product. A Prototype copies an exemplar. Startup can share one injected instance with explicit lifetime.', lessonId: 'pat-creational-patterns-modern' },
      { title: 'Read wrapper intent', text: 'Adapter translates. Facade simplifies a subsystem entry. Proxy controls access. Decorator adds a composable responsibility. Check the promises exposed to the caller.', lessonId: 'pat-structural-adapter-facade-proxy' },
      { title: 'Compose independent dimensions', text: 'Composite gives a common operation to branches and leaves. Bridge delegates across independent abstraction and implementation choices. Flyweight shares immutable common state while placements carry context.', lessonId: 'pat-structural-decorator-composite' },
      { title: 'Trace a request', text: 'Strategy selects an algorithm. Command records a request. Memento holds restorable state. A Chain of Responsibility offers first refusal in an explicit order.', lessonId: 'pat-behavioral-strategy-command' },
      { title: 'Trace collaboration', text: 'Observer delivers state changes. State delegates mode behaviour. Mediator coordinates peers. Template Method fixes order with extension hooks. Iterator hides traversal representation.', lessonId: 'pat-behavioral-observer-state' },
      { title: 'Choose by the extension axis', text: 'Visitor or an exhaustive function localises a new operation over established variants. A new variant disturbs existing operations. Interpreter is useful where a small grammar must compose or persist.', lessonId: 'pat-functional-alternatives-adts' },
      { title: 'Define a write boundary', text: 'Repository exposes domain queries. Unit of Work tracks changes. An atomic transaction encloses the writes that must succeed or fail together.', lessonId: 'pat-enterprise-data-boundaries' },
      { title: 'Keep one UI state owner', text: 'Use the nearest common owner and derive view data. Express dependent updates with one action. Add a provider only when the composition needs it.', lessonId: 'pat-frontend-component-patterns' },
      { title: 'Check a refactoring', text: 'Record public outcomes, including overlapping errors. Change one seam at a time and repeat the same fixtures. Record intentional changes separately.', lessonId: 'pat-refactoring-toward-patterns' },
    ],
  },
};
