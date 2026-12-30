import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { reviews, capstone } from './content/assessments.js';
import { applications } from './content/applications.js';
import { decisions, representations } from './content/foundations.js';
import { meshes } from './content/meshes.js';
import { polygons, proximity } from './content/polygons.js';
import { glossary, reference } from './content/reference.js';
import { queries } from './content/search.js';
import { fields } from './content/surfaces.js';

function unit(id, title, lessons, assessment) {
  return { id, title, lessons, assessment };
}

const curriculum = [
  {
    id: 'foundations', title: 'Foundations',
    description: 'Represent geometric objects and make reliable boundary decisions.',
    units: [
      unit('representations', 'Representations and measurements', representations, reviews.representations),
      unit('decisions', 'Reliable geometric decisions', decisions, reviews.decisions),
    ],
  },
  {
    id: 'applied', title: 'Applied',
    description: 'Construct shapes, reason about proximity, and accelerate geometric queries.',
    units: [
      unit('polygons', 'Building with polygons', polygons, reviews.polygons),
      unit('proximity', 'Proximity and triangulations', proximity, reviews.proximity),
      unit('queries', 'Queries and collision', queries, reviews.queries),
    ],
  },
  {
    id: 'advanced', title: 'Advanced',
    description: 'Build surfaces, extract contours and verify geometry inside engineering systems.',
    units: [
      unit('meshes', 'Meshes and samples', meshes, reviews.meshes),
      unit('fields', 'Curves and fields', fields, reviews.fields),
      unit('applications', 'Geometry in a system', applications, reviews.applications),
    ],
  },
];

const units = curriculum.flatMap(group => group.units);
const lessonMinutes = units.flatMap(item => item.lessons).reduce((sum, lesson) => sum + lesson.minutes, 0);

export default {
  id: 'computational-geometry',
  equationNotation,
  title: 'Computational Geometry',
  summary: 'Use coordinates to answer questions about shapes and distances, then build reliable algorithms for maps, meshes and other engineering tasks.',
  overview: {
    discipline: 'applied-mathematics',
    difficulty: 'Foundations',
    minutes: lessonMinutes + units.length * 5 + 75,
    audience: 'Programmers who work with shapes, coordinates, meshes or spatial queries.',
    prerequisites: [
      { label: 'Basic programming, coordinate tuples and vector subtraction.', note: 'The course refreshes projection, signed determinants and later skills where they are used.' },
    ],
    objectives: [
      'Choose geometric representations, exact predicates and boundary policies that match an engineering contract.',
      'Build and check polygons, triangulations and spatial query results using independent reference cases.',
      'Select and verify mesh, contour and collision methods under explicit approximation and clearance assumptions.',
    ],
  },
  curriculum,
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    blend: {
      title: 'Build a curve from straight steps',
      Component: lazy(() => import('./labs/DesignLabs.jsx').then(module => ({ default: module.BlendLab }))),
    },
    simplify: {
      title: 'Straighten the surveyed wall',
      Component: lazy(() => import('./labs/DesignLabs.jsx').then(module => ({ default: module.SimplifyLab }))),
    },
    doorway: {
      title: 'Reserve space on both sides',
      Component: lazy(() => import('./labs/DesignLabs.jsx').then(module => ({ default: module.DoorLab }))),
    },
    overlay: { title: 'Slide one plot past another', Component: lazy(() => import('./labs/OverlayLab.jsx')) },
    rail: { title: 'Find the closest fixing', Component: lazy(() => import('./labs/RailLab.jsx')) },
    predicate: {
      title: 'Exact turn and near-band distance',
      Component: lazy(() => import('./labs/PlanarLabs.jsx').then(module => ({ default: module.PredicateLab }))),
    },
    intersection: {
      title: 'Crossing, touch and overlap',
      Component: lazy(() => import('./labs/PlanarLabs.jsx').then(module => ({ default: module.IntersectionLab }))),
    },
    containment: {
      title: 'Parcel membership and boundaries',
      Component: lazy(() => import('./labs/PlanarLabs.jsx').then(module => ({ default: module.ContainmentLab }))),
    },
    hull: {
      title: 'Extreme points and the convex hull',
      Component: lazy(() => import('./labs/PlanarLabs.jsx').then(module => ({ default: module.HullLab }))),
    },
    ears: {
      title: 'Ear clipping a concave floor plan',
      Component: lazy(() => import('./labs/PlanarLabs.jsx').then(module => ({ default: module.EarsLab }))),
    },
    proximity: {
      title: 'Nearest cells and Delaunay diagonals',
      Component: lazy(() => import('./labs/SpatialLabs.jsx').then(module => ({ default: module.ProximityLab }))),
    },
    query: {
      title: 'Nearest and closed range query',
      Component: lazy(() => import('./labs/SpatialLabs.jsx').then(module => ({ default: module.QueryLab }))),
    },
    collision: {
      title: 'Broad-phase candidate and separating axis',
      Component: lazy(() => import('./labs/SpatialLabs.jsx').then(module => ({ default: module.CollisionLab }))),
    },
    mesh: {
      title: 'Terrain generation and mesh incidence',
      Component: lazy(() => import('./labs/SurfaceLabs.jsx').then(module => ({ default: module.MeshLab }))),
    },
    field: {
      title: 'Signed distance and sampled contours',
      Component: lazy(() => import('./labs/SurfaceLabs.jsx').then(module => ({ default: module.FieldLab }))),
    },
  },
};
