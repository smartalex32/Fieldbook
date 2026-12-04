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
  summary: 'Design embedded firmware from hardware registers and sampled signals through real-time deadlines, recovery and field verification.',
  overview: {
    discipline: 'software',
    difficulty: 'Foundations',
    minutes: 1550,
    audience: 'STEM professionals who can read basic C or C++, do simple timing arithmetic and work with logic levels. Host exercises require no target board.',
    objectives: [
      'Select a processor and memory layout from an acquisition and recovery contract.',
      'Configure and reason about GPIO, data conversion, timers, interrupts, DMA and wired peripheral buses.',
      'Compute RM and EDF schedulability under stated assumptions and account for blocking and jitter.',
      'Design a verifiable, low-power acquisition node with bounded recovery and a Linux gateway boundary.',
    ],
    prerequisites: [
      { label: 'Read basic C or C++ and use bit masks, voltage, current and logic levels.' },
    ],
  },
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
      description: 'Prove deadlines in a stated model and design field recovery, power and verification around the evidence.',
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
    'gpio-adc-pwm': { title: 'Virtual GPIO, ADC & PWM Workbench', Component: lazy(() => import('./labs/GpioLab.jsx')) },
    'interrupt-latency': { title: 'Interrupt Latency & ISR Preemption Sim', Component: lazy(() => import('./labs/InterruptLab.jsx')) },
    'serial-bus': { title: 'Serial Bus Timing & Protocol Decoder', Component: lazy(() => import('./labs/SerialLab.jsx')) },
    'real-time-scheduler': { title: 'RM & EDF Real-Time Scheduler Lab', Component: lazy(() => import('./labs/SchedulerLab.jsx')) },
  },
};
