import { lazy } from 'react';
import { receiving } from './content/receiving.js';
import { position } from './content/position.js';
import { errors } from './content/errors.js';
import { corrections } from './content/corrections.js';
import { timing } from './content/timing.js';
import { assurance } from './content/assurance.js';
import { capstone, review } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

const unit = (id, title, lessons) => ({ id, title, lessons, assessment: review(id, title) });

export default {
  id: 'satellite-navigation-precision-timing',
  title: 'Satellite Navigation & Precision Timing',
  summary: 'Learn how satellite measurements locate a survey mark, synchronise station clocks and support decisions when evidence disagrees.',
  overview: {
    discipline: 'space-systems',
    difficulty: 'Foundations',
    minutes: 477,
    audience: 'STEM practitioners studying civilian surveying, environmental monitoring or precision instrumentation. Begin with distances and clock readings, then fit a position and evaluate correction and timing evidence.',
    objectives: [
      'Identify the roles of space, control and user segments and read satellite directions and observables.',
      'Estimate three local coordinates and receiver clock offset, then distinguish geometry, residuals and reference error.',
      'Budget clock, orbit, atmosphere and local errors, and choose evidence for differential, augmented and carrier-based positioning.',
      'Compare surveyed station clocks, trace equipment delays and calculate a time-limited holdover allowance.',
      'Evaluate accuracy, integrity, availability and continuity from independent synthetic observations for separate survey and timing decisions.',
    ],
    prerequisites: [
      { label: 'Required preparation', note: 'Read a graph, rearrange an equation and convert seconds, milliseconds, nanoseconds, metres and kilometres. All exercises use synthetic observations in the browser. Later lessons teach how small steps change a range and how to combine independent spreads before using them.' },
      { label: 'Optional refresher · Describing an orbit', courseId: 'orbital-mechanics-space-systems', lessonId: 'describing-an-orbit', note: 'Review how altitude and inclination describe an orbit before considering sky visibility.' },
      { label: 'Optional refresher · Timing and carrier', courseId: 'communications-engineering', lessonId: 'timing-and-carrier', note: 'Review a signal’s time marker and carrier phase before reading measurements.' },
      { label: 'Optional refresher · Geodetic and Earth-fixed coordinates', courseId: 'coordinate-systems-transformations', lessonId: 'geodetic-and-ecef', note: 'Review how an ellipsoid gives a local vertical before comparing survey frames.' },
      { label: 'Optional refresher · Earth rotation and epochs', courseId: 'coordinate-systems-transformations', lessonId: 'earth-rotation-and-epochs', note: 'Review how time enters a rotating Earth frame before aligning a path.' },
      { label: 'Optional refresher · Fit and check a calibration', courseId: 'instrumentation-measurement-science', lessonId: 'fit-and-check-calibration', note: 'Review why a fitted curve needs separate check readings before assessing measurement uncertainty.' },
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Follow one broadcast from the orbit and ground control to an observed range.',
      units: [unit('receiving', 'Receiving a measurement', receiving)],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Fit position and time from several observations, then check how much evidence they provide.',
      units: [unit('position', 'Position from several ranges', position), unit('errors', 'Turning a reading into evidence', errors)],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Choose positioning corrections, compare clocks and decide when to use the result.',
      units: [
        unit('corrections', 'Corrections and precise position', corrections),
        unit('timing', 'Time transfer and holdover', timing),
        unit('assurance', 'Trusting a station report', assurance),
      ],
    },
  ],
  capstone,
  glossary,
  reference,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'sky-mask': { title: 'Test a local horizon', Component: lazy(() => import('./labs/MaskLab.jsx')) },
    'range-clock': { title: 'Compare travel time and receiver clock', Component: lazy(() => import('./labs/RangeClockLab.jsx')) },
    'height-reference': { title: 'Change the height reference', Component: lazy(() => import('./labs/HeightLab.jsx')) },
    geometry: { title: 'Fit position and receiver clock', Component: lazy(() => import('./labs/GeometryLab.jsx')) },
    corrections: { title: 'Inspect a signed correction budget', Component: lazy(() => import('./labs/CorrectionLab.jsx')) },
    'carrier-count': { title: 'Count full and partial waves', Component: lazy(() => import('./labs/PhaseLab.jsx')) },
    'clock-rate': { title: 'Compare a clock with a steady reference', Component: lazy(() => import('./labs/RateLab.jsx')) },
    'equipment-delay': { title: 'Calibrate a pair of clocks', Component: lazy(() => import('./labs/CommonLab.jsx')) },
    holdover: { title: 'Compare a clock holdover bound', Component: lazy(() => import('./labs/HoldoverLab.jsx')) },
    'motion-gap': { title: 'Follow a prediction through a gap', Component: lazy(() => import('./labs/MotionLab.jsx')) },
    'alert-audit': { title: 'Audit timely warnings', Component: lazy(() => import('./labs/AuditLab.jsx')) },
  },
};
