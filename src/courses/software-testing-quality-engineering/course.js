import { lazy } from 'react';
import { designLessons, strategyLessons } from './content/foundations.js';
import { codeLessons, systemLessons } from './content/executable.js';
import { complexLessons, releaseLessons } from './content/evidence.js';
import equationNotation from './content/equation-notation.js';
import {
  capstone, codeAssessment, complexAssessment, designAssessment,
  releaseAssessment, strategyAssessment, systemAssessment,
} from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

export default {
  id: 'software-testing-quality-engineering',
  title: 'Software Testing & Quality Engineering',
  summary: 'Design tests that reveal software faults and judge whether the evidence supports a release or a model’s intended use.',
  overview: {
    discipline: 'software-development',
    difficulty: 'Applied',
    minutes: 300,
    audience: 'Technical professionals learning to design, review or interpret software quality evidence.',
    prerequisites: [{ label: 'Entry skills: read a short function, predict its result for one input and identify the expected and observed values in a failing assertion. You can follow the examples on paper. Each runnable exercise names its own tools.' }],
    objectives: [
      'Translate risks and quality attributes into observable test objectives.',
      'Design systematic examples, generated checks and mutation experiments with independent oracles.',
      'Choose appropriate test boundaries for contracts, accessibility, performance, concurrency and numerical work.',
      'Trace observations to requirements, investigate failures and apply quality gates to versioned evidence.',
      'Recommend a bounded intended use for a model based on verification and validation.',
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Specify quality and derive test cases from requirements and implementation.',
      units: [
        { id: 'quality-strategy', title: 'Quality and strategy', lessons: strategyLessons, assessment: strategyAssessment },
        { id: 'systematic-design', title: 'Systematic design', lessons: designLessons, assessment: designAssessment },
      ],
    },
    {
      id: 'executable-tests',
      title: 'Executable Tests',
      description: 'Choose feedback appropriate to each component, interface and user experience.',
      units: [
        { id: 'testing-in-code', title: 'Tests in code', lessons: codeLessons, assessment: codeAssessment },
        { id: 'interfaces-and-experiences', title: 'Interfaces and experiences', lessons: systemLessons, assessment: systemAssessment },
      ],
    },
    {
      id: 'evidence-and-decisions',
      title: 'Evidence and Decisions',
      description: 'Evaluate complex behaviour and use traceable results in release and model-use decisions.',
      units: [
        { id: 'complex-behaviour', title: 'Complex behaviour', lessons: complexLessons, assessment: complexAssessment },
        { id: 'release-evidence', title: 'Release evidence', lessons: releaseLessons, assessment: releaseAssessment },
      ],
    },
  ],
  glossary,
  equationNotation,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  labs: {
    'boundary-design': { title: 'Design a boundary test suite', Component: lazy(() => import('./labs/BoundaryDesign.jsx')) },
    'coverage-detection': { title: 'Compare coverage and fault detection', Component: lazy(() => import('./labs/CoverageDetection.jsx')) },
    'lost-update': { title: 'Replay a lost update', Component: lazy(() => import('./labs/LostUpdate.jsx')) },
    'release-evidence': { title: 'Evaluate release evidence', Component: lazy(() => import('./labs/ReleaseEvidence.jsx')) },
  },
  Sources: lazy(() => import('./Sources.jsx')),
};
