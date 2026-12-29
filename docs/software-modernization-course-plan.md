# Software Modernization course plan

## Audience and scope

STEM professionals and software developers who can read a short function in one language, trace inputs and outputs, read a tabular record, use basic source control and compare counts, percentages and elapsed times. Familiarity with a deployed application helps. Java, TypeScript, relational migration and release routing are taught or refreshed before use. The course progresses to an engineering decision about a live-system increment with explicit evidence and recovery criteria.

The course uses the brief's default audience, breadth from shared sources plus practical work, title-level harm exclusions and uninterrupted implementation. The commissioned ID is `software-modernization`. Examples use international English, SI units for time and decimal currency or integer days where the business rules require them. Every business rule, quantity, threshold, evidence row and lifecycle timing in Harbour Workshop is synthetic. Architecture, testing, database and DevSecOps courses provide optional refreshers. This course owns the order in which an existing service establishes evidence, changes and retires.

Harbour Workshop lends tools. A Java fee quote rounds positive decimal charges to two currency places. A JavaScript loan desk reads a renewal notice period. Zero means send on the due date. Missing means apply a seven-day default. Each fixed case has an independently stated fixture, a divergent candidate and a candidate that preserves the declared behaviour. The project adds an older report and an acknowledged-write scenario the learner must resolve.

## Preparation by stage

| First use | Skill or concept | Preparation before use |
| --- | --- | --- |
| `map-dependencies` | Trace a relationship in the direction of reliance | `why-modernise` introduces the active service and downstream callers. Optional [Software Architecture · Modules and dependencies](../src/courses/software-architecture-system-design/content/foundations.js). |
| `recover-architecture` | Read source, runtime and operational evidence together | `map-dependencies` introduces the evidence ledger, indirect callers and unobserved edges. |
| `prioritise-debt` | Tie a measured maintenance cost to an owner and goal | `why-modernise` provides the service goal. `recover-architecture` supplies the effect on the intended slice. |
| `characterise-before-change` | Read a contract and distinguish missing, null, zero and effects | `what-must-stay-true` and the explanation-only `read-a-behaviour-contract`. Optional Software Testing `partitions-boundaries`. |
| `compare-behaviour` | Compare independent expected outputs and durable effects | `characterise-before-change` teaches saved examples and business sign-off. |
| `choose-a-migration-slice` | Identify a change boundary and choose a reversible first move | `move-one-part-at-a-time`, `prioritise-debt` and `compare-behaviour`. |
| `route-by-capability` | Read an interface route and separate an externally switched capability | `move-one-part-at-a-time` and `choose-a-migration-slice`. |
| `switch-behind-an-interface` | Substitute implementations behind a stable calling shape | `move-one-part-at-a-time` and `route-by-capability`. Optional Architecture `software-contracts`. |
| `evolve-api-contracts` | Reason about combinations of old and new readers and writers | `keep-two-versions-working` reviews overlapping releases and client inventory. |
| `migrate-data-formats` | Follow a transaction, replay and backfill in sequence | `keep-two-versions-working` introduces authority and atomic updates. It links Database Engineering `db-acid-isolation-anomalies`. `evolve-api-contracts` gives the compatibility matrix. |
| `replace-a-frontend-route` | Preserve a user task across routing and deployment changes | `route-by-capability` and `evolve-api-contracts`. Optional Testing `ui-and-accessibility`. |
| `upgrade-the-java-runtime` | Separate language, bytecode, library and runtime compatibility | `change-the-toolchain-safely` and the explanation-only `read-the-build-and-runtime`. Java method/interface syntax is introduced in the case. |
| `migrate-javascript-to-typescript` | Distinguish compile-time types and runtime data | `read-the-build-and-runtime` and `read-a-behaviour-contract`. The case introduces the TypeScript syntax before use. |
| `upgrade-node-module-boundaries` | Inventory imports, package entry points and deployment runtime | `read-the-build-and-runtime` and `migrate-javascript-to-typescript`. |
| `gate-the-cutover` | Read routings, contract/effect comparisons and gates | `decide-before-switching`, `compare-behaviour`, `migrate-data-formats` and `upgrade-node-module-boundaries`. Optional DevSecOps `environment-promotion`. |
| `recover-after-cutover` | Prove the earlier application can handle post-switch writes | `migrate-data-formats` and `gate-the-cutover`. Optional DevSecOps `deployment-recovery`. |
| `retire-the-earlier-path` | Prove coverage across consumers and the recovery window | `recover-after-cutover` and `evolve-api-contracts`. |

Optional linked refreshers in the overview lead to published Architecture `modules-and-dependencies`, Testing `partitions-boundaries` and DevSecOps `deployment-recovery`. Lesson links add database and browser preparation where useful.

## Sources

Accessed 9 December 2026. The IEEE guide supplies the maintenance taxonomy and evidence practices. The book's public chapter 3 sample supplies the risk-managed strategy. The publisher's full table of contents locates selected topics and the retail case structure in the other chapters. The workshop cases and specific implementation guidance draw on the pattern articles, versioned vendor manuals and the stated workshop policy.

- IEEE Computer Society. *Guide to the Software Engineering Body of Knowledge*, v4.0a, released August 2026 as dated on the cover, chapter 7, “Software Maintenance,” §§1–5, printed pp. 7-1–7-15. Maintenance motivation, technical debt, comprehension, reengineering, visualisation and continual delivery. [Guide PDF](https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf)
- Robert C. Seacord, Daniel Plakosh and Grace A. Lewis. *Modernizing Legacy Systems: Software Technologies, Engineering Processes, and Business Practices*. Addison-Wesley Professional, first edition, 13 February 2003. ISBN 978-0-321-11884-4. See the chapter 3 sample for stakeholder requirements, strategy and estimate, especially pp. 27–30 for the risk-managed process, pp. 34–36 for strategy and stakeholder reconciliation and p. 36 for resource estimates. [SEI book record](https://www.sei.cmu.edu/library/modernizing-legacy-systems-software-technologies-engineering-processes-and-business-practices/) · [Publisher's table of contents](https://www.informit.com/store/modernizing-legacy-systems-software-technologies-engineering-9780321118844#bss0f8fc8f7-6d8d-4816-9b68-458cbd7149e6) · [Chapter 3 sample, pp. 27–38](https://www.informit.com/content/images/0321118847/samplechapter/seacordch03.pdf)
- Martin Fowler. “Strangler Fig,” 2004, revised 2024, and “Branch By Abstraction,” 2014. Shift a capability at an external boundary and substitute a supplier behind an internal interface. Danilo Sato. “Parallel Change,” 2014. Expand, migrate and contract interface overlap. [Strangler Fig](https://martinfowler.com/bliki/StranglerFigApplication.html) · [Branch By Abstraction](https://martinfowler.com/bliki/BranchByAbstraction.html) · [Parallel Change](https://martinfowler.com/bliki/ParallelChange.html)
- Oracle. *Oracle JDK Migration Guide*, release 25, G35926-01, September 2025, chapter 6. Existing artifacts, updated libraries, runtime trials and dependency inspection. Oracle. *Java SE 25 API Specification*, `BigDecimal` and `RoundingMode`. Exact decimal construction, scale and rounding behaviour. [Preparing for Migration](https://docs.oracle.com/en/java/javase/25/migrate/preparing-migration.html) · [BigDecimal](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/math/BigDecimal.html) · [RoundingMode](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/math/RoundingMode.html)
- Microsoft. *TypeScript Handbook*, “Migrating from JavaScript,” and *TSConfig Reference*, `allowJs` and `checkJs`. Mixed sources, JS checking and compiler boundaries. The TypeScript 3.7 release notes define nullish coalescing. [Migration](https://www.typescriptlang.org/docs/handbook/migrating-from-javascript.html) · [TSConfig](https://www.typescriptlang.org/tsconfig/#checkJs) · [Nullish coalescing](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html#nullish-coalescing)
- Node.js project. *Node.js v24 Documentation*, “Modules: Packages,” headings “package.json and file extensions” and “Package entry points.” Explicit CommonJS and ECMAScript module formats, supported entry points and type stripping. [Packages](https://nodejs.org/download/release/latest-v24.x/docs/api/packages.html) · [Type stripping](https://nodejs.org/download/release/latest-v24.x/docs/api/typescript.html#type-stripping)
- PostgreSQL Global Development Group. *PostgreSQL 17 Documentation*, “ALTER TABLE,” `ADD table_constraint [ NOT VALID ]` and `VALIDATE CONSTRAINT`. Staged check and foreign-key validation and lock considerations. [ALTER TABLE](https://www.postgresql.org/docs/17/sql-altertable.html)
- S. Dalal and E. Wilde. *The Deprecation HTTP Response Header Field*, RFC 9745, March 2025, §§2 and 4. Deprecation signalling and distinction from Sunset. [RFC 9745](https://www.rfc-editor.org/rfc/rfc9745)

## Coverage map

IEEE rows group the complete chapter 7 subject inventory (§§1–5, table of contents pp. xii–xiii). Each SEI row names the selected subject matter against the [publisher's complete public subsection inventory](https://www.informit.com/store/modernizing-legacy-systems-software-technologies-engineering-9780321118844#bss0f8fc8f7-6d8d-4816-9b68-458cbd7149e6). Subsections outside the named selections are deferred. This includes product and retail-specific implementation details, detailed transformation and middleware techniques, and formal portfolio and project estimation methods. The chapter 3 sample supplies the verified strategy narrative. Where the map cites other chapters, the subtopics locate coverage in the publisher's inventory.

| Topic | Reference | Destination |
| --- | --- | --- |
| Maintenance purpose, need, cost, evolution and categories | IEEE 7 §1, including §§1.1–1.6 | `why-modernise`, `prioritise-debt`. Empirical evolution-law survey deferred to software evolution study. |
| Limited understanding, impact and maintainability | IEEE 7 §2.1.1, .3, .4 | `map-dependencies`, `recover-architecture`, `prioritise-debt` |
| Testing during maintenance | IEEE 7 §2.1.2 | `characterise-before-change`, `compare-behaviour`, `gate-the-cutover` |
| Objectives, staffing, process, suppliers and organisation | IEEE 7 §2.2 | `prioritise-debt`, `choose-a-migration-slice`, `retire-the-earlier-path`. Outsourcing and staffing design deferred to engineering management. |
| Technical debt, maintenance estimation and measurement | IEEE 7 §§2.3–2.4 | `prioritise-debt`, `choose-a-migration-slice` |
| Processes, monitoring, planning, configuration and quality | IEEE 7 §§3.1–3.2 | `choose-a-migration-slice`, `read-the-build-and-runtime`, `gate-the-cutover`, `recover-after-cutover`, `retire-the-earlier-path`. Process models deferred to Engineering Process. |
| Comprehension, reengineering and reverse engineering | IEEE 7 §§4.1–4.3 | `recover-architecture`, `route-by-capability`, `switch-behind-an-interface` |
| Continuous integration, delivery, testing and deployment | IEEE 7 §4.4 | `upgrade-the-java-runtime`, `gate-the-cutover`, `recover-after-cutover` |
| Visualising maintenance and maintenance tools | IEEE 7 §§4.5, 5 | `map-dependencies`, `recover-architecture`, `upgrade-the-java-runtime`. General tool catalog deferred because tools change by ecosystem. |
| Legacy pressures, business objectives, maintenance, reengineering and incremental deployment | SEI ch. 1, modernization challenges, evolving legacy systems and incremental development/deployment | `why-modernise`, `prioritise-debt`, `choose-a-migration-slice`. Vendor package selection, retargeting, revamping, automatic source translation, code reduction and functional transformation are deferred. |
| Existing retail system, data, UI, transactions, integrations and reports | SEI ch. 2 | `map-dependencies`, `recover-architecture`, `replace-a-frontend-route`, `retire-the-earlier-path`, using Harbour Workshop in place of the textbook's domain. |
| Risk-managed strategy, stakeholders, technology and resources | SEI ch. 3 §3.1, pp. 27–38, including strategy definition, reconciliation and resource estimation | `prioritise-debt`, `choose-a-migration-slice`, `gate-the-cutover`. Formal portfolio analysis deferred. |
| Requirements, constraints and business case | SEI ch. 4 | `why-modernise`, `prioritise-debt`, `choose-a-migration-slice` |
| Program understanding, reconstruction, representations and tool limits | SEI ch. 5 | `map-dependencies`, `recover-architecture`. Horseshoe taxonomy and decompilation/disassembly deferred to architecture recovery tooling. |
| Module, runtime and deployment views, granularity and system context | SEI ch. 6 | `map-dependencies`, `recover-architecture` |
| Languages, repositories and interchange formats | SEI ch. 7 | `evolve-api-contracts`, `migrate-data-formats`, `upgrade-the-java-runtime`, `migrate-javascript-to-typescript`. Historical products and COBOL, EDI and XML surveys deferred. |
| Transaction scope, distribution and queued processing | SEI ch. 8 | `keep-two-versions-working`, `migrate-data-formats`, `recover-after-cutover`. Transaction taxonomies, middleware and distributed commit protocols deferred. |
| Infrastructure, messaging and deployment | SEI ch. 9 | `recover-architecture`, `upgrade-node-module-boundaries`, `retire-the-earlier-path`. Historical enterprise middleware and exchange standards deferred. |
| Preserving transaction context, contingencies, test adapters and evaluation | SEI ch. 10, contingency planning, test-adapter construction and evaluation | `compare-behaviour`, `migrate-data-formats`, `recover-after-cutover`. Technology-specific adapters deferred. |
| Business object integration and quality attributes | SEI ch. 11 | `evolve-api-contracts`, `compare-behaviour`, `gate-the-cutover`. Historical integration architectures deferred. |
| Target architecture, requirements, wrappers, reads, reports and transactions | SEI ch. 12 | `choose-a-migration-slice`, `switch-behind-an-interface`, `migrate-data-formats`, `retire-the-earlier-path`. Analytics and warehouse design deferred. |
| Architecture transformation, data and logic adapters, code/data migration and deployment | SEI ch. 13, adapter sections and the subsections on migration and deployment strategy. See also ch. 3, p. 35. | `route-by-capability`, `switch-behind-an-interface`, `migrate-data-formats` |
| Preparation and evaluation of alternative platforms | SEI ch. 14 | `choose-a-migration-slice`, `read-the-build-and-runtime`. Obsolete platform comparisons deferred. |
| Structural analysis and dependency-ordered code/data plans | SEI ch. 15, structural analysis and the separate code and data migration plans. See also ch. 3, p. 35. | `recover-architecture`, `choose-a-migration-slice`, `migrate-data-formats` |
| Reconciliation of priorities and integrated plan | SEI ch. 16 | `prioritise-debt`, `choose-a-migration-slice`, `retire-the-earlier-path`, capstone |
| Measuring size, adapters, preparation, maintenance and final migration effort | SEI ch. 17 | `prioritise-debt`, `choose-a-migration-slice`. Function-point costing and calibration deferred. |
| Recommendations for incremental modernisation | SEI ch. 18 | `choose-a-migration-slice`, `gate-the-cutover`, `retire-the-earlier-path`, capstone |
| Routing and supplier substitution | Fowler and Sato | `route-by-capability`, `switch-behind-an-interface`, `evolve-api-contracts` |
| Versioned implementation details | Oracle, Microsoft, Node.js, PostgreSQL, IETF | `upgrade-the-java-runtime`, `migrate-javascript-to-typescript`, `upgrade-node-module-boundaries`, `migrate-data-formats`, `retire-the-earlier-path` |

## Outline

Study times allow 5–7 min for readings, 13–22 min for worked lessons, 5 min for each unit assessment and 55 min for the project and its closed review. No formula sheet is needed. Examples name the units of counts, work-hours, days, currency, request shares and observation windows next to the quantities.

### Understand the existing system

Establish what the service does, who depends on it, and what evidence can distinguish preserved behaviour from drift.

| Unit | Lesson and time | Outcome and teaching order | Prerequisites | Visual |
| --- | --- | --- | --- | --- |
| Discover the existing system | `why-modernise` · Why modernise a working system? · 5 min · opening | Service goal → maintenance and modernisation → consequential constraints | Entry skills | — |
| | `map-dependencies` · Map dependencies and owners · 14 min | Directed reliance → evidence ledger → hidden dependencies and scope | `why-modernise` | — |
| | `recover-architecture` · Recover the architecture around a change · 16 min | Source and runtime views → unresolved edges → verified ownership boundary | `map-dependencies` | Paired fee-path figures |
| | `prioritise-debt` · Decide which technical debt to address · 14 min | Recurring cost → scope and uncertainty → compare defer, repair and replace | `why-modernise`, `recover-architecture` | — |
| Preserve behaviour | `what-must-stay-true` · What must stay true? · 5 min · opening | Observed behaviour → intended contract → effects | `why-modernise` | — |
| | `read-a-behaviour-contract` · Read a behaviour contract · 7 min · bridge | Request/response → missing, null and zero → observable effects | `what-must-stay-true` | — |
| | `characterise-before-change` · Characterise the unchanged service · 18 min | Pin baseline → save examples → classify and review behaviour | `what-must-stay-true`, `read-a-behaviour-contract` | — |
| | `compare-behaviour` · Define and test equivalence · 18 min | Compare declared observations → justify normalisation → block on differences or missing evidence | `characterise-before-change` | — |

Unit assessments review map completeness and debt decisions, then observation, contracts and equivalence.

### Change one boundary at a time

Design increments that can coexist and preserve old and new users while ownership moves.

| Unit | Lesson and time | Outcome and teaching order | Prerequisites | Visual |
| --- | --- | --- | --- | --- |
| Design the migration | `move-one-part-at-a-time` · Move one part at a time · 5 min · opening | Transition design → slice → route or supplier seam | `recover-architecture`, `compare-behaviour` | — |
| | `choose-a-migration-slice` · Choose an incremental slice · 15 min | Alternatives → operational costs → ownership, exit and backout | `move-one-part-at-a-time`, `prioritise-debt` | — |
| | `route-by-capability` · Route by capability with Strangler Fig · 16 min | Public routing seam → cohorts and shadowing → exclusions | `choose-a-migration-slice` | Routing split |
| | `switch-behind-an-interface` · Switch suppliers with branch by abstraction · 15 min | Insert interface → prove unchanged supplier → switch behind same callers | `route-by-capability` | — |
| Handle overlap | `keep-two-versions-working` · Keep two versions working together · 6 min · opening | Coexistence → authority and transaction → expand/migrate/contract | `route-by-capability` | — |
| | `evolve-api-contracts` · Evolve an API contract · 17 min | Compatibility direction → four-pair matrix → explicit endpoint/adapter choice | `keep-two-versions-working`, `read-a-behaviour-contract` | — |
| | `migrate-data-formats` · Move stored data without losing writes · 22 min | Parallel format → writer discipline → bounded backfill and reconciliation → contract removal | `keep-two-versions-working`, `evolve-api-contracts` | Notice Data lab |
| | `replace-a-frontend-route` · Replace a frontend route · 16 min | Task and state → one owner for writes → test navigation, feedback and accessibility | `route-by-capability`, `evolve-api-contracts` | — |

Unit assessments review seam and slice selection, then compatibility, stored state and client tasks.

### Upgrade, switch and retire

Separate toolchain changes from policy changes, reject unsupported cuts, recover writes and retire old paths deliberately.

| Unit | Lesson and time | Outcome and teaching order | Prerequisites | Visual |
| --- | --- | --- | --- | --- |
| Change the toolchain | `change-the-toolchain-safely` · Change the toolchain safely · 5 min · opening | Build and execution changes → separate axes → controlled comparisons | `compare-behaviour` | — |
| | `read-the-build-and-runtime` · Read the build and runtime boundary · 7 min · bridge | Source → artifact and dependencies → actual runtime, environment and inspection limits | `change-the-toolchain-safely` | — |
| | `upgrade-the-java-runtime` · Upgrade a Java fee service · 22 min | Java matrix → characterised rounding → interface swap → rejecting comparison | `change-the-toolchain-safely`, `read-the-build-and-runtime`, `switch-behind-an-interface` | — |
| | `migrate-javascript-to-typescript` · Migrate a loan desk to TypeScript · 22 min | Mixed-mode checks → unknown payload → validate defaults and results against baseline | `read-the-build-and-runtime`, `characterise-before-change`, `evolve-api-contracts` | — |
| | `upgrade-node-module-boundaries` · Upgrade the Node.js module boundary · 15 min | Runtime and module resolution → explicit files and entry points → package/release tests | `read-the-build-and-runtime`, `migrate-javascript-to-typescript` | — |
| Control release and retirement | `decide-before-switching` · Decide what evidence permits a switch · 6 min · opening | Candidate → proof → staged release and decision owner | `compare-behaviour`, `migrate-data-formats` | — |
| | `gate-the-cutover` · Gate a cutover on current evidence · 21 min | Shadow → limited live cohort → gate actions, coverage and binding → cutover | `decide-before-switching`, `upgrade-the-java-runtime`, `upgrade-node-module-boundaries` | Workshop Cutover lab |
| | `recover-after-cutover` · Recover after a cutover · 19 min | Stop exposure → classify writes → roll back, recover or move forward | `gate-the-cutover`, `migrate-data-formats` | Safety and recovery paths |
| | `retire-the-earlier-path` · Retire the earlier path with evidence · 16 min | Consumer proof → recovery window and restore rehearsal → remove in steps | `recover-after-cutover`, `evolve-api-contracts` | — |

Unit assessments review runtime isolation and boundary behaviour, then cutover, recovery and retirement. The capstone requires a migration decision package for the workshop's public quote, notice policy and old month-end report, with runnable tests, explicit stop conditions and a post-switch write reconciliation. It links both runner lessons, copy-directory commands and the recovery lesson's worked ledger.

## Labs and figures

Every lesson opens with an everyday situation and has two to four drawings, 69 in all. Each drawing stands beside the concept it explains. `content/diagrams.js` holds the titles and captions, `figures/` the drawings and `parts.jsx` the meaning of each colour. Violet always stands for the earlier system, blue for the new version, green for agreed results and red for differences or losses.

| Lab | Lesson | What the learner does |
| --- | --- | --- |
| `impact-map` | `map-dependencies` | Switch sources of evidence on and see which affected parts were unknown. |
| `debt-break-even` | `prioritise-debt` | Change effort, saving and number of changes, and find the break-even point. |
| `baseline-cases` | `characterise-before-change` | Choose saved cases until four planted faults are caught. |
| `route-share` | `route-by-capability` | Move quotes and saves at the router while a job bypasses it. |
| `version-pairs` | `evolve-api-contracts` | Step through a rollout in either order and see which versions meet. |
| `notice-data` | `migrate-data-formats` | Expand, copy, edit, compare by key and promote the reads. |
| `rounding-cases` | `upgrade-the-java-runtime` | Move a fee past a tie under two rounding rules, as text and as a binary number. |
| `default-operators` | `migrate-javascript-to-typescript` | Send payloads through the arrival check and the two default operators. |
| `package-doors` | `upgrade-node-module-boundaries` | Change the package files, the exports map and Node.js and see who can load it. |
| `workshop-cutover` | `gate-the-cutover` | Record windows, pass or fail the gate, roll back and retire. |
| `operation-ledger` | `recover-after-cutover` | Decide what to do with K41, K42 and K43 until each is stored once. |
| `quiet-window` | `retire-the-earlier-path` | Lengthen the observation window until every user of the route shows up. |

- **Notice Data**. The writer choice is an assumption. A new compatible edit to R2 shows what that writer does and makes the previous comparison out of date. Promotion needs a current matching comparison and an edit seen since the last change of writer. Equal counts can hide a stale value.
- **Workshop Cutover**. Changing an input after recording requires a new record for that window. A rejected promotion leaves the share in place. A successful rollback clears the old windows and returns to shadow. The drawing shows the next result that the controls supply. The table shows what was recorded.
- All labs work by keyboard and have one status sentence. Models are in `labs/models.js`, `labs/cutover.js` and `labs/notice-data.js` and are tested without a browser.

## Future candidates

- Whole-program conversion and architecture recovery tooling with code and binary representations. This course teaches evidence-led recovery around one change.
- Transaction protocol, enterprise middleware and interoperability history. Database Engineering and Distributed Systems provide deeper foundations.
- Platform procurement, outsourcing, project-wide resource estimation, function points and portfolio/programme governance. The course estimates a transition increment and treats uncertainty explicitly.
- Advanced canary inference, change-data-capture operations at scale, automated fleet migrations, mainframe toolchains and multi-system disaster recovery. Their production assumptions exceed the small cases.

## Excluded topics

- Exploit reproduction · defensive scope.
- Autonomous offensive workflows · defensive scope.

## Rehearsal evidence

### Maintainability review

- The lesson order, two bridges, backward prerequisites, active coverage destinations, lab references and balanced assessment keys have dedicated checks in `test/software-modernization.test.js`. The course uses the shared figure, lab card, plot and sources components. The pure lab models and runnable cases have no application or external service dependency.
- The scratch registry added this course to Software engineering and updated the domain-order expectation in `test/learning.test.js`. The integration checkout owns both changes. A catalog comparison preserved the prior 59 course IDs, 1,536 lesson IDs and 1,282 scored assessment IDs and revisions. The scratch totals were 60 courses, 1,561 lessons and 1,290 scored assessments.
- Node 26.14.0 with fresh PostgreSQL 17.12 databases passed 704 tests with zero skips. Type checking and production build passed. The build retained the existing Vite `lucide-react` directive and large asset warnings. The catalog entry grew from 8,607.11 to 8,698.68 kB minified and from 2,906.03 to 2,936.84 kB gzip in the Vite report. Both labs, figures and sources load lazily.
- Java 21.0.13.1 compiled the fee fixture for Java 21. The unchanged artifact matched 9/9 fixtures on both Java 21 and Temurin 25.0.5.1. The replacement with ties-to-even failed exactly `12.345` and exited 1. Its corrected supplier matched 9/9. Compiling on Java 25 with `--release 21` preserved the corrected result.
- TypeScript 7.0.2 passed strict mixed-language checking. Node 24.23.0 and 26.14.0 matched 10/10 notice fixtures in the earlier and corrected implementations. The divergent typed implementation produced 7 days for 0, failed exactly that row and exited 1. The checks also ran on standalone source copies reached through an absolute temporary path. The dedicated Node test executes the runner and verifies its output and exit status. PostgreSQL rejected a new out-of-range value with a check constraint marked `NOT VALID`, accepted null, and rejected validation until the previously stored violation was repaired.
- Four PostgreSQL-backed Chromium platform tests and Node, private Worker and public Worker runtime smoke checks passed on loopback fixture systems.

### Desktop acceptance

- The full Chromium suite passed all 649 tests in the temporary registered development rehearsal. The production course-specific runs below exercised the final table and copied-source changes.
- Chromium and WebKit each passed all 12 dedicated course flows on the built scratch app. At 1,280 px, the dependency figures appeared side by side in reading order. Verified the catalog and overview, direct-entry preparation and Next lesson for every unit, search, keyboard definition and figure dialog, answer revelation, assessment feedback, reload and completion, and Sources and capstone routes.
- Exercised keyboard transitions through the data and cutover labs and verified their actual route or reader state, supporting evidence table and shared reset.

### Mobile acceptance

- Chromium and WebKit at 320 px in both themes passed the lesson, figure, lab, reference, Sources and capstone routes. The paired diagrams stacked before then after. Phone touch emulation used Pixel 7 in Chromium and iPhone 13 in WebKit to select the notice case, run a rejected comparison and reset the lab.
- Reduced motion was enabled in these checks. The app stayed within the viewport, including expanded source and data disclosures.

### Adversarial UI testing

- At 320 and 1,280 px in light and dark themes, the gated flows passed with 200% root text. Checked divergent and missing records, equal counts with a stale value, incompatible rollback, missing retirement evidence, irreversible retirement, local overflow, focus, reset and uncaught errors. The table preserves its headings and outcome words at narrow widths. Focus and arrow keys scroll it in both Chromium and WebKit.
- The screenshot review caught wrapped comparison labels on small screens. The local table now scrolls independently of the page. WebKit needed explicit keyboard scrolling for the named region, which is covered by the browser test. Firefox did not reach the app. Its local Playwright browser exited with “Could not find profile folder” in both ordinary and isolated temporary directories.
