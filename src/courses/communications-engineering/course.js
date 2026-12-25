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

const foundationLabs = () => import('./labs/FoundationLabs.jsx');
const waveLabs = () => import('./labs/WaveLabs.jsx');
const codingLabs = () => import('./labs/CodingLabs.jsx');
const receiverLabs = () => import('./labs/ReceiverLabs.jsx');
const sharingLabs = () => import('./labs/SharingLabs.jsx');
const systemLabs = () => import('./labs/SystemLabs.jsx');
const lab = (title, load, name) => ({ title, Component: lazy(() => load().then(module => ({ default: module[name] }))) });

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
    airtime: lab('Frame time and duty', foundationLabs, 'AirtimeLab'),
    'link-budget': lab('Received power and margin', foundationLabs, 'LinkBudgetLab'),
    entropy: lab('Uncertainty before and after', foundationLabs, 'EntropyLab'),
    bandwidth: lab('Two limits on the rate', foundationLabs, 'BandwidthLab'),
    waveforms: lab('A message on a carrier', waveLabs, 'AnalogLab'),
    keying: lab('Bits on a carrier', waveLabs, 'KeyingLab'),
    symbols: lab('From one wave to a cloud of symbols', waveLabs, 'SymbolLab'),
    constellation: lab('Symbols in noise', waveLabs, 'ConstellationLab'),
    eye: lab('Pulse overlap and the eye opening', waveLabs, 'EyeLab'),
    detect: lab('What each check can miss', codingLabs, 'DetectLab'),
    coding: lab('A burst across two codewords', codingLabs, 'BurstLab'),
    viterbi: lab('Keep the cheapest path', codingLabs, 'ViterbiLab'),
    timing: lab('Find the start, then follow the phase', receiverLabs, 'TimingLab'),
    multipath: lab('One echo at eight tones', receiverLabs, 'ResponseLab'),
    guard: lab('Tones that separate and a guard that helps', sharingLabs, 'BlockLab'),
    spreading: lab('Pick one station by its pattern', sharingLabs, 'SpreadingLab'),
    mimo: lab('Two antennas and two symbols', sharingLabs, 'MimoLab'),
    capture: lab('What the converter keeps', systemLabs, 'CaptureLab'),
    energy: lab('Where the battery energy goes', systemLabs, 'EnergyLab'),
    trials: lab('What a clean run proves', systemLabs, 'TrialsLab'),
  },
};
