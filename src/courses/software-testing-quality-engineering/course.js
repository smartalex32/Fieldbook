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

const lab = (load, name) => lazy(async () => ({ default: (await load())[name] }));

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
    'tester-days': { title: 'Plan two days of testing', Component: lab(() => import('./labs/DesignLabs.jsx'), 'TesterDays') },
    'boundary-design': { title: 'Design a boundary test suite', Component: lab(() => import('./labs/DesignLabs.jsx'), 'BoundaryDesign') },
    'station-states': { title: 'Use every arrow of a reading', Component: lab(() => import('./labs/DesignLabs.jsx'), 'StationStates') },
    'coverage-detection': { title: 'Compare coverage and fault detection', Component: lab(() => import('./labs/DesignLabs.jsx'), 'CoverageDetection') },
    'parser-inputs': { title: 'Generate inputs and shrink a failure', Component: lab(() => import('./labs/CodeLabs.jsx'), 'ParserInputs') },
    'controlled-clock': { title: 'Set the clock in a test', Component: lab(() => import('./labs/CodeLabs.jsx'), 'ControlledClock') },
    'test-first': { title: 'Write the test, then the code', Component: lab(() => import('./labs/CodeLabs.jsx'), 'TestFirst') },
    'contract-check': { title: 'Check a changed provider', Component: lab(() => import('./labs/CodeLabs.jsx'), 'ContractCheck') },
    'browser-wait': { title: 'Wait for a reading to appear', Component: lab(() => import('./labs/TimingLabs.jsx'), 'BrowserWait') },
    'load-driver': { title: 'Send requests to one worker', Component: lab(() => import('./labs/TimingLabs.jsx'), 'LoadDriver') },
    'lost-update': { title: 'Replay a lost update', Component: lab(() => import('./labs/TimingLabs.jsx'), 'LostUpdate') },
    'closeness': { title: 'Decide how close is close enough', Component: lab(() => import('./labs/EvidenceLabs.jsx'), 'Closeness') },
    'test-order': { title: 'Find out why a test is flaky', Component: lab(() => import('./labs/TimingLabs.jsx'), 'TestOrder') },
    'trace-retest': { title: 'Choose what to test again', Component: lab(() => import('./labs/EvidenceLabs.jsx'), 'TraceRetest') },
    'release-evidence': { title: 'Evaluate release evidence', Component: lab(() => import('./labs/EvidenceLabs.jsx'), 'ReleaseEvidence') },
    'defect-window': { title: 'Watch a quality measure change', Component: lab(() => import('./labs/EvidenceLabs.jsx'), 'DefectWindow') },
    'use-envelope': { title: 'Compare a model with its intended use', Component: lab(() => import('./labs/EvidenceLabs.jsx'), 'UseEnvelope') },
  },
  Sources: lazy(() => import('./Sources.jsx')),
};
