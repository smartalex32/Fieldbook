import { lazy } from 'react';
import { reviews, capstone } from './content/assessments.js';
import { logic } from './content/logic.js';
import { isa } from './content/isa.js';
import { singleCycle } from './content/datapath.js';
import { pipelining } from './content/pipelining.js';
import { prediction } from './content/prediction.js';
import { hierarchy } from './content/memory.js';
import { virtualMemory } from './content/virtual-memory.js';
import { multicore } from './content/multicore.js';
import { dataParallel } from './content/parallel-hardware.js';
import { decisions } from './content/performance.js';
import { glossary, reference } from './content/reference.js';
import equationNotation from './content/equation-notation.js';

const unit = (id, title, lessons, assessment) => ({ id, title, lessons, assessment });

const curriculum = [
  {
    id: 'foundations', title: 'Foundations', description: 'Build up from bits and clocked state to the contract that assembly code uses.',
    units: [
      unit('bits-and-state', 'Bits, gates and state', logic, reviews.logic),
      unit('instruction-set', 'The instruction set', isa, reviews.isa),
    ],
  },
  {
    id: 'processor', title: 'Processor', description: 'Trace an instruction, overlap its stages and find independent work.',
    units: [
      unit('single-cycle', 'The single-cycle processor', singleCycle, reviews.singleCycle),
      unit('pipelining', 'Pipelining', pipelining, reviews.pipelining),
      unit('prediction', 'Prediction and out-of-order execution', prediction, reviews.prediction),
    ],
  },
  {
    id: 'memory', title: 'Memory', description: 'Explain where data is kept, how fast it moves and how hardware finds it.',
    units: [
      unit('memory-hierarchy', 'The memory hierarchy', hierarchy, reviews.hierarchy),
      unit('hardware-virtual-memory', 'Virtual memory in hardware', virtualMemory, reviews.virtualMemory),
    ],
  },
  {
    id: 'parallel-hardware', title: 'Parallel hardware', description: 'Follow data across cores, vector lanes, GPU threads and accelerators.',
    units: [
      unit('multicore', 'Multicore and coherence', multicore, reviews.multicore),
      unit('data-parallel', 'SIMD, GPUs and accelerators', dataParallel, reviews.dataParallel),
    ],
  },
  {
    id: 'decisions', title: 'Decisions', description: 'Compare implementations under a workload, bandwidth and thermal budget.',
    units: [unit('performance-and-power', 'Performance, power and heat', decisions, reviews.performance)],
  },
];

const executionLabs = () => import('./labs/ExecutionLabs.jsx');
const memoryLabs = () => import('./labs/MemoryLabs.jsx');
const systemLabs = () => import('./labs/SystemLabs.jsx');
const lab = (title, load, name) => ({ title, Component: lazy(() => load().then(module => ({ default: module[name] }))) });

export default {
  id: 'computer-architecture',
  title: 'Computer Architecture',
  summary: 'Learn how processors execute instructions, move data and sustain parallel work within power and cooling limits.',
  overview: {
    discipline: 'computer-systems-networking', difficulty: 'Foundations',
    minutes: curriculum.flatMap(group => group.units).reduce(
      (total, { lessons }) => total + 15 + lessons.reduce((minutes, lesson) => minutes + lesson.minutes, 0), 90,
    ),
    audience: 'STEM professionals who write programs and want to understand what processors and memory do with them.',
    prerequisites: [
      { label: 'Read a short program with loops, functions and arrays, and interpret tables, simple rates and ratios.' },
      { label: 'Follow binary and hexadecimal arithmetic. The first unit refreshes both before assembly.' },
    ],
    objectives: [
      'Trace a load, a store and a branch through an RV32I datapath.',
      'Quantify the effect of forwarding, prediction and out-of-order issue on short instruction streams.',
      'Explain timings from cache geometry, DRAM behaviour, virtual address translation and coherence.',
      'Compare scalar, vector, GPU and accelerator implementations using workload measurements and a power budget.',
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
    datapath: lab('Trace an instruction through the datapath', executionLabs, 'DatapathLab'),
    pipeline: lab('Explore pipeline hazards and forwarding', executionLabs, 'PipelineHazardLab'),
    branch: lab('Compare branch predictors', executionLabs, 'BranchPredictorLab'),
    schedule: lab('Schedule a stream of instructions', executionLabs, 'ScheduleLab'),
    cache: lab('Follow a cache access', memoryLabs, 'CacheHierarchyLab'),
    memory: lab('Find the memory and compute ceilings', memoryLabs, 'MemoryRooflineLab'),
    translate: lab('Walk a virtual address', memoryLabs, 'TranslationLab'),
    coherence: lab('Track cache-line ownership', systemLabs, 'CoherenceLab'),
    performance: lab('Compare performance, power and offload', systemLabs, 'PerformanceLab'),
  },
};
