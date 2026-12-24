import { lazy } from 'react';
import { dataModels, earth, projectionsLesson, spatialQueries, thinking } from './content/foundations.js';
import { correction, los, physics, spectral, terrain, tiling } from './content/applied.js';
import { classification, formats, lidar, photogrammetry, synthesis, uncertainty, web } from './content/advanced.js';
import { capstone, deliveryReview, reconstructionReview, sensingReview, spatialReference, storageReview, terrainReview } from './content/assessments.js';
import { earthToMap, fromDistance, labelsAndShapes, mapsAndLayers, reliableProducts, shapesAndGrids, terrainGrids } from './content/introductions.js';
import { glossary, reference } from './content/reference.js';
import equationNotation from './content/equation-notation.js';

export default {
  id: 'gis',
  equationNotation,
  title: 'GIS, Remote Sensing & Geospatial Engineering',
  defaultLessonId: 'gis-fundamentals-spatial-thinking',
  summary: 'Use coordinates, maps, satellite images and 3D point measurements to answer questions about places and check the results.',
  overview: {
    discipline: 'signal-processing-sensing',
    difficulty: 'Foundations',
    minutes: 1492,
    audience: 'Learners beginning with maps and school maths who want to build or evaluate environmental monitoring and spatial data products.',
    prerequisites: [
      { label: 'Start with map directions, graphs and school algebra. The introductory lessons explain coordinate grids, layers and elevation. The technical sequence moves into transformations, statistics and data delivery. The spatial-join lesson explains the SQL used there.' },
    ],
    objectives: [
      'Select and verify coordinate reference systems, datum operations and raster/vector representations.',
      'Derive terrain, visibility and reflectance products with consistent units, masks and sampling support.',
      'Validate classification, change detection and 3D reconstruction using independent evidence.',
      'Design a geospatial delivery architecture and publish a watershed analysis with traceable uncertainty.',
    ],
  },
  curriculum: [
    {
      id: 'gis-foundations',
      title: 'Foundations',
      description: 'Translate observations into geographic objects and fields, then make and test spatial comparisons.',
      units: [
        { id: 'gis-spatial-reference', title: 'Spatial thinking and Earth reference', lessons: [mapsAndLayers, earthToMap, thinking, earth, projectionsLesson], assessment: spatialReference },
        { id: 'gis-spatial-data', title: 'Spatial representations and queries', lessons: [shapesAndGrids, dataModels, spatialQueries], assessment: storageReview },
      ],
    },
    {
      id: 'gis-applied',
      title: 'Applied',
      description: 'Derive comparable products from terrain grids and remote sensing measurements.',
      units: [
        { id: 'gis-terrain', title: 'Terrain and sampled surfaces', lessons: [terrainGrids, terrain, los, tiling], assessment: terrainReview },
        { id: 'gis-remote-sensing', title: 'Remote sensing and spectral products', lessons: [fromDistance, physics, spectral, correction], assessment: sensingReview },
      ],
    },
    {
      id: 'gis-advanced',
      title: 'Advanced',
      description: 'Validate changes and reconstructions, then connect authoritative data to public-facing products.',
      units: [
        { id: 'gis-reconstruction', title: 'Classification and reconstruction', lessons: [labelsAndShapes, classification, lidar, photogrammetry], assessment: reconstructionReview },
        { id: 'gis-delivery', title: 'Quality, systems and applications', lessons: [reliableProducts, uncertainty, formats, web, synthesis], assessment: deliveryReview },
      ],
    },
  ],
  labs: {
    'lab-gis-01': { title: 'Compare projections and Tissot indicatrices', Component: lazy(() => import('./labs/ProjectionLab.jsx')) },
    'lab-gis-02': { title: 'Explore terrain and viewshed', Component: lazy(() => import('./labs/TerrainLab.jsx')) },
    'lab-gis-03': { title: 'Explore multispectral bands and indices', Component: lazy(() => import('./labs/SpectralLab.jsx')) },
    'lab-gis-04': { title: 'Slice LiDAR returns and canopy profiles', Component: lazy(() => import('./labs/LidarLab.jsx')) },
    'lab-gis-05': { title: 'Estimate rain between gauges', Component: lazy(() => import('./labs/InterpolationLab.jsx')) },
    'lab-gis-06': { title: 'Turn a checked map into an area', Component: lazy(() => import('./labs/AccuracyLab.jsx')) },
    'lab-gis-07': { title: 'Move the zones over the same alerts', Component: lazy(() => import('./labs/ZoningLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
