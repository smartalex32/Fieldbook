import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { designIntent, workingWithModels } from './content/foundations.js';
import { analysisAndDecisions, stationArchitecture } from './content/applied.js';
import { evidenceAndChange, lifecycleInformation } from './content/advanced.js';
import {
  analysisCheck, architectureCheck, capstone, changeCheck, intentCheck, lessonChecks, lifecycleCheck, workingCheck,
} from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

function unit(id, title, lessons, assessment) {
  return {
    id,
    title,
    lessons: lessons.map(lesson => ({
      ...lesson,
      markdown: true,
      knowledgeCheck: lessonChecks[lesson.id],
    })),
    assessment,
  };
}

export default {
  id: 'digital-engineering-mbse',
  title: 'Digital Engineering & Model-Based Systems Engineering',
  summary: 'Model a monitoring station, then follow a change through its requirements, design and test results.',
  overview: {
    discipline: 'systems-lifecycle',
    difficulty: 'Foundations',
    minutes: 279,
    audience: 'STEM professionals, including software engineers learning to design and review multidisciplinary systems.',
    prerequisites: [
      { label: 'Basic algebra, SI units and familiarity with simple flow charts.' },
    ],
    objectives: [
      'Choose a model scope and identify which records carry engineering authority.',
      'Express a system boundary, traceable requirements, interfaces and linked behaviour views.',
      'Screen design alternatives with a timing and power model.',
      'Evaluate evidence for a baseline, specify a software exchange and review change impacts.',
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Choose what to model and trace an operator need to a station requirement.',
      units: [
        unit('working-with-models', 'Working with models', workingWithModels, workingCheck),
        unit('design-intent', 'Design intent', designIntent, intentCheck),
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Model station structure and behaviour, then compare sampling alternatives.',
      units: [
        unit('station-architecture', 'Station architecture', stationArchitecture, architectureCheck),
        unit('analysis-and-decisions', 'Analysis and decisions', analysisAndDecisions, analysisCheck),
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Preserve meaning across tools and decide which evidence a change needs.',
      units: [
        unit('lifecycle-information', 'Lifecycle information', lifecycleInformation, lifecycleCheck),
        unit('evidence-and-change', 'Evidence and change', evidenceAndChange, changeCheck),
      ],
    },
  ],
  capstone,
  glossary,
  reference,
  labs: {
    'delivery-states': { title: 'Replay a lost acknowledgement', Component: lazy(() => import('./labs/DeliveryLab.jsx')) },
    'crossing-wait': { title: 'Time one crossing', Component: lazy(() => import('./labs/CrossingLab.jsx')) },
    'sampling-trade': { title: 'Compare candidate sample periods', Component: lazy(() => import('./labs/TradeLab.jsx')) },
    'unit-exchange': { title: 'Send a period to the firmware', Component: lazy(() => import('./labs/ExchangeLab.jsx')) },
    'evidence-fit': { title: 'Check a result against its review scope', Component: lazy(() => import('./labs/EvidenceLab.jsx')) },
    'change-impact': { title: 'Follow a proposed change', Component: lazy(() => import('./labs/ImpactLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
