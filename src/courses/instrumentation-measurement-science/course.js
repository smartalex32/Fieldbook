import { lazy } from 'react';
import { foundations } from './content/foundations.js';
import { calibration } from './content/calibration.js';
import { acquisition } from './content/acquisition.js';
import { uncertainty } from './content/uncertainty.js';
import { capstone, unitReview } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

const unit = (id, title, lessons, reviewId) => ({
  id, title, lessons, assessment: unitReview(reviewId, title),
});

export default {
  id: 'instrumentation-measurement-science',
  title: 'Instrumentation & Measurement Science',
  summary: 'Build a traceable measurement chain, from sensor calibration and sampling to uncertainty and reporting.',
  overview: {
    discipline: 'signal-processing-sensing',
    difficulty: 'Applied',
    minutes: 246,
    audience: 'STEM practitioners working with physical data. The course starts with straight-line algebra and builds to field validation, timing and correlated uncertainty.',
    objectives: [
      'Define a measurand and trace the reported value through its reference comparisons.',
      'Calibrate a sensor and design checks for bias, repeatability, reproducibility, hysteresis and drift.',
      'Select gain, filtering, sampling and recording settings for a changing input.',
      'Build a budget with shared effects and report a result with its evidence and limits.',
    ],
    prerequisites: [
      { label: 'Required preparation', note: 'Read an axis, rearrange a straight-line equation, calculate a mean and recognise voltage and resistance.' },
      { label: 'Optional refresher · From sensor to reading', courseId: 'electrical-engineering-fundamentals', lessonId: 'from-sensor-to-reading', note: 'Review the electrical signal path before comparing sensor channels.' },
      { label: 'Optional refresher · Op-amps and filters', courseId: 'electrical-engineering-fundamentals', lessonId: 'op-amps-filters', note: 'Review what amplifiers and filters change before choosing conditioning.' },
      { label: 'Optional refresher · Sampling and aliasing', courseId: 'digital-signal-processing', lessonId: 'sampling-and-aliasing', note: 'Review when two tones yield the same sampled pattern.' },
      { label: 'Optional refresher · Variation and uncertainty', courseId: 'probability-statistics-data-analysis', lessonId: 'variation-and-uncertainty', note: 'Refresh variation among estimates before analysing repeated readings.' },
      { label: 'Optional refresher · Radiometric quantities', courseId: 'electro-optical-infrared-engineering', lessonId: 'radiometric-quantities', note: 'Review power and power per unit area before the detector comparison.' },
      { label: 'Optional refresher · Uncertainty quantification', courseId: 'verification-validation-accreditation', lessonId: 'uncertainty-quantification', note: 'Connect a reported uncertainty to a model’s intended use before validation.' },
      { label: 'Further study · Radar echo measurements', courseId: 'radar', lessonId: 'how-an-echo-measures-distance', note: 'Follow time measurements through to radio range estimates.' },
      { label: 'Further study · LiDAR Engineering & Point Cloud Processing', courseId: 'lidar-engineering-point-cloud-processing', note: 'Follow an optical timing chain through to a point or surface estimate.' },
    ],
  },
  curriculum: [
    {
      id: 'measurement-chain', title: 'Build a measurement chain',
      description: 'Define the quantity, follow the references and check the conversion.',
      units: [
        unit('measurement-foundations', 'Foundations', foundations, 'foundations-review'),
        unit('calibration-studies', 'Calibration and measurement studies', calibration, 'calibration-review'),
      ],
    },
    {
      id: 'changing-signals', title: 'Capture a changing signal',
      description: 'Carry a physical change through the sensor, conditioning and logger.',
      units: [
        unit('data-acquisition', 'From sensor voltage to data', acquisition, 'acquisition-review'),
      ],
    },
    {
      id: 'measurement-evidence', title: 'Turn evidence into a result',
      description: 'Carry uncertainty through the model and validate what the result can support.',
      units: [
        unit('uncertainty-and-evidence', 'Uncertainty and evidence', uncertainty, 'uncertainty-review'),
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    calibration: { title: 'Check a calibration curve', Component: lazy(() => import('./labs/CalibrationLab.jsx')) },
    drift: { title: 'Separate direction and drift', Component: lazy(() => import('./labs/DriftLab.jsx')) },
    response: { title: 'Compare a pulse with its sensor response', Component: lazy(() => import('./labs/ResponseLab.jsx')) },
    sampling: { title: 'Compare a tone with its sampled record', Component: lazy(() => import('./labs/SamplingLab.jsx')) },
    distribution: { title: 'Compare readings with their means', Component: lazy(() => import('./labs/DistributionLab.jsx')) },
    study: { title: 'Plan the order of a measurement study', Component: lazy(() => import('./labs/StudyLab.jsx')) },
    conditioning: { title: 'Amplify and filter a small signal', Component: lazy(() => import('./labs/ConditioningLab.jsx')) },
    'shared-shift': { title: 'Combine two readings with a shared error', Component: lazy(() => import('./labs/SharedShiftLab.jsx')) },
    budget: { title: 'Combine and expand uncertainty', Component: lazy(() => import('./labs/BudgetLab.jsx')) },
  },
};
