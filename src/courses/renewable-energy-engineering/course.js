import { lazy } from 'react';
import { accounting, solar } from './content/foundations.js';
import { alternative, movingFluids } from './content/applied.js';
import { design, operations } from './content/advanced.js';
import { capstone, unitChecks } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

const unit = (id, title, lessons, assessment) => ({ id, title, lessons, assessment });

export default {
  id: 'renewable-energy-engineering',
  title: 'Renewable Energy Engineering',
  summary: 'Estimate renewable production and storage performance, then size and defend an islanded research-station microgrid.',
  overview: {
    discipline: 'energy',
    difficulty: 'Foundations',
    minutes: 378,
    audience: 'STEM professionals learning renewable resource assessment, energy storage and system design.',
    prerequisites: [
      { label: 'Algebra, basic trigonometry, DC voltage and current, and descriptive statistics.' },
      { label: 'Electrical Engineering Fundamentals' },
      { label: 'Probability, Statistics & Data Analysis' },
      { label: 'Modeling & Simulation' },
      { label: 'Optimization & Operations Research' },
      { label: 'Power Systems Engineering (optional for network behaviour and interconnection context)' },
    ],
    objectives: [
      'Distinguish energy, peak power, efficiency, availability and resource variability.',
      'Predict solar, wind and hydro output under stated conditions and assess alternate renewable pathways.',
      'Compare storage technologies and model battery power, usable energy and losses.',
      'Dispatch and size a hybrid station under baseline and stressed conditions.',
      'Compare designs using discounted costs, delivered service and life-cycle evidence.',
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Measure energy flows and predict how solar resources become heat or electricity.',
      units: [
        unit('energy-accounting', 'Energy accounting', accounting, unitChecks.accounting),
        unit('solar-conversion', 'Solar conversion', solar, unitChecks.solar),
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Model turbines and other renewable pathways, then follow charge through a battery.',
      units: [
        unit('moving-fluids', 'Moving fluids', movingFluids, unitChecks.movingFluids),
        unit('alternative-renewables-cells', 'Alternative renewables and battery cells', alternative, unitChecks.alternative),
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Operate storage and flexible loads, then compare time-coupled microgrid designs.',
      units: [
        unit('storage-operations', 'Storage and operations', operations, unitChecks.operations),
        unit('microgrid-design', 'Microgrid design', design, unitChecks.design),
      ],
    },
  ],
  capstone,
  glossary,
  reference,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'solar-geometry': {
      title: 'Sun angle and incident beam',
      Component: lazy(() => import('./labs/ResourceLabs.jsx').then(module => ({ default: module.SolarGeometryLab }))),
    },
    'pv-curves': {
      title: 'Module I–V and P–V curves',
      Component: lazy(() => import('./labs/ResourceLabs.jsx').then(module => ({ default: module.PVCurvesLab }))),
    },
    'wind-curves': {
      title: 'Turbine power and the ideal extraction ceiling',
      Component: lazy(() => import('./labs/ResourceLabs.jsx').then(module => ({ default: module.WindCurvesLab }))),
    },
    'station-dispatch': {
      title: 'Research station dispatch',
      Component: lazy(() => import('./labs/DispatchLab.jsx')),
    },
  },
};
