import { lazy } from 'react';
import { controlLessons, patternLessons } from './content/foundations.js';
import { coordinationLessons } from './content/coordination.js';
import { evidenceLessons } from './content/evidence.js';
import { reliabilityLessons } from './content/reliability.js';
import { verificationLessons } from './content/verification.js';
import { assessments, capstone } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

export default {
  id: 'agentic-design-patterns-workflow-engineering',
  title: 'Agentic Design Patterns & Workflow Engineering',
  summary: 'Design and recover bounded agent workflows. Coordinate workers, pass evidence across handoffs and verify what each run did.',
  overview: {
    discipline: 'ai-data',
    difficulty: 'Applied',
    minutes: 470,
    audience: 'Software engineers and STEM practitioners who can trace a tool call and read a short program, and want to design systems that can resume and be independently reviewed.',
    objectives: [
      'Select a fixed workflow or bounded agent pattern for a concrete task.',
      'Coordinate independent contributors using stable tasks, evidence and permissions.',
      'Recover interrupted work while preserving operation identity, budgets and policy.',
      'Verify the outputs of a scientific software workflow against recorded tests and a simple baseline.',
    ],
    prerequisites: [
      { label: 'Required preparation · Trace a short program and identify inputs, outputs and assertions. Read a small structured record and identify its fields.' },
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Trace who chooses the next step and how finished work comes together.',
      units: [
        { id: 'workflow-control', title: 'Who decides the next step?', lessons: controlLessons, assessment: assessments.control },
        { id: 'composition-patterns', title: 'Choose an execution pattern', lessons: patternLessons, assessment: assessments.pattern },
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Coordinate contributors and give them evidence they can verify.',
      units: [
        { id: 'coordinating-workers', title: 'Coordinate contributors', lessons: coordinationLessons, assessment: assessments.coordination },
        { id: 'context-and-evidence', title: 'Pass evidence across boundaries', lessons: evidenceLessons, assessment: assessments.evidence },
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Recover an interrupted run and check the evidence before integration.',
      units: [
        { id: 'durable-recovery', title: 'Recover an interrupted run', lessons: reliabilityLessons, assessment: assessments.recovery },
        { id: 'reviewable-integration', title: 'Verify before integration', lessons: verificationLessons, assessment: assessments.verification },
      ],
    },
  ],
  labs: {
    'rule-or-agent': { title: 'Same task, three runs', Component: lazy(() => import('./labs/ControlLab.jsx')) },
    'lookup-loop': { title: 'Stop a search that goes nowhere', Component: lazy(() => import('./labs/LoopLab.jsx')) },
    'route-and-report': { title: 'Route a request and check a report', Component: lazy(() => import('./labs/RouteLab.jsx')) },
    'pattern-comparison': { title: 'Compare workflow schedules', Component: lazy(() => import('./labs/PatternLab.jsx')) },
    'review-rounds': { title: 'Follow a bounded review loop', Component: lazy(() => import('./labs/ReviewLoopLab.jsx')) },
    'team-size': { title: 'One worker or a team', Component: lazy(() => import('./labs/TeamLab.jsx')) },
    'run-the-plan': { title: 'Check a plan and run it', Component: lazy(() => import('./labs/PlanLab.jsx')) },
    'board-race': { title: 'Two edits to one record', Component: lazy(() => import('./labs/BoardLab.jsx')) },
    'event-guard': { title: 'Repeated, old and lost messages', Component: lazy(() => import('./labs/EventLab.jsx')) },
    'context-selection': { title: 'Fit evidence into a worker’s context', Component: lazy(() => import('./labs/ContextLab.jsx')) },
    'open-the-handoff': { title: 'Open a handoff with gaps', Component: lazy(() => import('./labs/HandoffLab.jsx')) },
    'tool-request': { title: 'Follow one tool request', Component: lazy(() => import('./labs/ToolLab.jsx')) },
    'resume-after-crash': { title: 'Resume after a crash', Component: lazy(() => import('./labs/ResumeLab.jsx')) },
    'choose-a-runner': { title: 'Find a runner that fits', Component: lazy(() => import('./labs/RunnerLab.jsx')) },
    'admit-jobs': { title: 'Admit jobs within a budget', Component: lazy(() => import('./labs/AdmissionLab.jsx')) },
    'recovery-and-fallback': { title: 'Recover an interrupted run', Component: lazy(() => import('./labs/RecoveryLab.jsx')) },
    'reviewing-a-revision': { title: 'Review the exact revision', Component: lazy(() => import('./labs/ReviewLab.jsx')) },
    'note-with-a-request': { title: 'A note that gives orders', Component: lazy(() => import('./labs/NoteLab.jsx')) },
    'find-the-mistake': { title: 'Find a test that catches the mistake', Component: lazy(() => import('./labs/FixtureLab.jsx')) },
    'read-the-trace': { title: 'Read a trace back', Component: lazy(() => import('./labs/TraceLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  reference,
  glossary,
  capstone,
};
