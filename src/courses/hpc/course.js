import { lazy } from 'react';
import { workflows, floatingPoint, dense, sparse } from './content/foundations.js';
import { locality, libraries, architecture } from './content/kernels.js';
import { threads, ranks, decomposition, gpu } from './content/parallel.js';
import { scaling, roofline, io, clusters, verification } from './content/evidence.js';
import { modelReview, storageReview, kernelReview, parallelReview, decompositionReview,
  measurementReview, campaignReview, capstone } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';
import equationNotation from './content/equation-notation.js';

const lab = load => name => lazy(() => load().then(module => ({ default: module[name] })));
const numberLab = lab(() => import('./labs/NumberLabs.jsx'));
const memoryLab = lab(() => import('./labs/MemoryLabs.jsx'));
const teamLab = lab(() => import('./labs/TeamLabs.jsx'));
const evidenceLab = lab(() => import('./labs/EvidenceLabs.jsx'));

export default {
  id: 'hpc',
  equationNotation,
  title: 'Scientific & High-Performance Computing',
  summary: 'Run scientific calculations on processors and accelerators, then check their answers and see how performance changes as the work grows.',
  overview: {
    discipline: 'simulation-computing',
    difficulty: 'Applied',
    minutes: 1265,
    audience: 'STEM practitioners who know basic numerical methods and programming and want to implement, measure and verify scientific workloads.',
    objectives: [
      'Choose precision, layouts and numerical library routines using error and traffic budgets.',
      'Implement race-free OpenMP loops, MPI halo exchange and a resident accelerator pipeline.',
      'Interpret scaling, Roofline, allocation and I/O evidence at matched scopes.',
      'Verify a parallel solver against an exact field and deliver a reproducible performance and output record.',
    ],
    prerequisites: [
      { label: 'Required preparation: follow a numerical array update, recognise approximation or rounding error, and check program output. The first lesson updates five cells by hand before any vectorised code.' },
      { label: 'Discretisation and convergence: the recurring skills are explained in the first lesson and again in the verification lesson, with a worked five-cell update and a refinement table. For a guided local route or targeted equivalent, use Error sources and convergence, Discretize space in a PDE and Verify convergence, cost and decision margin in Numerical Methods, linked where each skill is used.' },
      { label: 'Compiler requirement: the Python and NumPy examples need only an interpreter. The vectorisation and cache-blocking, OpenMP, MPI and GPU-offload examples need a C++ compiler, with an MPI wrapper or offload-capable compiler where the lesson says so. The cluster lesson needs a Slurm site. Every compiled lesson works its numbers by hand in the text.' },
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Set the discrete and numerical contract, then count storage and work.',
      units: [
        { id: 'model-and-precision', title: 'Scientific workflow and precision', lessons: [workflows, floatingPoint], assessment: modelReview },
        { id: 'data-representation', title: 'Dense and sparse data', lessons: [dense, sparse], assessment: storageReview },
      ],
    },
    {
      id: 'applied',
      title: 'Applied execution',
      description: 'Map kernels to memory, hardware lanes, threads and ranks.',
      units: [
        { id: 'numerical-kernels', title: 'Locality, libraries and architecture', lessons: [locality, libraries, architecture], assessment: kernelReview },
        { id: 'parallel-kernels', title: 'Shared and distributed execution', lessons: [threads, ranks], assessment: parallelReview },
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced performance and practice',
      description: 'Choose decompositions and hardware from measured numerical evidence.',
      units: [
        { id: 'decomposition-and-offload', title: 'Decomposition and offload', lessons: [decomposition, gpu], assessment: decompositionReview },
        { id: 'performance-evidence', title: 'Scaling and bottleneck evidence', lessons: [scaling, roofline], assessment: measurementReview },
        { id: 'scientific-production', title: 'Archives, clusters and verification', lessons: [io, clusters, verification], assessment: campaignReview },
      ],
    },
  ],
  labs: {
    'heat-steps': { title: 'Take time steps and watch the patch', Component: numberLab('HeatLab') },
    'sum-rounding': { title: 'Add 0.1 many times', Component: numberLab('SumLab') },
    'array-addresses': { title: 'Walk through an array in memory', Component: numberLab('AddressLab') },
    'sparse-formats': { title: 'Sparse matrix and SpMV format explorer', Component: numberLab('SparseLab') },
    'cache-stride': { title: 'Cache blocking and stride trace', Component: memoryLab('CacheLab') },
    'blocked-multiply': { title: 'Choose a tile for a matrix product', Component: memoryLab('MultiplyLab') },
    'lane-branches': { title: 'Split the lanes at a branch', Component: memoryLab('BranchLab') },
    'row-schedule': { title: 'Share uneven rows between threads', Component: teamLab('ScheduleLab') },
    'edge-exchange': { title: 'Pass edge values between ranks', Component: teamLab('ExchangeLab') },
    'domain-halos': { title: 'Domain decomposition and halo budget', Component: teamLab('HaloLab') },
    'offload-budget': { title: 'Is the trip to the GPU worth it?', Component: teamLab('OffloadLab') },
    'scaling-test': { title: 'Add ranks to a fixed or growing job', Component: evidenceLab('ScalingLab') },
    'roofline': { title: 'Roofline model explorer', Component: evidenceLab('RooflineLab') },
    'chunk-shape': { title: 'Choose the shape of a chunk', Component: evidenceLab('ChunkLab') },
    'job-placement': { title: 'Place ranks and threads on a node', Component: evidenceLab('JobLab') },
    'refine-and-check': { title: 'Refine the grid and check the error', Component: evidenceLab('RefineLab') },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
