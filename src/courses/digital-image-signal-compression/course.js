import { lazy } from 'react';
import exact from './content/exact.js';
import transforms from './content/transforms.js';
import media from './content/media.js';
import signals from './content/signals.js';
import { assessments, capstone } from './content/assessment.js';
import { glossary, reference } from './content/reference.js';

function unit(id, title, lessons, assessment) {
  return { id, title, lessons: lessons.map(lesson => ({ illustration: false, ...lesson })), assessment };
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
    'exact-coding': {
      title: 'Compare exact coding ledgers',
      Component: lazy(() => import('./labs/RepresentationLabs.jsx').then(module => ({ default: module.ExactCodingLab }))),
    },
    transform: {
      title: 'Compare cosine and Haar energy',
      Component: lazy(() => import('./labs/RepresentationLabs.jsx').then(module => ({ default: module.TransformLab }))),
    },
    'image-rate': { title: 'Inspect reconstructed images and stored rate', Component: lazy(() => import('./labs/ImageLab.jsx')) },
    motion: {
      title: 'Find a predictor for a moving block',
      Component: lazy(() => import('./labs/SignalLabs.jsx').then(module => ({ default: module.MotionLab }))),
    },
    measurement: {
      title: 'Audit reconstructed temperatures',
      Component: lazy(() => import('./labs/SignalLabs.jsx').then(module => ({ default: module.MeasurementLab }))),
    },
  },
  glossary, reference, capstone,
};
