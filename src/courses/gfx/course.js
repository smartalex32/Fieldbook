import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { unitAssessments, capstone } from './content/assessments.js';
import { imageLessons, geometryLessons } from './content/foundations.js';
import { rasterLessons, shadingLessons } from './content/rendering.js';
import { sceneLessons, gpuLessons } from './content/scenes.js';
import { fieldLessons } from './content/visualisation.js';
import { glossary, reference } from './content/reference.js';

function unit(id, title, lessons) {
  return { id, title, lessons, assessment: { id: 'gfx-' + id + '-assessment', ...unitAssessments[id] } };
}

export default {
  id: 'gfx',
  equationNotation,
  title: 'Computer Graphics & Visualization',
  summary: 'Follow how a computer turns shapes into pixels, then build and test interactive 3D views of scientific data.',
  overview: {
    discipline: 'software-development',
    difficulty: 'Applied',
    minutes: 995,
    audience: 'STEM professionals and software developers who know basic programming, algebra, trigonometry and vector operations, and want to build or assess interactive graphics.',
    prerequisites: [{ label: 'Start with images and samples. Before the geometry unit, be ready to read coordinate arrays, take a dot product and multiply a matrix by a vector. JavaScript is useful for the code examples.' }],
    objectives: [
      'Trace and verify a graphics sample through model, view, clip, rasterisation and display.',
      'Choose a rendering and sampling strategy for a specific visibility, lighting or performance problem.',
      'Compare brute-force spatial queries with hierarchy traversal using known hits and measured work.',
      'Build a terrain and field viewer with stable quantitative encodings, uncertainty and reproducible checks.',
    ],
  },
  curriculum: [
    {
      id: 'foundations', title: 'Foundations', description: 'Represent images and geometry and project a scene into a view.',
      units: [unit('images', 'Images and linear colour', imageLessons), unit('geometry', 'Geometry and cameras', geometryLessons)],
    },
    {
      id: 'applied', title: 'Applied rendering', description: 'Turn projected geometry into well-sampled, shaded and composited images.',
      units: [unit('raster', 'Rasterisation and visibility', rasterLessons), unit('materials', 'Shaders and materials', shadingLessons)],
    },
    {
      id: 'advanced', title: 'Advanced graphics and visualisation', description: 'Build efficient scene queries, GPU passes and accurate scientific displays.',
      units: [unit('scenes', 'Dynamic scenes and ray queries', sceneLessons), unit('gpu', 'GPU pipelines and performance', gpuLessons), unit('fields', 'Fields, terrain and uncertainty', fieldLessons)],
    },
  ],
  labs: {
    mvp: { title: 'Interactive MVP and Frustum Pipeline', Component: lazy(() => import('./labs/ProjectionLab.jsx')) },
    lighting: { title: 'Live Shader and Lighting Sandbox', Component: lazy(() => import('./labs/LightingLab.jsx')) },
    rays: { title: 'Ray and BVH Tracer', Component: lazy(() => import('./labs/RayLab.jsx')) },
    fields: { title: 'Scientific Field and Isosurface Explorer', Component: lazy(() => import('./labs/FieldLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
