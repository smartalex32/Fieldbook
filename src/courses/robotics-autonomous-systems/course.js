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
