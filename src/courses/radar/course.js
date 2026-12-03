import { lazy } from 'react';
import { curriculum } from './content/curriculum.js';
import { radarGlossary } from './content/glossary.js';
import { labs } from './labs/registry.js';

export default {
  id: 'radar',
  title: 'Radar',
  summary: 'Learn how radar works, from the first echo through signal processing and real-world applications.',
  curriculum,
  glossary: radarGlossary,
  labs,
  Illustration: lazy(() => import('./StaticIllustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
