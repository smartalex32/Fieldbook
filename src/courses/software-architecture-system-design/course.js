import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { advanced } from './content/advanced.js';
import { applied } from './content/applied.js';
import { capstone, lessonChecks, unitChecks } from './content/assessments.js';
import { foundations } from './content/foundations.js';
import { glossary } from './content/glossary.js';

const checksByLesson = new Map(lessonChecks.map(check => [check.lessonId, check]));

function unit(id, title, lessons, assessment) {
  return {
    id,
    title,
    assessment,
    lessons: lessons.map(lesson => ({
      ...lesson,
      illustration: Boolean(lesson.figureAfter),
      knowledgeCheck: {
        id: lesson.id + '-check',
        title: 'Check your understanding',
        questions: [checksByLesson.get(lesson.id)],
      },
    })),
  };
}

export default {
  id: 'software-architecture-system-design',
  title: 'Software Architecture & System Design',
  summary: 'Learn to design, operate and evolve software by connecting quality goals to code, data and deployment decisions.',
  overview: {
    discipline: 'software-development',
    difficulty: 'Foundations',
    minutes: 424,
    audience: 'Software developers and STEM professionals learning to make and explain software architecture decisions.',
    objectives: [
      'Translate stakeholder needs into measurable quality scenarios and trace them to evidence.',
      'Choose software boundaries, communication contracts, state ownership and deployment structure.',
      'Evaluate load and failure behaviour and design useful defensive and operational checks.',
      'Communicate a decision through views, an evidence-backed record and a staged modernisation plan.',
    ],
    prerequisites: [
      { label: 'Required preparation: Follow a small request from a browser to the handler that acts on it and the record it writes.' },
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Identify the promises software must keep and the boundaries that help it keep them.',
      units: [
        unit('drivers-and-boundaries', 'Drivers and boundaries', foundations.slice(0, 3), unitChecks[0]),
        unit('policy-data-deployment', 'Policy, data and deployment', foundations.slice(3), unitChecks[1]),
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Trace the software across processes and evaluate operation under load and failure.',
      units: [
        unit('communication-and-views', 'Communication and views', applied.slice(0, 3), unitChecks[2]),
        unit('operating-under-failure', 'Operating under load and failure', applied.slice(3), unitChecks[3]),
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Justify trade-offs, enforce trust boundaries and evolve an existing design with evidence.',
      units: [
        unit('evaluating-decisions', 'Evaluating and recording decisions', advanced.slice(0, 3), unitChecks[4]),
        unit('evolving-software', 'Evolving and reviewing software', advanced.slice(3), unitChecks[5]),
      ],
    },
  ],
  glossary,
  capstone,
  reference: {
    sheet: [
      { title: 'Specify a quality scenario', lessonId: 'architecture-drivers', text: 'Name the stimulus source, stimulus, environment, affected part, response and response measure. Link the stakeholder need, requirement, design decision and evidence.' },
      { title: 'Trace a boundary', lessonId: 'software-contracts', text: 'Identify both sides, payload, authority, acknowledgement, deadline, errors, key scope, duplicate handling, compatibility and recovery. Test a reply lost after the write.' },
      { title: 'Choose the state owner', lessonId: 'state-and-invariants', text: 'Name the single write authority, invariant and transaction. Give each read copy a permitted freshness and source of truth.' },
      { title: 'Read or draw a view', lessonId: 'communicating-views', text: 'Write the reader’s concern and identify the revision. Draw context, code dependencies, runtime interactions or deployment to suit. Label arrows and match names across views.' },
      { title: 'Compare a dependency failure', lessonId: 'reliability-and-resilience', text: 'Write the useful user operation and what it needs before acknowledgement. Stop one dependency in a reproducible scenario. Measure user success and backlog before and after recovery.' },
      { title: 'Screen and record a choice', lessonId: 'architecture-decisions', text: 'Check mandatory conditions before scoring. Preserve alternatives, assumptions, consequence, evidence, owner, status and review trigger.' },
      { title: 'Move authority in stages', lessonId: 'incremental-modernisation', text: 'Expand compatibility, compare a small read slice and fence old writers before switching authority. Reconcile acknowledged writes and exercise fallback before retiring the old path.' },
    ],
    equations: [
      { title: 'Capacity of a simple serial path', lessonId: 'capacity-and-bottlenecks', text: String.raw`\[C = \min(n c_a,c_d)\] The app replicas are identical and evenly busy. Each request visits app and store once. \(C\) is path capacity in requests/s, \(n\) counts app replicas, \(c_a\) is requests/s per replica and \(c_d\) is store capacity in requests/s.` },
      { title: 'Backlog under constant load', lessonId: 'capacity-and-bottlenecks', text: String.raw`\[B(T) = \max(0,\lambda - C)T\] \(B(T)\) counts queued requests after \(T\) seconds when the queue starts empty and waiting is unlimited. Arrival rate \(\lambda\) and path capacity \(C\) are in requests/s.` },
      { title: 'Weighted preference after screening', lessonId: 'evaluating-tradeoffs', text: String.raw`\[S = wi + (1-w)m\] \(S\), isolation rating \(i\) and simplicity rating \(m\) use the same 0–5 scale. Isolation weight \(w\) is a dimensionless proportion between 0 and 1. Apply mandatory constraints first and vary uncertain ratings or weights.` },
    ],
  },
  labs: {
    'change-trace': { title: 'Follow a change through the modules', Component: lazy(() => import('./labs/BoundaryLabs.jsx').then(({ ChangeLab }) => ({ default: ChangeLab }))) },
    'repeat-request': { title: 'Repeat a request after a lost reply', Component: lazy(() => import('./labs/BoundaryLabs.jsx').then(({ RepeatLab }) => ({ default: RepeatLab }))) },
    'booking-race': { title: 'Let two readers race for one room', Component: lazy(() => import('./labs/BoundaryLabs.jsx').then(({ RaceLab }) => ({ default: RaceLab }))) },
    'runtime-dependency': { title: 'Trace a reminder process failure', Component: lazy(() => import('./labs/RuntimeLabs.jsx').then(({ RuntimeDependencyLab }) => ({ default: RuntimeDependencyLab }))) },
    'event-sequence': { title: 'Step through replay and late delivery', Component: lazy(() => import('./labs/RuntimeLabs.jsx').then(({ EventSequenceLab }) => ({ default: EventSequenceLab }))) },
    capacity: { title: 'Scale an application against a fixed storage limit', Component: lazy(() => import('./labs/RuntimeLabs.jsx').then(({ CapacityLab }) => ({ default: CapacityLab }))) },
    'timely-rate': { title: 'Measure one promise on three days', Component: lazy(() => import('./labs/DecisionLabs.jsx').then(({ TimelyLab }) => ({ default: TimelyLab }))) },
    'access-check': { title: 'Move the access check', Component: lazy(() => import('./labs/DecisionLabs.jsx').then(({ AccessLab }) => ({ default: AccessLab }))) },
    'design-decision': { title: 'Screen and rank deployment options', Component: lazy(() => import('./labs/DecisionLabs.jsx').then(({ DesignDecisionLab }) => ({ default: DesignDecisionLab }))) },
    'writer-cutover': { title: 'Hand over the right to write', Component: lazy(() => import('./labs/DecisionLabs.jsx').then(({ CutoverLab }) => ({ default: CutoverLab }))) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
