import { lazy } from 'react';
import { describeFlow, balances } from './content/foundations.js';
import { internalFlow, externalFlow } from './content/physical-models.js';
import { discretization, transport } from './content/computation.js';
import { evidence } from './content/evidence.js';
import { capstone, reviews } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';
import { equationNotation } from './content/notation.js';

const unit = (id, title, lessons) => ({
  id,
  title,
  lessons,
  assessment: { id: id + '-review', title: title + ' review', questions: reviews[id] },
});

export default {
  id: 'fluid-dynamics-computational-fluid-dynamics',
  title: 'Fluid Dynamics & Computational Fluid Dynamics',
  summary: 'Learn how to describe, calculate and test flow in pipes, around simple bodies and through an environmental tracer case.',
  overview: {
    discipline: 'physics-materials',
    difficulty: 'Applied',
    minutes: 499,
    audience: 'STEM practitioners who can convert SI units, rearrange formulas and resolve a vector into components. The lessons introduce the fluid physics and refresh derivatives and numerical error when they first matter.',
    objectives: [
      'Use conservation laws to calculate pipe pressure loss, force and energy transfer under stated conditions.',
      'Explain changes in flow regime, boundary layer behaviour, pressure and force around simple bodies.',
      'Compare finite difference, finite volume and finite element solutions and diagnose stability, error and convergence.',
      'Separate measured, analytical and computed evidence and use each to support a defined decision.',
    ],
    prerequisites: [
      { label: 'Required preparation', note: 'Convert millimetres to metres, rearrange rate formulas and resolve vectors into two components.' },
      { label: 'Optional refresher · Physics for Engineers', courseId: 'physics-for-engineers', lessonId: 'pressure-and-buoyancy', note: 'Review density and pressure before reading the pipe taps.' },
      { label: 'Optional refresher · Applied Engineering Mathematics', courseId: 'applied-engineering-mathematics', lessonId: 'rates-and-derivatives', note: 'Review slope and rates before following a parcel.' },
      { label: 'Optional refresher · Computational Geometry', courseId: 'computational-geometry', lessonId: 'mesh-generation-and-simplification', note: 'Review geometry resolution before setting up the domain.' },
      { label: 'Optional refresher · Numerical Methods', courseId: 'numerical-methods', lessonId: 'error-and-convergence', note: 'Review numerical error before comparing grids.' },
      { label: 'Optional refresher · Verification, Validation & Accreditation', courseId: 'verification-validation-accreditation', lessonId: 'numerical-verification', note: 'Review numerical verification before assessing a result.' },
      { label: 'Further study · Scientific & High-Performance Computing', courseId: 'hpc', lessonId: 'hpc-strong-weak-scaling', note: 'Use scaling evidence after measuring the cost of a baseline run.' },
    ],
  },
  curriculum: [
    {
      id: 'describe-and-balance',
      title: 'Describe and balance a flow',
      description: 'Move from local instrument readings to the conservation laws.',
      units: [
        unit('flow-reading', 'Read a flow', describeFlow),
        unit('flow-balances', 'Balance mass, force and energy', balances),
      ],
    },
    {
      id: 'select-a-flow-model',
      title: 'Choose a physical model',
      description: 'Use different models for a developed pipe, a wall layer and the flow around a body.',
      units: [
        unit('internal-flow', 'Model an internal flow', internalFlow),
        unit('external-flow', 'Model an external flow', externalFlow),
      ],
    },
    {
      id: 'compute-and-test',
      title: 'Compute and test a solution',
      description: 'Discretise familiar balances, follow a tracer and determine what the resulting evidence supports.',
      units: [
        unit('discrete-models', 'Build the calculation', discretization),
        unit('tracer-flow', 'Track environmental transport', transport),
        unit('credible-results', 'Check the answer', evidence),
      ],
    },
  ],
  glossary,
  equationNotation,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'nozzle-area': { title: 'Speed at a nozzle', Component: lazy(() => import('./labs/ComparisonLab.jsx')) },
    'balance-outlet': { title: 'Balance the outlet', Component: lazy(() => import('./labs/ComparisonLab.jsx')) },
    'dispersion': { title: 'Spread a tracer', Component: lazy(() => import('./labs/ComparisonLab.jsx')) },
    'grid-cost': { title: 'Count storage and updates', Component: lazy(() => import('./labs/ComparisonLab.jsx')) },
    'flap-motion': { title: 'Measure the remaining gap', Component: lazy(() => import('./labs/ComparisonLab.jsx')) },
    'flow-traces': { title: 'Compare three flow lines', Component: lazy(() => import('./labs/FlowTracesLab.jsx')) },
    'pipe-profile': { title: 'Read a developed pipe', Component: lazy(() => import('./labs/PipeLab.jsx')) },
    'gas-ratios': { title: 'Bring a gas to rest', Component: lazy(() => import('./labs/WallLayerLab.jsx')) },
    'wall-layer': { title: 'Measure an attached wall layer', Component: lazy(() => import('./labs/WallLayerLab.jsx')) },
    'cylinder-flow': { title: 'Sample flow around an ideal cylinder', Component: lazy(() => import('./labs/CylinderLab.jsx')) },
    'method-comparison': { title: 'Compare three discretisations', Component: lazy(() => import('./labs/DiscretizationLab.jsx')) },
    'tracer-transport': { title: 'Transport a tracer pulse', Component: lazy(() => import('./labs/TransportLab.jsx')) },
    'grid-refinement': { title: 'Measure observed grid convergence', Component: lazy(() => import('./labs/GridRefinementLab.jsx')) },
  },
};
