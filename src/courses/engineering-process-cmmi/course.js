import { lazy } from 'react';
import { architectureAssessment, tailoringAssessment, measurementAssessment, evaluationAssessment, capstone } from './content/assessments.js';
import { architectureLessons } from './content/architecture.js';
import { tailoringLessons } from './content/tailoring.js';
import { measurementLessons } from './content/measurement.js';
import { evaluationLessons } from './content/evaluation.js';
import { glossary } from './content/glossary.js';

export default {
  id: 'engineering-process-cmmi',
  title: 'Engineering Process & CMMI',
  summary: 'Learn to define, tailor and improve engineering processes using versioned work and evidence, and interpret public CMMI terminology.',
  overview: {
    discipline: 'systems-lifecycle',
    difficulty: 'Applied',
    minutes: 203,
    audience: 'STEM professionals who have participated in an engineering handoff and want to improve the way teams do recurring work.',
    prerequisites: [{
      label: 'Read a table, work with proportions and recognise revisions and timestamps.',
      note: 'The course explains the necessary GitLab and quality vocabulary before using it.',
    }],
    objectives: [
      'Map an engineering process with entry and exit conditions, decision rights and evidence.',
      'Interpret the scope of CMMI capability and maturity terminology.',
      'Tailor a versioned process and trace a release through review, automated checks and configuration records.',
      'Interpret process measures under a fixed work mix and report a bounded evidence finding.',
      'Choose a next improvement step using outcome measures and a balancing measure.',
    ],
  },
  curriculum: [
    {
      id: 'define-engineering-work',
      title: 'Define the way work runs',
      description: 'Make the organisation’s process observable before describing its capability.',
      units: [{
        id: 'process-architecture',
        title: 'Process architecture',
        lessons: architectureLessons,
        assessment: architectureAssessment,
      }],
    },
    {
      id: 'apply-engineering-controls',
      title: 'Apply and examine the process',
      description: 'Tailor a shared design, keep verifiable records and interpret process measures.',
      units: [
        {
          id: 'tailoring-and-controls',
          title: 'Tailoring and controls',
          lessons: tailoringLessons,
          assessment: tailoringAssessment,
        },
        {
          id: 'process-measurement',
          title: 'Process measurement',
          lessons: measurementLessons,
          assessment: measurementAssessment,
        },
      ],
    },
    {
      id: 'evidence-based-improvement',
      title: 'Improve with evidence',
      description: 'Decide what a bounded evaluation supports and what to check next.',
      units: [{
        id: 'evidence-and-improvement',
        title: 'Evidence and improvement',
        lessons: evaluationLessons,
        assessment: evaluationAssessment,
      }],
    },
  ],
  glossary,
  reference: {
    sheet: [
      { title: 'Handoff and ownership', text: 'Record the trigger, input, decision authority, evidence, exit condition and return path. Assign someone to maintain the workflow across releases.', lessonId: 'map-the-process' },
      { title: 'CMMI scope', text: 'Capability levels address individual Practice Areas (0–3). Maturity levels describe achievement across a predefined set of Practice Areas for an organisational scope (0–5). Verify the scope and appraisal type for a claimed rating.', lessonId: 'read-cmmi-claims' },
      { title: 'Tailoring decision', text: 'Record the process asset revision, selected variant, rationale and required evidence. Record the authority, scope, substitute, follow-up and expiry for an approved exception.', lessonId: 'tailor-a-project-process' },
      { title: 'Version-specific release evidence', text: 'Connect the approved configuration, review decision, automated check and package identity. Check retention and attempt later retrieval.', lessonId: 'trace-a-release-baseline' },
      { title: 'Evidence finding', text: 'State the scope and rule, identify supporting and contrary records, list unresolved gaps and assign the follow-up.', lessonId: 'evaluate-an-evidence-sample' },
    ],
    equations: [
      { title: 'On-time fraction', text: '\\(p=k/n\\) for \\(n>0\\). \\(k\\) is the eligible count released within 24 elapsed hours and \\(n\\) is the eligible count with a complete observation window. \\(p\\) is dimensionless.', lessonId: 'define-a-useful-measure' },
      { title: 'Fixed-mix fraction', text: '\\(p_{fixed}=w_r p_r+w_e p_e\\). Apply the chosen routine and elevated shares to their dimensionless observed group fractions. Weights sum to one. Observe each group with positive weight.', lessonId: 'compare-process-performance' },
    ],
  },
  labs: {
    'turnaround-experiment': { title: 'Tarn turnaround experiment', Component: lazy(() => import('./labs/TurnaroundLab.jsx')) },
    'release-match': { title: 'Tarn release match', Component: lazy(() => import('./labs/ReleaseLab.jsx')) },
    'waiting-drift': { title: 'Tarn waiting time chart', Component: lazy(() => import('./labs/DriftLab.jsx')) },
    'release-evidence': { title: 'Tarn release evidence ledger', Component: lazy(() => import('./labs/EvidenceLab.jsx')) },
  },
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
