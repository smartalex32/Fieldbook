import { lazy } from 'react';
import { aperture, products, sideLooking } from './content/formation.js';
import { backscatter, speckle, terrain } from './content/brightness.js';
import { interferometry, motion } from './content/interferometry.js';
import { applications } from './content/applications.js';
import { assessments, capstone } from './content/assessments.js';
import { equationNotation, glossary, reference } from './content/reference.js';

const curriculum = [
  {
    id: 'image-formation',
    title: 'How a radar makes an image',
    description: 'Form an image from echoes, then choose a mode and data product.',
    units: [
      { id: 'side-looking-radar', title: 'Seeing with a side-looking radar', lessons: sideLooking, assessment: assessments.sideLooking },
      { id: 'aperture-synthesis', title: 'Synthesising a long antenna', lessons: aperture, assessment: assessments.aperture },
      { id: 'modes-and-products', title: 'Imaging modes and products', lessons: products, assessment: assessments.products },
    ],
  },
  {
    id: 'reading-sar-images',
    title: 'Reading brightness and geometry',
    description: 'Explain and compare radar brightness while accounting for speckle and terrain.',
    units: [
      { id: 'backscatter', title: 'What makes a pixel bright', lessons: backscatter, assessment: assessments.backscatter },
      { id: 'speckle', title: 'Speckle and multilooking', lessons: speckle, assessment: assessments.speckle },
      { id: 'terrain-and-calibration', title: 'Terrain distortion and map products', lessons: terrain, assessment: assessments.terrain },
    ],
  },
  {
    id: 'interferometry',
    title: 'Phase, interferometry and ground motion',
    description: 'Compare complex images and judge whether phase supports a height or motion estimate.',
    units: [
      { id: 'insar-foundations', title: 'Comparing phase between passes', lessons: interferometry, assessment: assessments.interferometry },
      { id: 'ground-motion', title: 'Measuring ground motion', lessons: motion, assessment: assessments.motion },
    ],
  },
  {
    id: 'applications',
    title: 'Applications and evidence',
    description: 'Use radar observations alongside other evidence and report a reproducible flood assessment.',
    units: [
      { id: 'earth-observation-applications', title: 'Earth observation applications', lessons: applications, assessment: assessments.applications },
    ],
  },
];

const units = curriculum.flatMap(group => group.units);
const minutes = units.flatMap(unit => unit.lessons).reduce((total, entry) => total + entry.minutes, 0) + units.length * 8 + 90;

export default {
  id: 'synthetic-aperture-radar-imaging',
  title: 'Synthetic Aperture Radar (SAR) & Radar Imaging',
  summary: 'Form radar images from moving sensors, interpret brightness and phase, and evaluate civilian Earth observation evidence with Sentinel-1.',
  overview: {
    discipline: 'electromagnetics-photonics',
    difficulty: 'Applied',
    minutes,
    audience: 'STEM professionals, including software engineers and geographic information system analysts, who want to use radar images of Earth.',
    prerequisites: [
      { label: 'Required preparation', note: 'Compute a distance from pulse delay, add complex arrows, use sine and cosine, convert power ratios to decibels and read a plot or image grid. Equivalent experience is welcome.' },
      { label: 'Optional refresher', note: 'The first lessons link back to pulse echoes and complex phase. Later lessons link to Fourier spectra, sampling, coordinates and map grids where needed.' },
    ],
    objectives: [
      'Estimate ground and azimuth resolution and explain how coherent processing sharpens an image.',
      'Select and decode Sentinel-1 products for a brightness or phase comparison.',
      'Interpret calibrated backscatter, speckle and polarisation and account for terrain distortion.',
      'Convert referenced phase to line-of-sight motion and test the limits of a repeat-pass claim.',
      'Document a flood extent and coherence comparison with explicit sources, masks and uncertainty.',
    ],
  },
  curriculum,
  glossary,
  equationNotation,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    geometry: { title: 'Side-looking geometry and resolution', Component: lazy(() => import('./labs/Geometry.jsx')) },
    aperture: { title: 'Aperture synthesis and focusing', Component: lazy(() => import('./labs/Aperture.jsx')) },
    distortion: { title: 'Terrain distortion', Component: lazy(() => import('./labs/Distortion.jsx')) },
    speckle: { title: 'Speckle and multilooking', Component: lazy(() => import('./labs/Speckle.jsx')) },
    polarimetry: { title: 'Polarisation and scattering', Component: lazy(() => import('./labs/Polarimetry.jsx')) },
    interferogram: { title: 'Wrapped phase and fringes', Component: lazy(() => import('./labs/Interferogram.jsx')) },
    coherence: { title: 'Coherence and phase noise', Component: lazy(() => import('./labs/Coherence.jsx')) },
    deformation: { title: 'Line of sight and time series', Component: lazy(() => import('./labs/Deformation.jsx')) },
    'sar-vs-optical': { title: 'Radar and optical flood views', Component: lazy(() => import('./labs/Optical.jsx')) },
  },
};
