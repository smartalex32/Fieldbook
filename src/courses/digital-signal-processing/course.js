import { lazy } from 'react';
import { capstone, clockCheck, filteringCheck, recordCheck, systemsCheck, transformCheck } from './content/assessments.js';
import { convolution, correlation, discreteSystems, sampledSignals, samplingAndAliasing } from './content/foundations.js';
import { fir, iir, resampling } from './content/practice.js';
import { glossary, reference } from './content/reference.js';
import { dft, dtft, windows, zTransform } from './content/spectra.js';

const lab = (title, name) => ({
  title,
  Component: lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module[name] }))),
});

export default {
  id: 'digital-signal-processing',
  title: 'Digital Signal Processing',
  summary: 'Follow sampled measurements from the sample clock through convolution, Fourier analysis, filters and rate conversion.',
  overview: {
    discipline: 'mathematics',
    difficulty: 'Applied',
    minutes: 210,
    audience: 'STEM professionals and software engineers analysing and processing sampled measurements.',
    prerequisites: [
      { label: 'Secondary-school algebra, sine and cosine, and basic programming with arrays.' },
      { label: 'Basic complex-number familiarity helps with the transform unit. A short rotation refresher is included.' },
    ],
    objectives: [
      'Predict aliases and set a sample rate and anti-alias filtering requirement.',
      'Use impulse response, convolution and correlation to explain discrete signals and systems.',
      'Interpret a windowed spectrum with explicit bin, amplitude and resolution conventions.',
      'Design and check FIR and IIR filters and qualify a rational rate-conversion pipeline.',
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Connect the sampling clock to discrete sequence operations and system output.',
      units: [
        { id: 'clocked-measurements', title: 'Clocked measurements', lessons: [sampledSignals, samplingAndAliasing], assessment: clockCheck },
        { id: 'discrete-systems', title: 'Discrete systems', lessons: [discreteSystems, convolution, correlation], assessment: systemsCheck },
      ],
    },
    {
      id: 'frequency-and-transforms',
      title: 'Frequency and transforms',
      description: 'Predict response and interpret spectra computed from finite records.',
      units: [
        { id: 'transform-analysis', title: 'Transform analysis', lessons: [dtft, zTransform], assessment: transformCheck },
        { id: 'finite-record-spectra', title: 'Finite-record spectra', lessons: [dft, windows], assessment: recordCheck },
      ],
    },
    {
      id: 'engineering-practice',
      title: 'Engineering practice',
      description: 'Specify and verify filter and sample-rate decisions for a measurement pipeline.',
      units: [
        { id: 'filters-and-rate-conversion', title: 'Filters and rate conversion', lessons: [fir, iir, resampling], assessment: filteringCheck },
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    aliasing: lab('Compare aliased tones', 'AliasingLab'),
    convolution: lab('Build convolution one shift at a time', 'ConvolutionLab'),
    'window-spectrum': lab('Inspect finite-record spectra', 'SpectrumLab'),
    'recursive-step': lab('Compare a recursive step response', 'RecursiveStepLab'),
    decimation: lab('Filter before retaining samples', 'DecimationLab'),
  },
};
