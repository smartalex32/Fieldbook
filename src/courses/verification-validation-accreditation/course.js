import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import {
  capstone, credibilityCheck, decisionCheck, designCheck, scopeCheck, traceCheck, verificationCheck,
} from './content/assessments.js';
import { credibilityLessons } from './content/credibility.js';
import { decisionLessons, evidenceLessons } from './content/decisions.js';
import { designLessons } from './content/design.js';
import { scopeLessons, verificationLessons } from './content/foundations.js';
import { glossary } from './content/glossary.js';

export default {
  id: 'verification-validation-accreditation',
  title: 'Verification, Validation & Accreditation',
  summary: 'Check whether a simulation is implemented correctly and whether its results are reliable enough for a specific decision.',
  overview: {
    discipline: 'simulation-computing',
    difficulty: 'Foundations',
    minutes: 255,
    audience: 'STEM professionals, including software engineers, who need to justify using a model or simulation in an engineering decision.',
    prerequisites: [
      { label: 'The opening needs only a concrete decision to reason through. Later examples show how to multiply a rate by elapsed time, compare results in the same units and summarise repeated measurements.' },
    ],
    objectives: [
      'Define an intended use and challenge the assumptions that could change the decision.',
      'Distinguish code verification, numerical accuracy and validation against independent observations.',
      'Plan a comparison, characterise sources of uncertainty and interpret a paired interval against a practical margin.',
      'Trace and reproduce evidence, recommend a scoped decision and plan when to reopen it.',
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Define the model’s use and verify that its calculations represent the specified model.',
      units: [
        { id: 'scope-the-claim', title: 'Scope the claim', lessons: scopeLessons, assessment: scopeCheck },
        { id: 'verify-the-calculation', title: 'Verify the calculation', lessons: verificationLessons, assessment: verificationCheck },
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Plan independent comparisons and assess the significance of uncertainty.',
      units: [
        { id: 'design-evidence', title: 'Design evidence', lessons: designLessons, assessment: designCheck },
        { id: 'test-credibility', title: 'Test credibility', lessons: credibilityLessons, assessment: credibilityCheck },
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Assemble the evidence package, make a bounded decision and maintain it through changes.',
      units: [
        { id: 'reviewable-evidence', title: 'Make evidence reviewable', lessons: evidenceLessons, assessment: traceCheck },
        { id: 'decide-and-maintain', title: 'Decide and maintain', lessons: decisionLessons, assessment: decisionCheck },
      ],
    },
  ],
  capstone,
  glossary,
  reference: {
    sheet: [
      { title: 'Scope a decision', text: 'State who decides what, which output informs the decision, how heavily the user will rely on it and which conditions are covered.', lessonId: 'intended-use' },
      { title: 'Challenge a mechanism', text: 'Identify an assumption that could change the decision and collect independent observations under conditions likely to reveal its effect.', lessonId: 'conceptual-validation' },
      { title: 'Keep evidence roles distinct', text: 'Record the origins and transformations of inputs, parameter fitting data and held-out observations. Use whole independent runs or campaigns for prediction checks.', lessonId: 'calibration-and-holdout' },
      { title: 'Name the source of uncertainty', text: 'Log input variability, unknown input laws and parameters, model discrepancy, numerical error, sampling uncertainty and observation uncertainty. State dependencies and quantify relevant effects in decision units.', lessonId: 'uncertainty-quantification' },
      { title: 'Make the result replayable', text: 'Retain the model and software versions, data and transformations, solver settings, generator and stream map when applicable, replay recipe and expected agreement.', lessonId: 'reproducible-baselines' },
      { title: 'Record and revisit the decision', text: 'Link the authority’s approved scope, configuration, criteria, risks and safeguards. Name the monitoring owner, triggers, fallback and evidence required to resume the use.', lessonId: 'continuous-validation' },
    ],
    equations: [
      {
        title: 'Cooling step and exact endpoint',
        text: String.raw`\[T_{j+1}=(1-kh)T_j,\qquad T^*=T_0\exp(-kt_f)\] Here \(T_j\), \(T_{j+1}\), \(T_0\) and \(T^*\) are temperature excesses in K. Cooling rate \(k\) is in s⁻¹, step \(h\) and final time \(t_f\) are in s, and index \(j\) is dimensionless. Use constant ambient and rate, with the same endpoint at each resolution.`,
        lessonId: 'numerical-verification',
      },
      {
        title: 'Observed order from exact errors',
        text: String.raw`\[p=\frac{\log(e_h/e_{h/2})}{\log 2}\] Here \(p\) is dimensionless and \(e_h\) and \(e_{h/2}\) are positive absolute endpoint errors in K at step sizes \(h\) and \(h/2\) in s. Interpret the order in the regime where the leading error term dominates.`,
        lessonId: 'numerical-verification',
      },
      {
        title: 'Two-factor teaching response',
        text: String.raw`\[y=6\,\mathrm K-(2\,\mathrm K)F-(1\,\mathrm K)V-IFV\] End excess \(y\) is in K, \(F\) is 0 or 1 for the low or high fan, \(V\) is the fraction of full vent opening, and \(I\) is the interaction coefficient in K. Use this synthetic response only for the teaching comparison.`,
        lessonId: 'sensitivity-analysis',
      },
      {
        title: 'Paired 95% mean interval',
        text: String.raw`\[d_i=y_i-z_i,\qquad [L,U]=\bar d \ \pm\ t_{0.975,n-1}\frac{s_d}{\sqrt n}\] Simulated \(y_i\), observed \(z_i\), difference \(d_i\), sample mean \(\bar d\), sample standard deviation \(s_d\) and bounds \(L,U\) are in K. The \(t\) multiplier and pair count \(n\) are dimensionless. Use independent approximately normal differences. Compare the full interval with a predefined practical margin.`,
        lessonId: 'statistical-validation',
      },
    ],
  },
  labs: {
    'well-mixed': { title: 'Does one temperature fit the rig?', Component: lazy(() => import('./labs/ProgramLabs.jsx').then(module => ({ default: module.WellMixedLab }))) },
    'find-the-fault': { title: 'Hide a fault and see which check finds it', Component: lazy(() => import('./labs/ProgramLabs.jsx').then(module => ({ default: module.FaultLab }))) },
    convergence: { title: 'Refine a 600 s cooling calculation', Component: lazy(() => import('./labs/ProgramLabs.jsx').then(module => ({ default: module.ConvergenceLab }))) },
    'align-clocks': { title: 'Line up the log with the model', Component: lazy(() => import('./labs/ProgramLabs.jsx').then(module => ({ default: module.ClockLab }))) },
    factorial: { title: 'Compare fan effects across vent positions', Component: lazy(() => import('./labs/CompareLabs.jsx').then(module => ({ default: module.FactorialLab }))) },
    propagate: { title: 'Send uncertain inputs through the model', Component: lazy(() => import('./labs/CompareLabs.jsx').then(module => ({ default: module.PropagateLab }))) },
    'fit-and-holdout': { title: 'Fit one run, test on another', Component: lazy(() => import('./labs/CompareLabs.jsx').then(module => ({ default: module.HoldoutLab }))) },
    'paired-comparison': { title: 'Test a paired mean against a margin', Component: lazy(() => import('./labs/CompareLabs.jsx').then(module => ({ default: module.PairedLab }))) },
    'change-impact': { title: 'Trace what a change affects', Component: lazy(() => import('./labs/DecisionLabs.jsx').then(module => ({ default: module.ChangeLab }))) },
    'evidence-decision': { title: 'Review the screening recommendation', Component: lazy(() => import('./labs/DecisionLabs.jsx').then(module => ({ default: module.EvidenceLab }))) },
    'weekly-check': { title: 'Watch for a changed rig', Component: lazy(() => import('./labs/DecisionLabs.jsx').then(module => ({ default: module.WeeklyCheckLab }))) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
