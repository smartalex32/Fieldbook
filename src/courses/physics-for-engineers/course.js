import { placeFigures } from './content/figures.js';
import { lazy } from 'react';
import { withUnitIntroductions } from '../unit-introductions.js';
import introductions from './content/introductions.js';
import { measurement, forces, rotation } from './content/mechanics.js';
import { fluids, thermodynamics, heat } from './content/transport.js';
import { waves, evidence } from './content/waves-and-evidence.js';
import { capstone, checks, lessonChecks } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';
import equationNotation from './content/equation-notation.js';

function unit(id, title, lessons, assessment) {
  return {
    id,
    title,
    lessons: lessons.map(lesson => ({
      ...lesson,
      knowledgeCheck: lessonChecks[lesson.id],
    })),
    assessment,
  };
}

export default {
  id: 'physics-for-engineers',
  equationNotation,
  title: 'Physics for Engineers',
  summary: 'Model motion, fluids, heat and waves, then screen a design for an environmental research station.',
  overview: {
    discipline: 'physics-materials',
    difficulty: 'Foundations',
    minutes: 489,
    audience: 'STEM professionals who want to use physical models to make and test engineering decisions.',
    prerequisites: [
      { label: 'Secondary-school algebra, scientific notation, graphs and right-triangle trigonometry.' },
      { label: 'Applied Engineering Mathematics · Vectors and projections', courseId: 'applied-engineering-mathematics', lessonId: 'vectors-and-projections', note: 'Optional preparation for resolving forces and velocities into components.' },
      { label: 'Applied Engineering Mathematics · Rates and derivatives', courseId: 'applied-engineering-mathematics', lessonId: 'rates-and-derivatives', note: 'Optional refresher on slopes and rates of change before motion and transients.' },
      { label: 'Modeling & Simulation', courseId: 'modeling-simulation', lessonId: 'verification-and-validation', note: 'Optional reading on acceptable evidence for an intended model use.' },
    ],
    objectives: [
      'Predict translation and rotation by applying force, energy and momentum balances.',
      'Calculate flow, pressure and heat transfer with explicit regime and boundary assumptions.',
      'Explain damping, interference, acoustic spreading and the limits of classical optics.',
      'Combine dimensional checks, numerical convergence and experimental uncertainty in a reproducible design review.',
    ],
  },
  curriculum: placeFigures(withUnitIntroductions([
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Start with a station reading, then develop models for motion, load and vibration.',
      units: [
        unit('measurement-and-motion', 'Measurement and motion', measurement, checks.measurement),
        unit('forces-and-balances', 'Forces and balances', forces, checks.forces),
        unit('rotation-and-vibration', 'Rotation and vibration', rotation, checks.rotation),
      ],
    },
    {
      id: 'transport',
      title: 'Transport',
      description: 'Follow fluid mass, mechanical energy and heat across boundaries.',
      units: [
        unit('fluids', 'Fluids', fluids, checks.fluids),
        unit('thermodynamics', 'Thermodynamics', thermodynamics, checks.thermodynamics),
        unit('heat-transfer', 'Heat transfer', heat, checks.heat),
      ],
    },
    {
      id: 'waves-and-evidence',
      title: 'Waves and evidence',
      description: 'Predict wave behaviour and test the adequacy of a station design model.',
      units: [
        unit('wave-physics', 'Wave physics', waves, checks.waves),
        unit('engineering-evidence', 'Engineering evidence', evidence, checks.evidence),
      ],
    },
  ], introductions)),
  capstone,
  glossary,
  reference,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    station: {
      title: 'Screen the two station options',
      Component: lazy(() => import('./labs/Experiments.jsx').then(module => ({ default: module.StationLab }))),
    },
    cooling: {
      title: 'Step through a cooling calculation',
      Component: lazy(() => import('./labs/Experiments.jsx').then(module => ({ default: module.CoolingLab }))),
    },
    modes: {
      title: 'Which notes fit the pipe?',
      Component: lazy(() => import('./labs/Experiments.jsx').then(module => ({ default: module.PipeLab }))),
    },
    cooler: {
      title: 'Work needed to cool the enclosure',
      Component: lazy(() => import('./labs/Experiments.jsx').then(module => ({ default: module.CoolerLab }))),
    },
    similarity: {
      title: 'Matching a smaller channel',
      Component: lazy(() => import('./labs/Experiments.jsx').then(module => ({ default: module.ScaleLab }))),
    },
    probe: {
      title: 'Two pressure readings at one depth',
      Component: lazy(() => import('./labs/Experiments.jsx').then(module => ({ default: module.ProbeLab }))),
    },
    tie: {
      title: 'Where to attach a tie',
      Component: lazy(() => import('./labs/Experiments.jsx').then(module => ({ default: module.TieLab }))),
    },
    lift: {
      title: 'Power for a two-metre lift',
      Component: lazy(() => import('./labs/Experiments.jsx').then(module => ({ default: module.LiftLab }))),
    },
    forces: {
      title: 'Breakaway force and sliding',
      Component: lazy(() => import('./labs/MechanicsLabs.jsx').then(module => ({ default: module.ForcesLab }))),
    },
    trajectory: {
      title: 'Marker flight and landing',
      Component: lazy(() => import('./labs/MechanicsLabs.jsx').then(module => ({ default: module.TrajectoryLab }))),
    },
    collisions: {
      title: 'Cart momentum and retained energy',
      Component: lazy(() => import('./labs/MechanicsLabs.jsx').then(module => ({ default: module.CollisionLab }))),
    },
    oscillator: {
      title: 'Driven response and damping',
      Component: lazy(() => import('./labs/MechanicsLabs.jsx').then(module => ({ default: module.OscillatorLab }))),
    },
    fluid: {
      title: 'Section speed and pressure',
      Component: lazy(() => import('./labs/TransportLabs.jsx').then(module => ({ default: module.FluidLab }))),
    },
    gas: {
      title: 'Expansion paths and boundary work',
      Component: lazy(() => import('./labs/TransportLabs.jsx').then(module => ({ default: module.GasLab }))),
    },
    heat: {
      title: 'Enclosure warm-up',
      Component: lazy(() => import('./labs/TransportLabs.jsx').then(module => ({ default: module.HeatLab }))),
    },
    acoustics: {
      title: 'Sound level and received pitch',
      Component: lazy(() => import('./labs/AcousticsLab.jsx')),
    },
  },
};
