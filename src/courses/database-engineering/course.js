import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { modeling } from './content/relational.js';
import { storage } from './content/storage.js';
import { transactions } from './content/transactions.js';
import { engines, operations } from './content/application.js';
import { scale, specialties } from './content/advanced.js';
import { capstone, reviews } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

function unit(id, title, lessons) {
  return { id: 'db-unit-' + id, title, lessons, assessment: reviews[id] };
}

const curriculum = [
  {
    id: 'db-foundations', title: 'Foundations',
    description: 'Design an observation schema, query it and inspect the work behind the result.',
    units: [
      unit('modeling', 'Relational modelling and SQL', modeling),
      unit('storage', 'Storage, indexes and execution', storage),
    ],
  },
  {
    id: 'db-applied', title: 'Applied',
    description: 'Protect changes from concurrency, interruptions and incompatible clients.',
    units: [
      unit('transactions', 'Transactions and crash recovery', transactions),
      unit('engines', 'Embedded and document databases', engines),
      unit('operations', 'Schema changes, access and recovery', operations),
    ],
  },
  {
    id: 'db-advanced', title: 'Advanced',
    description: 'Reason about data placement, specialised workloads and the cost of operating multiple stores.',
    units: [
      unit('scale', 'Replication, placement and maintenance', scale),
      unit('specialties', 'Specialised data workloads', specialties),
    ],
  },
];

function lab(title, exportName) {
  return {
    title,
    Component: lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module[exportName] }))),
  };
}

export default {
  id: 'database-engineering',
  title: 'Database Engineering',
  summary: 'Design a relational schema, troubleshoot queries and transactions, and operate databases for a synthetic atmospheric monitoring network.',
  overview: {
    discipline: 'software',
    difficulty: 'Foundations',
    minutes: curriculum.flatMap(group => group.units).flatMap(unit => unit.lessons)
      .reduce((total, lesson) => total + lesson.minutes, 60),
    audience: 'STEM professionals and software engineers studying practical data modelling, query execution and database operations.',
    prerequisites: [
      { label: 'Required preparation — read a small table and follow conditions in a short program. The first lesson teaches SQL from a populated fixture.' },
      { label: 'Optional refresher — trees and hash tables in the storage unit, and overlapping reads and writes in the transactions unit. Each lesson introduces the ideas where they first matter.' },
    ],
    objectives: [
      'Model measurement identity, integrity and relationships, then write SQL that preserves the intended result grain.',
      'Select an access path and diagnose estimates, work and plan changes.',
      'Diagnose a concurrent anomaly and specify a transaction, retry and recovery strategy.',
      'Plan a schema rollout, privileges, backup and restore against an operational contract.',
      'Select storage engines and placement by workload, authority, freshness and recovery obligations.',
    ],
  },
  equationNotation,
  curriculum,
  capstone,
  glossary,
  reference,
  labs: {
    'lab-db-01': lab('Compare B+ tree and sorted-run lookup', 'IndexLab'),
    'lab-db-02': lab('Explore an EXPLAIN-style plan', 'PlanLab'),
    'lab-db-03': lab('Replay concurrent station pauses', 'IsolationLab'),
    'lab-db-04': lab('Search a neighbour graph', 'VectorLab'),
    'lab-db-05': lab('Compare inner and left joins', 'JoinLab'),
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
