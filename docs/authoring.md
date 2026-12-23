# Author a Fieldbook course

## Add a course

Plan the course with the [course agent brief](course-agent-brief.md#3-design-the-sequence). Use the planned reading order and preparation map to [implement the lesson sequence](#implement-the-lesson-sequence).

1. Create `src/courses/<id>/course.js`. Use the example below as a starting point.
2. Import the course in [src/courses.js](../src/courses.js) and add it to the `definitions` array. The catalog, sidebar, search, lesson layout, and progress tracking use that registration.
3. Open `#course/<id>` in Fieldbook and work through the checks below.

### Minimal example

Save this as `src/courses/wave-basics/course.js`.

```js
const sources = [{
  label: 'OpenStax, College Physics 2e, §16.2 Period and Frequency in Oscillations',
  url: 'https://openstax.org/books/college-physics-2e/pages/16-2-period-and-frequency-in-oscillations',
}];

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
              id: 'what-repeats',
              title: 'What repeats when a swing moves?',
              summary: 'Recognise one complete repeat in a familiar motion.',
              intro: true,
              minutes: 4,
              concepts: [
                {
                  title: 'Follow the motion back to the same point',
                  text: 'Watch a swing pass its lowest point. It passes that point again on the way back. One complete repeat ends when it passes the same point moving in the original direction.',
                },
              ],
              questions: [],
              sources,
            },
            {
              id: 'period',
              title: 'Period and frequency',
              summary: 'Describe a cycle by its duration or its rate.',
              prerequisites: ['what-repeats'],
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
              sources,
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
- A lesson stores explanations in `concepts` and revealable exercises in `questions`. Give each practice item one question with one independently revealable answer. Repeat the givens when splitting a scenario into several items, and keep intermediate calculation steps in the answer to the quantity they support. Use a blank line (`\n\n` in JavaScript) to separate paragraphs in a concept or answer. An optional `sources` array holds references as `{ label, url? }`.
- Keep the manifest importable by Node for catalog validation. Load JSX and Vite asset imports from lazy React components.
- [Radar](../src/courses/radar/course.js) shows how to keep larger curricula, glossary data, and visuals in separate files imported by the course manifest.

## Write equations and glossary entries

Lesson text supports KaTeX. In a JavaScript string, double each backslash. Inline math uses `\\( ... \\)` and display math uses `\\[ ... \\]`, as in the example. Write concept titles and summaries with the terms learners will search for.

The optional `glossary` lists aliases and definitions. The first alias titles the tooltip, and the remaining aliases let learners click other spellings or abbreviations in lesson text. Give each tooltip one or two sentences that define the term on its own. Place examples in the lessons where they apply.

Learners can select rendered math to open its term definitions. Define symbols beside the formula in prose and include units where applicable. Use the optional lesson-level `equationNotation` object to supply precise definitions for shorthand, subscripts, and symbols that the tooltip cannot resolve from lesson prose or glossary aliases. Keys use TeX or Unicode notation without math delimiters. For example, `equationNotation: { R: 'Slant range in metres.', '\\tau': 'Round-trip delay in seconds.' }`. Open each new formula's tooltip during author review and verify its terms in context.

For long-form lessons, set `markdown: true` on the lesson. Concept bodies and worked answers then support Markdown lists, tables, code fences, and dollar-delimited LaTeX. The optional `outcome` uses the same format. Keep titles, summaries, and question prompts in the regular Fieldbook text format so they work in headings, navigation, and search.

Courses that keep notation in a separate file can provide a manifest-level `equationNotation` object keyed by lesson ID, with the same symbol-to-definition object for each lesson.

## Add visuals and course sources

Follow the [visualisation design language](visualization-design-language.md) when adding or changing a figure, chart or lab. It covers visual choices, interaction, responsive layout and acceptance checks.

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

For paired views, put two `PlotStage` components in a `StagePair` inside `LabInstrument`. Derive both views and their readouts from the same model result. See the [shared component guide](visualization-design-language.md#implement-with-the-shared-components) for schematic, chart and playback options.

### Static illustrations

Set `Illustration: lazy(() => import('./Illustration.jsx'))` in the manifest. The component receives `{ lesson }` and applies to every lesson by default. Use `lesson.id` to select a diagram. Set `illustration: false` on a lesson to skip the static diagram and keep any lab in place. The shared [StaticFigure](../src/components/StaticFigure.jsx) accepts a `title`, `caption`, optional `viewBox`, and SVG children. The wrapper handles the figure layout and accessible caption.

Use [FigureKit](../src/components/lab/FigureKit.jsx) for arrows, dimensions and labels. Check the diagram at its actual size inside the lesson, including figures embedded in a concept. Set `fitPhone` on `StaticFigure` to use more of the available width on phones. Move long explanations into the caption if the labels crowd each other on a phone.

### Course sources

Use lesson references to credit specific claims and examples. For a course-wide bibliography or source inventory, set `Sources: lazy(() => import('./Sources.jsx'))` in the manifest. The shared [SourceDocuments](../src/components/SourceDocuments.jsx) accepts a `heading`, `description`, and `documents` array of `[title, markdown]` pairs. Set `richMarkdown` on the component to render dollar-delimited equations alongside Markdown. Import Markdown with Vite’s `?raw` suffix inside the sources component. The course sidebar links to `#course/<id>/sources` when the manifest supplies a sources component.

## Check the course

1. Open the landing page, select the course's domain and then the course, and confirm the order of groups, units, and lessons. Open a lesson directly using its hash.
2. Start the course and confirm it opens with the first orientation. Follow Next lesson from a unit introduction to practice, then open the practice lesson directly and check the recommended reading and refresher links.
3. Check a lesson at a narrow viewport. Exercise glossary triggers, equations, diagrams, labs, and practice answers where used.
4. Mark a lesson complete, reload, then open another course and confirm it has its own progress.
5. Run the build and tests in the [README](../README.md#develop-and-validate).

## Course overview and references

Add an `overview` object to each published course.

| Field | Shape |
| --- | --- |
| `discipline` | A key from [domain profiles](../src/catalog/domains.js). It places the course in that domain's page, sidebar, and landing filter. Courses without an overview appear under More courses. |
| `difficulty` | Entry difficulty. Use `Foundations` for entry-level study, `Applied` for engineering practice, or `Advanced` for specialist reasoning. State changes in depth in the preparation or curriculum. |
| `minutes` | Positive integer editorial estimate for typical study, including practice. Record the planning basis in the course plan. |
| `audience` | The intended learner and context |
| `objectives` | List of observable course outcomes |
| `prerequisites` | Optional list of `{ label, courseId?, lessonId?, note?, comingSoon? }`. Use the published course title with `courseId` to link to its overview, or include `lessonId` for a specific refresher. Use `note` to name the skills and when learners need them. Set `comingSoon: true` with no route for an unpublished prerequisite course. |

Domain pages and the course sidebar title link to `#course/<id>/overview`. The bare hash and existing lesson and source bookmarks still work. Reserve `overview`, `reference`, and `sources` for page routes. A course can name an existing `defaultLessonId` to preserve a published bare-hash destination when changing its curriculum sequence.

Start and resume links, curricula and prerequisite links are available regardless of completion status. Within each domain, registered courses follow [registry order](../src/courses.js). Add a proposed course to the [planned listings](../src/catalog/planned.js) with its roadmap ID and a status of Planned or In development. Remove that listing when registering the manifest with the same ID.

The reference page at `#course/<id>/reference` reuses the glossary and searches term names, aliases and definitions. Add `reference.sheet` and `reference.equations` as optional arrays of `{ title, text, lessonId? }`. Use standard Fieldbook text and KaTeX delimiters. Include units and conditions with each formula, and link to the lesson that explains it.

## Implement the lesson sequence

Use the [planned sequence](course-agent-brief.md#3-design-the-sequence) to order the manifest. Apply the [plain-English standard](course-expectations.md#plain-english-at-every-level) in the first draft, and use the [publication check](course-expectations.md#before-publication) when reviewing new or revised lessons. The [Sensors & Aerospace concept maps](sensors-aerospace-lesson-flow.md) show unit openings and additional bridges in published courses.

1. State entry skills in `overview.prerequisites`. Use `note` to say when a skill becomes useful and `lessonId` to link a specific refresher. Keep later or reciprocal material in lesson-level relevance or further-study links if a course overview link would create a cycle.
2. Start every unit with an explanation-only lesson. Use `intro: true`, `concepts`, a study time, and sources. Set `questions: []`. A static figure can help. Put worked examples, labs, applications, and scored checks in the lessons that use those ideas. Use the same structure for a bridge within a unit.
3. Add the introduction's ID to the first practice lesson's `prerequisites`. Add a bridge's ID to the later lesson that first uses its ideas. These IDs record the intended sequence, and learners can revisit earlier lessons through the course navigation. Use `relevance` for preparation notes, such as a refresher in another course, and `markdown: true` when including Markdown links. Direct lesson links remain available regardless of progress.
4. Keep the unit review after its lessons. Link assessment questions back to the lessons where the learner can revisit the relevant skills. Preserve published IDs when inserting a new reading into an existing course.

## Optional lesson sections

Use the fields that help the learner. Keep the existing `concepts`, `questions`, references and lab fields.

- Add `outcome`, `minutes`, `prerequisites` (earlier lesson IDs) and `relevance` where orientation requires them.
- Use `intuition` for the concrete problem that makes the concept worth learning.
- Set `figureAfter` to a concept title to place the lesson's registered figure immediately after that explanation. The `illustrations` anchor still hosts the lab if present.
- Set `conceptFigures` to `{ 'Concept title': 'figure-id' }` to place further drawings after other concepts. The course's `Illustration` receives the ID as `figure`. Use an array of IDs when one concept needs two drawings.
- Use a concept's `derivation` text for optional mathematical detail. Use a concept's `details` for optional implementation detail. Keep definitions, assumptions and the result in the main concept.
- Add `examples` as `{ title, text }` entries for worked examples before the lab. Keep the existing revealable practice field for exercises.
- For a worked comparison, add `context` for the shared setup and `comparison` as ordered `{ title, text }` passages. The passages sit together where space allows and stack in the same reading order on narrow screens. Use the example's `text` for the explanation after the comparison.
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
