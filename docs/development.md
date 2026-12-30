# Developing Fieldbook

Use this guide to find the owner of a change and check the interface it crosses. The [README](../README.md#develop-and-validate) owns setup and validation commands. The [authoring guide](authoring.md) owns the course data contract.

## Find the code

| Change | Start here |
| --- | --- |
| Register a course or link a prerequisite | [Course registry](../src/courses.js) |
| Validate a manifest, index a curriculum or change what lessons can be searched by | [Manifest indexing](../src/catalog/manifest.js) |
| Resolve a hash route, group courses into domains or migrate lesson completion | [Catalog interface](../src/catalog.js) and [domain profiles](../src/catalog/domains.js) |
| Interpret browser-stored scores or choose a resume lesson | [Learning records](../src/learning.js) and the call sites in [App](../src/app/App.jsx) |
| Change account progress, portable import or offline synchronization | [Client stores](../src/learning-store/) and [learning routes](../server/routes/learning.ts) |
| Change course requests or lesson reports | [Feedback launcher and form](../src/platform/FeedbackLauncher.jsx), [App API](../server/app.ts) and [GitHub publishing](../server/services/feedback.ts) |
| Change authentication, role checks or deployment runtime | [App API](../server/app.ts), [identity](../server/auth/) and [deployment runbook](platform-deployment.md) |
| Change learning paths, saved paths, curation or recommendations | [Path API](../server/routes/paths.ts), [shared learning logic](../shared/learning/) and [platform UI](../src/platform/) |
| Change the site palette, typography, or shared controls | [Theme tokens](../src/styles/theme.css) and [shared controls](../src/styles/controls.css) |
| Change the header shared by the landing page and workspace | [Site header](../src/app/SiteHeader.jsx) and [header styles](../src/styles/header.css) |
| Change the public landing page | [Landing sections](../src/app/landing/), [landing styles](../src/styles/landing.css) and the [design spec](landing-page-spec.md) |
| Change domain pages, course overview, sidebars, lesson layout or assessment flow | [App views](../src/app/) and [browse styles](../src/styles/browse.css) |
| Change prose, glossary tooltips, Markdown or equations | [Shared lesson rendering](../src/components/lesson/) |
| Change plots, lab controls, figure captions or source document presentation | [Visualisation design language](visualization-design-language.md), [shared components](../src/components/) and [theme styles](../src/styles/) |
| Change a course's explanation, figures, questions or model | Start at its `src/courses/<course-id>/course.js` and follow the manifest imports. The [roadmap](course-roadmap.md) links to plans and reviews. |

## Style ownership

The landing page, learning workspace and account screens share Field Paper and Blueprint Dark. Edit site-wide colors, type, radii and the drafting grid in `src/styles/theme.css`. Use the semantic role that matches the interface, such as `--surface` for a card, `--accent` for its primary action or `--chart-warning` for a plotted threshold. Keep chart colors compatible with renderers that read these tokens as hex values.

Edit shared buttons in `src/styles/controls.css`. Use `.button`, `.button-primary` and `.button-large` for the available emphasis and size. Keep page layouts, figure geometry and specialized chart treatments in the stylesheet owned by the feature or course.

## Keep course changes local

Start each new course with a Node-importable `course.js` manifest. Use `content/` when lesson prose, assessments or reference data need their own files. Use `labs/` for interactive modules and their pure calculations. Keep course-wide media entry points beside the manifest and load them lazily. A small course can start with fewer files. Follow the local layout of an existing course when editing it.

Register each course once. Keep cross-course links with the registry so course manifests can be indexed on their own. When courses are developed concurrently, each worktree owns one course, its plan and its focused tests. The integration branch owns the registry, shared presentation and integrated browser checks.

Treat the curriculum as ordered Course → Group → Unit → Lesson data. Preserve published IDs, existing hash destinations and storage keys. A data change that affects persisted attempts needs an assessment revision or an explicit migration. Record what happens to existing browser data and verify it through the catalog or learner flow.

The [published IDs fixture](../test/fixtures/published-catalog-ids.json) records the baseline protected by the compatibility test. Add newly published IDs to it when preparing a release. Keep existing entries unless an explicit compatibility migration replaces them.

## Coding and documentation standards

- Use ES modules and explicit relative imports. Keep JSX and CSS out of the Node-importable portion of a manifest. Share behavior through the existing lesson, figure, lab and navigation modules.
- Name model inputs for the quantities they represent. Document units, valid ranges, fixed assumptions and the meaning of a limiting case near the calculation. Keep the calculation independent of React and render its results from lab state.
- Keep content strings readable and use the [authoring formats](authoring.md#write-equations-and-glossary-entries) for Markdown and math. Maintain one curriculum plan per course with coverage, precise references, and technical and instructional review records. Update the roadmap when a course changes stage.
- Use shared theme tokens and native keyboard controls. Give figures captions and provide labels or shapes for distinctions learners need to read in both themes.
- Exercise the interface that learners or authors use. Use [Node tests](../test/) for catalog behavior, numeric benchmarks and edge cases. Use [browser tests](../browser/) for routes, responsive layout, score or completion persistence, and controls. New course tests should verify the manifest, actual model outputs and the published learner flow.
- When moving files, update imports, lazy asset paths, test fixtures and documentation links together. Validate the production build as well as the dev browser. Node tests alone do not compile lazy JSX.

## Write browser tests that stay reliable

Lesson drawings load separately and can arrive in any order. These habits prevented failures that looked random.

- Find a drawing or its enlarge button by its title. `.first()` can point to a different one a moment later.
- Wait for the drawings a lesson registers before measuring labels or page width.
- After closing an enlarged drawing, wait for the expanded view to disappear before checking focus or pressing another key.
- After opening a lesson by its address, let the page move focus to the heading before using the keyboard elsewhere.
- Use the shared [label check](../browser/fixtures/label-problems.js) for text and the [axis check](../browser/fixtures/outside-axes.js) for marks outside a plot.
- Set `FIELDBOOK_BROWSER_PORT` to a free port when another checkout is running tests. Add `--workers=1` to limit the load on your machine.

Look for the cause before calling a failure random. One test that failed now and then had found a real fault in `usePlayback`, where a late animation frame stopped playback short of the end.

## Completion checks

For every change, review the full integrated diff against its target branch. Finish these checks before requesting review or handing off the change.

### Maintainability review

- **Ownership and structure.** Trace each new or changed entry point to its owning module. Put course content and models in the owning course, reuse existing shared interfaces, and check import direction and lazy loading. Keep test fixtures and debug routes outside the production build.
- **Naming and code quality.** Check that files, folders, symbols, and tests describe their purpose in the project's vocabulary. Follow the control flow and data shapes for duplicated rules, hidden coupling, unhandled errors, and unnecessary abstractions. For labs, check that units, assumptions, and limiting results match the learner's instructions.
- **Documentation and compatibility.** Follow new and changed links and verify changed commands. Update the owning guide or runbook with any new interface, configuration, or operational behavior. For courses, check the roadmap and plan against the registered curriculum, sources, assessments, and review status. Verify any affected published routes, IDs, and learning records with existing data.

### Desktop and mobile acceptance

- Verify each affected user-facing acceptance criterion through the normal learner or author flow on desktop and mobile. Include flows affected indirectly through shared components, data, or APIs. Reuse or extend [Playwright tests](../browser/) where they can assert the expected outcome on both.
- On desktop, use a representative desktop viewport and exercise pointer and keyboard operation where they apply. On mobile, check a representative phone viewport and the narrow 320 px layout. Use touch emulation or a device for gestures and touch controls.
- Record the browser, viewport or device, input method when relevant, criteria exercised, and results separately under **Desktop acceptance** and **Mobile acceptance**. If a change affects neither UI surface, explain why in both sections and report the checks at the affected interface.

### Adversarial UI testing

- After the acceptance checks, try realistic edge data in the same flows, such as unbroken or multilingual text, missing optional fields, empty and large collections, and boundary values. Reuse the [browser fixtures](../browser/fixtures/) for synthetic course data.
- Exercise affected screens at 320 px and desktop widths in both themes, with enlarged text, keyboard input, and touch where applicable. Check for overflow, unreachable controls, lost focus or progress, invalid readouts, and uncaught errors. For asynchronous flows, interrupt or fail requests and verify recovery.
- For changes with no affected UI flow, state why and exercise the closest affected interface under invalid input or failure. For example, verify rejection paths in a new CI check.
- Fix regressions introduced by the change and add coverage for failures that the existing suite would miss. Record pre-existing failures separately with a reproduction from the target branch.

Run the applicable [validation commands](../README.md#develop-and-validate). Record what was checked or improved under **Maintainability review** and the flows, browsers, edge cases, outcomes, and remaining findings under **Adversarial UI testing** in the PR. Link detailed review notes when the evidence lives elsewhere. The required CI check verifies that all four review sections contain evidence. Reviewers verify its substance before merging.

For architecture decisions with lasting compatibility implications, see [docs/adr/](adr/). For the distinction between completion, assessment and readiness, see the [project glossary](../GLOSSARY.md).
