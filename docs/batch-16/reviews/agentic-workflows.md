# Batch 16 independent review — Agentic Design Patterns & Workflow Engineering

**Review status:** Independent AI technical, curriculum, visual-spec, and editorial review complete on Fieldbook HEAD `5505526fcda49bc4cdd3301d0e0861783ac05e88` (`t3/review-agentic-workflows-course`). **Human subject-matter expert approval outstanding.** Full catalog registration, `npm test`, `npm run build`, `npm run typecheck`, and Playwright browser matrix remain pending (this review worktree has no `node_modules`, and catalog registration / integrated browser validation are owned by integration).

- **Reviewed date:** 11 December 2026
- **Reviewer:** Gemini 4 Neon (independent review sub-agent)
- **Course reviewed:** **Agentic Design Patterns & Workflow Engineering** (`agentic-design-patterns-workflow-engineering`)
- **Reviewed scope (complete course):**
  - **29 lessons** across 3 groups and 6 units (6 unit introductions + 1 mid-unit bridge + 22 practice lessons) in [`foundations.js`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/foundations.js), [`coordination.js`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/coordination.js), [`evidence.js`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/evidence.js), [`reliability.js`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/reliability.js), [`verification.js`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/verification.js), and [`lesson.js`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/lesson.js).
  - **87 worked/scored items + 5 capstone criteria:** 22 worked examples, 22 revealable exercises, 22 lesson knowledge checks, 6 unit assessments (18 items), and 1 capstone (3 scored items + 5 self-review criteria) in [`assessments.js`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/assessments.js).
  - **Manifest, visuals, labs, models, glossary, sources, and examples:** [`course.js`](../../../src/courses/agentic-design-patterns-workflow-engineering/course.js), [`Illustration.jsx`](../../../src/courses/agentic-design-patterns-workflow-engineering/Illustration.jsx), [`Sources.jsx`](../../../src/courses/agentic-design-patterns-workflow-engineering/Sources.jsx), [`reference.js`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/reference.js), [`models.js`](../../../src/courses/agentic-design-patterns-workflow-engineering/labs/models.js), [`PatternLab.jsx`](../../../src/courses/agentic-design-patterns-workflow-engineering/labs/PatternLab.jsx), [`ContextLab.jsx`](../../../src/courses/agentic-design-patterns-workflow-engineering/labs/ContextLab.jsx), [`RecoveryLab.jsx`](../../../src/courses/agentic-design-patterns-workflow-engineering/labs/RecoveryLab.jsx), [`ReviewLab.jsx`](../../../src/courses/agentic-design-patterns-workflow-engineering/labs/ReviewLab.jsx), [`review.ts`](../../../src/courses/agentic-design-patterns-workflow-engineering/examples/review.ts), [`recover.py`](../../../src/courses/agentic-design-patterns-workflow-engineering/examples/recover.py), [`docs/agentic-design-patterns-workflow-engineering-course-plan.md`](../../agentic-design-patterns-workflow-engineering-course-plan.md), and [`docs/batch-16/visual-design.md`](../visual-design.md).

---

## Executive summary

All **29 lessons**, **22 worked examples**, **22 revealable exercises**, **43 scored assessment items**, and **both runnable examples (`review.ts`, `recover.py`)** are **technically accurate, mathematically consistent, cleanly prerequisite-ordered, and strictly defensive in scope**. Zero factual errors, zero arithmetic mistakes, and zero wrong answer keys were found across the 87 worked/scored items.

However, the course has **3 P1**, **4 P2**, and **3 P3** actionable findings that should be resolved before Batch 16 integration and publication:

| ID | Severity | Area | Exact location | Summary |
| --- | --- | --- | --- | --- |
| **AW-1** | **P1** | Tests & model guards | Missing `test/agentic-design-patterns-workflow-engineering.test.js`; `labs/models.js#L1-L63` | No course/model unit test file exists; exported model functions lack boundary guards (`workers <= 0`, negative durations/`NaN`, `0`-token passage selected when over budget, negative passage tokens, `integrationDecision` omits `target`/`action`). |
| **AW-2** | **P1** | Visual spec, labs & figures | `Illustration.jsx#L13-L73`; `labs/PatternLab.jsx`, `ContextLab.jsx`, `RecoveryLab.jsx`, `ReviewLab.jsx`; `content/foundations.js#L40` | Labs omit `.extra-lab` and `.lab-toggle` (44 px target-size violation on 8 checkboxes); 3 of 4 labs have no visual/SVG/chart and diverge heavily from `visual-design.md` §1 & §6; `state-transition-table` figure labels contradict lesson prose; arbitrary Row 1 dashing and tight 124 px SVG label widths across all 6 figures. |
| **AW-3** | **P1** | Rendered UX & Sources | `Sources.jsx#L3,L15` + course plan `#L11`; `content/lesson.js#L19,L31` | `Sources.jsx` embeds a broken relative file link (`../src/courses/.../advanced.js`) into browser Markdown; `lesson.js` duplicates `summary` into `outcome`, rendering the exact same sentence twice in every lesson header (29/29 lessons). |
| **AW-4** | **P2** | Preparation links | `course.js#L25-L27`; `content/*.js` | All 5 planned cross-course optional refresher links (verified present in `src/courses/`) are omitted from `overview.prerequisites` and from all 29 lessons' `relevance` fields. |
| **AW-5** | **P2** | Assessment hygiene | `content/foundations.js`, `coordination.js`, `evidence.js`, `reliability.js`, `verification.js`, `assessments.js` | Strong longest-choice bias: 15/22 (68.2%, 17/22 incl. ties) knowledge checks and 9/18 (50.0%, 11/18 incl. ties) unit items key the longest choice (up to `2.52×` ratio); capstone keys follow ascending `[0, 1, 2]`. |
| **AW-6** | **P2** | Provenance & plan drift | `content/lesson.js#L11-L13`; `course.js#L17`; course plan `#L23-L34,L93-L100` | Three lesson-cited sources (`blackboard`, `reconciliation`, `jitter`) are absent from the course plan's source inventory; `overview.minutes` (`470`) differs from sum of `lesson.minutes` (`365`, `+105 min`) without a recorded planning basis; figure assignments drift on 3 lessons; plan omits dedicated `Excluded topics` and `Symbol list` sections. |
| **AW-7** | **P2** | Glossary & equations | `content/reference.js#L1-L36`; `foundations.js`, `evidence.js`, `verification.js` | Glossary entry `Execution trace` matches **0 times** across all 29 lessons; recurring core terms (`Fixture`, `Token`, `Artifact`, `Handoff`, `Replay`, `Schema`, `Sandbox`) lack glossary entries; all equations use plain ASCII with zero KaTeX or `equationNotation`. |
| **AW-8** | **P3** | Plain English | `content/evidence.js#L75`; 11 lessons in `content/*.js`; `assessments.js#L21,L82` | `JSON` is not expanded at first use in `tool-contracts-and-mcp`; `ID`/`IDs` is used without spelling out *identifier(s)* in 11 lessons and 2 assessments. |
| **AW-9** | **P3** | Depth & optional fields | `content/lesson.js#L27-L43`; `content/reliability.js#L80` | Every practice lesson is locked to 1 exercise + 1 check with zero `labModelNote`, `applications`, `takeaways`, or `related` fields; `admission-and-resource-budgets` teaches separate input/output token pricing without a numeric worked example. |
| **AW-10** | **P3** | TypeScript example | `examples/review.ts#L4,L13` | `Approval` declares `action: 'integrate'`, but `review()` never checks `approval.action` at runtime (unlike `approval-and-isolation`'s action+target+revision rule). |

---

## P1 · Material defects blocking publication

### AW-1 · Missing course/model test suite and unguarded pure-JS model boundaries
- **Locations:**
  - Missing file: `test/agentic-design-patterns-workflow-engineering.test.js` (expected per [`docs/batch-16/preflight.md#L15`](../preflight.md#L15) and [`docs/course-agent-brief.md#L48,L112,L122-L127`](../../course-agent-brief.md#L48)).
  - Model code: [`src/courses/agentic-design-patterns-workflow-engineering/labs/models.js#L1-L63`](../../../src/courses/agentic-design-patterns-workflow-engineering/labs/models.js#L1-L63).
- **Reproducible witnesses (Node v26.14.0):**
  1. `comparePatterns({ sourceSeconds: 4, fixtureSeconds: 6, joinSeconds: 2, workers: 0 })` (`models.js#L1-L5`) returns `{ serial: 12, parallel: 12, saved: 0 }` instead of rejecting `workers < 1` (0 workers cannot finish in 12 s). Negative durations (`sourceSeconds: -2`) return `{ serial: 6, parallel: 8, saved: -2 }` (negative time saved!), and `NaN` propagates unchecked.
  2. `selectEvidence({ windowTokens: 400, reservedTokens: 900, passages: [{ id: 'empty', tokens: 0 }] })` (`models.js#L7-L21`) returns `{ available: 0, remaining: 0, overage: 500, selected: [{ id: 'empty', tokens: 0 }], withheld: [] }` — selecting a passage even when `overage > 0` (already over budget before evidence) because `available` is clamped to `0` and `0 > 0` is `false`. Passing `{ id: 'neg', tokens: -50 }` increases `remaining` from `500` to `550`.
  3. `recoverWrite` (`models.js#L24-L50`) hardcodes `'run-7:fixture'` / `'fixture-v4'` with no parameter-conflict check (unlike [`examples/recover.py#L4-L8`](../../../src/courses/agentic-design-patterns-workflow-engineering/examples/recover.py#L4-L8)) and no capped exponential-backoff/jitter calculation despite serving `idempotency-and-backoff`.
  4. `integrationDecision` (`models.js#L59-L63`) checks only `revision`, `verifiedRevision`, `approvedRevision`, and `testsPassed`, omitting `target` and `action` even though `approval-and-isolation` teaches binding approval to action, target, and revision (and [`examples/review.ts#L13`](../../../src/courses/agentic-design-patterns-workflow-engineering/examples/review.ts#L13) checks `target`).
- **Actionable repair:**
  - Add `test/agentic-design-patterns-workflow-engineering.test.js` verifying curriculum structure (unit intros, backward prerequisites, lab/figure coverage, reference `lessonId`s, source URLs), nominal and limiting witnesses for every function in `labs/models.js`, and execution/invariants of the curriculum examples.
  - Guard `comparePatterns` (require finite non-negative durations and `workers >= 1`), `selectEvidence` (require non-negative finite token counts and withhold all passages when `overage > 0`), and extend `integrationDecision` (or add an optional `target`/`approvedTarget` check) and backoff schedule helper so every quantitative model taught in the course has a tested pure-JS witness.

### AW-2 · Visual specification divergence, accessibility target-size gaps, and prose-vs-figure contradiction
- **Locations:**
  - [`src/courses/agentic-design-patterns-workflow-engineering/Illustration.jsx#L13-L73`](../../../src/courses/agentic-design-patterns-workflow-engineering/Illustration.jsx#L13-L73) vs [`content/foundations.js#L40`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/foundations.js#L40)
  - [`labs/PatternLab.jsx#L1-L42`](../../../src/courses/agentic-design-patterns-workflow-engineering/labs/PatternLab.jsx#L1-L42), [`labs/ContextLab.jsx#L1-L33`](../../../src/courses/agentic-design-patterns-workflow-engineering/labs/ContextLab.jsx#L1-L33), [`labs/RecoveryLab.jsx#L1-L33`](../../../src/courses/agentic-design-patterns-workflow-engineering/labs/RecoveryLab.jsx#L1-L33), [`labs/ReviewLab.jsx#L1-L23`](../../../src/courses/agentic-design-patterns-workflow-engineering/labs/ReviewLab.jsx#L1-L23)
  - Spec benchmark: [`docs/batch-16/visual-design.md#L23-L81,L387-L460`](../visual-design.md#L387-L460) and [`src/components/lab/plot-kit.css#L1-L20`](../../../src/components/lab/plot-kit.css#L1-L20)
- **Concrete defects:**
  1. **Touch-target and layout contract violations:** None of the four labs wraps its output in `<div className="extra-lab">` (`plot-kit.css#L1-L5`). Eight checkboxes across [`RecoveryLab.jsx#L20-L22,L27-L28`](../../../src/courses/agentic-design-patterns-workflow-engineering/labs/RecoveryLab.jsx#L20) and [`ReviewLab.jsx#L16-L18`](../../../src/courses/agentic-design-patterns-workflow-engineering/labs/ReviewLab.jsx#L16) use bare `<label><input type="checkbox" />` without `.lab-toggle` (`min-height: 44px`, `plot-kit.css#L15-L20`), failing the WCAG 2.2 / `visual-design.md#L72` minimum control height.
  2. **Three of four labs contain no visualization and omit core `visual-design.md` §6.2 features:**
     - `ContextLab.jsx` renders no stacked context-budget bar or multi-turn growth `<Axes>` plot (only 2 sliders, 3 metrics, and a 3-item `<ol>`).
     - `RecoveryLab.jsx` renders no checkpoint/retry state-machine SVG, no exponential backoff schedule, and bundles two unrelated scenarios (write recovery + provider fallback) without `labOptions` to focus the active lesson (`checkpoint-and-resume`, `idempotency-and-backoff`, `provider-fallback`).
     - `ReviewLab.jsx` renders no review-gate or OpenTelemetry span waterfall SVG, hardcodes `testsPassed: true` (`#L12`, making failed-test handling impossible to explore), and lacks a target/branch mismatch control.
     - `PatternLab.jsx` includes a `PlotKit` `<Axes>` Gantt chart, but: (a) schedule bars encode `Source check` / `Fixture check` / `Join` by color alone (`lime`, `teal`, `amber`) without bar labels or stroke/hatch cues (`visual-design.md#L58`, SC 1.4.1), (b) `yTicks={[1, 2, 3]}` (`#L28`) are unlabeled integers, (c) `xTicks={[0, 4, 8, 12, 16, 18]}` (`#L28`) omits explicit `compactXTicks`, and (d) `Request type` `<select>` does not affect the SVG timeline.
     - None of the four labs includes the mandatory epistemic framing banner separating deterministic observations, simplified model/stochastic assumptions, and engineering decisions ([`visual-design.md#L33`](../visual-design.md#L33), [`preflight.md#L13`](../preflight.md#L13)) or `<details>` data tables ([`visual-design.md#L76,L508`](../visual-design.md#L76)).
  3. **Prose-vs-figure mismatch in `state-transition-table`:** [`foundations.js#L40`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/foundations.js#L40) teaches `Waiting for file` → `Upload recorded` → `Ready to validate`, then `Valid result` → `Done` and `Invalid result` → `Needs correction`. [`Illustration.jsx#L17-L19`](../../../src/courses/agentic-design-patterns-workflow-engineering/Illustration.jsx#L17) instead draws `Ready to check`, `Passing test`, and `Failed test`.
  4. **Generic 3-box SVG template, arbitrary dashing, tight label widths, and missing null guard:** All 6 figures in `Illustration.jsx` share one 3-box-per-row template (`viewBox="0 0 420 ..."`). Line 63 hardcodes `strokeDasharray={index === 1 ? '4 2' : undefined}`, applying a dashed border to Row 1's middle box on *every* figure (`Passing test`, `Fixture result`, `Fixture v4`, `Read checkpoint`, `Approval`) even when Row 1 is not an agentic/optional path. Eight labels are 15–17 characters inside `width="124"` at `fontSize="13"` (`Propose a mapping`, `Check destination`, `Waiting for file`, `Needs correction`, `Committed result`, `Upload recorded`, `Previous worker`, `Read checkpoint`), risking edge collision on narrow screens. Line 57 (`const { title, caption, rows } = figures[lesson.id]`) lacks an `if (!figure) return null;` guard.
- **Actionable repair:**
  - Wrap all 4 labs in `<div className="extra-lab">`, add `className="lab-toggle"` to all checkboxes, add epistemic scope notes and `<details>` tables, and align lab visuals with `docs/batch-16/visual-design.md` §6.2 (or document any intentionally scoped subset in `visual-design.md` / the course plan). At minimum: add stacked budget bar SVG to `ContextLab`, add state/timeline SVG + `labOptions` focus to `RecoveryLab`, add `testsPassed` and target controls + gate/trace SVG to `ReviewLab`, and add non-color bar labels, named Y-axis lanes, and `compactXTicks` to `PatternLab`.
  - Fix `Illustration.jsx#L17-L19` to match `foundations.js#L40` (`Ready to validate`, `Valid result`, `Invalid result`), make dashed styling data-driven rather than `index === 1`, widen the `viewBox` to `560` (matching `visual-design.md#L67`) so 17-character labels have ample padding, and guard `figures[lesson.id]`.

### AW-3 · Broken relative file link in `Sources.jsx` and duplicate header text on all 29 lessons
- **Locations:**
  - [`src/courses/agentic-design-patterns-workflow-engineering/Sources.jsx#L3,L15`](../../../src/courses/agentic-design-patterns-workflow-engineering/Sources.jsx#L3) + [`docs/agentic-design-patterns-workflow-engineering-course-plan.md#L11`](../../agentic-design-patterns-workflow-engineering-course-plan.md#L11)
  - [`src/courses/agentic-design-patterns-workflow-engineering/content/lesson.js#L19,L31`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/lesson.js#L19) + [`src/app/Lesson.jsx#L120-L126`](../../../src/app/Lesson.jsx#L120-L126)
- **Witnesses:**
  1. `Sources.jsx#L15` passes the raw course plan markdown to `<SourceDocuments richMarkdown />` ([`LessonMarkdown.jsx#L82`](../../../src/components/lesson/LessonMarkdown.jsx#L82)). Course plan line 11 contains `[Tool contracts](../src/courses/generative-ai-agentic-systems/content/advanced.js)`, which renders in the browser at `#course/agentic-design-patterns-workflow-engineering/sources` as a broken `<a href="../src/courses/generative-ai-agentic-systems/content/advanced.js">` link (404 in the built bundle).
  2. `content/lesson.js#L19` sets `summary, outcome: summary` in `reading()`, and `#L31` sets `summary: outcome, outcome` in `practice()`. Because `Lesson.jsx#L120-L126` renders `<p><LessonText>{lesson.summary}</LessonText></p>` immediately followed by `<div className="lesson-outcome"><strong>Learning outcome</strong><LessonProse text={lesson.outcome} /></div>`, **all 29 lessons display the exact same sentence twice consecutively** in the page header.
- **Actionable repair:**
  - Replace the relative source-file link in course plan line 11 with either the Fieldbook hash route `#course/generative-ai-agentic-systems/tool-contracts` (or rewrite relative links inside `Sources.jsx`) so every link in `Sources` resolves in the built app.
  - In `content/lesson.js`, omit `outcome` when it merely duplicates `summary` (or author distinct summary vs. observable outcome text on practice lessons).

---

## P2 · Preparation links, assessment hygiene, provenance completeness, and glossary/equations

### AW-4 · All 5 planned cross-course optional refresher links are omitted from `course.js` and lesson `relevance`
- **Locations:** [`course.js#L25-L27`](../../../src/courses/agentic-design-patterns-workflow-engineering/course.js#L25-L27), `content/*.js` vs. [`docs/batch-16/preflight.md#L11`](../preflight.md#L11) and [`docs/agentic-design-patterns-workflow-engineering-course-plan.md#L7-L15`](../../agentic-design-patterns-workflow-engineering-course-plan.md#L7-L15).
- **Witness:** Direct filesystem inspection confirmed all 5 published target lessons exist in `src/courses/`:
  1. `generative-ai-agentic-systems` / `tool-contracts` (`content/advanced.js`)
  2. `software-architecture-system-design` / `state-and-invariants` (`content/foundations.js` / `applied.js`)
  3. `generative-ai-agentic-systems` / `ranking-and-retrieval` (`content/applied.js`)
  4. `distributed-systems` / `delivery-and-idempotency` (`content/data.js` / `operations.js`)
  5. `observability-reliability-engineering` / `traces-and-dependencies` (`content/applied.js`)
  Yet `course.js#L25-L27` includes only one unlinked `Required preparation` label (none of the 5 optional `courseId`/`lessonId` entries), and **0 of 29 lessons** provide point-of-use `relevance` refresher links.
- **Actionable repair:** Wire the 5 optional cross-course refresher entries in `course.js` `overview.prerequisites` (or coordinate with integration during registration) and add point-of-use `relevance` links (with `markdown: true` or prose notes) at the 5 first-use lessons (`who-decides-next`/`tool-contracts-and-mcp`, `state-transition-table`, `context-selection`, `what-survives-a-crash`/`idempotency-and-backoff`, and `trace-and-evaluate`). Also note Batch 18 `ai-evaluation-assurance-reliability` as *Further study* only if mentioned (never a prerequisite).

### AW-5 · Longest-choice length bias across scored items and ascending capstone key pattern
- **Locations:** Knowledge checks across `content/*.js`; unit assessments and capstone in [`content/assessments.js#L6-L85`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/assessments.js#L6-L85).
- **Witnesses (exact character lengths):**
  - Aggregate key positions are balanced (`KC: [7, 8, 7]`, `UA: [6, 6, 6]`, `Capstone: [1, 1, 1]`), though unit assessments repeat `[1, 2, 0]` on 3 of 6 units (`control`, `pattern`, `verification`), `[2, 0, 1]` on 2 (`coordination`, `evidence`), and the capstone uses ascending `[0, 1, 2]`.
  - **Longest-choice giveaway** ([`docs/course-agent-brief.md#L251`](../../course-agent-brief.md#L251): *"Keep choices similar in structure and length"*):
    - **Knowledge checks:** **15 / 22 (68.2%)** key the strictly longest choice (**17 / 22 = 77.3%** including ties). Seven items have max/min choice length ratio `≥ 1.71×` with the longest option correct:
      - `bounded-review-loop` ([`foundations.js#L126`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/foundations.js#L126)): `[27, 33, 68]` (`2.52×`, key `2`)
      - `untrusted-evidence` ([`verification.js#L47`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/verification.js#L47)): `[45, 69, 33]` (`2.09×`, key `1`)
      - `context-selection` ([`evidence.js#L28`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/evidence.js#L28)): `[23, 44, 36]` (`1.91×`, key `1`)
      - `orchestrator-and-supervisor` ([`coordination.js#L28`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/coordination.js#L28)): `[40, 76, 54]` (`1.90×`, key `1`)
      - `handoff-with-provenance` ([`evidence.js#L66`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/evidence.js#L66)): `[55, 30, 44]` (`1.83×`, key `0`)
      - `admission-and-resource-budgets` ([`reliability.js#L85`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/reliability.js#L85)): `[35, 44, 60]` (`1.71×`, key `2`)
      - `repository-workflow` ([`verification.js#L81`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/verification.js#L81)): `[60, 35, 51]` (`1.71×`, key `0`)
    - **Unit assessments:** **9 / 18 (50.0%)** strictly longest (**11 / 18 = 61.1%** including ties), notably `evidence/request-result` (`[47, 63, 36]`, `1.75×`, key `1`).
    - **Capstone:** **2 / 3 (66.7%)** strictly longest, keyed `[0, 1, 2]`.
- **Actionable repair:** Equalize distractor specificity and length on the 8 flagged items above (and rebalance remaining KCs so the longest option is correct roughly one-third of the time), and permute the capstone answer order out of `[0, 1, 2]`.

### AW-6 · Three uninventoried lesson sources and plan-to-code drift
- **Locations:** [`content/lesson.js#L11-L13`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/lesson.js#L11-L13), [`course.js#L17`](../../../src/courses/agentic-design-patterns-workflow-engineering/course.js#L17), [`docs/agentic-design-patterns-workflow-engineering-course-plan.md#L23-L34,L93-L100`](../../agentic-design-patterns-workflow-engineering-course-plan.md#L23-L34).
- **Witnesses:**
  1. **Missing plan inventory entries (`course-agent-brief.md#L245`):** Three sources cited in lessons are absent from the course plan's `Authoritative source inventory` (no recorded access date or topics-supported row):
     - `blackboard`: Penny Nii, *The Blackboard Model of Problem Solving*, AI Magazine 7(2), 1986 (`https://doi.org/10.1609/aimag.v7i2.537`) — used in `shared-work-board`.
     - `reconciliation`: Kubernetes, *Controllers, Control loops* (`https://kubernetes.io/docs/concepts/architecture/controller/`) — used in `events-and-reconciliation`.
     - `jitter`: AWS Builders' Library, *Timeouts, retries, and backoff with jitter* (`https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/`) — used in `idempotency-and-backoff`.
  2. **Visual/lab plan drift:** Plan line 98 assigns the Evidence flow figure to `carry-the-source` and `handoff-with-provenance`, but `handoff-with-provenance` sets `illustration: false`. Plan line 100 assigns the Review gate diagram and trace exercise to `make-the-run-reviewable`, `approval-and-isolation`, and `trace-and-evaluate`, but `trace-and-evaluate` has neither a figure nor a lab. Conversely, `what-survives-a-crash` has a figure in `Illustration.jsx` that is not listed in plan lines 93–100.
  3. **Unexplained study-time gap (`authoring.md#L164`):** Sum of `lesson.minutes` is `7 × 5 + 22 × 15 = 365 min`, whereas `course.js#L17` states `overview.minutes: 470` (`+105 min`). If the extra `105 min` accounts for 6 unit assessments (`6 × 10 min`) + capstone (`45 min`), record that planning basis explicitly in the course plan.
  4. **Missing template sections (`course-agent-brief.md#L173-L178,L216`):** Add a dedicated `Excluded topics` section (titles only + reasons, e.g., offensive prompt-injection exploitation, credential harvesting, physical robotics control) and a course-wide `Symbol list` if equations are typeset.
- **Actionable repair:** Add the 3 missing sources with inspection dates/scope to the course plan, reconcile the figure/lab table against actual lesson placements (and give `trace-and-evaluate` a trace lab or figure), document the `365 + 105 = 470 min` basis, and add `Excluded topics`.

### AW-7 · Dead glossary entry (`Execution trace`), missing core terms, and zero KaTeX / `equationNotation`
- **Locations:** [`content/reference.js#L1-L36`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/reference.js#L1-L36); quantitative lessons (`parallel-join`, `context-selection`, `artifact-verification`, `trace-and-evaluate`).
- **Witnesses:**
  1. `['Execution trace']` ([`reference.js#L21`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/reference.js#L21)) has **0 matches** across all 29 lessons (`trace-and-evaluate` uses `trace` / `A trace`, never `execution trace`).
  2. Recurring core domain terms defined in lessons are absent from `glossary`: `Fixture` (55 occurrences across lessons), `Token` (15), `Artifact` (9), `Handoff` (7), `Replay` / `Deterministic replay` (3), `Schema` (3), and `Sandbox` (1, central to Unit 6). Plural aliases (`checkpoints`, `spans`, `idempotency keys`, `tool contracts`) are also missing, reducing tooltip coverage.
  3. All formulas in lessons and in [`reference.js#L32-L36`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/reference.js#L32-L36) (`Elapsed seconds = max(...)`, `Evidence tokens = window tokens − ...`, `Correct completion rate = ...`) are plain ASCII with **zero KaTeX math (`\\( ... \\)` / `\\[ ... \\]`)** and **zero `equationNotation`**. While valid JavaScript, using KaTeX + `equationNotation` for the course's core scheduling, context-budget, backoff, mean, and all-task-rate formulas aligns with [`docs/authoring.md#L99,L103`](../../authoring.md#L99) and [`docs/course-agent-brief.md#L214-L216`](../../course-agent-brief.md#L214-L216).
- **Actionable repair:** Add `'trace'` (or rename/use `execution trace` in `trace-and-evaluate` — careful with `'trace'` as a verb in other lessons, so prefer using `'execution trace'` in `trace-and-evaluate` or limiting alias to `'execution trace'` + updating prose), add glossary entries for `Artifact`, `Handoff`, `Fixture`, `Token`, `Deterministic replay`, `Schema`, and `Sandbox` plus safe plural aliases, and typeset core equations in KaTeX with matching `equationNotation`.

---

## P3 · Plain-English hygiene, depth polish, and example parity

### AW-8 · Unexpanded abbreviations at first use (`docs/course-expectations.md#L13`)
- **Locations:**
  - `JSON` without *JavaScript Object Notation*: `tool-contracts-and-mcp` ([`evidence.js#L75`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/evidence.js#L75)) and course plan `#L3`. *(Good: `Model Context Protocol (MCP)` is properly expanded at first use in [`evidence.js#L78`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/evidence.js#L78).)*
  - `ID` / `IDs` without *identifier(s)* at first use in 11 lessons: `workflow-or-agent` (`foundations.js#L27`), `state-transition-table` (`foundations.js#L41`), `bounded-agent-loop` (`foundations.js#L58`), `bounded-review-loop` (`foundations.js#L125`), `events-and-reconciliation` (`coordination.js#L73`), `carry-the-source` (`evidence.js#L9`), `context-selection` (`evidence.js#L23-L24,L28`), `memory-and-compression` (`evidence.js#L41,L46`), `tool-contracts-and-mcp` (`evidence.js#L81-L82`), `checkpoint-and-resume` (`reliability.js#L22,L26`), `untrusted-evidence` (`verification.js#L41`), plus `assessments.js#L21,L82`.
- **Actionable repair:** Spell out *JavaScript Object Notation (JSON)* on first use in `tool-contracts-and-mcp`, and spell out *identifier (ID)* on first use in lessons (or replace `ID` with `identifier` in prose where plain English reads even more cleanly).

### AW-9 · Rigid 1-exercise lesson template, missing optional depth fields, and unworked token-pricing concept
- **Locations:** [`content/lesson.js#L27-L43`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/lesson.js#L27-L43); [`content/reliability.js#L80-L84`](../../../src/courses/agentic-design-patterns-workflow-engineering/content/reliability.js#L80-L84).
- **Observation:** Every practice lesson uses `practice()` with exactly 3 short concepts, 1 worked example, 1 revealable exercise, and 1 knowledge check — and **0** lessons supply `labModelNote`, `applications`, `takeaways`, or `related`. In particular:
  - Where one lab serves 2–3 lessons (`pattern-comparison`, `context-selection`, `recovery-and-fallback`), adding a lesson-specific `labModelNote` (`authoring.md#L194`) helps connect the shared lab's limits to that lesson's specific concept.
  - In `admission-and-resource-budgets` (`reliability.js#L80`), Concept 2 teaches multiplying separate input and output token counts by distinct unit rates, but both the worked example (`#L83`) and exercise (`#L84`) use flat cent reservations (`3 c`, `4 c`). Adding a second exercise with concrete input/output token pricing would reinforce Concept 2 directly.
- **Actionable repair:** Consider adding lesson-specific `labModelNote` entries on the 8 lab lessons and a second calculation/misconception exercise on quantitative engineering lessons (`parallel-join`, `context-selection`, `idempotency-and-backoff`, `admission-and-resource-budgets`, `trace-and-evaluate`).

### AW-10 · `examples/review.ts` declares `approval.action` without checking it in `review()`
- **Location:** [`src/courses/agentic-design-patterns-workflow-engineering/examples/review.ts#L4,L6-L15`](../../../src/courses/agentic-design-patterns-workflow-engineering/examples/review.ts#L4-L15).
- **Observation:** `Approval` includes `action: 'integrate'`, and `approval-and-isolation` (`verification.js#L18,L22,L28`) teaches checking **action, target, and revision** at the execution boundary, yet `review(revision, target, evidence, approval)` never checks `approval.action`.
- **Actionable repair:** Add `action: string` (or `'integrate' | 'preview'`) to `review()` and verify `approval.action !== action` with a fourth assertion confirming a wrong-action approval returns `'approve'`.

---

## Independent verification ledger

### 1. Curriculum alignment & defensive scope
- **Two-source curriculum alignment:** Verified against both benchmarks in [`docs/agentic-design-patterns-workflow-engineering-course-plan.md#L37-L54`](../../agentic-design-patterns-workflow-engineering-course-plan.md#L37-L54):
  - **UC Berkeley CS 194/294-196 (Fall 2024):** All 8 syllabus topic bands have explicit, justified destinations (model training deferred to Generative AI, embodied robotics to Robotics, statistical assurance to Batch 18 AI Evaluation; reasoning/planning, assistants, tools/SWE, enterprise workflows, multi-agent, and safety/observability all mapped to implemented lessons).
  - **Hugging Face Agents Course (Units 0–4 + bonus):** All 5 blocks are mapped cleanly (product-specific framework setup, function-calling fine-tuning, and game agents explicitly deferred).
- **Sequence & prerequisite hygiene:** All 6 units open with an `intro: true` explanation-only reading (`questions: []`, 5 min). The mid-unit bridge `state-transition-table` precedes `bounded-agent-loop`. Every unit's first practice lesson lists its unit introduction in `prerequisites`. All 29 lessons have strictly backward, acyclic prerequisites.
- **Defensive-only scope:** Inspected all 29 lessons, 4 labs, 6 unit assessments, capstone, and both code examples. **Zero offensive uplift**, zero real exploit/jailbreak payloads, zero credential handling, and zero live network/model calls. `untrusted-evidence` and `tool-contracts-and-mcp` strictly teach data/instruction separation, least privilege, sandboxing, untrusted MCP tool annotations (matching MCP 2025-11-25 Tools spec), and host-boundary authorization enforcement using benign watershed software fixtures.

### 2. Independent technical model witnesses (`labs/models.js`)

All 5 exported functions were exercised directly in Node v26.14.0 against independent analytical calculations and boundary/degenerate inputs:

| Function | Case | Inputs | Independent expected | Observed output | Status |
| --- | --- | --- | --- | --- | --- |
| `comparePatterns` | Nominal (`parallel-join` example) | `4, 6, 2, w=2` | `serial=12, parallel=8, saved=4` | `{ serial: 12, parallel: 8, saved: 4 }` | Pass |
| `comparePatterns` | Single-worker limit | `4, 6, 2, w=1` | `serial=12, parallel=12, saved=0` | `{ serial: 12, parallel: 12, saved: 0 }` | Pass |
| `comparePatterns` | Exercise witness | `3, 11, 2, w=2` | `serial=16, parallel=13, saved=3` | `{ serial: 16, parallel: 13, saved: 3 }` | Pass |
| `comparePatterns` | Zero-worker degenerate | `4, 6, 2, w=0` | Guard/error (`workers >= 1`) | `{ serial: 12, parallel: 12, saved: 0 }` | **Gap (AW-1)** |
| `comparePatterns` | Negative duration / `NaN` | `-2, 6, 2, w=2` / `NaN` | Guard/error | `saved: -2` / `NaN` | **Gap (AW-1)** |
| `selectEvidence` | Nominal (`context-selection` example) | `W=1000, res=500`, `[310, 190, 80]` | `avail=500, rem=0, over=0`, sel `[spec, test]` | Exact match | Pass |
| `selectEvidence` | Exercise & `labPrompt` witness | `W=1000, res=580`, `[310, 190, 80]` | `avail=420, rem=30`, sel `[spec, hist]`, withheld `[test]` | Exact match | Pass |
| `selectEvidence` | `memory-and-compression` `labPrompt` | `W=800, res=500`, `[310, 190, 80]` | `avail=300, rem=30`, sel `[test, hist]`, withheld `[spec]` | Exact match | Pass |
| `selectEvidence` | Plan 501-token boundary witness | `W=1000, res=500`, `[501]` | `avail=500, rem=500`, sel `[]`, withheld `[501]` | Exact match | Pass |
| `selectEvidence` | Over-budget (`W < res`) | `W=400, res=900`, `[310, 190, 80]` | `avail=0, rem=0, over=500`, sel `[]`, withheld all 3 | Exact match | Pass |
| `selectEvidence` | Over-budget + 0-token item | `W=400, res=900`, `[0]` | Withheld when `overage > 0` | `selected: ['empty']` | **Gap (AW-1)** |
| `selectEvidence` | Negative passage tokens | `W=1000, res=500`, `[-50]` | Guard/error | `remaining: 550` | **Gap (AW-1)** |
| `recoverWrite` | All 8 boolean combinations | `lost × stable × retry` | Nominal `1/1 Complete`; lost+no-retry `1/1 Held`; lost+retry+stable `2/1 Complete`; lost+retry+unstable `2/2 Duplicate effect` | All 8 exact match | Pass |
| `chooseProvider` | Nominal / outage / localOnly / tight budget | 3 fixture providers; `budget=5, 3, 1, -1`; `[]` | Primary up → `Local`; down+remote ok → `Hosted`; down+localOnly → `null`; `budget=3` → `null`; no-tools+local+`1` → `Drafting`; `-1` / `[]` → `null` | All 7 exact match | Pass |
| `integrationDecision` | All revision/pass/approval combos | `rev ∈ {A,B} × ver × app × pass` | Unverified or failed → `'Test this revision'`; verified+unapproved → `'Request approval...'`; all match+pass → `'Ready for integration'` | Exact match (note `target`/`action` omitted: **AW-1**) | Partial |

### 3. Lesson-by-lesson plain-English, calculation, and assessment coverage (29 / 29 lessons)

Every lesson was read in full with only its stated preparation, and every worked example (22), exercise (22), knowledge check (22), unit assessment (18), and capstone item (3 + 5 criteria) was independently checked:

| Unit | Lessons verified (29 total) | Worked/scored arithmetic & key checks | Notable per-lesson notes |
| --- | --- | --- | --- |
| **1 · Who decides the next step?** | `who-decides-next` (intro), `workflow-or-agent`, `state-transition-table` (bridge), `bounded-agent-loop` | `1,000 mm/m`; 3-attempt stop at 2; 4-attempt cap; 2 KCs + 3 UA items all valid | `state-transition-table` prose vs. figure mismatch (**AW-2**); unexpanded `ID`/`IDs` (**AW-8**) |
| **2 · Choose an execution pattern** | `separate-the-work` (intro), `chains-and-routes`, `parallel-join`, `bounded-review-loop` | `12+6+2=20`; `4+6+2=12 s` vs `max(4,6)+2=8 s`; `3+11+2=16 s` vs `13 s` (`3 s` saved); `max(2,9)+1=10 s`; `max(5,8)+3=11 s`; `23/24` intervals; 3 KCs + 3 UA items all valid | Plain-ASCII math (**AW-7**); `bounded-review-loop` KC `2.52×` length ratio (**AW-5**); `PatternLab` non-color/axis issues (**AW-2**) |
| **3 · Coordinate contributors** | `assign-the-parts` (intro), `orchestrator-and-supervisor`, `planner-executor`, `shared-work-board`, `events-and-reconciliation` | 3-node cycle detection; CAS rev 7→8 / rev 11→12 conflict; duplicate `E17` & rev 6 vs 8 reconciliation; 4 KCs + 3 UA items all valid | `blackboard` and `reconciliation` sources missing from plan (**AW-6**); `orchestrator-and-supervisor` KC `1.90×` length ratio (**AW-5**) |
| **4 · Pass evidence across boundaries** | `carry-the-source` (intro), `context-selection`, `memory-and-compression`, `handoff-with-provenance`, `tool-contracts-and-mcp` | `1000-100-100-300=500` (`310+190=500`); `1000-100-100-380=420` (`110` left); `600-100-200=300` (`160+140=300` vs `310`); 4 KCs + 3 UA items all valid | `JSON` unexpanded (**AW-8**); `handoff-with-provenance` lacks planned figure (**AW-6**); `ContextLab` has no chart (**AW-2**); 2 KC + 1 UA length bias (**AW-5**) |
| **5 · Recover an interrupted run** | `what-survives-a-crash` (intro), `checkpoint-and-resume`, `idempotency-and-backoff`, `provider-fallback`, `admission-and-resource-budgets` | Backoff `2+4+5=11 s` + `4×3=12 s` = `23 s > 20 s`; capped 3rd wait `min(4,3)=3 s`; budget `9 c` (`4+3=7 c`, `2 c` left), `7 c` (`1` of `2×4 c`), `6 c` (`1` of `2×4 c`); 4 KCs + 3 UA items all valid | `jitter` source missing from plan (**AW-6**); `RecoveryLab` checkbox targets + no SVG (**AW-2**); Concept 2 token-rate pricing unworked (**AW-9**) |
| **6 · Verify before integration** | `make-the-run-reviewable` (intro), `approval-and-isolation`, `untrusted-evidence`, `artifact-verification`, `repository-workflow`, `trace-and-evaluate` | Mean `(2+0)/2=1 mm` (wrong `0.67 mm`), `(6+0+3)/3=3 mm`, `(2+6)/2=4 mm` (wrong `2.67 mm`); rates `7/10`, `8/10`, `6/8=75%`, `9/12=75%` (wrong `90%`); 5 KCs + 3 UA items + 3 capstone items + 5 criteria all valid | `trace-and-evaluate` lacks planned figure/lab (**AW-6**); `Execution trace` 0 glossary matches (**AW-7**); `ReviewLab` hardcoded `testsPassed: true` + no SVG (**AW-2**); 2 KC length bias + capstone `[0,1,2]` (**AW-5**) |

### 4. Reproducible TypeScript and Python examples
- **`examples/review.ts`:** Executed with `node src/courses/agentic-design-patterns-workflow-engineering/examples/review.ts` (Node v26.14.0) **and** copied standalone outside the repo (`package.json`-free `/tmp` directory) to confirm `Sources.jsx#L23`'s standalone instruction (`node review.ts` on Node 24+). Both exited `0` with `All three revision and target checks passed.` (Minor runtime `action` check gap noted in **AW-10**.)
- **`examples/recover.py`:** Executed with `python3 src/courses/agentic-design-patterns-workflow-engineering/examples/recover.py` (Python 3.15.2). Exited `0` with `Recovered one write and rejected a conflicting retry.` Confirms idempotent duplicate write (`len(destination) == 1`) and parameter-mismatch `ValueError`.

---

## Tests exercised vs. checks pending

### Exercised in this independent review
- Direct Node v26.14.0 ESM import and structural audit of all pure-JS course content, assessments, reference/glossary, and lab model modules.
- Independent nominal and limit/boundary witness testing of all 5 exported functions in `labs/models.js` (25+ test probes).
- Manual + scripted verification of all 29 lessons, 22 worked examples, 22 revealable exercises, 43 scored items, 5 capstone criteria, 21 glossary entries, 6 static figure definitions, and 4 lab components.
- Direct execution of `examples/review.ts` (in-repo and standalone outside `package.json`) and `examples/recover.py` (Python 3.15.2).

### Pending checks (integration / author follow-up)
1. **Course & model unit test suite:** Author and run `test/agentic-design-patterns-workflow-engineering.test.js` via `npm test`.
2. **Catalog registration & shared validation:** Register course in `src/courses.js`, remove planned stub from `src/catalog/planned.js`, run `npm run catalog:index`, `npm test` (including `test/catalog.test.js` and Batch 16 integration tests), `npm run typecheck` (`tsc --noEmit`), and `npm run build`.
3. **Browser & accessibility acceptance (`npm run test:browser`):** Verify 320 px and 1,280 px viewports, Field Paper light and Blueprint Dark themes, `fontSize: 200%`, `reducedMotion: 'reduce'`, 44 px checkbox targets, `Home`/`End` slider sweeps, `Expand diagram` on all 6 figures, glossary tooltips + Escape dismissal, `Sources` download links and hash routes, and progress/score persistence on a frozen build.
4. **Live URL & human SME verification:** Confirm external `https://` source URLs resolve cleanly and obtain human subject-matter expert sign-off.

## Integration disposition

Codex applied these changes after the independent review of `5505526`. The review document records the original snapshot. Results below describe the revised candidate.

| Finding | Resolution |
| --- | --- |
| AW-1 | Added focused tests for models and the planned sequence. The model rejects invalid times, counts and probabilities. The context path withholds evidence if required reservations exceed the window. Recovery shows a timed retry and rejects a new fixture under the same key. Integration checks the requested target and approved action. |
| AW-2 | Applied shared lab layout and touch targets. Added a context-use meter, recovery event stepper, trace waterfall, and explicit simulated outcomes. The schedule names work segments by letter and colour. Test failures and target changes can hold the revision. Aligned the state figure with lesson terminology and limited dashed encoding to the variable path. |
| AW-3 | Removed duplicate header sentences. Kept repo file references in the source plan for maintainers and removed their links from the browser rendering. Both downloadable examples retain their independent sources. |
| AW-4 | Added published preparation routes at the point of use for tool calls, state, retrieval, duplicate handling and traces. The catalog overview also includes the links when registered. |
| AW-5 | Reworked close alternatives and distributed keyed positions in the capstone before publication. |
| AW-6 | Added the three inspected sources to the inventory, reconciled figure placements, gave a 470-minute planning basis, and documented symbols and scope boundaries. |
| AW-7 | Added the missing terminology and a typeset schedule equation with its variable definitions. The trace lesson introduces the same term used in the glossary. |
| AW-8 | Expanded JavaScript Object Notation at first use and used “identifier” in lesson prose and questions. |
| AW-9 | Added the retry reservation and token price example, follow-up application and review prompts, and taught the assumptions behind the independent-round model. |
| AW-10 | The TypeScript example now checks the requested action at runtime along with target and revision. It passes all four witnesses and standalone strict type checking. |

The registered course has three groups, six units, 29 lessons, six static figures, four labs across 11 lesson placements, and 29 scored assessments with 43 items. All seven focused Node tests passed. The production candidate passed all 14 focused checks in Chromium and all 14 in WebKit, covering catalog and preparation routes, lesson order, search, scores, completion, source downloads, 320 px and 1,280 px layouts, both themes, keyboard, touch emulation and reset. The automated axe check found no WCAG 2.2 A or AA violations at the 44 lab placements across four viewport and theme combinations. Playwright’s Firefox process exited before loading a page with “Could not find profile folder,” including when given an explicit disposable profile.

The isolated registration preserved all 75 baseline courses, 1,964 lesson IDs, 1,521 assessment records and 2,993 bookmark destinations in the catalog replay. The batch report will record the frozen five-course integration pass separately.

The verification run also checked label geometry in all six diagrams at 320 px in both themes. The labels wrap within the diagram nodes. The integration build and type check passed, along with four account and learning-path browser cases and three runtime smoke checks. The complete batch regression will use the registered five-course snapshot.

## Execution pattern labs follow-up

### Maintainability review

Reviewed all three practice lessons in *Choose an execution pattern* against the opening reading, worked examples and assessment. The original request selector changed a readout beside an unrelated timeline. The review controls were inside a disclosure below that timeline. Each lesson now pairs its prompt with its own question and controls. The [course plan](../../agentic-design-patterns-workflow-engineering-course-plan.md#planned-visuals-labs-and-verification) records the starting cases and what to change. Course, lesson and assessment IDs stay the same.

The course now has six lazy labs across the same 11 lesson placements. The router gets its choices and branches from one list. The schedule and review charts use the same calculations as their readouts. The shared data table uses Fieldbook’s existing keyboard scrolling handler.

### Desktop acceptance

In Chromium at 1280 px in both themes, used the dropdowns and keyboard to follow all three routes and stop the report before formatting. With two workers the join began at 6 s and the report finished at 8 s. With one worker the join began at 10 s and the report finished at 12 s. At a 60% pass chance, reducing the cap from three rounds to one changed success from 93.6% to 60% and average rounds from 1.56 to 1.00. Reset restored each starting case.

### Mobile acceptance

In Chromium with touch emulation at 375 and 320 px in both themes, checked the stacked route and chain, schedule lanes and review bars. Changed controls, tapped Reset and checked that the page stayed within the screen. On the production build at 320 and 1280 px, lesson completion survived reset and reload. Next lesson led through the three labs to the unit assessment.

### Adversarial UI testing

At 320 px the router label, tied finish and review percentages initially clipped, and a cap label overlapped the next row. Shorter labels and two-line review rows fixed these problems. A Chromium sweep of all 138 input combinations at each of six widths from 320 to 1280 px found no clipped or overlapping SVG labels. Checked missing and rejected units, simultaneous finishes, one worker, zero and certain pass chances, and a 95% chance over five rounds. The last case retains the small chance of failure. Tested 200% text and keyboard scrolling in wide data tables, including the archive request and overload labs that use the same table. The [browser tests](../../../browser/agentic-design-patterns-workflow-engineering.spec.js) and [model tests](../../../test/agentic-design-patterns-workflow-engineering.test.js) cover the lesson examples and boundary cases.
