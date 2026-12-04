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

For each course or batch, review the full diff against the target branch after integrating the content.

- Walk from the registry through each manifest, lesson module, illustration and lab. Check file ownership, naming, imports, lazy media and model assumptions against the conventions above. Reuse shared components where they fit the teaching interaction.
- Check that the README and roadmap help authors and learners find the courses, and that each plan matches its manifest, source coverage, assessments and review record.
- Check published routes, lesson IDs and learning records for compatibility. Run the README validation commands and exercise the new course routes, figures and lab controls at narrow and desktop widths in light and dark themes.
- Resolve findings that affect the current change. Record validation results and any remaining maintainability work in the pull request.

For architecture decisions with lasting compatibility implications, see [docs/adr/](adr/). For the distinction between completion, assessment and readiness, see the [project glossary](../GLOSSARY.md).
