# Batch 16 independent review — Space Mission Operations & Ground Systems

## Integration disposition

The revision at `6b844840` fixes all ten request bars and separates overlapping unserved requests. It aligns the recorder lesson with net-flow accounting and gives the 34 practice lessons distinct outcomes. It clarifies captions, data validity, link limits and observation times. It adds the missing preparatory links and expands first-use terms. The assessment keys occur 24 times in each position. The score revision refreshes any recorded results for this candidate while retaining progress and resume state. [Course plan](../../space-mission-operations-ground-systems-course-plan.md#review-record)

**Review status:** Independent AI technical, mathematical, curriculum, visual-spec, and editorial review complete on Fieldbook HEAD `3859697109e8e44b9945db4150121079ab1a24d5` (`t3/review-space-mission-operations`, matching `course/batch-16`). **Human subject-matter expert approval outstanding.** Full catalog registration (`src/courses.js`), integrated `npm test`, `npm run build`, and combined Batch 16 Playwright acceptance remain owned by integration (this review worktree has no `node_modules`; all 11 pure-model tests in `test/space-mission-operations-ground-systems-models.test.js` pass under Node `v26.14.0`).

- **Reviewed date:** 11 December 2026
- **Reviewer:** Gemini 4 Neon (independent review sub-agent)
- **Course reviewed:** **Space Mission Operations & Ground Systems** (`space-mission-operations-ground-systems`)
- **Reviewed scope (complete course):**
  - **45 lessons** across 5 groups and 11 units (11 explanation-only unit introductions + 34 practice lessons, 925 editorial study minutes) in [`foundations.js`](../../../src/courses/space-mission-operations-ground-systems/content/foundations.js), [`planning.js`](../../../src/courses/space-mission-operations-ground-systems/content/planning.js), [`data.js`](../../../src/courses/space-mission-operations-ground-systems/content/data.js), [`health.js`](../../../src/courses/space-mission-operations-ground-systems/content/health.js), [`operations.js`](../../../src/courses/space-mission-operations-ground-systems/content/operations.js), [`lesson.js`](../../../src/courses/space-mission-operations-ground-systems/content/lesson.js), and [`citations.js`](../../../src/courses/space-mission-operations-ground-systems/content/citations.js).
  - **174 worked/scored items + 6 capstone criteria:** 34 worked examples, 68 revealable practice exercises with worked answers, 34 lesson knowledge checks, 11 unit reviews (34 items), and 1 capstone (4 scored items + 5-part lab project + 6 self-review criteria) in [`capstone.js`](../../../src/courses/space-mission-operations-ground-systems/content/capstone.js).
  - **Manifest, 15 static figures, 11 interactive labs, pure models, glossary/reference, sources, plan, and tests:** [`course.js`](../../../src/courses/space-mission-operations-ground-systems/course.js), [`Illustration.jsx`](../../../src/courses/space-mission-operations-ground-systems/Illustration.jsx), [`Sources.jsx`](../../../src/courses/space-mission-operations-ground-systems/Sources.jsx), [`reference.js`](../../../src/courses/space-mission-operations-ground-systems/content/reference.js), [`models.js`](../../../src/courses/space-mission-operations-ground-systems/labs/models.js) (582 lines), [`LabParts.jsx`](../../../src/courses/space-mission-operations-ground-systems/labs/LabParts.jsx), [`OrbitLabs.jsx`](../../../src/courses/space-mission-operations-ground-systems/labs/OrbitLabs.jsx), [`PlanningLabs.jsx`](../../../src/courses/space-mission-operations-ground-systems/labs/PlanningLabs.jsx), [`EvidenceLabs.jsx`](../../../src/courses/space-mission-operations-ground-systems/labs/EvidenceLabs.jsx), [`operations-labs.css`](../../../src/courses/space-mission-operations-ground-systems/labs/operations-labs.css), [`docs/space-mission-operations-ground-systems-course-plan.md`](../../space-mission-operations-ground-systems-course-plan.md), [`test/space-mission-operations-ground-systems-models.test.js`](../../../test/space-mission-operations-ground-systems-models.test.js), and [`test/space-mission-operations-ground-systems-course.test.js`](../../../test/space-mission-operations-ground-systems-course.test.js).
  - **Guiding baselines:** [`AGENTS.md`](../../../AGENTS.md), [`docs/course-agent-brief.md`](../../course-agent-brief.md), [`docs/course-expectations.md`](../../course-expectations.md), [`docs/batch-16/visual-design.md`](../visual-design.md), [`docs/batch-16/verification.md`](../verification.md), and the early pure-model review [`docs/batch-16/reviews/space-and-edge-models.md`](space-and-edge-models.md).

---

## Executive summary

The **Larkspur Operations** curriculum is **technically strong, cleanly prerequisite-ordered, well-sourced against public civilian standards (ECSS, CCSDS, NASA, IADC, IERS, NGA WGS-84), and strictly defensive/civilian in scope**. Every worked example and practice calculation across all 45 lessons checks out mathematically, all 14 citation URLs match the course plan's source inventory, all 18 overview and lesson refresher links resolve to published Fieldbook lessons, and the visual/CSS system adheres closely to `visual-design.md` §1 (zero hardcoded theme hex values, zero animation loops, consistent epistemic separation via `Scope` banners and `Observed`/`Model`/`Decision` labels, 44 px control targets, keyboard-scrollable ledgers, and responsive axes).

Commit `c1d8d095` cleanly resolved the two P1 pure-model findings (`MO-1` trend pivoting and `MO-2` battery/energy bounds, efficiency, and wrap), `XC-1` Course-1 disambiguation, and the `MO-3` code fixes in `models.js`. However, full-course independent review identified **3 P1**, **4 P2**, and **2 P3** actionable discrepancies that should be fixed before Batch 16 publication:

| ID | Severity | Area | Exact location | Summary |
| --- | --- | --- | --- | --- |
| **SMO-1** | **P1** | Interactive lab rendering (`ScheduleLab`) | [`labs/PlanningLabs.jsx#L9,L28-L33`](../../../src/courses/space-mission-operations-ground-systems/labs/PlanningLabs.jsx#L28-L33); [`labs/models.js#L198-L204`](../../../src/courses/space-mission-operations-ground-systems/labs/models.js#L198-L204) | `SchedulePlot` filters `request.station === id` (`'highmoor'`), but `scheduleRequests` stores capitalized station names (`'Highmoor'`). **0 of 10 request bars render** — the entire Gantt chart is blank. |
| **SMO-2** | **P1** | Prose vs. model contradiction (recorder) | [`content/planning.js#L94`](../../../src/courses/space-mission-operations-ground-systems/content/planning.js#L94) vs. [`labs/models.js#L276-L282`](../../../src/courses/space-mission-operations-ground-systems/labs/models.js#L276-L282) | `onboard-storage-and-downlink` still teaches that the model *"discards the excess, then drains any available data"*, whereas `c1d8d095` changed `recorderTimeline` to drain before capping excess (net-flow semantics). |
| **SMO-3** | **P1** | Rendered lesson header UX | [`content/lesson.js#L28`](../../../src/courses/space-mission-operations-ground-systems/content/lesson.js#L28); [`src/app/Lesson.jsx#L120-L126`](../../../src/app/Lesson.jsx#L120-L126) | `practice()` sets `outcome: summary`, causing **all 34 practice lessons** to render the exact same sentence twice consecutively in the header. |
| **SMO-4** | **P2** | Static figure SVG overflow & legend drift | [`Illustration.jsx#L12,L58,L92,L139,L153-L155`](../../../src/courses/space-mission-operations-ground-systems/Illustration.jsx#L92); [`labs/OrbitLabs.jsx#L141`](../../../src/courses/space-mission-operations-ground-systems/labs/OrbitLabs.jsx#L141) | `fontSize="16"` monospace (~9.6 px/char) overflows SVG box borders in `ccsds-orientation` (`"6-octet packet header"` in `w=185`), all 3 Row-2 boxes of `ground-stations-and-networks` (`w=120`), and `"Operations plan"` (`w=142`). `ContactWindowsLab`'s legend lists an unplotted `--chart-warning` series. |
| **SMO-5** | **P2** | Scored assessment length & key bias | All 34 KCs, 34 unit reviews (`content/*.js`), 4 capstone items (`capstone.js`) | **51 / 72 (70.8%)** scored items key the strictly longest choice (**58 / 72 = 80.6%** incl. ties; ratios up to `3.10×`). Knowledge check answer keys skew heavily to option B (`[9, 21, 4]` = `61.8%` index 1). |
| **SMO-6** | **P2** | Residual `MO-4` model limits & guards | [`labs/models.js#L24,L155,L165-L171,L209,L237,L353,L514`](../../../src/courses/space-mission-operations-ground-systems/labs/models.js#L165-L171); [`labs/OrbitLabs.jsx#L216`](../../../src/courses/space-mission-operations-ground-systems/labs/OrbitLabs.jsx#L216); [`labs/EvidenceLabs.jsx#L72-L73`](../../../src/courses/space-mission-operations-ground-systems/labs/EvidenceLabs.jsx#L72-L73) | `supportedRate` (`'adaptive'`) keeps constant `Eb/N0 = 4.4 dB` with no closure cutoff (`usableS === geometricS`, unstated in `PassLinkLab` caption); missing guards on `orbitalPeriod`, `freeSpaceLoss`, `requestsConflict`, `scheduleStations`, and `fitTrend(days: NaN)`; `spilledWh` vs. `unservedWh` side-of-battery unit asymmetry; `PacketLab` caption omits `reordered` branch. |
| **SMO-7** | **P2** | Preparation-link plan alignment | [`docs/space-mission-operations-ground-systems-course-plan.md#L65,L67,L71,L74`](../../space-mission-operations-ground-systems-course-plan.md#L65) vs. `content/*.js` | Three planned optional refreshers that exist in `src/courses/` (`resource-scheduling`, `burn-and-alerting`, `describing-an-orbit`) are omitted from lesson `relevance`, and `least-squares` is linked on `telemetry-trending` rather than its first use at `time-systems-and-correlation`. |
| **SMO-8** | **P3** | Plain English & glossary | [`content/reference.js#L41`](../../../src/courses/space-mission-operations-ground-systems/content/reference.js#L41); [`content/foundations.js#L69,L103,L105`](../../../src/courses/space-mission-operations-ground-systems/content/foundations.js#L69); [`content/data.js#L164`](../../../src/courses/space-mission-operations-ground-systems/content/data.js#L164) | Glossary entry `Time correlation` matches **0 times** across all 45 lessons. `CCSDS` is used unexpanded in `ground-communications-and-security` (12 lessons before definition); `MOC`/`SOC` appear in `mission-control-centre`'s summary before expansion; `ID` is unexpanded in `archive-and-distribution`; `ECSS`/`CCSDS` are not re-expanded in several later lessons. |
| **SMO-9** | **P3** | Plan review-record drift | [`docs/space-mission-operations-ground-systems-course-plan.md#L493,L517`](../../space-mission-operations-ground-systems-course-plan.md#L493) | Review record and acceptance notes still list the recorder model fix as open for integration even though `c1d8d095` already landed the `models.js` recorder change (while leaving the prose in `planning.js#L94` un-updated). |

---

## Verification of early pure-model review (`space-and-edge-models.md`) & integration refinements

Every material claim in commits `c1d8d095` and `38596971` and every prior finding (`MO-1`–`MO-4`, `XC-1`) was independently re-verified in Python `3.15.2` and Node `v26.14.0`:

| Early finding | Status at `38596971` | Independent verification witness |
| --- | --- | --- |
| **MO-1 · `fitTrend` pivoting & guards** | **Resolved** (minor `NaN` guard note in **SMO-6**) | `fitTrend(dailyAverageTemperatures(), { days: 10, limit: 26 })` now pivots at `(meanDay = 54.5, meanTemperature = 23.25883 °C)`, giving `crossingDay = 91.32`, `earliestDay = 80.16`, `latestDay = 119.64`. At `limit = 25`, `earliestDay = 70.80` (no past date). At `limit = 23.65` (between fitted `23.59` and upper `23.74` on day 59), `earliestDay` clamps cleanly to `59`. At `limit = 22`, `status = 'already-at-or-above'` with `null` crossings. `fitTrend([20, 21])` returns `{ status: 'insufficient-data', crossingDay: null, earliestDay: null, latestDay: null }`. |
| **MO-2 · `energyTimeline` bounds, $\eta_d$, wrap & horizon** | **Resolved** (minor `spilledWh` unit note in **SMO-6**) | Exact event-driven integration between eclipse/imaging/downlink boundaries. Default (`β = 30°`, 6 min imaging at `0.20`, `η_d = 0.90`): bus eclipse load `100.0186 Wh`, battery draw `111.1318 Wh`, `minSoc = 0.814780` (exact match to Python `0.814780`; `0.833302` at `η_d = 1`). `β = 0°`, 20 min imaging at `0.45`: `minSoc = 0.728772` (exact). Orbit-wrap check (`arrayW = 0, β = 70°, 1 orbit, 20 min imaging, 40 min downlink`): `endSoc = 0.277664` identically at `imagingPhase = 0.1` and `0.9`, stopping at exact `t = 96.687196 min`. Depletion case (`5 orbits, β = 0°, 100 W array, 50 min imaging`): clamps `minSoc = 0`, `depleted = true`, bus-side `unservedWh = 975.3122 Wh` (exact Python match `1515.3122 - 540.0 = 975.3122 Wh`). Plan `#L20` fixed to *"70% state-of-charge floor (30% maximum depth of discharge)"*. |
| **MO-3 · `findPasses`, `recorderTimeline`, `footprint`** | **Code resolved; prose drift remains (SMO-2)** | `findPasses` now closes open passes at `durationS` with `truncatedEnd: true` (`durationS = 82306` ends cleanly at `82306`) and returns `[]` for `maskDeg >= 90`. `footprint(600, 90)` returns `{ centralAngleDeg: 0, groundRadiusKm: 0, slantRangeKm: 600 }` and rejects `altitudeKm <= 0`. `recorderTimeline` uses `orbit.altitudeKm`, wraps imaging modulo `period`, and drains before capping at capacity (`lostGbit = 0` for simultaneous equal `100 Mbit/s` write/downlink at capacity), **but `content/planning.js#L94` still teaches the old discard-before-drain order** (**SMO-2**). |
| **MO-4 · Link semantics, packets & input guards** | **Partially resolved (residual items in SMO-6)** | **Fixed:** `decodePrimaryHeader` rejects non-hex characters and odd digit counts (`'ZZ 08 64 C0 2A 00 1F'` → `ok: false`); `sequenceGaps` marks backward steps as `reordered: true` (`[10, 9]` → `missing: 0, reordered: true`) and rejects negative/out-of-range counts; `limitEvents` clamps `persistence >= 1`. **Still open:** `supportedRate` constant-$E_b/N_0$ & no-cutoff floor, plus domain guards on `orbitalPeriod`, `freeSpaceLoss`, `requestsConflict`, and `scheduleStations` (**SMO-6**). |
| **XC-1 · `Larkspur` disambiguation & `R_E` provenance** | **Resolved in Course 1** | Course plan [`#L11`](../../space-mission-operations-ground-systems-course-plan.md#L11) and Lesson 1 [`foundations.js#L7,L10`](../../../src/courses/space-mission-operations-ground-systems/content/foundations.js#L7-L10) explicitly distinguish **Larkspur Operations** from Spacecraft Systems Engineering's smaller conceptual Larkspur design. Both orbit lab captions ([`OrbitLabs.jsx#L86,L147`](../../../src/courses/space-mission-operations-ground-systems/labs/OrbitLabs.jsx#L86)) print the `6,378.137 km` sphere radius. |

---

## P1 · Material defects blocking publication

### SMO-1 · `SchedulePlot` renders zero request bars because station IDs are compared against capitalized station names
- **Locations:**
  - [`src/courses/space-mission-operations-ground-systems/labs/PlanningLabs.jsx#L9,L28-L33`](../../../src/courses/space-mission-operations-ground-systems/labs/PlanningLabs.jsx#L9)
  - [`src/courses/space-mission-operations-ground-systems/labs/models.js#L17-L21,L198-L204`](../../../src/courses/space-mission-operations-ground-systems/labs/models.js#L198-L204)
- **Reproducible witness (Node `v26.14.0`):**
  - `models.js#L198-L204` populates `scheduleRequests` with capitalized `station` names: `'Highmoor'` (4 requests), `'Calder'` (4 requests), and `'Southreach'` (2 requests).
  - `PlanningLabs.jsx#L9` builds `stationOptions` as `[['highmoor', 'Highmoor'], ['calder', 'Calder'], ['southreach', 'Southreach']]`.
  - `SchedulePlot` (`PlanningLabs.jsx#L28-L33`) iterates `stationOptions.map(([id, name], index) => ...)` and filters `scheduleRequests.filter(request => request.station === id)`.
  - Because `'Highmoor' === 'highmoor'` is `false` for all 10 requests (`matchesById: [0, 0, 0]` vs. `matchesByName: [4, 4, 2]`), **every station lane in `SchedulePlot` is completely empty** — zero booked bars, zero unserved dashed bars, zero turnaround hatches, and zero `R1..R10` labels ever appear.
- **Actionable repair:**
  - Filter by `request.station === name` in `PlanningLabs.jsx#L33` (or store lowercase station IDs in `scheduleRequests` and display `stations[request.station].name` in the ledger).
  - Add a Playwright / DOM check confirming `SchedulePlot` renders all 10 request `<rect>` bars and updates booked/unserved counts when policy or turnaround changes.
  - Note: once fixed, check high-turnaround edge cases (e.g., `turnaround = 15 min`), where two overlapping unserved requests on the same station (`R3 [12, 22]` and `R4 [20, 29]` on Calder) share the lower unserved row (`y + 23`) and will partially overlap visually unless staggered slightly.

### SMO-2 · `onboard-storage-and-downlink` prose contradicts the refined `recorderTimeline` model
- **Locations:**
  - [`src/courses/space-mission-operations-ground-systems/content/planning.js#L94`](../../../src/courses/space-mission-operations-ground-systems/content/planning.js#L94)
  - [`src/courses/space-mission-operations-ground-systems/labs/models.js#L276-L282`](../../../src/courses/space-mission-operations-ground-systems/labs/models.js#L276-L282)
  - [`test/space-mission-operations-ground-systems-models.test.js#L101-L105`](../../../test/space-mission-operations-ground-systems-models.test.js#L101-L105)
- **Witness:**
  - Commit `c1d8d095` updated `recorderTimeline` (`models.js#L276-L282`) to compute `fill += gain`, subtract `drain = Math.min(contact ? downlinkRateBps * dt : 0, fill)`, and only then cap overflow (`if (fill > capacity) { lost += fill - capacity; fill = capacity; }`). As verified in `test#L101-L105`, simultaneous equal write and downlink rates at full capacity now produce `0 Gbit` loss.
  - However, Concept 2 of `onboard-storage-and-downlink` (`content/planning.js#L94`) still tells the learner the exact opposite: *"If a step exceeds capacity, the teaching model discards the excess, then drains any available data. This order conservatively counts overflow when both activities occur in one time step."*
- **Actionable repair:**
  - Update `content/planning.js#L94` to match `models.js#L276-L282` (explain that each 10 s step applies generation and downlink together before checking whether the net fill exceeds capacity, so equal simultaneous write and downlink hold the recorder steady, while real hardware overwrite or acquisition-stop rules depend on the flight recorder design).

### SMO-3 · `lesson.js` duplicates `summary` into `outcome`, repeating the same sentence twice on all 34 practice lessons
- **Locations:**
  - [`src/courses/space-mission-operations-ground-systems/content/lesson.js#L28`](../../../src/courses/space-mission-operations-ground-systems/content/lesson.js#L28)
  - [`src/app/Lesson.jsx#L120-L126`](../../../src/app/Lesson.jsx#L120-L126)
- **Witness:**
  - `practice()` sets `summary, outcome: summary` (`lesson.js#L28`), and 0 of 34 practice lessons override `outcome`.
  - `Lesson.jsx#L120-L126` renders `<p><LessonText>{lesson.summary}</LessonText></p>` immediately followed by `<div className="lesson-outcome"><strong>Learning outcome</strong><LessonProse text={lesson.outcome} ... /></div>`.
  - Every one of the **34 practice lessons** therefore renders the exact same sentence twice consecutively in the lesson header (across the catalog, 60 published courses author a distinct `outcome` and 12 omit it).
- **Actionable repair:**
  - Remove `outcome: summary` from `practice()` in `content/lesson.js#L28` (or author distinct `summary` vs. observable `outcome` statements).

---

## P2 · Visual legibility, assessment hygiene, residual model limits, and preparation links

### SMO-4 · Static figure monospace SVG labels overflow box widths, and `ContactWindowsLab` legend includes an unplotted series
- **Locations:**
  - [`src/courses/space-mission-operations-ground-systems/Illustration.jsx#L12,L58,L92,L139,L153-L155`](../../../src/courses/space-mission-operations-ground-systems/Illustration.jsx#L12)
  - [`src/courses/space-mission-operations-ground-systems/labs/OrbitLabs.jsx#L141`](../../../src/courses/space-mission-operations-ground-systems/labs/OrbitLabs.jsx#L141)
- **Witnesses:**
  - `Illustration.jsx#L12` sets `fontFamily="var(--mono)" fontSize="16"` (~9.6 px per character in monospace):
    1. `ccsds-orientation` (`Frames`, `#L92`): `"6-octet packet header"` (21 chars ≈ `202 px`) inside `w={185}` overflows both box edges.
    2. `ground-stations-and-networks` (`Flow w={120}`, `#L153-L155`): all three Row-2 boxes overflow — `"Orbit estimate"` (14 chars ≈ `134 px`), `"Pointing plan"` (13 chars ≈ `125 px`), and `"Antenna drive"` (13 chars ≈ `125 px`) inside `w={120}`.
    3. `what-mission-operations-do` (`Flow w={142}`, `#L139`): `"Operations plan"` (15 chars ≈ `144 px`) touches/overflows `w={142}` (and 14-char single-line labels `"Agency request"`, `"Larkspur image"`, `"Ground station"`, `"Ground arrival"` leave ≤ 4 px per side).
    4. `mission-lifecycle` (`Lifecycle`, `#L58`): `"Concept"`, `"Prelim."`, `"Operate"` (7 chars ≈ `67 px`) inside `w={71}` leave ~2 px per side.
  - `ContactWindowsLab` (`OrbitLabs.jsx#L141`) passes `['Decision mask 5°', limit]` (`--chart-warning`) to `<Legend>`, but `WindowPlot` (`#L95-L115`) renders only `--chart-axis`, `--chart-grid`, and `--chart-primary` (`nominal`) bars — no `--chart-warning` line or mark exists in the plot.
- **Actionable repair:**
  - Wrap long box labels onto two lines (`['6-octet', 'packet header']`, `['Orbit', 'estimate']`, `['Pointing', 'plan']`, `['Antenna', 'drive']`, `['Operations', 'plan']`) or reduce `Label` `fontSize` to `14` (within `visual-design.md#L67`'s `13–15` recommendation for `560`-wide viewBoxes) and widen boxes where space allows.
  - Remove the unplotted `limit` legend item from `ContactWindowsLab` (or note the active mask in the plot header/caption without a phantom color swatch).

### SMO-5 · Strong longest-choice bias across all scored assessments and heavy index-1 skew on knowledge checks
- **Locations:** All 34 lesson knowledge checks and 34 unit-review items across [`foundations.js`](../../../src/courses/space-mission-operations-ground-systems/content/foundations.js), [`planning.js`](../../../src/courses/space-mission-operations-ground-systems/content/planning.js), [`data.js`](../../../src/courses/space-mission-operations-ground-systems/content/data.js), [`health.js`](../../../src/courses/space-mission-operations-ground-systems/content/health.js), [`operations.js`](../../../src/courses/space-mission-operations-ground-systems/content/operations.js), and 4 capstone items in [`capstone.js`](../../../src/courses/space-mission-operations-ground-systems/content/capstone.js).
- **Witnesses (`course-agent-brief.md#L251`: *"Keep choices similar in structure and length"*):**
  - **Combined (72 scored items):** **51 / 72 (70.8%)** key the strictly longest choice (**58 / 72 = 80.6%** including ties).
  - **Knowledge checks (`n = 34`):** **23 / 34 (67.6%)** strictly longest (**28 / 34 = 82.4%** incl. ties), AND key positions are heavily skewed to option B: **`[9, 21, 4]`** (`61.8%` index `1`, only `11.8%` index `2`). Twelve items have max/min length ratio `≥ 1.74×` with the longest option correct — worst cases: `telemetry-parameters` (`[23, 56, 42]`, `2.43×`, key `1`), `multi-spacecraft-operations` (`[29, 55, 23]`, `2.39×`, key `1`), `packet-services-and-files` (`[29, 69, 44]`, `2.38×`, key `1`), `payload-and-science-operations` (`[21, 48, 47]`, `2.29×`, key `1`), `operational-modes` (`[22, 49, 28]`, `2.23×`, key `1`), `recovery-planning` (`[30, 61, 36]`, `2.03×`, key `1`), and `anomaly-investigation` (`[67, 42, 34]`, `1.97×`, key `0`).
  - **Unit reviews (`n = 34`):** Key positions are reasonably balanced (`[15, 8, 11]`), but **25 / 34 (73.5%)** strictly key the longest choice (**27 / 34 = 79.4%** incl. ties). Thirteen items have ratio `≥ 1.74×` with longest = key — worst cases: `fault-management-and-safe-mode` (`[21, 65, 32]`, **`3.10×`**, key `1`), `operations-teams-and-authority` (`[39, 64, 25]`, `2.56×`, key `1`), `mission-control-centre` (`[66, 44, 26]`, `2.54×`, key `0`), `multi-spacecraft-operations` (`[26, 33, 66]`, `2.54×`, key `2`), `simulation-and-rehearsal` (`[38, 81, 32]`, `2.53×`, key `1`), and `mission-automation` (`[43, 37, 91]`, `2.46×`, key `2`).
  - **Capstone (`n = 4`):** Balanced keys (`[1, 2, 1]`), **3 / 4 (75.0%)** strictly longest.
- **Actionable repair:**
  - Rewrite distractors on the 25 high-ratio items (and trim verbose qualifiers on correct choices) so choices are comparable in specificity and length across KCs, unit reviews, and the capstone (targeting roughly 30–40% longest-correct rather than 71–81%).
  - Permute knowledge check choice order across the 34 practice lessons to rebalance `[9, 21, 4]` toward ~`[11, 11, 12]`.

### SMO-6 · Residual `MO-4` link-model disclosure and pure-model input guards
- **Locations:**
  - [`src/courses/space-mission-operations-ground-systems/labs/models.js#L24-L27,L155-L171,L209-L214,L237-L254,L353-L354,L514-L520`](../../../src/courses/space-mission-operations-ground-systems/labs/models.js#L165-L171)
  - [`src/courses/space-mission-operations-ground-systems/labs/OrbitLabs.jsx#L216`](../../../src/courses/space-mission-operations-ground-systems/labs/OrbitLabs.jsx#L216)
  - [`src/courses/space-mission-operations-ground-systems/labs/EvidenceLabs.jsx#L72-L73`](../../../src/courses/space-mission-operations-ground-systems/labs/EvidenceLabs.jsx#L72-L73)
- **Reproducible witnesses (Node `v26.14.0`):**
  1. **Adaptive link model limits (`models.js#L165-L171`, `OrbitLabs.jsx#L216`):** In `'adaptive'` mode, `supportedRate` holds `requiredEbN0Db = 4.4 dB` constant up to `150 Mbit/s` (ignoring fixed-bandwidth ModCod $E_b/N_0$ increases at higher spectral efficiencies) and has no minimum closure floor (`supportedRate(-100) = 1.82e-11 bit/s`, so `usableS === geometricS` on every pass). While `PassLinkLab`'s caption (`OrbitLabs.jsx#L216`) discloses omitted acquisition time and payload overhead, it does not state the constant-$E_b/N_0$ / no-cutoff-floor assumption.
  2. **Remaining domain guards in `models.js`:**
     - `orbitalPeriod(-7000)` → `NaN` (`#L24-L27`).
     - `freeSpaceLoss(0, 8.2e9)` → `-Infinity` (`#L155-L157`).
     - `requestsConflict(scheduleRequests[0], scheduleRequests[1], -5)` → `false`, permitting overlapping Highmoor passes (`[0, 10]` and `[8, 18]`) when `turnaroundMin < 0` (`#L209-L214`).
     - `scheduleStations({ policy: 'bogus' })` silently passes `undefined` to `.sort(...)` instead of throwing (`#L237-L250`).
     - `fitTrend(series, { days: NaN })` returns `slope: NaN, slopeSe: NaN, residual: NaN` (`#L514-L527`).
  3. **Energy API unit asymmetry (`models.js#L353-L354`):** `unservedWh` converts battery deficit to bus-side Wh (`Math.max(0, -nextWh) * power.dischargeEfficiency`), whereas `spilledWh` records battery-side Wh (`Math.max(0, nextWh - power.capacityWh)` — already multiplied by `chargeEfficiency = 0.90`). Not currently displayed in `EnergyLab`, so impact is API-only.
  4. **Packet caption gap (`EvidenceLabs.jsx#L72-L73`):** `sequenceGaps` now emits `reordered: true` with `missing: 0`, but `PacketLab`'s caption ternary only checks `gap.repeated`, which would display `"0 absent after ..."` if a reordered sequence preset were added.
- **Actionable repair:**
  - Add one sentence to `PassLinkLab`'s caption (`OrbitLabs.jsx#L216`) and `labModelNote` (`planning.js#L63`) stating that the adaptive estimate holds required $E_b/N_0$ fixed across rates and applies no minimum modem lock cutoff (or add an optional minimum closure threshold).
  - Add finite-domain guards to `orbitalPeriod` (`altitudeKm > 0`), `freeSpaceLoss` (`rangeKm > 0, frequencyHz > 0`), `requestsConflict` (`turnaroundMin >= 0`), `scheduleStations` (validate `policy`), and `fitTrend` (validate finite `days` and `limit`).
  - Document or align `spilledWh` units (divide by `chargeEfficiency` for array-side excess Wh), and add a `gap.reordered` branch in `EvidenceLabs.jsx#L72-L73`.

### SMO-7 · Four planned optional refresher links in the course plan are missing or misplaced in lessons
- **Locations:** [`docs/space-mission-operations-ground-systems-course-plan.md#L58-L78`](../../space-mission-operations-ground-systems-course-plan.md#L58-L78) vs. `content/planning.js`, `content/data.js`, `content/health.js`.
- **Witnesses (all targets verified present in `src/courses/`):**
  1. `station-scheduling` (`planning.js#L74-L90`): omits planned optional refresher `optimization-operations-research/resource-scheduling` (`plan#L67`).
  2. `limit-checking` (`health.js#L28-L45`): omits planned optional refresher `observability-reliability-engineering/burn-and-alerting` (`plan#L74`).
  3. `time-systems-and-correlation` (`data.js#L122-L139`): plan `#L71` maps first use of least-squares fitting to `time-systems-and-correlation` with `probability-statistics-data-analysis/least-squares`, but that refresher link only appears five lessons later on `telemetry-trending` (`health.js#L60`).
  4. `ground-tracks-for-operations` (`planning.js#L14-L30`): plan `#L65` also lists `orbital-mechanics-space-systems/describing-an-orbit` alongside `ground-tracks-and-visibility`, though only `ground-tracks-and-visibility` is linked.
- **Actionable repair:**
  - Add `relevance` links for `resource-scheduling` on `station-scheduling`, `burn-and-alerting` on `limit-checking`, and `least-squares` on `time-systems-and-correlation` (alongside `time-and-earth-orientation`), or reconcile the course plan's `Preparation by stage` table with the implemented link set.

---

## P3 · Plain English, glossary hygiene, and plan-record polish

### SMO-8 · Zero-hit glossary entry and unexpanded abbreviations at first use in individual lessons
- **Locations:**
  - [`src/courses/space-mission-operations-ground-systems/content/reference.js#L41`](../../../src/courses/space-mission-operations-ground-systems/content/reference.js#L41)
  - [`src/courses/space-mission-operations-ground-systems/content/foundations.js#L14,L31,L47,L67,L69,L72,L103,L105`](../../../src/courses/space-mission-operations-ground-systems/content/foundations.js#L69)
  - [`src/courses/space-mission-operations-ground-systems/content/data.js#L85,L101,L164`](../../../src/courses/space-mission-operations-ground-systems/content/data.js#L164)
  - [`src/courses/space-mission-operations-ground-systems/content/planning.js#L51,L54`](../../../src/courses/space-mission-operations-ground-systems/content/planning.js#L51)
- **Witnesses (`course-agent-brief.md#L210`, `course-expectations.md#L13`):**
  1. **Zero-hit glossary entry:** `['Time correlation']` (`reference.js#L41`) matches **0 times** across all 45 lessons (`time-orientation` and `time-systems-and-correlation` use *"Correlation estimates..."* and *"Correlating onboard time..."*).
  2. **First-use abbreviation gaps:**
     - `ground-communications-and-security` (`foundations.js#L103,L105`) uses `CCSDS` twice without expanding *Consultative Committee for Space Data Systems*, which is not defined until `ccsds-orientation` 12 lessons later.
     - `mission-control-centre` (`foundations.js#L69`) uses `MOC` and `SOC` in the lesson `summary` before expanding them in Concept 3 (`#L73`).
     - `archive-and-distribution` (`data.js#L164`) writes *"the map ID"* without spelling out *identifier*.
     - Standard-body acronyms `ECSS` (`mission-lifecycle`, `operations-concept`, `operations-teams-and-authority`, `ground-segment-orientation`, `mission-control-centre`) and `CCSDS` (`transfer-frames-and-virtual-channels`, `packet-services-and-files`) are not re-expanded on first use inside those later lessons; `link-during-a-pass` introduces `dBW` and `dBHz` in the worked example (`planning.js#L54`) after describing them in prose (`#L51`) without showing the symbols first.
- **Actionable repair:**
  - Use the phrase *"time correlation"* in `time-orientation` or `time-systems-and-correlation` (or add a matching alias) so the glossary entry highlights in-lesson.
  - Expand `CCSDS` in `ground-communications-and-security` (and `transfer-frames-and-virtual-channels` / `packet-services-and-files`), spell out *mission operations centre* and *science operations centre* in `mission-control-centre`'s summary, replace `map ID` with `map identifier` in `archive-and-distribution`, and introduce `(dBW)` / `(dBHz)` in `link-during-a-pass` Concept 2.

### SMO-9 · Course plan review record lags commit `c1d8d095`'s recorder refinement
- **Locations:** [`docs/space-mission-operations-ground-systems-course-plan.md#L493,L517`](../../space-mission-operations-ground-systems-course-plan.md#L493).
- **Witness:** Both lines state *"The integration lead owns the remaining recorder and link findings"*, whereas commit `c1d8d095` already implemented the recorder simultaneous-flow, orbit-wrap, and `orbit.altitudeKm` fixes in `models.js` (and added the concurrent-flow test in `test#L101-L105`).
- **Actionable repair:** Update the review record after resolving **SMO-1** through **SMO-8** so the open vs. closed status of every technical and instructional review item matches HEAD accurately.

---

## Plain-English, sequence, provenance, and technical-audit checklist

Per [`docs/course-expectations.md#before-publication`](../../course-expectations.md#before-publication) and [`docs/course-agent-brief.md#editorial-rubric`](../../course-agent-brief.md#editorial-rubric):

- **Plain-English coverage:** Checked **45 / 45 lessons** (11 unit introductions + 34 practice lessons), 34 worked examples, 68 revealable exercises, 72 scored items, and the capstone task/criteria. Lessons consistently open with concrete Larkspur flood-mapping problems, define domain concepts in plain language before formalism, and preserve source assumptions and model limits. Exceptions are logged in **SMO-2**, **SMO-3**, and **SMO-8**.
- **Prerequisite sequence & study time:** All 11 units open with explanation-only introductions (`questions: []`, no `knowledgeCheck`, no `lab`); every practice lesson links strictly backward; all 25 coverage-map topics map cleanly to implemented lessons; editorial time (`780 + 11×5 + 90 = 925 min`) matches `course.overview.minutes`. All 4 overview links and 14 lesson `relevance` links resolve to verified published lessons (4 plan-to-lesson link omissions noted in **SMO-7**).
- **Worked examples, practice & capstone math:** All quantitative calculations across all 45 lessons and all 5 capstone tasks were independently recomputed in Python/Node with **zero arithmetic errors and zero wrong answer keys**. All 14 URLs in `citations.js` match `docs/space-mission-operations-ground-systems-course-plan.md` `## Sources` (`https://`), and `Sources.jsx` extracts all three document tabs with zero broken relative links.
- **Visual spec & accessibility compliance (`docs/batch-16/visual-design.md`):** Intentional architectural refinement from 4 combined labs to 11 focused per-lesson labs and 15 static figures is documented in `plan#L471-L473`. Zero hardcoded hex colors, zero animation loops, `extra-lab` wrappers, `.lab-toggle` checkboxes, `44 px` controls, `16 px` mobile inputs, `scroll-margin-block`, `:focus-visible`, responsive `<Axes>` with `compactXTicks`, keyboard-scrollable `<Ledger>` tables (`revealFocusedTable` + `scrollHorizontally`), and consistent `Observed`/`Model`/`Decision` epistemic separation across all 11 labs. Actionable visual defects are logged in **SMO-1** and **SMO-4**.
- **Civilian & defensive scope:** Verified strictly civilian Earth observation (hydrology/flood mapping) and defensive ground-security concepts only; attack/bypass techniques remain excluded (titles only in plan `#L485-L486`).
- **Approval status:** Independent AI review complete; **human subject-matter expert approval remains outstanding**.
