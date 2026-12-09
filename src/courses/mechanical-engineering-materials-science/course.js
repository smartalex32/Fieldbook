import { lazy } from 'react';
import { withUnitIntroductions } from '../unit-introductions.js';
import { capstone, checks, lessonChecks } from './content/assessments.js';
import { beamLessons, failureLessons } from './content/beams-and-failure.js';
import { beamDiagramBridge, finiteElementBridge } from './content/bridges.js';
import equationNotation from './content/equation-notation.js';
import introductions from './content/introductions.js';
import { dynamicsLessons, staticsLessons } from './content/loads.js';
import { classLessons, structureLessons } from './content/materials.js';
import { glossary, reference } from './content/reference.js';
import { serviceLessons, validationLessons } from './content/service.js';
import { shearLessons, stressStrainLessons } from './content/solid-mechanics.js';

const figureLessons = new Set([
  'equilibrium-and-free-bodies', 'trusses-and-internal-forces', 'tensile-test-and-stress-strain-curve',
  'bending-stress-and-section-shape', 'shear-and-moment-diagrams', 'beam-deflection', 'column-buckling',
  'stress-concentration-and-fracture', 'combined-stress-and-yield-criteria', 'bonding-and-crystal-structures',
  'defects-slip-and-strengthening', 'phase-diagrams-and-microstructure', 'fatigue-life-and-sn-curves',
  'finite-element-fundamentals',
]);

function unit(id, title, lessons) {
  return {
    id,
    title,
    lessons: lessons.map(lesson => ({
      ...lesson,
      takeaways: lesson.takeaways?.join(' '),
      illustration: figureLessons.has(lesson.id),
      knowledgeCheck: lessonChecks[lesson.id],
    })),
    assessment: checks[id],
  };
}

const bridges = {
  'beams-and-columns': beamDiagramBridge,
  'analysis-and-validation': finiteElementBridge,
};

const curriculum = withUnitIntroductions([
  {
    id: 'loads-and-deformation',
    title: 'Loads and deformation',
    description: 'Trace loads through supports and joints, then predict how the material responds.',
    units: [
      unit('statics', 'Statics and load paths', staticsLessons),
      unit('dynamics', 'Inertial and dynamic loads', dynamicsLessons),
      unit('stress-and-strain', 'Stress and strain', stressStrainLessons),
      unit('shear-torsion-combined', 'Shear, torsion and combined loading', shearLessons),
    ],
  },
  {
    id: 'structural-response-and-materials',
    title: 'Structural response and materials',
    description: 'Estimate deflection and failure, then relate properties to structure and processing.',
    units: [
      unit('beams-and-columns', 'Beams and columns', beamLessons),
      unit('fracture-fatigue-creep', 'Fracture, fatigue and creep', failureLessons),
      unit('atoms-to-microstructure', 'From atoms to microstructure', structureLessons),
      unit('material-classes', 'Material families', classLessons),
    ],
  },
  {
    id: 'selection-and-evidence',
    title: 'Selection and evidence',
    description: 'Compare materials and manufacturing routes, then check predictions against independent evidence.',
    units: [
      unit('selection-and-service', 'Selection, manufacturing and service', serviceLessons),
      unit('analysis-and-validation', 'Analysis and validation', validationLessons),
    ],
  },
], introductions).map(group => ({
  ...group,
  units: group.units.map(item => {
    const bridge = bridges[item.id];
    if (!bridge) return item;
    const [introduction, ...lessons] = item.lessons;
    // The shared helper copies the first practice prerequisites to the introduction.
    return {
      ...item,
      lessons: [
        { ...introduction, prerequisites: introduction.prerequisites.filter(id => id !== bridge.id) },
        { ...bridge, illustration: false },
        ...lessons,
      ],
    };
  }),
}));

const lessonMinutes = curriculum.flatMap(group => group.units.flatMap(item => item.lessons))
  .reduce((minutes, lesson) => minutes + lesson.minutes, 0);

export default {
  id: 'mechanical-engineering-materials-science',
  title: 'Mechanical Engineering & Materials Science',
  summary: 'Trace forces through structures, predict deformation and failure, and compare materials using calculation and test evidence.',
  overview: {
    discipline: 'sensors',
    difficulty: 'Foundations',
    minutes: lessonMinutes + 10 * 6 + 45,
    audience: 'STEM professionals who can work with graphs, units and basic mechanics and want to understand how structures and materials behave.',
    prerequisites: [
      { label: 'Secondary-school algebra, graph reading, right-triangle trigonometry and scientific notation.' },
      { label: 'Physics for Engineers · Forces and friction', courseId: 'physics-for-engineers', lessonId: 'forces-and-friction', note: 'Refresh free-body diagrams and Newton’s second law before statics and inertial loads.' },
      { label: 'Applied Engineering Mathematics · Vectors and projections', courseId: 'applied-engineering-mathematics', lessonId: 'vectors-and-projections', note: 'Resolve forces into signed components before the truss exercise.' },
      { label: 'Numerical Methods · Error and convergence', courseId: 'numerical-methods', lessonId: 'error-and-convergence', note: 'Optional preparation for the final unit’s mesh-refinement exercise.' },
      { label: 'Verification, Validation & Accreditation · Numerical verification', courseId: 'verification-validation-accreditation', lessonId: 'numerical-verification', note: 'Optional preparation for deciding what a numerical comparison can establish.' },
    ],
    objectives: [
      'Draw load paths and use force and moment balance to calculate support reactions and internal loads.',
      'Distinguish stiffness, yield, ductility and fracture, and calculate selected stresses and deformations.',
      'Compare material families and explain how microstructure, manufacture and environment change their performance.',
      'Screen options for an illustrative structure with hand calculations, finite-element checks and a plan for test evidence.',
    ],
  },
  curriculum,
  capstone,
  glossary,
  reference,
  equationNotation,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'stress-strain': {
      title: 'Compare tensile curves and unloading',
      Component: lazy(() => import('./labs/SolidLabs.jsx').then(module => ({ default: module.StressStrainLab }))),
    },
    beam: {
      title: 'Follow shear, moment and deflection along a beam',
      Component: lazy(() => import('./labs/SolidLabs.jsx').then(module => ({ default: module.BeamLab }))),
    },
    mohr: {
      title: 'Rotate a plane-stress element',
      Component: lazy(() => import('./labs/SolidLabs.jsx').then(module => ({ default: module.MohrLab }))),
    },
    fatigue: {
      title: 'Compare synthetic fatigue curves',
      Component: lazy(() => import('./labs/FailureLabs.jsx').then(module => ({ default: module.FatigueLab }))),
    },
    fracture: {
      title: 'Inspect crack criticality and growth',
      Component: lazy(() => import('./labs/FailureLabs.jsx').then(module => ({ default: module.FractureLab }))),
    },
    ashby: {
      title: 'Rank materials by performance index',
      Component: lazy(() => import('./labs/SelectionLabs.jsx').then(module => ({ default: module.AshbyLab }))),
    },
    fem: {
      title: 'Refine a tapered-bar finite-element mesh',
      Component: lazy(() => import('./labs/SelectionLabs.jsx').then(module => ({ default: module.FemLab }))),
    },
  },
};
