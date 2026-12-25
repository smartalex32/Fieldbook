import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { capstone, lessonChecks, unitChecks } from './content/assessments.js';
import { collaboration, pipelineEngineering } from './content/foundations.js';
import { releaseMechanics, deploymentControl } from './content/delivery.js';
import { supplyChain, operations } from './content/assurance.js';
import { glossary, reference } from './content/reference.js';

const checksByLesson = new Map(lessonChecks.map(check => [check.lessonId, check]));

function unit(id, title, lessons, assessment) {
  return {
    id,
    title,
    assessment,
    lessons: lessons.map(lesson => ({
      ...lesson,
      markdown: true,
      minutes: lesson.minutes ?? 15,
      knowledgeCheck: {
        id: lesson.id + '-check',
        title: 'Check your understanding',
        questions: [checksByLesson.get(lesson.id)],
      },
    })),
  };
}

const collaborateLabs = () => import('./labs/CollaborateLabs.jsx');
const deliverLabs = () => import('./labs/DeliverLabs.jsx');
const assureLabs = () => import('./labs/AssureLabs.jsx');
function lab(title, load, name) {
  return { title, Component: lazy(async () => ({ default: (await load())[name] })) };
}

const labs = {
  'install-release': lab('Install and release on different days', collaborateLabs, 'InstallReleaseLab'),
  'combined-check': lab('Choose what the check really tests', collaborateLabs, 'CombinedCheckLab'),
  'release-trigger': lab('Compare two ways to start an installation', collaborateLabs, 'ReleaseTriggerLab'),
  pipeline: lab('Schedule the station pipeline', collaborateLabs, 'PipelineLab'),
  dependency: lab('Check locked inputs and advisory currency', collaborateLabs, 'DependencyLab'),
  'test-scope': lab('Find the smallest test that notices a fault', collaborateLabs, 'TestScopeLab'),
  'keep-for-rollback': lab('Keep a release long enough', deliverLabs, 'RetentionLab'),
  'image-platform': lab('Follow a tag to an image', deliverLabs, 'ImagePlatformLab'),
  'deploy-queue': lab('Queue two installations', deliverLabs, 'DeployQueueLab'),
  'credential-lifetime': lab('Choose how long a credential works', deliverLabs, 'CredentialLab'),
  deployment: lab('Evaluate canary health and rollback', deliverLabs, 'DeploymentLab'),
  reconcile: lab('Change a station that follows a record', deliverLabs, 'ReconcileLab'),
  'scan-gate': lab('Read three reports behind green jobs', assureLabs, 'ScanGateLab'),
  'advisory-match': lab('Find the stations that an advisory affects', assureLabs, 'AdvisoryLab'),
  'admission-check': lab('Check the origin of candidate B', assureLabs, 'AdmissionLab'),
  failure: lab('Trace the first failed boundary', assureLabs, 'FailureLab'),
  'lead-time': lab('Find where the lead time goes', assureLabs, 'LeadTimeLab'),
  'release-sample': lab('Examine the releases of a quarter', assureLabs, 'ReleaseSampleLab'),
};

export default {
  id: 'devsecops-ci-cd',
  title: 'DevSecOps & CI/CD',
  summary: 'Follow a software change from review through automated checks, a safe release and recovery if something goes wrong.',
  overview: {
    discipline: 'cybersecurity',
    difficulty: 'Foundations',
    minutes: 384,
    audience: 'STEM professionals and software engineers learning how to deliver and operate software with evidence.',
    objectives: [
      'Design a reviewed integration and verification pipeline with explicit job prerequisites and runner boundaries.',
      'Produce a traceable release with locked inputs, an immutable candidate and verified supply-chain evidence.',
      'Promote a candidate, contain rollout failures and choose recovery with attention to persistent data.',
      'Evaluate restricted-network delivery, service outcomes and compliance evidence for a stated scope.',
    ],
    prerequisites: [
      { label: 'Required preparation: read a small program, run a terminal command and interpret a timestamped record. Git, pipeline and delivery terms are introduced where they first appear.' },
      { label: 'Optional refreshers: the image lesson links to build recipes, registries and platforms in Containerization where those ideas first matter. Identity and access, container rollouts and service networking are further study.' },
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Follow a team’s change from a reviewed commit to a repeatable result.',
      units: [
        unit('collaborative-delivery', 'Collaborative delivery', collaboration, unitChecks[0]),
        unit('pipeline-engineering', 'Pipeline engineering', pipelineEngineering, unitChecks[1]),
      ],
    },
    {
      id: 'controlled-delivery',
      title: 'Controlled delivery',
      description: 'Publish a tested release and recover with attention to state and authority.',
      units: [
        unit('release-mechanics', 'Release mechanics', releaseMechanics, unitChecks[2]),
        unit('deployment-control', 'Deployment control', deploymentControl, unitChecks[3]),
      ],
    },
    {
      id: 'assurance-and-operations',
      title: 'Assurance and operations',
      description: 'Verify release origin and connect delivery decisions to operating evidence.',
      units: [
        unit('supply-chain', 'Software supply chain', supplyChain, unitChecks[4]),
        unit('operating-evidence', 'Operating evidence', operations, unitChecks[5]),
      ],
    },
  ],
  capstone,
  glossary,
  reference,
  labs,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
