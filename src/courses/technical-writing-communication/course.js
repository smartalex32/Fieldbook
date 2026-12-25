import { lazy } from 'react';
import { briefingCheck, capstone, evidenceCheck, handoffCheck, writingCheck } from './content/assessments.js';
import { briefingLessons } from './content/briefings.js';
import { evidenceLessons } from './content/evidence.js';
import { glossary } from './content/glossary.js';
import { handoffLessons } from './content/handoffs.js';
import { writingLessons } from './content/writing.js';

const loadWriting = () => import('./labs/WritingLabs.jsx');
const loadEvidence = () => import('./labs/EvidenceLabs.jsx');
const lab = (title, name, load) => ({ title, Component: lazy(() => load().then(module => ({ default: module[name] }))) });

export default {
  id: 'technical-writing-communication',
  title: 'Technical Writing & Communication',
  summary: 'Learn to write explanations, engineering handoffs, reports and briefings that readers can use to make decisions.',
  defaultLessonId: 'writing-for-a-decision',
  overview: {
    discipline: 'technical-leadership',
    difficulty: 'Foundations',
    minutes: 148,
    audience: 'STEM professionals who want to explain engineering work, document decisions and communicate evidence to different readers.',
    prerequisites: [
      { label: 'Read short professional English, follow an ordered process and compare values in a labelled table.' },
    ],
    objectives: [
      'Revise an explanation for a named reader and give constructive, evidence-based review comments.',
      'Connect a verifiable requirement, design alternatives and a durable decision record.',
      'Report a measured result with its conditions, traceable evidence and uncertainty.',
      'Turn an engineering result into a bounded proposal and a short decision briefing.',
    ],
  },
  curriculum: [
    {
      id: 'engineering-writing',
      title: 'Writing for engineering work',
      description: 'Write for a reader’s decision and carry that purpose through an engineering handoff.',
      units: [
        { id: 'audience-and-revision', title: 'Audience and revision', lessons: writingLessons, assessment: writingCheck },
        { id: 'engineering-document-handoffs', title: 'Engineering handoffs', lessons: handoffLessons, assessment: handoffCheck },
      ],
    },
    {
      id: 'evidence-to-decisions',
      title: 'From test evidence to decisions',
      description: 'Trace measurements to a claim, then ask for a specific engineering decision.',
      units: [
        { id: 'evidence-and-uncertainty', title: 'Evidence and uncertainty', lessons: evidenceLessons, assessment: evidenceCheck },
        { id: 'approval-and-presentation', title: 'Approval and presentation', lessons: briefingLessons, assessment: briefingCheck },
      ],
    },
  ],
  glossary,
  reference: {
    sheet: [
      { title: 'Audience and action', text: 'Name who will use the artefact, what they already know and what they need to decide. Lead with the next action or finding and keep the evidence accessible.', lessonId: 'audience-and-explanations' },
      { title: 'Requirement handoff', text: 'Record the responsible system, trigger, observable completion, units, limit and operating conditions. Give the requirement a stable ID and link the rationale and verification method.', lessonId: 'requirements-handoff' },
      { title: 'Design review and decision record', text: 'Compare alternatives under the same conditions in the design document. When the team agrees, record the choice, status and consequences in an architecture decision record.', lessonId: 'decision-records' },
      { title: 'Report an observation and its limits', text: 'Name the record and expected set. Keep the raw outcomes, boundary and uncertainty near any derived result. State what the comparison supports and the test that could change it.', lessonId: 'reports-and-uncertainty' },
      { title: 'Proposal and briefing', text: 'Make a specific request with an owner, evidence and resources. Name the success criterion and stop condition. Bring back the decision after questions.', lessonId: 'decision-presentation' },
    ],
  },
  labs: {
    'reader-stops-here': lab('Reach the action in time', 'ReaderLab', loadWriting),
    'stop-the-clock': lab('Change one word of the rule', 'ClockLab', loadWriting),
    'share-the-link': lab('Share one link', 'PriorityLab', loadWriting),
    'draw-the-missing-time': lab('Draw a missing time', 'MissingLab', loadEvidence),
    'cross-the-deadline': lab('Test a time against the limit', 'DeadlineLab', loadEvidence),
    'open-the-gate': lab('Open the gate to the pilot', 'GateLab', loadEvidence),
    'four-of-four': lab('See what four successes can show', 'FourOfFourLab', loadEvidence),
    'parkline-revision': {
      title: 'Parkline claim revision',
      Component: lazy(() => import('./labs/RevisionLab.jsx')),
    },
  },
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
