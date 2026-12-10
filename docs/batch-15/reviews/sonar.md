# Independent Sonar & Underwater Acoustics course review

- **Reviewed date:** 9 December 2026
- **Reviewed commit:** `f88e1a897b11494342dc2a49a4abcfe2899a275d` (`t3/review-sonar-course` / `course/batch-15`, five Batch 15 courses registered)
- **Context:** Scientific and civilian hydrography, oceanography, fisheries, environmental monitoring, and underwater robotics only. Zero prohibited non-civilian terminology appears across the 19 course source files.
- **Standards checked against:** [Course plan](../../sonar-underwater-acoustics-course-plan.md), [Editorial rubric](../../course-agent-brief.md#editorial-rubric), [Course expectations](../../course-expectations.md#plain-english-at-every-level), [Batch 15 preflight](../preflight.md), [Batch 15 visual design §1, §4, §7–§9](../visual-design.md#4-course-3--sonar--underwater-acoustics-civilian-hydrography--oceanography-only), and [Batch 15 verification](../verification.md).

## Reviewed scope

All **19** course implementation files, the course plan, the focused test suite, and the registration entries were inspected directly:

- **Curriculum & prose (36 / 36 lessons, 9 units, 3 groups):** All 9 explanation-only unit introductions and all 27 practice lessons across [`content/sound.js`](../../../src/courses/sonar-underwater-acoustics/content/sound.js), [`content/instruments.js`](../../../src/courses/sonar-underwater-acoustics/content/instruments.js), [`content/mapping.js`](../../../src/courses/sonar-underwater-acoustics/content/mapping.js), and [`content/survey.js`](../../../src/courses/sonar-underwater-acoustics/content/survey.js), checked for technical accuracy, plain-English standard, first-use abbreviations, prerequisite ordering, and worked/practice arithmetic.
- **Assessments (59 / 59 scored items + capstone task):** All 27 lesson knowledge checks, 27 unit review items, and 5 capstone closed items plus written task and criteria in [`content/assessments.js`](../../../src/courses/sonar-underwater-acoustics/content/assessments.js).
- **Labs & pure models (9 / 9 labs):** [`labs/models.js`](../../../src/courses/sonar-underwater-acoustics/labs/models.js) (executed directly in Node 26.14.0 across default, extreme, and adversarial inputs), plus all UI modules: [`labs/SpeedLabs.jsx`](../../../src/courses/sonar-underwater-acoustics/labs/SpeedLabs.jsx), [`labs/PropagationLabs.jsx`](../../../src/courses/sonar-underwater-acoustics/labs/PropagationLabs.jsx), [`labs/EchoLabs.jsx`](../../../src/courses/sonar-underwater-acoustics/labs/EchoLabs.jsx), [`labs/SpectrogramLab.jsx`](../../../src/courses/sonar-underwater-acoustics/labs/SpectrogramLab.jsx), [`labs/SurveyLabs.jsx`](../../../src/courses/sonar-underwater-acoustics/labs/SurveyLabs.jsx), [`labs/LabControls.jsx`](../../../src/courses/sonar-underwater-acoustics/labs/LabControls.jsx), and [`labs/sonar-labs.css`](../../../src/courses/sonar-underwater-acoustics/labs/sonar-labs.css).
- **Reference, sources & static figures (16 / 16 figures):** [`Illustration.jsx`](../../../src/courses/sonar-underwater-acoustics/Illustration.jsx), [`content/reference.js`](../../../src/courses/sonar-underwater-acoustics/content/reference.js), [`content/sources.js`](../../../src/courses/sonar-underwater-acoustics/content/sources.js), [`Sources.jsx`](../../../src/courses/sonar-underwater-acoustics/Sources.jsx), [`course.js`](../../../src/courses/sonar-underwater-acoustics/course.js), [`src/courses.js`](../../../src/courses.js#L100-L105), and [`test/sonar-underwater-acoustics.test.js`](../../../test/sonar-underwater-acoustics.test.js).

### Status of early plan/draft-model review items (`plans-and-models.md`)

- **Early F5 (`swathReconstruction` turning rays and bottom bounce):** Resolved. `steeredSine >= 1` and `!truth.events.hitBottom` now return explicit missing soundings (`estimatedDepth: null`), and `processingLayers` appends a dynamic bottom extension (`models.js#L749-L767`).
- **Early F6 (`echoTrace` > 150 m truncation):** Partially resolved. Silent lock onto the fish school is prevented (`bottomCaptured` guard), but `EchoLab`'s depth slider still reaches `200 m` while truncating every depth `≥ 150 m` (see **S4** below).
- **Early F11 (`usblFix`, `rayleighReflection`, `tonalSnr`, `adcpProfile`, `absorptionCoefficient`, `transmissionLoss`):** Mostly resolved (`usblFix` projects `rangeSigma * cos(depression)`, `-0` phase flip fixed, invalid-input `RangeError` / `null` guards added). Soft-mud intromission explanation and exact-null tolerance remain open (**S7**).
- **Early F12 (S-44 Ed. 6.2.0, visual-contract reconciliation, outline prerequisites, DOSITS):** Mostly resolved. Citations and models use IHO S-44 Ed. 6.2.0 (Oct 2024), visual reconciliation documents Ainslie–McColm and constant-speed layers, and outline prerequisites are populated. One unretrieved DOSITS citation remains in `listening-to-marine-life` (**S9**).

---

## Priority summary

| ID | Priority | Area | Location | Finding |
| --- | --- | --- | --- | --- |
| S1 | **P1** | Refraction & turning rays | `labs/models.js` (`traceRay`, `rayFan`), `labs/SpeedLabs.jsx` | `0°` horizontal ray ignores Snell refraction in every non-constant profile and punches through shadow zones; constant-layer turning rays under-shoot exact linear-gradient turning range by `10–23%` |
| S2 | **P1** | Spectrogram & Doppler | `labs/models.js` (`dopplerRecord`), `labs/SpectrogramLab.jsx` | Negative slider speeds in passive CPA mode invert the physical Doppler sign (redshift while range shrinks, blueshift while range grows); default passive CPA shift (`±0.425 Hz`) is `~18×` smaller than FFT bin spacing (`7.81 Hz`) |
| S3 | **P1** | Static figure geometry | `Illustration.jsx` (`SideScan`) | Straight side-scan slant ray bends by `18.4°` at the object top, inflating drawn shadow length `2.7×` and breaking the similar-triangles proof |
| S4 | **P2** | Time-of-flight lab | `labs/EchoLabs.jsx`, `labs/models.js` (`echoTrace`) | `EchoLab` depth slider spans `5–200 m` but hard-truncates all depths `150–200 m` (`27.5%` of slider steps) to `"No pick"` |
| S5 | **P2** | Sound speed presets | `labs/models.js` (`presetSoundSpeed`), `labs/SpeedLabs.jsx` | `duct` preset inverts into a deep warming layer (`6 °C` surface over `8 °C` deep) at `surfaceTemperature = 9 °C`; slider label does not match actual surface temperature in `mixed` (`T−6`) and `duct` (`T−3`) |
| S6 | **P2** | Visual, a11y & notation contracts | `Illustration.jsx`, `labs/LabControls.jsx`, `content/reference.js` | Light-theme SVG text contrast fail (`3.90:1` on `color.lime` in `Decibels`), missing SVG text halos, missing `revealFocusedTable`/`scrollHorizontally` on wide lab tables, and missing `equationNotation` entry for `M` in `transducers-hydrophones-and-calibration` |
| S7 | **P2** | Seabed reflection | `labs/models.js` (`rayleighReflection`), `content/sound.js`, `labs/PropagationLabs.jsx` | `Soft mud` exhibits an unexplained angle of intromission near `10.21°` (`46.2 dB` notch at `10°`, `180°` phase jump); floating-point residual at exact intromission emits `305.75 dB` instead of `null` |
| S8 | **P3** | Assessments | `content/assessments.js`, lesson `check` items | All 9 unit reviews repeat the exact `0, 1, 2` answer pattern; `19/27` (`70%`) knowledge checks use index `0` and `17/27` make the key strictly longest; several distractors are off-topic |
| S9 | **P3** | Sources view & citations | `Sources.jsx`, `docs/sonar-underwater-acoustics-course-plan.md`, `content/survey.js` | Learner `Sources` view exposes internal repo paths (`test/sonar-underwater-acoustics.test.js`), `Batch 15` note, and a dangling `"see below"` pointer; `listening-to-marine-life` still cites unretrieved DOSITS |
| S10 | **P3** | Lab prompts, glossary & helper guards | `content/instruments.js`, `content/survey.js`, `content/reference.js`, `labs/models.js`, `Illustration.jsx` | `echo-timing-and-range-resolution` prompt contradicts default `EchoLab` state; `SwathLab` has no one-click unbiased preset; 2 glossary terms (`Sound speed profile`, `Bathymetry`) do not match prose forms; minor helper-API and figure polish |

---

## P1 · Material technical and physical model defects

### S1 · Horizontal (`0°`) ray bypasses Snell refraction and penetrates shadow zones (`traceRay` / `rayFan`)
- **Location:** [`src/courses/sonar-underwater-acoustics/labs/models.js#L205-L210,L275-L292`](../../../src/courses/sonar-underwater-acoustics/labs/models.js#L205-L210), [`src/courses/sonar-underwater-acoustics/labs/SpeedLabs.jsx#L49-L100`](../../../src/courses/sonar-underwater-acoustics/labs/SpeedLabs.jsx#L49-L100) (lessons `refraction-through-layers`, `ducts-channels-and-shadow-zones`).
- **Reproducible inputs and observed outputs (Node 26.14.0):**
  - `rayFan` generates an odd symmetric fan (`7` displayed rays, `61` coverage rays), so `launchAngleDeg === 0` is always traced.
  - `traceRay` short-circuits `if (launchAngleDeg === 0)` (`#L205-L210`) to a flat line `[[0, z], [maxRange, z]]` regardless of $dc/dz$.
  - **Summer thermocline** (`z = 12 m`, `surfaceTemperature = 16 °C`): local gradient is $dc/dz = -3.887\text{ s}^{-1}$, giving radius of curvature $R = c/|dc/dz| = 385.6\text{ m}$. A physical `0°` ray curves sharply downward and strikes the `40 m` seabed near `x ≈ 147 m`. Observed: `traceRay` outputs `[[0, 12], [1200, 12]]` (`turns = 0`, `bottom = 0`).
  - **Deep sound channel (Munk)** off-axis at `sourceDepth = 500 m` (directly instructed by `ducts-channels-and-shadow-zones` `labPrompt`: *"Move the source away from the local speed minimum and inspect the turning depths"*): `+5°` oscillates between `380.0 m` and `3010.0 m` (`turns = 3`), whereas `0°` flies flat at `500.0 m` for `100 km` (`minDepth = 500`, `maxDepth = 500`, `turns = 0`, `firstTurnOrBottom = —`) instead of bending immediately toward the `1300 m` SOFAR axis.
  - **Shadow-grid contamination:** Because the unrefracted `0°` ray runs in the 61-ray fan (`#L281`), the depth row containing `sourceDepth` is always marked visited all the way to `maxRange`, suppressing shadow-zone hatching even where every physical ray bends away.
  - **Constant-layer shallow turning-ray error:** In an isothermal linear gradient $c(z) = 1500 + 0.017 z$ over `300 m` (`200` constant-speed layers, `1.5 m` thick), a `1°` downward ray from `20 m` turns at `x = 1191.5 m, z = 33.00 m` versus the exact circular-arc turning point `x = 1540.5 m, z = 33.44 m` (**−22.7% range error**, `349 m` short); at `2°`, `x = 2761.7 m` vs `3081.9 m` (**−10.4%**, `320 m` short), because stairstep layers reflect at the layer interface before the continuous turning depth.
- **Repair:** Upgrade `traceRay` to piecewise-linear $c(z)$ layers with exact closed-form circular-arc segments (as originally specified in [visual design §4.2 Lab 3A](../visual-design.md#L257)), which eliminates both the `0°` horizontal bug and the `10–23%` turning-range bias while preserving constant-speed layers as the $g \to 0$ limit. As an interim floor if constant-speed layers are kept, do not short-circuit `launchAngleDeg === 0` when neighboring layers differ: launch it into the lower-speed neighbor (or exclude `0°` from a constant-speed-layer fan where $dc/dz \neq 0$).

### S2 · Passive CPA Doppler inverts physical closing/opening sign for negative slider speeds (`dopplerRecord`)
- **Location:** [`src/courses/sonar-underwater-acoustics/labs/models.js#L615-L623`](../../../src/courses/sonar-underwater-acoustics/labs/models.js#L615-L623), [`src/courses/sonar-underwater-acoustics/labs/SpectrogramLab.jsx#L72-L73`](../../../src/courses/sonar-underwater-acoustics/labs/SpectrogramLab.jsx#L72-L73) (lesson `correlation-doppler-and-multipath`, whose `labPrompt` explicitly asks learners to *"Try positive, zero and negative radial speed in the Doppler scenes"*).
- **Reproducible inputs and observed outputs (Node 26.14.0):**
  - `dopplerRecord({ mode: 'passive', frequencyHz: 300, speed: -3 })`:
    - `t = 0 s`: `range = 8.49 m`, `radial = -2.121 m/s` (`Opening`), `shift = -0.424 Hz`
    - `t = 1 s`: `range = 6.71 m`, `radial = -1.342 m/s` (`Opening`), `shift = -0.268 Hz`
    - `t = 2 s` (CPA): `range = 6.00 m`, `radial = 0.000 m/s`, `shift = 0.000 Hz`
    - `t = 3 s`: `range = 6.71 m`, `radial = +1.342 m/s` (`Closing`), `shift = +0.269 Hz`
    - `t = 4 s`: `range = 8.49 m`, `radial = +2.121 m/s` (`Closing`), `shift = +0.425 Hz`
  - **Root cause:** Line 616 computes `along = Math.abs(speed) * (time - 2)` so range always shrinks for `t < 2 s` and grows for `t > 2 s`, while line 618 computes `radial = -speed * along / range` using signed `speed`. For any `speed < 0`, the vessel reports negative closing speed (redshifted/opening) while approaching CPA and positive closing speed (blueshifted/closing) while receding — violating $v_r = -dr/dt = -|v|\,\text{along}/r$, which is strictly positive before CPA and negative after CPA regardless of travel direction.
  - **Secondary spectrogram visibility defect in the same scene:** At default `doppler-passive` (`300 Hz`, `3 m/s`, `128 ms` window → `binSpacing = 7.81 Hz`), the total CPA Doppler swing is only `±0.425 Hz` (`0.11` of a single FFT bin; even at the longest `256 ms` window, `binSpacing = 3.91 Hz` is `9×` wider than the shift), so the spectrogram shows a flat horizontal line rather than a discernible S-curve.
- **Repair:** Compute `radial = -Math.abs(speed) * along / range` for the CPA pass and bound the passive pass slider to non-negative speed (`0..10 m/s`, labeled `"Vessel speed past mooring"`), reserving signed radial speed for the active constant-velocity scene (or offer a constant-radial-velocity passive mode when signed speed is selected). To make the passive CPA S-curve resolvable in the `4 kHz` spectrogram, use a higher default emitted frequency (e.g., `800–1500 Hz`) and/or higher speed/window length so `2 Δf_max` spans multiple bins.

### S3 · Side-scan static figure bends a straight slant ray by `18.4°` at the object top (`Illustration.jsx`)
- **Location:** [`src/courses/sonar-underwater-acoustics/Illustration.jsx#L208-L220,L274`](../../../src/courses/sonar-underwater-acoustics/Illustration.jsx#L208-L220) (lesson `side-scan-imaging-and-backscatter`).
- **Reproducible geometry check:**
  - The lesson derives $h = H L_s / x_e$ from similar triangles formed by a straight ray from the towfish through the top of the object to the shadow end, and the figure caption says *"Extend the ray through the top of the object to the end of the shadow."*
  - Line 213 draws `M90 38L212 111 298 130` (towfish `(90, 38)`, object apex `(212, 111)`, shadow end `(298, 130)` on flat seabed `y = 130`).
  - Segment 1 has slope `(111 - 38) / (212 - 90) = 0.5984` (`30.89°` below horizontal); Segment 2 has slope `(130 - 111) / (298 - 212) = 0.2209` (`12.46°`) — an **`18.44°` kink** at the object peak.
  - A straight ray from `(90, 38)` through `(212, 111)` actually intersects `y = 130` at **`x = 243.75`** (`L_s = 31.75` vs drawn `86`, `2.71×` longer than geometric similarity allows).
- **Repair:** Place the towfish, object apex, and shadow end strictly on one straight line — e.g., keep towfish `(90, 38)` and shadow end `(298, 130)` and place the object apex at `(212, 92)` (`h = 38`, `H = 92`, `x_e = 208`, `L_s = 86`, verifying `H · L_s / x_e = 92 × 86 / 208 = 38.04`), or keep the object at `(212, 111)` and move the shadow end and `L_s` bracket to `x = 244`.

---

## P2 · Model contracts, visual/accessibility defects, and technical completeness

### S4 · `EchoLab` depth slider leaves `150–200 m` (`27.5%` of steps) permanently truncated
- **Location:** [`src/courses/sonar-underwater-acoustics/labs/EchoLabs.jsx#L30,L53-L55,L61`](../../../src/courses/sonar-underwater-acoustics/labs/EchoLabs.jsx#L30), [`src/courses/sonar-underwater-acoustics/labs/models.js#L493-L501`](../../../src/courses/sonar-underwater-acoustics/labs/models.js#L493-L501) (lessons `echo-timing-and-range-resolution`, `single-beam-echo-sounding`).
- **Reproducible check:** `True depth below head` spans `5..200 m` (step `5`, 40 steps), while `echoTrace` fixes `step = 0.05 ms` and caps `count = 4000`, so `captureEnd = 199.95 ms` (`149.96 m` at `1500 m/s`). For all 11 slider positions `150, 155, …, 200 m`, `bottomTime + pulse > captureEnd` (`bottomCaptured: false`), yielding `reportedDepth: null` (`"No pick"` / `"Truncated · no sounding"`).
- **Repair:** Adapt the sample interval when needed (`step = Math.max(0.05e-3, duration / 4000)`) so all depths up to `200 m` reconstruct cleanly while keeping `count ≤ 4000`, or cap the slider maximum at `145 m`.

### S5 · Surface-duct preset inverts into a deep warming layer at the low end of `RayLab`'s temperature slider
- **Location:** [`src/courses/sonar-underwater-acoustics/labs/models.js#L164-L175`](../../../src/courses/sonar-underwater-acoustics/labs/models.js#L164-L175), [`src/courses/sonar-underwater-acoustics/labs/SpeedLabs.jsx#L66-L67`](../../../src/courses/sonar-underwater-acoustics/labs/SpeedLabs.jsx#L66-L67).
- **Reproducible check:** `RayLab` exposes `"Surface temperature parameter"` from `9 °C` to `26 °C`. In `presetSoundSpeed('duct', z, { surfaceTemperature })`, line 173 evaluates `T = (surfaceTemperature - 3) + (8 - (surfaceTemperature - 3)) * transition(z, 85, 12)`:
  - At `surfaceTemperature = 9 °C`: `c(0) = 1474.65 m/s` (`6 °C`) over `c(150) = 1484.86 m/s` (`8 °C`), turning `"Surface duct over a thermocline"` into a deep warming inversion with no downward-refracting thermocline. At `11 °C`, the entire column is isothermal `8 °C`.
  - Meanwhile, the same slider sets actual surface temperature to `T` in `summer`, `T − 3` in `duct`, and `T − 6` in `mixed`, so the displayed slider value does not equal surface water temperature in two of the three presets.
- **Repair:** Let the slider directly control actual surface temperature `T_s`, remove the hidden `-6 °C` / `-3 °C` offsets, and keep `duct` cooling below the mixed layer (e.g., deep temperature `Math.min(8, T_s - 4)` or preset-specific slider bounds `12..26 °C` for `duct`).

### S6 · WCAG 2.2 AA contrast, table keyboard scrolling, and equation-legend contract gaps
- **Locations:**
  - [`src/courses/sonar-underwater-acoustics/Illustration.jsx#L8-L10,L76`](../../../src/courses/sonar-underwater-acoustics/Illustration.jsx#L76)
  - [`src/courses/sonar-underwater-acoustics/labs/LabControls.jsx#L13-L25`](../../../src/courses/sonar-underwater-acoustics/labs/LabControls.jsx#L13-L25)
  - [`src/courses/sonar-underwater-acoustics/content/reference.js#L90-L138`](../../../src/courses/sonar-underwater-acoustics/content/reference.js#L90-L138)
- **Evidence:**
  1. **Light-theme SVG text contrast fail (WCAG 2.2 SC 1.4.3 / Visual Design §1.1 & §9.4):** `Decibels` (`Illustration.jsx#L76`) renders `<Label ... tone={color.lime}>32.04 dB re 1 µPa</Label>` using `--chart-primary` (`#d84b12`) against `--plot` (`#f7f5ef`), independently verified at **3.90 : 1** (`< 4.5 : 1` required for 13 px SVG text). Also `<Label>` omits `paintOrder="stroke" stroke="var(--chart-halo)" strokeWidth="3" strokeLinejoin="round"` required by §1.1 where labels sit near/over lines (`Snell`, `SoundChannel`, `Multipath`, `Multibeam`).
  2. **Missing keyboard horizontal-scroll and focus-reveal hooks (Visual Design §1.2 & §9.7):** `DataTable` in `LabControls.jsx#L16` renders `<div className="sonar-table-scroll" role="region" aria-label={title} tabIndex={0}>` without `onFocus={revealFocusedTable}` or `onKeyDown={scrollHorizontally}`, omitting Batch 15 keyboard panning and sticky-header clearance on 6–7 column tables (`RayLab`, `SwathLab`, `SpectrogramLab`).
  3. **Undefined symbol `M` in keyboard equation legend:** `transducers-hydrophones-and-calibration` (`content/instruments.js#L23`) uses `$M$` and `$20\log_{10}[M/(1\,\mathrm{V/\mu Pa})]$`, but `equationNotation` in `reference.js` has no entry for `transducers-hydrophones-and-calibration`, and `"For receive sensitivity $M$"` does not match `readDefinitions` in [`src/components/lesson/equation-notation.js#L130`](../../../src/components/lesson/equation-notation.js#L130).
- **Repair:** Use `var(--text)` (with halo) on `Illustration.jsx#L76` and add stroke halo to `<Label>`; wire `revealFocusedTable` and `scrollHorizontally` in `LabControls.jsx#L16`; add `'transducers-hydrophones-and-calibration': { M: 'Hydrophone receive sensitivity in volts per micropascal.' }` to `reference.js`.

### S7 · Unexplained Rayleigh angle of intromission in `Soft mud` preset and near-null loss spike
- **Location:** [`src/courses/sonar-underwater-acoustics/labs/models.js#L314,L325-L357`](../../../src/courses/sonar-underwater-acoustics/labs/models.js#L314), [`src/courses/sonar-underwater-acoustics/labs/PropagationLabs.jsx#L12-L52`](../../../src/courses/sonar-underwater-acoustics/labs/PropagationLabs.jsx#L12-L52), [`src/courses/sonar-underwater-acoustics/content/sound.js#L158-L173`](../../../src/courses/sonar-underwater-acoustics/content/sound.js#L158-L173).
- **Reproducible check:** Because `seabeds.mud` has $\rho_2 > \rho_1$ (`1400 > 1025 kg/m³`) and $c_2 < c_1$ (`1480 < 1500 m/s`), fluid-fluid Rayleigh theory produces a zero-reflection **angle of intromission** at $\theta_{\text{int}} = \arcsin\sqrt{(n^2-1)/(m^2-1)} = 10.212652^\circ$. At the integer slider position `10°`, `|R| = 0.0049` (`46.22 dB` bottom loss) and phase jumps by `180°` across `10.2°`; at exact `10.212652°`, floating-point residual `|R| = 5.16e-16` bypasses `magnitude > 0` (`#L354`) and reports `bottomLossDb = 305.75 dB` rather than `null`. Neither `reflection-and-transmission` nor `ReflectionLab`'s caption mentions the angle of intromission.
- **Repair:** Add a brief sentence in `reflection-and-transmission` and `ReflectionLab`'s caption explaining that a slower, denser fluid layer has no critical angle and instead has an angle of intromission where reflection vanishes; use a tolerance (`magnitude > 1e-12`) in `rayleighReflection` before computing `-20 * log10(magnitude)` and `atan2`.

---

## P3 · Assessment quality, Sources hygiene, lab prompts, and minor polish

### S8 · Predictable scored-item answer keys and uneven distractors
- **Location:** [`src/courses/sonar-underwater-acoustics/content/assessments.js#L7-L59`](../../../src/courses/sonar-underwater-acoustics/content/assessments.js#L7-L59) and lesson `check` items across `content/{sound,instruments,mapping,survey}.js`.
- **Audit results (all 59 scored items checked):**
  - **Unit reviews (27 items):** Every single one of the **9 unit reviews** uses the exact repeating key order **`0, 1, 2`** (Choice A, B, C in sequence across all 9 units).
  - **Knowledge checks (27 items):** **19 / 27 (`70.4%`)** place the correct answer at index **`0`** (including **16 / 18** in Units 4–9), and **17 / 27 (`63.0%`)** make the correct choice strictly the longest option.
  - **Distractor quality:** Several items pair a detailed correct sentence against short off-topic distractors rather than plausible domain misconceptions — e.g., `corrections-review/coverage` (`100` chars vs `35` chars), `applications-review/cable` (`"A marine-life call count."`), `applications-review/calls` (`"Only the profiler’s beam angle."`), `sound-speed-review/shadow` (`"The source level is a pressure ratio."`), and `correlation-doppler-and-multipath` check (`"Its pressure reference is in pascals."`).
- **Repair:** Vary correct-choice indices across knowledge checks and unit reviews, equalize choice structure/length, and replace off-topic distractors with realistic acoustic/hydrographic misconceptions (keeping stable question IDs).

### S9 · Internal repository notes leak into learner `Sources` view, plus one unretrieved DOSITS citation
- **Location:** [`src/courses/sonar-underwater-acoustics/Sources.jsx#L14-L19`](../../../src/courses/sonar-underwater-acoustics/Sources.jsx#L14-L19), [`docs/sonar-underwater-acoustics-course-plan.md#L114,L117,L240`](../../sonar-underwater-acoustics-course-plan.md#L240), [`src/courses/sonar-underwater-acoustics/content/survey.js#L94`](../../../src/courses/sonar-underwater-acoustics/content/survey.js#L94).
- **Evidence:**
  - `Sources.jsx` slices `## Technical verification register` into the learner UI, exposing `"Each witness below is reproduced by \`test/sonar-underwater-acoustics.test.js\`."` and status entries `"Test (independent implementation in the test file)"`.
  - The `Curriculum coverage` tab includes `"owned by the LiDAR course in Batch 15"` (`plan#L114`) and `"Excluded by title, see below"` (`plan#L117`), while `## Excluded topics` is omitted from `Sources.jsx`.
  - `listening-to-marine-life` (`survey.js#L94`) cites `s.dosits('marine life and passive listening')` (`https://dosits.org/`), which `plan#L68` documents as `"Cited, not retrieved"` (HTTP 403). No numbers rely on DOSITS (NOAA Ocean Exploration and MIT 2.682 are also cited).
- **Repair:** Render learner-facing verification and coverage copy without repo file paths or batch numbers, fix the dangling `"see below"` note, and replace or clearly annotate the unretrieved DOSITS lesson link (e.g., using inspected NPL Good Practice Guide 133).

### S10 · Minor lab prompt, glossary, abbreviation, figure, and helper-API polish
- **Locations:** [`content/instruments.js#L85`](../../../src/courses/sonar-underwater-acoustics/content/instruments.js#L85), [`content/survey.js#L23`](../../../src/courses/sonar-underwater-acoustics/content/survey.js#L23), [`content/reference.js#L16,L56`](../../../src/courses/sonar-underwater-acoustics/content/reference.js#L16), [`labs/models.js#L41,L60,L78,L122,L470,L596,L674`](../../../src/courses/sonar-underwater-acoustics/labs/models.js#L596), [`Illustration.jsx#L90,L188-L189`](../../../src/courses/sonar-underwater-acoustics/Illustration.jsx#L90).
- **Items:**
  1. **`echo-timing-and-range-resolution` prompt vs default state:** `instruments.js#L85` tells learners *"Turn on the fish echo, raise noise and switch from first threshold crossing to a pulse-matched search"*, but `EchoLab` opens with `school = true` and `method = 'matched'` already active. Pass `labOptions: { initialMethod: 'threshold' }` or reword the prompt.
  2. **`reducing-soundings-to-a-datum` prompt vs `SwathLab`:** `survey.js#L23` asks learners to *"Restore the true profile"*, which requires both changing `"Reconstruction assumption"` away from `'no-cast'` and zeroing `"Assumed speed bias"` from `14 m/s` (no unbiased preset).
  3. **Unused glossary match strings:** `'Sound speed profile'` (prose uses hyphenated `'sound-speed profile'`) and `'Bathymetry'` (prose uses `'bathymetric'`) never highlight unless those forms are added as aliases.
  4. **Plain-English abbreviation check (36 / 36 lessons):** Strong overall — `CTD`, `RMS`, `SOFAR`, `SNR`, `FFT`, `ADCP`, `LBL`, `SBL`, `USBL`, `AUV`, `DVL`, `TPU`, `TVU`, `THU`, `IHO`, and `TEOS-10` are all spelled out at first use in every lesson where they appear. Only `dB` appears without `"decibel"` in `spreading-and-absorption`, `transducers-hydrophones-and-calibration`, and `listening-to-marine-life` (minor, since `dB` is taught in Unit 1).
  5. **Minor static-figure geometry polish & dead code:** `Snell` (`Illustration.jsx#L90`) draws $\theta_2 = 27.8^\circ$ vs exact Snell $29.7^\circ$ for `1500 → 1530 m/s` (right bending direction, `1.9°` schematic exaggeration); `Multipath` (`#L188-L189`) draws surface/bottom reflection points slightly off exact specular (`x = 190` vs `180`, `222` vs `228`). `hydrophoneRecord`'s `'passing'` branch (`models.js#L596-L602`) is unused by any lab or test.
  6. **Pure-helper boundary guards (`models.js`):** Outside lab slider ranges, `harmonicMeanSpeed([{z:0,c:1500},{z:0,c:1500}])` returns `NaN`, `planeWaveIntensity(1, 0, 1500)` and `oneWayReceivedFrequency(1500, 1000)` return `Infinity`, `swathWidth(20, 90)` returns `6.53e17`, and `soundPressureLevel(0)` / `addLevels([])` return `-6466` / `-3233` via `Number.MIN_VALUE` clamping.

---

## Independent numerical and primary-source verification

Every worked example, practice item, assessment key, and capstone calculation across all 9 units was independently recomputed in Python 3, and `labs/models.js` was probed directly in Node 26.14.0. All **59** scored keys and all **27** worked examples/practice solutions match the independent calculations to their stated rounding.

### Primary-source cross-checks (9 December 2026)

| Source / Standard | Verified clauses & constants | Result |
| --- | --- | --- |
| **IHO S-44 Ed. 6.2.0** (Oct 2024) | Table 1 $\text{TVU}_{\max} = \sqrt{a^2 + (bd)^2}$ at 95% confidence: Exclusive (`0.15 m, 0.0075`), Special (`0.25 m, 0.0075`, THU `2 m`), Order 1a/1b (`0.50 m, 0.013`, THU `5 m + 5% d`), Order 2 (`1.0 m, 0.023`); Order 1a `100%` feature search and `≤ 100%` bathymetric coverage where least depths over significant features and adequate topography are obtained; §3.2.3 vertical uncertainty; Annex D gridded bathymetry; `0.5 kt` flow observation threshold. | Confirmed against `survey.js`, `models.js`, `SurveyLabs.jsx`, and `plan`. |
| **Mackenzie (1981) via NPL Technical Guide** | Exact 9-term coefficients (`1448.96, 4.591, -5.304e-2, 2.374e-4, 1.340, 1.630e-2, 1.675e-7, -1.025e-2, -7.139e-13`); NPL validity `2–30 °C, 25–40 PSU, 0–8000 m` (original paper `-2–30 °C, 30–40 ppt`); check value `(25, 35, 1000) → 1550.7440 m/s`. | Exact match in `sound.js` and `models.js`. |
| **Ainslie & McColm (1998) via NPL Technical Guide** | Exact 3-term formula (`0.106, 0.52, 0.00049`, $f_1 = 0.78\sqrt{S/35}e^{T/26}$, $f_2 = 42 e^{T/17}$, $\exp((\text{pH}-8)/0.56)$, $\exp(-D/6)$, $\exp(-(T/27+D/17))$); independently verified Francois–Garrison (1982) Part II coefficients in `test/sonar-underwater-acoustics.test.js#L172-L182`. | Exact match in `models.js` and test witness. |

### Independent numerical witness table

| Topic / Lesson | Inputs | Independent Python 3 result | Course / model match |
| --- | --- | --- | --- |
| Impedance & intensity (`pressure-and-particle-motion`) | $\rho=1025, c=1500, p_{\text{rms}}=1\text{ Pa}$; air `1.2 × 343` | $Z_w = 1{,}537{,}500\text{ rayl}$, $u = 0.6504\,\mu\text{m/s}$, $I_w = 0.6504\,\mu\text{W/m}^2$, $Z_a = 411.6\text{ rayl}$, $I_a = 2.4295\text{ mW/m}^2$ | Exact (`1,537,500`, `0.650`, `412`, `2.43`) |
| Wavelength & phase (`frequency-wavelength-and-phase`) | $12\text{ kHz}$ & $200\text{ kHz}$ at $1500\text{ m/s}$, $x = 0.03125\text{ m}$ | $\lambda = 0.125\text{ m}$, $0.00750\text{ m}$; lag $= 90.0^\circ$, $\Delta t = 20.83\,\mu\text{s}$ | Exact |
| Decibels (`underwater-decibels`) | $180\text{ dB re } 1\,\mu\text{Pa}$; $40\,\mu\text{Pa}$ | $1000\text{ Pa}$, $153.9794\text{ dB re } 20\,\mu\text{Pa}$, sum $183.0103\text{ dB}$; $32.0412$ / $6.0206\text{ dB}$ | Exact |
| Mackenzie & harmonic mean (`temperature-salinity-and-sound-speed`) | `(15, 35, 0)`; `10 m @ 1507` + `10 m @ 1480`; `5 m @ 1500` + `15 m @ 1470` | $1506.6922\text{ m/s}$; $c_{\text{eff}} = 1493.378\text{ m/s}$ (`26.785 ms`); $1477.387\text{ m/s}$ | Exact |
| Two-layer refraction (`refraction-through-layers`) | `20 m @ 1480`, `30 m @ 1520`, $\phi_1 = 30^\circ$ from vertical | $\phi_2 = 30.8981^\circ$, $x = 29.5003\text{ m}$, $t_{\text{2-way}} = 77.2104\text{ ms}$ | Exact (`traceRay` fails on `0°`, see **S1**) |
| Ainslie–McColm & spreading (`spreading-and-absorption`) | $10^\circ\text{C}, S=35, \text{pH } 8, D=0$, $f = 1, 10, 50, 100\text{ kHz}$ | $\alpha = 0.0613, 0.9866, 15.7097, 34.3410\text{ dB/km}$; $1\text{ km}$ sph `60.99 dB`, cyl `50.99 dB` | Exact |
| Calibration, beams & sonar budget (Unit 4) | $M=-180\text{ dB}$, $L=0.20\text{ m}$ at $100\text{ kHz}$; active $210, 65, -10, 60, 15, 10$ | $0.20\text{ Pa}$ ($106.02\text{ dB}$); $\beta = 3.807^\circ$, footprint $1.330\text{ m}$; $RL = 70\text{ dB}, SE = +15\text{ dB}$ | Exact |
| Echoes, FFT & Doppler (Unit 5) | `24 ms @ 1500`, `0.8 ms` / `10 kHz`; `8000 / 1024`; `100 kHz, +3 m/s` | $18.0\text{ m}$, $0.60\text{ m}$, $0.075\text{ m}$; $7.8125\text{ Hz}$, $0.128\text{ s}$; $+400\text{ Hz}$ / $100{,}200.40\text{ Hz}$ | Exact (passive CPA sign bug at `v < 0`, see **S2**) |
| Mapping, ADCP & positioning (Units 6–7) | `20 m @ ±60°`; side-scan `H=12, Ls=6, xe=24`; ADCP `30° (+0.10, -0.20)`; LBL `(3,4)` | $W = 69.28\text{ m}$; $h = 3.00\text{ m}$; $v = 0.300, w = -0.0577\text{ m/s}$; ranges `5, √65, √45` | Exact (`SideScan` figure kink, see **S3**) |
| Datum reduction & S-44 TVU (Unit 8) | `26 ms`, `D=1.00, q=0.15, h=+0.10, η=+0.85`; Special/1a at `20 m` & `10 m` | $d = 19.70\text{ m}$; $\sigma = 0.1432, \text{TVU}_{95} = 0.2806\text{ m}$; Special@20 `0.2915`, 1a@20 `0.5636`, Special@10 `0.2610 m` | Exact |
| **Kestrel Bay Capstone** (`kestrel-bay-survey-capstone`) | `(15, 32, 5)` & `(8, 35, 15)` `9 m` layers; `60°`; `25 m @ 100 kHz`; `24.1147 ms`; `σ = [0.03,0.12,0.10,0.04,0.04]`; ADCP `z = 10 m` | $c_{\text{up}} = 1503.215$, $c_{\text{lo}} = 1482.660$, $c_{\text{eff}} = 1492.867\text{ m/s}$; $\phi_2 = 58.670^\circ$; $TL_{100} = 28.817\text{ dB}$, $RL = 112.37$, $SE = +39.37\text{ dB}$; $d_m = 18.000$, $d = 18.050\text{ m}$; $\text{TVU}_{95} = 0.3309\text{ m}$ vs Special `0.2843 m` (fail) & 1a `0.5523 m` (pass); ADCP $E = 0.6275, N = 0.3623\text{ m/s}$ | Exact across all 5 closed keys and lab inputs |

---

## Unverified and deferred items

1. **Runtime Node test suite, Vite build, typecheck, and live browser / Playwright verification:** `node_modules` is not installed in this isolated review worktree (`react`, `katex`, and `@playwright/test` are unavailable locally), so `test/sonar-underwater-acoustics.test.js`, `test/batch-15-integration.test.js`, `npm run build`, `npm run typecheck`, live KaTeX rendering, 320 px / 1280 px reflow, 200% zoom, and Chromium/WebKit Playwright suites (`browser/batch-15-courses.spec.js`) were **not** executed here and must be verified by integration after the P1/P2 repairs above.
2. **Paywalled / unretrieved full texts:** Full publisher PDFs for ISO 18405:2017 (beyond ANSI preview and NPL 133), Mackenzie (1981), Ainslie & McColm (1998), Francois & Garrison (1982), Munk (1974), Lurton (2010), and Urick (1983), as well as DOSITS (HTTP 403), were not retrieved in full; formulas were cross-checked via NPL technical guides, IHO S-44 Ed. 6.2.0 public documentation, and independent mathematical checks.
3. **Human SME hydrographic and acoustic sign-off:** Pending independent review by a qualified hydrographer / underwater acoustician to verify clause-level alignment with IHO S-44 Ed. 6.2.0, NOAA HSSD 2026.0.03 / FPM 2020, and ISO 18405:2017 terminology, and to complete an end-to-end learner walk-through of the Kestrel Bay capstone and assistive-technology accessibility checks.
