import { lazy } from 'react';
import exact from './content/exact.js';
import transforms from './content/transforms.js';
import media from './content/media.js';
import signals from './content/signals.js';
import { assessments, capstone } from './content/assessment.js';
import { glossary, reference } from './content/reference.js';

const labFrom = (load, name) => lazy(() => load().then(module => ({ default: module[name] })));

function unit(id, title, lessons, assessment) {
  return { id, title, lessons: lessons.map(lesson => ({ illustration: true, ...lesson })), assessment };
}

export default {
  id: 'digital-image-signal-compression',
  title: 'Digital Image & Signal Compression',
  summary: 'Learn how codes, transforms and quality checks reduce data size for images, video, audio and scientific measurements.',
  overview: {
    discipline: 'signal-processing-sensing', difficulty: 'Foundations',
    minutes: [...exact, ...transforms, ...media, ...signals].reduce((minutes, lesson) => minutes + lesson.minutes, 40),
    audience: 'STEM professionals working with sampled signals, images or measurements that must be stored, shared or replayed.',
    prerequisites: [{ label: 'Start with school algebra, powers of two, graph reading and basic arrays. Probability and weighted sums are refreshed as needed.' }],
    objectives: [
      'Choose an exact representation and account for its decoding rules and stored cost.',
      'Compare cosine and wavelet coefficients and trace the effect of quantisation.',
      'Diagnose compression artefacts and choose image or signal format capabilities for a stated use.',
      'Compare rate, resource cost, measurement error and preserved decisions using reproducible tests.',
    ],
  },
  curriculum: [
    {
      id: 'foundations', title: 'Foundations', description: 'Reduce redundancy while preserving the original record.',
      units: [unit('exact-reconstruction', 'Exact reconstruction', exact, assessments.exact)],
    },
    {
      id: 'applied', title: 'Applied', description: 'Represent structure and manage error in pictures and moving scenes.',
      units: [
        unit('bits-and-error', 'Spend bits where they matter', transforms, assessments.transform),
        unit('still-and-moving', 'Pictures and moving scenes', media, assessments.media),
      ],
    },
    {
      id: 'advanced', title: 'Advanced', description: 'Verify fidelity for different uses and compare end-to-end costs.',
      units: [unit('signal-evidence', 'Signals that support decisions', signals, assessments.evidence)],
    },
  ],
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'exact-coding': { title: 'Compare exact coding ledgers', Component: labFrom(() => import('./labs/ExactLabs.jsx'), 'ExactCodingLab') },
    'prefix-tree': { title: 'Build and read a prefix code', Component: labFrom(() => import('./labs/ExactLabs.jsx'), 'PrefixTreeLab') },
    interval: { title: 'Shrink an interval letter by letter', Component: labFrom(() => import('./labs/ExactLabs.jsx'), 'IntervalLab') },
    'residual-loop': { title: 'Predict, round and decode a record', Component: labFrom(() => import('./labs/ExactLabs.jsx'), 'ResidualLab') },
    transform: { title: 'Compare cosine and Haar energy', Component: labFrom(() => import('./labs/TransformLabs.jsx'), 'TransformLab') },
    quantiser: { title: 'Round a value to an agreed step', Component: labFrom(() => import('./labs/TransformLabs.jsx'), 'QuantiserLab') },
    'image-rate': { title: 'Inspect reconstructed images and stored rate', Component: lazy(() => import('./labs/ImageLab.jsx')) },
    'jpeg-block': { title: 'Take one block through the stages', Component: labFrom(() => import('./labs/TransformLabs.jsx'), 'BlockLab') },
    'row-filter': { title: 'Predict each pixel from its neighbours', Component: labFrom(() => import('./labs/ImageLab.jsx'), 'RowFilterLab') },
    motion: { title: 'Find a predictor for a moving block', Component: labFrom(() => import('./labs/MeasureLabs.jsx'), 'MotionLab') },
    'audio-window': { title: 'Choose a window for a click', Component: labFrom(() => import('./labs/TransformLabs.jsx'), 'AudioWindowLab') },
    measurement: { title: 'Audit reconstructed temperatures', Component: labFrom(() => import('./labs/MeasureLabs.jsx'), 'MeasurementLab') },
    'point-grid': { title: 'Snap a scan to a grid', Component: labFrom(() => import('./labs/MeasureLabs.jsx'), 'PointGridLab') },
    transfer: { title: 'Time a compressed transfer', Component: labFrom(() => import('./labs/MeasureLabs.jsx'), 'TransferLab') },
  },
  glossary, reference, capstone,
};
