import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import {
  capstone, communicationReview, coordinationReview, evidenceReview, modelReview,
  resilienceReview, storageReview, timeReview, transactionReview,
} from './content/assessments.js';
import { coordination, storage, time } from './content/data.js';
import { communication, models } from './content/foundations.js';
import { evidence, resilience, transactions } from './content/operations.js';
import { glossary, reference } from './content/reference.js';

const foundationLab = name => lazy(() => import('./labs/FoundationLabs.jsx').then(module => ({ default: module[name] })));
const timeLab = name => lazy(() => import('./labs/TimeLabs.jsx').then(module => ({ default: module[name] })));
const replicaLab = name => lazy(() => import('./labs/ReplicaLabs.jsx').then(module => ({ default: module[name] })));
const operationLab = name => lazy(() => import('./labs/OperationLabs.jsx').then(module => ({ default: module[name] })));

export default {
  id: 'distributed-systems',
  title: 'Distributed Systems',
  summary: 'Learn how networked services communicate, agree and recover, from a single timed-out request to a replicated service under load.',
  overview: {
    discipline: 'software-development',
    difficulty: 'Applied',
    minutes: 479,
    audience: 'Software developers and STEM professionals designing or operating services across multiple nodes.',
    objectives: [
      'Trace network exchanges and distinguish an unknown outcome from a confirmed effect.',
      'Compute logical timestamps and explain whether events are causally ordered.',
      'Compare replication, consistency, agreement and transaction guarantees under explicit fault assumptions.',
      'Size a service under load and defend its architecture with reproducible failure and recovery evidence.',
    ],
    prerequisites: [
      { label: 'Required preparation: trace a request that times out, and follow two operations that interleave on shared state. The first unit teaches both skills with worked timelines.' },
      { label: 'Use arithmetic and simple probability for latency, queue and quorum examples. The latency lesson works a two-call case before generalising.' },
      { label: 'Optional refreshers: transport choices for timeouts, and data races for interleaved operations. The first lessons link them where they first matter.' },
      { label: 'Optional for the reproducible Node examples: run a script from a terminal.' },
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Follow state, messages and ordering evidence across independently running processes.',
      units: [
        { id: 'system-models', title: 'System and failure models', lessons: models, assessment: modelReview },
        { id: 'service-communication', title: 'Service communication', lessons: communication, assessment: communicationReview },
        { id: 'time-and-causality', title: 'Time and causality', lessons: time, assessment: timeReview },
      ],
    },
    {
      id: 'coordination',
      title: 'State and coordination',
      description: 'Decide what can be read, written or committed through failures.',
      units: [
        { id: 'data-replication', title: 'Replication and consistency', lessons: storage, assessment: storageReview },
        { id: 'agreement', title: 'Agreement and ownership', lessons: coordination, assessment: coordinationReview },
        { id: 'workflow-recovery', title: 'Transactions and workflows', lessons: transactions, assessment: transactionReview },
      ],
    },
    {
      id: 'operations',
      title: 'Service operations',
      description: 'Keep essential work within capacity and evaluate recovery with controlled experiments.',
      units: [
        { id: 'resilience', title: 'Serving through faults', lessons: resilience, assessment: resilienceReview },
        { id: 'architecture-evidence', title: 'Evidence and architecture', lessons: evidence, assessment: evidenceReview },
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  labs: {
    interleave: { title: 'Interleave two handlers', Component: foundationLab('InterleaveLab') },
    exchange: { title: 'Compare a lost request and a lost reply', Component: foundationLab('ExchangeLab') },
    fanout: { title: 'Wait for the slowest call', Component: foundationLab('FanoutLab') },
    redelivery: { title: 'Crash a worker and offer its job again', Component: foundationLab('RedeliveryLab') },
    intervals: { title: 'Compare two uncertain timestamps', Component: timeLab('IntervalLab') },
    clocks: { title: 'Follow causality across process clocks', Component: timeLab('ClockLab') },
    quorum: { title: 'Overlap a write set and a read set', Component: replicaLab('QuorumLab') },
    linearize: { title: 'Place a read beside a write', Component: timeLab('ReadLab') },
    replicas: { title: 'Read three replicas across a partition', Component: replicaLab('ReplicaLab') },
    voters: { title: 'Split and stop a group of voters', Component: replicaLab('VoterLab') },
    election: { title: 'Elect a leader and commit a log entry', Component: replicaLab('ElectionLab') },
    fencing: { title: 'Wake a worker after its lease', Component: replicaLab('FencingLab') },
    commit: { title: 'Crash the coordinator of a transfer', Component: operationLab('CommitLab') },
    saga: { title: 'Undo the finished steps of a booking', Component: operationLab('SagaLab') },
    retries: { title: 'Multiply calls with retries', Component: operationLab('RetryLab') },
    failure: { title: 'Keep a queue bounded during a worker outage', Component: operationLab('QueueLab') },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
