import { lazy } from 'react';
import { applications } from './content/applications.js';
import { capstone, reviews } from './content/assessments.js';
import { ranking } from './content/centrality.js';
import { dynamics } from './content/dynamics.js';
import { flows } from './content/flows.js';
import { graphModels } from './content/graph-models.js';
import { matrices } from './content/matrices.js';
import { mesoscale } from './content/mesoscale.js';
import { randomNetworks } from './content/random-networks.js';
import { equationNotation, glossary, reference } from './content/reference.js';
import { structure } from './content/structure.js';

const unit = (id, title, lessons, assessment) => ({ id, title, lessons, assessment });

const curriculum = [
  {
    id: 'foundations',
    title: 'Foundations',
    description: 'Represent connections and prove what the wiring permits.',
    units: [
      unit('graph-models', 'Graphs as models', graphModels, reviews.models),
      unit('graph-structure', 'Structure and proof', structure, reviews.structure),
      unit('matching-cuts-flows', 'Matching, cuts and flows', flows, reviews.flows),
    ],
  },
  {
    id: 'applied',
    title: 'Applied',
    description: 'Measure positions, patterns and group structure, and test them against baselines.',
    units: [
      unit('graph-matrices', 'Matrices of a graph', matrices, reviews.matrices),
      unit('centrality-ranking', 'Centrality and ranking', ranking, reviews.ranking),
      unit('network-models', 'Random network models', randomNetworks, reviews.random),
      unit('mesoscale-structure', 'Communities and higher-order structure', mesoscale, reviews.mesoscale),
    ],
  },
  {
    id: 'advanced',
    title: 'Advanced',
    description: 'Model processes, failures and learning on networks under stated assumptions.',
    units: [
      unit('dynamics-on-networks', 'Processes on networks', dynamics, reviews.dynamics),
      unit('resilience-learning', 'Robustness and learning on graphs', applications, reviews.applications),
    ],
  },
];

const units = curriculum.flatMap(group => group.units);
const lessonMinutes = units.flatMap(entry => entry.lessons).reduce((total, lesson) => total + lesson.minutes, 0);

export default {
  id: 'graph-theory-network-science',
  title: 'Graph Theory & Network Science',
  summary: 'Prove properties of graphs, measure connected systems, and test how structure affects ranking, spreading and resilience.',
  overview: {
    discipline: 'applied-mathematics',
    difficulty: 'Applied',
    minutes: lessonMinutes + 6 * units.length + 45,
    audience: 'STEM professionals who work with dependencies, communication links, infrastructure or ecological interactions.',
    prerequisites: [
      { label: 'Required preparation · Read sets and pairs and follow a short contradiction or induction proof.', note: 'The first two units show the graph arguments step by step.' },
      { label: 'Optional refresher · Trace breadth-first search and read an adjacency list.', note: 'Useful for distances and for reading the downloadable code.' },
      { label: 'Required preparation for the Applied group · Multiply a matrix by a vector and compute a conditional probability.', note: 'The matrix and random-model openings refresh these skills before they are used.' },
      { label: 'Optional refresher · Read a short Python or JavaScript program.', note: 'All lesson calculations can be followed without running code.' },
    ],
    objectives: [
      'Encode a relationship and certify paths, connectivity, matchings and flows under a stated graph convention.',
      'Use matrices, random walks and centrality to measure a graph and compare patterns with a justified null model.',
      'Explain what determines spreading, consensus, robustness and message passing, and communicate the limits of network evidence.',
    ],
  },
  curriculum,
  glossary,
  reference,
  equationNotation,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    transfer: { title: 'Catch a connecting train', Component: lazy(() => import('./labs/TransferLabs.jsx').then(m => ({ default: m.TransferLab }))) },
    messages: { title: 'Pass a reading one hop', Component: lazy(() => import('./labs/TransferLabs.jsx').then(m => ({ default: m.MessageLab }))) },
    cables: { title: 'Connect three buildings', Component: lazy(() => import('./labs/DecisionLabs.jsx').then(m => ({ default: m.CableLab }))) },
    traffic: { title: 'Test a free shortcut', Component: lazy(() => import('./labs/DecisionLabs.jsx').then(m => ({ default: m.TrafficLab }))) },
    'graph-explorer': { title: 'Build and inspect a graph', Component: lazy(() => import('./labs/GraphExplorer.jsx')) },
    'cut-flow': { title: 'Certify a flow or a matching', Component: lazy(() => import('./labs/CutFlow.jsx')) },
    spectral: { title: 'Read a graph’s Laplacian spectrum', Component: lazy(() => import('./labs/Spectral.jsx')) },
    centrality: { title: 'Compare importance scores', Component: lazy(() => import('./labs/Centrality.jsx')) },
    'random-graph': { title: 'Generate and measure random networks', Component: lazy(() => import('./labs/RandomNetworks.jsx')) },
    community: { title: 'Find and test communities', Component: lazy(() => import('./labs/Community.jsx')) },
    process: { title: 'Run a process on a network', Component: lazy(() => import('./labs/Process.jsx')) },
    resilience: { title: 'Remove vertices and watch the largest component', Component: lazy(() => import('./labs/Resilience.jsx')) },
  },
};
