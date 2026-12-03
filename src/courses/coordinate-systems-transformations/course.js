import { lazy } from 'react';
import {
  attitudeCheck, capstone, checks, earthCheck, evidenceCheck, representationsCheck, rigidCheck, sensorCheck,
} from './content/assessments.js';
import { geodetic, inertial, localEarth } from './content/earth.js';
import { bases, frames, polar, rigid, spatial } from './content/foundations.js';
import { glossary, reference } from './content/reference.js';
import { axisAngle, euler, quaternions } from './content/rotations.js';
import { chains, precision, uncertainty } from './content/workflows.js';

const lessons = (...entries) => entries.map(lesson => ({
  ...lesson,
  knowledgeCheck: {
    id: lesson.id + '-check',
    title: 'Check your understanding',
    questions: checks.filter(question => question.lessonId === lesson.id),
  },
}));

export default {
  id: 'coordinate-systems-transformations',
  title: 'Coordinate Systems & Transformations',
  summary: 'Translate spatial measurements across local, sensor and Earth frames, with explicit rotation conventions, time tags and uncertainty.',
  overview: {
    discipline: 'mathematics',
    difficulty: 'Foundations',
    minutes: 261,
    audience: 'STEM professionals and software engineers who work with spatial measurements, civil sensors or physical simulations.',
    prerequisites: [
      { label: 'Basic vectors and matrices, right-triangle trigonometry and mean and variance. Lessons refresh the geometry and introduce each transform convention.' },
    ],
    objectives: [
      'Convert Cartesian, polar, cylindrical and spherical measurements with declared angle and range conventions.',
      'Compose and invert directed rigid transforms and compare Euler, axis-angle and quaternion representations.',
      'Relate geodetic, Earth-fixed, site-local and celestial coordinates with the appropriate datum, height and time information.',
      'Build and audit a timed sensor-to-world chain, carrying covariance and testing precision and physical alignment.',
    ],
  },
  curriculum: [
    {
      id: 'foundations', title: 'Foundations',
      description: 'Describe a position and move consistently between rigid reference frames.',
      units: [
        { id: 'representations', title: 'Represent the same position', lessons: lessons(frames, polar, spatial), assessment: representationsCheck },
        { id: 'rigid-maps', title: 'Map between frames', lessons: lessons(bases, rigid), assessment: rigidCheck },
      ],
    },
    {
      id: 'applied', title: 'Applied',
      description: 'Describe and interpolate orientations and place the station on a reference ellipsoid.',
      units: [
        { id: 'attitude', title: 'Describe an attitude', lessons: lessons(euler, axisAngle, quaternions), assessment: attitudeCheck },
        { id: 'earth-frames', title: 'Connect local and Earth frames', lessons: lessons(geodetic, localEarth, inertial), assessment: earthCheck },
      ],
    },
    {
      id: 'advanced', title: 'Advanced',
      description: 'Combine calibrated edges and assess whether a measured position is defensible.',
      units: [
        { id: 'sensor-chains', title: 'Map civil sensor measurements', lessons: lessons(chains), assessment: sensorCheck },
        { id: 'measurement-evidence', title: 'Quantify and diagnose transform error', lessons: lessons(uncertainty, precision), assessment: evidenceCheck },
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    planar: { title: 'Plot a polar return', Component: lazy(() => import('./labs/CoordinateLabs.jsx').then(module => ({ default: module.PlanarLab }))) },
    spatial: { title: 'Explore the 3D return', Component: lazy(() => import('./labs/CoordinateLabs.jsx').then(module => ({ default: module.SpatialLab }))) },
    'rotation-order': { title: 'Compare rotation sequences', Component: lazy(() => import('./labs/RotationLabs.jsx').then(module => ({ default: module.RotationOrderLab }))) },
    interpolation: { title: 'Interpolate two orientations', Component: lazy(() => import('./labs/RotationLabs.jsx').then(module => ({ default: module.InterpolationLab }))) },
    earth: { title: 'Move between Earth frames', Component: lazy(() => import('./labs/EarthLab.jsx')) },
    'station-chain': { title: 'Follow the station transform chain', Component: lazy(() => import('./labs/StationLabs.jsx').then(module => ({ default: module.ChainLab }))) },
    uncertainty: { title: 'Rotate the uncertainty ellipse', Component: lazy(() => import('./labs/StationLabs.jsx').then(module => ({ default: module.UncertaintyLab }))) },
  },
};
