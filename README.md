# Fieldbook

Fieldbook is a multidisciplinary engineering learning platform with illustrated lessons, interactive labs and practice.

## Run locally

Use Node.js 24 or later.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Filter the course catalog on the landing page and preview a syllabus, or browse by domain to open a course overview, view its reference material, or see which courses are planned. Worked exercises reveal answers. Optional knowledge checks, unit assessments and capstones provide scored feedback. Fieldbook saves guest completion, assessment results, and theme locally in the browser.

### Run the account platform

Use PostgreSQL 17 and a configured identity provider to exercise account features locally. From a fresh checkout, build the catalog and frontend with `npm run build`. Copy `.env.example` to `.env` and supply `DATABASE_URL` and a separately generated `BETTER_AUTH_SECRET` for this local deployment. Configure a provider when testing sign-in.

```sh
node --env-file=.env server/cli/migrate.ts
node --env-file=.env server/entry/node.ts
```

Open `PUBLIC_ORIGIN` from `.env`. The [deployment runbook](docs/platform-deployment.md) covers identity configuration, seeds, administrator provisioning, Cloudflare and rootless Podman.

## Author a course

The [course roadmap](docs/course-roadmap.md) tracks development and review. The [course authoring guide](docs/authoring.md) includes a copyable example, the course data structure, and instructions for adding glossaries, equations, illustrations, labs, and sources.

Use the [course agent brief](docs/course-agent-brief.md) to draft a course with an agent or review the teaching material. Follow the [visualisation design language](docs/visualization-design-language.md) when adding or revising illustrations, charts and interactive labs.

## Develop and validate

Use the [development guide](docs/development.md) to find the module that owns a change. Start course content from its manifest in [src/courses/](src/courses/) and app behavior from [src/main.jsx](src/main.jsx).

Complete the [maintainability, desktop and mobile acceptance, and adversarial UI checks](docs/development.md#completion-checks) before handing off a change. See the [deployment runbook](docs/platform-deployment.md#github-actions) for required CI checks and public release behavior.

[Node tests](test/) cover course data, navigation, progress and course models. [Browser tests](browser/) exercise the lesson and lab experience with Playwright.

```sh
npm test
npm run typecheck
npm run build
npx playwright install chromium --only-shell
npm run test:browser
```

The Chromium install is needed once per Playwright version. The production build goes in `dist/` and can be served by any static host. Hash-based lesson routes work without a server-side router.

Platform integration checks use dedicated PostgreSQL test databases. Point `PLATFORM_TEST_DATABASE_URL`, `FIELDBOOK_B3_TEST_DATABASE_URL` and `FIELDBOOK_PATHS_TEST_DATABASE_URL` at fresh test databases, then run `npm test`. `npm run test:platform:runtimes` checks Node and both local Worker asset policies using the platform test URL. Build the frontend, set `PLATFORM_BROWSER_DATABASE_URL` to a separate test database, and run `npm run test:browser:platform` for the account and curator browser flow. The test suites provide their own local identity provider.

## Radar

Radar draws from both *Radar Engineering, Second Illustrated Edition* coursebooks, their answer keys, and Radartutorial. It starts with no radar prerequisites and progresses through Foundations, Advanced Techniques, and Applications. It is written for STEM professionals who want to understand radar measurements, design tradeoffs, and discussions with radar specialists.

- [Source inventory](docs/source-audit.md) maps the material to the coursebooks and Radartutorial.
- [Curriculum cross-check](docs/curriculum-crosscheck.md) compares the scope with public radar references and records specialized topics for possible follow-up.
- Radar visual plans for [units 1 to 8](docs/radar-course-plan-units-1-8.md) and [units 9 to 16](docs/radar-course-plan-units-9-16.md) record every drawing, each lab's opening state and the claims that still need a source.
- [Specialist lesson coverage and references](docs/radar-extension-references.md) maps the elective and backlog topics to the new lessons and records the primary references.
- Lab inputs and plotted results use synthetic scenes and stated model assumptions. The original PDFs remain the source for their complete assessments and worked solutions.

## AI & Machine Learning

Open `#course/ai-ml/overview` to study statistical learning, neural networks, generative models, reinforcement learning, and production ML. The course opens with problem framing, then uses mathematical refreshers and optional derivations. It assumes introductory calculus, linear algebra, probability, and programming. Its Sources page contains the outline, coverage map, notation, bibliography, and media inventory.

The labs use small reproducible models and state their assumptions in the app. The [curriculum review](docs/ai-ml-course-review.md) records additions and topics for future study.

## Security+

Security+ follows CompTIA's final V8 (SY0-801) objectives. It starts with an exam orientation and network primer, then covers all 27 numbered objectives through explanations, diagrams, revealable answers, and defensive case exercises. A fifty-question timed or untimed form provides a score by domain and links missed questions to the lessons.

The [Security+ coverage and study guide](docs/security-plus-coverage.md) links the official outline and explains the practice format. Open `#course/security-plus` in Fieldbook to start.

- [Domains 1–2](docs/security-plus-coverage-domains-1-2.md), [Domains 3–4](docs/security-plus-coverage-domains-3-4.md), and [Domain 5](docs/security-plus-coverage-domain-5.md) map the detailed blueprint topics to the concepts that teach them.
- The [version crossover and glossary audit](docs/security-plus-crossover-and-glossary-audit.md) maps terminology and identifies changes for learners who have used SY0-701 material.


## More courses

The [Containerization course plan](docs/containerization-course-plan.md) covers the Pages delivery and recovery workflow. The [course roadmap](docs/course-roadmap.md) links to plans and review status for Applied Engineering Mathematics, Probability, Statistics & Data Analysis, Digital Signal Processing, Modeling & Simulation, and Systems Engineering.

Batch 2 adds Electro-Optical & Infrared Engineering, Sensor Fusion & State Estimation, Software Architecture & System Design, Verification, Validation & Accreditation, and RF & Electromagnetic Engineering. Find their curriculum plans, prerequisite agreements and validation results in the [Batch 2 integration record](docs/course-roadmap.md#batch-2-integration).

Batch 3 adds Coordinate Systems & Transformations, Numerical Methods, Computer Networking, DevSecOps & CI/CD, and Digital Engineering & Model-Based Systems Engineering. The [Batch 3 integration record](docs/course-roadmap.md#batch-3-integration) lists course plans, lab coverage and review status.

Batch 4 adds Orbital Mechanics & Space Systems, Guidance, Navigation & Control, Distributed Simulation, Software Testing & Quality Engineering, and Distributed Systems. See their plans, review records and suggested study sequences in the [Batch 4 integration record](docs/course-roadmap.md#batch-4-integration).

Batch 5 adds Concurrency & Parallel Programming, Database Engineering, Software Design Patterns, and UX Design & Human-Computer Interaction under Software Architecture & Development. Find Requirements Engineering under Systems Lifecycle, Process & Assurance. The [Batch 5 integration record](docs/course-roadmap.md#batch-5-integration) links to each course plan, suggested study sequences and validation results.

Batch 6 adds Computer Graphics & Visualization, Embedded & Real-Time Systems, GIS, Remote Sensing & Geospatial Engineering, Scientific & High-Performance Computing, and Linux & Operating Systems. The [Batch 6 implementation record](docs/batch-06/README.md) links to course plans, review findings and validation.

Batch 7 adds Electrical Engineering Fundamentals, Robotics & Autonomous Systems, Software Performance Engineering, Optimization & Operations Research, and Data Engineering. Find their curriculum plans, verification evidence and cross-course preparation in the [Batch 7 integration record](docs/batch-07/README.md).

Batch 8 adds Power Systems Engineering, Renewable Energy & Energy Storage, Applied Cryptography, Observability & Reliability Engineering, and Generative AI & Agentic Systems. The [Batch 8 integration record](docs/batch-08/README.md) links their curriculum plans, lab evidence, review findings and validation.
