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

export default {
  id: 'devsecops-ci-cd',
  title: 'DevSecOps & CI/CD',
  summary: 'Take a municipal monitoring station change from review through a verified build, controlled deployment and observable recovery.',
  overview: {
    discipline: 'infrastructure',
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
  labs: {
    pipeline: { title: 'Schedule the station pipeline', Component: lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module.PipelineLab }))) },
    dependency: { title: 'Check locked inputs and advisory currency', Component: lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module.DependencyLab }))) },
    deployment: { title: 'Evaluate canary health and rollback', Component: lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module.DeploymentLab }))) },
    failure: { title: 'Trace the first failed boundary', Component: lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module.FailureLab }))) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
