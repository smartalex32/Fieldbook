# Batch 15 early technical and instructional review — plans and draft models

**Review status:** Plan and draft-model review only (early technical and instructional gate while course authors complete full lesson and lab implementation). Final course review will run on the integrated courses, rendered lessons, assessments, and browser builds.

- **Reviewed date:** 9 December 2026
- **Prepared base:** `aef2c334cc352491fb92318affca4a6d79a6e695` (`course/batch-15` / `t3/batch-15-plan-model-review`)
- **Scope:** All five Batch 15 course plans, all 18 preserved deterministic draft model modules (plus Sonar helper stubs), the Batch 15 preflight, verification, and visual-design contracts, cross-course refresher resolution, primary-source provenance, and reproducible numerical and safety-boundary probes in Node 26.14.0.
- **Excluded already-relayed integration defects:** The following five defects were already identified and relayed during integration handoff and are intentionally excluded from the findings below: (1) signed LiDAR vertical-error dominance (`scanning-models.js`), (2) SAR equality at slope-incidence collapse (`distortion.js`), (3) Sonar uniform-thickness layer index (`models.js`), (4) Graph Theory parallel/antiparallel residual flow reconstruction (`flow-model.js`), and (5) Messaging throttled disconnect catch-up rate and MQTT QoS 2 handshake ordering (`models.js`).

## Inventory of plans and preserved draft models

| Course | Plan | Preserved draft models | Pending models (not yet in base) | Refresher links checked |
| --- | --- | --- | --- | --- |
| LiDAR Engineering & Point Cloud Processing | [Course plan](../../lidar-engineering-point-cloud-processing-course-plan.md) (43 lessons, 10 units, 12 labs) | `ranging-models.js`, `scanning-models.js`, `cloud-models.js`, `registration-models.js` | `terrain`, `tiles`, `change` | 13 / 13 resolved |
| Synthetic Aperture Radar (SAR) & Radar Imaging | [Course plan](../../synthetic-aperture-radar-imaging-course-plan.md) (36 lessons, 9 units, 9 labs) | `common.js`, `geometry.js`, `aperture.js`, `distortion.js`, `speckle.js` | `polarimetry`, `interferogram`, `coherence`, `deformation`, `sar-vs-optical` | 13 / 13 resolved |
| Sonar & Underwater Acoustics | [Course plan](../../sonar-underwater-acoustics-course-plan.md) (36 lessons, 9 units, 9 labs) | `labs/models.js` (all 9 labs), `content/lesson.js`, `content/sources.js` | None (all 9 lab models present) | 6 / 6 resolved |
| Graph Theory & Network Science | [Course plan](../../graph-theory-network-science-course-plan.md) (44 lessons, 9 units, 8 labs) | `graph-core.js`, `fixtures.js`, `centrality-model.js`, `community-model.js`, `flow-model.js`, `random-model.js`, `spectral-model.js` | `process`, `resilience` | 7 / 7 resolved |
| Messaging Protocols & Event-Driven Architecture | [Course plan](../../messaging-protocols-event-driven-architecture-course-plan.md) (47 lessons, 11 units, 7 labs) | `labs/models.js` (all 7 labs) | None (all 7 lab models present) | 15 / 15 resolved |

All five plans satisfy the Batch 15 scope boundaries in the [roadmap](../../course-roadmap.md#batch-15--advanced-sensing--networks) and [preflight](../preflight.md), maintain strictly civilian Earth-observation and scientific hydrography framing, keep every cross-course refresher optional and acyclic, and open every unit with an explanation-only reading.

---

## Priority summary

| ID | Priority | Course | Destination | Defect |
| --- | --- | --- | --- | --- |
| F1 | **P1** | Graph Theory | `spectral-model.js` (`spectralSummary`) | Disconnected barbell (`bridges = 0`) collapses all vertices onto one side (`conductance: null`, `modularity: 0`) |
| F2 | **P1** | Graph Theory | `centrality-model.js` (`harmonic`) | Directed `harmonic` uses outgoing paths, contradicting `closeness` and NetworkX `harmonic_centrality` |
| F3 | **P1** | SAR | `aperture.js` (`pointResponse`, `halfPowerWidth`) | Mixes power (`sinc²`) in `incoherent` mode with amplitude in `coherent` mode; `incoherent` is flat (`0.9996–1.0000`, `HPW: null`) with dead sliders |
| F4 | **P1** | SAR | `distortion.js` (`ridgeProjection`) | Layover mask flags only foreslope points and misses all 15 foreground flat-plain samples in the same slant-range layover interval |
| F5 | **P1** | Sonar | `models.js` (`swathReconstruction`, `extraLayers`) | Non-bottom-hitting turning rays become bogus soundings (`-84.33 m` error at zero bias); fast-bias processed rays bounce off `1.3×` floor |
| F6 | **P1** | Sonar | `models.js` (`echoTrace`) | Hard `4000`-sample cap truncates depths `> 150 m`, silently locking onto the fish school (`-119.98 m` error at `200 m`) |
| F7 | **P1** | Messaging | `models.js` (`recoveryPlan`) | Post-outage backlog (`spare < 0`) ignores `bufferHours` cap and grows to `4.35×` physical buffer capacity |
| F8 | **P2** | LiDAR | `cloud-models.js`, `registration-models.js`, plan | 14 orphaned `{ ret: 1, of: 2 }` returns in `wrenScene`; missing `rejection distance` control, duplicate corner vertices, and overstated §8 ICP convergence |
| F9 | **P2** | LiDAR | `ranging-models.js`, `scanning-models.js`, `cloud-models.js`, `registration-models.js` | Multiple unguarded `NaN`/negative/`Infinity` boundaries (`loopDrift`, `receivedPower`, `detection`, `forestWaveform`, `scanDensity`, `statisticalOutliers`, `voxelDownsample`), coarse-wrap bias, Palmer `linesPerCycle: 1` |
| F10 | **P2** | SAR | `common.js`, `geometry.js`, `distortion.js`, `speckle.js` | L-band wavelength mismatch vs visual witness (`12.00 cm` vs `11.92 cm`), boxcar border ENL bias (`7.08` vs `9.20`), unguarded boundary inputs |
| F11 | **P2** | Sonar | `models.js` (`usblFix`, `rayleighReflection`, `tonalSnr`, `adcpProfile`, `absorptionCoefficient`, `transmissionLoss`) | `usblFix` omits `cos(depression)` on `rangeSigma`; `mud` intromission `Infinity` and `±180°` phase flip at `0°`; unguarded `NaN`/`Infinity` inputs |
| F12 | **P2** | Sonar | Plan, `content/sources.js`, `models.js` | S-44 Ed. 6.1.0 vs adopted Ed. 6.2.0 drift; unreconciled Batch 15 visual design (Thorp vs Ainslie–McColm); missing outline prerequisites and intro opening problems |
| F13 | **P2** | Graph Theory | `community-model.js`, `random-model.js` | `triangleCount` yields fractional `2.667` on multigraphs; `barabasiAlbert` emits `undefined` for `m >= n`; `wattsStrogatz` mismatches odd `k` and duplicates for `k >= n` |
| F14 | **P2** | Messaging | `models.js` (`schemaVerdict`, `deliveryTrace`, `match*`, `recoveryPlan`, `rankProtocols`) | `protobuf` required-field removal rated `COMPATIBLE`; JSON `int64` 53-bit precision omission; `qos0` ignores `crash`; empty/malformed wildcard matches; raw `Infinity` in `recoveryPlan`; dashboard tie-break and AMQP brokerless caveat clash |
| F15 | **P3** | All courses | Plans and verification records | Minor plan-to-model wording/count mismatches (`pts/m²` vs `pulses/m²`, 5 vs 6 subscriptions, `122.7` vs `122.75 km` rounding) and follow-up checklist for pending draft models |

---

## P1 · Material technical and model defects

### F1 · [Graph Theory] Disconnected-graph Fiedler bisection collapses both components onto one side
- **Destination:** [`src/courses/graph-theory-network-science/labs/spectral-model.js#L51-L64`](../../../src/courses/graph-theory-network-science/labs/spectral-model.js#L51-L64) (`spectralSummary`), serving lessons `laplacian-matrix` and `spectral-partitioning` and the mandatory `bridges = 0` guard in [visual design §8](../visual-design.md#L488) and [plan line 355](../../graph-theory-network-science-course-plan.md#L355).
- **Reproducible input and observed output:**
  `spectralSummary(spectralGraph({ family: 'barbell', size: 4, bridges: 0 }), false)` (and identically with `normalized = true`):
  - Observed: `lambda2 = 0`, `zeroCount = 2`, `components = 2`, `vector = [0, 0, 0, 0, 0.5, 0.5, 0.5, 0.5]`, `side = { A1: 1, A2: 1, A3: 1, A4: 1, B1: 1, B2: 1, B3: 1, B4: 1 }`, `conductance = null`, `modularity = 0`.
  - Expected: two components partitioned cleanly into `{A1..A4} → 0` and `{B1..B4} → 1`, with `cutEdges.length = 0`, `conductance = 0`, and `modularity = 0.5`.
- **Root cause:** For a disconnected block-diagonal Laplacian, the zero eigenspace is 2D, and cyclic Jacobi returns component-indicator basis vectors `[0.5, 0.5, 0.5, 0.5, 0, 0, 0, 0]` and `[0, 0, 0, 0, 0.5, 0.5, 0.5, 0.5]`. Because `fiedler` is non-negative everywhere, `vector[i] < 0` is false for every vertex, placing the entire graph on side `1`.
- **Repair:** When `zeroCount > 1`, either partition by connected components (putting the first component on side `0` and the rest on side `1`) and construct the zero-sum indicator Fiedler vector orthogonal to $\mathbf{1}$ (or $D^{1/2}\mathbf{1}$ for normalized), or subtract the projection onto $\mathbf{1}$ (resp. $D^{1/2}\mathbf{1}$) before thresholding at `0` so the cut strictly separates components whenever `components > 1`.

### F2 · [Graph Theory] Directed `harmonic` centrality computes outgoing paths instead of incoming paths
- **Destination:** [`src/courses/graph-theory-network-science/labs/centrality-model.js#L37-L54`](../../../src/courses/graph-theory-network-science/labs/centrality-model.js#L37-L54) (`closeness`, `harmonic`) and `measures.harmonic` (`#L99`), serving lesson `path-centralities` on fixture `smallWeb`.
- **Reproducible input and observed output:**
  On `smallWeb` (`directed: true`, edges `A→B, A→C, B→C, C→A, D→C, D→E`):
  - `closeness(smallWeb)` reverses edges (incoming distances $d(v, u)$): `C: 0.750, A: 0.450, B: 0.375, E: 0.250, D: 0.000`.
  - `harmonic(smallWeb)` runs `bfsDistances(graph, u)` without reversing (outgoing distances $d(u, v)$): `D: 2.833, A: 2.000, B: 1.500, C: 1.500, E: 0.000`.
  - Expected (consistent with `closeness` and NetworkX `nx.harmonic_centrality(G)`): incoming distances $d(v, u)$ yielding `C: 3.000, A: 2.000, B: 1.833, E: 1.000, D: 0.000`.
- **Primary-source confirmation:** NetworkX documentation for both `closeness_centrality` and `harmonic_centrality` specifies **incoming** shortest-path distances $d(v, u)$ for directed graphs. Calling `harmonic` *"Closeness that tolerates unreachable vertices"* while inverting its path direction flips the top-ranked vertex (`D` vs `C`) on the course's own directed fixture.
- **Repair:** Reuse the same `reversed` directed-graph logic in `harmonic(graph)` as in `closeness(graph)`, and state the incoming-path convention in both JSDoc comments and the lab's assumptions note.

### F3 · [SAR] `pointResponse` mixes power and amplitude across modes and produces a flat incoherent trace with dead controls
- **Destination:** [`src/courses/synthetic-aperture-radar-imaging/labs/models/aperture.js#L33-L84`](../../../src/courses/synthetic-aperture-radar-imaging/labs/models/aperture.js#L33-L84) (`pointResponse`, `halfPowerWidth`), serving lessons `phase-history-and-doppler`, `azimuth-resolution-and-prf`, and `image-formation-and-focusing`.
- **Reproducible input and observed output:**
  Sentinel-1 preset (`wavelength: 0.0554658, range: 850_000, antennaLength: 12.3`) with default `halfWidth = 40`:
  - `mode: 'coherent'` returns normalised **amplitude** (`Math.hypot(re, im)`), yielding `halfPowerWidth = 5.776 m` (threshold `Math.SQRT1_2 = 0.7071`, i.e., `-3 dB` in amplitude).
  - `mode: 'incoherent'` returns `Math.abs(sinc(...)) ** 2` — a **power** quantity — completely ignores `apertureFraction`, `phaseErrorDeg`, and `echoes`, and on `[-40, 40] m` varies only from `0.99964` to `1.00000` (visually a flat horizontal line at `1`), causing `halfPowerWidth` to return `null`.
  - Verified: `pointResponse({ ...s1, apertureFraction: 1, mode: 'incoherent', phaseErrorDeg: 0 })` is byte-identical to `pointResponse({ ...s1, apertureFraction: 0.5, mode: 'incoherent', phaseErrorDeg: 360 })`.
- **Repair:**
  1. Return a consistent physical quantity across both modes (amplitude in both, or power in both, matching `halfPowerWidth`'s threshold `Math.SQRT1_2` for amplitude or `0.5` for power).
  2. For `incoherent`, either model actual incoherent echo summation (`sum(amplitude)` across the processed `usedLength` with a clearly scaled wider span when showing the `3.83 km` real-aperture beam) or disable/annotate `phaseErrorDeg` and auto-widen `halfWidth` (e.g., to `±4000 m` or a dual-scale readout) so the learner sees the `3.83 km` vs `~6 m` contrast instead of a flat line with `HPW = null`.
  3. Explain in the `aperture` lab note why the `sinc`-tapered coherent `-3 dB` width (`5.78 m`) differs slightly from the nominal stripmap rule `L_a / 2 = 6.15 m` (Rayleigh factor `0.886` plus one-way beam taper).

### F4 · [SAR] `ridgeProjection` layover flag omits the foreground and backslope passive layover zone
- **Destination:** [`src/courses/synthetic-aperture-radar-imaging/labs/models/distortion.js#L58-L61`](../../../src/courses/synthetic-aperture-radar-imaging/labs/models/distortion.js#L58-L61) (`ridgeProjection`), serving lesson `foreshortening-layover-shadow`.
- **Reproducible input and observed output:**
  `ridgeProjection({ incidenceDeg: 35, frontSlopeDeg: 50, backSlopeDeg: 25 })`:
  - Summit slant coordinate `peak.slant = 124.2 m`; left foot `footLeft.slant = 458.0 m`.
  - **15** foreground flat-plain samples (`x < footLeft`) lie in slant range `[124.2, 458.0] m` (physically overlaid by the summit return), yet **`0` of those 15 points** have `point.layover === true` because line 60 tests only local monotonicity (`point.slant < previous.slant - 1e-9`).
- **Root cause:** Local monotonicity detects only the reversed foreslope ("active layover"), omitting the foreground and backslope terrain whose slant-range bins collide with the folded slope ("passive layover"). This contradicts the physical meaning taught in lesson `when-mountains-lean` ("a ridge whose summit is imaged before its base") and ASF HyP3 layover–shadow masks (S7).
- **Repair:** Track running maximum slant range from the left (`prefixMaxSlant`) and running minimum slant range from the right (`suffixMinSlant`) over non-shadowed points: any illuminated point with `point.slant < prefixMaxSlant - 1e-9` or `point.slant > suffixMinSlant + 1e-9` shares its slant-range bin with another surface and belongs to the layover zone (optionally distinguish `activeLayover` vs `passiveLayover`).

### F5 · [Sonar] `swathReconstruction` turns non-bottom-hitting turning rays into bogus soundings and bounces fast-bias rays off the `extraLayers` floor
- **Destination:** [`src/courses/sonar-underwater-acoustics/labs/models.js#L684-L719`](../../../src/courses/sonar-underwater-acoustics/labs/models.js#L684-L719) (`swathReconstruction`, `extraLayers`), serving lessons `multibeam-swath-geometry` and `reducing-soundings-to-a-datum`.
- **Reproducible inputs and observed outputs:**
  1. **Turning ray treated as seabed hit + `0.999` clamp bias at zero error:**
     `swathReconstruction({ depth: 100, speedBias: 0, halfAngleDeg: 89, preset: 'duct', errorType: 'profile', beams: 3 })`
     - Observed: `actualBeam: -87.44°` (clamped by `clamp(steeredSine, 0, 0.999)` even when `errorType === 'profile'` and `speedBias === 0`), ray turns in the surface duct without hitting the seabed (`truth.events.hitBottom === false`), runs until `maxSteps`, and reports `estimatedDepth: 15.67 m, error: -84.33 m, pass: false` despite **zero sound-speed error**.
  2. **Artificial reflection off `extraLayers` bottom:**
     `swathReconstruction({ depth: 20, speedBias: 800, halfAngleDeg: 55, preset: 'mixed', errorType: 'profile', beams: 3 }).nadir`
     - Observed: `estimatedDepth: 22.20 m` (shallower than `speedBias: 200`, which gives `22.55 m`) because `processed` exceeds `1.3 × depth = 26 m`, hits the bottom of `extraLayers` without `stopAtBottom`, and reflects upward (`direction = -1`).
- **Repair:**
  1. Guard `truth.events.hitBottom`: when `false`, mark the beam `{ hitBottom: false, estimatedDepth: null, error: null, pass: false }` instead of reconstructing from a `maxSteps` timeout.
  2. Apply the `0.999` sine clamp only when `errorType === 'probe'` and cap `halfAngleDeg` below grazing (`≤ 75°–80°`).
  3. Either extend `extraLayers` dynamically to cover the maximum possible travel distance `maxSpeed * truth.time` or allow `traceRay` to extrapolate linearly below the last layer when reconstructing processed rays (`stopAtBottom: false` with open bottom).

### F6 · [Sonar] `echoTrace` truncates depths beyond `150 m` and silently locks onto the fish school
- **Destination:** [`src/courses/sonar-underwater-acoustics/labs/models.js#L479-L520`](../../../src/courses/sonar-underwater-acoustics/labs/models.js#L479-L520) (`echoTrace`), serving lessons `echo-timing-and-range-resolution` and `single-beam-echo-sounding`.
- **Reproducible input and observed output:**
  `echoTrace({ depth: 200, trueSpeed: 1500, assumedSpeed: 1500, method: 'matched' })`:
  - `bottomTime = 0.2667 s`, but line 486 caps `count = Math.min(4000, Math.ceil(duration / step))` at `step = 0.05 ms`, giving a maximum trace duration of `0.200 s` (`150 m`).
  - Observed: bottom echo is silently omitted; detector locks onto the fish school at `80 m` and reports `reportedDepth: 80.025 m, depthError: -119.975 m`.
- **Repair:** Compute `step = Math.max(0.05e-3, duration / 4000)` when `duration / 0.05e-3 > 4000` (keeping the sample count bounded at `≤ 4000` while always containing the full `1.35 * bottomTime + pulse` window), or clamp `depth` to the supported coastal range and return an explicit `truncated` warning.

### F7 · [Messaging] `recoveryPlan` violates the gateway buffer cap during post-outage overload
- **Destination:** [`src/courses/messaging-protocols-event-driven-architecture/labs/models.js#L404-L425`](../../../src/courses/messaging-protocols-event-driven-architecture/labs/models.js#L404-L425) (`recoveryPlan`), serving lesson `disconnection-and-recovery`.
- **Reproducible input and observed output:**
  `recoveryPlan({ outageHours: 6, bufferHours: 6, linkKbps: 100 })`:
  - Coastal arrival rate `120 msg/s`; `100 kbit/s` link carries `62.5 msg/s` (`spare = -57.5 msg/s`).
  - Gateway buffer capacity is `120 × 6 × 3600 = 2,592,000` messages (enforced during the outage on line 417).
  - Observed at `hour = 48`: `series.at(-1).backlog = 11,286,000` messages (**4.35× the physical gateway buffer capacity**) because line 418 adds `-spare * (hour - outageHours) * 3600` without clamping to `bufferCapacity`.
- **Repair:** Compute `const bufferCapacity = rate * bufferHours * 3600;` and cap the post-outage backlog on line 418 at `Math.min(bufferCapacity, stored + (-spare) * (hour - outageHours) * 3600)` (and report post-reconnect overflow/drops separately if desired).

---

## P2 · Scientific assumptions, provenance, visual-contract alignment, and safety boundaries

### F8 · [LiDAR] Orphaned multi-return LAS metadata in `wrenScene` and ICP plan-to-model mismatches
- **Destination:** [`src/courses/lidar-engineering-point-cloud-processing/labs/cloud-models.js#L52-L53`](../../../src/courses/lidar-engineering-point-cloud-processing/labs/cloud-models.js#L52-L53) (`wrenScene`), [`src/courses/lidar-engineering-point-cloud-processing/labs/registration-models.js#L66-L68,L134-L176`](../../../src/courses/lidar-engineering-point-cloud-processing/labs/registration-models.js#L66-L68) (`icpScenes`, `runIcp`), and [plan lines 281, 300](../../lidar-engineering-point-cloud-processing-course-plan.md#L281).
- **Evidence:**
  1. `wrenScene()` produces **14** points with `{ ret: 1, of: 2 }` (shrub returns on line 53) and **0** points with `{ ret: 2, of: 2 }`; the preceding ground point on line 52 was pushed with `{ ret: 1, of: 1 }`. This breaks the LAS 1.4 return-number invariant taught in `multiple-and-full-waveform-returns` and `point-records-and-las`.
  2. The plan (`#L281`) specifies a `rejection distance` control for `icp` (matching Open3D's `max_correspondence_distance`), but `runIcp` accepts no `rejectionDistance` parameter (only hardcoded 80% trimming).
  3. `icpScenes.corner` (`#L66`) samples three segments sharing endpoints `[0, 0]` and `[8, 0]`, creating duplicate noisy target vertices at both corners that perturb `targetNormals` (`#L102-L111`).
  4. Plan `#L300` states *"a rotated, shifted L-corner converges to the applied pose"*, referencing the §8 witness `[(0,0),(1,0),(2,0),(0,1),(0,2)]` rotated `+15°` and shifted `(+2, -1) m`. Verified in Node: `rigidFit2D` recovers exact `(+15°, +2, -1)`, whereas `runIcp` (nearest-neighbour reassignment) converges to a local minimum `(-13.6°, +1.21, -0.42, RMSE = 0.485 m)`, exactly as [visual design §8](../visual-design.md#L483) cautions.
- **Repair:** Pair every `{ ret: 1, of: 2 }` shrub point with a `{ ret: 2, of: 2 }` ground return in `wrenScene`; add an optional `maxDistance` rejection parameter to `runIcp`; deduplicate shared segment endpoints in `sampleSegments`; and distinguish `rigidFit2D` (exact correspondences) from `runIcp` (nearest-neighbour local minimum) in the plan witness note.

### F9 · [LiDAR] Unguarded model safety boundaries, coarse-wrap bias, and Palmer scanner assumption
- **Destination:** [`ranging-models.js`](../../../src/courses/lidar-engineering-point-cloud-processing/labs/ranging-models.js), [`scanning-models.js`](../../../src/courses/lidar-engineering-point-cloud-processing/labs/scanning-models.js), [`cloud-models.js`](../../../src/courses/lidar-engineering-point-cloud-processing/labs/cloud-models.js), [`registration-models.js`](../../../src/courses/lidar-engineering-point-cloud-processing/labs/registration-models.js).
- **Reproducible probes:**
  - `loopDrift({ sideM: 40, stepM: 100, headingBiasDeg: 1, scaleErrorPct: 0, closeLoop: true })` (`registration-models.js#L190-L212`) → `steps = 0`, divides `0 / 0`, producing `maxError: NaN`.
  - `receivedPower({ ..., incidenceDeg: 100 })` (`ranging-models.js#L115`) → `-1.064e-5 W` (negative optical power).
  - `detection({ signalW: 0, darkNoiseW: 0, backgroundNoiseW: 0, thresholdFactor: 5 })` (`ranging-models.js#L131-L140`) → `{ snr: Infinity, detected: true }`; also `detection` omits signal shot noise despite `receivers-and-detection` teaching shot, background, and dark noise.
  - `maxDetectableRange` (`ranging-models.js#L143`) starts bisection at `1 m`, returning `0` for targets detectable at `0.5 m` (`4×10⁻⁵ W` vs `3×10⁻⁵ W` threshold).
  - `forestWaveform({ pulseWidthNs: 0, understoreyHeightM: 10 })` (`ranging-models.js#L163-L178`) emits `NaN`; `canopyHeightM = 30` puts the ground return at `210.14 ns`, silently clipped past `spanNs = 190 ns`.
  - `phaseTrials({ rangeM: 149.896, modulationHz: 10e6, coarseModulationHz: 1e6, phaseNoiseDeg: 1 })` (`ranging-models.js#L80-L92`) wraps across the coarse ambiguity boundary (`149.9 m`), yielding `bias: -78.70 m, rmse: 108.62 m`; at `rangeM = 200 m`, it reports `bias: -149.90 m` with no coarse-ambiguity flag.
  - `scanDensity` (`scanning-models.js#L24,L32-L44`) assigns Palmer/conical scanning `linesPerCycle: 1` (a conical ellipse sweeps each track cross-section twice — forward and backward arc) and returns `density: Infinity` at `fullAngleDeg = 0` or `speedMs = 0`; `footprint(1000, 0.5, 90)` returns `major = 1.33e32`; `bathymetricDepth({ inWaterDelayNs: 40, incidenceDeg: 45, refractiveIndex: 0.5 })` returns `NaN`.
  - `statisticalOutliers(pts, 0, 2)` (`cloud-models.js#L218`) returns `threshold: NaN`; `voxelDownsample(pts, 0)` (`#L239`) collapses points via `x / 0 = Infinity`; `ransacTrials(0, 0.5, 3)` returns `-0` and `ransacTrials(0.99, 0.5, 0)` returns `0`.
- **Repair:** Add domain guards (`Math.max(1, Math.round(sideM / stepM))`, `Math.max(0, Math.cos(...))`, `signalW > 0` in `detection`, positive clamps on `pulseWidthNs`, `cell`, `k`, `fullAngleDeg`, `speedMs`, `scanAngleDeg < 89`, `refractiveIndex >= 1`), flag `rangeM >= phaseAmbiguity(coarseModulationHz)` in `phaseTrials`, and document the Palmer `linesPerCycle` convention (or set `2` for forward+backward crossings) and whether shot noise is omitted from the simplified NEP lab model.

### F10 · [SAR] L-band witness mismatch, boxcar border ENL contamination, and unguarded boundaries
- **Destination:** [`common.js#L15`](../../../src/courses/synthetic-aperture-radar-imaging/labs/models/common.js#L15), [`geometry.js`](../../../src/courses/synthetic-aperture-radar-imaging/labs/models/geometry.js), [`distortion.js`](../../../src/courses/synthetic-aperture-radar-imaging/labs/models/distortion.js), [`speckle.js#L51-L55,L94-L112`](../../../src/courses/synthetic-aperture-radar-imaging/labs/models/speckle.js#L94-L112).
- **Evidence:**
  1. `BANDS.l.wavelength` is `0.24 m` (`λ/2 = 12.00 cm`), whereas [visual design §8](../visual-design.md#L485) defines the NISAR L-band witness from `1.257 GHz` (`λ = 0.23850 m`, `λ/2 = 11.92 cm`). Upcoming `interferogram.js` will diverge from §8 unless reconciled.
  2. `speckleScene({ looks: 1, filter: 'boxcar' })` yields `water` ENL = `7.08` vs `field` `9.20` and `town` `9.15` (ideal `9.0`). Line 106 uses `Math.max(0, col - 1)` and never excludes `col === 0`, `col === width - 1`, `row === 0`, or `row === height - 1`, so edge pixels averaged over only 4 or 6 neighbours contaminate the class statistics.
  3. Unguarded boundaries: `curvedGeometry({ altitude: 693_000, lookDeg: -20 })` silently returns nadir; `horizonLookDeg(-100)` → `NaN`; `groundRangeResolution(20e6, 150)` returns `14.99 m` instead of `null`; `slopeCompression({ incidenceDeg: 0, slopeDeg: 0 })` → `NaN` (and `-Infinity` for `slopeDeg: 10`); `ridgeProjection({ incidenceDeg: 35, frontSlopeDeg: 95, backSlopeDeg: 25 })` inverts `peakX = 712.5 < footLeft = 800`; `multilookDensity(1, 0)` → `NaN`, `multilookDensity(0, 0.5)` → `0` (diverges to `+∞`), `cellIntensity(rng, 0)` → `NaN`, `speckleStatistics([])` → `{ mean: NaN }`.
- **Repair:** Reconcile `BANDS.l.wavelength` with `SPEED_OF_LIGHT / 1.257e9` (or update §8 witness note explicitly); exclude outer frame borders (`row > 0 && row < height - 1 && col > 0 && col < width - 1`) from `speckleScene`'s `byClass` statistics; guard `lookDeg`, `altitude > 0`, `incidenceDeg ∈ (0, 90)`, `frontSlopeDeg/backSlopeDeg ∈ [1, 85]`, `looks >= 1`, `scatterers >= 1`, and empty arrays.

### F11 · [Sonar] USBL lateral uncertainty geometry, Rayleigh mud intromission singularity, and unguarded boundaries
- **Destination:** [`src/courses/sonar-underwater-acoustics/labs/models.js`](../../../src/courses/sonar-underwater-acoustics/labs/models.js) (`usblFix` `#L768-L778`, `rayleighReflection` `#L323-L355`, `tonalSnr` `#L616-L630`, `adcpProfile` `#L730-L765`, `absorptionCoefficient` `#L361-L369`, `transmissionLoss` `#L375-L383`).
- **Reproducible probes:**
  - `usblFix({ slantRange: 100, bearingDeg: 0, depressionDeg: 90, angleSigmaDeg: 0, rangeSigma: 2 })` returns `lateralSigma: 2 m` directly beneath the transducer (`depression = 90°`), where slant-range error projects `rangeSigma * Math.cos(depression) = 0` horizontally and `100%` vertically.
  - `rayleighReflection` on built-in `seabeds.mud` (`density2: 1400, speed2: 1480`) hits an angle of intromission near `10.2133°` (`magnitude = 1.46e-5`, `bottomLossDb = 96.73 dB` → `Infinity` at exact `10.2132°`), violating the file header promise (`#L3`, *"Every function returns finite numbers"*). At `grazingDeg = 0`, `mud` gives `phaseDeg: +180` while `sand` gives `phaseDeg: -180` (signed `-0` in `Math.atan2`).
  - `tonalSnr(spec, 150, 500, 200)` (`low > high`) returns `NaN`; `tonalSnr(spec, 3000, 20, 1900)` returns `-Infinity`; empty `frames` throws `TypeError`.
  - `adcpProfile({ beamAngleDeg: 0 })` returns `NaN` for `eastEstimate`, `northEstimate`, `speedEstimate`, and `directionEstimate`.
  - `absorptionCoefficient({ frequencyKHz: 0, salinity: 0 })` returns `boric: NaN, total: NaN`; `salinity < 0` returns `NaN`.
  - `transmissionLoss({ range: 100, frequencyKHz: 10, spreading: 'cylindrical', transitionRange: 0 })` returns `spreadingDb: Infinity, total: Infinity`.
- **Repair:** Project range uncertainty horizontally (`Math.hypot(slantRange * radians(angleSigmaDeg), rangeSigma * Math.cos(depression))`, noting the 1D/2D assumption); cap `bottomLossDb` (e.g., `60 dB` display floor or `null` at exact intromission) and normalise `-0` before `Math.atan2`; guard `low <= high` and non-empty `frames` in `tonalSnr`, `beamAngleDeg ∈ [5, 60]` in `adcpProfile`, `salinity >= 0` and `f2 > 0` in `absorptionCoefficient`, and `transitionRange >= 1` in `transmissionLoss`.

### F12 · [Sonar] Standard-edition drift, unreconciled visual contract, and plan outline gaps
- **Destination:** [`docs/sonar-underwater-acoustics-course-plan.md#L3,L48,L156-L213,L308-L310`](../../sonar-underwater-acoustics-course-plan.md#L3), [`src/courses/sonar-underwater-acoustics/content/sources.js#L4`](../../../src/courses/sonar-underwater-acoustics/content/sources.js#L4), [`src/courses/sonar-underwater-acoustics/labs/models.js#L663`](../../../src/courses/sonar-underwater-acoustics/labs/models.js#L663).
- **Findings:**
  1. **IHO S-44 edition drift:** The plan (`#L48`), `sources.js` (`#L4`), and `models.js` (`#L663`) cite **IHO S-44 Edition 6.1.0 (2022)**, whereas [verification.md](../verification.md#L15) and [visual-design.md §7–§8](../visual-design.md#L465) moved to adopted **IHO S-44 Edition 6.2.0** (`S-44_Edition_6.2.0_adopted.pdf`). Table 1 `a, b` coefficients are unchanged, so updating citations and checking clause numbers against Ed. 6.2.0 keeps the batch consistent.
  2. **Visual-contract mismatch:** Plan `#L3` and `#L308-L310` were drafted before [visual-design.md §4](../visual-design.md#L229) existed and have not been reconciled. Notably, `visual-design.md §8` specifies **Thorp (1967)** absorption witnesses (`0.0690, 1.187, 17.47 dB/km` at `1, 10, 50 kHz`), whereas `models.js` implements **Ainslie & McColm (1998)** (`0.0613, 0.9866, 15.71 dB/km` at `10 °C, 35, 0 m, pH 8`). Ainslie–McColm is scientifically stronger because it captures temperature, salinity, depth, and pH, so the plan should record the reconciliation explicitly (as LiDAR, SAR, Graph Theory, and Messaging did).
  3. **Outline completeness:** Per [`docs/course-agent-brief.md#L168`](../../course-agent-brief.md#L168), every outline entry should state its opening problem, first-use terms, and backward prerequisites. In the Sonar plan, Units 4–9 introductions (`#L158, #L167, #L180, #L189, #L198, #L207`) omit their opening problems and plain-language concepts, and lessons 3–36 omit explicit `prerequisites`.
  4. **Unretrieved source hygiene:** Plan `#L66-L67` candidly marks ISO 18405 and DOSITS as cited-not-retrieved (bot challenge / HTTP 403), yet `content/sources.js` exports `dosits(page)`. During authoring, rely on inspected NPL/IHO/NOAA/TEOS-10 sources (and ANSI ISO 18405 Table 3 preview cited in `visual-design.md §7`) for all factual numbers rather than citing unretrieved DOSITS pages.

### F13 · [Graph Theory] Multigraph triangle fractional count and random-graph parameter bounds
- **Destination:** [`src/courses/graph-theory-network-science/labs/community-model.js#L121-L127`](../../../src/courses/graph-theory-network-science/labs/community-model.js#L121-L127) (`triangleCount`), [`src/courses/graph-theory-network-science/labs/random-model.js#L16-L66,L72-L107`](../../../src/courses/graph-theory-network-science/labs/random-model.js#L16-L66).
- **Reproducible probes:**
  - `triangleCount(bridgesOfKonigsberg)` returns **`2.6666666666666665`** (non-integer) because parallel edges are iterated with multiplicity in `graph.edges`, whereas `clustering(bridgesOfKonigsberg).triangles` returns `2`.
  - `barabasiAlbert(5, 5, 1)` pushes `['v0', undefined, 1]` because the star loop runs `i = 1..m` without guarding `m < n`.
  - `wattsStrogatz(10, 3, 0, 1)` produces `10` edges while `expectedEdges('ws', { n: 10, k: 3 })` reports `15` (odd `k` is truncated to `2 * Math.floor(k / 2)`). `wattsStrogatz(6, 6, 0, 1)` emits `18` edges with duplicate antiparallel pairs `['v0', 'v3']` and `['v3', 'v0']` (`k >= n`).
  - `measure(makeGraph([], []))` throws `TypeError` (`groups[0]` is `undefined`).
- **Repair:** Deduplicate undirected simple edges (or reuse `clustering(graph).triangles`) in `triangleCount`; enforce `1 <= m < n` in `barabasiAlbert`, even `0 <= k < n` (using `const evenK = Math.min(n - 1, k - (k % 2))`) in both `wattsStrogatz` and `expectedEdges`, and handle `n === 0` cleanly in `measure` and `n <= 1` in `erSweep`.

### F14 · [Messaging] Schema-evolution semantics, wildcard edge cases, `qos0` crash no-op, raw `Infinity`, and protocol-rank contradictions
- **Destination:** [`src/courses/messaging-protocols-event-driven-architecture/labs/models.js`](../../../src/courses/messaging-protocols-event-driven-architecture/labs/models.js) (`matchMqtt` `#L11-L23`, `matchAmqpTopic` `#L27-L40`, `matchNats` `#L44-L53`, `deliveryTrace` `#L256-L265`, `recoveryPlan` `#L411-L412`, `schemaVerdict` `#L447-L487`, `rankProtocols` `#L506-L551`).
- **Reproducible probes:**
  1. **`schemaVerdict('protobuf', 'remove', 'producers')`:** Prompt `#L434` explicitly says *"Remove a field old readers require"*, yet `#L457` sets `[true, true]` → `verdict: 'COMPATIBLE', mitigation: 'None needed'`. Proto3 wire decoding will not throw, but old readers silently receive zero/empty defaults for a required field; rate forward compatibility `'conditional'` (matching `widen` on `#L459`) with a concrete mitigation.
  2. **`schemaVerdict('json', 'widen', 'mixed')`:** `#L466` omits IEEE-754 double precision limits in JSON (`2⁵³ − 1`): widening `int32 → int64` in JSON silently rounds values above `9,007,199,254,740,991` unless encoded as strings. Add that caveat to `#L466`.
  3. **`deliveryTrace('qos0', 'crash')`:** Returns a trace byte-identical to `deliveryTrace('qos0', 'none')` — no crash event is rendered even though the user selected *"Consumer crashes after applying #2"*. Emit the crash event and note that QoS 0 has no ack/redelivery.
  4. **Wildcard spec edge cases:** `matchMqtt('', '')` → `true` and `matchMqtt('bay/a#', 'bay/a#')` → `true` (MQTT 5.0 §4.7.1.2 / §4.7.3-1 forbid empty topics/filters and non-standalone `#`/`+`); `matchAmqpTopic('*', '')` → `true` (empty routing key has 0 words, not 1); `matchNats('*', '')` and `matchNats('>', '')` → `true` (NATS forbids empty tokens). Also `matchAmqpTopic` uses unmemoized recursion over `#` (exponential on repeated `#`).
  5. **Raw `Infinity` / `NaN`:** `recoveryPlan({ linkKbps: 0 })` returns `utilisation: Infinity, drainSeconds: Infinity` (contrary to [plan line 363](../../messaging-protocols-event-driven-architecture-course-plan.md#L363): *"never produce `NaN`, `Infinity` or `undefined`"*); `backpressureHistory({ duration: 0 })` returns `throughput: NaN`.
  6. **Protocol selection consistency:** On `hopPresets.dashboard` (`['browser', 'fanout']`), `MQTT 5`, `AMQP / RabbitMQ`, `NATS JetStream`, `WebSocket`, and `Server-sent events` all tie at `3 / 4`, and the table-order tie-breaker ranks **MQTT 5, AMQP, and NATS above WebSocket and SSE** for browser delivery; consider breaking ties by native (`2`) scores on the primary hop requirement (`browser`). Separately, `capability['AMQP / RabbitMQ']` gives `brokerless = 1` while `caveats['AMQP / RabbitMQ']` (`#L524`) says *"Broker-based"*; clarify *"AMQP 1.0 can run peer-to-peer; RabbitMQ is broker-based"* or score `0` for the combined row.

---

## P3 · Instructional alignment, plan hygiene, and handoff checklist

### F15 · Minor plan-to-model wording/count drift and pending-model verification checklist
1. **LiDAR:** [Plan line 369](../../lidar-engineering-point-cloud-processing-course-plan.md#L369) reports Wren Hollow single-pass density as `7.63 pts/m²`; change to **`7.63 pulses/m²`** to match USGS Lidar Base Specification ANPD terminology (multiple discrete returns increase points/m² without increasing pulses/m²).
2. **SAR:** [Plan line 259](../../synthetic-aperture-radar-imaging-course-plan.md#L259) lists `v = 7.51 km/s, L_a = 12.3 m → PRF ≥ 1.221 kHz, window ≤ 122.7 km`. Using `7510 m/s` gives `c / (2 · 1221.14) = 122.75 km` (rounds to `122.8 km`), whereas circular orbital speed at `693 km` (`7511.8 m/s`) gives `122.72 km` (`122.7 km`). State `7.512 km/s` or round `122.75` to `122.8 km` consistently, and note that Sentinel-1 IW achieves its `250 km` ground swath across three burst sub-swaths rather than one `123 km` slant window.
3. **Messaging:** [Plan line 369](../../messaging-protocols-event-driven-architecture-course-plan.md#L369) states *"Four fixed messages and five subscriptions per model"* for `routing`, whereas `routingModels` in `models.js` (`#L73-L104`) defines **six** subscriptions per model.
4. **Pending draft models to check at integrated review:**
   - **LiDAR:** `terrain` (SMRF/CSF progressive opening and type I/II errors), `tiles` (LAS quantisation, octree spacing, perspective SSE), `change` (DoD, `LoD95 = 1.96√(σ₁² + σ₂²)`).
   - **SAR:** `polarimetry` (Pauli / dual-pol ratios), `interferogram` (wrapping sign convention `arg(s₁ s₂*)` vs ASF S8, height of ambiguity `h_a`), `coherence` (estimator bias and Cramér–Rao `σ_φ` clamp at `γ ≥ 0.15`), `deformation` (LOS projection and ascending/descending decomposition), `sar-vs-optical` (synthetic flood scene).
   - **Graph Theory:** `process` (random walks, consensus `ẋ = -Lx`, SIR/SIS thresholds, threshold cascades, Kuramoto `R`), `resilience` (percolation / random vs targeted attack, Molloy–Reed `⟨k²⟩/⟨k⟩`).

---

## Primary-source cross-check register

At least one authoritative primary source per discipline was independently cross-checked on 9 December 2026:

| Discipline | Primary source checked | Verified clauses / conventions | Outcome |
| --- | --- | --- | --- |
| **LiDAR** | USGS *Lidar Base Specification* (2025 rev. A, Table 1 / 3DEP QLs) | QL0/QL1 `≥ 8.0 pls/m²` (`≤ 0.35 m`), QL2 `≥ 2.0 pls/m²` (`≤ 0.71 m`), QL3 `≥ 0.5 pls/m²` (`≤ 1.41 m`); QL0 `RMSEv ≤ 5 cm`, QL1/QL2 `≤ 10 cm` | Confirmed against `densityQualityLevel` and plan; flagged `pts/m²` vs `pulses/m²` wording (F15) |
| **SAR** | ASF HyP3 *Sentinel-1 InSAR Product Guide* & ESA SentiWiki *Sentinel-1 Products* | ASF: positive unwrapped phase = motion away from platform, positive LOS displacement = motion toward platform, vertical positive = uplift. SentiWiki: IW GRDH IW1 range look bandwidth `14.1 MHz`, ENL `4.4` | Confirmed both sign conventions (`arg(s₁ s₂*)` matches ASF) and IW GRDH specs |
| **Sonar** | IHO *S-44* Table 1 & UK NPL Technical Guides (*Mackenzie 1981*, *Ainslie & McColm 1998*) | S-44 Special Order `a = 0.25 m, b = 0.0075` in `TVU_max = √(a² + (b·d)²)`; Mackenzie leading terms (`1448.96, 4.591, -5.304e-2, 2.374e-4, 1.340`) and Ainslie–McColm coefficients (`0.106, 0.52, 0.00049, f₁ = 0.78, f₂ = 42`) | Coefficients verified exact; flagged S-44 Ed. 6.1.0 vs Ed. 6.2.0 citation drift and Thorp vs Ainslie–McColm visual reconciliation (F12) |
| **Graph Theory** | NetworkX reference (`closeness_centrality`, `harmonic_centrality`) & Spielman *Spectral Graph Theory* (Yale) | Both NetworkX `closeness_centrality` and `harmonic_centrality` use **incoming** distances $d(v, u)$ on directed graphs; Spielman covers normalized Laplacian, Fiedler nodal domains, and Cheeger's inequality | Caught directed `harmonic` direction bug in `centrality-model.js` (F2) and disconnected Fiedler collapse (F1) |
| **Messaging** | OASIS *MQTT Version 5.0* (§4.6, §4.9) & IETF *RFC 7252* CoAP (§4.8) | MQTT §4.6 `1,2,3,2,3,4` resend reordering and `Receive Maximum = 1` ordering invariant; CoAP defaults `ACK_TIMEOUT = 2 s`, `ACK_RANDOM_FACTOR = 1.5`, `MAX_RETRANSMIT = 4`, `MAX_TRANSMIT_SPAN = 45 s` | Confirmed verbatim against primary specs; flagged MQTT §4.7 invalid-filter acceptance in `matchMqtt` (F14) |

---

## Independent numerical witnesses verified on draft models

All calculations below were independently executed in Node 26.14.0 against the preserved draft modules (complementing [`test/batch-15-model-witnesses.test.js`](../../../test/batch-15-model-witnesses.test.js), which passed all 5 baseline tests):

| Course | Witness | Observed in draft model | Verdict |
| --- | --- | --- | --- |
| LiDAR | Wren Hollow swath & density (`1200 m, 40°, 400 kHz, 60 m/s, 60 Hz zigzag`) | `width = 873.53 m`, `density = 7.6319 pulses/m²`, `across = 0.262 m`, `along = 0.500 m` | Matches plan (`873.5 m`, `7.63`) |
| LiDAR | Bathymetric refraction (`40 ns, 20°, n = 1.33`) | `waterAngle = 14.90°`, `depth = 4.357 m` (naive `5.634 m`) | Matches plan (`4.36 m`) |
| LiDAR | Exact 2D rigid fit (`+15°, +2, -1`) & identical-cloud ICP | `rigidFit2D` exact `(0.2618 rad, 2, -1)`; identical ICP stops at `Iter 0, RMSE = 0` | Exact (`runIcp` on §8 offset hits local minimum, see F8) |
| SAR | Sentinel-1 curved geometry (`693 km, look 35°`) & IW1 resolution (`14.1 MHz, 32.9°`) | `incidence = 39.49°`, `slant = 869.88 km`; `slantRes = 10.63 m`, `groundRes = 19.57 m` | Matches plan & S2 |
| Sonar | Mackenzie checks & IHO S-44 TVU | `(25,35,1000) → 1550.7440 m/s`, `(15,35,0) → 1506.6922 m/s`, `(4,35,1000) → 1482.9552 m/s`; Special@`10 m` = `0.2610 m`, Special@`20 m` = `0.2915 m`, Order 1a@`20 m` = `0.5636 m` | Exact match to Mackenzie & S-44 Table 1 |
| Graph Theory | `twoClusterMesh` full invariant suite & `hubBrokerCentre` winners | `diam = 5`, `triangles = 4`, `avgC = 2/3`, `trans = 0.6`, `betw(D,E) = 12`, `PR(B)=0.1355, PR(D)=0.1333`, `λ = [0, 0.2907, 2, 2.8061, 4, 4, 4, 4.9032]`, `64` spanning trees, `Q = 0.4091`, `r = -0.2222`; `hubBrokerCentre` distinct winners `H` (degree), `B` (betweenness), `C` (closeness); barbell `2×K4+1` `Q = 11/26 = 0.4231` | Exact match to plan & §8 |
| Messaging | Partition range assignment & coastal drain witness | `P = 6, C = 4 → [2,2,1,1]`; `P = 6, C = 8 → 6 active, 2 idle`; `6 h` outage on `1000 kbit/s` drains in `5132.67 s` | Matches plan (`~5,133 s`) & §8 |
