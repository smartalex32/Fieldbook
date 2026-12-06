import { lazy } from 'react';
import { dataModels, earth, projectionsLesson, spatialQueries, thinking } from './content/foundations.js';
import { correction, los, physics, spectral, terrain, tiling } from './content/applied.js';
import { classification, formats, lidar, photogrammetry, synthesis, uncertainty, web } from './content/advanced.js';
import { capstone, deliveryReview, reconstructionReview, sensingReview, spatialReference, storageReview, terrainReview } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

export default {
  id: 'gis',
  title: 'GIS, Remote Sensing & Geospatial Engineering',
  summary: 'Turn geographic coordinates, terrain, satellite imagery and point clouds into validated spatial analysis and web products.',
  overview: {
    discipline: 'sensors',
    difficulty: 'Applied',
    minutes: 1440,
    audience: 'STEM professionals and software engineers building or evaluating environmental monitoring and spatial data products.',
    prerequisites: [
      { label: 'The early lessons teach datums, map coordinates and rasters from a station example. Vectors, scalar ratios and basic statistics support later calculations. The spatial-join lesson introduces the SQL used there.' },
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
        { id: 'gis-spatial-reference', title: 'Spatial thinking and Earth reference', lessons: [thinking, earth, projectionsLesson], assessment: spatialReference },
        { id: 'gis-spatial-data', title: 'Spatial representations and queries', lessons: [dataModels, spatialQueries], assessment: storageReview },
      ],
    },
    {
      id: 'gis-applied',
      title: 'Applied',
      description: 'Derive comparable products from terrain grids and remote sensing measurements.',
      units: [
        { id: 'gis-terrain', title: 'Terrain and sampled surfaces', lessons: [terrain, los, tiling], assessment: terrainReview },
        { id: 'gis-remote-sensing', title: 'Remote sensing and spectral products', lessons: [physics, spectral, correction], assessment: sensingReview },
      ],
    },
    {
      id: 'gis-advanced',
      title: 'Advanced',
      description: 'Validate changes and reconstructions, then connect authoritative data to public-facing products.',
      units: [
        { id: 'gis-reconstruction', title: 'Classification and reconstruction', lessons: [classification, lidar, photogrammetry], assessment: reconstructionReview },
        { id: 'gis-delivery', title: 'Quality, systems and applications', lessons: [uncertainty, formats, web, synthesis], assessment: deliveryReview },
      ],
    },
  ],
  labs: {
    'lab-gis-01': { title: 'Compare projections and Tissot indicatrices', Component: lazy(() => import('./labs/ProjectionLab.jsx')) },
    'lab-gis-02': { title: 'Explore terrain and viewshed', Component: lazy(() => import('./labs/TerrainLab.jsx')) },
    'lab-gis-03': { title: 'Explore multispectral bands and indices', Component: lazy(() => import('./labs/SpectralLab.jsx')) },
    'lab-gis-04': { title: 'Slice LiDAR returns and canopy profiles', Component: lazy(() => import('./labs/LidarLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
