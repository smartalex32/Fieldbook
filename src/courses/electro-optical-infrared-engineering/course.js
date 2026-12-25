import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { calibratedImagery, contrastAndSampling, designTradeoffs, validatingPerformance } from './content/advanced.js';
import { atmosphericPaths, focalPlaneArrays, signalAndNoise, thermalInterpretation } from './content/applied.js';
import {
  capstone, detectorCheck, imageFormationCheck, imageryCheck, lessonChecks, measurementCheck, performanceCheck, sceneCheck,
} from './content/assessments.js';
import {
  aperturesAndField, lightAndBands, opticalDiffraction, radiometricQuantities, raysAndFocus, thermalSpectra,
} from './content/foundations.js';
import {
  detailAndCounts, detectorReadings, imageFormation, measurementEvidence, opticalMeasures, sceneAndPath, seeingAndMeasuring,
} from './content/introductions.js';
import { glossary, reference } from './content/reference.js';

const lessons = (...entries) => entries.map(lesson => ({ ...lesson, knowledgeCheck: lessonChecks[lesson.id] }));

export default {
  id: 'electro-optical-infrared-engineering',
  equationNotation,
  title: 'Electro-Optical & Infrared Engineering',
  defaultLessonId: 'light-and-bands',
  summary: 'Follow visible and infrared light through optics, detectors and processing to calibrated images and engineering decisions.',
  overview: {
    discipline: 'electromagnetics-photonics',
    difficulty: 'Foundations',
    minutes: 301,
    audience: 'Learners starting with school maths who want to understand how civil optical and thermal instruments measure light.',
    prerequisites: [
      { label: 'Start with school algebra, scientific notation and graphs. The introduction explains waves, optical units and image formation. Later sections add trigonometry, exponential functions, noise and sampling.' },
    ],
    objectives: [
      'Trace reflected and emitted light into band radiance, sensor irradiance and digital readings.',
      'Predict image geometry, optical contrast, spatial sampling and detector noise.',
      'Explain thermal contrast using emissivity, reflected surroundings and atmospheric transmission.',
      'Compare candidate instruments and design validation against independent references.',
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Describe the light leaving a scene and predict how an optical system forms an image.',
      units: [
        { id: 'light-measurements', title: 'Light and measurements', lessons: lessons(seeingAndMeasuring, opticalMeasures, lightAndBands, radiometricQuantities, thermalSpectra), assessment: measurementCheck },
        { id: 'forming-an-image', title: 'Forming an image', lessons: lessons(imageFormation, raysAndFocus, aperturesAndField, opticalDiffraction), assessment: imageFormationCheck },
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Follow light through detectors and atmospheric paths to explain a thermal recording.',
      units: [
        { id: 'detectors-and-sensitivity', title: 'Detectors and sensitivity', lessons: lessons(detectorReadings, focalPlaneArrays, signalAndNoise), assessment: detectorCheck },
        { id: 'scene-and-atmosphere', title: 'Scene and atmosphere', lessons: lessons(sceneAndPath, atmosphericPaths, thermalInterpretation), assessment: sceneCheck },
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Qualify contrast, calibration and uncertainty, then compare measurement architectures.',
      units: [
        { id: 'from-samples-to-evidence', title: 'From samples to evidence', lessons: lessons(detailAndCounts, contrastAndSampling, calibratedImagery), assessment: imageryCheck },
        { id: 'engineering-decisions', title: 'Engineering decisions', lessons: lessons(measurementEvidence, validatingPerformance, designTradeoffs), assessment: performanceCheck },
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    sources: { title: 'Reflected sunlight or its own light', Component: lazy(() => import('./labs/LightLabs.jsx').then(m => ({ default: m.SourcesLab }))) },
    cone: { title: 'Tilt a receiver in a cone of light', Component: lazy(() => import('./labs/LightLabs.jsx').then(m => ({ default: m.ConeLab }))) },
    spectrum: { title: 'Compare thermal spectra', Component: lazy(() => import('./labs/LightLabs.jsx').then(m => ({ default: m.SpectrumLab }))) },
    rays: { title: 'Focus a greenhouse camera', Component: lazy(() => import('./labs/OpticsLabs.jsx').then(m => ({ default: m.RayLab }))) },
    spot: { title: 'Change the spot of a single point', Component: lazy(() => import('./labs/OpticsLabs.jsx').then(m => ({ default: m.PointLab }))) },
    imaging: { title: 'Compare blur and sampling', Component: lazy(() => import('./labs/OpticsLabs.jsx').then(m => ({ default: m.ImagingLab }))) },
    pixel: { title: 'Count the light in one pixel', Component: lazy(() => import('./labs/SensorLabs.jsx').then(m => ({ default: m.PixelLab }))) },
    exposure: { title: 'Budget a pixel exposure', Component: lazy(() => import('./labs/SensorLabs.jsx').then(m => ({ default: m.ExposureLab }))) },
    thermal: { title: 'Interpret a wall and frame', Component: lazy(() => import('./labs/SceneLab.jsx')) },
    correction: { title: 'Correct an uneven array', Component: lazy(() => import('./labs/SensorLabs.jsx').then(m => ({ default: m.CorrectionLab }))) },
    repeats: { title: 'Average repeated readings', Component: lazy(() => import('./labs/SensorLabs.jsx').then(m => ({ default: m.RepeatsLab }))) },
  },
};
