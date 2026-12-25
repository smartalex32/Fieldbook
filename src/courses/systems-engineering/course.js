import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { capstone, definitionAssessment, deliveryAssessment, designAssessment } from './content/assessments.js';
import { definitionLessons } from './content/definition.js';
import { deliveryLessons } from './content/delivery.js';
import { designLessons } from './content/design.js';
import { glossary } from './content/glossary.js';

export default {
  id: 'systems-engineering',
  title: 'Systems Engineering',
  summary: 'Follow a system from what people need through building, testing and keeping it useful in service.',
  overview: {
    discipline: 'systems-lifecycle',
    difficulty: 'Foundations',
    minutes: 172,
    audience: 'STEM professionals, including software engineers, who want to coordinate work across people, equipment, software and organisations.',
    prerequisites: [{ label: 'Required preparation: Add and compare small quantities, read a simple diagram and reason through a concrete project example.' }],
    objectives: [
      'Define a civil system boundary and describe an operational scenario.',
      'Write measurable requirements and trace them to needs, design and evidence.',
      'Use architecture views, interface contracts and sensitivity analysis to compare designs.',
      'Plan integration, judge verification and validation evidence, and assess a change.',
      'Define service handover, sustainment and retirement conditions.',
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'define-the-service',
      title: 'Define the service',
      description: 'Agree what the system should do, for whom and under which conditions.',
      units: [{
        id: 'purpose-and-requirements',
        title: 'Purpose and requirements',
        assessment: definitionAssessment,
        lessons: definitionLessons,
      }],
    },
    {
      id: 'choose-a-design',
      title: 'Choose a design',
      description: 'Allocate responsibilities, agree how they interact and record a design decision.',
      units: [{
        id: 'architecture-and-decisions',
        title: 'Architecture and decisions',
        assessment: designAssessment,
        lessons: designLessons,
      }],
    },
    {
      id: 'deliver-and-sustain',
      title: 'Deliver and sustain',
      description: 'Build evidence for release and carry it through changes, operations and retirement.',
      units: [{
        id: 'evidence-and-service-life',
        title: 'Evidence and service life',
        assessment: deliveryAssessment,
        lessons: deliveryLessons,
      }],
    },
  ],
  capstone,
  glossary,
  reference: {
    sheet: [
      { title: 'Describe an operational scenario', text: 'Record actors, starting conditions, normal events, an exception and the expected recovery. Identify who judges whether the outcome meets the need.', lessonId: 'stakeholder-needs' },
      { title: 'Write and trace a claim', text: 'Record a stable ID, system subject, condition, measurable result and rationale. Link upstream to the need and downstream to design, evidence method, result and configuration.', lessonId: 'measurable-requirements' },
      { title: 'Specify an exchange', text: 'Name both owners, exchanged items, units or identity rules, timing, successful acknowledgement, timeout and recovery semantics.', lessonId: 'interface-contracts' },
      { title: 'Keep the decision reproducible', text: 'Record the feasible alternatives, screening constraints, preference ratings, weights, uncertainty, owners and conditions that would reopen the decision.', lessonId: 'trade-studies' },
      { title: 'Verification and validation', text: 'Verification asks whether the realised system satisfies a specified requirement. Validation asks whether the system supports intended use. Record the scope and tested configuration of each result.', lessonId: 'verification-validation' },
      { title: 'Approve a change', text: 'Follow the proposal to affected requirements, interfaces, configuration items, evidence, operators and training. Track the approved reference and what is actually installed.', lessonId: 'configuration-change' },
      { title: 'Close remaining obligations', text: 'Plan the replacement service, reconciliation, transfer of owned exceptions and disposition of access, records and assets.', lessonId: 'operations-retirement' },
    ],
    equations: [
      {
        title: 'Weighted preference score',
        text: String.raw`\[S = wr + (1-w)m\] For an eligible concept, \(w\) is the dimensionless recovery weight from 0 to 1, \(r\) and \(m\) are recovery and maintenance ratings on the same 0–5 scale, and \(S\) is the score on that scale. Apply mandatory constraints before scoring.`,
        lessonId: 'trade-studies',
      },
      {
        title: 'Evidence against an inclusive time limit',
        text: String.raw`\[[L,U]=[\max(0,t-u),t+u]\] All quantities are in seconds. Use observed elapsed time \(t\) and a justified absolute bound \(u\) for one run. The run passes when the upper end \(U\) is at or below 3.0 s and fails when the lower end \(L\) is above 3.0 s. Otherwise the run is inconclusive.`,
        lessonId: 'verification-validation',
      },
    ],
  },
  labs: {
    'return-service-trade': {
      title: 'Screen and rank return-service designs',
      Component: lazy(() => import('./labs/ReturnTradeLab.jsx')),
    },
    'lost-reply': {
      title: 'Lose a message and try again',
      Component: lazy(() => import('./labs/LostReplyLab.jsx')),
    },
    'bin-headroom': {
      title: 'Reach the bin before it fills',
      Component: lazy(() => import('./labs/BinHeadroomLab.jsx')),
    },
    'latency-evidence': {
      title: 'Bound a latency measurement',
      Component: lazy(() => import('./labs/LatencyEvidenceLab.jsx')),
    },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
