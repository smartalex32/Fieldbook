import { lazy } from 'react';

const ScaleLab = lazy(async () => ({
  default: (await import('./views.jsx')).ScaleLab,
}));

export default {
  id: 'measurements',
  title: 'Measurement basics',
  summary: 'Read a scale and report a measurement.',
  glossary: [[['Scale factor'], 'The multiplier used to convert a reading into the desired unit.']],
  labs: {
    // This ID is also used by Radar. Each course supplies its own lab.
    pulse: { title: 'Try a scale factor', Component: ScaleLab },
  },
  Illustration: lazy(async () => ({
    default: (await import('./views.jsx')).MeasurementFigure,
  })),
  Sources: lazy(() => import('./views.jsx')),
  curriculum: [
    {
      id: 'fundamentals',
      title: 'Fundamentals',
      description: 'Read and report',
      units: [
        {
          id: 'scales',
          title: 'Scales and units',
          lessons: [
            {
              // This ID also appears in Radar, which lets the fixture check scoping.
              id: 'pulse-echo',
              title: 'Choose a unit',
              summary: 'Convert a reading into the unit you need.',
              concepts: [{
                title: 'Reading a scale',
                text: 'Multiply the reading by its scale factor. If the factor is two, use \\(y = 2x\\).',
              }],
              questions: [{ prompt: 'What does a reading of three become?', answer: 'Six.' }],
              lab: 'pulse',
              labOptions: { initialReading: 2 },
              labPrompt: 'Move the slider to change the reading.',
              sources: [{ label: 'Measurement notes' }],
            },
            {
              id: 'reporting-readings',
              title: 'Report a reading',
              summary: 'Name the unit with the number.',
              concepts: [{ title: 'Report both parts', text: 'A reading needs a number and a unit.' }],
              questions: [{ prompt: 'What is missing from a reading of five?', answer: 'The unit.' }],
              illustration: false,
            },
          ],
        },
      ],
    },
  ],
};
