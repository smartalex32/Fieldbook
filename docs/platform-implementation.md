# Account-backed Fieldbook implementation

Integration branch `fieldbook/account-backed-platform` starts at `b6a689c` on `main`. The 34 courses, 692 lessons and 710 indexed assessments at that revision establish the compatibility baseline.

## Work packages

| Package | Owner | Depends on | Acceptance evidence | Status |
| --- | --- | --- | --- | --- |
| Repository baseline | Codex | Existing catalog, app, documentation and tests | Inventory published routes and persistence, run Node, production build and Playwright | Passed, no baseline failures |
| Architecture and contracts | Claude, reviewed by Codex | Repository assessment and official dependency documentation | ADR with runtime and cost tradeoffs, schema, API and synchronization contracts | In progress |
| Authentication and threat model | Claude, reviewed by Codex | Existing storage and configured provider model | Threat model, authorization and privacy constraints, verification cases | In progress |
| Product design | Claude, reviewed by Codex | Existing rendered app, theme and interaction patterns | Implementation specification and responsive, accessible mockups | In progress |
| Backend and identity | Codex | Reviewed architecture and security contracts | PostgreSQL migration and integration tests, Node and Worker entrypoints, Google and corporate OIDC | Pending |
| Learning records | Codex | Database and session contracts | Consent-based guest import, account isolation, concurrent updates, offline retry, reset and assessment history | Pending |
| Learner interface | Codex, reviewed by Claude | Design, learning and session contracts | Existing catalog plus sign-in, account preferences, resume, progress and history across viewports and themes | Pending |
| Learning paths and curation | Codex, reviewed by Claude | Design, catalog and account contracts | Published paths, derived progress, saved paths, path editor, suggestions and deterministic recommendations | Pending |
| Deployment and operations | Codex | Runtime configuration and migrations | Cloudflare and Neon configuration, rootless Podman, backup and restore, CI, local runbooks | Pending |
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

## Resume work

Review the architecture and security deliverables together and record the agreed contracts before branching implementation by ownership. Apply the design specification before introducing account, dashboard and path UI. Keep public provisioning and corporate installation gated by maintainer authorization. Record actual validation separately for native PostgreSQL, Workers, macOS Podman Machine and Linux Podman.
