import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { reviews, capstone } from './content/assessments.js';
import { coding } from './content/coding.js';
import { information } from './content/information.js';
import { links } from './content/links.js';
import { modulation } from './content/modulation.js';
import { receivers } from './content/receivers.js';
import { glossary, reference } from './content/reference.js';
import { sharing } from './content/sharing.js';
import { systems } from './content/systems.js';

const curriculum = [
  {
    id: 'foundations',
    title: 'Foundations',
    description: 'Read the signal chain and budget power, bandwidth and information.',
    units: [
      { id: 'links', title: 'Link and power budget', lessons: links, assessment: reviews.links },
      { id: 'information-limits', title: 'Information and limits', lessons: information, assessment: reviews.information },
    ],
  },
  {
    id: 'applied',
    title: 'Applied',
    description: 'Choose waveforms, measure symbol decisions and protect reports.',
    units: [
      { id: 'modulation', title: 'Modulation and decisions', lessons: modulation, assessment: reviews.modulation },
      { id: 'coding', title: 'Error control', lessons: coding, assessment: reviews.coding },
    ],
  },
  {
    id: 'advanced',
    title: 'Advanced',
    description: 'Recover symbols across changing paths and evaluate complete links.',
    units: [
      { id: 'receivers', title: 'Receiver recovery', lessons: receivers, assessment: reviews.receivers },
      { id: 'shared-channels', title: 'Shared and parallel channels', lessons: sharing, assessment: reviews.sharing },
      { id: 'systems', title: 'Systems and evaluation', lessons: systems, assessment: reviews.systems },
    ],
  },
];

const lessonMinutes = curriculum.flatMap(group => group.units).flatMap(unit => unit.lessons)
  .reduce((total, lesson) => total + lesson.minutes, 0);

export default {
  id: 'communications-engineering',
  title: 'Communications Engineering',
  summary: 'Follow a message from the sender to the receiver. Calculate signal and noise levels, then see how coding and receivers recover the message.',
  overview: {
    discipline: 'electromagnetics-photonics',
    difficulty: 'Foundations',
    minutes: lessonMinutes + 7 * 6 + 30,
    audience: 'STEM professionals learning to choose a waveform, protect its reports and evaluate a civilian link.',
    prerequisites: [
      { label: 'Start with secondary-school algebra, ratios, powers of ten, graph reading and counting binary states.' },
      { label: 'In-course readings introduce decibels, probability, complex coordinates, binary checks and delayed signal models before practice.' },
      { label: 'Optional Python and MATLAB-style examples use arrays and basic arithmetic.' },
    ],
    objectives: [
      'Budget received power, noise and bandwidth against a stated performance criterion.',
      'Compare modulation, decisions, error-control options and receiver impairments.',
      'Distinguish parallel, shared and spatial resources across representative link systems.',
      'Support a watershed telemetry decision with independent limits and stated evidence.',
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
    'link-budget': {
      title: 'Received power and margin',
      Component: lazy(() => import('./labs/BudgetLabs.jsx').then(module => ({ default: module.LinkBudgetLab }))),
    },
    bandwidth: {
      title: 'Noiseless and white-noise rate bounds',
      Component: lazy(() => import('./labs/BudgetLabs.jsx').then(module => ({ default: module.BandwidthLab }))),
    },
    waveforms: {
      title: 'Compare changes to a carrier',
      Component: lazy(() => import('./labs/WaveformLabs.jsx').then(module => ({ default: module.WaveformsLab }))),
    },
    eye: {
      title: 'Pulse overlap and the eye opening',
      Component: lazy(() => import('./labs/WaveformLabs.jsx').then(module => ({ default: module.EyeLab }))),
    },
    constellation: {
      title: 'Constellation decisions and bit error curve',
      Component: lazy(() => import('./labs/ConstellationLab.jsx')),
    },
    coding: {
      title: 'Try a burst across two codewords',
      Component: lazy(() => import('./labs/CodingLab.jsx')),
    },
    multipath: {
      title: 'Echo delay and cyclic prefix',
      Component: lazy(() => import('./labs/MultipathLab.jsx')),
    },
  },
};
