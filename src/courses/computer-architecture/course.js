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

const lab = (title, load) => ({ title, Component: lazy(load) });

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
    integers: lab('Add two numbers in eight bits', () => import('./labs/IntegerLab.jsx')),
    adder: lab('Watch a carry move through an adder', () => import('./labs/AdderLab.jsx')),
    'clock-edge': lab('Find the fastest safe clock', () => import('./labs/ClockLab.jsx')),
    'call-stack': lab('Follow a call inside a call', () => import('./labs/CallStackLab.jsx')),
    encoding: lab('Build an instruction word', () => import('./labs/EncodingLab.jsx')),
    datapath: lab('Trace an instruction through the datapath', () => import('./labs/DatapathLab.jsx')),
    pipeline: lab('Step instructions through the pipeline', () => import('./labs/PipelineLab.jsx')),
    branch: lab('Compare branch predictors', () => import('./labs/BranchLab.jsx')),
    'issue-slots': lab('Fill the issue slots', () => import('./labs/IssueLab.jsx')),
    schedule: lab('Schedule a stream of instructions', () => import('./labs/ScheduleLab.jsx')),
    cache: lab('Follow a cache access', () => import('./labs/CacheLab.jsx')),
    memory: lab('Open DRAM rows and find the roof', () => import('./labs/MemoryLab.jsx')),
    translate: lab('Walk a virtual address', () => import('./labs/TranslationLab.jsx')),
    'tlb-reach': lab('See how much memory the TLB covers', () => import('./labs/TlbReachLab.jsx')),
    coherence: lab('Track the copies of a cache line', () => import('./labs/CoherenceLab.jsx')),
    'counter-race': lab('Let two cores add to one counter', () => import('./labs/CounterRaceLab.jsx')),
    'simd-lanes': lab('Fill the vector lanes', () => import('./labs/SimdLab.jsx')),
    warps: lab('Keep the lanes of a GPU busy', () => import('./labs/WarpLab.jsx')),
    offload: lab('Decide whether to offload', () => import('./labs/OffloadLab.jsx')),
    power: lab('Compare energy at four clock rates', () => import('./labs/PowerLab.jsx')),
    heat: lab('Stay below the temperature limit', () => import('./labs/ThermalLab.jsx')),
    amdahl: lab('Speed up one part of a program', () => import('./labs/AmdahlLab.jsx')),
    platforms: lab('Screen three platforms', () => import('./labs/PlatformLab.jsx')),
  },
};
