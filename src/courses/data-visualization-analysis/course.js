import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { withUnitIntroductions } from '../unit-introductions.js';
import introductions from './content/introductions.js';
import { questions, grain, quality, marks, axes, distributions, exploration, confounding } from './content/foundations.js';
import { alignment, sampling, timeFrequency, colour, fields, maps, dimensions, uncertainty, comparison } from './content/scientific.js';
import { linked, dashboard, streaming, evaluation, communication, publication } from './content/delivery.js';
import {
  questionsAssessment, encodingAssessment, associationAssessment, temporalAssessment, spatialAssessment,
  comparisonAssessment, dashboardAssessment, publicationAssessment, capstone, lessonChecks,
} from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

function withCheck(lesson) {
  return { ...lesson, knowledgeCheck: lessonChecks[lesson.id] };
}

export default {
  id: 'data-visualization-analysis',
  title: 'Data Visualization & Analysis',
  summary: 'Choose charts that make comparisons clear, build interactive views and show where their conclusions come from.',
  overview: {
    discipline: 'modeling',
    difficulty: 'Applied',
    minutes: 452,
    audience: 'STEM practitioners who need to analyse measurements, compare models or communicate evidence.',
    objectives: [
      'Define an answerable question, audit the observation grain and document quality and coverage.',
      'Choose and validate visual encodings for distributions, time series, fields and multivariate data.',
      'Compare observations and forecasts using uncertainty, residuals, paired evidence and sensitivity.',
      'Design accessible linked views and publish a reproducible analytical claim.',
    ],
    prerequisites: [
      { label: 'Probability, Statistics & Data Analysis', courseId: 'probability-statistics-data-analysis', lessonId: 'confidence-intervals', note: 'Refresh confidence intervals before comparing estimates and predictions.' },
      { label: 'Data Engineering', courseId: 'data-engineering', lessonId: 'de-event-time', note: 'Review event-time contracts before aligning observations and model outputs.' },
      { label: 'UX Design & Human-Computer Interaction', courseId: 'human-computer-interaction', lessonId: 'ux-usability-testing-metrics', note: 'Extend the dashboard work into usability and task-based evaluation.' },
      { label: 'Computer Graphics & Visualization', courseId: 'gfx', lessonId: 'gfx-cameras-projections-frustums', note: 'Review how projection changes what a spatial view preserves.' },
      { label: 'Scientific & High-Performance Computing', courseId: 'hpc', lessonId: 'hpc-verification-reproducibility-tradeoffs', note: 'Extend reproducible model comparisons into data-intensive scientific workflows.' },
    ],
  },
  equationNotation,
  curriculum: withUnitIntroductions([
    {
      id: 'foundations',
      title: 'Analysis and visual encoding',
      description: 'Frame the analysis, check the observations and choose comparisons a reader can inspect.',
      units: [
        { id: 'questions-and-observations', title: 'Questions and observations', lessons: [withCheck(questions), grain, quality], assessment: questionsAssessment },
        { id: 'visual-encoding-and-exploration', title: 'Visual encoding and exploration', lessons: [marks, axes, distributions, exploration], assessment: encodingAssessment },
        { id: 'associations', title: 'Associations', lessons: [confounding], assessment: associationAssessment },
      ],
    },
    {
      id: 'scientific-analysis',
      title: 'Scientific analysis',
      description: 'Make compatible comparisons of sampled signals, spatial data and uncertain predictions.',
      units: [
        { id: 'time-and-signals', title: 'Time and signals', lessons: [alignment, sampling, timeFrequency], assessment: temporalAssessment },
        { id: 'spatial-and-multivariate-data', title: 'Spatial and multivariate data', lessons: [colour, fields, maps, dimensions], assessment: spatialAssessment },
        { id: 'comparison-and-uncertainty', title: 'Comparison and uncertainty', lessons: [withCheck(uncertainty), comparison], assessment: comparisonAssessment },
      ],
    },
    {
      id: 'interactive-delivery',
      title: 'Interactive delivery and publication',
      description: 'Build linked analytical experiences and communicate a claim that another reader can regenerate.',
      units: [
        { id: 'analytical-dashboards', title: 'Analytical dashboards', lessons: [withCheck(linked), dashboard, streaming], assessment: dashboardAssessment },
        { id: 'evidence-and-release', title: 'Evidence and release', lessons: [evaluation, communication, publication], assessment: publicationAssessment },
      ],
    },
  ], introductions),
  labs: {
    'chart-axes': { title: 'Compare chart types and scaling', Component: lazy(() => import('./labs/ChartLab.jsx')) },
    distribution: { title: 'Change bins and inspect an outlier', Component: lazy(() => import('./labs/DistributionLab.jsx')) },
    confounding: { title: 'Compare pooled and within-terrain results', Component: lazy(() => import('./labs/ConfoundingLab.jsx')) },
    'sampling-spectrum': { title: 'Sample a signal and find its peak', Component: lazy(() => import('./labs/SamplingLab.jsx')) },
    'colour-encoding': { title: 'Compare signed and magnitude colour encodings', Component: lazy(() => import('./labs/ColourLab.jsx')) },
    'model-uncertainty': { title: 'Compare predictions, residuals and intervals', Component: lazy(() => import('./labs/ModelLab.jsx')) },
    'linked-views': { title: 'Brush linked station views', Component: lazy(() => import('./labs/LinkedLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
