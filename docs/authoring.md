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

### Place course files

Use the [development guide](development.md#keep-course-changes-local) for folder ownership, imports and test placement. Keep the course manifest small enough to show the curriculum, lab IDs and media entry points together. Consult the [course agent brief](course-agent-brief.md) for coverage, assessment and review criteria.

Before opening a pull request, run the [course maintainability pass](development.md#completion-checks).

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

1. Open the landing page, select the course's domain and then the course, and confirm the order of groups, units, and lessons. Open a lesson directly using its hash.
2. Check a lesson at a narrow viewport. Exercise glossary triggers, equations, diagrams, labs, and practice answers where used.
3. Mark a lesson complete, reload, then open another course and confirm it has its own progress.
4. Run the build and tests in the [README](../README.md#develop-and-validate).

## Course overview and references

Add an `overview` object to each published course.

| Field | Shape |
| --- | --- |
| `discipline` | A key from `disciplines` in [src/learning.js](../src/learning.js). It places the course in that domain's page and sidebar list. Courses without an overview appear under More courses. |
| `difficulty` | Entry difficulty. Use `Foundations` for entry-level study, `Applied` for engineering practice, or `Advanced` for specialist reasoning. State changes in depth in the preparation or curriculum. |
| `minutes` | Positive integer editorial estimate for typical study, including practice. Record the planning basis in the course plan. |
| `audience` | The intended learner and context |
| `objectives` | List of observable course outcomes |
| `prerequisites` | Optional list of `{ label, courseId?, lessonId?, note?, comingSoon? }`. Use the published course title with `courseId` to link to its overview, or include `lessonId` for a specific refresher. Use `note` to name the skills and when learners need them. Set `comingSoon: true` with no route for an unpublished prerequisite course. |

Domain pages and the course sidebar title link to `#course/<id>/overview`. The bare hash and existing lesson and source bookmarks still work. Reserve `overview`, `reference`, and `sources` for page routes. A course can name an existing `defaultLessonId` to preserve a published bare-hash destination when changing its curriculum sequence.

Start and resume links, curricula and prerequisite links are available regardless of completion status. A new discipline needs a short sidebar label and a one-sentence summary in `disciplineProfiles`.

The reference page at `#course/<id>/reference` reuses the glossary and searches term names, aliases and definitions. Add `reference.sheet` and `reference.equations` as optional arrays of `{ title, text, lessonId? }`. Use standard Fieldbook text and KaTeX delimiters. Include units and conditions with each formula, and link to the lesson that explains it.

## Optional lesson sections

Use the fields that help the learner. Keep the existing `concepts`, `questions`, references and lab fields.

- Set `intro: true` on an explanation-only introduction. Describe the topic in plain language, explain any new vocabulary and show how it connects to the unit. Use concepts and optional static figures. Leave `questions` empty and place worked examples, applications, interactive exercises and scored checks in later lessons.
- Add `outcome`, `minutes`, `prerequisites` (earlier lesson IDs) and `relevance` where orientation requires them.
- Use `intuition` for the concrete problem that makes the concept worth learning.
- Set `figureAfter` to a concept title to place the lesson's registered figure immediately after that explanation. The `illustrations` anchor still hosts the lab if present.
- Use a concept's `derivation` text for optional mathematical detail. Use a concept's `details` for optional implementation detail. Keep definitions, assumptions and the result in the main concept.
- Add `examples` as `{ title, text }` entries for worked examples before the lab. Keep the existing revealable practice field for exercises.
- Add `labModelNote` to connect a prompt with observations, assumptions or limits that matter for the specific lesson.
- Use `applications` as a prose string for implementation, decision trade-offs, common mistakes or a reproducible engineering exercise. Use Markdown within that string when the lesson enables it.
- Use `takeaways` and `related` (lesson IDs) to aid review.

## Scored assessment formats

A lesson may supply `knowledgeCheck`, a unit may supply `assessment`, and a course may supply `capstone`. An assessment has a stable course-scoped `id`, a `title`, an optional `description`, and a `questions` array:

```js
{
  id: 'timing-check',
  title: 'Check timing and units',
  questions: [{
    id: 'period',
    prompt: 'A cycle takes two seconds. What is its frequency?',
    choices: ['0.5 Hz', '2 Hz', '4 Hz'],
    correct: 0,
    explanation: 'Frequency is cycles per second. Divide one cycle by two seconds.',
    lessonId: 'period',
  }],
}
```

Each question uses one best choice, a zero-based `correct` index, and feedback that explains the reasoning. `lessonId` optionally points to a lesson to revisit. For a project-style capstone, include a Markdown `task` and an array of concrete `criteria` for self-review. Scores report performance on the closed questions. Unit assessments and capstones open at `#course/<id>/assessment/<assessmentId>`.

Fieldbook stores the latest submitted score separately from lesson completion. The last lesson in a unit with an assessment uses **Take unit assessment** as its primary action. A fully correct result makes **Move to next unit** available when another unit follows. Using the forward action records the lesson as complete. Keep assessment IDs stable, and increment `revision` (default 1) when the questions or grading change enough to invalidate comparisons. Label partial evidence and describe what a score measures. Review every worked answer, keyed answer, numeric example and model before publishing.
