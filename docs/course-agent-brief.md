# Fieldbook course agent brief

Give this document to an agent and replace the course area placeholder. The other inputs are optional.

## Input

| Field | Value | Default when blank |
| --- | --- | --- |
| Course area | `{{COURSE_AREA}}` | Required |
| Audience | `{{AUDIENCE}}` | STEM professionals, including software engineers studying an unfamiliar discipline. Start from the stated prerequisites and progress to engineering practice. |
| Scope and emphasis | `{{SCOPE}}` | The core body of knowledge that two or more standard introductory textbooks or university syllabi share, followed by the area's main real-world applications |
| Provided sources | `{{SOURCES}}` | None. Research public authoritative sources. |
| Exclusions | `{{EXCLUSIONS}}` | Topics whose detail would give meaningful uplift toward harm. List them by title only. |
| Course ID | `{{COURSE_ID}}` | A short kebab-case slug of the area, such as `ocean-tides` |
| Review checkpoint | `{{CHECKPOINT}}` | `no`. Run every step to the end. With `yes`, stop after step 3 and present the course plan. |

Use SI units and international English. Record every default you apply in the course plan, so a reviewer can see what was assumed.

## Provider roles and handoff

Use this workflow for authorised course development. [Future backlog entries](course-roadmap.md#future-technical-course-backlog) reserve IDs and outline scope while awaiting authorization.

| Provider | Responsibilities |
| --- | --- |
| Codex | Lead orchestration, repository integration, and final validation. Share implementation with Claude. |
| Gemini | Lead UI/UX, visual direction, technical illustrations, and interactive lab design. Contribute to research. |
| Claude | Lead software and curriculum architecture and instructional design. Contribute to implementation, research, and independent review. |

Assign UI design to Gemini, then Claude, then Codex as availability requires. Assign curriculum architecture to Claude, then Gemini, then Codex. Use Gemini or Claude for research when available. Codex is the fallback for every responsibility. Continue with the available provider when access or usage limits interrupt a workstream. Keep review independent of authorship by using a separate reviewer or session.

Use the [visualisation design language](visualization-design-language.md) for new and revised visuals, including work on existing lessons. Keep visual decisions, illustration and lab specifications, and open design questions in the course plan or a linked repository artifact. When ownership changes, pass that artifact and the current work to the incoming provider so they can continue from the established design.

## Your task

You are building a new Fieldbook course for the course area above. Fieldbook is an app of illustrated courses. Each course is a sequence of groups, each group holds units, and each unit holds lessons. Use a flexible instructional sequence. Orient the learner, introduce an understandable problem, build intuition and concepts, work a concrete example, explore a model when useful, and connect the lesson to engineering decisions. Give the learner independent practice and takeaways where they serve a learning goal. Radar supplies examples of depth, diagrams and worked answers. Consult the current shared authoring standard for the optional lesson sections.

With repository access, you design, research, author, register, test, and verify the course in the app. Without repository access, complete steps 1–6 and deliver the course files ready to drop in, then list the steps you could not run.

## Where things live

- `AGENTS.md` holds the project rules. Published course and lesson IDs are permanent because bookmarks and saved progress use them.
- `docs/authoring.md` is the technical authoring reference. It defines the course module shape, lesson fields, glossary format, equation syntax, static figures, labs, sources views, and registration. Consult it for every code question. This brief covers content, process, and quality.
- `src/courses/radar/` is the exemplar. Its `course.js` default export shows the full module. `content/` holds lessons and the glossary, and `labs/` holds the labs.
- `src/courses.js` registers courses. A new course adds one import and one entry in the `definitions` array.
- `src/components/StaticFigure.jsx`, `src/components/SourceDocuments.jsx`, and `src/components/lab/PlotKit.jsx` are the shared building blocks for figures, source lists, and lab plots and controls.
- [Development guide](development.md) maps app modules and records code, documentation and test conventions. [README](../README.md#develop-and-validate) lists the commands.

Work in an isolated worktree. Own `src/courses/<course-id>/`, course-specific tests, and `docs/<course-id>-course-plan.md`. The integration lead owns the registry, shared components and [roadmap](course-roadmap.md). Report shared component gaps and provide a scoped patch or reproduction for the lead.

## Steps

Work through the steps in order. Each step ends on its **Done when** criterion. Meet it before moving on.

### 1. Calibrate on Radar

Read `AGENTS.md`, `docs/authoring.md`, and `src/courses/radar/course.js`. Then read these Radar lessons closely, because they set the depth targets in the rubric.

- Read the [Sensors & Aerospace lesson concept maps](sensors-aerospace-lesson-flow.md) for the sequence standard. Compare the separate orientation, maths bridges and practice in Digital Signal Processing with a field such as Robotics. The [Batch 9 maps](batch-09/lesson-flow.md) show how the same sequence applies to other domains.
- `what-is-radar` and `how-an-echo-measures-distance` show entry-level depth. They use everyday analogies, one equation with every symbol named, and short practice with numbers.
- `pulse-echo` and `iq-phasors-spectra` show engineering depth. They have three or four dense concepts, explicit formulas, worked numeric answers with units and stated assumptions, and a question that corrects a common misconception.
- Pick one Radar lab and its lesson's `labPrompt`. See how the prompt gives a concrete action and tells the learner what to observe.
- Open `src/courses/radar/content/glossary.js` and the Radar `Sources` view.

**Done when** you can state, for each of the four lessons above, how many concepts and questions it has, which terms it defines at first use, and what its lab prompt asks the learner to do.

### 2. Research sources and map coverage

Gather sources in this order of trust.

1. Provided sources from the Input table
2. Standards bodies, government science agencies, and professional societies
3. Established textbooks and university course materials
4. Peer-reviewed reviews and reputable reference works

Build the **coverage map** from the tables of contents of at least two independent reference syllabi or textbooks. Each row names a topic and its destination, which is a planned lesson ID, `excluded` with the reason, or `deferred` with the reason. Deferred topics become a list of future candidates, as in Radar's `docs/curriculum-crosscheck.md`. Excluded topics appear by title only, as in Radar's `docs/source-audit.md` §6.2.

Verify every number, constant, and named result you plan to teach against a source on the list. Write all lesson text in your own words, and keep any quotation short and attributed.

While mapping coverage, record what the intended audience can already do on entry and what they will need at later stages. Name concrete skills, such as reading a graph, multiplying a matrix by a vector, or tracing an HTTP request. For each later skill, identify its first use and whether the course will teach it, refresh it in a short reading, or link to a specific published lesson. Check the roadmap and existing course content before assigning a refresher.

**Done when** every topic in the reference tables of contents has a destination, every source in the plan has a full citation and an `https://` URL where one exists, and later preparation is mapped to its first use and a teaching or refresher destination.

### 3. Design the sequence

Work **prerequisite-first**. For each planned lesson, list the ideas and terms it relies on. Each one must be taught in an earlier lesson or in the same lesson before its first use. The first lesson assumes only the audience's background.

Apply the [plain-English standard](course-expectations.md#plain-english-at-every-level) in the outline. Name the concrete problem each lesson opens with and mark where new terms will be defined.

Map the reading order from foundations through applied work to advanced decisions, using group names appropriate to the subject.

- Open every unit with a short, explanation-only reading. Start with a concrete problem, name the new ideas in everyday language, and show how they lead to the unit's practice.
- Add a separate bridge where a new mathematical, programming, or domain concept would otherwise arrive with the first demanding calculation or implementation. Introduce the idea before the learner has to apply it.
- Follow the reading with technical lessons that build from intuition and definitions to a worked example, a figure or lab where useful, and independent practice. Close the unit with a cumulative review and show how the course builds toward its capstone.
- Give each lesson one clear outcome. Estimate study time according to its depth and activities. A short reading can be briefer than a lesson with worked examples or a lab.

Let the subject set the size. Count the distinct prerequisite chains and the applications worth teaching, then size the course to cover them. For calibration, Radar is a full engineering discipline drawn from two coursebooks and a reference website, and it spans the published Foundations, Advanced Techniques and Applications sequence. A narrow practical topic may fill two groups with a handful of units. Plan illustrations at this stage too. Give each lesson a static figure, a lab, both, or neither, using the guidance in the rubric. Several lessons can share one lab through different lab options.

Write the course plan to `docs/<course-id>-course-plan.md` using the template below.

**Done when** every unit in the plan opens with an explanation-only reading, each bridge and refresher comes before first use, and the first practice lesson names its introduction as preparation. Check that lesson prerequisites point only backward, any proposed course overview links avoid cycles, every coverage-map lesson ID appears in the outline, and every planned lab serves at least one lesson. With `Review checkpoint` set to `yes`, stop here and present the plan.

### 4. Author the lessons

Write each first draft in plain English, in the planned order, using the [manifest lesson sequence](authoring.md#implement-the-lesson-sequence). Put the agreed entry skills in the overview and the later preparation where learners first need it. Add glossary entries as you define new terms. Give direct arrivals a brief reminder or a lesson link where needed.

**Done when** every lesson in the outline exists in course order, every introduction and bridge is implemented, the first practice lesson in each unit links back to its introduction, and every lesson passes the applicable rubric items.

### 5. Build illustrations and labs

Follow the [visualisation design language](visualization-design-language.md) and [authoring guide](authoring.md#add-visuals-and-course-sources). Start from the question the learner should answer. Sketch the default view and the change that reveals the relationship. For a revision, try the published lesson’s prompt first. Use shared components and theme tokens. Put each lab’s model in a pure JavaScript module beside the lab so Node tests can check its numbers.

**Done when** every planned figure and lab renders, every lab states its assumptions and limits, and Node tests check the main model behavior and relevant limiting cases.

### 6. Register the course

Export the course module from `src/courses/<course-id>/course.js` as `docs/authoring.md` describes. The integration lead adds its import and `definitions` entry in `src/courses.js`. Give the course a short noun title and a one-sentence summary in the style of Radar's ("Learn how radar works, from the first echo through signal processing and real-world applications.").

**Done when** `node -e "import('./src/courses/<course-id>/course.js').then(m => console.log(m.default.id))"` prints the course ID, and the course appears in the `courses` export of `src/courses.js`.

### 7. Test

Run `npm test`, `npm run build`, and `npm run test:browser`. Make sure the shared course-data tests cover your course. Add focused course tests where the shared checks leave a coverage gap.

- For courses with a defined syllabus or source inventory, verify the mapping from topics to lessons. Radar tests this for its numbered coursebook sections.
- Verify that every unit opens with an introduction and that the implemented order and prerequisite links match the outline. Use the shared catalog tests and add focused checks where needed. [Sensors & Aerospace sequence tests](../test/sensors-aerospace-flow.test.js) · [Batch 9 integration tests](../test/batch-9-integration.test.js)
- Lab model tests with known values and limiting cases
- Add a targeted Playwright check for course-specific interactions the shared browser suite does not cover.

**Done when** all three commands pass with your course registered, and each failure you met along the way was fixed at its cause.

### 8. Verify in the app

Run the app and inspect it at 320 px and at desktop width, in light and dark themes. Visit the first lesson, the last lesson, and every lesson with a lab. For each unit, follow its introduction into practice and open the first practice lesson directly to check that the preparation link is useful.

**Done when** every item under "App checks" in the rubric holds on each page you visited.

### 9. Report

Reply with the course ID and title, the group, unit, and lesson counts, the files you added or changed, the path to the course plan, the defaults you applied, the excluded and deferred topics, the test command results, and any fact you could not verify against a source.

**Done when** the report is sent. Commit or push only when your instructions ask for it.

## Course plan template

Copy this into `docs/<course-id>-course-plan.md` and fill every section.

```markdown
# <Course title> course plan

## Audience and scope
Who the course is for, the concrete skills expected on entry, the depth it reaches, and each Input default applied.

## Preparation by stage
| Skill or concept | First lesson that uses it | Earlier lesson, introductory bridge, or linked refresher |
| --- | --- | --- |
| <what the learner should be able to do> | <lesson ID> | <how and where the learner prepares> |

## Sources
One entry per source with a full citation, URL, access date, and the topics it supports.

## Coverage map
| Topic | Reference | Destination |
| --- | --- | --- |
| <topic> | <source, section> | <lesson-id>, or excluded or deferred with the reason |

## Outline
For each group, give its title and one-line description. For each unit, list lessons in reading order, starting with its introduction and ending with the topic of its cumulative assessment.
For each lesson, give its ID, title, opening problem, concepts in teaching order, first-use terms, prerequisites, and planned figure or lab. Mark explanation-only introductions and bridges. Name the introduction in the first practice lesson's prerequisites.

## Labs
For each lab, give its title, the relationship it shows, its controls, the lessons that use it, and its model assumptions and limits. Record the default, one revealing change, the expected result and how the views fit on a phone.

## Future candidates
Deferred topics with reasons.

## Excluded topics
Titles only, with reasons.
```

## Lesson template

Choose the parts that serve the learning outcome. `docs/authoring.md` gives the field names and syntax.

- **ID.** Kebab-case, unique within the course, and permanent once published.
- **Title.** A plain phrase or question a newcomer can read, such as "How an echo measures distance".
- **Summary.** One or two sentences naming what the learner will be able to do or explain.
- **Orientation and intuition.** State useful prerequisites, study time and relevance. Begin with a concrete scenario that gives the learner a reason to use the concept.
- **Concepts.** Put explanations, equations and useful figures beside the idea they support. Give advanced derivations their own disclosure when the learner can apply the result independently.
- **Illustrations.** A static figure, a lab, both, or neither. A lab comes with a prompt that gives a concrete action and names what to observe.
- **Application and practice.** Work through an example, then give revealable exercises and optional scored knowledge checks. Explain limitations and common mistakes.
- **Takeaways.** Capture useful review cues, equations and related learning when appropriate.
- **Sources.** One or more precise references that support the lesson's facts.

## Editorial rubric

Apply every item to every lesson it touches.

### Teaching sequence

- Apply the [plain-English publication check](course-expectations.md#before-publication) to every lesson in scope and record the coverage with the review findings.
- Each lesson uses only ideas taught earlier or within itself. A reader who follows the course in order meets no undefined idea.
- Concepts move from the concrete case to the general rule. An everyday example or a small worked number comes before abstraction.
- Each unit introduces its problem and vocabulary in plain language before practice. Check readiness at each jump in depth and follow the unit through its cumulative assessment.

### Terms and glossary

- Define each new term in the sentence where it first appears, in plain words.
- Add a glossary entry for every term that recurs or that a reader opening lessons out of order may need. Check that [each tooltip defines the term on its own](authoring.md#write-equations-and-glossary-entries).
- Choose glossary aliases with care. Every alias is highlighted wherever it appears in the course, so an alias that is also an everyday word will mark ordinary sentences.
- Spell out each abbreviation at first use in every lesson.

### Equations

- Introduce an equation after the idea it expresses, so the formula confirms what the prose already said.
- Name every symbol in the sentence that follows the equation, with its unit. Verify that the formula tooltip defines the same terms and supply lesson notation entries where needed.
- Use one symbol per quantity across the whole course, and keep a symbol list in the course plan.
- Show numeric substitutions with units, and round results to a sensible number of significant figures.

### Depth

- Match each lesson to the Radar lessons from step 1. Entry lessons match `what-is-radar`. Engineering lessons match `pulse-echo`.
- Name the conditions under which a rule holds, such as "in free space" or "for a monostatic radar".
- Where learners commonly confuse two ideas, give each its own sentence and an example, the way `pulse-echo` treats bin spacing and accuracy.

### Illustrations and labs

- Add a static figure when seeing a structure, a geometry, or a sequence helps the reader understand the idea.
- Add a lab when changing a parameter reveals a relationship the concepts state, such as a trade-off, a threshold, or a scaling law.
- Leave out illustrations for ideas that are purely definitional.
- Every lab shows its model assumptions and its limits in the lab itself, and the lesson text mentions any limit that changes how a learner should read the result.
- Lab defaults show a typical case. The prompt walks the learner from the default to one informative contrast.
- Labs reset cleanly, work by keyboard, label every control with its unit, and stay legible at 320 px.

### Practice

- Questions apply the lesson to a concrete scenario with real-world numbers. Mix calculation, interpretation, and misconception questions. Ask for one answer per item, with as many items as the lesson needs to cover its concepts.
- Worked answers show each step with units, state the assumptions used, and finish with the result in a sentence.
- Each answer can be checked from the lesson's concepts and sources alone.

### Sources and provenance

- Compare simplified explanations and examples with the cited sources. Check that the lesson preserves the assumptions and limits a learner needs to apply the idea correctly.
- Every lesson lists the sources that support its facts. Cite precisely, giving the document, section, and pages for books and the page title and `https://` URL for websites.
- Course-level sources appear in the course's `Sources` view, built with `SourceDocuments`.
- The course plan records each source's access date and the topics it supports.
- Reconcile transferred skills and concepts against the roadmap's prerequisite contracts. Link an earlier course for a full treatment and provide the refresher needed for a standalone lesson.

### Assessment and review

- Each scored item assesses an explicit skill. The correct choice and explanations can be checked from the taught material. Use plausible distractors that reveal predictable mistakes.
- Keep choices similar in structure and length. Read the question with each answer to check that grammar and wording do not reveal the key.
- A cumulative unit assessment connects lessons. A capstone asks the learner for reproducible evidence and includes criteria they can use to review their work.
- Have an author-independent reviewer recalculate equations and examples, check figure labels and assumptions, and compare lab outputs with analytical or limiting cases. Have an instructional reviewer check sequencing, workload and assessment alignment.
- Record the model or reviewer, date, reviewed scope, findings, and their disposition. Record AI review and human subject-matter expert approval separately.


### Visual system

- Use shared components and theme tokens for every figure, lab, and source list.
- Apply the [visual review checklist](visualization-design-language.md#review-the-actual-lesson) to new and revised visuals. Preserve established colour roles within a course. In Radar, the accent marks the outgoing signal and the secondary colour marks the return.

### App checks

- The course appears in the catalog with its title, summary, and a progress bar starting at zero.
- Course search finds lessons by title and concept text.
- The overview offers audience, outcomes, preparation, curriculum, study time and progress. The lesson renders the optional sections in instructional order. Figures can sit beside the relevant concepts.
- Glossary terms open definitions by click and by keyboard, and close with Escape.
- Equations render as typeset math with no raw delimiters visible.
- Labs and figures read clearly in both themes.
- Worked answers reveal and hide. Scored feedback explains the reasoning, survives reload as a latest result, and leaves manual lesson completion independent.
- Marking a lesson complete survives a reload, and Next lesson follows the outline order.
- If the course supplies a Sources view, it opens at `#course/<course-id>/sources`.
- No page scrolls horizontally at 320 px.

## Granularity example

This example shows the target granularity for an entry-level unit in an illustrative course area, ocean tides. The worked numbers and reference links illustrate the expected level of detail.

**Unit** "What moves the water", in the Foundations group

1. `what-is-a-tide` "What is a tide?" needs only the audience's background.
2. `why-there-are-two-tides-a-day` "Why there are two tides a day" relies on gravity weakening with distance, taught in lesson 1.
3. `spring-and-neap-tides` "Spring and neap tides" relies on the two tidal bulges from lesson 2 and on the Moon's phases, taught at its start.

**Lesson 2 in full**

*Summary.* Use a simplified model to explain why many coasts experience two high tides as Earth turns relative to the Moon.

*Concept 1, "A stretch across Earth".* Gravity weakens with distance. The Moon pulls hardest on the ocean facing it, less on Earth's centre, and least on the ocean on the far side. In a frame moving with Earth, the oceans on the near and far sides accelerate away from the centre relative to it. This difference in gravitational acceleration is the **tidal effect**. In the simplified model it produces a bulge on each side.

*Concept 2, "How strong the stretch is".* The stretch depends on how quickly the Moon's pull changes across Earth.

$$
a_t \approx \frac{2GMr}{d^3}
$$

Here $a_t$ is the tidal acceleration at the surface in metres per second squared, $G$ is the gravitational constant in cubic metres per kilogram per second squared, $M$ is the Moon's mass in kilograms, $r$ is Earth's radius in metres, and $d$ is the Earth–Moon distance in metres. At twice the distance, the Moon would produce one-eighth the acceleration.

*Concept 3, "Two bulges, two high tides".* A **lunar day** is the time between successive passes of the Moon over the same local meridian. In this model, a coastline passes through both bulges during a lunar day. The Moon moves along its orbit as Earth turns, so the cycle takes about 24 hours 50 minutes and high tides arrive about 12 hours 25 minutes apart. A coast that sees this pattern has a **semidiurnal tide**.

*Illustrations.* A static figure shows Earth, the Moon, and the two bulges along the line between them. A lab with a "Moon distance" slider redraws the bulges and reports the tidal acceleration. Its model note says it treats Earth as fully covered by a frictionless ocean that responds instantly. Real coasts reshape the timing and height of the tides. *Lab prompt.* Set Moon distance to 384,000 km, then to 768,000 km. Compare the reported tidal acceleration.

*Practice question 1.* The Sun is about 27 million times as massive as the Moon and about 390 times as far away. Which raises the larger tidal stretch on Earth?

*Worked answer.* The tidal stretch scales as $M/d^3$. The ratio of the Sun's stretch to the Moon's is $2.7 \times 10^7 / 390^3 \approx 2.7 \times 10^7 / 5.9 \times 10^7 \approx 0.46$. The Moon produces about twice the tidal acceleration of the Sun. The acceleration falls with the cube of distance.

*Practice question 2.* A harbour has a high tide at 06:00. When should the next high tide arrive?

*Worked answer.* High tides on a semidiurnal coast arrive about 12 hours 25 minutes apart, so the next one comes at about 18:25. Local coastline shape can shift this, so a tide table for the harbour gives the precise time.

*Sources.* NOAA National Ocean Service, Tides and Water Levels tutorial. [What Causes Tides?](https://oceanservice.noaa.gov/education/tutorial_tides/tides02_cause.html) and [Frequency of Tides](https://oceanservice.noaa.gov/education/tutorial_tides/tides05_lunarday.html)
