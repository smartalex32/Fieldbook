# Author a Fieldbook course

## Add a course

1. Create `src/courses/<id>/course.js`. Use the example below as a starting point.
2. Import the course in [src/courses.js](../src/courses.js) and add it to the `definitions` array. The catalog, sidebar, search, lesson layout, and progress tracking use that registration.
3. Open `#course/<id>` in Fieldbook and work through the checks below.

### Minimal example

Save this as `src/courses/wave-basics/course.js`.

```js
export default {
  id: 'wave-basics',
  title: 'Wave Basics',
  summary: 'Learn how period and frequency describe a repeated motion.',
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Describe the timing of a repeating signal.',
      units: [
        {
          id: 'cycles',
          title: 'Cycles and timing',
          lessons: [
            {
              id: 'period',
              title: 'Period and frequency',
              summary: 'Describe a cycle by its duration or its rate.',
              concepts: [
                {
                  title: 'Frequency is the reciprocal of period',
                  text: 'Period is the time for one cycle. A period \\(T\\) corresponds to frequency \\[f = \\frac{1}{T}\\]',
                },
              ],
              questions: [
                {
                  prompt: 'A pendulum takes two seconds for each cycle. What is its frequency?',
                  answer: 'Its frequency is \\(1/2\\) hertz, or half a cycle per second.',
                },
              ],
              sources: [
                {
                  label: 'OpenStax, College Physics 2e, §16.2 Period and Frequency in Oscillations',
                  url: 'https://openstax.org/books/college-physics-2e/pages/16-2-period-and-frequency-in-oscillations',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  glossary: [
    [['Period', 'periods'], 'Time taken to complete one cycle.'],
    [['Frequency'], 'Number of cycles per second.'],
  ],
};
```

Add `import waveBasics from './courses/wave-basics/course.js';` to `src/courses.js` and append `waveBasics` to `definitions`. The lesson opens at `#course/wave-basics/period`.

### Data structure and IDs

- A course has one or more groups in `curriculum`. Each group has one or more `units`, and each unit has one or more `lessons`. The array order determines lesson order and which lesson opens first. The catalog sorts courses by title.
- Use lowercase hyphen-separated IDs, such as `wave-basics`. Course IDs are unique across the catalog. Group and unit IDs share a namespace within a course. Lesson IDs are unique within their course and `sources` is reserved. Keep published course and lesson IDs stable because bookmarks and local completion records use them.
- A lesson stores explanations in `concepts` and revealable exercise text in `questions`. Use a blank line (`\n\n` in JavaScript) to separate paragraphs in a concept or answer. An optional `sources` array holds references as `{ label, url? }`.
- Keep the manifest importable by Node for catalog validation. Load JSX and Vite asset imports from lazy React components.
- [Radar](../src/courses/radar/course.js) shows how to keep larger curricula, glossary data, and visuals in separate files imported by the course manifest.

## Write equations and glossary entries

Lesson text supports KaTeX. In a JavaScript string, double each backslash. Inline math uses `\\( ... \\)` and display math uses `\\[ ... \\]`, as in the example. Write concept titles and summaries with the terms learners will search for.

The optional `glossary` lists aliases and definitions. The first alias titles the tooltip, and the remaining aliases let learners click other spellings or abbreviations in lesson text.

For long-form lessons, set `markdown: true` on the lesson. Concept bodies and worked answers then support Markdown lists, tables, code fences, and dollar-delimited LaTeX. The optional `outcome` uses the same format. Keep titles, summaries, and question prompts in the regular Fieldbook text format so they work in headings, navigation, and search.

## Add visuals and course sources

Keep course-specific assets and components beside the manifest. The following optional fields can be used together or independently. Omit the fields you do not need.

### Interactive labs

Register each lab once in its course manifest. Reference the lab ID from any lesson in that course.

```js
import { lazy } from 'react';

// Add to the course manifest.
const labs = {
  cycles: {
    title: 'Compare two periods',
    Component: lazy(() => import('./CycleLab.jsx')),
  },
};

// Add to a lesson.
const labFields = {
  lab: 'cycles',
  labOptions: { initialPeriod: 2 },
  labPrompt: 'Adjust the period and watch how many cycles fit into the window.',
};
```

Export `CycleLab` as the default from `CycleLab.jsx`. It receives `initialPeriod` from `labOptions` and the current `theme`. The shared lab card supplies the title, prompt, loading state, and reset action. Store control values in lab-local React state so reset restores the starting values. Add any model assumptions to the lab explanation.

The shared [PlotKit](../src/components/lab/PlotKit.jsx) provides `Axes` for SVG charts, `Raster` for color grids, and `Slider`, `Metrics`, `Legend`, and `Colorbar` for controls and readouts. Define what each control changes and give each plot an accessible label.

### Static illustrations

Set `Illustration: lazy(() => import('./Illustration.jsx'))` in the manifest. The component receives `{ lesson }` and applies to every lesson by default. Use `lesson.id` to select a diagram. Set `illustration: false` on a lesson to skip the static diagram and keep any lab in place. The shared [StaticFigure](../src/components/StaticFigure.jsx) accepts a `title`, `caption`, optional `viewBox`, and SVG children. The wrapper handles the figure layout and accessible caption.

### Course sources

Use lesson references to credit specific claims and examples. For a course-wide bibliography or source inventory, set `Sources: lazy(() => import('./Sources.jsx'))` in the manifest. The shared [SourceDocuments](../src/components/SourceDocuments.jsx) accepts a `heading`, `description`, and `documents` array of `[title, markdown]` pairs. Set `richMarkdown` on the component to render dollar-delimited equations alongside Markdown. Import Markdown with Vite’s `?raw` suffix inside the sources component. The course sidebar links to `#course/<id>/sources` when the manifest supplies a sources component.

## Check the course

1. Open the catalog, select the course, and confirm the order of groups, units, and lessons. Open a lesson directly using its hash.
2. Check a lesson at a narrow viewport. Exercise glossary triggers, equations, diagrams, labs, and practice answers where used.
3. Mark a lesson complete, reload, then open another course and confirm it has its own progress.
4. Run the build and tests in the [README](../README.md#develop-and-validate).
