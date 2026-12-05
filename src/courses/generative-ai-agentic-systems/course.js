import { lazy } from 'react';
import { models, tokens, attention, sampling, weights, cache, serving } from './content/foundations.js';
import { runtimes, prompts, context, indexes, ranking, grounding } from './content/applied.js';
import { workflow, tools, loops, protocols, repository, review, evaluation, controls, release } from './content/advanced.js';
import { behavior, resources, runtime, retrieval, execution, coordination, operation, capstone } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

export default {
  id: 'generative-ai-agentic-systems',
  title: 'Generative AI & Agentic Systems',
  summary: 'Build and evaluate a grounded engineering assistant, from token sampling and inference budgets to bounded tool workflows and release gates.',
  overview: {
    discipline: 'modeling',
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
      { label: 'Read short programs, interpret proportions and follow a vector dot product.' },
      { label: 'Optional preparation in AI and Machine Learning, probability and statistics, data and database engineering, software architecture, scientific and high-performance computing, and Security+.' },
    ],
  },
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
    'inference-memory': { title: 'Inference memory', Component: lazy(() => import('./labs/MemoryLab.jsx')) },
    'context-allocation': { title: 'Context allocation', Component: lazy(() => import('./labs/ContextLab.jsx')) },
    'rank-evidence': { title: 'Rank evidence', Component: lazy(() => import('./labs/RetrievalLab.jsx')) },
    'bounded-tool-run': { title: 'Bounded tool run', Component: lazy(() => import('./labs/ToolLab.jsx')) },
    'policy-evaluation': { title: 'Policy evaluation', Component: lazy(() => import('./labs/EvaluationLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
