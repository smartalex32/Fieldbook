import { lazy } from 'react';
import { representation } from './content/representation.js';
import { semantics } from './content/semantics.js';
import { queries } from './content/queries.js';
import { integration } from './content/integration.js';
import { validation } from './content/validation.js';
import { retrieval } from './content/retrieval.js';
import { capstone, reviews } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

const unit = (id, title, lessons, review) => ({
  id, title,
  lessons: lessons.map(lesson => ({ illustration: Boolean(lesson.figureAfter), ...lesson })),
  assessment: reviews[review],
});

export default {
  id: 'knowledge-graphs-semantic-engineering',
  title: 'Knowledge Graphs & Semantic Engineering',
  summary: 'Build, query and validate a station knowledge graph, then test how well it retrieves evidence for an answer.',
  overview: {
    discipline: 'ai-data',
    difficulty: 'Foundations',
    minutes: 438,
    audience: 'STEM practitioners who want to connect engineering records and explain what the linked evidence supports. The course progresses from graph records to applied queries and advanced reasoning, release checks and retrieval evaluation.',
    objectives: [
      'Model requirements, equipment, runs and document revisions with stable identifiers.',
      'Explain what follows from class rules and what is required for a release.',
      'Write and compare RDF and property-graph queries for evidence paths.',
      'Resolve source identities and reconstruct the evidence available at a specified date.',
      'Compare graph-assisted and text retrieval, and audit the claims made from their results.',
    ],
    prerequisites: [
      { label: 'Required preparation', note: 'Read a small table, distinguish a record key from a display name, follow arrows and calculate fractions. Browser exercises require no external graph software. Optional offline examples supply setup instructions.' },
      { label: 'Optional refresher · Graph kinds', courseId: 'graph-theory-network-science', lessonId: 'graph-kinds', note: 'Review nodes and directed edges before drawing a station model.' },
      { label: 'Optional refresher · Requirements and traceability', courseId: 'digital-engineering-mbse', lessonId: 'requirements-and-traceability', note: 'Review how a requirement, design claim and measured result relate.' },
      { label: 'Optional refresher · Joins and aggregates', courseId: 'database-engineering', lessonId: 'db-sql-joins-aggregates', note: 'Review linking records on a shared key before querying graph patterns.' },
      { label: 'Optional refresher · Data lineage', courseId: 'data-engineering', lessonId: 'de-lineage', note: 'Review tracing inputs and processing steps before combining sources.' },
      { label: 'Optional refresher · Ranking and retrieval', courseId: 'generative-ai-agentic-systems', lessonId: 'ranking-and-retrieval', note: 'Review rank cutoffs and similarity scores before comparing retrieval systems.' },
    ],
  },
  curriculum: [
    {
      id: 'statements-and-meaning',
      title: 'Records, graphs and meaning',
      description: 'Describe station evidence and use a vocabulary to explain what its statements imply.',
      units: [
        unit('describe-station-evidence', 'Describe station evidence', representation, 'representation'),
        unit('explain-statement-meaning', 'Explain what statements mean', semantics, 'semantics'),
      ],
    },
    {
      id: 'queries-and-integration',
      title: 'Queries and integration',
      description: 'Find evidence paths, link records across sources and keep their revision histories.',
      units: [
        unit('find-graph-records', 'Find graph records', queries, 'queries'),
        unit('build-a-revisable-graph', 'Build a graph you can revise', integration, 'integration'),
      ],
    },
    {
      id: 'validation-and-retrieval',
      title: 'Validation and graph-backed retrieval',
      description: 'Check the completeness of a release and evaluate answers based on selected evidence.',
      units: [
        unit('check-a-release-graph', 'Check a release graph', validation, 'validation'),
        unit('retrieve-and-evaluate-evidence', 'Retrieve and evaluate evidence', retrieval, 'retrieval'),
      ],
    },
  ],
  labs: {
    'match-line-by-line': { title: 'Match a query line by line', Component: lazy(() => import('./labs/QueryLab.jsx')) },
    'follow-the-hops': { title: 'Follow the hops', Component: lazy(() => import('./labs/PathLab.jsx')) },
    'spread-of-a-search': { title: 'How far does a search spread?', Component: lazy(() => import('./labs/ExpandLab.jsx')) },
    'some-or-only': { title: 'Some pump or only pumps?', Component: lazy(() => import('./labs/PartsLab.jsx')) },
    'read-a-blank': { title: 'What does the blank mean?', Component: lazy(() => import('./labs/BlankLab.jsx')) },
    'store-the-result': { title: 'Where should a result live?', Component: lazy(() => import('./labs/StoreLab.jsx')) },
    'file-to-graph': { title: 'Read a file as a graph', Component: lazy(() => import('./labs/TripleLab.jsx')) },
    'match-two-records': { title: 'One pump or two?', Component: lazy(() => import('./labs/MatchLab.jsx')) },
    'two-dates': { title: 'What was known, and when?', Component: lazy(() => import('./labs/LedgerLab.jsx')) },
    'move-old-links': { title: 'Move old links to a new schema', Component: lazy(() => import('./labs/MigrateLab.jsx')) },
    'check-the-serial': { title: 'Check the serial', Component: lazy(() => import('./labs/ShapeLab.jsx')) },
    'three-results': { title: 'Query, reasoner and check side by side', Component: lazy(() => import('./labs/ReleaseLab.jsx')) },
    'construct-and-check': { title: 'Follow the subclass rule', Component: lazy(() => import('./labs/ConstructionLab.jsx')) },
    'find-the-step': { title: 'Find the step from pump to test', Component: lazy(() => import('./labs/OffsetLab.jsx')) },
    'collect-the-evidence': { title: 'Collect evidence for one answer', Component: lazy(() => import('./labs/CollectLab.jsx')) },
    'compare-ranked-evidence': { title: 'Compare three searches', Component: lazy(() => import('./labs/RetrievalLab.jsx')) },
  },
  capstone,
  glossary,
  reference,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
