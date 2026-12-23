import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { attachChecks, capstone, unitChecks } from './content/assessments.js';
import { boundaries, execution } from './content/foundations.js';
import { communication, storage } from './content/io.js';
import memory from './content/memory.js';
import { diagnostics, services } from './content/operations.js';
import { glossary, reference } from './content/reference.js';

function unit(id, title, lessons) {
  return {
    id: `os-unit-${id}`,
    title,
    lessons: attachChecks(lessons),
    assessment: { id: `os-${id}-review`, ...unitChecks[id] },
  };
}

const curriculum = [
  {
    id: 'os-foundations',
    title: 'Foundations',
    description: 'Trace privilege transitions and reason about processes and competition for CPU time.',
    units: [
      unit('boundaries', 'OS interfaces and boot', boundaries),
      unit('execution', 'Processes and scheduling', execution),
    ],
  },
  {
    id: 'os-applied',
    title: 'Applied',
    description: 'Follow addresses, names and handles through memory, storage and communication.',
    units: [
      unit('memory', 'Virtual memory and pressure', memory),
      unit('storage', 'Filesystems and I/O', storage),
      unit('communication', 'Interprocess communication', communication),
    ],
  },
  {
    id: 'os-advanced',
    title: 'Advanced',
    description: 'Operate bounded services and build an evidence-based diagnostic and deployment plan.',
    units: [
      unit('services', 'Isolation and service supervision', services),
      unit('diagnostics', 'Diagnostics and restricted deployments', diagnostics),
    ],
  },
];

export default {
  id: 'os',
  title: 'Linux & Operating Systems',
  summary: 'Trace how an operating system manages execution, memory and storage, then use those mechanisms to diagnose and operate Linux services.',
  overview: {
    discipline: 'computer-systems-networking',
    difficulty: 'Foundations',
    minutes: 1365,
    audience: 'STEM professionals and software engineers who want to reason about operating systems and maintain restricted Linux services.',
    objectives: [
      'Trace requests across user and kernel space, from boot through process exit.',
      'Compare scheduling policies and calculate response, turnaround and translation costs under stated assumptions.',
      'Predict memory, inode and descriptor lifetime across common Linux operations.',
      'Choose IPC, privilege and resource controls for a bounded service.',
      'Diagnose resource incidents and reproduce deployment evidence without privileged or public-network access.',
    ],
    prerequisites: [
      { label: 'Required preparation: basic programming and comfort reading a terminal transcript, meaning the command, its columns and units, and whether a report is a total since boot or an interval. Lessons with Linux commands include expected-output transcripts, so a Linux environment is optional.' },
      { label: 'Other courses are optional. Where a lesson relies on a related topic, it links a refresher at that point.' },
    ],
  },
  equationNotation,
  curriculum,
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'process-tree': { title: 'Replay a process tree', Component: lazy(() => import('./labs/ProcessLab.jsx')) },
    'cpu-scheduler': { title: 'Compare CPU scheduling timelines', Component: lazy(() => import('./labs/SchedulerLab.jsx')) },
    'virtual-memory': { title: 'Translate virtual addresses', Component: lazy(() => import('./labs/MemoryLab.jsx')) },
    'inode-links': { title: 'Follow links and open descriptors', Component: lazy(() => import('./labs/InodeLab.jsx')) },
    'durable-write': { title: 'Save a checkpoint and cut the power', Component: lazy(() => import('./labs/PublishLab.jsx')) },
    'pipe-ends': { title: 'Fill, drain and close a pipe', Component: lazy(() => import('./labs/PipeLab.jsx')) },
    'cpu-quota': { title: 'Spend a CPU budget', Component: lazy(() => import('./labs/QuotaLab.jsx')) },
  },
};
