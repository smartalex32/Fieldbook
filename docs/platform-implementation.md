# Account-backed Fieldbook implementation

Integration branch `fieldbook/account-backed-platform` starts at `b6a689c` on `main`. The 34 courses, 692 lessons and 710 indexed assessments at that revision establish the compatibility baseline.

## Work packages

| Package | Owner | Depends on | Acceptance evidence | Status |
| --- | --- | --- | --- | --- |
| Repository baseline | Codex | Existing catalog, app, documentation and tests | Inventory published routes and persistence, run Node, production build and Playwright | Passed, no baseline failures |
| Architecture and contracts | Claude, reviewed by Codex | Repository assessment and official dependency documentation | ADR with runtime and cost tradeoffs, schema, API and synchronization contracts | [Accepted](adr/0002-account-backed-platform.md) |
| Authentication and threat model | Claude, reviewed by Codex | Existing storage and configured provider model | Threat model, authorization and privacy constraints, verification cases | [Design integrated](platform-security.md). Control validation pending implementation |
| Product design | Claude, reviewed by Codex | Existing rendered app, theme and interaction patterns | Implementation specification and responsive, accessible mockups | [Accepted](platform-design/README.md). Interactive mockups, representative captures and regeneration script included |
| Shared contracts and migration | Codex | Reviewed architecture and security | Validated request contracts, deterministic catalog projection and initial migrations | Type check and contract tests passed. Migration applied twice on PostgreSQL 17 |
| Backend and identity | Codex | Reviewed architecture and security contracts | PostgreSQL migration and integration tests, Node and Worker entrypoints, Google and corporate OIDC | Integrated. Ten identity and foundation tests passed with PostgreSQL, including signed Workspace claim fixtures. Node and local Workerd passed HTTP tests with OIDC callbacks and mounted learner routes |
| Learning records | Codex | Database and session contracts | Consent-based guest import, account isolation, concurrent updates, offline retry, reset and assessment history | Routes and browser stores integrated. Real PostgreSQL route tests and 17 focused browser regressions passed. Session-backed UI validation pending |
| Learner interface | Codex, reviewed by Claude | Design, learning and session contracts | Existing catalog plus sign-in, account preferences, resume, progress and history across viewports and themes | Account and learner views integrated. End-to-end test and independent design review pending |
| Learning paths and curation | Codex, reviewed by Claude | Design, catalog and account contracts | Published paths, derived progress, saved paths, path editor, suggestions and deterministic recommendations | Routes, five seeds and recommendation logic integrated. Real PostgreSQL route tests passed. UI pending design |
| Deployment and operations | Codex | Runtime configuration and migrations | Cloudflare and Neon configuration, rootless Podman, backup and restore, CI, local runbooks | [Manifests and runbook](platform-deployment.md) in place. Worker dry run, ARM64 Podman Machine build/start, migration, seed rerun, database restart and dump/restore passed. Production, native Linux and AMD64 evidence pending |
| Regression and independent review | Codex and Claude | Integrated product and deployment | End-to-end acceptance, design and security review, accessible interaction, test and deployment evidence | Pending |

## Baseline

- `npm test` passed all 326 tests and `npm run test:browser` passed all 239 tests. `npm run build` succeeded with existing `lucide-react` module-directive and chunk-size warnings. The build contains 321 files, including a 4.1 MiB entry chunk.
- `src/courses.js` registers manifests and prerequisites. `src/catalog.js` owns indexed navigation and legacy Radar routes and progress migration. `docs/adr/0001-course-navigation-and-learning-records.md` records existing compatibility decisions.
- `fieldbook-course-progress` contains course-scoped lesson IDs and falls back to `radar-fieldbook-progress` for pre-catalog Radar data. `fieldbook-learning-records` holds resume pointers and the latest score per assessment. The reader checks the published assessment revision and question count. Legacy score entries lack timestamps.
- `radar-fieldbook-theme` holds the theme. Security+ practice uses `fieldbook-security-plus-practice-sy0-801-v1` for the latest form summary, with detailed answer review held in the current browser session. These keys also need an explicit account isolation decision.
- `src/app/App.jsx` connects hash routing, responsive navigation and browser-local records. Catalog search, completion display, assessments and lesson resume already use the course registry and learning helpers. It renders an inactive account control in the workspace header.
- The existing release artifact is a static Vite `dist/`. The repository begins without an API, database migrations, deployment manifests or GitHub Actions workflow.
- This ARM64 macOS host has native PostgreSQL 17 and Chromium. The `podman` and `podman-compose` commands are unavailable at baseline.

## Runtime experiment

An isolated Hono endpoint using Better Auth 1.7.29, pg 8.23.1 and Drizzle 0.45.4 bundled with Wrangler 4.171.0 at about 418 KiB compressed. After creating Better Auth's schema in native PostgreSQL 17, Node resolved a guest session and two local Workerd requests each completed a transaction and resolved a guest session. Before migration, Better Auth returned a schema mismatch as expected. The experiment used a request-scoped pool in Workerd and sent no cloud requests.

Chromium signed two independent contexts in through a loopback `oidc-provider` 9.16.0 instance with discovery, PKCE and ID-token verification. Both identities resolved through Workerd and signing out one left the other active. This establishes local driver and OIDC interoperability. Production Google and corporate callbacks, Workers CPU limits, Neon TLS and connection pooling still need validation against deployment configurations.

Prerequisite links include optional cross-references and cycles, such as Radar, RF and Electro-Optical & Infrared. Recommendation traversal needs a visited set and bounded explainable ranking. Seed sequences should reflect course coverage and learner preparation without treating every reference as a hard dependency.

## Integration checks to preserve

- Run the existing static-site Playwright suite against its original entrypoint. Add a separate platform suite against the production-style same-origin server, PostgreSQL and a loopback OIDC provider. Use independent browser contexts for cross-device and cross-account flows.
- Exercise legacy Radar completion, course completion and readiness as separate records. Include an old assessment revision in import and verify that current assessment displays use the current revision while history retains the old result with its revision context.
- Simulate two clients completing different lessons concurrently, retrying the same assessment, and applying a reset before an older offline update arrives. Include a sign-out or account change with an outstanding mutation. A request authenticated after the change must never apply the previous account's payload to the new account.
- Exercise both guest policies at the server. In a guest-disabled deployment, include direct requests for the course assets as well as navigation, published paths and learning records.
- Create and publish a path in the editor and read it in a separate learner context. Edit course ordering, add a course and archive the path. Check that the same existing course completion feeds each path and survives edits. Verify that ordinary users cannot call curator APIs and that curators cannot read another learner's records.
- Validate readiness, migration, restart, persistent data, backup and restore independently of browser functionality. Record operating system, architecture, Podman version and guest context for each container result.

## Resume work

Integrate the curator workspace in `src/app/App.jsx` after its worktree passes focused tests. Run `npm run test:browser:platform` against a dedicated PostgreSQL database to verify sign-in, cross-device import, path publication and derived completion through the actual browser and Node API. Check the separate platform runtime suite and full static browser suite. Capture rendered implementation screens for Claude's independent design review. Keep public provisioning and corporate installation gated by maintainer authorization. Record actual validation separately for native PostgreSQL, Workers, macOS Podman Machine and native Linux Podman.
