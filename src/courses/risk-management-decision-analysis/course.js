import { lazy } from 'react';
import { capstone, decisionAssessment, framingAssessment, mitigationAssessment, samplingAssessment } from './content/assessments.js';
import { decisionLessons } from './content/decisions.js';
import { framingLessons } from './content/framing.js';
import { glossary } from './content/glossary.js';
import { mitigationLessons } from './content/mitigation.js';
import { samplingLessons } from './content/sampling.js';

export default {
  id: 'risk-management-decision-analysis',
  title: 'Risk Management & Decision Analysis',
  summary: 'Learn to frame uncertain engineering choices, test their assumptions and compare mitigations.',
  overview: {
    discipline: 'professional',
    difficulty: 'Applied',
    minutes: 220,
    audience: 'STEM professionals who read tables and work with proportions, percentages and means. The course builds from basic arithmetic to practical engineering decisions.',
    prerequisites: [
      { label: 'Probability, Statistics & Data Analysis', courseId: 'probability-statistics-data-analysis', lessonId: 'describing-data', note: 'Optional refresher on fractions and distributions before checking forecast evidence and interpreting sampling results.' },
      { label: 'Systems Engineering', courseId: 'systems-engineering', lessonId: 'trade-studies', note: 'Optional context for setting decision criteria and evaluating alternatives. The required ideas are introduced in this course.' },
    ],
    objectives: [
      'Record a prospective risk with an exposure, consequence and an evidence plan.',
      'Evaluate conditional outcomes, roll back a decision tree and check a repeatable simulation.',
      'Use fault trees and failure modes to compare mitigations under shared uncertainty.',
      'Separate mandatory limits from weighted preferences and report when a recommendation changes.',
    ],
  },
  curriculum: [
    { id: 'risk-foundations', title: 'Risk foundations', units: [
      { id: 'frame-and-screen', title: 'Frame and screen risks', lessons: framingLessons, assessment: framingAssessment },
    ] },
    { id: 'uncertain-decisions', title: 'Decisions under uncertainty', units: [
      { id: 'compare-actions', title: 'Compare possible actions', lessons: decisionLessons, assessment: decisionAssessment },
      { id: 'propagate-uncertainty', title: 'Propagate uncertainty', lessons: samplingLessons, assessment: samplingAssessment },
    ] },
    { id: 'design-and-mitigation', title: 'Design and mitigation', units: [
      { id: 'choose-and-test', title: 'Choose and test a mitigation', lessons: mitigationLessons, assessment: mitigationAssessment },
    ] },
  ],
  glossary,
  reference: {
    sheet: [
      { title: 'Risk statement', text: 'Record the objective and exposure. Describe the condition, possible event and consequence. Include the owner, evidence and review trigger.', lessonId: 'identify-and-record-risks' },
      { title: 'Check calibration', text: 'Compare the issued probability to the observed event fraction for resolved cases in that band. Retain the counts, policy and operating conditions.', lessonId: 'likelihood-consequence-and-calibration' },
      { title: 'Decision tree rollback', text: 'Average outcomes at a chance node. Compare feasible actions at a decision node using the information available there.', lessonId: 'decision-tree-rollback' },
      { title: 'Mitigation comparison', text: 'Check hard criteria first. Show raw measures and anchored preferences. Record the input or weight at which the recommendation changes.', lessonId: 'mitigation-comparison-and-sensitivity' },
    ],
    equations: [
      { title: 'Expected loss', text: '\\( E[X]=\\sum_i p_i x_i \\). Outcomes cover the exposure without overlap. \\(p_i\\) is dimensionless. \\(x_i\\) and the expected loss have the same unit.', lessonId: 'expected-value-and-tail-risk' },
      { title: 'Two pumps on a shared feed', text: '\\(P(T)=q+(1-q)r_A r_B\\). Use per-shift probabilities and conditional independence of local failures given an intact feed. Feed interruption alone causes the top event in this model.', lessonId: 'fault-trees-and-common-causes' },
      { title: 'Additive value', text: '\\(V=\\sum_j w_j v_j\\). Use dimensionless anchored values and nonnegative swing weights that sum to one. Screen hard requirements before ranking.', lessonId: 'weighted-trade-studies' },
    ],
  },
  capstone,
  labs: {
    'decision-rollback': { title: 'Alder pre-shift inspection', Component: lazy(() => import('./labs/DecisionLab.jsx')) },
    'outage-sampling': { title: 'Alder outage rehearsal', Component: lazy(() => import('./labs/SamplingLab.jsx')) },
    'mitigation-trade': { title: 'Alder pump mitigation review', Component: lazy(() => import('./labs/MitigationLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
