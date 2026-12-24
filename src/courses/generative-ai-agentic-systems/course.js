import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { models, tokens, attention, sampling, weights, cache, serving } from './content/foundations.js';
import { runtimes, prompts, context, indexes, ranking, grounding } from './content/applied.js';
import { workflow, tools, loops, protocols, repository, review, evaluation, controls, release } from './content/advanced.js';
import { behavior, resources, runtime, retrieval, execution, coordination, operation, capstone } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

export default {
  id: 'generative-ai-agentic-systems',
  title: 'Generative AI & Agentic Systems',
  summary: 'Build and test an engineering assistant that uses reference material and tools. Measure its answers, cost and behaviour before release.',
  overview: {
    discipline: 'ai-data',
    difficulty: 'Foundations',
    minutes: 656,
    audience: 'STEM practitioners and software engineers building and evaluating generative AI systems.',
    objectives: [
      'Trace next-token generation and estimate inference memory and latency under explicit assumptions.',
      'Select a serving boundary and deliver cited answers using a versioned evidence pipeline.',
      'Design bounded tool workflows with approval, durable state and fallback.',
      'Compare a generative system with a deterministic baseline and justify a release decision.',
    ],
    prerequisites: [
      { label: 'Read short programs and interpret proportions. The attention lesson refreshes dot products and exponentiation where they first appear. AI and Machine Learning is optional deeper study.' },
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Trace a continuation and budget its runtime.',
      units: [
        { id: 'model-behaviour', title: 'Model behaviour', lessons: [models, tokens, attention, sampling], assessment: behavior },
        { id: 'inference-resources', title: 'Inference resources', lessons: [weights, cache, serving], assessment: resources },
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Deliver a cited answer within a model and data budget.',
      units: [
        { id: 'runtime-and-context', title: 'Runtime and context', lessons: [runtimes, prompts, context], assessment: runtime },
        { id: 'retrieval', title: 'Retrieval', lessons: [indexes, ranking, grounding], assessment: retrieval },
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Govern bounded tools and measure performance before release.',
      units: [
        { id: 'bounded-execution', title: 'Bounded execution', lessons: [workflow, tools, loops], assessment: execution },
        { id: 'composed-systems', title: 'Composed systems', lessons: [protocols, repository, review], assessment: coordination },
        { id: 'evaluation-and-release', title: 'Evaluation and release', lessons: [evaluation, controls, release], assessment: operation },
      ],
    },
  ],
  labs: {
    'toy-tokenisation': { title: 'Toy tokenisation', Component: lazy(() => import('./labs/TokenLab.jsx')) },
    'attention-row': { title: 'Causal attention row', Component: lazy(() => import('./labs/AttentionLab.jsx')) },
    'next-token': { title: 'Next-token distribution', Component: lazy(() => import('./labs/SamplingLab.jsx')) },
    'fit-one-weight': { title: 'Fit one weight', Component: lazy(() => import('./labs/WeightLab.jsx')) },
    'inference-memory': { title: 'Inference memory', Component: lazy(() => import('./labs/MemoryLab.jsx')) },
    'serving-batch': { title: 'Share one processor', Component: lazy(() => import('./labs/ServingLab.jsx')) },
    'reply-checks': { title: 'Check a model reply', Component: lazy(() => import('./labs/ReplyLab.jsx')) },
    'context-allocation': { title: 'Context allocation', Component: lazy(() => import('./labs/ContextLab.jsx')) },
    'cut-the-manual': { title: 'Cut the manual into chunks', Component: lazy(() => import('./labs/ChunkLab.jsx')) },
    'rank-evidence': { title: 'Rank evidence', Component: lazy(() => import('./labs/RetrievalLab.jsx')) },
    'claim-support': { title: 'Compare a claim with its record', Component: lazy(() => import('./labs/ClaimLab.jsx')) },
    'tool-gates': { title: 'Four gates before a tool', Component: lazy(() => import('./labs/GateLab.jsx')) },
    'bounded-tool-run': { title: 'Bounded tool run', Component: lazy(() => import('./labs/ToolLab.jsx')) },
    'review-join': { title: 'Join two workers', Component: lazy(() => import('./labs/ReviewLab.jsx')) },
    'policy-evaluation': { title: 'Policy evaluation', Component: lazy(() => import('./labs/EvaluationLab.jsx')) },
    'untrusted-text': { title: 'Untrusted text and layers', Component: lazy(() => import('./labs/TrustLab.jsx')) },
    'release-gates': { title: 'Release or hold', Component: lazy(() => import('./labs/ReleaseLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
