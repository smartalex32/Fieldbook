# Developing Fieldbook

Use this guide to find the owner of a change and check the interface it crosses. The [README](../README.md#develop-and-validate) owns setup and validation commands. The [authoring guide](authoring.md) owns the course data contract.

## Find the code

| Change | Start here |
| --- | --- |
| Register a course or link a prerequisite | [Course registry](../src/courses.js) |
| Validate a manifest, index a curriculum or change what lessons can be searched by | [Manifest indexing](../src/catalog/manifest.js) |
| Resolve a hash route, group courses into domains or migrate lesson completion | [Catalog interface](../src/catalog.js) |
| Interpret browser-stored scores or choose a resume lesson | [Learning records](../src/learning.js) and the call sites in [App](../src/app/App.jsx) |
| Change account progress, portable import or offline synchronization | [Client stores](../src/learning-store/) and [learning routes](../server/routes/learning.ts) |
| Change course requests or lesson reports | [Feedback form](../src/platform/FeedbackButton.jsx), [App API](../server/app.ts) and [GitHub publishing](../server/services/feedback.ts) |
| Change authentication, role checks or deployment runtime | [App API](../server/app.ts), [identity](../server/auth/) and [deployment runbook](platform-deployment.md) |
| Change learning paths, saved paths, curation or recommendations | [Path API](../server/routes/paths.ts), [shared learning logic](../shared/learning/) and [platform UI](../src/platform/) |
| Change the landing page, domain pages, course overview, sidebars, lesson layout or assessment flow | [App views](../src/app/) and [browse styles](../src/styles/browse.css) |
| Change prose, glossary tooltips, Markdown or equations | [Shared lesson rendering](../src/components/lesson/) |
| Change plots, lab controls, figure captions or source document presentation | [Shared components](../src/components/) and [theme styles](../src/styles/) |
| Change a course's explanation, figures, questions or model | Start at its `src/courses/<course-id>/course.js` and follow the manifest imports. The [roadmap](course-roadmap.md) links to plans and reviews. |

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

## Review course additions before opening a pull request

Before opening a pull request for an addition, review the full integrated diff against the target branch. Apply the checks below to the surfaces the change affects.

- **Readability and code quality.** Follow the normal entry point through the change. Check that names, control flow, data shapes, and tests make the behavior easy to trace. Look for duplicated rules, hidden coupling, unhandled errors, and unnecessary abstractions. For labs, check units, assumptions, and boundary results against the model and the learner's instructions.
- **File and folder structure.** Check ownership, import direction, and lazy loading. Keep course-only content and models in the owning course. Reuse shared components and move behavior into a shared module when it has a common contract. Keep fixtures, debug routes, and temporary assets out of the production build.
- **Documentation.** Follow new or changed links. Check that setup and validation commands work and that the README, roadmap, and course plan match the registered curriculum, source coverage, assessments, review status, and known limitations. Check published routes, IDs, and learning records for compatibility.
- **Adversarial UI testing.** Use realistic edge inputs at the same boundary as ordinary data. Try long and unbroken text, multilingual content, missing optional fields, empty and single-item states, large collections, and boundary values where applicable. Run the changed flows at 320 px and desktop widths in both themes, with enlarged text, keyboard input, and touch where relevant. For async UI, interrupt or fail a request and check what stays usable and how the user recovers. Look for page overflow, clipped or unreachable controls, lost focus or progress, invalid readouts, and uncaught errors. Use the [browser fixtures](../browser/fixtures/) for synthetic course data.
- **PR evidence.** Run the applicable commands in the README against the integrated change. Record the browsers, fixtures, reproduction steps, outcomes, and any remaining findings in the PR or its linked review record. Address issues introduced by the change and identify any failures reproduced on the baseline. Keep a regression check for a corrected failure when the existing suite would miss it.

For architecture decisions with lasting compatibility implications, see [docs/adr/](adr/). For the distinction between completion, assessment and readiness, see the [project glossary](../GLOSSARY.md).
