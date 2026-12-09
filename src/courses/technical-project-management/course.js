import { lazy } from 'react';
import { capstone, releaseAssessment, scheduleAssessment, scopeAssessment, statusAssessment } from './content/assessments.js';
import { deliveryLessons } from './content/delivery.js';
import { executionLessons } from './content/execution.js';
import { planningLessons } from './content/planning.js';
import { glossary, reference } from './content/reference.js';
import { schedulingLessons } from './content/scheduling.js';

export default {
  id: 'technical-project-management',
  title: 'Technical Project Management',
  summary: 'Learn to scope engineering work, build feasible schedules, track delivery evidence and recover a slipping release.',
  overview: {
    discipline: 'technical-leadership',
    difficulty: 'Applied',
    minutes: 265,
    audience: 'STEM professionals who have contributed to a team project and want to plan and control engineering delivery.',
    prerequisites: [{ label: 'Bring team project experience, the ability to read tables and timelines, and arithmetic with hours, working days and costs.' }],
    objectives: [
      'Write a testable scope and trace its deliverables into a work breakdown and estimate.',
      'Calculate critical paths and float, then evaluate feasibility against role capacity.',
      'Build a dated progress and cost forecast from accepted work and incurred cost.',
      'Use predictive commitments and adaptive feedback to manage dependencies and justify a release recovery.',
    ],
  },
  curriculum: [
    { id: 'plan-the-work', title: 'Plan the work', units: [
      { id: 'scope-and-estimation', title: 'Scope and estimation', lessons: planningLessons, assessment: scopeAssessment },
      { id: 'schedule-and-resources', title: 'Schedule and resources', lessons: schedulingLessons, assessment: scheduleAssessment },
    ] },
    { id: 'control-delivery', title: 'Control delivery', units: [
      { id: 'status-and-cost', title: 'Status and cost', lessons: executionLessons, assessment: statusAssessment },
      { id: 'release-and-recovery', title: 'Release and recovery', lessons: deliveryLessons, assessment: releaseAssessment },
    ] },
  ],
  labs: {
    'fixture-estimate': { title: 'Birch fixture estimate', Component: lazy(() => import('./labs/EstimateLab.jsx')) },
    'dependency-schedule': { title: 'Birch dependency schedule', Component: lazy(() => import('./labs/ScheduleLab.jsx')) },
    'bench-capacity': { title: 'Birch bench capacity', Component: lazy(() => import('./labs/CapacityLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
