import { lazy } from 'react';
import { capstone } from './content/assessments.js';
import { curriculum } from './content/curriculum.js';
import { glossary, reference } from './content/reference.js';
import equationNotation from './content/equation-notation.js';

const labs = {
  'frame-transform': { title: 'Transform a sensor observation', Component: lazy(() => import('./labs/FrameLab.jsx')) },
  'arm-workspace': { title: 'Explore arm workspace', Component: lazy(() => import('./labs/ArmLab.jsx')) },
  'map-evidence': { title: 'Update pose and map evidence', Component: lazy(() => import('./labs/EvidenceLab.jsx')) },
  'survey-route': { title: 'Compare route and trajectory', Component: lazy(() => import('./labs/RouteLab.jsx')) },
  'link-frames': { title: 'Build one link frame', Component: lazy(() => import('./labs/LinkLab.jsx')) },
  'joint-torque': { title: 'Hold and lift a load', Component: lazy(() => import('./labs/TorqueLab.jsx')) },
  'joint-tracking': { title: 'Move a joint to its target', Component: lazy(() => import('./labs/TrackingLab.jsx')) },
  'wheel-drive': { title: 'Drive with two wheels', Component: lazy(() => import('./labs/WheelLab.jsx')) },
  'pixel-depth': { title: 'Place a marker from a pixel', Component: lazy(() => import('./labs/PixelLab.jsx')) },
  'estimate-fusion': { title: 'Combine two estimates', Component: lazy(() => import('./labs/FusionLab.jsx')) },
  'loop-closure': { title: 'Close a loop', Component: lazy(() => import('./labs/LoopLab.jsx')) },
  'sampling-tree': { title: 'Grow a search tree', Component: lazy(() => import('./labs/TreeLab.jsx')) },
  'stopping-room': { title: 'Stop in time', Component: lazy(() => import('./labs/StoppingLab.jsx')) },
  'mission-tree': { title: 'Tick a behaviour tree', Component: lazy(() => import('./labs/MissionLab.jsx')) },
  'clean-runs': { title: 'Judge a clean test record', Component: lazy(() => import('./labs/TrialsLab.jsx')) },
};

export default {
  id: 'robotics-autonomous-systems',
  equationNotation,
  defaultLessonId: 'robot-architecture',
  title: 'Robotics & Autonomous Systems',
  summary: 'Learn how civil robots move, sense, plan and respond to faults through an environmental survey mission.',
  overview: {
    discipline: 'robotics-autonomy',
    difficulty: 'Foundations',
    minutes: 444,
    audience: 'STEM professionals learning to design, integrate or evaluate civilian robotic systems.',
    prerequisites: [
      { label: 'Begin with robot bodies, motion and sensing. Geometry lessons use angles, lengths and directions. Later worked examples use algebra and simple pseudocode.' },
    ],
    objectives: [
      'Compute how frames, joint geometry and wheel motion place a tool or measurement.',
      'Diagnose estimates using localization, sensor fusion and map evidence.',
      'Plan a collision-aware route, test its timing, and specify what happens when the route is blocked.',
      'Justify a supervised survey mission using reproducible model, fault and operational evidence.',
    ],
  },
  curriculum, glossary, reference, labs, capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
