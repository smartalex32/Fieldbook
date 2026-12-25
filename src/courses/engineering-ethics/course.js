import { lazy } from 'react';
import { accountabilityLessons } from './content/accountability.js';
import { accountabilityAssessment, capstone, dutiesAssessment, evidenceAssessment, informationAssessment } from './content/assessments.js';
import { dutiesLessons } from './content/duties.js';
import { evidenceLessons } from './content/evidence.js';
import { glossary } from './content/glossary.js';
import { informationLessons } from './content/information.js';

const lab = (title, component, load) => ({ title, Component: lazy(() => load().then(module => ({ default: module[component] }))) });
const loadDuties = () => import('./labs/DutyLabs.jsx');
const loadEvidence = () => import('./labs/EvidenceLabs.jsx');

export default {
  id: 'engineering-ethics',
  title: 'Engineering Ethics',
  summary: 'Learn to make and document engineering decisions when professional duties, uncertain evidence and public interests compete.',
  overview: {
    discipline: 'technical-leadership',
    difficulty: 'Foundations',
    minutes: 248,
    audience: 'STEM professionals who want to reason about professional obligations, evidence and accountability in day-to-day and advanced engineering decisions.',
    prerequisites: [{
      label: 'Required preparation',
      note: 'Read a short technical note, identify who made a claim, compare options against a stated condition and interpret a simple count or proportion.',
    }],
    objectives: [
      'Distinguish ethical reasons, adopted professional standards and legal duties.',
      'Document a conflict of interest and protect the independence of an affected decision.',
      'Recommend a hold or a bounded release using evidence, controls and clear authority.',
      'Handle participant research, privacy, security reporting and reuse of work responsibly.',
      'Compare environmental and AI impacts and write a decision that can be challenged and revised.',
    ],
  },
  curriculum: [
    {
      id: 'ethics-foundations',
      title: 'Foundations',
      description: 'Connect professional responsibilities to the people affected.',
      units: [
        { id: 'professional-duties', title: 'Professional duties', lessons: dutiesLessons, assessment: dutiesAssessment },
      ],
    },
    {
      id: 'applied-judgement',
      title: 'Applied judgement',
      description: 'Use evidence carefully and make responsible decisions about safety, research and information.',
      units: [
        { id: 'safety-evidence-and-research', title: 'Evidence, safety and research', lessons: evidenceLessons, assessment: evidenceAssessment },
        { id: 'information-duties', title: 'Duties around information', lessons: informationLessons, assessment: informationAssessment },
      ],
    },
    {
      id: 'advanced-ethics-decisions',
      title: 'Advanced decisions',
      description: 'Trace impacts over time and make decisions other people can review and revise.',
      units: [
        { id: 'public-impact-and-accountability', title: 'Public impact and accountability', lessons: accountabilityLessons, assessment: accountabilityAssessment },
      ],
    },
  ],
  glossary,
  reference: {
    sheet: [
      { title: 'Check authority', text: 'State the ethical reason. Identify the adopted code, standard or procedure and how it applies. Confirm the jurisdiction, role and legal trigger with qualified review.', lessonId: 'duties-and-authority' },
      { title: 'Manage a conflict', text: 'Record the interest, affected decision and earlier influence. Transfer the judgement to an independent person and confirm any applicable restrictions.', lessonId: 'declare-and-manage-conflicts' },
      { title: 'Recommend a safety hold', text: 'State the evidence and operating limits, the public exposure, the interim control and the authority that can act. Define the evidence and review needed to restore operation.', lessonId: 'safety-release-decisions' },
      { title: 'Correct a claim', text: 'Preserve the original data and claim. Reconcile eligible and attempted populations, communicate the correction to decision makers and retain the evidence path.', lessonId: 'preserve-data-integrity' },
      { title: 'Plan participant review', text: 'Document the purpose, methods, recruitment, voluntary consent, access and retention. Seek an independent determination before recruiting or collecting data.', lessonId: 'protect-research-participants' },
      { title: 'Report and follow up securely', text: 'Use the designated channel and send the minimum evidence. Assign triage, remediation and communication owners. Check applicable notice duties and confirm remediation.', lessonId: 'coordinate-a-disclosure' },
      { title: 'Review information use', text: 'Name the purpose and smallest useful record. Set access and retention. Review new uses for permission, privacy exposure and legal applicability.', lessonId: 'design-for-privacy' },
      { title: 'Check reuse rights', text: 'Record the asset, source, licence or permission and intended distribution. Retain required credit and confirm who can approve release.', lessonId: 'check-rights-before-reuse' },
      { title: 'Compare equivalent service', text: 'Define a shared service and boundary. Show changes in operating and upstream burdens. Ask who bears each impact and what evidence could alter the choice.', lessonId: 'compare-environmental-burdens' },
      { title: 'Review AI in use', text: 'Preserve group counts, rates and operating conditions. Verify authority to override, a staffed fallback and an accessible correction route.', lessonId: 'govern-ai-in-use' },
      { title: 'Write a reviewable decision', text: 'Record the evidence, constraints, alternatives, authority, dissent, action owners and review trigger. Preserve why the decision changed.', lessonId: 'write-and-revisit-a-decision' },
    ],
  },
  capstone,
  labs: {
    'duty-reach': lab('See which duties reach an engineer', 'AuthorityLab', loadDuties),
    'conflict-control': lab('Move the judgement to someone else', 'InfluenceLab', loadDuties),
    'release-evidence': { title: 'Release evidence rehearsal', Component: lazy(() => import('./labs/ReleaseLab.jsx')) },
    'run-count': lab('Settle the six open runs', 'RunCountLab', loadEvidence),
    'notice-clock': lab('Work out who must be told', 'NoticeLab', loadEvidence),
    'small-groups': lab('Hide people in a count', 'SmallGroupLab', loadEvidence),
    'locker-energy': { title: 'Compare electricity over the years', Component: lazy(() => import('./labs/LockerLab.jsx')) },
    'group-errors': lab('Look inside an average', 'GroupErrorLab', loadEvidence),
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
