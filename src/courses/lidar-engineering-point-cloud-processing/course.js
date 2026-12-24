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
    ranging: { title: 'Measure a distance with light', Component: lazy(() => import('./labs/RangingLabs.jsx').then(module => ({ default: module.RangingLab }))) },
    repeats: { title: 'Bias and scatter in repeated readings', Component: lazy(() => import('./labs/RangingLabs.jsx').then(module => ({ default: module.RepeatsLab }))) },
    signal: { title: 'Is there an echo?', Component: lazy(() => import('./labs/EchoLabs.jsx').then(module => ({ default: module.SignalLab }))) },
    returns: { title: 'One flash, several returns', Component: lazy(() => import('./labs/EchoLabs.jsx').then(module => ({ default: module.ReturnsLab }))) },
    intensity: { title: 'Compare echo strength between passes', Component: lazy(() => import('./labs/EchoLabs.jsx').then(module => ({ default: module.IntensityLab }))) },
    footprint: { title: 'Where the pulses land', Component: lazy(() => import('./labs/ScanLabs.jsx').then(module => ({ default: module.FootprintLab }))) },
    georeference: { title: 'Put one return on the map', Component: lazy(() => import('./labs/ScanLabs.jsx').then(module => ({ default: module.GeoreferenceLab }))) },
    uncertainty: { title: 'Tilt and scatter across a strip', Component: lazy(() => import('./labs/ScanLabs.jsx').then(module => ({ default: module.UncertaintyLab }))) },
    cloud3d: { title: 'Walk around the Wren Hollow cloud', Component: lazy(() => import('./labs/CloudLabs.jsx').then(module => ({ default: module.CloudLab }))) },
    frames: { title: 'Turn and shift between frames', Component: lazy(() => import('./labs/CloudLabs.jsx').then(module => ({ default: module.FramesLab }))) },
    filters: { title: 'Clean and thin a wall scan', Component: lazy(() => import('./labs/PointLabs.jsx').then(module => ({ default: module.FiltersLab }))) },
    normals: { title: 'Which way does the surface face?', Component: lazy(() => import('./labs/PointLabs.jsx').then(module => ({ default: module.NormalsLab }))) },
    patches: { title: 'Find the ground by guessing lines', Component: lazy(() => import('./labs/PointLabs.jsx').then(module => ({ default: module.PatchesLab }))) },
    icp: { title: 'Step through a scan match', Component: lazy(() => import('./labs/RegistrationLabs.jsx').then(module => ({ default: module.IcpLab }))) },
    slam: { title: 'Drift and a return to the start', Component: lazy(() => import('./labs/RegistrationLabs.jsx').then(module => ({ default: module.SlamLab }))) },
    terrain: { title: 'Find the ground under the plants', Component: lazy(() => import('./labs/SurfaceLabs.jsx').then(module => ({ default: module.TerrainLab }))) },
    mesh: { title: 'Join points into triangles', Component: lazy(() => import('./labs/SurfaceLabs.jsx').then(module => ({ default: module.MeshLab }))) },
    tiles: { title: 'Steps in a file and detail on a screen', Component: lazy(() => import('./labs/DeliveryLabs.jsx').then(module => ({ default: module.TilesLab }))) },
    water: { title: 'Depth from two echoes', Component: lazy(() => import('./labs/DeliveryLabs.jsx').then(module => ({ default: module.WaterLab }))) },
    change: { title: 'Real change or survey error?', Component: lazy(() => import('./labs/DeliveryLabs.jsx').then(module => ({ default: module.ChangeLab }))) },
  },
};
