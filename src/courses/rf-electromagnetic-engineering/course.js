import { lazy } from 'react';
import { antenna, fieldMap, guidedWave, interfaceWave, radioLink, radioWave, receiverChain } from './content/introductions.js';
import { boundary, diffraction, fields, maxwell, polarisation, waves } from './content/foundations.js';
import { gain, lines, matching, radiation, smith, standing } from './content/applied.js';
import { budget, measurement, propagation, receivers } from './content/advanced.js';
import { antennaCheck, boundaryCheck, capstone, fieldCheck, instrumentCheck, lineCheck, linkCheck } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';
import equationNotation from './content/equation-notation.js';

export default {
  id: 'rf-electromagnetic-engineering',
  equationNotation,
  defaultLessonId: 'electric-and-magnetic-fields',
  title: 'RF & Electromagnetic Engineering',
  summary: 'Learn how radio waves travel through cables and space, how antennas send and receive them, and how to measure a radio link.',
  overview: {
    discipline: 'electromagnetics-photonics',
    difficulty: 'Foundations',
    minutes: 316,
    audience: 'STEM professionals and software engineers working with radio systems, antenna specifications or bench measurements.',
    prerequisites: [
      { label: 'The opening assumes you can read a graph and compare times and distances. For the field calculations, use secondary-school algebra, scientific notation and the sine and cosine of an angle.' },
    ],
    objectives: [
      'Explain field sources and apply wavelength, phase and polarisation to a measured wave.',
      'Predict reflection, standing waves and impedance transformations on a guided line.',
      'Interpret antenna patterns, gain, efficiency and receiving aperture.',
      'Build a civil link budget and design a receiver or antenna measurement with a stated reference plane.',
    ],
  },
  curriculum: [
    {
      id: 'foundations', title: 'Foundations',
      description: 'Build up from electric and magnetic fields to travelling waves and interfaces.',
      units: [
        { id: 'fields-and-waves', title: 'Fields and waves', lessons: [radioWave, fieldMap, fields, maxwell, waves], assessment: fieldCheck },
        { id: 'boundary-phenomena', title: 'Waves at boundaries', lessons: [interfaceWave, polarisation, boundary, diffraction], assessment: boundaryCheck },
      ],
    },
    {
      id: 'applied', title: 'Applied',
      description: 'Follow guided waves through an impedance match and into an antenna pattern.',
      units: [
        { id: 'guided-signals', title: 'Guided signals', lessons: [guidedWave, lines, standing, matching, smith], assessment: lineCheck },
        { id: 'antennas', title: 'Antennas', lessons: [antenna, radiation, gain], assessment: antennaCheck },
      ],
    },
    {
      id: 'advanced', title: 'Advanced',
      description: 'Predict link performance and test it with calibrated radio measurements.',
      units: [
        { id: 'civil-links', title: 'Civil radio links', lessons: [radioLink, propagation, budget], assessment: linkCheck },
        { id: 'receivers-and-instruments', title: 'Receivers and instrumentation', lessons: [receiverChain, receivers, measurement], assessment: instrumentCheck },
      ],
    },
  ],
  capstone,
  glossary,
  reference,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'travelling-wave': { title: 'Follow the phase of a travelling wave', Component: lazy(() => import('./labs/WaveLab.jsx')) },
    'standing-wave': {
      title: 'Compare standing-wave envelopes',
      Component: lazy(() => import('./labs/LineLabs.jsx').then(module => ({ default: module.StandingWaveLab }))),
    },
    'smith-chart': {
      title: 'Move along a lossless line',
      Component: lazy(() => import('./labs/LineLabs.jsx').then(module => ({ default: module.SmithLab }))),
    },
    'link-budget': { title: 'Compare received power and sensitivity', Component: lazy(() => import('./labs/LinkLab.jsx')) },
  },
};
