import { lazy } from 'react';
import { delivery, performance } from './content/advanced.js';
import { capstone, checks } from './content/assessments.js';
import equationNotation from './content/equation-notation.js';
import { clocks, worlds } from './content/foundations.js';
import { interfaces } from './content/interfaces.js';
import { motion } from './content/motion.js';
import { glossary, reference } from './content/reference.js';
import { presentation } from './content/rendering.js';
import { terrain } from './content/terrain.js';

const lab = (title, load, component) => ({
  title, Component: lazy(async () => ({ default: (await load())[component] })),
});
const timeLabs = () => import('./labs/TimeLabs.jsx');
const worldLabs = () => import('./labs/WorldLabs.jsx');
const motionLabs = () => import('./labs/MotionLabs.jsx');
const viewLabs = () => import('./labs/ViewLabs.jsx');
const linkLabs = () => import('./labs/LinkLabs.jsx');
const costLabs = () => import('./labs/CostLabs.jsx');

const labs = {
  timing: lab('Carry time between frames', timeLabs, 'TimingLab'),
  queue: lab('Sort orders for one tick', timeLabs, 'QueueLab'),
  storage: lab('Compare component storage', worldLabs, 'StorageLab'),
  scene: lab('Hang a lantern on a worker', worldLabs, 'SceneLab'),
  collision: lab('Compare integration and collision tests', motionLabs, 'CollisionLab'),
  contact: lab('Roll a cart into a wall', motionLabs, 'ContactLab'),
  camera: lab('Look at a world through a camera', viewLabs, 'CameraLab'),
  visible: lab('Draw only the reeds in view', viewLabs, 'VisibleLab'),
  pose: lab('Blend a walk and place a foot', motionLabs, 'PoseLab'),
  generation: lab('Generate a walkable habitat', worldLabs, 'GenerationLab'),
  route: lab('Find a route on a hex map', worldLabs, 'RouteLab'),
  network: lab('View a delayed colony copy', linkLabs, 'NetworkLab'),
  budgets: lab('Estimate frame times', costLabs, 'BudgetLab'),
  buckets: lab('Find neighbours with a grid', costLabs, 'BucketLab'),
  streaming: lab('Stream a map within a memory limit', costLabs, 'StreamingLab'),
  startup: lab('Start and stop an engine', linkLabs, 'StartupLab'),
  colony: { title: 'Run the Reedbank colony', Component: lazy(() => import('./labs/ColonyLab.jsx')) },
};

function unit(id, title, lessons, assessment) {
  return { id, title, lessons, assessment };
}

const curriculum = [
  {
    id: 'foundations', title: 'Foundations',
    description: 'Build a predictable time step and organise the data it changes.',
    units: [
      unit('time-and-update', 'Time and updates', clocks, checks.clocks),
      unit('world-representation', 'World representation', worlds, checks.worlds),
    ],
  },
  {
    id: 'applied', title: 'Applied',
    description: 'Connect physics, graphics, agents and input to a running world.',
    units: [
      unit('motion-and-contact', 'Motion and contact', motion, checks.motion),
      unit('world-presentation', 'World presentation', presentation, checks.presentation),
      unit('terrain-and-agents', 'Terrain and agents', terrain, checks.terrain),
      unit('engine-interfaces', 'Input, persistence and networking', interfaces, checks.interfaces),
    ],
  },
  {
    id: 'advanced', title: 'Advanced',
    description: 'Measure engine budgets and verify portable builds with replay.',
    units: [
      unit('engine-performance', 'Engine performance', performance, checks.performance),
      unit('engine-delivery', 'Verification and delivery', delivery, checks.delivery),
    ],
  },
];

const studyMinutes = curriculum.reduce((total, group) =>
  total + group.units.reduce((sum, unit) =>
    sum + unit.lessons.reduce((minutes, lesson) => minutes + lesson.minutes, 0), 0), 0);

export default {
  id: 'game-simulation-engine-architecture',
  title: 'Game & Simulation Engine Architecture',
  summary: 'Build, draw and test a small simulation while exploring the subsystems that power game engines.',
  overview: {
    discipline: 'software-development', difficulty: 'Foundations', minutes: studyMinutes + 77,
    audience: 'STEM professionals and programmers who want to design or evaluate a real-time game or simulation engine.',
    objectives: [
      'Separate the fixed simulation step, command stream, scene and drawing.',
      'Trace contacts, render passes, terrain routes and agent decisions.',
      'Save, replay and correct a world with stable input and state contracts.',
      'Use measurements and headless fixtures to evaluate a portable engine.',
    ],
    prerequisites: [
      { label: 'Read simple functions, records, arrays and loops in JavaScript. Convert time units and read a simple graph.' },
      { label: 'The motion unit introduces vectors and the graph bridge introduces paths. TypeScript types and engine-specific comparisons are explained where they arise.' },
    ],
  },
  curriculum, labs, glossary, reference, capstone, equationNotation,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
