import { lazy } from 'react';
import { assessments, capstone } from './content/assessments.js';
import { carbonMaterials, lightweightStructures } from './content/carbon.js';
import { atomicStructure, nanoscalePhysics } from './content/foundations.js';
import { functionalSystems, manufacturing } from './content/manufacturing.js';
import { glossary, reference } from './content/reference.js';
import { selection, service } from './content/service.js';

function unit(id, title, lessons) {
  return { id, title, lessons, assessment: assessments[id] };
}

const curriculum = [
  {
    id: 'structure-and-nanoscale-physics',
    title: 'Structure and nanoscale physics',
    description: 'Read structures and see how small scales change mechanical, thermal, electrical and optical behaviour.',
    units: [
      unit('atomic-structure', 'Atomic structure and scale', atomicStructure),
      unit('nanoscale-physics', 'Nanoscale properties', nanoscalePhysics),
    ],
  },
  {
    id: 'carbon-and-structural-materials',
    title: 'Carbon and structural materials',
    description: 'Compare atomic sheets, layered materials and practical lightweight structures.',
    units: [
      unit('carbon-materials', 'Carbon and layered materials', carbonMaterials),
      unit('lightweight-structures', 'Lightweight structural systems', lightweightStructures),
    ],
  },
  {
    id: 'function-and-manufacture',
    title: 'Functional materials and manufacturing',
    description: 'Give materials useful functions and design a process to reproduce them.',
    units: [
      unit('functional-systems', 'Functional and responsive systems', functionalSystems),
      unit('manufacturing', 'Manufacturing and scale', manufacturing),
    ],
  },
  {
    id: 'service-and-decisions',
    title: 'Service and engineering decisions',
    description: 'Test claims under service conditions and defend a selection for a scientific instrument.',
    units: [
      unit('service', 'Energy, degradation and lifecycle', service),
      unit('selection', 'Material selection and qualification', selection),
    ],
  },
];

const minutes = curriculum.flatMap(group => group.units).reduce(
  (total, unit) => total + 8 + unit.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0), 60,
);

export default {
  id: 'advanced-materials-nanotechnology',
  title: 'Advanced Materials & Nanotechnology',
  summary: 'Connect nanoscale structure to material properties and choose engineered materials using evidence from specimens through manufacture.',
  overview: {
    discipline: 'physics-materials',
    difficulty: 'Applied',
    minutes,
    audience: 'STEM practitioners studying how to select and evaluate materials for scientific instruments, electronics and energy systems.',
    prerequisites: [
      { label: 'Start with SI prefixes, scientific notation, simple algebra and graphs, and everyday meanings of force, temperature, current and energy.' },
      { label: 'Bonding and crystal structures', courseId: 'mechanical-engineering-materials-science', lessonId: 'bonding-and-crystal-structures', note: 'Optional preparation for the first structure lab.' },
      { label: 'Composites', courseId: 'mechanical-engineering-materials-science', lessonId: 'composites', note: 'Optional preparation for comparing ideal load-sharing assumptions.' },
      { label: 'Thermal states and the ideal gas', courseId: 'physics-for-engineers', lessonId: 'thermal-states-and-ideal-gas', note: 'Optional refresher on temperature and energy before heat transport.' },
      { label: 'Current, resistance and power', courseId: 'electrical-engineering-fundamentals', lessonId: 'current-resistance-power', note: 'Optional preparation for the charge path and contact calculation.' },
      { label: 'Battery chemistry', courseId: 'renewable-energy-engineering', lessonId: 'battery-chemistry', note: 'Optional preparation for the active-material to finished-cell comparison.' },
    ],
    objectives: [
      'Explain how bonding, geometry, defects and interfaces change material properties.',
      'Calculate ideal surface, energy, transport and composite estimates with stated assumptions.',
      'Distinguish ideal graphene predictions, laboratory specimens and manufactured material evidence.',
      'Defend a material package for a lightweight sensor using production, exposure and lifecycle requirements.',
    ],
  },
  curriculum,
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    repairs: { title: 'Count six years of service', Component: lazy(() => import('./labs/Trials.jsx').then(module => ({ default: module.Repairs }))) },
    electrode: { title: 'Weigh the whole electrode', Component: lazy(() => import('./labs/Trials.jsx').then(module => ({ default: module.Electrode }))) },
    filter: { title: 'Test the window at two angles', Component: lazy(() => import('./labs/Trials.jsx').then(module => ({ default: module.Filter }))) },
    supports: { title: 'Follow heat through the supports', Component: lazy(() => import('./labs/Trials.jsx').then(module => ({ default: module.Supports }))) },
    squares: { title: 'Count squares along a film', Component: lazy(() => import('./labs/Trials.jsx').then(module => ({ default: module.Squares }))) },
    thickness: { title: 'Change the reporting thickness', Component: lazy(() => import('./labs/Trials.jsx').then(module => ({ default: module.Thickness }))) },
    'atomic-structures': { title: 'Explore molecules and crystals', Component: lazy(() => import('./labs/AtomicStructures.jsx')) },
    'surface-scaling': { title: 'Expose surface at fixed volume', Component: lazy(() => import('./labs/SurfaceScaling.jsx')) },
    confinement: { title: 'Compare confined energy levels', Component: lazy(() => import('./labs/Confinement.jsx')) },
    transport: { title: 'Trace electrical and thermal resistance', Component: lazy(() => import('./labs/Transport.jsx')) },
    'carbon-forms': { title: 'Compare carbon architectures', Component: lazy(() => import('./labs/CarbonForms.jsx')) },
    composite: { title: 'Compare composite load sharing', Component: lazy(() => import('./labs/Composite.jsx')) },
    'material-selection': { title: 'Screen enclosure materials', Component: lazy(() => import('./labs/Selection.jsx')) },
  },
};
