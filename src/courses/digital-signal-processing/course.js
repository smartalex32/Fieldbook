import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { capstone, clockCheck, filteringCheck, recordCheck, systemsCheck, transformCheck } from './content/assessments.js';
import { filters, frequencyView, memories, record, repeatedTrace, signal, system } from './content/introductions.js';
import { convolution, correlation, discreteSystems, sampledSignals, samplingAndAliasing } from './content/foundations.js';
import { fir, iir, resampling } from './content/practice.js';
import { glossary, reference } from './content/reference.js';
import { dft, dtft, windows, zTransform } from './content/spectra.js';

const lab = (title, load) => ({ title, Component: lazy(load) });

export default {
  id: 'digital-signal-processing',
  equationNotation,
  defaultLessonId: 'sampled-signals',
  title: 'Digital Signal Processing',
  summary: 'See how taking samples changes what you can measure. Use convolution, frequency analysis and filters to work with digital signals.',
  overview: {
    discipline: 'signal-processing-sensing',
    difficulty: 'Foundations',
    minutes: 265,
    audience: 'STEM professionals and software engineers analysing and processing sampled measurements.',
    prerequisites: [
      { label: 'Start with reading a graph and secondary-school algebra. Before calculating an alias, recognise the sine or cosine graph for a repeating trace.' },
      { label: 'Required before Transform analysis: find the magnitude and angle of a complex number, add two complex numbers and multiply by a unit rotation. Use the lesson refresher or bring equivalent skills.' },
      { label: 'Coding: follow indexed lists of samples in the worked examples. The lessons and browser labs require no coding. For the capstone, use basic arrays in code or equivalent calculations in a spreadsheet.' },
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
        { id: 'clocked-measurements', title: 'Clocked measurements', lessons: [signal, sampledSignals, repeatedTrace, samplingAndAliasing], assessment: clockCheck },
        { id: 'discrete-systems', title: 'Discrete systems', lessons: [system, discreteSystems, convolution, correlation], assessment: systemsCheck },
      ],
    },
    {
      id: 'frequency-and-transforms',
      title: 'Frequency and transforms',
      description: 'Refresh complex rotations, then use them to predict response and interpret spectra from finite records.',
      units: [
        { id: 'transform-analysis', title: 'Transform analysis', lessons: [frequencyView, dtft, memories, zTransform], assessment: transformCheck },
        { id: 'finite-record-spectra', title: 'Finite-record spectra', lessons: [record, dft, windows], assessment: recordCheck },
      ],
    },
    {
      id: 'engineering-practice',
      title: 'Engineering practice',
      description: 'Specify and verify filter and sample-rate decisions for a measurement pipeline.',
      units: [
        { id: 'filters-and-rate-conversion', title: 'Filters and rate conversion', lessons: [filters, fir, iir, resampling], assessment: filteringCheck },
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    sampler: lab('Choose a clock and a scale', () => import('./labs/SamplerLab.jsx')),
    aliasing: lab('Compare aliased tones', () => import('./labs/AliasingLab.jsx')),
    'system-tests': lab('Change the input or change the output', () => import('./labs/SystemTestLab.jsx')),
    convolution: lab('Build convolution one shift at a time', () => import('./labs/ConvolutionLab.jsx')),
    correlation: lab('Slide a template along a trace', () => import('./labs/CorrelationLab.jsx')),
    'tone-response': lab('Turn the taps and read the gain', () => import('./labs/ToneResponseLab.jsx')),
    pole: lab('Move a pole across the unit circle', () => import('./labs/PoleLab.jsx')),
    'dft-bins': lab('Match a record against one bin', () => import('./labs/BinLab.jsx')),
    'window-spectrum': lab('Inspect finite-record spectra', () => import('./labs/SpectrumLab.jsx')),
    'fir-design': lab('Design taps against three limits', () => import('./labs/FirLab.jsx')),
    'recursive-step': lab('Compare a recursive step response', () => import('./labs/RecursiveStepLab.jsx')),
    decimation: lab('Filter before retaining samples', () => import('./labs/DecimationLab.jsx')),
  },
};
