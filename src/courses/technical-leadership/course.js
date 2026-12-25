import { lazy } from 'react';
import { architectureLessons } from './content/architecture.js';
import {
  architectureAssessment, capstone, directionAssessment, mentoringAssessment, ownershipAssessment,
} from './content/assessments.js';
import { directionLessons } from './content/direction.js';
import { glossary } from './content/glossary.js';
import { mentoringLessons } from './content/mentoring.js';
import { ownershipLessons } from './content/ownership.js';

const loadDecision = () => import('./labs/DecisionLabs.jsx');
const loadPractice = () => import('./labs/PracticeLabs.jsx');
const lab = (title, name, load) => ({ title, Component: lazy(() => load().then(module => ({ default: module[name] }))) });

export default {
  id: 'technical-leadership',
  title: 'Technical Leadership',
  summary: 'Learn to own engineering decisions, develop technical judgment in others and coordinate changes across teams.',
  overview: {
    discipline: 'technical-leadership',
    difficulty: 'Foundations',
    minutes: 191,
    audience: 'STEM professionals beginning to lead engineering work through peers, including engineers with project experience and no direct reports.',
    prerequisites: [
      { label: 'Required preparation · Describe a project handoff, read a labelled test result and add or subtract whole hours.' },
    ],
    objectives: [
      'Assign technical, interface, operating and staffing decisions to the people authorised to make them.',
      'Lead a technical review, decide within the tested envelope and coordinate a versioned handoff.',
      'Delegate an engineering outcome with defined discretion, then mentor a colleague through a fresh evidence check.',
      'Write a testable engineering standard, compare debt work within protected capacity and resolve a disagreement across teams.',
    ],
  },
  curriculum: [
    {
      id: 'own-a-technical-decision',
      title: 'Own a technical decision',
      description: 'Start with the roles, outcome and evidence that frame an engineering choice.',
      units: [
        { id: 'technical-ownership', title: 'Technical ownership', lessons: ownershipLessons, assessment: ownershipAssessment },
      ],
    },
    {
      id: 'lead-work-across-interfaces',
      title: 'Lead work across interfaces',
      description: 'Review a proposed design across its receiving teams and develop the people who deliver it.',
      units: [
        { id: 'architecture-and-coordination', title: 'Architecture and coordination', lessons: architectureLessons, assessment: architectureAssessment },
        { id: 'technical-team-development', title: 'Technical team development', lessons: mentoringLessons, assessment: mentoringAssessment },
      ],
    },
    {
      id: 'keep-decisions-current',
      title: 'Keep decisions current',
      description: 'Maintain shared evidence standards and reconsider a decision when conditions or priorities change.',
      units: [
        { id: 'engineering-direction', title: 'Standards, debt and disagreement', lessons: directionLessons, assessment: directionAssessment },
      ],
    },
  ],
  glossary,
  reference: {
    sheet: [
      { title: 'Route the decision', text: 'Name the decision, its scope and who can choose, challenge, approve or implement it. Record the evidence and the next decision point. Check each distinct authority before acting.', lessonId: 'map-decision-rights' },
      { title: 'Screen the alternatives', text: 'Write the mandatory conditions first. Compare preferences among eligible options. Record missing evidence as unknown, and specify who can supply the observation that would resolve it.', lessonId: 'frame-a-technical-decision' },
      { title: 'Close a technical finding', text: 'Link the criterion and versioned observation. Record a disposition, evidence needed, owner, verifier and review trigger. Carry the permitted scope and required approvals through the handoff.', lessonId: 'lead-the-design-review' },
      { title: 'Give an outcome and a checkpoint', text: 'State completion evidence and the room to choose an approach. Agree on an early checkpoint or an exception condition. Use a fresh problem to check that feedback transfers.', lessonId: 'delegate-an-engineering-outcome' },
      { title: 'Bound an exception', text: 'Record which part of the standard changes, who can approve it, the equivalent evidence, expiry, receiver and closure owner.', lessonId: 'set-an-engineering-standard' },
      { title: 'Compare debt work in the same window', text: 'Subtract protected hours from capacity. For each item, multiply the estimated hours avoided per activity by the expected occurrences. Sum only independent avoided effort, screen combined cost, then compare feasible plans against the stated objective.', lessonId: 'prioritise-technical-debt' },
      { title: 'Bring a disagreement to a decision', text: 'Identify disputed evidence, underlying interests and authority. Ask peers for an observable commitment. Keep dissent, the next decision and its review trigger in the record.', lessonId: 'work-through-disagreement' },
    ],
  },
  labs: {
    'alder-design-review': {
      title: 'Alder design review',
      Component: lazy(() => import('./labs/DesignReviewLab.jsx')),
    },
    'alder-debt-planning': {
      title: 'Alder debt planning',
      Component: lazy(() => import('./labs/DebtPlanningLab.jsx')),
    },
    'route-a-change': lab('Find who must say yes', 'ApprovalLab', loadDecision),
    'clear-the-backlog': lab('Clear the backlog in time', 'CatchUpLab', loadDecision),
    'ready-by-the-booking': lab('Be ready before the gallery opens', 'PacketLab', loadDecision),
    'does-it-change-the-choice': lab('Test whether a dispute matters', 'UpkeepLab', loadDecision),
    'place-the-checkpoint': lab('Place a checkpoint', 'CheckpointLab', loadPractice),
    'fool-the-check': lab('Try to fool a check', 'MatchLab', loadPractice),
    'close-the-exceptions': lab('Keep exceptions from piling up', 'ExceptionLab', loadPractice),
  },
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
