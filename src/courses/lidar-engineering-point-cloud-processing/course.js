import { lazy } from 'react';
import { capstone, unitReview, withCheck } from './content/assessments.js';
import { ranging, returns } from './content/ranging.js';
import { scanners, calibration } from './content/instruments.js';
import { pointData, cleaning, registration } from './content/processing.js';
import { terrain, delivery, applications } from './content/products.js';
import { equationNotation, glossary, reference } from './content/reference.js';

function unit(id, title, entries) {
  return { id, title, lessons: entries.map(withCheck), assessment: unitReview(id, title) };
}

const curriculum = [
  {
    id: 'laser-ranging-and-instruments', title: 'Laser ranging and instruments',
    description: 'Turn light travel time into a range and use scanner geometry, calibration and position to locate a return.',
    units: [
      unit('ranging-foundations', 'Measuring distance with light', ranging),
      unit('returns-and-quality', 'Returns, waveforms and measurement quality', returns),
      unit('scanners-and-platforms', 'Scanners and platforms', scanners),
      unit('georeferencing-and-calibration', 'Georeferencing and calibration', calibration),
    ],
  },
  {
    id: 'point-cloud-processing', title: 'Point cloud processing',
    description: 'Read, move, clean and describe points, then align scans and check the fit.',
    units: [
      unit('point-cloud-data', 'Point cloud data', pointData),
      unit('cleaning-and-features', 'Cleaning and describing points', cleaning),
      unit('registration-and-slam', 'Registration and SLAM', registration),
    ],
  },
  {
    id: 'surfaces-products-and-applications', title: 'Surfaces, products and applications',
    description: 'Estimate terrain and canopy, deliver large clouds, and judge applications against uncertainty.',
    units: [
      unit('terrain-and-surfaces', 'Terrain and surface models', terrain),
      unit('scale-and-delivery', 'Scale, compression and delivery', delivery),
      unit('applications-and-change', 'Applications and change', applications),
    ],
  },
];

const lessonMinutes = curriculum.flatMap(group => group.units).flatMap(entry => entry.lessons)
  .reduce((sum, lesson) => sum + lesson.minutes, 0);

export default {
  id: 'lidar-engineering-point-cloud-processing',
  title: 'LiDAR Engineering & Point Cloud Processing',
  summary: 'Measure ranges with light, align and classify point clouds, and assess terrain and change products with uncertainty.',
  overview: {
    discipline: 'signal-processing-sensing',
    difficulty: 'Applied',
    minutes: lessonMinutes + 60 + 90,
    audience: 'STEM professionals, software engineers, surveyors, GIS analysts, roboticists and environmental scientists who need to specify or review lidar data.',
    prerequisites: [
      { label: 'Required preparation · Basic algebra, graphs and units', note: 'Rearrange a formula, substitute SI units and read scatter and line plots. The opening needs no prior lidar study.' },
      { label: 'Required preparation · Right triangles and vectors', note: 'Use sine, cosine and tangent, add vectors and multiply a 3×3 matrix by a vector by the scanner and map lessons.' },
      { label: 'Required preparation · Basic statistics and short code snippets', note: 'Compute a mean and standard deviation. Read simple Python or JSON when you reach software workflows. Running them is optional.' },
      { label: 'Optional refresher · Coordinate frames, spatial queries and radiometry', note: 'Use equivalent preparation. Each idea has a local introduction at its first use.' },
      { label: 'Further study · Photonics and instrumentation', comingSoon: true, note: 'Study optical hardware and measurement chains in more depth after the course.' },
    ],
    objectives: [
      'Convert time and phase measurements to range and explain echo detection and ambiguity.',
      'Plan scan coverage, locate a return in map coordinates and check calibration and accuracy evidence.',
      'Transform, clean, classify and register point clouds while preserving their coordinate reference and attributes.',
      'Build terrain and canopy products and defend a survey or change interpretation with reproducible uncertainty checks.',
    ],
  },
  curriculum,
  glossary,
  reference,
  equationNotation,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    ranging: { title: 'Ranging by time and phase', Component: lazy(() => import('./labs/RangingLabs.jsx').then(module => ({ default: module.RangingLab }))) },
    signal: { title: 'Echo strength and detection', Component: lazy(() => import('./labs/RangingLabs.jsx').then(module => ({ default: module.SignalLab }))) },
    returns: { title: 'Waveform and returns', Component: lazy(() => import('./labs/RangingLabs.jsx').then(module => ({ default: module.ReturnsLab }))) },
    footprint: { title: 'Scan pattern, footprint and pulse density', Component: lazy(() => import('./labs/ScanLabs.jsx').then(module => ({ default: module.FootprintLab }))) },
    uncertainty: { title: 'Georeferencing error budget', Component: lazy(() => import('./labs/ScanLabs.jsx').then(module => ({ default: module.UncertaintyLab }))) },
    cloud3d: { title: 'Explore the Wren Hollow cloud', Component: lazy(() => import('./labs/CloudLab.jsx')) },
    filters: { title: 'Inspect neighbour filters and voxel size', Component: lazy(() => import('./labs/SurfaceLabs.jsx').then(module => ({ default: module.FiltersLab }))) },
    icp: { title: 'Step through ICP', Component: lazy(() => import('./labs/RegistrationLabs.jsx').then(module => ({ default: module.IcpLab }))) },
    slam: { title: 'Drift and loop closure', Component: lazy(() => import('./labs/RegistrationLabs.jsx').then(module => ({ default: module.SlamLab }))) },
    terrain: { title: 'Ground classification and terrain profile', Component: lazy(() => import('./labs/SurfaceLabs.jsx').then(module => ({ default: module.TerrainLab }))) },
    tiles: { title: 'Quantisation and level of detail', Component: lazy(() => import('./labs/DeliveryLabs.jsx').then(module => ({ default: module.TilesLab }))) },
    change: { title: 'Change and level of detection', Component: lazy(() => import('./labs/DeliveryLabs.jsx').then(module => ({ default: module.ChangeLab }))) },
  },
};
