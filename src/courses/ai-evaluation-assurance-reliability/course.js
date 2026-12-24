import { lazy } from 'react';
import { defineEvidence, scoreOutputs } from './content/foundations.js';
import { compareJudgement, followEvidence } from './content/applied.js';
import { compareReleases, releaseDecisions } from './content/advanced.js';
import { capstone, reviews } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

export default {
  id: 'ai-evaluation-assurance-reliability',
  title: 'AI Evaluation, Assurance & Reliability',
  summary: 'Test a document-grounded engineering assistant, compare releases and decide what evidence supports their use.',
  overview: {
    discipline: 'ai-data',
    difficulty: 'Foundations',
    minutes: 399,
    audience: 'STEM practitioners who can read a small table, compute a fraction and follow a sequence of operations. The course progresses from Foundations through Applied to Advanced. All labs use offline station records.',
    objectives: [
      'Define intended use and build a representative evaluation suite with independent references.',
      'Measure classification, retrieval, claim support and citation correctness using explicit denominators.',
      'Verify workflow and permission evidence and compare human and model ratings.',
      'Compare paired and repeated runs, interpret uncertainty and review a versioned release case.',
    ],
    prerequisites: [
      { label: 'Required preparation · Compute a fraction and identify the input, output and decision in a short workflow. Equivalent experience is welcome.' },
      {
        label: 'Verification, Validation & Accreditation', courseId: 'verification-validation-accreditation',
        lessonId: 'intended-use', note: 'Optional refresher · Recall what an intended-use claim requires before writing operational requirements.',
      },
      {
        label: 'AI & Machine Learning', courseId: 'ai-ml', lessonId: 'foundations-sup-eval',
        note: 'Optional refresher · Read reference and predicted labels before the output scoring unit.',
      },
      {
        label: 'Probability, Statistics & Data Analysis', courseId: 'probability-statistics-data-analysis',
        lessonId: 'confidence-intervals', note: 'Optional refresher · Revisit interval coverage before comparing releases in the Advanced group.',
      },
    ],
  },
  curriculum: [
    {
      id: 'foundations', title: 'Foundations', description: 'Decide what to measure and read the counts behind each score.',
      units: [
        { id: 'define-evidence', title: 'Define evaluation evidence', lessons: defineEvidence, assessment: reviews.evidence },
        { id: 'score-outputs', title: 'Score the outputs', lessons: scoreOutputs, assessment: reviews.scores },
      ],
    },
    {
      id: 'applied', title: 'Applied', description: 'Inspect search, claims, workflow records and evaluator judgements.',
      units: [
        { id: 'follow-evidence-and-authority', title: 'Follow evidence and authority', lessons: followEvidence, assessment: reviews.trace },
        { id: 'compare-judgement', title: 'Compare evaluator judgement', lessons: compareJudgement, assessment: reviews.ratings },
      ],
    },
    {
      id: 'advanced', title: 'Advanced', description: 'Measure changes under variation and make a bounded release decision.',
      units: [
        { id: 'compare-releases', title: 'Compare releases under variation', lessons: compareReleases, assessment: reviews.statistics },
        { id: 'release-decisions', title: 'Make and revisit the release decision', lessons: releaseDecisions, assessment: reviews.release },
      ],
    },
  ],
  labs: {
    split: { title: 'Keep related cases together', Component: lazy(() => import('./labs/SplitLab.jsx')) },
    classification: { title: 'Compare review thresholds', Component: lazy(() => import('./labs/ClassificationLab.jsx')) },
    answers: { title: 'Score five answers in three ways', Component: lazy(() => import('./labs/AnswerLab.jsx')) },
    calibration: { title: 'Read confidence and answer coverage', Component: lazy(() => import('./labs/CalibrationLab.jsx')) },
    retrieval: { title: 'Inspect a ranking and a saved answer', Component: lazy(() => import('./labs/RetrievalLab.jsx')) },
    trace: { title: 'Trace a simulated register decision', Component: lazy(() => import('./labs/TraceLab.jsx')) },
    raters: { title: 'Compare independent ratings', Component: lazy(() => import('./labs/RaterLab.jsx')) },
    experiments: { title: 'Compare matched tasks and repeated attempts', Component: lazy(() => import('./labs/ExperimentLab.jsx')) },
    cleanrecord: { title: 'See what a clean test record can hide', Component: lazy(() => import('./labs/CleanRecordLab.jsx')) },
    monitoring: { title: 'Notice a fault before the reviews arrive', Component: lazy(() => import('./labs/MonitoringLab.jsx')) },
    release: { title: 'Review the release evidence', Component: lazy(() => import('./labs/ReleaseLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
