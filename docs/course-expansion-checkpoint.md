# Fieldbook expansion checkpoints

[Phase 1 issue](https://github.com/smartalex32/Fieldbook/issues/1) · [Course roadmap](course-roadmap.md) · [Navigation and records decision](adr/0001-course-navigation-and-learning-records.md)

## Repository audit

- Baseline commit `51fdc88` has four registered manifests. Their 178 published lessons include Radar (84), AI/ML (30), Security+ (31) and Containerization (33).
- `src/catalog.js` indexes the curriculum, search text and completion IDs. Bare course routes open the first lesson. Radar also has unqualified lesson, source and lab aliases.
- `src/app/Lesson.jsx` shares the concept, illustration, lab and worked-answer renderer. It uses sticky section navigation and lazy media. Figures currently follow all concepts.
- Catalog and sidebar expose completion counts. Browser storage scopes counts by course. Security+ has its own timed and untimed practice exam with per-domain scoring and objective links.
- The existing courses already carry source inventories or coverage maps. Radar's introductory progression can stay in place. AI/ML starts with vectors and probability before problem framing. Containerization already follows the same application through several operational contexts.
- Baseline Node suite passed 45 tests and the production build passed. Vite reported a large entry chunk and two lucide-react directive warnings.

## Priorities

1. Define the additive manifest and stable routes, assessment IDs and browser record semantics.
2. Build catalog organization, overview and reference views, resume behavior and role-based recommendations.
3. Extend the shared renderer with optional orientation, intuition, in-context figures, examples, application notes, knowledge checks, takeaways and disclosure. Keep existing navigation and lab anchors.
4. Add selective instructional upgrades to the published courses, cumulative assessments and capstones, and Security+ readiness evidence.
5. Update authoring guidance and the editorial rubric. Run unit, production and browser checks, including narrow and desktop layouts in both themes.
6. Record independent instructional and technical findings and resolve material issues before opening worktrees for the five authorized courses.

## Checkpoint evidence

| Area | Required evidence | Status |
| --- | --- | --- |
| Compatibility | Published routes, legacy browser records, lesson IDs, labs, source links and Security+ exam still work | Pass |
| Shared learning features | Courses use common overview, references, assessments and navigation. Security+ adds course-specific readiness. | Implemented |
| Existing courses | Four migration notes cover scope, instructional edits and validation | Implemented |
| Validation | 50 Node tests, production build, 32 Chromium tests, and seven shared-flow WebKit checks at desktop and mobile widths in both themes | Pass |
| Independent review | Claude instructional review and Codex technical fallback, with dispositions below | AI review complete |

Phase 1 cleared the implementation checkpoint at `663e44a`. The [five authorized workstreams](https://github.com/smartalex32/Fieldbook/issues/2) can begin from this baseline. Every new course also requires its own coverage map, curriculum plan, validation and independent technical and instructional review. Human subject-matter expert approvals are recorded explicitly when received.

## Phase 1 implementation and migration notes

- The catalog groups courses by discipline, provides three role paths and links to shared overview pages (Role paths were later removed. The landing page now lists domains, and each domain page lists its courses.) Each overview offers estimated study hours, difficulty, recommended preparation and an ungated curriculum. Resume opens the latest unfinished lesson when available, then falls back to the first unfinished lesson. Bare hashes retain their published destination.
- Course references reuse the course glossary, sheets and equation entries. The renderer supports concept-linked figures, orientation, derivations, lab notes, worked examples, keys and takeaways. Optional assessments have independent results and revision checking.
- Radar retains its introductory order. The instrument diagram and round-trip figure now appear beside the relevant explanation. The first unit tests the entire echo-to-display chain, and the synthetic harbor capstone connects range, direction and acceptance evidence. A brief definition of matched filtering prepares the earlier measurement lesson.
- AI/ML begins its overview sequence with an operational prediction problem. The two mathematical refreshers keep concise concepts visible and disclose the mathematical treatment on demand. Its bare route still opens the published mathematics lesson. The entry check, supervised-learning assessment and release capstone assess different stages of the modeling workflow.
- Security+ reports objective lesson completion by blueprint domain and the latest raw practice score alongside it, with attempt mode and unanswered count. The timed and untimed exam, per-question feedback, objective citations and objective review links remain available.
- The Pages workflow adds a package-and-smoke-test exercise, an internal routing and volume persistence exercise, a rollout budget exercise, a cumulative local-stack assessment and a release and recovery capstone. Docker exercise behavior was checked against the CLI and storage documentation. This machine has no Docker engine or CLI, so there is no runtime result for those shell commands.

Study times are planning estimates. Radar budgets about 12 minutes per lesson and additional time for cumulative work. AI/ML budgets about 30 minutes per lesson and one hour for review. Security+ budgets about 20 minutes for each lesson outside the practice form, plus the form and score review. Containerization budgets about 14 minutes per lesson with additional time for exercises. Difficulty describes what learners encounter at entry.

## Compatibility and validation evidence

- A manifest comparison with `51fdc88` matched all 178 published lesson IDs, bare course targets, worked exercises, previous lesson source references and registered lab IDs.
- Browser coverage includes keyboard navigation, overview actions, recommendation links, glossary search, assessment feedback, resume and independent completion, exam readiness after reload, legacy Radar lab hashes and representative shared pages at 320 px and 1280 px in light and dark themes.
- The existing build warning covers the eager catalog content chunk. Keep an eye on initial load as future courses increase that payload. The current build also reports the baseline lucide-react directive warnings.

## Review findings

Claude's initial architecture and sequencing audit confirmed the stable route and separate assessment storage approach. The migration addresses its Radar forward reference, AI/ML orientation and mathematical sequencing, Security+ readiness evidence, and Pages assessment recommendations. Claude's follow-up instructional review checked the changed lessons, assessments and records against the baseline. All full-length framing concepts remain in disclosures, and the visible outcome now matches the entry check. The Radar capstone uses validation and acceptance lessons alongside introductory measurement. The Pages capstone now asks learners to reuse the image ID and volume marker produced during the exercises. Optional role-path ordering follows the learner role. The current browser records are local snapshots, so simultaneous edits in multiple tabs are an open limitation.

Gemini reported a quota limit. An independent Codex reviewer verified the authored questions, Harbor timing and range calculations, representative AI/ML worked values and lab behavior, rollout limits and the Security+ blueprint and raw count semantics. The review found an inaccurate Radar lab assumption note, an internal request startup race in the Pages exercise, and two inherited probability errors in the new disclosure. The lab note now distinguishes the one-reflector timing chart and two-reflector comparison. The Compose probe uses bounded retries. The probability lesson distinguishes discrete likelihood from continuous density and correctly identifies the metric as the square root of Jensen–Shannon divergence.

These are AI reviews. Human subject-matter expert approval is pending.

## Phase 2 integration checkpoint

All five authorized courses are registered on `fieldbook/course-standard`. Together they add 68 lessons and 16 labs, plus course plans, worked practice, cumulative assessments and capstones. The four Phase 1 courses and their content are identical to the Phase 1 checkpoint. The catalog owns the cross-course prerequisite links, so manifests also work in isolation. Engineering model developer and systems integration engineer paths use the same navigation as the existing paths.

The production build and 85 Node tests passed. The 53-test Chromium suite and 28 focused WebKit checks passed, covering every lesson, figure placement, lab, overview, reference and capstone in the five new courses at 320 and 1280 px in both themes. The integration checks also cover all five catalog entries and navigation through a nonblocking prerequisite link.

All five courses cleared independent technical and instructional AI review. Each course plan records findings and corrections. Human subject-matter expert approval is pending in the [roadmap](course-roadmap.md). The Vite entry bundle is about 617 kB compressed and still triggers the existing size warning.


## Maintainability pass

- The [development guide](development.md) maps app ownership and records standards for course folders, imports, model tests, stable identifiers and documentation. The README, agent instructions and authoring guide point to it.
- Shared text, equation, Markdown and glossary rendering now live together. Manifest validation and indexing live behind the catalog interface. Systems Engineering now keeps course content and lab code in separate folders, consistent with the other four Phase 2 courses.
- A comparison before and after the file moves matched all nine course IDs, 246 ordered lesson IDs, published lesson destinations, assessment IDs and lab IDs. Repository-relative Markdown links were checked after moving the files.
