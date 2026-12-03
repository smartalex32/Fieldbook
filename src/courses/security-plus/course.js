import { lazy } from 'react';
import { curriculum } from './curriculum.js';
import coreGlossary from './content/glossary.js';

const glossary = [...coreGlossary];
const glossaryNames = new Set(coreGlossary.flatMap(([names]) => names.map(name => name.toLowerCase())));
for (const group of curriculum) {
  for (const unit of group.units) {
    for (const lesson of unit.lessons) {
      for (const { term, aliases = [], definition } of lesson.terms ?? []) {
        if (glossaryNames.has(term.toLowerCase())) continue;
        const names = [term, ...aliases].filter(name => {
          const key = name.toLowerCase();
          if (glossaryNames.has(key)) return false;
          glossaryNames.add(key);
          return true;
        });
        glossary.push([names, definition]);
      }
    }
  }
}

export default {
  id: 'security-plus',
  title: 'Security+',
  summary: 'Prepare for CompTIA Security+ V8 (SY0-801) with objective-aligned lessons, defensive casework, and a mixed-domain practice exam.',
  curriculum,
  glossary,
  labs: {
    'decision-case': {
      title: 'Defensive decision exercise',
      Component: lazy(() => import('./labs/CaseLab.jsx')),
    },
    'mock-exam': {
      title: 'Mixed-domain practice exam',
      Component: lazy(() => import('./labs/PracticeExam.jsx')),
    },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
