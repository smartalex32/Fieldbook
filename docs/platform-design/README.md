# Platform design (Phase 0B)

Design for the account-backed Fieldbook platform: navigation, sign-in, guest progress import, My learning, catalog progress, learning paths, suggestions, recommendations and the administrator path editor. It builds on the current Fieldbook design language and does not replace it.

| File | Use it for |
| --- | --- |
| [spec.md](spec.md) | Implementation spec. Covers the design system assessment, information architecture and routes, flows, the screen-by-screen specification, components and tokens. |
| [acceptance-criteria.md](acceptance-criteria.md) | Frontend acceptance criteria, including responsive, accessibility and theme checks. Codex and the visual review use this list. |
| [mockups/index.html](mockups/index.html) | Gallery of interactive HTML/CSS prototypes. Open it in a browser from a checkout that has `node_modules` installed so the fonts load. |
| [mockups/platform.css](mockups/platform.css) | Proposed CSS for every new component, ready to split into `src/styles/`. The mockups load the real `src/styles.css` first, so existing classes render exactly as they do in the app. |
| [screenshots/](screenshots/) | Reference captures at 1440×900 in light mode and 390×844 in dark mode, with selected state variants. The gallery and capture script reproduce the full matrix. |
| [baseline/](baseline/) | Reference captures of the prior catalog and lesson at commit `b6a689c`. |
| [tools/capture.mjs](tools/capture.mjs) | Regenerates `screenshots/`. Run `node docs/platform-design/tools/capture.mjs [screen…]` from the repo root. |

The mockups and screenshots are documentation. Do not import `mock.js` or `icons.js` into the app. `mock.js` stands in for the React shell, and `icons.js` holds icon data extracted from the `lucide-react` package the app already uses.

## Mockup query parameters

Each mockup accepts `?theme=light|dark`, `user=guest|member|admin`, `sync=synced|syncing|offline|error`, `menu=open`, `drawer=open` (phone widths), `dialog=<id>`, `state=<variant>`, `sidebar=none` and `notes=off`, which hides the purple design-note blocks. The gallery links to each variant.

## Key design decisions

1. **The catalog stays the front door.** The sidebar gains a three-item primary nav above Domains: Catalog, My learning and Learning paths. On the catalog page, Learning paths appear only as a small section below Domains.
2. **Account controls live in the existing workspace-bar slot.** The disabled account button becomes either a "Sign in" pill for guests or an initials avatar that opens a menu. A small sync badge appears on the avatar only when sync is not healthy, and its icon shape carries the state.
3. **Guests keep the full experience.** Guests can use My learning, the paths pages and progress tracking with browser storage. Signing in is never required to browse or study, unless the deployment disables guest access.
4. **Completion and practice results are kept apart.** Lesson completion drives every progress bar. Assessment results appear only as raw counts labelled as self-checked practice. They never appear as grades, percentages or credentials.
5. **Path progress is derived and paths never block anything.** Paths show "n of N courses completed", a next recommended course and the status of each course. There is no enrollment and no locking. "Save" is a bookmark only.
6. **The editor is deliberately small.** It has a form, an ordered list and a course picker. Reordering works three ways: pointer drag, Move up/down buttons, and keyboard pick-up with announcements. Saving is explicit. A conflicting save never overwrites another administrator's work.
7. **There are no LMS features.** The design has no learner analytics, leaderboards, streaks, assignments, due dates or approval chains. Administration screens never show learner records.
8. **New styling is incremental.** The design adds three danger tokens, a z-index scale and optional radius tokens. Every other value reuses existing tokens and patterns, such as `overview-panel`, `resume-entry`, `course-card`, `lesson-tabs` and `home-stats`.
9. **Not-started course cards drop the empty progress bar.** Today every one of the 34 cards shows a grey "0 / N" bar. With this change, cards in progress and completed cards stand out.

## Contract assumptions for the architecture and backend

These were designed before the Phase 0 API contracts existed. Codex should confirm or adjust each one during the feasibility review.

- **Hash routes:** `#learning`, `#learning/assessments`, `#paths`, `#paths/suggest`, `#path/<slug>`, `#account`, `#sign-in`, `#admin/paths`, `#admin/paths/new`, `#admin/paths/<id>`, `#admin/paths/<id>/preview` and `#admin/suggestions[/<id>]`. All existing routes are unchanged.
- **Sign-in configuration:** the client can fetch the deployment's enabled providers, with display label and order, and whether guest access is enabled.
- **Import dry run:** guest import supports a dry-run merge so the dialog shows exact "will add" counts.
- **Path model:** a path has one row and one status. Editing a published path edits the live path after a confirmation, and there is no separate draft revision. The editor sends a version token, and the server returns a conflict when the token is stale.
- **Interests:** learner interests are domains, a starting level and goal tags. The goal tag vocabulary is not defined yet.
- **Recommendation reasons:** the recommender returns structured reasons, each with a type and parameters, and the frontend turns them into copy.
- **Suggestion statuses:** the statuses learners see are `received`, `converted` and `closed`.

## Implementation decisions

- **Suggestion privacy:** Curator screens omit the submitter's identity. Account deletion removes the user's suggestions. Paths already created from suggestions retain the curator's path definition.
- **Guest import preview:** The dialog shows the available local counts before confirmation. Import reports the exact counts merged afterward. An existing account resume location takes precedence over the imported pointer.
- **Preferences:** Interests use domain IDs and goals use course IDs. The recommendations layer maps these IDs to catalog labels.
- **Curator workflow:** Archive hides a path from the learner catalog. Restoring an archive returns it to draft. A dismissal is final in the current workflow, with confirmation in the interface.
