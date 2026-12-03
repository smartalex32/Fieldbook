import { lazy } from 'react';
import foundations from './content/foundations.js';
import classicalAdvanced from './content/classical-advanced.js';
import deepLearning from './content/deep-learning.js';
import generativeAi from './content/generative-ai.js';
import rlProduction from './content/rl-production.js';
import additions from './content/additions.js';
import glossary from './content/glossary.js';
import labs from './labs/registry.js';

const curriculum = [foundations, classicalAdvanced, deepLearning, generativeAi, rlProduction].map(group => ({
  ...group,
  units: group.units.map(unit => ({ ...unit, lessons: [...unit.lessons] })),
}));
const units = new Map(curriculum.flatMap(group => group.units.map(unit => [unit.id, unit])));
for (const { unitId, beforeLessonId, lesson } of additions) {
  const unit = units.get(unitId);
  if (!unit) throw new Error('Unknown AI/ML unit for ' + lesson.id + ': ' + unitId);
  const index = beforeLessonId ? unit.lessons.findIndex(item => item.id === beforeLessonId) : unit.lessons.length;
  if (index < 0) throw new Error('Unknown insertion point for ' + lesson.id + ': ' + beforeLessonId);
  unit.lessons.splice(index, 0, lesson);
}

export default {
  id: 'ai-ml',
  title: 'AI and Machine Learning',
  summary: 'Study statistical learning, neural networks, generative models, and production ML through worked problems and interactive labs.',
  curriculum,
  glossary,
  labs,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
