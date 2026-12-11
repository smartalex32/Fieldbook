# Batch 16 Independent Full-Course Review — Spacecraft Systems Engineering

## Integration disposition

| Finding | Resolution |
| --- | --- |
| SSE-1 | The redundancy lab passes the common-cause rate in inverse hours. The learner route verifies shared-path survival falls to 95.7% at the default rate and returns to 100.0% at zero. |
| SSE-2 | Replaced the flagged off-topic alternatives with plausible misconceptions. The correct answer is now strictly longest in 29 of 86 items, down from 46. |
| SSE-3, SSE-5 | The communications lesson derives the receiver noise and bit-energy ledger and gives units for each input. The course adds primary source references for communications and mass-properties verification, and an open derivation for compound inertia. |
| SSE-4 | The coupled-resource label column and failing bars have separate space. The eclipse and sensor charts use shorter labels within the existing geometry. |
| SSE-6 | The structure lab presents the composite estimate with an ultimate strength and factor of 1.5, distinct from the illustrative metal yield factor of 1.25. The model and browser checks exercise the strength basis and the course states the limits of its scalar comparison. |
| SSE-7 | Aligned units and worked rounding, reconciled the mass baseline, corrected wording and documented battery, torque and slew boundaries. Unit reviews sample cumulative reasoning, with separate scored checks for each of the 44 practice lessons. Takeaways remain optional by lesson. |

**Review status:** Independent technical, instructional, model-to-UI, provenance, and assessment review complete on isolated checkout base `e05c89a2` (`t3/review-spacecraft-systems`). **Human subject-matter expert approval outstanding.**

- **Reviewed date:** 11 December 2026
- **Reviewer:** Gemini 4 Neon (independent review sub-agent)
- **Reviewed scope:** Complete civilian **Larkspur Concept** course (`spacecraft-systems-engineering`) — 6 groups, 12 units, 58 lessons (12 unit introductions, 2 math/dynamics bridges, 44 practice lessons; 1,108 study minutes), 17 static diagrams, 11 lazy interactive labs, 12 unit reviews (37 scored items), 44 lesson knowledge checks, 1 capstone (5 scored items; 86 scored items total), 55 glossary entries, 18 lesson equation-notation maps, `Sources` view, `labs/models.js`, course plan, and focused test suites.
- **Runtime environment:** Node `v26.14.0`, Python `3.15.2` (standard library only; zero external dependencies).
- **Focused test baseline at `e05c89a2`:** `18 / 18` pure-model tests pass natively (`test/spacecraft-systems-engineering-models.test.js`); `2 / 2` manifest/plan/coverage tests pass (`test/spacecraft-systems-engineering.test.js`) with an in-memory Node `module.registerHooks` shim for `react` (`lazy`, `createElement`) because `node_modules` is absent in this isolated worktree (see [Validation limits](#validation-limits)).

---

## Executive summary

The complete **Spacecraft Systems Engineering** course is well structured, strictly civilian (fully compliant with the Batch 16 general-physics propulsion boundary and free of thruster/nozzle/propellant-chemistry design detail), mathematically clean in `labs/models.js`, and thoughtfully scaffolded with explanation-only unit openings, two dedicated conceptual bridges (`thermal-response-bridge`, `attitude-feedback-bridge`), and an explicit *input vs. model estimate vs. engineering decision* epistemic framework throughout the 58 lessons and 17 diagrams.

Independent verification of earlier model findings (`SC-1`–`SC-4`, `XC-1`), full-course line-by-line review of all 58 lessons and 11 JSX labs, independent Python recalculation of all worked examples and witnesses, and primary-source spot checks uncovered **1 P1 interaction regression**, **5 P2 material defects**, and **1 grouped P3 polish finding**:

| ID | Priority | Area | Exact location | Summary |
| --- | --- | --- | --- | --- |
| **SSE-1** | **P1** | Lab regression (`SC-3` follow-up) | [`labs/Redundancy.jsx#L16-L19`](../../../src/courses/spacecraft-systems-engineering/labs/Redundancy.jsx#L16-L19); [`labs/models.js#L590`](../../../src/courses/spacecraft-systems-engineering/labs/models.js#L590) | `Redundancy.jsx` still passes the renamed prop `commonCauseFitsPerHour` to `redundancyModel`, which reads `commonCauseRatePerHour` (default `0`). The common-cause failure-rate slider is a silent no-op: `Shared path survival` is stuck at `100.0%`, `Independent group` and `With common cause` columns are always identical, and the default 1-of-2 readout reports `97.4%` (*Meets illustrative goal*) instead of `93.2%` (*Below illustrative goal*). *(Coordinates with the integration lead's active JSX wiring.)* |
| **SSE-2** | **P2** | Scored assessments & distractors | [`content/assessments.js`](../../../src/courses/spacecraft-systems-engineering/content/assessments.js); lesson `check` items across `content/*.js` | Systematic **longest-choice key bias** (**46 / 86 = 53.5%** of all scored items — **59.1%** of knowledge checks and **48.6%** of unit reviews, up to `2.32×` average distractor length vs. 33.3% random baseline) paired with at least 10 non-plausible/throwaway distractors (e.g., *"The number of letters in the platform designation"*, *"Whether orbital gravity stops acting"*, *"Replace the attitude with the last battery reading"*). |
| **SSE-3** | **P2** | Unexplained constant in worked example | [`content/avionics.js#L74-L78`](../../../src/courses/spacecraft-systems-engineering/content/avionics.js#L74-L78) | `communications-subsystem` introduces `+ 228.6` (`-10 log10 k_B`) and `G/T = 16 dB/K` inside the worked link-budget arithmetic without explaining Boltzmann's constant, `G/T`, or the $C/N_0$ / $E_b/N_0$ equation in `concepts`. A learner cannot reproduce where `228.6` comes from using the lesson text alone. |
| **SSE-4** | **P2** | Mobile SVG text clipping & overlap | [`labs/CoupledTrade.jsx#L10-L22`](../../../src/courses/spacecraft-systems-engineering/labs/CoupledTrade.jsx#L10-L22); [`labs/Eclipse.jsx#L19-L29`](../../../src/courses/spacecraft-systems-engineering/labs/Eclipse.jsx#L19-L29); [`Illustration.jsx#L240-L248`](../../../src/courses/spacecraft-systems-engineering/Illustration.jsx#L240-L248) | Under `plot-kit.css`'s `15px` mobile monospace rule (`≤ 550 px`): (1) `"Instrument temperature"` (`x=14`) collides with failing negative margin bars reaching `x=154` in `CoupledTrade.jsx` (already clipping at desktop `11px`); (2) `"Dashed: eclipse arc"` at `x=238` clips `~59` SVG units past `viewBox="0 0 350 185"` in `Eclipse.jsx`; (3) `"Needs a field model and clean reading"` overflows its `247`-unit cell in `Illustration.jsx`'s `attitude-sensors` matrix. |
| **SSE-5** | **P2** | Primary-source provenance gaps | [`content/mission.js#L177,L237`](../../../src/courses/spacecraft-systems-engineering/content/mission.js#L177); [`content/avionics.js#L81`](../../../src/courses/spacecraft-systems-engineering/content/avionics.js#L81); [course plan `#L90-L97`](../../spacecraft-systems-engineering-course-plan.md#L90-L97) | `volume-and-mass-properties` cites **only** two *"Cited, not retrieved"* textbooks (`SMAD`, `Markley & Crassidis`), contradicting the course plan's provenance rule (*"no specific claim rests on them alone"*). `data-volume-and-downlink` and `communications-subsystem` rely solely on the `MIT 16.851` calendar (lecture titles only) as their inspected source alongside unretrieved `SMAD`. |
| **SSE-6** | **P2** | CFRP structural wiring & FS framing (`SC-4` follow-up) | [`labs/Structure.jsx#L16,L22,L27,L38-L58`](../../../src/courses/spacecraft-systems-engineering/labs/Structure.jsx#L16); [`labs/models.js#L439,L473`](../../../src/courses/spacecraft-systems-engineering/labs/models.js#L439) | At `e05c89a2`, `Structure.jsx` still filters out `cfrp` and reads `properties.yieldPa / 1e6` (`undefined` for `MATERIALS.cfrp`, which defines `ultimatePa: 500e6`). As the integration lead wires `cfrp` into `Structure.jsx`, it must read `properties.yieldPa ?? properties.ultimatePa`, switch `"Yield"` labels to `"Ultimate"` for CFRP, and state that ductile yield `FS = 1.25` is illustrative only (composite ultimate factors of safety are typically higher under project standards such as NASA-STD-5001B). |
| **SSE-7** | **P3** | Copy, terminology, rounding, and minor UX polish | [`course.js#L98`](../../../src/courses/spacecraft-systems-engineering/course.js#L98); [`content/assessments.js#L68`](../../../src/courses/spacecraft-systems-engineering/content/assessments.js#L68); [`content/mission.js#L63,L90,L228`](../../../src/courses/spacecraft-systems-engineering/content/mission.js#L228); [`content/power.js#L11`](../../../src/courses/spacecraft-systems-engineering/content/power.js#L11); [`content/structures.js#L44,L64`](../../../src/courses/spacecraft-systems-engineering/content/structures.js#L44); [`content/avionics.js#L41`](../../../src/courses/spacecraft-systems-engineering/content/avionics.js#L41); [`content/dependability.js#L44,L46`](../../../src/courses/spacecraft-systems-engineering/content/dependability.js#L44); [`labs/Energy.jsx#L31`](../../../src/courses/spacecraft-systems-engineering/labs/Energy.jsx#L31); [`labs/Disturbance.jsx#L18,L44`](../../../src/courses/spacecraft-systems-engineering/labs/Disturbance.jsx#L18); [`labs/models.js#L357,L649,L695`](../../../src/courses/spacecraft-systems-engineering/labs/models.js#L649); [course plan `#L461`](../../spacecraft-systems-engineering-course-plan.md#L461) | Doubled phrase **"Larkspur Concept concept"** in overview objective 4 and capstone title; two US spellings (`behavior`); minor unexpanded abbreviations (`krad(Si)`, `Pa`/`MPa`, `Mbit/s` at first use in `payload-and-bus`, `X-band`); `180.7`/`7.9` vs. `180.6`/`7.8` rounding drift across `mission.js`, `trades.js`, and `assessments.js`; `83.45 kg` vs. `83.355 kg` (`+0.095 kg`) unstated rounding in `LARKSPUR.baseMassKg`; `"Air and water temperatures"` copy slip in `power.js#L11`; minor `Energy.jsx`/`Disturbance.jsx`/`models.js` UX & API-guard nits; 8 practice lessons omitted from unit reviews; `takeaways` present only in Units 1–2; stale `SC-3`/`SC-4` status note in course plan `#L461`. |

---

## Verification of earlier pure-model findings (`space-and-edge-models.md`)

All five Spacecraft-related findings from [`docs/batch-16/reviews/space-and-edge-models.md`](space-and-edge-models.md) were re-tested against actual code at `e05c89a2`:

| Prior ID | Actual state at `e05c89a2` | Verification witness & regression status |
| --- | --- | --- |
| **SC-1** (Coupled power-path mismatch & invalid-input crashes) | **Resolved in `models.js` & `CoupledTrade.jsx`** | `coupledTrade` (`models.js#L699-L711`) now uses consistent `sunPathEfficiency = 0.85`, `chargeEfficiency = 0.85`, `dischargeEfficiency = 0.90`, `eclipsePathEfficiency = 0.65025`, and passes `arrayPowerW * sunPathEfficiency` into `energyTimeline`. At `arrayAreaM2 = 0.35 m²`, both `array` check (`95.72 W < 106.44 W`) and `energy.recharges` (`false`, sunlit exit SoCs `100% → 93.54% → 87.08%`) now agree. Invalid inputs (`batteryWh: 0`, `radiatorAreaM2: 0`, `imagingMinPerOrbit: 80`, negative/non-finite values) cleanly return `null` and `CoupledTrade.jsx#L42` renders a `role="status"` fallback. No regression. |
| **SC-2** (Negative slew overshoot & `minimumSlewTime` `Infinity`) | **Resolved in `models.js` & `Slew.jsx`** | `slewSimulation` (`models.js#L360-L398`) tracks `peakExcursion` along `direction = Math.sign(target)`; `+10°` and `-10°` both yield `overshootFraction = 0.04589` (analytic `0.04599`), identical settling times, and mirrored angle/rate/wheel traces. `minimumSlewTime` (`#L335-L343`) uses `Math.abs(angleRad)` and guards `inertia > 0`, `maxTorque > 0`, `maxMomentum >= 0`. `Slew.jsx#L24` allows `-60°..+60°` and auto-scales negative ranges cleanly. No regression. |
| **SC-3** (`commonCauseFitsPerHour` FIT unit trap) | **Fixed in `models.js`, REGRESSED in `Redundancy.jsx` (see **SSE-1**)** | Commit `17a92389` renamed the parameter in `models.js#L590` to `commonCauseRatePerHour = 0` and updated `test/spacecraft-systems-engineering-models.test.js#L259`, but `labs/Redundancy.jsx#L17` (added in `18bc461f`) still passes `commonCauseFitsPerHour: commonRate * 1e-6`, silently dropping the slider input to `0`. |
| **SC-4** (`solarArraySizing`, `disturbanceTorques`, `thermalTransient`, `kOfNReliability`, `batteryCapacity`, `secondOrderOvershoot`, `MATERIALS.cfrp`) | **Fixed in `models.js`; `cfrp` pending JSX wiring in `Structure.jsx` (see **SSE-6**)** | Verified in Node: `solarArraySizing(incidenceDeg: 90).areaM2 === Infinity`, `incidenceDeg: 120 → bolPerArea === 0`; `disturbanceTorques(incidenceDeg: 120).solar === 0`; `thermalTransient` substeps adaptively (`heatCapacityJ_K: 10, stepS: 60` matches `stepS: 0.05` within `0.01 K`) and returns `null` for `orbits: 0`; `kOfNReliability(k: -1)` throws `RangeError`; `batteryCapacity(0, 0, 0).capacityWh === 0`; `secondOrderOvershoot(-0.5)` throws `RangeError`; `MATERIALS.cfrp` uses `ultimatePa: 500e6` and `tubeStructure` uses `material.yieldPa ?? material.ultimatePa`. `Structure.jsx#L27` still filters out `cfrp` and line 22 still reads `properties.yieldPa`. |
| **XC-1** (Cross-course `Larkspur` naming collision & constant provenance) | **Substantially resolved; minor `baseMassKg` delta remains (see **SSE-7**)** | Renamed consistently to **Larkspur Concept** across course plan, lessons, and UI (with two accidental `"Larkspur Concept concept"` typos in `course.js#L98` and `assessments.js#L68`). `Eclipse.jsx#L57` explicitly states WGS 84 equatorial radius `6,378.137 km`. `LARKSPUR.baseMassKg = 80 kg` still yields `83.45 kg` default coupled mass vs. `83.355 kg` predicted in `LARKSPUR_MASS_ITEMS` (`+0.095 kg`). |

---

## Detailed actionable findings

### SSE-1 (P1) · `Redundancy.jsx` passes obsolete `commonCauseFitsPerHour` prop, silently disabling the common-cause slider

- **Locations:** [`src/courses/spacecraft-systems-engineering/labs/Redundancy.jsx#L16-L19`](../../../src/courses/spacecraft-systems-engineering/labs/Redundancy.jsx#L16-L19); [`src/courses/spacecraft-systems-engineering/labs/models.js#L590`](../../../src/courses/spacecraft-systems-engineering/labs/models.js#L590).
- **Witness evidence (Node `v26.14.0` & Python `3.15.2`):**
  1. `Redundancy.jsx#L16-L19` invokes:
     ```js
     const model = (scheme, time) => redundancyModel({
       years: time, commonCauseFitsPerHour: commonRate * 1e-6,
       functions: [{ units: scheme.units, needed: scheme.needed, failureRatePerHour: rate * 1e-6 }],
     });
     ```
  2. `models.js#L590` destructures `{ years, functions, commonCauseRatePerHour = 0 }`, silently ignoring `commonCauseFitsPerHour`.
  3. At the lab's **default state** (`years = 5`, `rate = 4` per million h, `commonRate = 1` per million h, scheme `1-of-2`):
     - **Actual at `e05c89a2`:** `commonCause = 1.000000` (`100.0%`), `reliability = 0.974140` (`97.4%`, *"Meets illustrative goal"*), table columns `Independent group` = `97.414%` and `With common cause` = `97.414%` (identical).
     - **Expected (independent Python):** `unit R = exp(-4e-6 × 43830) = 0.839188`, `1-of-2 independent = 0.974140`, `commonCause = exp(-1e-6 × 43830) = 0.957117` (`95.7%`), combined `reliability = 0.932365` (`93.2%`, ***"Below illustrative goal"***).
  4. At the slider maximum (`commonRate = 10` per million h):
     - **Actual at `e05c89a2`:** `commonCause = 100.0%`, `reliability = 97.4%` (zero change across the entire `0..10` slider range!).
     - **Expected:** `commonCause = 64.5%` (`0.645132`), `reliability = 62.8%` (`0.628449`).
- **Impact:** Directly breaks the lesson `reliability-and-redundancy` `labPrompt` (*"Then raise the common-cause rate. Which failure modes still take away both paths?"*) and undermines the key misconception (*"Redundancy always multiplies reliability"*). Because `browser/spacecraft-systems-engineering.spec.js` does not test `Redundancy.jsx`, this interaction regression escaped browser verification.
- **Proposed fix:**
  1. Change `commonCauseFitsPerHour: commonRate * 1e-6` to `commonCauseRatePerHour: commonRate * 1e-6` in [`labs/Redundancy.jsx#L17`](../../../src/courses/spacecraft-systems-engineering/labs/Redundancy.jsx#L17) (and coordinate with the integration lead's label update so the displayed rate unit `per million h` / `× 10⁻⁶ h⁻¹` matches `commonCauseRatePerHour` cleanly).
  2. Add a Playwright test in `browser/spacecraft-systems-engineering.spec.js` that moves the *"Common-cause failure rate"* slider from `0` to `10` and asserts that *"Shared path survival"* drops from `100.0%` to `64.5%` and *"Selected mission estimate"* drops below the 95% goal.

---

### SSE-2 (P2) · Scored assessments exhibit systematic longest-choice bias and non-plausible distractors

- **Locations:** [`src/courses/spacecraft-systems-engineering/content/assessments.js`](../../../src/courses/spacecraft-systems-engineering/content/assessments.js) and per-lesson `check` arrays across `content/*.js`.
- **Witness evidence (automated audit of all 86 scored items):**
  1. **Key-position distribution is balanced:** Knowledge checks `[15, 18, 11]` (44 items), Unit reviews `[13, 12, 12]` (37 items), Capstone `[2, 1, 2]` (5 items).
  2. **Longest-choice bias is statistically severe:** The correct choice is strictly longer than both distractors in **46 / 86 items (53.5%)** vs. 33.3% expected by chance:
     - **Knowledge checks:** **26 / 44 (59.1%)** — worst ratios: `onboard-software-and-safe-mode:apply` (`64` vs. avg `32.0` chars, `2.00×`), `radiation-effects-on-electronics:apply` (`66` vs. `34.0`, `1.94×`), `power-modes-and-energy:apply` (`84` vs. `43.5`, `1.93×`), `sunlight-and-eclipse:apply` (`32` vs. `18.0`, `1.78×`), `single-node-thermal-balance:apply` (`66` vs. `37.5`, `1.76×`).
     - **Unit reviews:** **18 / 37 (48.6%)** — worst ratios: `telemetry-telecommand-and-storage:gap` (`66` vs. `28.5`, `2.32×`), `sunlight-and-eclipse:sun` (`51` vs. `23.5`, `2.17×`), `fault-management:fault` (`72` vs. `35.0`, `2.06×`), `requirements-from-science:trace` (`84` vs. `45.0`, `1.87×`).
     - **Capstone:** `2 / 5 (40.0%)` — `larkspur-design-review:evidence` (`75` vs. `42.5`, `1.76×`).
  3. **Non-plausible / off-topic distractors** (fail the rubric rule *"Use plausible distractors that reveal predictable mistakes"*, [`docs/course-agent-brief.md#L250-L251`](../../course-agent-brief.md#L250-L251)):
     - [`trades.js#L28`](../../../src/courses/spacecraft-systems-engineering/content/trades.js#L28) (`cubesat-standards-and-architecture`): *"The number of letters in the platform designation"*, *"The use of SI units in the table"*.
     - [`assessments.js#L26`](../../../src/courses/spacecraft-systems-engineering/content/assessments.js#L26) (`thermal-control-review:trade`): *"Packet sequence count"*, *"Star catalogue storage"*.
     - [`assessments.js#L30`](../../../src/courses/spacecraft-systems-engineering/content/assessments.js#L30) (`attitude-control-review:sensors`): *"Replace the attitude with the last battery reading"*.
     - [`assessments.js#L58`](../../../src/courses/spacecraft-systems-engineering/content/assessments.js#L58) (`small-satellites-review:pointing`): *"Whether orbital gravity stops acting"*, *"Whether a higher packet count changes the mount size"*.
     - [`assessments.js#L61`](../../../src/courses/spacecraft-systems-engineering/content/assessments.js#L61) (`coupled-design-review:coupling`): *"Launcher interface diameter"*, *"Packet header length"*.
     - [`trades.js#L72`](../../../src/courses/spacecraft-systems-engineering/content/trades.js#L72) (`tracing-subsystem-coupling`): *"Into the spacecraft's software timestamp units"*.
     - [`power.js#L34`](../../../src/courses/spacecraft-systems-engineering/content/power.js#L34) (`sunlight-and-eclipse`): *"Earth's radius falls"*.
     - [`structures.js#L69`](../../../src/courses/spacecraft-systems-engineering/content/structures.js#L69) (`strength-and-margins-of-safety`): *"Whether a margin needs units"*.
     - [`integration.js#L44`](../../../src/courses/spacecraft-systems-engineering/content/integration.js#L44) (`assembly-integration-and-verification`): *"The science team's preferred mode names"*.
     - [`assessments.js#L51`](../../../src/courses/spacecraft-systems-engineering/content/assessments.js#L51) (`dependability-review:effects`): *"A mass measurement at room temperature"*, *"A one-time standby current measurement"*.
- **Proposed fix:** Rewrite the off-topic/silly distractors above into genuine domain misconceptions (e.g., for `thermal-control-review:trade`, compare *"Cold-case heater energy"*, *"Direct-solar projected area on the opposite face"*, and *"Orbit-average payload data rate"*; for `cubesat-standards-and-architecture`, compare *"Dimensions at the actual mounting and deployment interface"*, *"Average payload density across the interior volume"*, and *"Total surface area of the six outer faces"*), and trim overly detailed correct options or expand concise distractors so choice lengths sit within roughly `±30%` of each other across all scored items.

---

### SSE-3 (P2) · `communications-subsystem` worked example drops unexplained `+ 228.6` Boltzmann term and omits the link-budget formula

- **Location:** [`src/courses/spacecraft-systems-engineering/content/avionics.js#L74-L78`](../../../src/courses/spacecraft-systems-engineering/content/avionics.js#L74-L78); [`content/notation.js#L76-L78`](../../../src/courses/spacecraft-systems-engineering/content/notation.js#L76-L78).
- **Witness:** Concept 2 introduces only free-space path loss $L = 20\log_{10}(4\pi d/\lambda)$, and Concept 3 mentions `Eb/N0` and `Link margin` in prose. Then the worked example (`#L78`) computes:
  > *"Using synthetic EIRP 20 dBW, other losses 2 dB and receiver gain-to-noise-temperature ratio 16 dB/K, the carrier-to-noise density is 20 − 176.74 − 2 + 16 + 228.6 ≈ 85.86 dB-Hz. Subtract 80 dB for 100 Mbit/s to get 5.86 dB Eb/N0."*
  The constant `+ 228.6` (which is $-10\log_{10}(k_B)$ where $k_B = 1.380649\times 10^{-23}\text{ J/K} \implies -228.599\text{ dBW/(K·Hz)}$), the `C/N0` and `Eb/N0` link-budget relation, and the $10\log_{10}(R_b)$ conversion (`10 log10(10^8) = 80 dB-Hz`) are never introduced before the calculation.
- **Impact:** Violates [`docs/course-expectations.md#L15,L21-L22`](../../course-expectations.md#L15) (*"The lesson should give a reader with the stated preparation enough to understand the idea and follow the example before opening the references. Show where the inputs come from..."*).
- **Proposed fix:** Add two sentences and the decibel link-budget equation in Concept 3 of `communications-subsystem` (`avionics.js#L76`): define receiver figure of merit $G/T$ (dB/K), Boltzmann's constant in decibels ($10\log_{10} k_B \approx -228.6\text{ dBW/(K·Hz)}$, so subtracting it adds `228.6`), carrier-to-noise density $C/N_0 = \text{EIRP} - L - L_{\text{other}} + G/T + 228.6$, and $E_b/N_0 = C/N_0 - 10\log_{10} R_b$, with matching entries in `content/notation.js`.

---

### SSE-4 (P2) · SVG text overlap and viewport clipping at narrow (`≤ 550 px`) widths in `CoupledTrade.jsx`, `Eclipse.jsx`, and `Illustration.jsx`

- **Locations:**
  1. [`src/courses/spacecraft-systems-engineering/labs/CoupledTrade.jsx#L5-L27`](../../../src/courses/spacecraft-systems-engineering/labs/CoupledTrade.jsx#L5-L27)
  2. [`src/courses/spacecraft-systems-engineering/labs/Eclipse.jsx#L19-L31`](../../../src/courses/spacecraft-systems-engineering/labs/Eclipse.jsx#L19-L31)
  3. [`src/courses/spacecraft-systems-engineering/Illustration.jsx#L240-L248`](../../../src/courses/spacecraft-systems-engineering/Illustration.jsx#L240-L248)
  4. Shared CSS reference: [`src/components/lab/plot-kit.css#L42-L51,L204-L208`](../../../src/components/lab/plot-kit.css#L204-L208)
- **Witness evidence (coordinate and glyph-width geometry):**
  1. **`CoupledTrade.jsx` `ResourceMargins` (`viewBox="0 0 425 220"`):** `zero = 280`, `extent = 126`, so a failing bar at `-100%` (e.g., `radiatorAreaM2 = 0.03` or `arrayAreaM2 = 0.24`) extends left to `x = 154`. Meanwhile, row labels sit at `x = 14` with IBM Plex Mono (`~0.6 × font-size` per character): `"Instrument temperature"` (22 chars) reaches `14 + 22 × 6.6 ≈ 159` at desktop `11px` (already colliding with `x = 154`) and `14 + 22 × 9.0 ≈ 212` at mobile `15px` (overlapping **58 SVG units** of the failing bar, with no text halo in `spacecraft-labs.css`).
  2. **`Eclipse.jsx` `OrbitView` (`viewBox="0 0 350 185"`):** Line 28 places `"Dashed: eclipse arc"` (19 chars) at `x="238"`. At `≤ 550 px`, `plot-kit.css#L205` sets `.extra-plot text { font-size: 15px }` (`~9 px/char` monospace), so `238 + 19 × 9 = 409 > 350` — clipping **~59 SVG units** beyond the right edge of the `viewBox`.
  3. **`Illustration.jsx` `attitude-sensors` (`viewBox="0 0 560 213"`):** Row 5, column 3 (`width = 247`) renders `"Needs a field model and clean reading"` (37 chars) at `fontSize = 14` (~`255–265` units wide in sans-serif), pressing against or overflowing its cell border. (`propulsion-technology-comparison` cell `"Low thrust, substantial bus power"` is 33 chars in `234` units — also borderline.)
- **Proposed fix:**
  1. In `CoupledTrade.jsx`, widen the `viewBox` (e.g., `0 0 520 220` with `zero = 365`, `extent = 135`, or shorten labels / stack each label above its bar like `BudgetBars` in `LabParts.jsx#L96`), and add `paint-order: stroke fill; stroke: var(--plot); stroke-width: 3px; stroke-linejoin: round;` to `.spacecraft-lab svg text` in `spacecraft-labs.css`.
  2. In `Eclipse.jsx` `OrbitView`, widen `viewBox` to `0 0 420 190` (or move the legend annotations below the orbit at `x="22"` / shorten to `"Eclipse arc"` at `x="228"` with explicit `fontSize="12"` inside the SVG).
  3. In `Illustration.jsx#L240-L248`, shorten `"Needs a field model and clean reading"` to `"Needs field model, low magnetic noise"` (or `"Needs field model, clean field"`) and widen column 3 slightly (`108 / 158 / 264`).

---

### SSE-5 (P2) · Primary-source provenance gaps in `volume-and-mass-properties`, `data-volume-and-downlink`, and `communications-subsystem`

- **Locations:** [`src/courses/spacecraft-systems-engineering/content/mission.js#L177,L237`](../../../src/courses/spacecraft-systems-engineering/content/mission.js#L177); [`src/courses/spacecraft-systems-engineering/content/avionics.js#L81`](../../../src/courses/spacecraft-systems-engineering/content/avionics.js#L81); [`docs/spacecraft-systems-engineering-course-plan.md#L90-L97`](../../spacecraft-systems-engineering-course-plan.md#L90-L97).
- **Witness:**
  1. The course plan (`#L90-L92`) explicitly divides sources into **Inspected primary sources** and **Cited, not retrieved** (`FSS`, `SMAD`, `Markley & Crassidis`, `Gilmore`), stating: *"Their content was not opened in this work, so no specific claim rests on them alone."*
  2. Yet `volume-and-mass-properties` (`mission.js#L177`) cites **only** `s.smad(...)` and `s.markley(...)` — **zero inspected primary sources**.
  3. Both `data-volume-and-downlink` (`mission.js#L237`) and `communications-subsystem` (`avionics.js#L81`) cite only `s.mit(...)` (the MIT 16.851 calendar page, which lists lecture titles rather than formulas or technical data) plus unretrieved `s.smad(...)`. Meanwhile, NASA SST-SOA Ch. 9 *Communications* (`https://www.nasa.gov/smallsat-institute/sst-soa/communications/`), NASA *Basics of Space Flight* (Ch. 10 Telecom), and NASA SST-SOA Ch. 6 *Structures, Materials, and Mechanisms* / NASA `GSFC-STD-7000B` (mass properties verification) are public primary agency references that directly support those lessons.
- **Proposed fix:** Inspect and add primary public agency references to `sources.js` and the course plan: e.g., `s.gevs('Mass properties verification')` or `s.soaStructures('Structures and mass properties')` for `volume-and-mass-properties`, and NASA SST-SOA Ch. 9 *Communications* (`https://www.nasa.gov/smallsat-institute/sst-soa/communications/`) and/or NASA *Basics of Space Flight* Ch. 10 for `data-volume-and-downlink` and `communications-subsystem`.

---

### SSE-6 (P2) · `Structure.jsx` CFRP wiring and brittle ultimate factor-of-safety distinction (`SC-4` follow-up)

- **Locations:** [`src/courses/spacecraft-systems-engineering/labs/Structure.jsx#L16,L22,L27,L38-L58`](../../../src/courses/spacecraft-systems-engineering/labs/Structure.jsx#L16); [`src/courses/spacecraft-systems-engineering/labs/models.js#L439,L473`](../../../src/courses/spacecraft-systems-engineering/labs/models.js#L439).
- **Witness:** At `e05c89a2`, `Structure.jsx#L27` filters out `cfrp` (`Object.entries(MATERIALS).filter(([key]) => key !== 'cfrp')`), and line 22 hardcodes `const yieldMPa = properties.yieldPa / 1e6;`. Because `MATERIALS.cfrp` (`models.js#L439`) correctly stores `ultimatePa: 500e6` (and no `yieldPa`) to avoid calling brittle laminate failure *"yield"*, exposing `cfrp` without updating line 22 would emit `NaN` in `Typical yield comparison` and `BudgetBars`. Even after wiring `properties.yieldPa ?? properties.ultimatePa` and switching `"Yield"` labels to `"Ultimate"` when `cfrp` is selected, applying the ductile metallic yield factor `factorOfSafety = 1.25` (`#L16`) to CFRP's `ultimatePa` without explanation risks confusing yield vs. ultimate factors of safety (under NASA-STD-5001B, typical metallic yield FS is `1.25` while ultimate FS is `1.4` for tested metallic hardware and higher, e.g., `1.5`–`2.0`, for composite/untested ultimate strength).
- **Proposed fix:** As the integration lead completes CFRP wiring in `Structure.jsx`:
  1. Compute `const isUltimate = properties.yieldPa == null; const allowableMPa = (properties.yieldPa ?? properties.ultimatePa) / 1e6;`.
  2. Switch labels dynamically (`isUltimate ? 'Ultimate margin of safety' : 'Yield margin of safety'`, `'Typical ultimate comparison'` vs. `'Typical yield comparison'`, `'Ultimate pass'` / `'Ultimate exceeded'`).
  3. Either apply a distinct illustrative ultimate factor for CFRP (e.g., `1.5` or `2.0`, displayed in the metrics/caption) or state explicitly in `assumptions` that `1.25` is held constant solely to compare materials at a fixed factor and that flight standards apply a higher ultimate factor to composites.

---

### SSE-7 (P3) · Copy, terminology, rounding, and minor UX/model/coverage polish

Grouped low-severity items verified at `e05c89a2`:

1. **Doubled phrase `"Larkspur Concept concept"`** (artifact of global `Larkspur → Larkspur Concept` rename in `3de8facb`):
   - [`course.js#L98`](../../../src/courses/spacecraft-systems-engineering/course.js#L98): *"Recommend a feasible **Larkspur Concept concept** and document..."* → change to *"Recommend a feasible **Larkspur Concept** design..."*.
   - [`content/assessments.js#L68`](../../../src/courses/spacecraft-systems-engineering/content/assessments.js#L68): *"Capstone: Review the **Larkspur Concept concept**"* → change to *"Capstone: Review the **Larkspur Concept** design"*.
2. **International English spelling:** Two US spellings remain — `"behavior"` in [`content/avionics.js#L41`](../../../src/courses/spacecraft-systems-engineering/content/avionics.js#L41) and [`content/dependability.js#L44`](../../../src/courses/spacecraft-systems-engineering/content/dependability.js#L44) → change to `"behaviour"`.
3. **First-use abbreviation expansion (plain-English rubric):**
   - [`content/dependability.js#L46`](../../../src/courses/spacecraft-systems-engineering/content/dependability.js#L46): `krad(Si)` appears without expansion → add *"kilorads in silicon, krad(Si)"*.
   - [`content/structures.js#L44,L64,L67`](../../../src/courses/spacecraft-systems-engineering/content/structures.js#L44): `Pa` / `MPa` appear in prose without spelling out *"pascals"* / *"megapascals"* (only inside equation notation tooltips).
   - [`content/mission.js#L63,L90`](../../../src/courses/spacecraft-systems-engineering/content/mission.js#L63): `Mbit/s` is used in `payload-and-bus` before being expanded in `data-volume-and-downlink`, and `X-band` appears in `functional-architecture-and-modes` without a brief parenthetical (*"high-rate radio band"*).
4. **Minor copy and rounding inconsistencies:**
   - [`content/power.js#L11`](../../../src/courses/spacecraft-systems-engineering/content/power.js#L11): *"Air and water temperatures still need watching"* → Larkspur Concept monitors **lake surface temperature and water colour** (not air temperature).
   - [`content/mission.js#L228`](../../../src/courses/spacecraft-systems-engineering/content/mission.js#L228) vs. [`content/trades.js#L91`](../../../src/courses/spacecraft-systems-engineering/content/trades.js#L91) and [`content/assessments.js#L71`](../../../src/courses/spacecraft-systems-engineering/content/assessments.js#L71): `mission.js#L228` writes `10 × 60 × 20 × 15.05 / 1000 = 180.7` Gbit/day (`7.9` backlog), mixing exact `15.055` (`180.66 → 180.7`) with displayed `15.05` (`180.60`), while `trades.js#L91` and `assessments.js#L71` report `180.6` Gbit/day (`7.8` backlog). Pick one consistent rounding (`15.055 → 180.7 / 7.9` or `15.05 → 180.6 / 7.8`).
   - [`labs/models.js#L649`](../../../src/courses/spacecraft-systems-engineering/labs/models.js#L649): `LARKSPUR.baseMassKg = 80` yields `83.45 kg` default coupled mass vs. `83.355 kg` predicted mass in `LARKSPUR_MASS_ITEMS` (`+0.095 kg` unstated rounding, and variable array/battery/radiator masses in `coupledTrade` carry no growth allowance). Add a one-line note in `CoupledTrade.jsx` caption explaining that `80 kg` rounds the rest of the predicted budget to a clean conceptual baseline.
5. **Minor lab UX and model API edges:**
   - [`labs/Energy.jsx#L31`](../../../src/courses/spacecraft-systems-engineering/labs/Energy.jsx#L31): When `eclipseMin === 0` and `arrayPowerW < sunLoadW` (e.g., `arrayPowerW = 0`), `Recharge check` displays `"Full sun"` even as the battery exhausts (`Decision: Battery supply exhausted`). Check `!nominal.depleted && nominal.recharges` before printing `"Full sun"`.
   - [`labs/Disturbance.jsx#L18,L44`](../../../src/courses/spacecraft-systems-engineering/labs/Disturbance.jsx#L18): `TorqueView` hardcodes `reflectance: 0.3` and `dragCoefficient = 2.2` without naming those fixed constants in `assumptions` (`#L44`).
   - [`labs/models.js#L695`](../../../src/courses/spacecraft-systems-engineering/labs/models.js#L695): `transmitterAverageW = c.transmitterW * contactMinPerDay / 1440 * orbit.periodMin / orbit.sunMin` exceeds the `30 W` transmitter rating (`47.79 W`) if a direct API caller passes `contactMinPerDay = 1440` (UI slider caps at `60 min/day`, where it stays realistic).
   - [`labs/models.js#L357`](../../../src/courses/spacecraft-systems-engineering/labs/models.js#L357): `slewSimulation` guards `inertia <= 0` but not `maxTorque <= 0`, `maxMomentum < 0`, `stepS <= 0`, or `durationS <= 0` (safe inside `Slew.jsx` slider bounds, but unguarded in direct Node calls: `maxTorque: -0.05` drives the angle backward to `-9.57°`).
6. **Instructional / documentation polish:**
   - **Unit-review coverage:** 8 practice lessons (`volume-and-mass-properties`, `spacecraft-materials`, `solar-array-sizing`, `power-regulation-and-distribution`, `single-node-thermal-balance`, `describing-attitude`, `rigid-body-attitude-dynamics`, `onboard-software-and-safe-mode`) have no question in their unit review. All 12 unit reviews meet the plan's `≥ 3` floor, though adding 1 item for major calculation lessons (`solar-array-sizing`, `single-node-thermal-balance`, `rigid-body-attitude-dynamics`) would strengthen cumulative coverage.
   - **Asymmetric `takeaways`:** All 7 practice lessons in Units 1–2 (`mission.js`) include `takeaways`, while all 37 practice lessons in Units 3–12 omit `takeaways` (optional per the brief, but noticeably uneven across the handoff boundary).
   - **Stale review record:** [`docs/spacecraft-systems-engineering-course-plan.md#L461`](../../spacecraft-systems-engineering-course-plan.md#L461) states *"SC-3 and SC-4 remain assigned to the integration lead"* even though `models.js` already fixed both in `17a92389` (leaving only the JSX wiring / **SSE-1** & **SSE-6** open).

---

## Independent calculation and witness verification

Every worked example across all 44 practice lessons, all 12 unit reviews, the capstone, and `docs/batch-16/verification.md` was recomputed independently in Python `3.15.2` and compared against both lesson prose and `labs/models.js`:

| Domain / lesson | Witness inputs | Independent Python result | Course text & `models.js` | Status |
| --- | --- | --- | --- | --- |
| Geolocation & RSS (`requirements-from-science`) | `h = 550 km, δ = 0.006°` & `0.02°`; RSS `(0.004, 0.003, 0.002)` | `57.6 m` (`58 m`), `192.0 m` (`3.2` pixels); RSS `0.005385°` (`0.0054°`) | `58 m`, `192 m`, `3.2 pixels`, `0.0054°` | **Exact** |
| Mass & inertia (`mass-budget-and-margins`, `volume-and-mass-properties`) | 14 items (`73.3 kg` basic); `1.5 kg` moved `0.20 m` in `83.4 kg`; `81.6 kg` box `0.6×0.6×0.8 m` + `1.8 kg` at `0.8 m` | Predicted `83.355 kg`, margin `11.645 kg` (`12.26%`); CM shift `3.60 mm`; `J_z = 4.896`, `J_x = 6.80 + 1.152 = 7.952 kg·m²` | `83.355 kg`, `11.645 kg` (`12.3%`); `3.6 mm`; `4.90`, `6.80`, `7.95 kg·m²` | **Exact** |
| Power modes (`power-modes-and-energy`) | `50×48 + 6×90 + 4×78 + 35.6×48` W·min over `95.6 min` | `82.68 Wh`, `51.891 W`; +4 min imaging → `85.48 Wh`, `53.649 W` | `82.68 Wh`, `51.9 W`; `85.48 Wh`, `53.6 W` | **Exact** |
| Structures (`launch-loads`, `stiffness`, `strength`, `materials`) | `95 kg × 6g`; Al 7075-T6 tube `r=0.1, t=1.5 mm, L=0.8 m, m=100 kg, FS=1.25`; `0.40 m` Al vs Ti, `ΔT=25 K` | `5.590 kN`; `k_lat = 1.9798 MN/m`, `f_lat = 22.394 Hz`, `f_ax = 146.28 Hz`, `σ = 39.54 MPa`, `MS = 9.177`; `L=0.65 m → 30.58 Hz`; `ΔL = 148 µm` | `5.59 kN`; `22.4 Hz` (`22.39` model), `39.54 MPa`, `MS = 9.18`; `148 µm` | **Exact** |
| Orbit, eclipse, solar array & battery (`power.js`, `verification.md#L23`) | `550 km`, `R_E = 6378.137 km`; `P_d = 53.26 W`, `P_e = 48 W`; `16 W, 36 min, 0.9, 0.2` | `T = 95.6499 min`, `β* = 67.0159°`, `t_e(0°) = 35.6115 min`, `t_e(60°) = 20.5394 min`, `27,494` cycles/5 yr; `P_req = 106.46 W`, EOL `273.48 W/m²`, `0.3893 m²`; battery `105.52 Wh` (`53.33 Wh` for `verification.md`) | Matches lesson text and `models.js` to every reported digit | **Exact** |
| Radiative thermal (`thermal.js`, `verification.md#L24`) | `0.20 m², ε=0.80, 300 K` vs `3 K`; `60 W`; `300 K` net `267 W/m²` for `60 W`; `12 W × 18/96 min` | `73.488 W`; `285.171 K` (`12.02 °C`); `0.2247 m²`; `3.6 Wh`, `2.25 W`; coupled default `16.635 W → 288.24 K (15.09 °C)` | `73.49 W`, `285.17 K (12.02 °C)`, `0.225 m²`, `3.6 Wh`, `2.25 W`, `15.09 °C` | **Exact** |
| Attitude & disturbances (`attitude.js`) | `0.001°` at `550 km`; `30°` slew `J=15, T=0.05`; `2e-5 N·m × 5739 s`; `0.15 / 2e-5` | `9.60 m`; `25.066 s`; `0.1148 N·m·s`; `7,500 s` (`2.083 h`) | `9.6 m`; `25.1 s`; `0.115 N·m·s`; `7,500 s` (`2.08 h`) | **Exact** |
| Communications & data (`avionics.js`, `mission.js`, `trades.js`) | `8.2 GHz, 2000 km`, EIRP `20 dBW`, loss `2 dB`, `G/T 16`, `100 Mbit/s`; `6` & `10 min/orbit` at `20 Mbit/s`, `32 min/day` | `λ = 0.03656 m`, `FSPL = 176.745 dB`, `C/N0 = 85.855 dB-Hz`, `Eb/N0 = 5.855 dB`, margin `1.86 dB` (`-1.15 dB` at `200 Mbit/s`); `108.40` & `180.66 Gbit/day` vs `172.8 Gbit/day` | Link numbers **exact**; `180.7`/`7.9` vs `180.6`/`7.8` rounding drift (**SSE-7**) | **Exact** (minor rounding drift) |
| Propulsion (`propulsion.js`) | `1 N` at `220 s` & `1500 s`; `95 kg, 50 m/s, 220 s` | `v_e = 2157.46 m/s`, `ṁ = 0.4635 g/s` (`0.0680 g/s` at `1500 s`); `m_p = 2.1763 kg` (`1.088 kg` for `47.5 kg`) | `2,157 m/s`, `0.464 g/s`, `0.068 g/s`, `2.18 kg`, `1.09 kg` | **Exact** |
| Reliability (`dependability.js`, `Redundancy.jsx`) | Two `0.90` parallel + `0.95` shared; `2-of-3` at `0.90`; `Redundancy.jsx` default (`5 yr, 4e-6, 1e-6`) | `0.9405`; `0.972`; lab default `1-of-2`: `0.974140` indep × `0.957117` CC = `0.932365` (`93.2%`) | Lesson text & `models.js` **exact**; **`Redundancy.jsx` broken (`97.4%`)** (**SSE-1**) | **Lesson exact; lab P1 regression** |

---

## Primary-source spot-check record

Substantive technical facts and standards citations were independently checked against primary public sources on 11 December 2026:

| Fact / standard checked | Course claim | Primary source confirmed | Result |
| --- | --- | --- | --- |
| **Stefan–Boltzmann constant $\sigma$** | `5.670374419 × 10⁻⁸ W/(m²·K⁴)` (exact) | NIST CODATA 2018 / 2022 exact SI value (`5.670 374 419... × 10⁻⁸ W·m⁻²·K⁻⁴`) | **Confirmed** |
| **Earth physical constants** | `S_0 = 1361 W/m²`, equatorial radius `6378.137 km`, Bond albedo `0.294` (rounded to `0.30` for teaching) | NASA NSSDCA Earth Fact Sheet (`1361 W/m²`, `6378.137 km`, `0.294`) | **Confirmed** |
| **CubeSat form-factor dimensions** | 1U `100×100×113.5 mm`, 3U `100×100×340.5 mm`, 6U `100×226.3×366 mm`, 12U `226.3×226.3×366 mm` | Cal Poly CubeSat Design Specification Rev. 14.1 & NASA SST-SOA Ch. 6 Table 6-1 | **Confirmed** |
| **Small-spacecraft propulsion $I_{sp}$ classes** | Cold gas `60 s`, monopropellant `220 s`, electric `1,500 s` as illustrative values inside NASA SOA ranges | NASA SST-SOA Ch. 4 (*In-Space Propulsion*): cold gas ~`50–75 s` (40–110 s range), hydrazine monopropellant `210–235 s` (180–285 s), Hall/ion electric `1,000–3,000+ s` | **Confirmed** |
| **CCSDS Space Packet primary header** | 6 octets (48 bits): Identification (16 bits), Sequence Control (16 bits), Packet Data Length = data octets minus 1 (16 bits) | CCSDS 133.0-B-2 (*Space Packet Protocol*), §§4.1.3 and 4.1.3.5 | **Confirmed** |
| **Orbital debris passivation requirement** | Passivation reduces stored energy at end of mission per NASA-STD-8719.14C req. 4.4-2 | NASA-STD-8719.14C (*Process for Limiting Orbital Debris*), Requirement 4.4-2 (deplete/control stored chemical, pressure, electrical, mechanical energy to prevent post-mission breakup) | **Confirmed** |
| **Environmental & structural verification standards** | `GSFC-STD-7000B` (GEVS), `NASA-STD-5001B`, `ECSS-E-ST-10-03C` (qualification, acceptance, protoflight) | NASA Standards & ECSS titles and scopes confirmed | **Confirmed** |
| **Handbook metal properties** | Al 7075-T6 (`71.7 GPa`, `2810 kg/m³`, `503 MPa`, `23.4 × 10⁻⁶ K⁻¹`); Ti-6Al-4V (`113.8 GPa`, `4430 kg/m³`, `880 MPa`, `8.6 × 10⁻⁶ K⁻¹`) | Standard aerospace material property references (ASM / MatWeb typical room-temperature values; course explicitly labels them *"Not design allowables"*) | **Confirmed** |

---

## Two-source coverage and curriculum sequence audit

- **Two-source curriculum coverage:** Every row of MIT 16.851 (*Satellite Engineering*, Lectures 1–24), NASA SST-SOA (Chapters 2–13), and the Batch 16 topic list is explicitly mapped in `docs/spacecraft-systems-engineering-course-plan.md#L103-L144` to a valid lesson ID, deferred candidate, or owned sibling course (`Orbital Mechanics`, `Space Mission Operations`, `Space Environment`). Zero orphan IDs; all 58 implemented lesson IDs match the plan outline in exact order.
- **Instructional sequence & prerequisites:** All 12 units open with an explanation-only reading (`intro: true, questions: []`); both conceptual bridges (`thermal-response-bridge`, `attitude-feedback-bridge`) precede the first calculation lesson that uses them; all prerequisite links point strictly backward; all 4 overview cross-course preparation links and all inline lesson refresher links resolve cleanly to published courses with zero cycles; peer Batch 16 courses (`Space Mission Operations & Ground Systems`, `Space Environment & Space Weather`) appear only as unlinked *Further study* in `reference.js#L62`.
- **Plain-English check coverage:** All **58 / 58 lessons** (14 introductions/bridges + 44 practice lessons), 55 glossary entries (0 unused), and 18 `notation.js` maps (matching all 18 lessons containing TeX equations, with 0 mismatches) were inspected directly. Prose is clear, concrete, and accessible to a non-aerospace STEM practitioner, with the specific gaps documented in **SSE-3** and **SSE-7**.

---

## Tests executed and validation limits

### Executed checks (on `e05c89a2`)

1. `node --test test/spacecraft-systems-engineering-models.test.js` — **18 / 18 passed** (`0` failures).
2. `node --import <in-memory react lazy/createElement hook> --test test/spacecraft-systems-engineering.test.js` — **2 / 2 passed** (`0` failures; verified plan-outline parity, 12 unit openings, backward prerequisites, coverage-map resolution, cross-course preparation links, 11 labs, 17 figures, and `react.lazy` entry points).
3. Independent Python `3.15.2` script — verified all analytical witnesses, worked examples, and `Redundancy.jsx` / `Structure.jsx` / `coupledTrade` calculations listed above.
4. Independent Node `v26.14.0` structural and editorial audit script — checked all 58 lessons, 86 scored items (key positions and choice-length ratios), 55 glossary terms, 18 equation-notation maps, source provenance, US vs. international English spelling, doubled words, unexpanded abbreviations, and unguarded model boundaries.

### Validation limits

- **No `node_modules` installed in isolated worktree `t3-dbd6e2c8-43fdab1dad179c78`:** Consequently, `npm run build` (`vite`), `npm run typecheck` (`tsc`), full `npm test` (including PostgreSQL suites), and `npm run test:browser` (`browser/spacecraft-systems-engineering.spec.js` in Playwright Chromium at 320 px / 1,280 px, light/dark themes, and 200% font scaling) **could not be executed directly in this isolated checkout**.
- **Consequence:** Live DOM/CSS rendering checks (such as computed glyph bounding boxes in `CoupledTrade.jsx`, `Eclipse.jsx`, and `Illustration.jsx` for **SSE-4**, KaTeX rendering, and keyboard focus management) were verified via static JSX/CSS/SVG coordinate geometry rather than a live Chromium run. Run `npm run build`, `npm run typecheck`, `npm test`, and `npm run test:browser` on the integrated Batch 16 branch after applying **SSE-1** through **SSE-6**.
- **Human SME review:** Remains open per [`docs/course-agent-brief.md#L254`](../../course-agent-brief.md#L254).
