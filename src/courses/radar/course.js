import { lazy } from 'react';
import { curriculum } from './content/curriculum.js';
import { radarGlossary } from './content/glossary.js';
import { labs } from './labs/registry.js';

export default {
  id: 'radar',
  title: 'Radar',
  summary: 'Learn radar engineering from the first echo to signal processing, system validation, and specialist applications.',
  curriculum,
  glossary: radarGlossary,
  labs,
  Illustration: lazy(() => import('./StaticIllustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
