import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import {
  conceptualModels, continuousTime, discreteEvents, intendedUse, stepSize,
} from './content/foundations.js';
import { replication, sensitivity, stochasticInputs } from './content/experiments.js';
import { reporting, verificationAndValidation } from './content/credibility.js';
import {
  capstone, evidenceAssessment, experimentsAssessment, representationAssessment, timeAssessment,
} from './content/assessments.js';
import { glossary } from './content/glossary.js';

export default {
  id: 'modeling-simulation',
  title: 'Modeling & Simulation',
  summary: 'Build models that jump between events or track quantities that change continuously. Run repeatable experiments and judge what their results support.',
  overview: {
    discipline: 'simulation-computing',
    difficulty: 'Foundations',
    minutes: 185,
    audience: 'STEM professionals and software engineers who need to build or evaluate small engineering simulations.',
    prerequisites: [
      { label: 'Required preparation: Read a graph, substitute values into a simple equation and follow a short loop that updates a variable. The core examples can be traced on paper.' },
    ],
    objectives: [
      'Translate a decision into an intended use, system boundary and conceptual model.',
      'Trace a discrete-event queue and compare a numerical continuous-time solution with known behaviour.',
      'Run seeded, paired simulation experiments and distinguish sampling precision from sensitivity to assumptions.',
      'Use verification and validation evidence to write a bounded engineering recommendation.',
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'building-models',
      title: 'Building models',
      description: 'Turn a decision into rules that can be executed and checked.',
      units: [
        {
          id: 'purpose-and-representation',
          title: 'Purpose and representation',
          lessons: [intendedUse, conceptualModels],
          assessment: representationAssessment,
        },
        {
          id: 'time-and-numerics',
          title: 'Time and numerical behaviour',
          lessons: [discreteEvents, continuousTime, stepSize],
          assessment: timeAssessment,
        },
      ],
    },
    {
      id: 'experiments-and-evidence',
      title: 'Experiments and evidence',
      description: 'Estimate what the model implies and communicate the limits of using it.',
      units: [
        {
          id: 'simulation-experiments',
          title: 'Simulation experiments',
          lessons: [stochasticInputs, replication, sensitivity],
          assessment: experimentsAssessment,
        },
        {
          id: 'credibility-and-decisions',
          title: 'Credibility and decisions',
          lessons: [verificationAndValidation, reporting],
          assessment: evidenceAssessment,
        },
      ],
    },
  ],
  glossary,
  reference: {
    sheet: [
      {
        title: 'Before running the model',
        text: 'Name the user, alternatives, conditions, decision rule and output. Record initial conditions and input sources, including which values are assumed.',
        lessonId: 'intended-use',
      },
      {
        title: 'Before comparing stochastic options',
        text: 'Define one complete run, reproduce its input mapping, use fresh draws across pairs, and keep corresponding inputs matched within a pair.',
        lessonId: 'replication-and-uncertainty',
      },
      {
        title: 'Before recommending an action',
        text: 'Check the implementation against the specified rules, compare the model with relevant observations, and report where a change in inputs or assumptions affects the decision.',
        lessonId: 'reporting-a-decision',
      },
    ],
    equations: [
      {
        title: 'Wait in an intake queue',
        text: '\\[w_i=b_i-a_i\\] Subtract arrival time \\(a_i\\) from service start time \\(b_i\\), in seconds on the same clock, to obtain vehicle \\(i\\)’s wait \\(w_i\\) in seconds.',
        lessonId: 'discrete-events',
      },
      {
        title: 'Ideal tank drawdown',
        text: '\\[V(t)=V_0 e^{-kt}\\] With zero inflow and constant proportional loss coefficient \\(k\\) in s⁻¹, the volume \\(V(t)\\) in m³ decays from initial volume \\(V_0\\) in m³ over elapsed time \\(t\\) in seconds.',
        lessonId: 'continuous-time',
      },
      {
        title: 'Forward Euler for the drawdown model',
        text: '\\[V_{m+1}=(1-kh)V_m\\] For the unforced proportional tank model, advance the numerical volume \\(V_m\\) in m³ by a time step \\(h\\) in seconds. Here \\(k\\) is in s⁻¹ and \\(m\\) counts steps.',
        lessonId: 'step-size',
      },
      {
        title: 'Paired sampling standard error',
        text: '\\[\\mathrm{SE}(\\bar D)=s_D/\\sqrt{n}\\] For \\(n\\) approximately independent wave pairs drawn under one scenario, \\(s_D\\) is the sample standard deviation of paired indicator differences and \\(\\bar D\\) their mean. Multiply the dimensionless standard error by 100 to report percentage points.',
        lessonId: 'replication-and-uncertainty',
      },
    ],
  },
  capstone,
  labs: {
    'same-count': { title: 'Two lines that look the same', Component: lazy(() => import('./labs/QueueLabs.jsx').then(module => ({ default: module.SameCountLab }))) },
    'intake-trace': { title: 'Trace the intake queue', Component: lazy(() => import('./labs/QueueLabs.jsx').then(module => ({ default: module.IntakeTraceLab }))) },
    'tank-balance': { title: 'Fill and drain the tank', Component: lazy(() => import('./labs/TankLabs.jsx').then(module => ({ default: module.TankBalanceLab }))) },
    'tank-step-size': { title: 'Compare step sizes in tank drawdown', Component: lazy(() => import('./labs/TankLabs.jsx').then(module => ({ default: module.StepSizeLab }))) },
    'draw-a-wave': { title: 'Turn draws into a wave of trucks', Component: lazy(() => import('./labs/ExperimentLabs.jsx').then(module => ({ default: module.WaveLab }))) },
    'intake-experiment': { title: 'Replicate the intake experiment', Component: lazy(() => import('./labs/ExperimentLabs.jsx').then(module => ({ default: module.IntakeExperimentLab }))) },
    'outlet-check': { title: 'Tune the model, then test it', Component: lazy(() => import('./labs/TankLabs.jsx').then(module => ({ default: module.OutletCheckLab }))) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
