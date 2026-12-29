import { lazy } from 'react';
import { capstone, conversationAssessment, developmentAssessment, performanceAssessment, roleAssessment, staffingAssessment, teamAssessment } from './content/assessments.js';
import { conversationLessons } from './content/conversations.js';
import { developmentLessons } from './content/development.js';
import { performanceLessons } from './content/performance.js';
import { glossary, reference } from './content/reference.js';
import { roleLessons } from './content/role-transition.js';
import { staffingLessons } from './content/staffing.js';
import { teamLessons } from './content/team-conditions.js';

const lab = (title, component, load) => ({ title, Component: lazy(() => load().then(module => ({ default: module[component] }))) });
const loadTalk = () => import('./labs/TalkLabs.jsx');
const loadAssign = () => import('./labs/AssignLabs.jsx');
const loadJoin = () => import('./labs/JoinLabs.jsx');
const loadTeam = () => import('./labs/TeamLabs.jsx');

export default {
  id: 'people-management-for-engineers',
  title: 'People Management for Engineers',
  summary: 'Learn to support engineering teams through feedback, delegation, career development, hiring and difficult decisions.',
  overview: {
    discipline: 'technical-leadership',
    difficulty: 'Foundations',
    minutes: 299,
    audience: 'STEM professionals who have contributed to a team and are considering or entering people management.',
    prerequisites: [
      { label: 'Team project experience', note: 'Bring experience reading a handoff or review note and comparing a weekly plan in hours. The course starts with no management or hiring background.' },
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
    'first-help': lab('Choose where to start helping', 'HelpLab', loadTalk),
    'meeting-rhythm': lab('Find how long a problem waits', 'CadenceLab', loadTalk),
    'who-settles-it': lab('Find who settles a change', 'DelegationLab', loadAssign),
    'who-can-attend': lab('Open a review to more people', 'AccessLab', loadAssign),
    'rate-one-answer': lab('Rate one answer', 'AnchorLab', loadJoin),
    'plan-the-first-week': lab('Prepare a first practice', 'FirstWeekLab', loadJoin),
    'weekly-workload': { title: 'Alder weekly workload', Component: lazy(() => import('./labs/WorkloadLab.jsx')) },
    'read-before-deciding': lab('Get the questions read in time', 'QuestionLab', loadTeam),
    'choose-the-sample': lab('See what a small sample hides', 'SampleLab', loadTeam),
    'claim-by-day': lab('Test a claim on each day', 'ClaimLab', loadTeam),
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
