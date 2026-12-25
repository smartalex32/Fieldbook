import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { capstone, reviews } from './content/assessments.js';
import { largeData, limits } from './content/advanced.js';
import { containers, contracts, ordering } from './content/foundations.js';
import { graphs } from './content/graphs.js';
import { indexes } from './content/indexes.js';
import { glossary, reference } from './content/reference.js';
import { strategies } from './content/strategies.js';

function loadLab(title, loadModule, name) {
  return { title, Component: lazy(() => loadModule().then((module) => ({ default: module[name] }))) };
}

const loadChoice = () => import('./labs/ChoiceLabs.jsx');
const loadCost = () => import('./labs/CostLabs.jsx');
const loadData = () => import('./labs/DataLabs.jsx');
const loadGraph = () => import('./labs/GraphLabs.jsx');
const loadIndex = () => import('./labs/IndexLabs.jsx');
const loadSequence = () => import('./labs/SequenceLabs.jsx');

export default {
  id: 'algorithms-data-structures',
  title: 'Algorithms & Data Structures',
  summary: 'Learn to prove, choose and test algorithms for indexed data, graphs, scheduling and large engineering workloads.',
  overview: {
    discipline: 'software-development',
    difficulty: 'Foundations',
    minutes: 668,
    audience: 'STEM professionals who can write programs and want to choose, implement and verify algorithms under practical limits.',
    prerequisites: [
      { label: 'Programming with functions, loops and arrays', note: 'Trace indices and follow a function that updates local state.' },
      { label: 'School algebra', note: 'Read powers, inequalities and small sums. The course introduces recurrence and cost notation before using it.' },
    ],
    objectives: [
      'State an algorithm contract and prove that an invariant holds through termination.',
      'Choose a data structure and defend its operation and storage costs.',
      'Trace search, sorting, graph, scheduling and streaming methods through a concrete input.',
      'Design a deterministic engineering pipeline and substantiate its correctness and resource bounds.',
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'foundations', title: 'Foundations', description: 'Specify results, count work and choose representations for common operations.',
      units: [
        { id: 'contracts-and-cost', title: 'Contracts and cost', lessons: contracts, assessment: reviews.contracts },
        { id: 'sequences-and-keys', title: 'Sequences and keys', lessons: containers, assessment: reviews.containers },
        { id: 'search-and-order', title: 'Search and order', lessons: ordering, assessment: reviews.ordering },
      ],
    },
    {
      id: 'applied', title: 'Applied', description: 'Build query indexes, examine directed networks and choose a solution strategy.',
      units: [
        { id: 'indexes-and-groups', title: 'Indexes and groups', lessons: indexes, assessment: reviews.indexes },
        { id: 'graph-search-and-flows', title: 'Graph search and flows', lessons: graphs, assessment: reviews.graphs },
        { id: 'design-strategies', title: 'Design strategies', lessons: strategies, assessment: reviews.strategies },
      ],
    },
    {
      id: 'advanced', title: 'Advanced', description: 'Handle data movement, uncertain information and problems with expensive exact solutions.',
      units: [
        { id: 'large-data-and-practical-costs', title: 'Large data and practical costs', lessons: largeData, assessment: reviews.largeData },
        { id: 'limits-and-decisions', title: 'Limits and decisions', lessons: limits, assessment: reviews.limits },
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    scan: loadLab('Check the rule at every step', loadSequence, 'ScanLab'),
    growth: loadLab('Trace work growth', loadCost, 'GrowthLab'),
    ring: loadLab('Fill and empty a ring', loadSequence, 'RingLab'),
    collisions: loadLab('Follow a collision', loadSequence, 'CollisionLab'),
    order: loadLab('Trace search and sort', loadSequence, 'OrderLab'),
    trees: loadLab('Watch a tree rebalance', loadIndex, 'TreeLab'),
    heap: loadLab('Keep the smallest key ready', loadIndex, 'HeapLab'),
    ranges: loadLab('Add up a range from stored totals', loadIndex, 'RangesLab'),
    routes: loadLab('Explore a directed graph', loadGraph, 'RoutesLab'),
    flow: loadLab('Send data through a relay network', loadGraph, 'FlowLab'),
    window: loadLab('Slide a window over samples', loadSequence, 'WindowLab'),
    spanning: loadLab('Connect the stations cheaply', loadGraph, 'SpanningLab'),
    decisions: loadLab('Build a capacity table', loadChoice, 'DecisionsLab'),
    bounds: loadLab('Leave branches that cannot win', loadChoice, 'BoundsLab'),
    match: loadLab('Slide a pattern along a text', loadData, 'MatchLab'),
    summary: loadLab('Store keys in a few bits', loadData, 'BloomLab'),
    memory: loadLab('Inspect memory traffic', loadCost, 'MemoryLab'),
    paging: loadLab('Compare two cache rules', loadChoice, 'PagingLab'),
  },
};
