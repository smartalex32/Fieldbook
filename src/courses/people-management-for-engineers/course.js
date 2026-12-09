import { lazy } from 'react';
import { capstone, conversationAssessment, developmentAssessment, performanceAssessment, roleAssessment, staffingAssessment, teamAssessment } from './content/assessments.js';
import { conversationLessons } from './content/conversations.js';
import { developmentLessons } from './content/development.js';
import { performanceLessons } from './content/performance.js';
import { glossary, reference } from './content/reference.js';
import { roleLessons } from './content/role-transition.js';
import { staffingLessons } from './content/staffing.js';
import { teamLessons } from './content/team-conditions.js';

export default {
  id: 'people-management-for-engineers',
  title: 'People Management for Engineers',
  summary: 'Learn to support engineering teams through feedback, delegation, career development, hiring and difficult decisions.',
  overview: {
    discipline: 'professional',
    difficulty: 'Foundations',
    minutes: 299,
    audience: 'STEM professionals who have contributed to a team and are considering or entering people management.',
    prerequisites: [
      { label: 'Team project experience', note: 'Bring experience reading a handoff or review note and comparing a weekly plan in hours. The course starts with no management or hiring background.' },
      { label: 'Technical Writing & Communication · Write a comment the author can act on', courseId: 'technical-writing-communication', lessonId: 'constructive-review', note: 'Optional before feedback. Practise anchoring a comment in observable work and making the request actionable.' },
      { label: 'Engineering Process & CMMI · Assign process ownership', courseId: 'engineering-process-cmmi', lessonId: 'assign-process-ownership', note: 'Optional before mapping authority. Review who owns a recurring process and who decides a specific case.' },
    ],
    objectives: [
      'Route technical, staffing and formal concerns to the roles authorised to handle them.',
      'Run a one-on-one that connects observable feedback, coaching and a checkable next step.',
      'Write a supported delegation agreement and a career development trial with observable evidence.',
      'Use comparable hiring evidence and prepare a supported onboarding and readiness check.',
      'Rebalance workload, protect speaking up and revise a management handoff when evidence changes.',
    ],
  },
  curriculum: [
    {
      id: 'manage-the-work-environment',
      title: 'Manage the work environment',
      description: 'Start with authority and practise conversations that improve the conditions for work.',
      units: [
        { id: 'role-transition', title: 'Role transition', lessons: roleLessons, assessment: roleAssessment },
        { id: 'everyday-conversations', title: 'Everyday conversations', lessons: conversationLessons, assessment: conversationAssessment },
      ],
    },
    {
      id: 'assign-grow-and-staff',
      title: 'Assign, grow and staff',
      description: 'Give people usable work agreements, development opportunities and a supported entry to the team.',
      units: [
        { id: 'delegation-and-growth', title: 'Delegation and growth', lessons: developmentLessons, assessment: developmentAssessment },
        { id: 'hiring-and-onboarding', title: 'Hiring and onboarding', lessons: staffingLessons, assessment: staffingAssessment },
      ],
    },
    {
      id: 'respond-when-work-changes',
      title: 'Respond when the work changes',
      description: 'Reconcile changing workload, performance evidence and concerns that need separate authority.',
      units: [
        { id: 'team-conditions', title: 'Team conditions', lessons: teamLessons, assessment: teamAssessment },
        { id: 'performance-and-difficult-cases', title: 'Performance and difficult cases', lessons: performanceLessons, assessment: performanceAssessment },
      ],
    },
  ],
  labs: {
    'feedback-evidence': { title: 'Alder feedback evidence', Component: lazy(() => import('./labs/FeedbackLab.jsx')) },
    'weekly-workload': { title: 'Alder weekly workload', Component: lazy(() => import('./labs/WorkloadLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
