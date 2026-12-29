import { lazy } from 'react';
import { heat } from './content/heat.js';
import { surrogates } from './content/surrogates.js';
import { constraints } from './content/constraints.js';
import { inverse } from './content/inverse.js';
import { operators } from './content/operators.js';
import { release } from './content/release.js';
import { capstone, reviews } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';
import { equationNotation } from './content/notation.js';

/** One loader for each file of labs, so a lesson fetches only the file it needs. */
const lab = load => name => lazy(() => load().then(module => ({ default: module[name] })));
const heatLab = lab(() => import('./labs/HeatLabs.jsx'));
const fitLab = lab(() => import('./labs/FitLabs.jsx'));
const stateLab = lab(() => import('./labs/StateLabs.jsx'));
const releaseLab = lab(() => import('./labs/ReleaseLabs.jsx'));

function unit(id, title, lessons) {
  return {
    id, title, lessons,
    assessment: { id: id + '-review', title: title + ' review', questions: reviews[id] },
  };
}

const curriculum = [
  {
    id: 'foundations',
    title: 'Foundations',
    description: 'Explain a cooling instrument and establish a numerical reference.',
    units: [unit('heat-reference', 'A trustworthy heat reference', heat)],
  },
  {
    id: 'applied',
    title: 'Applied',
    description: 'Compare fitted predictions with a baseline, enforce known physics and estimate a property from observations.',
    units: [
      unit('fast-approximations', 'Fast approximations', surrogates),
      unit('physical-constraints', 'Physical constraints', constraints),
      unit('infer-and-update', 'Estimates from readings', inverse),
    ],
  },
  {
    id: 'advanced',
    title: 'Advanced',
    description: 'Reuse models across physical inputs and decide what the resulting evidence supports.',
    units: [
      unit('reusable-dynamics', 'Dynamics and operators', operators),
      unit('engineering-release', 'Engineering release', release),
    ],
  },
];

export default {
  id: 'scientific-machine-learning-physics-informed-modeling',
  title: 'Scientific Machine Learning & Physics-Informed Modeling',
  summary: 'Learn how to fit, check and compare learned physical models for cooling, motion and transport.',
  overview: {
    discipline: 'simulation-computing',
    difficulty: 'Foundations',
    minutes: curriculum.flatMap(group => group.units).flatMap(unit => unit.lessons).reduce((total, lesson) => total + lesson.minutes, 0),
    audience: 'STEM practitioners who can read plots, interpret an elementary slope and rearrange a formula. Lessons refresh derivatives, projection and uncertainty before they are used. A browser suffices for the labs. Optional Python examples use a CPU.',
    objectives: [
      'Compare conventional, learned and hybrid models for stated heat transfer conditions.',
      'Evaluate errors of a surrogate separately from its residuals, constraints and costs.',
      'Estimate a physical parameter and distinguish parameter estimates from updates to a state.',
      'Compare neural dynamics and operator approaches, check transfer and record an engineering decision.',
    ],
    prerequisites: [
      { label: 'Required preparation', note: 'Read a plotted function, convert basic units and rearrange a short equation. The course introduces the physics of the example.' },
      { label: 'Optional refresher · AI & Machine Learning', courseId: 'ai-ml', lessonId: 'foundations-sup-eval', note: 'Review held-out prediction and model comparison before fitting surrogates.' },
      { label: 'Optional refresher · Numerical Methods', courseId: 'numerical-methods', lessonId: 'partial-differential-equations', note: 'Refresh centred differences before the heat solver.' },
      { label: 'Optional refresher · Statistics', courseId: 'probability-statistics-data-analysis', lessonId: 'variation-and-uncertainty', note: 'Review variation before using modeled uncertainty.' },
      { label: 'Further study · Modeling & Simulation', courseId: 'modeling-simulation', lessonId: 'verification-and-validation', note: 'Distinguish simulation verification and validation.' },
      { label: 'Further study · Scientific & High-Performance Computing', courseId: 'hpc', lessonId: 'hpc-clusters-slurm-profiling', note: 'Profile simulation workloads on a target machine.' },
      { label: 'Further study · Verification, Validation & Accreditation', courseId: 'verification-validation-accreditation', lessonId: 'numerical-verification', note: 'Build numerical verification evidence beyond the teaching strip.' },
    ],
  },
  curriculum,
  glossary,
  reference,
  equationNotation,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'cooling-rate': { title: 'Warm or cool a point by its neighbours', Component: heatLab('NeighbourLab') },
    'heat-reference': { title: 'Compare exact and numerical cooling', Component: heatLab('HeatLab') },
    'split-runs': { title: 'Hold back points or whole runs', Component: heatLab('SplitLab') },
    'surrogate-comparison': { title: 'Compare surrogate predictions', Component: fitLab('ShapesLab') },
    'probe-uncertainty': { title: 'Predict a probe reading with a band', Component: fitLab('ProbeLab') },
    'train-network': { title: 'Train a small network', Component: fitLab('TrainingLab') },
    'derivative-steps': { title: 'Find a slope in two ways', Component: fitLab('DerivativeLab') },
    'constraint-fit': { title: 'Fit and inspect the physical constraints', Component: fitLab('ConstraintLab') },
    'inverse-estimate': { title: 'Estimate diffusivity from synthetic observations', Component: stateLab('InverseLab') },
    'step-sensitivity': { title: 'Carry a sensitivity through the steps', Component: stateLab('SensitivityLab') },
    'blend-forecast': { title: 'Correct a forecast with readings', Component: stateLab('BlendLab') },
    'rate-to-motion': { title: 'Turn a learned rate into motion', Component: stateLab('MotionLab') },
    'heat-operator': { title: 'Compare predicted fields from a new start', Component: stateLab('OperatorLab') },
    'keep-frequencies': { title: 'Keep some frequencies and drop the rest', Component: releaseLab('FrequencyLab') },
    'shared-transfer': { title: 'Move dye between cells', Component: releaseLab('TransferLab') },
    'check-conditions': { title: 'Report errors by kind of start', Component: releaseLab('ConditionLab') },
    'break-even': { title: 'Find when a fitted model pays off', Component: releaseLab('CostLab') },
    'route-runs': { title: 'Choose a limit for the fitted map', Component: releaseLab('RouteLab') },
  },
};
