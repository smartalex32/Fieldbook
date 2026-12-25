import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { authoringLessons, elicitationLessons } from './content/foundations.js';
import { architectureLessons, decisionLessons } from './content/applied.js';
import { governanceLessons, modelingLessons } from './content/advanced.js';
import {
  architectureReview, authoringReview, capstone, decisionReview,
  elicitationReview, governanceReview, modelingReview,
} from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

export default {
  id: 'requirements-engineering',
  title: 'Requirements Engineering',
  summary: 'Turn what people need into promises you can test. Follow each promise through design, changes and the evidence used to accept it.',
  overview: {
    discipline: 'systems-lifecycle',
    difficulty: 'Foundations',
    minutes: 505,
    audience: 'Systems and software engineers, technical leads and other STEM professionals responsible for specifying, reviewing or accepting systems.',
    prerequisites: [{ label: 'Required preparation: Follow a short project scenario and compare an observed result with a stated criterion. The worked examples can be read without installing tools.' }],
    objectives: [
      'Elicit and confirm a stakeholder need using evidence from intended use.',
      'Specify measurable requirements, quality scenarios, interfaces and acceptance criteria.',
      'Decompose obligations, evaluate trade-offs and trace requirements to design and evidence in both directions.',
      'Review a controlled change and distinguish verification, intended-use validation and release decisions.',
      'Connect requirements, model elements, software test results and approval across a versioned digital thread.',
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Use stakeholder evidence and operational scenarios to author clear requirements.',
      units: [
        { id: 'lifecycle-and-elicitation', title: 'Lifecycle and elicitation', lessons: elicitationLessons, assessment: elicitationReview },
        { id: 'authoring', title: 'Authoring', lessons: authoringLessons, assessment: authoringReview },
      ],
    },
    {
      id: 'applied',
      title: 'Applied Requirements',
      description: 'Allocate, prioritize and trace obligations to engineering decisions and evidence.',
      units: [
        { id: 'architecture-and-trace', title: 'Architecture and trace', lessons: architectureLessons, assessment: architectureReview },
        { id: 'decision-and-change', title: 'Decision and change', lessons: decisionLessons, assessment: decisionReview },
      ],
    },
    {
      id: 'advanced',
      title: 'Governance and Modeling',
      description: 'Maintain evidence through iterative delivery, reviews and model-based engineering.',
      units: [
        { id: 'governance-and-delivery', title: 'Governance and delivery', lessons: governanceLessons, assessment: governanceReview },
        { id: 'model-based-requirements', title: 'Model-based requirements', lessons: modelingLessons, assessment: modelingReview },
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  labs: {
    'lab-req-01': { title: 'Rewrite a requirement', Component: lazy(() => import('./labs/RewriteLab.jsx')) },
    'lab-req-02': { title: 'Inspect and repair trace links', Component: lazy(() => import('./labs/TraceLab.jsx')) },
    'lab-req-05': { title: 'Read a pass fraction and a percentile', Component: lazy(() => import('./labs/PercentileLab.jsx')) },
    'lab-req-06': { title: 'Watch a reading go stale', Component: lazy(() => import('./labs/AgeingLab.jsx')) },
    'lab-req-04': { title: 'Prioritize a constrained release', Component: lazy(() => import('./labs/PriorityLab.jsx')) },
  },
  Sources: lazy(() => import('./Sources.jsx')),
};
