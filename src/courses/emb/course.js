import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { processorsAndMemory, signalsAndTime } from './content/foundations.js';
import { asynchronousAcquisition, busesAndFirmware } from './content/applied.js';
import { realtime } from './content/realtime.js';
import { dependabilityAndEnergy, evidenceAndDeployment } from './content/deployment.js';
import { capstone, units } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

const unit = (id, title, assessment, lessons) => ({ id, title, assessment, lessons });

export default {
  id: 'emb',
  title: 'Embedded & Real-Time Systems',
  summary: 'Write software that works directly with hardware, captures readings on time and recovers from faults in the field.',
  overview: {
    discipline: 'computer-systems-networking',
    difficulty: 'Foundations',
    minutes: 1585,
    audience: 'STEM professionals who can read basic C or C++, do simple timing arithmetic and work with logic levels. Host exercises require no target board.',
    objectives: [
      'Select a processor and memory layout from an acquisition and recovery contract.',
      'Configure and reason about GPIO, data conversion, timers, interrupts, DMA and wired peripheral buses.',
      'Compute RM and EDF schedulability under stated assumptions and account for blocking and jitter.',
      'Design a verifiable, low-power acquisition node with bounded recovery and a Linux gateway boundary.',
    ],
    prerequisites: [
      { label: 'Required preparation: read short C or C++ statements used for firmware practice. The register lesson begins with a bit-mask and pointer refresher on an 8-bit row.' },
      { label: 'Circuit and sampling skills: the GPIO and data-conversion lesson names the current, resistance and sampling ideas it uses, works each as a short trace, and links targeted refreshers where they first matter.' },
      { label: 'Orientation: the Advanced real-time design group shifts from device mechanics to applied timing analysis. It adds worst-case execution budgets, ceiling counts of releases and iterative response-time calculations.' },
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'hardware-foundations',
      title: 'Foundations',
      description: 'Establish how instructions reach hardware and how devices sample and control physical signals.',
      units: [
        unit('processors-memory', 'Processors and memory', units.processor, processorsAndMemory),
        unit('signals-time', 'Signals and time', units.signals, signalsAndTime),
      ],
    },
    {
      id: 'firmware-practice',
      title: 'Applied firmware',
      description: 'Move asynchronous measurements through bounded interrupts, DMA buffers and serial links.',
      units: [
        unit('asynchronous-acquisition', 'Asynchronous acquisition', units.acquisition, asynchronousAcquisition),
        unit('buses-firmware', 'Buses and firmware', units.buses, busesAndFirmware),
      ],
    },
    {
      id: 'real-time-design',
      title: 'Advanced real-time design',
      description: 'Move from device mechanics to applied timing analysis, prove deadlines in a stated model, and design field recovery, power and verification around the evidence.',
      units: [
        unit('real-time-execution', 'Real-time execution', units.realtime, realtime),
        unit('dependability-energy', 'Dependability and energy', units.dependability, dependabilityAndEnergy),
        unit('evidence-deployment', 'Evidence and deployment', units.deployment, evidenceAndDeployment),
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'register-write': { title: 'Clear one flag without losing another', Component: lazy(() => import('./labs/RegisterLab.jsx')) },
    'pin-and-adc': { title: 'Give a pin a level and a voltage a number', Component: lazy(() => import('./labs/PinLab.jsx')) },
    'timer-pwm': { title: 'Shape a pulse with a counter', Component: lazy(() => import('./labs/TimerLab.jsx')) },
    'interrupt-latency': { title: 'Catch two short pulses', Component: lazy(() => import('./labs/InterruptLab.jsx')) },
    'dma-halves': { title: 'Read one half while the other fills', Component: lazy(() => import('./labs/DmaLab.jsx')) },
    'serial-bus': { title: 'Read a byte from the wire', Component: lazy(() => import('./labs/SerialLab.jsx')) },
    'can-arbitration': { title: 'Let two nodes send at once', Component: lazy(() => import('./labs/ArbitrationLab.jsx')) },
    'real-time-scheduler': { title: 'Schedule tasks with RM and EDF', Component: lazy(() => import('./labs/SchedulerLab.jsx')) },
    'priority-inversion': { title: 'Free a sampler stuck behind a lock', Component: lazy(() => import('./labs/InversionLab.jsx')) },
    'watchdog-window': { title: 'Catch a program that stops making progress', Component: lazy(() => import('./labs/WatchdogLab.jsx')) },
    'energy-budget': { title: 'Make a battery last five years', Component: lazy(() => import('./labs/EnergyLab.jsx')) },
  },
};
