# Fieldbook Batch 15 Visual & Lab Design Specification

Design baseline: 9 December 2026 · Authorization base commit `98f5f7f7` (`course/batch-15`) · Scope: primary visual, static-figure, interactive-lab, accessibility, and technical-witness specification for the five Batch 15 courses. The proposed media groupings can be adapted to the teaching sequence and source verification.

This specification gives active Batch 15 course owners and the integration lead durable, immediately implementable visual and interactive designs built strictly on existing Fieldbook primitives — [`StaticFigure.jsx`](../../src/components/StaticFigure.jsx), [`LabCard.jsx`](../../src/app/LabCard.jsx), [`PlotKit.jsx`](../../src/components/lab/PlotKit.jsx), [`plot-kit.css`](../../src/components/lab/plot-kit.css), [`reveal-focused-table.js`](../../src/components/lab/reveal-focused-table.js), [`scroll-horizontal.js`](../../src/components/scroll-horizontal.js), [`labs.css`](../../src/styles/labs.css), [`controls.css`](../../src/styles/controls.css), and [`theme.css`](../../src/styles/theme.css) — with **zero shared-component edits and zero new dependencies**.

| # | Batch 15 course (`id`) | Visual core | Observation / frame semantics | Key neighboring Fieldbook handoffs |
| --- | --- | --- | --- | --- |
| 1 | **LiDAR Engineering & Point Cloud Processing** (`lidar-engineering-point-cloud-processing`) | Light time-of-flight ranging, scan patterns & footprints, multi-return waveforms, outlier/ground filtering, ICP registration, DSM/DTM/CHM terrain, error budgets & bounded 3D projection | Discrete 3D laser return in stated sensor / body / ENU-UTM frame; light speed $c = 299\,792\,458\text{ m/s}$ | `electro-optical-infrared-engineering`, `gis`, `coordinate-systems-transformations`, `computational-geometry`, `computer-vision-image-processing`, `robotics-autonomous-systems` |
| 2 | **Synthetic Aperture Radar (SAR) & Radar Imaging** (`synthetic-aperture-radar-imaging`) *(civilian Earth observation only)* | Side-looking slant/ground geometry, coherent aperture synthesis, foreshortening/layover/shadow, speckle & multilooking, HH/VV/HV polarimetry, InSAR wrapped phase/coherence & SAR-vs-optical contrast | Complex coherent radar pixel in slant-range and azimuth coordinates, with product-specific geolocation metadata and map projection | `radar`, `digital-signal-processing`, `rf-electromagnetic-engineering`, `coordinate-systems-transformations`, `gis`, `computer-vision-image-processing` |
| 3 | **Sonar & Underwater Acoustics** (`sonar-underwater-acoustics`) *(civilian hydrography & oceanography only)* | Sound speed profiles $c(z)$, Snell ray refraction & shadow zones, spreading + absorption attenuation, seabed reflection, active/passive echo budgets, multibeam bathymetry & IHO S-44 TVU, STFT spectrograms & Doppler | Acoustic sounding from two-way sound travel time with documented $c(z)$, vessel attitude/tide datum & ISO 18405 `1 µPa` reference | `physics-for-engineers`, `applied-engineering-mathematics`, `digital-signal-processing`, `probability-statistics-data-analysis`, `sensor-fusion-state-estimation`, `gis` |
| 4 | **Graph Theory & Network Science** (`graph-theory-network-science`) | Multi-layout node-link & matrix views, centrality contrasts, Laplacian spectrum & Fiedler bisection, modularity communities, ER/WS/BA generative models, SIR/threshold diffusion & random vs. targeted resilience | Relational link encoding an explicit directed/undirected, weighted/unweighted relation (layout coordinates are never graph invariants) | `algorithms-data-structures`, `applied-engineering-mathematics`, `probability-statistics-data-analysis`, `distributed-systems` |
| 5 | **Messaging Protocols & Event-Driven Architecture** (`messaging-protocols-event-driven-architecture`) | Topic/exchange/partition routing, delivery handshakes & idempotent dedup, partition ordering & consumer groups, backpressure/HWM/credit flow control, disconnect & log replay, schema compatibility & protocol selection | Application message routes, durability, and delivery contracts separated cleanly from underlying TCP/UDP/WebSocket transport links | `computer-networking`, `distributed-systems`, `distributed-simulation`, `data-engineering`, `software-architecture-system-design`, `observability-reliability-engineering` |

**Optional cross-course thread (coastal watershed / estuarine corridor):** Per [Batch 15 preflight](preflight.md), courses may optionally ground one case study or synthetic lab fixture in a shared coastal-watershed setting (e.g., airborne LiDAR bank/canopy DEM, C/L-band SAR flooded-marsh & subsidence monitoring, estuarine multibeam bathymetry & vessel CPA acoustics, coastal sensor/drainage connectivity graph, and `watershed/estuary-1/tide/level` telemetry messaging). Each course carries its own self-contained inputs, coordinate frame, datum, and assumptions so every lesson remains fully standalone.

---

## 1. Shared visual, token, layout, and accessibility contract (all 5 courses)

Batch 15 carries forward the visual and accessibility contracts established in [Batch 11](../batch-11/visual-design.md#1-shared-visual-token-and-accessibility-contract-all-5-courses) and refined in [Batches 12–14](../batch-12/visual-design.md). Every figure and lab must pass [`browser/fixtures/course-experience.js`](../../browser/fixtures/course-experience.js) across **320 px and 1,280 px**, **Field Paper (light)** and **Blueprint Dark (dark)**, **`fontSize: 200%`**, **`reducedMotion: 'reduce'`**, native keyboard navigation, and **WCAG 2.2 AA** (ISO/IEC 40500:2025).

### 1.1 Theme tokens, contrast roles, and CVD-safe raster palettes (`src/styles/theme.css`)

Contrast ratios below were recalculated from `src/styles/theme.css` against `--plot` (`#f7f5ef` light / `#0c1628` dark):

| Token (`PlotKit` alias) | Light vs. `--plot` | Dark vs. `--plot` | Permitted visual role |
| --- | ---: | ---: | --- |
| `--text` | 16.00 : 1 | 15.51 : 1 | All SVG text labels, axis titles, frame/datum tags, node IDs, table cells (SC 1.4.3) |
| `--muted` (`color.muted`) | 6.79 : 1 | 7.05 : 1 | Tick labels, secondary annotations, captions, inactive nodes/consumers/shadowed cells |
| `--accent` | 6.15 : 1 | 9.77 : 1 | Focus rings, active step/cursor, selected node/packet, slider track fill |
| `--chart-secondary` (`color.teal`) | 4.97 : 1 | 9.83 : 1 | Ground/bare-earth truth, matched route, passed IHO/compat state, secondary/return signal |
| `--chart-blue` (`color.blue`) | 6.66 : 1 | 7.58 : 1 | Control/metadata path, theoretical reference curve, geometric spreading, water/bathymetry |
| `--chart-rose` (`--chart-rose`) | 5.52 : 1 | 7.35 : 1 | Layover/outlier/error/dropped-message/breaking-schema/targeted-attack series |
| `--chart-cyan` (`--chart-cyan`) | 4.97 : 1 | 10.43 : 1 | Cross-pol (`HV`), phase/frequency auxiliary trace, secondary consumer group |
| `--chart-violet` (`--chart-violet`) | 6.50 : 1 | 8.04 : 1 | Vegetation/volume scattering, higher-order spectral mode, replay cursor |
| `--danger` | 6.03 : 1 | 8.18 : 1 | Violation callouts, aliasing/overflow alerts, breaking schema status text |
| `--chart-primary` (`color.lime`) | **3.90 : 1** | 9.77 : 1 | **Graphical strokes, curves, rays, bars, and fills ONLY** (SC 1.4.11 ≥ 3:1; **never small SVG `<text>` in light mode**) |
| `--chart-warning` (`color.amber`) | **4.00 : 1** | 10.57 : 1 | **Threshold lines, HWM/TVU bounds, Fiedler/cutoff markers ONLY** (**never small SVG `<text>` in light mode**) |
| `--chart-axis` | 3.08 : 1 | 3.88 : 1 | Structural axes and frame boxes |
| `--chart-grid` | 1.20 : 1 | 1.20 : 1 | Decorative gridlines. Use a higher-contrast stroke for a gridline that carries required information. |

**Mandatory encoding rules:**
1. **No hardcoded theme hex values in SVG.** Use CSS custom properties (`var(--text)`, `var(--plot)`, `var(--surface)`, `var(--line)`, `var(--chart-*)`).
2. **SVG `<text>` contrast & halo.** Fill small SVG labels with `var(--text)` or `var(--muted)`, and apply `paintOrder="stroke" stroke="var(--chart-halo)" strokeWidth="3" strokeLinejoin="round"` wherever text crosses curves, rays, edges, or gridlines.
3. **Non-color redundancy (SC 1.4.1).** Pair every color role with at least one non-color cue: stroke dash (`solid`, `6 4`, `2 3`, `8 3 2 3`), marker shape (`circle`, `square`, `diamond`, `triangle`, `×`), hatch pattern (e.g., radar/sonar shadow zones), or concise text tag (`GND`, `VEG`, `LAYOVER`, `SHADOW`, `DUP`, `DROP`, `PASS`/`FAIL`, `S`/`I`/`R`).
4. **Canvas `Raster` palettes (`PlotKit` `interpolatePalette`, framed in dark `--raster-bg`):** Never use rainbow or HSV jet. Use one of three perceptually structured ramps paired with `<Colorbar>` and exact numeric labels:
   - **Sequential** (LiDAR DTM/CHM height, SAR $\sigma^0$ intensity/dB, Sonar STFT spectrogram power): Cividis-like `[[12,24,48], [32,76,112], [96,132,126], [186,178,108], [248,231,116]]`.
   - **Diverging** (elevation residual, terrain slope, Doppler radial velocity, Fiedler vector $v_2$, bathymetry bias): Blue–neutral–warm `[[37,92,188], [134,174,218], [238,236,230], [232,158,92], [198,64,40]]`.
   - **Cyclic wrapped phase** (InSAR wrapped interferogram $\Delta\phi \in [-\pi, \pi)$): Symmetric twilight-like cyclic ramp whose endpoints match cleanly at $\pm\pi$ (`[[26,34,68], [76,118,176], [228,226,216], [198,118,86], [108,42,74], [26,34,68]]`), **always** paired with explicit `Colorbar` ticks (`−π`, `−π/2`, `0`, `+π/2`, `+π`), subtle fringe-wrap contour guides, and a synchronized 1D unwrapped-vs-wrapped phase transect so wrapped jumps remain interpretable without color acuity.

### 1.2 Primitives, responsive 320 px layout, sticky focus, and bounded rendering

| Surface | Primitive & container | Responsive 320 px, 200% zoom, and performance contract |
| --- | --- | --- |
| **Static figures** | `<StaticFigure title caption viewBox="0 0 560 200">` (up to `560×260` for stacked geometry/sequence diagrams) | Keep SVG font size `≥ 13–15` in `560`-wide viewBoxes so labels stay readable before opening `Expand diagram`. Put multi-sentence explanations in `caption`, not dense SVG text blocks. |
| **1D functional charts** | `PlotKit` `<Axes responsive xTicks compactXTicks ...>` | Always supply `compactXTicks` (≤ 5 short ticks) whenever `xTicks` has > 5 ticks, decimals, negative numbers, or log labels. Set `vectorEffect="non-scaling-stroke"` on curves. |
| **Aspect-true 2D & 3D projections** | `PlotKit` `<Axes square ...>` or `<figure className="lab-figure extra-plot square-plot"><svg viewBox="0 0 320 320">` | Required for **LiDAR elliptical footprints, ICP 2D/3D point clouds, bounded orthographic 3D projections, and equal-scale cross-sections** so angles, circles, and rigid rotations are never squashed. |
| **2D field / image / spectrogram rasters** | `PlotKit` `<Raster width height label draw>` + `<Colorbar palette labels>` | Bound logical canvas grid to `64×64`–`128×80` pixels so synchronous redraws stay `< 16 ms` under 4× CPU throttling. Overlay SVG guides use `#edf4f2` fill with `#0b1416` halo per `plot-kit.css`. |
| **Bounded 3D point-cloud exploration** | Pure-JS orthographic/isometric projection onto `<svg>` (≤ `200` points) or 2D `<canvas>` (≤ `1,500` points) | **Zero WebGL / Three.js dependency.** Control viewing azimuth (`0°..360°`), elevation (`5°..85°`), and cross-section slice depth via native `Slider`s; draw an explicit `X / Y / Z` axis triad and scale bar; back-to-front painter's sort is deterministic and instantaneous. |
| **Graphs, sequence traces, wide tables** | Custom `<svg>` inside `.lab-figure.extra-plot` + native `<table>` inside a named scroll container | Root wrapper uses `.extra-lab` (`display: grid; gap: 14px; min-width: 0`). Page `documentElement.scrollWidth` must equal `320` at 320 px and `200%` root font size. Wide tables/matrices scroll **only** inside `<div className="...scroll" tabIndex={0} role="region" aria-label="..." onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>` reusing [`reveal-focused-table.js`](../../src/components/lab/reveal-focused-table.js) and [`scroll-horizontal.js`](../../src/components/scroll-horizontal.js). |
| **Controls & readouts** | `PlotKit` `Slider`, `Metrics`, `Legend`, plus native `<select>`, `<input type="checkbox">`, `.button` | Control grids use `repeat(auto-fit, minmax(min(100%, 12rem), 1fr))`. Native `<select>`, checkboxes, and buttons use `min-height: 2.75rem` (`44px`), `font-size: max(1rem, 16px)` on narrow screens, `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`, and `scroll-margin-block: calc(var(--site-header-height, 0px) + var(--lesson-tabs-height, 44px) + 12px) 12px;` to stay clear of sticky headers on focus. |

### 1.3 Task-first flow, keyboard parity, reduced motion, and boundary safety

- **Task-first ordering (Batches 12–14):** Present the concrete scenario, observation/frame badge (e.g., `Frame: Local ENU · Datum: Local MSL · Medium: Air (c = 2.998×10⁸ m/s)`), and learner action prompt before controls; place the primary visual and `Metrics` directly beneath controls, followed by a concise **Model assumptions & limits** note and a `<details>` **Inspect exact data** table.
- **Keyboard parity (SC 2.1.1):** Never require pointer-only canvas/SVG dragging or clicking. Every 3D rotation, cross-section slice, ICP iteration, diffusion tick, message step, or frequency cursor is controlled by native `Slider`, `<select>`, `<input type="checkbox">`, or `Previous step` / `Next step` `<button type="button">` controls.
- **Deterministic reset & bounded models:** Keep all state in React `useState` initialized from `labOptions` so `LabCard`'s `key={revision}` reset restores initial values cleanly. Use deterministic seeded PRNGs (e.g., Mulberry32) for speckle, point-cloud noise, and random graphs so visual outputs and Node witnesses are 100% reproducible. Cap iterative solvers (ICP ≤ 25 iterations, Jacobi eigensolver $n \le 24$, diffusion/message traces ≤ 64 steps).
- **Boundary-safe readouts (`Home` / `End`):** Automated checks press `Home` and `End` on sliders. Never emit `NaN`, `Infinity`, or `undefined` in `.lab-metrics` or SVG attributes. Explicitly guard $\sin(0)$, $\log_{10}(0)$, $\gamma \to 0$, disconnected average path length ($L = \text{"Disconnected"}$), $r_p \le r_c$ (buffer saturation `"Never (stable)"`), and layover/critical-angle singularities.
- **Reduced motion (`prefers-reduced-motion: reduce`, SC 2.2.2 / 2.3.3):** Zero required `requestAnimationFrame` or `setInterval` loops. Every time/iteration evolution (ICP convergence, SIR wave, message handshake, ray propagation, 3D orbit) uses deterministic sliders or discrete step buttons.
- **Accessible equivalents (SC 1.1.1 / 4.1.2):** Every SVG/Canvas figure has a meaningful `aria-label` naming axes, units, and active headline; every `Slider` supplies a unit-bearing `format` function; keep `Metrics` to 3–5 scannable quantities with symbols and units; every dense visual pairs with a `<details>` HTML `<table>` (`<thead>`, `<th scope="col">`) exposing exact values.

---

## 2. Course 1 — LiDAR Engineering & Point Cloud Processing

**Pedagogical anchor & handoffs:** Owns pulsed/continuous-wave laser ranging, scanning architectures and ground footprints, discrete vs. full-waveform returns, boresight/lever-arm georeferencing, outlier and ground filtering, ICP registration, DSM/DTM/CHM terrain modeling, and propagated 3D error budgets. Links optionally to `electro-optical-infrared-engineering` (radiometry), `gis` (GIS LiDAR workflows), `coordinate-systems-transformations` (frames), `computational-geometry` (k-d tree / nearest queries), `computer-vision-image-processing` (sampling), and `robotics-autonomous-systems` (SE(3) transforms).

### 2.1 Static figures (`StaticFigure`)

| Figure ID / concept | Layout & visual encoding (`viewBox`) | Frame / observation cue & caption |
| --- | --- | --- |
| `lidar-tof-pulse-and-returns` | `0 0 560 220`. Left: airborne laser beam piercing a tree canopy onto a sloped bank with numbered return markers (`1st: Canopy`, `2nd: Branch`, `3rd/Last: Ground`). Right: synchronized return-power vs. time waveform (`--chart-primary` envelope with vertical dashed threshold line `--chart-warning` and ideal pulse-width separation bracket $\Delta R_{\min} = c\tau_p/2$). | States $R = c\Delta t / 2$ with $c = 299\,792\,458\text{ m/s}$ and shows why overlapping echoes can be hard to separate. Pulse shape, signal strength and receiver recovery also affect separability. |
| `lidar-scanning-architectures` | `0 0 560 210`. Four equal top-down ground-swath panels comparing **Oscillating Mirror** (sawtooth/zigzag with edge bunching), **Rotating Polygon** (parallel unidirectional lines), **Palmer Elliptical** (forward/aft overlapping ovals), and **Solid-State / Flash** (uniform 2D array footprint) with flight-track arrow. | Contrasts cross-track point-density uniformity, edge dwell, and moving-part reliability. |
| `lidar-georeferencing-frames` | `0 0 560 210`. Three-frame diagram: Laser Scanner frame `{S}` ($\rho, \theta$) → lever-arm vector $\mathbf{a}$ and boresight rotation $\mathbf{R}_S^B$ (`roll/pitch/yaw`) into IMU/GNSS Body frame `{B}` → attitude $\mathbf{R}_B^M$ and GNSS position $\mathbf{r}_{\text{GNSS}}$ into Local ENU / UTM Map frame `{M}`. | Shows why a tiny angular boresight error magnifies linearly with slant range $R$ across the swath. |
| `lidar-las-terrain-surfaces` | `0 0 560 210`. Cross-section of a coastal watershed hillslope with points encoded by ASPRS LAS 1.4 class + shape (`2 Ground` teal triangles, `3–5 Veg` violet circles, `6 Building` blue squares, `7/18 Noise` rose `×`, `9 Water` cyan wave). Overlaid polylines trace **DSM** (solid `--chart-primary`), **bare-earth DTM** (dashed `--chart-secondary`), and **CHM = DSM − DTM** height bracket. | Distinguishes DSM, DTM, and CHM and explains why misclassified building or noise points corrupt bare-earth contours. |

### 2.2 Interactive labs (pure-JS bounded models + `PlotKit`)

#### Lab 1A: `LidarScanFootprintLab` — Scanning Geometry, Footprint Elongation & Multi-Return Waveform
- **Task & relationship:** Lets learners vary flight altitude $H$, beam divergence $\theta_{\text{div}}$, and off-nadir scan angle $\phi$ to observe slant-range growth, elliptical ground-footprint stretching, and how larger footprints mix canopy and ground into overlapping return pulses.
- **Controls:**
  - `Slider` **Altitude AGL $H$** (`200` to `2,000` m, step `100`, `v => v + ' m'`, default `1000`).
  - `Slider` **Beam divergence $\theta_{\text{div}}$** (`0.2` to `2.0` mrad, step `0.1`, `v => fixed(v, 1) + ' mrad'`, default `0.5`).
  - `Slider` **Off-nadir scan angle $\phi$** (`0` to `35`°, step `1`, `v => v + '°'`, default `20`).
  - `<select>` **Target profile**: *Bare Flat Ground*, *Open Coastal Forest (Canopy 14 m + Understory 4 m)*, *Steep Bank (25° slope)*.
  - `Slider` **Pulse width $\tau_p$ (FWHM)** (`2` to `12` ns, step `1`, `v => v + ' ns'`, default `4`).
- **Visuals:**
  - Left/top: Aspect-true `<Axes square>` footprint cross-section comparing nadir circular footprint (dashed `--chart-secondary`) vs. off-nadir elongated ellipse (`a_{\text{major}} \approx R\theta_{\text{div}}/\cos\phi$, `a_{\text{minor}} \approx R\theta_{\text{div}}`, solid `--chart-primary`).
  - Right/bottom: `<Axes responsive>` simulated return waveform amplitude vs. two-way travel time (ns) / apparent range (m) with discrete peak-detector markers (`R1`, `R2`, `R3`) showing pulse merging when $\tau_p$ widens.
  - `Metrics` (5): `Slant range R (m)`, `Footprint minor × major (m)`, `Detected discrete returns`, `Range dead zone c·τ/2 (m)`, `Swath half-width (m)`.
  - `<details>` **Inspect scan & return table** (return number, travel time ns, range m, height AGL m, relative intensity).
- **Assumptions & limits:** Flat local terrain datum unless steep-bank preset is active; small-angle Gaussian beam divergence; clear-sky vacuum/air index approximation $c = 299\,792\,458\text{ m/s}$ (refractive correction $\sim 0.03\%$ noted).

#### Lab 1B: `PointCloudFilterTerrainLab` — Outlier Filtering, Ground Classification & Terrain Surfaces
- **Task & relationship:** Shows how statistical outlier removal (SOR), voxel downsampling, and progressive morphological ground filtering separate ASPRS classes (`2` Ground, `3–5` Vegetation, `6` Building, `7/18` Noise) and control bare-earth DTM vs. DSM accuracy.
- **Controls:**
  - `<select>` **Pipeline stage**: *Raw Point Cloud (with Noise)*, *Outlier Filter (SOR / Z-Gate)*, *Ground Classification + DTM*, *DSM / DTM / CHM Comparison*.
  - `Slider` **Outlier filter threshold ($k\,\sigma$)** (`1.0` to `3.5`, step `0.25`, `v => fixed(v, 2) + ' σ'`, default `2.0`).
  - `Slider` **Ground filter window / max slope** (`5` to `45`°, step `5`, `v => v + '°'`, default `20`).
  - `Slider` **DEM raster cell size** (`0.5` to `4.0` m, step `0.5`, `v => fixed(v, 1) + ' m'`, default `1.0`).
- **Visuals:**
  - `<Axes responsive>` 2D elevation profile (distance `0..60 m` vs. elevation `0..24 m`) plotting bounded synthetic points (`~160` deterministic points) with ASPRS shape+color marks (`Ground` triangle `--chart-secondary`, `Vegetation` circle `--chart-violet`, `Building` square `--chart-blue`, `Filtered Noise` `×` `--chart-rose`), overlaid with true bare-earth reference (dotted `--muted`) and reconstructed DTM/DSM polylines.
  - Companion `PlotKit` `<Raster width={60} height={40}>` + `Colorbar` showing the gridded **DTM** or **CHM (DSM − DTM)** surface at the chosen cell size (clearly showing detail smoothing as cell size grows from `0.5 m` to `4.0 m`).
  - `Metrics` (4): `Noise rejected / total`, `Ground points (Class 2)`, `Bare-earth RMSEz vs. truth (m)`, `Point density (pts/m²) & USGS QL`.
  - `<details>` **Inspect ASPRS class counts & RMSEz audit table**.
- **Assumptions & limits:** 2D transect + synthetic coastal-bank terrain fixture (`60 m × 40 m`); bare-earth truth known analytically to compute exact `RMSEz` (USGS LBS NVA threshold `≤ 0.10 m` for QL1/QL2 shown for reference).

#### Lab 1C: `IcpRegistrationLab` — Iterative Closest Point (ICP) Convergence & Local Minima
- **Task & relationship:** Steps through nearest-neighbor correspondence, rigid SVD/closed-form rotation+translation update, and outlier trimming so learners see why point-to-plane converges faster on planar corridors and why large initial yaw errors trap ICP in local minima.
- **Controls:**
  - `<select>` **Scene geometry**: *L-Shaped Building Corner (Well-Constrained)*, *Straight Wall Corridor (Slide Ambiguity)*, *Coastal Embankment + Outliers*.
  - `Slider` **Initial yaw error $\Delta\theta_0$** (`-45` to `+45`°, step `5`, `v => (v >= 0 ? '+' : '') + v + '°'`, default `+15`).
  - `Slider` **Initial translation $\Delta x_0$** (`-3.0` to `+3.0` m, step `0.5`, `v => fixed(v, 1) + ' m'`, default `+2.0`).
  - `<select>` **Metric & robustness**: *Point-to-Point (L2)*, *Point-to-Point + 20% Trimmed (Outlier-Safe)*, *Point-to-Plane (Linearized)*.
  - `Slider` **ICP iteration $k$** (`0` to `20`, step `1`, `v => 'Iter ' + v`) + `Prev iter` / `Next iter` buttons.
- **Visuals:**
  - Aspect-true `<Axes square>` (`xDomain={[-4, 10]}`, `yDomain={[-4, 10]}`): fixed target scan (hollow circles `--chart-secondary`), moving source scan at iteration $k$ (filled diamonds `--chart-primary`), dashed nearest-neighbor correspondence lines (`--chart-axis`), and rejected outlier links (`×` `--chart-rose`).
  - Companion `<Axes responsive>` RMSE (m) vs. iteration `0..20` (`compactXTicks={[0, 5, 10, 15, 20]}`) marking current iteration with vertical `--accent` cursor.
  - `Metrics` (4): `Current RMSE (m)`, `Recovered pose (Δx, Δy, Δθ)`, `Matched / trimmed pairs`, `Convergence status (Converged / Iterating / Local Minimum)`.
  - `<details>` **Inspect iteration convergence log** (Iter, RMSE, $\Delta x$, $\Delta y$, $\Delta\theta$, inlier count).
- **Assumptions & limits:** Rigid 2D Euclidean transform (`SE(2)`) on bounded `30–60` point synthetic scan; exact closed-form 2D SVD rotation step; capped at 20 iterations.

#### Lab 1D: `Lidar3dUncertaintyLab` — Bounded 3D Point-Cloud Explorer & Georeferencing Error Budget
- **Task & relationship:** Provides keyboard-accessible 3D orthographic exploration of a synthetic watershed point cloud alongside propagated horizontal ($\sigma_{xy}$) and vertical ($\sigma_z$) georeferencing uncertainty across scan angles.
- **Controls:**
  - `Slider` **View azimuth** (`0` to `360`°, step `15`, `v => v + '°'`, default `35`).
  - `Slider` **View elevation** (`10` to `85`°, step `5`, `v => v + '°'`, default `30`).
  - `Slider` **Cross-section slice $Y$** (`0` to `40` m, step `2`, `v => 'Y = ' + v + ' m'`, default `20`).
  - `<select>` **Point encoding**: *Elevation $Z$*, *ASPRS Class (shape + tone)*, *Return Number (1st/2nd/Last)*, *Vertical Uncertainty $\sigma_z$*.
  - `Slider` **Range precision $\sigma_R$** (`0.5` to `10.0` cm, step `0.5`, `v => fixed(v, 1) + ' cm'`, default `2.0`).
  - `Slider` **Angular / boresight error $\sigma_\theta$** (`0.05` to `1.00` mrad, step `0.05`, `v => fixed(v, 2) + ' mrad'`, default `0.20`).
  - `Slider` **GNSS vertical uncertainty $\sigma_{\text{GNSS},z}$** (`1.0` to `15.0` cm, step `1.0`, `v => fixed(v, 1) + ' cm'`, default `3.0`).
- **Visuals:**
  - Top: Bounded pure-JS orthographic 3D projection inside `.lab-figure.extra-plot.square-plot` (`viewBox="0 0 340 280"`, `~180` sorted points representing river channel, levee, trees, and gauge house), with explicit ENU axis triad (`E`, `N`, `U`), active translucent slice plane at $Y$, and scale bar (`10 m`).
  - Bottom: `<Axes responsive>` propagated uncertainty $\sigma_{xy}(\phi)$ (solid `--chart-primary`) and $\sigma_z(\phi)$ (dashed `--chart-secondary`) vs. off-nadir scan angle `0°..35°` with USGS QL1/QL2 `0.10 m` vertical accuracy guideline (dotted `--chart-warning`).
  - `Metrics` (4): `Horizontal σ_xy at 20° (m)`, `Vertical σ_z at 20° (m)`, `Dominant error contributor`, `USGS QL1/QL2 NVA (≤ 0.10 m) status`.
  - `<details>` **Inspect 3D slice & error-budget breakdown table** (scan angle `0°, 10°, 20°, 30°`, range term, pointing term, GNSS term, total $\sigma_{xy}$, $\sigma_z$).
- **Assumptions & limits:** Uncorrelated Gaussian error propagation in local ENU frame at fixed $H = 1000\text{ m}$ AGL; small-angle linearization; orthographic 3D view omits perspective foreshortening intentionally so relative heights stay metric.

---

## 3. Course 2 — Synthetic Aperture Radar (SAR) & Radar Imaging *(civilian Earth observation only)*

**Scope boundary & exclusions:** Strictly civilian Earth observation, topographic mapping, surface deformation monitoring, cryosphere/hydrology, agricultural/forestry backscatter, and maritime/coastal environment sensing. **Excluded (titles only):** Military target recognition (ATR) and tactical strike imaging · Radar electronic counter-countermeasures (ECCM) and anti-jamming · Weaponized seeker SAR guidance.

**Handoff to `radar` and `rf-electromagnetic-engineering`:** `radar` owns general monostatic range/Doppler echoes, pulse compression, and I/Q phasors; `rf-electromagnetic-engineering` owns free-space wave polarization and transmission lines. This course owns **side-looking imaging geometry, coherent synthetic aperture formation, terrain distortions, speckle/multilooking, polarimetric Earth-surface scattering, InSAR phase/coherence, and SAR-vs-optical interpretation**.

### 3.1 Static figures (`StaticFigure`)

| Figure ID / concept | Layout & visual encoding (`viewBox`) | Frame / observation cue & caption |
| --- | --- | --- |
| `sar-side-looking-geometry` | `0 0 560 220`. Oblique platform track along azimuth (`+x`), nadir line (`dashed --muted`), slant-range ray $R_s$ (`--chart-primary`), ground-range swatch $R_g$ (`--chart-secondary`), look angle $\theta_l$, local incidence angle $\theta_i$, and inset triangle showing $\Delta r_g = \Delta r_s / \sin\theta_i$. | Explicitly contrasts slant-range coordinates (native SAR measurement) with map ground-range coordinates. |
| `sar-synthetic-aperture-coherence` | `0 0 560 205`. Sensor positions $P_1 \dots P_5$ along flight track illuminating one stationary ground point over beam footprint $L_{\text{syn}} = R\lambda/L_a$, with quadratic range-history hyperbola $R(t)$ below and Doppler chirp phase arrow yielding stripmap $\Delta x = L_a/2$. | Explains why coherent phase summation makes stripmap azimuth resolution independent of slant range $R$. |
| `sar-terrain-distortions` | `0 0 560 230`. Top: mountain ridge illuminated from left with equal-slant-range concentric arcs (`--chart-axis`) intersecting base `A`, slope `B`, peak `C`, backslope `D`, and floor `E`. Bottom: projected slant-range image strip showing **Foreshortening** (`A–B` compressed), **Layover** (`C` mapped before `A`, rose hatch), and **Shadow** (`D–E` black/hatched void). | Connects geometric ordering in slant range directly to slope angle $\alpha$ relative to incidence angle $\theta_i$. |
| `sar-scattering-polarimetry` | `0 0 560 200`. Three side-by-side scattering panels: (1) **Specular / Surface** (smooth calm water reflects away, dark; rough surface Bragg backscatters `VV ≥ HH`), (2) **Double-Bounce** (flooded tree trunk + water or building wall + road, bright `HH` & `VV`), (3) **Volume** (forest canopy random scatterers, strong cross-pol `HV`/`VH`). | Connects physical geometry and wavelength penetration (C-band vs. L-band) to measurable polarization signatures. |

### 3.2 Interactive labs (pure-JS bounded models + `PlotKit`)

#### Lab 2A: `SarGeometryDistortionLab` — Slant/Ground Resolution, Synthetic Aperture & Terrain Distortion
- **Task & relationship:** Connects radar bandwidth $B$, antenna length $L_a$, incidence angle $\theta_i$, and terrain slope $\alpha$ to slant/ground resolution, stripmap azimuth resolution, and the exact onset of foreshortening, layover, and shadow.
- **Controls:**
  - `<select>` **Civilian mission preset**: *Sentinel-1 C-Band (5.405 GHz, λ = 5.55 cm)*, *NISAR L-Band (1.257 GHz, λ = 23.85 cm)*, *Custom Civilian Airborne*.
  - `Slider` **Chirp bandwidth $B$** (`10` to `150` MHz, step `5`, `v => v + ' MHz'`, default `50`).
  - `Slider` **Antenna length $L_a$** (`2` to `16` m, step `1`, `v => v + ' m'`, default `12`).
  - `Slider` **Incidence angle $\theta_i$** (`15` to `60`°, step `1`, `v => v + '°'`, default `35`).
  - `Slider` **Facing terrain slope $\alpha$** (`-45` to `+55`°, step `5`, `v => (v >= 0 ? '+' : '') + v + '°'`, default `+20`, where `+` faces sensor and `−` faces away).
- **Visuals:**
  - Top: Cross-section SVG (`viewBox="0 0 560 210"`) showing incident radar ray, wavefront arc, tilted slope segment, and projected slant-range strip below explicitly badged `NORMAL`, `FORESHORTENED`, `LAYOVER (INVERTED)`, or `RADAR SHADOW`.
  - Bottom: `<Axes responsive>` ground-range resolution $\Delta r_g(\theta_i) = c/(2B\sin\theta_i)$ across `15°..60°` (`compactXTicks={[15, 30, 45, 60]}`) with active operating point marker and constant slant-range baseline $\Delta r_s$ (dashed `--chart-secondary`).
  - `Metrics` (5): `Slant-range res Δr_s (m)`, `Ground-range res Δr_g (m)`, `Stripmap azimuth res L_a/2 (m)`, `Slope regime`, `Slant/ground length ratio`.
  - `<details>` **Inspect geometry & distortion thresholds table** (exact critical layover slope $\alpha = \theta_i$ and shadow slope $\alpha = -(90^\circ - \theta_i)$).
- **Assumptions & limits:** Flat-Earth local incidence geometry, stripmap mode (ScanSAR/TOPS azimuth burst penalty noted in caption), ideal rectangular chirp bandwidth.

#### Lab 2B: `SarSpeckleMultilookLab` — Coherent Speckle Statistics, Multilooking & Resolution Trade-off
- **Task & relationship:** Demonstrates that SAR speckle is coherent multiplicative interference (not additive thermal noise), and shows how averaging $L$ independent looks reduces intensity variance by $1/L$ at the direct cost of coarser spatial resolution.
- **Controls:**
  - `<select>` **Number of independent looks $L$**: `1 (Single-look complex intensity)`, `2`, `4`, `8`, `16`.
  - `<select>` **Display scale**: *Backscatter $\sigma^0$ (dB, −25 to +5 dB)* or *Linear intensity*.
  - `<input type="checkbox">` **Apply 3×3 spatial boxcar average** (default `false`; lets learners see edge blurring across the levee boundary).
  - `<select>` **Coastal scene**: *Estuary Water / Marsh / Levee*, *Agricultural Parcels*, *Uniform Calibration Target*.
- **Visuals:**
  - Left/top: `PlotKit` `<Raster width={64} height={64}>` + `Colorbar` (Cividis sequential palette) of deterministic seeded Gamma-distributed speckle intensity over the synthetic scene, with horizontal transect guide line.
  - Right/bottom: `<Axes responsive>` toggleable between **Normalized Intensity PDF** (Gamma distribution for $L$ looks showing exponential peak at 0 for $L=1$ narrowing around mean $1.0$ as $L \to 16$) and **1D Transect Profile** across the water–marsh–levee boundary (`True mean σ⁰` dashed `--chart-secondary`, `Speckled/Filtered` solid `--chart-primary`).
  - `Metrics` (4): `Effective looks (ENL)`, `Speckle CV (σ/μ = 1/√L)`, `Radiometric spread (±1σ dB)`, `Relative spatial pixel area (×L)`.
  - `<details>` **Inspect region-by-region radiometric statistics** (True $\sigma^0$, Sample Mean, Sample Std, Measured ENL per land-cover class).
- **Assumptions & limits:** Fully developed Rayleigh/Gamma speckle model (many random scatterers per resolution cell, deterministic seeded Marsaglia–Tsang / sum-of-exponentials generator); constant thermal noise floor (`NESZ = −25 dB`).

#### Lab 2C: `SarPolarimetryOpticalLab` — Polarimetric Scattering & SAR-vs-Optical Comparison
- **Task & relationship:** Contrasts active microwave polarization scattering (`HH`, `VV`, `HV`) across C-band and L-band against passive optical reflectance under clear, cloudy, nighttime, and flooded-canopy conditions.
- **Controls:**
  - `<select>` **Weather / illumination**: *Clear Midday*, *Dense Storm Cloud Cover*, *Night (Zero Solar Illumination)*, *Flooded Coastal Forest (Water Under Canopy)*.
  - `<select>` **SAR band**: *C-Band (λ = 5.55 cm — canopy top)* vs. *L-Band (λ = 23.85 cm — trunk/ground penetration)*.
  - `<select>` **SAR polarization display**: *HH (Co-pol Horizontal)*, *VV (Co-pol Vertical)*, *HV (Cross-pol Volume)*, *Dominant Mechanism Map (Surface / Double-Bounce / Volume)*.
- **Visuals:**
  - Two synchronized `PlotKit` `<Raster width={64} height={48}>` panels (side-by-side desktop, stacked 320 px): **Passive Optical View** (clearly occluded to flat cloud/darkness under cloud/night conditions) and **Active SAR View** (Cividis or categorical mechanism palette with text legend + hatched overlay) over the identical 4-zone coastal watershed strip (`Open Water`, `Marsh/Crops`, `Flooded Forest`, `Urban Levee`).
  - Companion `<Axes responsive>` grouped bar chart comparing `HH` (`--chart-primary`), `VV` (`--chart-secondary`), and `HV` (`--chart-cyan`) backscatter $\sigma^0$ (dB) across the four land-cover classes.
  - `Metrics` (4): `Optical usability`, `Selected class dominant scattering`, `HH / VV ratio (dB)`, `HV / VV depolarization ratio (dB)`.
  - `<details>` **Inspect polarimetric & optical land-cover signature table** (all 4 classes × Optical albedo, C/L-band HH, VV, HV dB, dominant mechanism).
- **Assumptions & limits:** Canonical civilian calibrated backscatter signatures ($\sigma^0$ dB) at $\theta_i \approx 35^\circ$; optical band represents visible/NIR passive reflectance; simplified 3-mechanism decomposition without full $3\times 3$ coherency matrix inversion.

#### Lab 2D: `InsarCoherenceFringeLab` — Interferometric SAR (InSAR) Fringes, Coherence & Unwrapping Limits
- **Task & relationship:** Shows how line-of-sight surface deformation $\Delta d$ maps to wrapped $2\pi$ phase fringes ($\Delta\phi = -\frac{4\pi}{\lambda}\Delta d \pmod{2\pi}$), why C-band wraps ~4.3× faster than L-band, and how temporal decorrelation ($\gamma \to 0$) destroys phase unwrapping.
- **Controls:**
  - `<select>` **SAR band**: *Sentinel-1 C-Band (λ = 5.55 cm → 2.77 cm/fringe)* vs. *NISAR L-Band (λ = 23.85 cm → 11.92 cm/fringe)*.
  - `Slider` **Peak LOS subsidence $\Delta d_{\max}$** (`0` to `24` cm, step `1`, `v => v + ' cm'`, default `8`).
  - `Slider` **Interferometric coherence $\gamma$** (`0.15` to `0.98`, step `0.05`, `v => fixed(v, 2)`, default `0.80`).
  - `Slider` **Multilook factor $L$** (`1` to `32`, step `1`, `v => v + ' looks'`, default `16`).
  - `Slider` **Perpendicular baseline $B_\perp$** (`20` to `400` m, step `20`, `v => v + ' m'`, default `150`).
- **Visuals:**
  - Top: `PlotKit` `<Raster width={64} height={64}>` + cyclic `<Colorbar>` (`−π` to `+π`) showing the wrapped 2D subsidence bowl interferogram with explicit white-halo fringe contour lines and horizontal transect line.
  - Bottom: `<Axes responsive>` 1D transect across the subsidence bowl plotting **True Continuous Phase** (dashed `--chart-secondary`), **Wrapped Phase $[-\pi,\pi)$** (solid `--chart-primary` with discontinuous wrap jumps), and **Coherence-Noisy Phase** (dots `--chart-blue`).
  - `Metrics` (5): `LOS displacement per fringe λ/2 (cm)`, `Total fringes across bowl`, `Phase std σ_φ (deg, Cramér–Rao)`, `Height of ambiguity h_a (m)`, `Unwrapping risk (Low / Moderate / Aliased or Decorrelated)`.
  - `<details>` **Inspect transect phase & displacement table** (station km, true $\Delta d$ cm, unwrapped rad, wrapped rad, noisy sample).
- **Assumptions & limits:** Repeat-pass satellite range $R = 800\text{ km}$, $\theta_i = 35^\circ$; Gaussian subsidence bowl; Cramér–Rao phase-variance approximation $\sigma_\phi \approx \frac{1}{\sqrt{2L}}\frac{\sqrt{1-\gamma^2}}{\gamma}$ (flagged as asymptotic when $L < 4$ or $\gamma < 0.3$); atmospheric water-vapor delay excluded and noted in caption.

---

## 4. Course 3 — Sonar & Underwater Acoustics *(civilian hydrography & oceanography only)*

**Scope boundary & exclusions:** Strictly civilian hydrographic surveying, seafloor bathymetry, ocean acoustic thermometry, marine-habitat and fisheries acoustics, acoustic Doppler current profiling (ADCP), and autonomous underwater vehicle (AUV) navigation. **Excluded (titles only):** Anti-submarine warfare (ASW) tactics and target classification · Naval minehunting/mine-warfare countermeasures · Submarine acoustic quieting and tactical sonar search doctrine.

**Mandatory ISO 18405:2017 terminology & axis conventions:**
- Water reference pressure is **$p_0 = 1\,\mu\text{Pa}$** (never air's $20\,\mu\text{Pa}$, a $26\text{ dB}$ pressure-reference shift plus impedance difference).
- Report Source Level using ISO 18405 notation **`dB re 1 µPa·m`** (with one brief parenthetical note on legacy `dB re 1 µPa @ 1 m` in older literature so learners recognize both).
- **Oceanographic depth axis orientation:** Every depth profile and ray-trace figure plots **depth $z$ increasing downward** (`0 m` sea surface at top, seabed at bottom) with explicit `(m depth ↓)` axis title!

### 4.1 Static figures (`StaticFigure`)

| Figure ID / concept | Layout & visual encoding (`viewBox`) | Frame / observation cue & caption |
| --- | --- | --- |
| `sonar-ssp-sofar-profile` | `0 0 560 220`. Two aligned depth-downward (`0..4000 m ↓`) panels: left plots Temperature $T(z)$ (dashed `--chart-blue`) and hydrostatic pressure trend (dotted `--muted`); right plots resulting Sound Speed $c(z)$ (solid `--chart-primary`) labeling **Surface Mixed Layer**, **Main Thermocline**, **SOFAR Axis (~1000 m min)**, and **Deep Isothermal Layer**. | Explains why opposing temperature and pressure gradients create a mid-depth sound speed minimum. |
| `sonar-snell-refraction-zones` | `0 0 560 210`. Depth-downward range-vs-depth schematic showing a ray crossing from layer $c_1$ into $c_2 > c_1$ bending toward the lower-speed layer ($c_1/\cos\theta_{g1} = c_2/\cos\theta_{g2}$ with grazing angle $\theta_g$ explicitly drawn), contrasted with a hatched **Acoustic Shadow Zone** beneath a thermocline knee. | Names the exact angle convention (grazing angle from horizontal vs. incidence angle from vertical) so learners never invert $\sin$ and $\cos$. |
| `sonar-mbes-bathymetry-geometry` | `0 0 560 215`. Survey vessel hull showing across-track multibeam fan ($\pm 60^\circ$), nadir vs. outer-beam seabed footprints, curved refracted outer ray vs. straight-ray assumption ("smile/frown" bias arrow in `--chart-rose`), and vertical reduction arrows for **Draft, Heave, Tide → Chart Datum**. | Establishes that an acoustic sounding is a travel-time + angle + sound-speed + attitude reconstruction, not a direct tape measure. |
| `sonar-passive-active-budget` | `0 0 560 200`. Dual horizontal decibel waterfall/flow diagrams: **Passive** ($SL \to -TL \to RL$ vs. $NL - DI + DT$) and **Active** ($SL \to -TL \to +TS \to -TL \to RL$ vs. $\max(NL-DI, RL_{\text{rev}}) + DT$), every block carrying ISO 18405 units (`dB re 1 µPa·m`, `dB`). | Highlights the two-way $-2TL$ penalty of active sonar and distinguishes noise-limited from reverberation-limited regimes. |

### 4.2 Interactive labs (pure-JS bounded models + `PlotKit`)

#### Lab 3A: `SoundSpeedRayTraceLab` — Sound Speed Profile, Snell Refraction & Acoustic Shadow Zones
- **Task & relationship:** Connects temperature, salinity, and pressure via Mackenzie's (1981) nine-term empirical sound-speed equation to 2D Snell ray tracing, revealing surface ducts, downward thermocline shadow zones, and SOFAR channel trapping.
- **Controls:**
  - `<select>` **Ocean profile preset**: *Isovelocity (1500 m/s baseline)*, *Summer Thermocline (Downward Refracting)*, *Winter Surface Duct*, *Deep Mid-Latitude SOFAR Channel (0–3000 m)*.
  - `Slider` **Source depth $z_s$** (bounded to profile depth, e.g., `10` to `150` m coastal or `100` to `1,500` m deep SOFAR, `v => v + ' m depth'`).
  - `Slider` **Surface temperature $T_0$** (`4` to `26` °C, step `1`, `v => v + ' °C'`, default `15`).
  - `Slider` **Launch grazing-angle spread** (`±5°` to `±25°`, step `5`, `v => '±' + v + '°'`, default `±15`).
- **Visuals:**
  - Side-by-side desktop / stacked 320 px depth-downward SVG: left compact panel plots $c(z)$ (`m/s` vs. `depth ↓`); right wide panel traces `7` deterministic piecewise-linear-gradient circular-arc rays (`--chart-primary` refracted rays, `--chart-blue` bottom-reflected rays, hatched `--muted` shadow zone where zero direct rays pass).
  - `Metrics` (4): `Sound speed at source c(z_s) (m/s)`, `Profile minimum c_min & depth`, `First turning / bottom-bounce range (m)`, `Acoustic shadow zone present (Yes/No)`.
  - `<details>` **Inspect ray-launch summary table** (launch angle, max/min depth, surface/bottom bounces, horizontal range at boundary).
- **Assumptions & limits:** 1D range-independent piecewise-linear $c(z)$ layers (exact circular-arc ray segments per layer, no numerical step drift); Mackenzie (1981) valid for $T \in [-2, 30]^\circ\text{C}$, $S \in [25, 40]\text{ PSU}$, $D \in [0, 8000]\text{ m}$; high-frequency geometric ray limit (diffraction into shadow zones noted).

#### Lab 3B: `SonarAttenuationReflectionLab` — Spreading, Frequency Absorption & Seabed Reflection
- **Task & relationship:** Shows why low frequencies travel tens of kilometers while high-frequency imaging sonars (`100–400 kHz`) attenuate rapidly via $\text{MgSO}_4$/$\text{B(OH)}_3$ relaxation and water viscosity, and links acoustic impedance $Z = \rho c$ to seabed/surface reflection loss.
- **Controls:**
  - `Slider` **Frequency $f$** (log-indexed `0.5, 1, 2, 5, 10, 25, 50, 100, 200` kHz, `v => v + ' kHz'`, default `10`).
  - `Slider` **One-way range $R$** (`100` to `5,000` m, step `100`, `v => v + ' m'`, default `1000`).
  - `<select>` **Spreading model**: *Spherical ($20\log_{10} R$)* vs. *Cylindrical duct ($10\log_{10} R + 10\log_{10} H$, $H = 100\text{ m}$)*.
  - `<select>` **Seabed interface**: *Soft Mud ($Z = 1.6\text{ MRayl}$)*, *Fine Sand ($3.0\text{ MRayl}$)*, *Coarse Gravel ($4.2\text{ MRayl}$)*, *Limestone Rock ($9.0\text{ MRayl}$)*, *Air–Water Surface ($0.000415\text{ MRayl}$)*.
- **Visuals:**
  - `<Axes responsive>` one-way Transmission Loss `TL(r)` (dB) vs. range `0.1..5.0 km` (`compactXTicks={[0.5, 1, 2, 3, 4, 5]}`): Total TL (solid `--chart-primary`), Geometric Spreading alone (dashed `--chart-blue`), and Absorption $\alpha(f)r$ (dotted `--chart-warning`) with vertical cursor at $R$.
  - Compact secondary `<Axes responsive>` (or toggleable panel) showing normal/oblique fluid-fluid Rayleigh reflection $|R(\theta_g)|$ vs. grazing angle `0°..90°` marking critical angle $\theta_c$ when $c_2 > c_1$.
  - `Metrics` (5): `Absorption α(f) (dB/km)`, `Geometric spreading (dB)`, `Total one-way TL (dB)`, `Normal reflection |R| & phase`, `Bottom loss BL (dB)`.
  - `<details>` **Inspect frequency & seabed comparison table** (`1, 10, 50, 100 kHz` absorption and 1 km TL + all 5 interface impedances).
- **Assumptions & limits:** Simplified Thorp (1967) absorption baseline below 50 kHz transitioning smoothly to viscous seawater term (Francois–Garrison `T=10°C, S=35 PSU, pH=8` noted); lossless fluid-fluid Rayleigh reflection (shear waves in rock noted as extension).

#### Lab 3C: `ActiveEchoBathymetryLab` — Active Echo Budget, Sound-Speed Bias & IHO S-44 Bathymetry
- **Task & relationship:** Couples the active sonar equation ($SE = SL - 2TL + TS - (NL - DI) - DT$) to multibeam bathymetry depth reconstruction, showing how an uncalibrated sound-speed error $\Delta c$ bends flat seafloor outer beams into a "smile" or "frown". Compare this isolated bias with the **IHO S-44 Ed. 6.2.0** total vertical uncertainty limit as a screen. A survey needs its full uncertainty estimate and other required evidence.
- **Controls:**
  - `Slider` **True flat seafloor depth $d$** (`10` to `100` m, step `5`, `v => v + ' m'`, default `20`).
  - `Slider` **Assumed sound-speed error $\Delta c$** (`-30` to `+30` m/s, step `2`, `v => (v >= 0 ? '+' : '') + v + ' m/s'`, default `+15`).
  - `Slider` **Outer beam angle $\theta_{\max}$** (`15` to `65`°, step `5`, `v => '±' + v + '°'`, default `55`).
  - `Slider` **Source level $SL$** (`180` to `225` dB re 1 µPa·m, step `5`, `v => v + ' dB re 1 µPa·m'`, default `210`).
  - `<select>` **IHO S-44 Ed. 6.2.0 Survey Order**: *Special Order ($a=0.25\text{ m}, b=0.0075$)*, *Order 1a ($a=0.50\text{ m}, b=0.013$)*, *Order 2 ($a=1.0\text{ m}, b=0.023$)*.
- **Visuals:**
  - Top: Depth-downward across-track swath SVG showing true flat seafloor (solid `--chart-secondary`), reconstructed curved seabed artifact (dashed `--chart-rose`), and shaded $\pm\text{TVU}_{\max}$ IHO tolerance band (`--chart-warning`).
  - Bottom: `<Axes responsive>` absolute depth error $|z_{\text{est}} - d|$ (m) vs. beam angle `0°..65°` (`compactXTicks={[0, 15, 30, 45, 60]}`) against the horizontal $\text{TVU}_{\max}(d)$ limit line.
  - `Metrics` (5): `Nadir two-way time (ms)`, `Outer-beam depth error (m)`, `IHO TVU_max (95%, m)`, `S-44 Compliance (PASS / FAIL)`, `Active echo excess SE at nadir (dB)`.
  - `<details>` **Inspect beam-angle depth & echo table** (`0°, 15°, 30°, 45°, 55°, 65°`: slant range, true depth, biased depth, error, echo excess).
- **Assumptions & limits:** Flat horizontal seabed, constant-layer sound-speed mismatch model (shows both timing scale error and Snell angle-refraction curvature), noise-limited active sonar budget (`TS = −10 dB`, `NL = 60 dB`, `DI = 15 dB`, `DT = 10 dB` explicitly displayed in caption).

#### Lab 3D: `SonarSpectrogramDopplerLab` — Passive/Active Spectrogram & Acoustic Doppler Shift
- **Task & relationship:** Links acoustic Doppler shifts (one-way passive $f_r = f_0 / (1 - v_r/c)$ vs. two-way monostatic active $\Delta f \approx 2v_r f_0 / c$) and STFT window length to observable tracks in a time–frequency spectrogram.
- **Controls:**
  - `<select>` **Acoustic mode**: *Active Echo / ADCP (Two-Way Doppler)* vs. *Passive Passing Vessel CPA (One-Way Doppler + Tonals)*.
  - `Slider` **Carrier / tonal frequency $f_0$** (Active: `20` to `200` kHz, step `10`, default `100`; Passive: `100` to `800` Hz, step `50`, default `300`).
  - `Slider` **Closing radial speed $v$** (`-10` to `+10` m/s, step `0.5`, `v => (v >= 0 ? '+' : '') + fixed(v, 1) + ' m/s'`, default `+3.0`).
  - `Slider` **STFT window duration $T_w$** (`20` to `200` ms, step `20`, `v => v + ' ms'`, default `80`).
- **Visuals:**
  - Top: `PlotKit` `<Raster width={96} height={64}>` + `Colorbar` (Cividis sequential palette) rendering deterministic synthetic STFT spectrogram (time on horizontal axis, frequency on vertical axis) clearly showing the shifted echo/tonal track (or CPA S-curve) and bandwidth broadening when $T_w$ is shortened.
  - Bottom: `<Axes responsive>` instantaneous power-spectrum slice at the selected time cursor comparing unshifted reference $f_0$ (dashed `--chart-secondary`) vs. Doppler-shifted received peak $f_r$ (solid `--chart-primary`).
  - `Metrics` (4): `Doppler shift Δf (Hz)`, `Received frequency f_r`, `Spectral resolution Δf = 1/T_w (Hz)`, `Motion direction (Closing / Stationary / Opening)`.
  - `<details>` **Inspect spectrogram track samples** (8 time steps: range/angle, radial velocity $v_r$, received frequency, SNR dB).
- **Assumptions & limits:** Non-relativistic fluid medium ($|v| \ll c$, documented $c = 1500\text{ m/s}$); Hann-windowed synthetic spectral mainlobe; stationary target velocity within each STFT frame.

---

## 5. Course 4 — Graph Theory & Network Science

**Pedagogical anchor & handoffs:** Owns formal graph structure and invariants, layout semantics, centrality distinctions, Laplacian spectral theory and Fiedler partitioning, modularity community detection, random/small-world/scale-free network models, dynamical diffusion (SIR / threshold), and network percolation/resilience. Hands off pointer/adjacency-list implementations and runtime complexity to `algorithms-data-structures`, matrix factorizations to `applied-engineering-mathematics`, and probability foundations to `probability-statistics-data-analysis`.

### 5.1 Static figures (`StaticFigure`)

| Figure ID / concept | Layout & visual encoding (`viewBox`) | Frame / observation cue & caption |
| --- | --- | --- |
| `graph-representations-invariants` | `0 0 560 215`. Three aligned panels for one 6-node undirected graph: left node-link diagram with node IDs `1..6`, middle compact $6\times 6$ Adjacency Matrix $A$ (`1` cells tinted `--accent-soft`), right Graph Laplacian $L = D - A$ (diagonal degrees in `--chart-secondary` border, `-1` off-diagonals). | Shows that node coordinates are arbitrary while $A$, $D$, and $L$ uniquely encode the graph up to relabeling. |
| `graph-centrality-contrast` | `0 0 560 205`. 9-node "hub-and-bridge" graph where node `A` has highest **Degree** (square `--chart-primary`), node `B` is the sole cut-bridge with highest **Betweenness** (diamond `--chart-blue`), and node `C` sits centrally with highest **Closeness** (triangle `--chart-secondary`), each carrying its exact score badge. | Corrects the misconception that "most important node" means highest degree. |
| `graph-fiedler-spectral-cut` | `0 0 560 200`. Top: 8-node barbell graph (`2×K_4 + bridge`). Bottom: vertices projected onto the 1D Fiedler eigenvector $v_2$ axis showing negative cluster (`v_2 < 0`, circles) and positive cluster (`v_2 > 0`, squares) separated by a dashed zero-threshold cut (`--chart-warning`). | Connects the second-smallest Laplacian eigenvalue $\lambda_2$ and eigenvector $v_2$ to sparse graph cuts. |
| `graph-model-families` | `0 0 560 205`. Three side-by-side miniature topologies ($n=16$) with inset degree-distribution sketches: **Erdős–Rényi** (Poisson peak, low clustering), **Watts–Strogatz** (ring + shortcuts, high clustering & short paths), and **Barabási–Albert** (dominant hubs, heavy-tailed power-law degree decay). | Contrasts structural mechanisms before learners explore parameter sweeps in Lab 4C. |

### 5.2 Interactive labs (pure-JS bounded models + `PlotKit`)

#### Lab 4A: `GraphLayoutCentralityLab` — Network Visualization, Layout Invariance & Centrality
- **Task & relationship:** Demonstrates that switching between circular, force-directed, and radial layouts changes visual readability without altering any mathematical graph invariant, and contrasts degree, betweenness, closeness, and PageRank centrality.
- **Controls:**
  - `<select>` **Network preset**: *Hub-and-Bridge (9 nodes)*, *Coastal Gauge Mesh (12 nodes)*, *Core–Periphery Star-Ring (12 nodes)*, *Directed Dependency Flow (10 nodes)*.
  - `<select>` **Layout geometry**: *Force-Directed (Deterministic Settled)*, *Circular*, *Radial by Selected Centrality*.
  - `<select>` **Centrality metric**: *Degree*, *Betweenness (Brandes)*, *Closeness*, *PageRank ($d = 0.85$)*.
  - `Slider` **Inspect node ID** (`1` to `N`, step `1`, `v => 'Node ' + v`) for keyboard-only inspection of any vertex's exact neighborhood and scores!
- **Visuals:**
  - Top: Bounded SVG graph (`viewBox="0 0 560 250"`, $N \le 14$) with clear node circles sized by selected metric, explicit text IDs (`1..N`) inside nodes, rank badges (`#1`, `#2`) on top vertices, directional arrowheads when directed, and active inspected node highlighted with double `--accent` ring + solid incident edges.
  - Bottom: `<Axes responsive>` sorted bar chart of the active centrality across nodes `1..N` (`compactXTicks` explicit).
  - `Metrics` (4): `Nodes |V| / Edges |E|`, `Density & Avg Clustering`, `Top-ranked node & score`, `Inspected node (Deg / Betw / Close / PR)`.
  - `<details>` **Inspect full node centrality table** (all nodes: Degree, Betweenness, Closeness, PageRank, Shortest-path eccentricity).
- **Assumptions & limits:** Exact unweighted Brandes betweenness & power-iteration PageRank (damping $d=0.85$, 40 iterations); deterministic pre-settled force coordinates so layout never jitters or relies on animation loops.

#### Lab 4B: `SpectralCommunityLab` — Laplacian Eigenvalues, Fiedler Bisection & Modularity $Q$
- **Task & relationship:** Links inter-community bridge edges to algebraic connectivity $\lambda_2$ (Fiedler value), spectral bisection via $\operatorname{sign}(v_2)$, and Newman–Girvan modularity $Q = \frac{1}{2m}\sum_{ij}(A_{ij} - \frac{k_i k_j}{2m})\delta(c_i, c_j)$.
- **Controls:**
  - `<select>` **Graph family**: *Barbell ($2 \times K_4$ + bridges)*, *3-Cluster Block Graph (12 nodes)*, *Path $P_8$*, *Cycle $C_8$*.
  - `Slider` **Inter-community bridge edges** (`0` to `6`, step `1`, `v => v + ' bridges'`, default `1`, active for clustered presets).
  - `<select>` **Laplacian form**: *Unnormalized $L = D - A$* vs. *Symmetric Normalized $L_{\text{sym}} = I - D^{-1/2} A D^{-1/2}$*.
  - `<select>` **Partitioning method**: *Fiedler Sign Cut ($v_2 \ge 0$)* vs. *Greedy Modularity Partition*.
- **Visuals:**
  - Left/top: SVG node-link graph encoding assigned communities by **node shape + border tone** (`Cluster A` circle `--chart-primary`, `Cluster B` square `--chart-secondary`, `Cluster C` diamond `--chart-blue`) and drawing **cut edges** as thick dashed `--chart-rose` strokes.
  - Right/bottom: `<Axes responsive>` ordered Laplacian spectrum $\lambda_1 \le \lambda_2 \le \dots \le \lambda_n$ highlighting $\lambda_2$ (Fiedler value) with an annotated `--chart-warning` marker (clearly dropping to `0.000` when `bridges = 0` disconnects the graph!).
  - `Metrics` (5): `Connected components (# of λ=0)`, `Fiedler value λ_2`, `Cut edges`, `Modularity Q`, `Conductance φ`.
  - `<details>` **Inspect eigenvalues & Fiedler vector table** (index $k$, $\lambda_k$, node $v_2[i]$, assigned community).
- **Assumptions & limits:** Simple undirected graphs with $n \le 16$; pure-JS deterministic Jacobi symmetric eigenvalue solver (`tol = 1e-10`); explicit guard when `bridges = 0` (`λ_2 = 0.000`, disconnected components reported cleanly).

#### Lab 4C: `RandomNetworkModelsLab` — Erdős–Rényi, Watts–Strogatz & Barabási–Albert Structure
- **Task & relationship:** Contrasts three generative regimes: the Erdős–Rényi giant-component transition at $\langle k \rangle = 1$, the Watts–Strogatz small-world window (high clustering + low path length at small $\beta$), and Barabási–Albert preferential-attachment hubs.
- **Controls:**
  - `<select>` **Generative model**: *Erdős–Rényi $G(n,p)$*, *Watts–Strogatz Small-World $(n, k=4, \beta)$*, *Barabási–Albert Preferential Attachment $(n, m)$*.
  - `Slider` **Model parameter** (context-labeled: ER edge probability $p \in [0.00, 0.30]$; WS log-spaced rewiring $\beta \in \{0, 0.01, 0.03, 0.1, 0.3, 1.0\}$; BA edges per step $m \in [1, 4]$).
  - `<select>` **Deterministic seed**: *Seed 1*, *Seed 2*, *Seed 3* (shows finite-size sample variability cleanly).
- **Visuals:**
  - Top: Bounded SVG network sample ($n = 24$ nodes in clean ring/clustered coordinates): giant connected component edges drawn solid `--chart-primary` with filled nodes; isolated/smaller components drawn muted hollow nodes so percolation pops immediately.
  - Bottom: `<Axes responsive>` model-specific diagnostic curve:
    - *ER:* Giant component fraction $S$ vs. mean degree $\langle k \rangle$ (`0..5`) with vertical threshold line at $\langle k \rangle = 1$ (`--chart-warning`).
    - *WS:* Normalized clustering $C(\beta)/C(0)$ (solid `--chart-secondary`) and normalized path length $L(\beta)/L(0)$ (dashed `--chart-primary`) across $\beta$ highlighting the small-world regime.
    - *BA:* Degree distribution / CCDF $P(K \ge k)$ compared against Poisson reference of identical $\langle k \rangle$.
  - `Metrics` (4): `Mean degree ⟨k⟩`, `Giant component fraction S`, `Global clustering C`, `Avg shortest path L (in giant component)`.
  - `<details>` **Inspect degree distribution & model sweep table**.
- **Assumptions & limits:** Finite sample $n = 24$ for node-link legibility (analytical/large-$n$ $n=80$ curve overlaid in the sweep chart with explicit finite-size caveat); `L` reports `"N/A (no edges)"` when $|E| = 0$.

#### Lab 4D: `NetworkDiffusionResilienceLab` — Diffusion Cascades & Random vs. Targeted Resilience
- **Task & relationship:** Connects network degree heterogeneity ($\langle k^2 \rangle / \langle k \rangle$) to both **epidemic/information spread (SIR)** and **percolation resilience**, illustrating the "robust-yet-fragile" trade-off of scale-free networks under random failures vs. targeted hub attacks.
- **Controls:**
  - `<select>` **Process mode**: *SIR Network Diffusion* vs. *Node Removal Resilience (Random vs. Targeted)*.
  - `<select>` **Topology ($n = 24$)**: *Scale-Free Hub Network*, *Erdős–Rényi Homogeneous*, *2D Coastal Grid (4×6)*.
  - Mode-specific `Slider`s:
    - *SIR:* Transmission probability $\beta$ (`0.05..0.60`), recovery probability $\gamma$ (`0.05..0.50`), deterministic time step $t$ (`0..24`, + `Prev`/`Next`).
    - *Resilience:* Removed node fraction $f$ (`0%..60%`, step `5%`), removal strategy (`Random Failure` vs. `Targeted Highest-Degree`).
- **Visuals:**
  - Top: Bounded SVG network ($n = 24$) encoding every vertex by **shape + pattern + text label** (`S` hollow circle, `I` filled diamond `--chart-primary`, `R` checked square `--chart-secondary`, `Removed` muted `×` `--chart-rose`).
  - Bottom: `<Axes responsive>` time series of `S(t)`, `I(t)`, `R(t)` (SIR mode) OR dual resilience curves comparing **Random Failure** (solid `--chart-secondary`) vs. **Targeted Hub Attack** (dashed `--chart-rose`) giant-component fraction $S(f)$ simultaneously so learners see the divergence immediately!
  - `Metrics` (4): `Heterogeneity ⟨k²⟩/⟨k⟩`, `Active / final infected (or Giant comp. S)`, `Effective threshold (R₀ or Molloy–Reed κ)`, `Disconnected node pairs (%)`.
  - `<details>` **Inspect step-by-step diffusion / removal ledger**.
- **Assumptions & limits:** Deterministic seeded discrete-time SIR updates on static undirected topology (no re-wiring during spread); finite $n = 24$ graph clearly contrasted with asymptotic Molloy–Reed criterion $\kappa = \langle k^2 \rangle / \langle k \rangle > 2$.

---

## 6. Course 5 — Messaging Protocols & Event-Driven Architecture

**Pedagogical anchor & handoffs:** Owns application-layer messaging contracts (routing, wildcards, exchanges, partitions, consumer groups), delivery semantics and idempotent deduplication, partition ordering, protocol backpressure/flow control (MQTT 5.0 `Receive Maximum`, AMQP 1.0 `Link Credit`, ZeroMQ `HWM`, Kafka pull pacing), disconnected buffering and log replay, schema evolution compatibility, and protocol selection across **MQTT 5.0, AMQP 1.0/0-9-1, OMG DDS, NATS (+ JetStream), Apache Kafka, ZeroMQ, and WebSockets (RFC 6455)**. Hands off TCP/IP framing and congestion control to `computer-networking`, consensus/replication internals to `distributed-systems`, and simulation-time barriers to `distributed-simulation`.

### 6.1 Static figures (`StaticFigure`)

| Figure ID / concept | Layout & visual encoding (`viewBox`) | Frame / observation cue & caption |
| --- | --- | --- |
| `msg-topology-patterns` | `0 0 560 220`. Four labeled panels: (1) **Work Queue** (competing consumers, one delivery), (2) **Topic Pub/Sub** (fan-out copies), (3) **Partitioned Append-Only Log** (numbered offsets `0..4`, independent group cursors), (4) **Brokerless Peer / DCPS** (direct sockets/RTPS without central broker). | Separates application message topology from underlying TCP/UDP socket connections. |
| `msg-delivery-semantics-handshakes` | `0 0 560 225`. Three vertical swimlane mini-timelines side-by-side: **At-Most-Once** (MQTT QoS 0: single arrow, loss risk), **At-Least-Once** (MQTT QoS 1 / AMQP Ack: `PUBLISH` → lost `PUBACK` → `PUBLISH [DUP]`, duplicate risk), **Hop-by-Hop QoS 2 vs. End-to-End Idempotency** (4-step `PUBLISH/PUBREC/PUBREL/PUBCOMP` framed against an application **Idempotency Store**). | Clarifies why protocol-level QoS 2 only covers one client–broker hop and why end-to-end exact-once requires application deduplication or atomic transactions. |
| `msg-ordering-groups-partitions` | `0 0 560 210`. Producer keying telemetry by `sensor_id` into 3 partitions (`P0`, `P1`, `P2`), consumed concurrently by **Group A** (`C1 → P0,P1`; `C2 → P2`) and **Group B** (`C3 → P0,P1,P2`) with distinct committed-offset flags (`@4`, `@2`). | Visualizes why FIFO ordering holds strictly *within* one partition key and why adding more consumers than partitions leaves extras `IDLE`. |
| `msg-backpressure-contracts` | `0 0 560 200`. Four compact pipe-and-valve schematics: **MQTT 5.0 `Receive Maximum`** (in-flight counter), **AMQP 1.0 `Link Credit`** (receiver `flow` tokens moving upstream), **Kafka Pull Fetch** (consumer pulls batch on demand), and **ZeroMQ `HWM`** (local queue cap: `PUSH` blocks vs. `PUB` drops). | Contrasts push-with-credit, pull-based pacing, and bounded drop/block policies under slow consumers. |

### 6.2 Interactive labs (pure-JS deterministic state machines + `PlotKit`)

#### Lab 5A: `MessagingRoutingGroupsLab` — Routing, Wildcards, Partitions & Consumer Groups
- **Task & relationship:** Lets learners test exact topic/exchange matching rules and watch how consumer groups balance partitions (and rebalance when a consumer fails or exceeds partition count).
- **Controls:**
  - `<select>` **Routing model**: *MQTT 5.0 Wildcards (`+`, `#`) & `$share/`*, *AMQP 0-9-1 Exchange (`direct` / `topic` / `fanout`)*, *Kafka Keyed Partitions (`P = 4`) & Consumer Group*.
  - `<select>` **Published message**: `watershed/estuary-1/tide/level` (key `estuary-1`), `watershed/estuary-2/salinity/raw` (key `estuary-2`), `watershed/estuary-1/alert/flood` (key `estuary-1`), `system/heartbeat` (key `sys`).
  - `Slider` **Active consumers in Group A** (`1` to `6`, step `1`, `v => v + ' consumers'`, default `3`).
  - `<input type="checkbox">` **Fail Consumer C1 (trigger rebalance / failover)** (default `false`).
- **Visuals:**
  - Interactive routing diagram SVG (`viewBox="0 0 560 235"`): `Publisher` (left) → `Broker / Exchange / Partitions P0..P3` (center) → `Subscribers / Consumer Group A` (right). Matched routes use solid `--chart-secondary` arrows + `DELIVERED` tag; non-matching subscriptions use dotted `--muted` + `NO MATCH`; excess consumers beyond `P = 4` show `IDLE (C > P)` badge (`--chart-warning`); failed `C1` shows `OFFLINE ×` (`--chart-rose`).
  - `Metrics` (4): `Matched deliveries`, `Target partition / routing rule`, `Active vs. idle consumers`, `Delivery mode (Fan-out / Competing / Shared)`.
  - `<details>` **Inspect routing & partition assignment table** (Subscriber/Consumer ID, Filter/Binding or Assigned Partitions, Status, Reason).
- **Assumptions & limits:** Deterministic hash (`key` → `P0..P3`), synchronous evaluation of MQTT 5.0 `+`/`#`/`$share/{group}/{filter}` and AMQP `*`/`#` rules; transport connection assumed healthy (disconnection explored in Lab 5C).

#### Lab 5B: `DeliveryDedupOrderingLab` — Delivery Semantics, Deduplication & Ordering Stepper
- **Task & relationship:** Steps packet-by-packet through normal delivery, lost acknowledgments, consumer crashes, and multi-partition reordering, demonstrating how an idempotent deduplication key eliminates duplicate side effects under at-least-once delivery.
- **Controls:**
  - `<select>` **Delivery & application contract**: *At-Most-Once (QoS 0 / Fire-and-Forget)*, *At-Least-Once (QoS 1 / Broker Ack)*, *At-Least-Once + Idempotent Dedup Store*, *Hop-by-Hop QoS 2 (4-Step Handshake)*.
  - `<select>` **Injected failure**: *None (Healthy)*, *Drop ACK #2 (Triggers Retry)*, *Crash Consumer After Processing #2, Before ACK*, *Parallel Partition Reorder (#3 before #2)*.
  - `Slider` **Trace step** (`0` to `steps.length - 1`, step `1`, `v => 'Step ' + v`) + `Prev step` / `Next step` buttons.
- **Visuals:**
  - Sequence-diagram SVG (`viewBox="0 0 560 245"`) with vertical lifelines (`Producer`, `Broker`, `Consumer`, `App State + Dedup Table`), highlighting the active step (`--accent-soft` row), dropped frames (`× LOST` in `--chart-rose`), retried frames (`[DUP]` dashed `--chart-warning`), and deduplicated skips (`SKIPPED — ID SEEN` `--chart-secondary`).
  - `Metrics` (5): `Published`, `Delivered frames`, `Lost messages`, `Duplicate side effects`, `Out-of-order events`.
  - `<details>` **Inspect packet & application state ledger** (Step, Event, Frame ID, `DUP` flag, Dedup Store keys, Ledger sum/state).
- **Assumptions & limits:** Deterministic 4-message sequence (`MSG#1..#4`) with fixed retry timeout; idempotency store assumes bounded retention window covering retry horizon (explicitly stated as a limit).

#### Lab 5C: `BackpressureReplayDisconnectLab` — Backpressure, Disconnection & Durable Log Replay
- **Task & relationship:** Quantifies queue buildup, consumer lag, drops, and catch-up time when producer rate $r_p$ outpaces consumer rate $r_c$ or when a consumer disconnects and later replays from an offset/durable buffer.
- **Controls:**
  - `<select>` **Scenario**: *Rate Mismatch (Backpressure)* vs. *Consumer Disconnect & Catch-Up Replay*.
  - `<select>` **Protocol policy**: *ZeroMQ PUB HWM / MQTT QoS 0 (Drop at cap)*, *AMQP 1.0 Link Credit / MQTT 5.0 Receive Max (Throttle sender)*, *Kafka / NATS JetStream Durable Log (Retain + Offset Replay)*, *OMG DDS `TRANSIENT_LOCAL` `KEEP_LAST(N)`*.
  - `Slider` **Producer rate $r_p$** (`20` to `200` msg/s, step `10`, `v => v + ' msg/s'`, default `120`).
  - `Slider` **Consumer rate $r_c$** (`20` to `200` msg/s, step `10`, `v => v + ' msg/s'`, default `80`).
  - `Slider` **Buffer / HWM / Credit cap $B$** (`20` to `400` msgs, step `20`, `v => v + ' msgs'`, default `200`) or **Disconnect window $\Delta t_{\text{off}}$** (`0` to `15` s, step `1`, `v => v + ' s'`, default `6`).
- **Visuals:**
  - `<Axes responsive>` (`t` from `0` to `30 s`, `compactXTicks={[0, 5, 10, 15, 20, 25, 30]}`): **Buffered Queue / Consumer Lag** (solid `--chart-primary`), **Cumulative Dropped Messages** (dashed `--chart-rose`), and **Buffer/HWM Limit** (dotted `--chart-warning`), with shaded disconnect interval when disconnect mode is active.
  - Compact offset/buffer bar SVG below showing `Retention Floor`, `Committed Consumer Offset`, `Replay Cursor`, and `Log End Offset (LEO)`.
  - `Metrics` (5): `Time to buffer saturation (s)`, `Peak lag / queue depth (msgs)`, `Total dropped messages`, `Effective sustained throughput (msg/s)`, `Catch-up time after reconnect (s)`.
  - `<details>` **Inspect 1-second simulation ledger** (`t`, produced, delivered, throttled, dropped, lag/buffer depth).
- **Assumptions & limits:** Deterministic fluid-rate model over `0..30 s` (`1 s` ticks); explicitly guards $r_p \le r_c$ (`"Never (stable)"` saturation) and permanent lag (`"Does not catch up (r_c ≤ r_p)"` after reconnect).

#### Lab 5D: `SchemaEvolutionSelectionLab` — Schema Compatibility & Protocol Selection Trade-offs
- **Task & relationship:** Pairs contract-evolution safety (Backward / Forward / Full compatibility across JSON Schema, Protobuf, and Avro) with multi-criteria messaging protocol selection so learners see why no single broker or protocol wins every workload.
- **Controls:**
  - `<select>` **Lab focus**: *Schema Evolution Compatibility Checker* vs. *Protocol Selection Matrix*.
  - *In Schema mode:* `<select>` **Wire format** (`JSON + JSON Schema`, `Protobuf v3`, `Apache Avro`), `<select>` **Proposed v2 schema change** (`Add optional field with default`, `Remove required field`, `Rename field (no alias)`, `Widen int32 → int64`, `Change field tag / type`), `<select>` **Rollout order** (`Upgrade consumers first — Backward`, `Upgrade producers first — Forward`, `Mixed fleet — Full`).
  - *In Selection mode:* Workload toggles/selectors (`Constrained IoT / Lossy Link`, `Long-Term Log Replay`, `Brokerless Sub-ms IPC / Telemetry`, `Direct Browser Bidirectional Push`, `Strict Real-Time QoS Deadlines`).
- **Visuals:**
  - *Schema mode:* Paired side-by-side (stacked at 320 px) schema diff card (`v1` vs. `v2` fields with explicit wire tag/name/default columns) + compatibility verdict strip (`COMPATIBLE ✓` `--chart-secondary` vs. `BREAKING ×` `--danger`) naming the exact failing reader/writer pair.
  - *Selection mode:* `<Axes responsive>` horizontal fit-score bar chart comparing **MQTT 5.0, AMQP 1.0/0-9-1, OMG DDS, NATS + JetStream, Apache Kafka, ZeroMQ, and WebSockets (RFC 6455)** with explicit non-color **Disqualifier / Caveat** tags (e.g., `"Transport only — no broker/replay"` on raw WebSocket; `"Brokerless — no central durable log"` on ZeroMQ).
  - `Metrics` (4): `Compatibility verdict` (or `Top-ranked protocol`), `Affected direction (v1→v2 / v2→v1)`, `Required mitigation`, `Runner-up / disqualifier count`.
  - `<details>` **Inspect complete compatibility matrix / 7-protocol capability table** (reusing `revealFocusedTable` + `scrollHorizontally`).
- **Assumptions & limits:** Protocol scores reflect standard protocol specifications (MQTT 5.0, AMQP 1.0, DDS 1.4, RFC 6455) and baseline open-source architectures (Kafka, NATS JetStream, ZeroMQ), noting that custom application wrappers can add features at higher operational cost.

---

## 7. Primary Source Verification & Provenance Register

Follows Fieldbook's three-state provenance convention (`Confirmed 2026-12-09`, `Reported 2026-12-09`, `Recalled, not inspected`). Confirmed items were inspected via public online documentation during this design pass; authors must inspect any `Recalled` textbook chapter directly before citing specific section or page numbers in lesson prose.

| Domain | Source / Standard | Inspection status | Verified design-sensitive conventions & authoring note |
| --- | --- | --- | --- |
| **Accessibility** | **W3C WCAG 2.2** / **ISO/IEC 40500:2025** ([w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/)) | **Confirmed 2026-12-09** (carried from Batches 10–14) | Normative AA contrast (`4.5:1` text, `3:1` graphical marks), `320 px` reflow, `200%` text scaling, non-color redundancy, focus not obscured, reduced motion. |
| **LiDAR** | **ASPRS LAS 1.4 Specification** & **USGS Lidar Base Specification (3DEP)** ([usgs.gov](https://www.usgs.gov/ngp-standards-and-specifications/lidar-base-specification-online)) | **Confirmed 2026-12-09** | Confirmed 8-bit LAS 1.4 classification codes for point record formats 6–10 (`0` Created/Never Classified, `1` Unclassified, `2` Ground, `3/4/5` Low/Med/High Veg, `6` Building, `7` Low Noise, `9` Water, `18` High Noise) and USGS 3DEP QL1 (`≥ 8 pulses/m²`) and QL2 (`≥ 2 pulses/m²`) aggregate nominal pulse densities with non-vegetated vertical accuracy `RMSEv ≤ 0.10 m`. [USGS 2025 Rev. A tables](https://www.usgs.gov/ngp-standards-and-specifications/lidar-base-specification-tables) |
| **LiDAR** | Shan & Toth, *Topographic Laser Ranging and Scanning* (2nd ed.); Besl & McKay (1992), *A Method for Registration of 3-D Shapes* (*IEEE TPAMI*) | **Recalled, not inspected** | Canonical references for scanning patterns, footprint elongation, boresight/lever-arm georeferencing, and point-to-point/point-to-plane ICP. Inspect chapters/pages before citing. |
| **Civilian SAR** | **ESA Copernicus Sentinel-1** & **NASA–ISRO NISAR** mission documentation ([sentinel.esa.int](https://sentinel.esa.int/), [nisar.jpl.nasa.gov](https://nisar.jpl.nasa.gov/)) | **Confirmed 2026-12-09** | Confirmed C-band Sentinel-1 (`~5.405 GHz`, $\lambda \approx 5.55\text{ cm}$, one $2\pi$ InSAR fringe $= \lambda/2 \approx 2.8\text{ cm}$ LOS) vs. L-band NISAR ($\lambda \approx 24\text{ cm}$, one fringe $\approx 12\text{ cm}$ LOS, with vegetation response dependent on structure and acquisition); confirmed foreshortening, layover, and radar shadow geometric conventions. |
| **Civilian SAR** | Cumming & Wong, *Digital Processing of Synthetic Aperture Radar Data*; Richards, *Remote Sensing with Imaging Radar*; Moreira et al. (2013), *A Tutorial on Synthetic Aperture Radar* (*IEEE GRSM*) | **Recalled, not inspected** | Canonical formulas for slant/ground range resolution, stripmap $\Delta x = L_a/2$, Gamma multilook speckle variance $1/L$, height of ambiguity $h_a$, and Cramér–Rao phase noise. Inspect sections before citing. |
| **Civilian Sonar** | **ISO 18405:2017** (*Underwater acoustics — Terminology*) ([ISO entry](https://www.iso.org/standard/62406.html), [ANSI preview, Table 3](https://webstore.ansi.org/preview-pages/ISO/preview_ISO%2B18405-2017.pdf#page=7), and NPL/DOSITS guidance) | **Confirmed 2026-12-09** | Confirmed underwater reference pressure $p_0 = 1\,\mu\text{Pa}$ and ISO 18405 source-level notation **`dB re 1 µPa·m`** (clarifying that source level is a far-field point-source factor, not a literal 1 m near-field measurement, superseding legacy `@ 1 m`). |
| **Civilian Sonar** | **IHO S-44 Edition 6.2.0** (*Standards for Hydrographic Surveys*) ([adopted text, Table 1](https://iho.int/uploads/user/pubs/standards/s-44/S-44_Edition_6.2.0_adopted.pdf)) | **Confirmed 2026-12-09** | Confirmed 95% confidence $\text{TVU}_{\max} = \sqrt{a^2 + (b \cdot d)^2}$ with **Special Order** (`THU = 2 m`, `a = 0.25 m`, `b = 0.0075`) and **Order 1a** (`THU = 5 m + 5% depth`, `a = 0.5 m`, `b = 0.013`), plus 100% bathymetric coverage / feature search rules. |
| **Civilian Sonar** | Lurton, *An Introduction to Underwater Acoustics* (2nd ed.); Urick, *Principles of Underwater Sound* (3rd ed.); Mackenzie (1981), *JASA* 70(3); Thorp (1967), *JASA* 42(1) | **Recalled, not inspected** | Canonical empirical sound-speed equation, absorption coefficients, active/passive sonar equations, and fluid-fluid Rayleigh reflection. Verify exact equation clauses before citing. |
| **Graph Theory** | Barabási, *Network Science* ([networksciencebook.com](https://networksciencebook.com/)); Spielman, *Spectral and Algebraic Graph Theory* ([cs.yale.edu/homes/spielman](https://www.cs.yale.edu/homes/spielman/)) | **Confirmed 2026-12-09** | Confirmed freely accessible public references for Laplacian $L = D - A$, quadratic form $x^T L x$, Fiedler value $\lambda_2$ (algebraic connectivity, $\lambda_2 > 0 \iff$ connected), Fiedler vector spectral bisection, modularity $Q \in [-1, 1]$, and ER/WS/BA/resilience network science. |
| **Graph Theory** | Newman, *Networks* (2nd ed., 2018); Diestel, *Graph Theory* (5th ed.) | **Recalled, not inspected** | Canonical definitions for Brandes betweenness, Newman–Girvan modularity, configuration-model percolation, and network SIR thresholds. Inspect sections before citing. |
| **Messaging** | **OASIS MQTT Version 5.0** (Mar 2019, [docs.oasis-open.org/mqtt/mqtt/v5.0](https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html)) | **Confirmed 2026-12-09** | Confirmed hop-by-hop QoS 0/1/2 (including 4-packet QoS 2 handshake `PUBLISH/PUBREC/PUBREL/PUBCOMP`), `Receive Maximum` flow control in `CONNECT/CONNACK`, `+`/`#` wildcards, and `$share/{ShareName}/{TopicFilter}` shared subscriptions. |
| **Messaging** | **OASIS AMQP 1.0** ([docs.oasis-open.org/amqp/core/v1.0](https://docs.oasis-open.org/amqp/core/v1.0/amqp-core-overview-v1.0.html)), **OMG DDS 1.4** ([omg.org/spec/DDS/1.4](https://www.omg.org/spec/DDS/1.4/)), **IETF RFC 6455** (WebSocket, [rfc-editor.org/rfc/rfc6455](https://www.rfc-editor.org/rfc/rfc6455)), **CNCF CloudEvents**, **NATS JetStream**, **ZeroMQ** ([zeromq.org](https://zeromq.org/)) | **Confirmed 2026-12-09** | Confirmed AMQP 1.0 symmetric link-credit `flow` control (contrasted with AMQP 0-9-1 exchanges/queues); DDS 1.4 DCPS QoS policies (`RELIABILITY`, `DURABILITY`, `HISTORY`); RFC 6455 full-duplex TCP WebSocket framing; CloudEvents binary/structured AMQP bindings; NATS JetStream `max-ack-pending` / durable streams; ZeroMQ brokerless High-Water Mark (`HWM`) block-vs-drop behavior. |
| **Messaging** | Kleppmann, *Designing Data-Intensive Applications* (2017); Apache Kafka Documentation ([kafka.apache.org/documentation](https://kafka.apache.org/documentation/)) | **Recalled, not inspected** | Partitioned append-only logs, consumer-group partition assignment/rebalance, offset commit semantics, and Avro/Protobuf schema-evolution compatibility rules. Inspect Kafka docs before citing exact config keys. |

---

## 8. Extracted Technical Witness Examples for Integration & Node Verification

Course owners and the integration lead can lift these independently verified closed-form and boundary witnesses directly into course pure-JS model unit tests (`test/`). Every numeric figure below was verified arithmetically in Node on 9 December 2026.

| Course | Lab / model | Analytical witness inputs | Exact expected outputs | Mandatory boundary / degenerate guard |
| --- | --- | --- | --- | --- |
| **LiDAR** | `LidarScanFootprintLab` | $\Delta t = 4.0\,\mu\text{s}$; $H = 1000\text{ m}$, $\theta_{\text{div}} = 0.5\text{ mrad}$, $\phi = 0^\circ$ vs. $20^\circ$ | $R = 599.585\text{ m}$; nadir footprint $0.500\text{ m}$; at $20^\circ$: $R_s = 1064.18\text{ m}$, footprint $0.532 \times 0.566\text{ m}$ | $\phi = 0^\circ$ yields exact circular footprint (`minor === major`); zero divergence guarded to `min 0.2 mrad`. |
| **LiDAR** | `Lidar3dUncertaintyLab` | $H = 1000\text{ m}$, $\phi = 20^\circ$ ($R_s = 1064.18\text{ m}$), $\sigma_R = 0.02\text{ m}$, $\sigma_\theta = 0.2\text{ mrad}$, $\sigma_{\text{GNSS},z} = 0$ | $\sigma_{xy} = 0.2001\text{ m}$, $\sigma_z = 0.0752\text{ m}$ (with $\sigma_{\text{GNSS},z} = 0.03\text{ m}$: $\sigma_z = 0.0810\text{ m}$) | $\phi = 0^\circ$ reduces $\sigma_z$ strictly to $\sqrt{\sigma_R^2 + \sigma_{\text{GNSS},z}^2}$ with zero pointing contribution. |
| **LiDAR** | `IcpRegistrationLab` | Source points $(0,0),(1,0),(2,0),(0,1),(0,2)$ m. Build corresponding target points by rotating $+15^\circ$ about the origin, then translating $(2,-1)$ m. | Initial paired RMSE $= 2.0405\text{ m}$; an exact-correspondence rigid fit recovers $(+2.00, -1.00, +15.0^\circ)$ with RMSE $< 10^{-4}\text{ m}$. Nearest-neighbor reassignment can converge elsewhere. | Identical clouds (`Δx=0, Δy=0, Δθ=0`) converge at `Iter 0` with `RMSE = 0.000 m` (zero `NaN` in SVD/atan2). |
| **SAR** | `SarGeometryDistortionLab` | $B = 50\text{ MHz}$, $\theta_i = 35^\circ$, $L_a = 12\text{ m}$, facing slope $\alpha = +20^\circ$ | $\Delta r_s = 2.998\text{ m}$, $\Delta r_g = 5.227\text{ m}$, $\Delta x = 6.00\text{ m}$, foreshortening ratio $= \sin(15^\circ)/\sin(35^\circ) = 0.4512$ | $\alpha = \theta_i$ is the zero projected-span boundary; $\alpha > \theta_i$ reverses the local order; $\alpha \le -(90^\circ - \theta_i)$ triggers `"Radar shadow (no return)"`. |
| **SAR** | `SarSpeckleMultilookLab` & `InsarCoherenceFringeLab` | Speckle $L = 4$ & $16$; C-band $5.405\text{ GHz}$ vs. L-band $1.257\text{ GHz}$; $R=800\text{ km}, \theta_i=35^\circ, B_\perp=150\text{ m}$; $\gamma=0.80, L=16$ | Speckle CV $= 0.500$ ($L=4$), $0.250$ ($L=16$); fringe $\lambda/2 = 2.773\text{ cm}$ (C) vs. $11.92\text{ cm}$ (L); C-band $h_a = 84.84\text{ m}$; Cramér–Rao $\sigma_\phi = 0.1326\text{ rad}$ ($7.60^\circ$) | $\gamma$ bounded $\ge 0.15$ (never $\sigma_\phi = \infty$); $\Delta d = 0$ yields `0.00 fringes`; zero intensity floored at `−30 dB`. |
| **Sonar** | `SoundSpeedRayTraceLab` & `SonarAttenuationReflectionLab` | Mackenzie: $(15^\circ\text{C}, 35\text{ PSU}, 0\text{ m})$ & $(4^\circ\text{C}, 35\text{ PSU}, 1000\text{ m})$; Snell $c_1=1500 \to c_2=1530, \theta_1=30^\circ$ (from vertical); $R=1\text{ km}$, Thorp $f=1, 10, 50\text{ kHz}$; Sand $Z_2=3.0$ vs. water $1.5\text{ MRayl}$ | $c_0 = 1506.69\text{ m/s}$, $c_{1000} = 1482.96\text{ m/s}$; $\theta_2 = 30.664^\circ$; spherical TL $= 60.0\text{ dB}$, cylindrical ($H=100\text{ m}$) $= 50.0\text{ dB}$; Thorp $\alpha = 0.0690, 1.187, 17.47\text{ dB/km}$; $|R_{\text{sand}}| = 0.3333$, $\text{BL} = 9.542\text{ dB}$; air–water $R = -0.99945$ | $\sin\theta_2 \ge 1$ triggers `"Total internal reflection (turning ray)"` instead of `Math.asin` → `NaN`. |
| **Sonar** | `ActiveEchoBathymetryLab` & `SonarSpectrogramDopplerLab` | IHO S-44 Ed. 6.2.0 at $d = 20\text{ m}$; Active budget ($SL=210, TL=65, TS=-10, NL=60, DI=15, DT=10$); Active Doppler ($f_0=100\text{ kHz}, v=+3\text{ m/s}, c=1500\text{ m/s}$) | $\text{TVU}_{\max} = 0.2915\text{ m}$ (Special Order), $0.5636\text{ m}$ (Order 1a); $RL = 70\text{ dB}$, $SE = +15.0\text{ dB}$; two-way $\Delta f = +400.0\text{ Hz}$ | $\Delta c = 0$ yields exact `0.000 m` depth bias (`PASS`); $v = 0$ yields `0.0 Hz ("Stationary")`. |
| **Graph** | `SpectralCommunityLab` & `RandomNetworkModelsLab` | Path $P_4$; Barbell ($2\times K_4 + 1\text{ bridge}$, 8 nodes, 13 edges); ER $n=20$ mean-degree crossover | $P_4$ $\lambda_2 = 2 - \sqrt{2} = 0.5858$; Barbell 2-clique modularity $Q = 11/26 = 0.4231$; ER crossover $p = 1/(n-1) = 0.0526$ ($\langle k \rangle = 1$), used as a reference for finite simulations | `bridges = 0` yields $\lambda_2 = 0.000$ and `2 components`; `p = 0` reports `"N/A (no edges)"` for path length $L$ and `C = 0.000`. |
| **Messaging** | `BackpressureReplayDisconnectLab` & `MessagingRoutingGroupsLab` | $r_p = 120\text{ msg/s}, r_c = 80\text{ msg/s}, B = 200\text{ msgs}$; Credit/window $W=4, \text{RTT}=50\text{ ms}$; Kafka $P=6$ partitions, $C=4$ vs. $C=8$ consumers | Saturation time $= 200 / (120 - 80) = 5.0\text{ s}$; window-limited max throughput $= 4 / 0.05 = 80.0\text{ msg/s}$; $C=4 \to [2,2,1,1]$ active, $C=8 \to 6$ active & `2 idle` | $r_p \le r_c$ reports `"Never (stable)"` for saturation time and `0` dropped messages; `disconnect = 0 s` reports `0 s` catch-up. |

---

## 9. Author Pre-Implementation Visual Checklist (Anti-Regression Gate)

Before requesting independent review or integration handoff, every Batch 15 owner verifies these eight invariants:

1. **Plotted contrast matches prose:** Every control named in `labPrompt` visibly updates the rendered SVG/Canvas geometry and `Metrics` in the direction explained by the lesson.
2. **Observation & frame honesty:** LiDAR, SAR, and Sonar figures explicitly display their coordinate frame, reference surface/datum, propagation speed ($c$ vs. $c(z)$), and primary uncertainty source; Sonar uses ISO 18405 `dB re 1 µPa·m` and depth-downward axes; Messaging separates application routes/contracts from transport links.
3. **Node witness verification:** Pure-JS model tests assert at least one exact closed-form witness and one boundary/degenerate guard from Section 8 per lab, with zero React/DOM imports in model modules.
4. **Zero light-theme text contrast defects:** No SVG `<text>` uses `--chart-primary` (`color.lime`) or `--chart-warning` (`color.amber`); labels use `var(--text)` or `var(--muted)` with `var(--chart-halo)` stroke halos over curves/grids.
5. **Non-color redundancy & CVD-safe rasters:** Every state/class/series pairs color with shape, dash, hatch, or text tags; InSAR wrapped phase uses the symmetric cyclic palette + fringe contours + 1D transect (never rainbow/jet).
6. **Bounded geometry & zero external engines:** 3D LiDAR exploration uses deterministic orthographic SVG/2D-Canvas projection with native azimuth/elevation/slice sliders (no WebGL/Three.js); aspect-true plots use `.square-plot` / `<Axes square>`.
7. **320 px + 200% zoom + sticky-header focus:** `documentElement.scrollWidth === 320` in both themes, `Home`/`End` on every slider emits zero `NaN`/`Infinity`/`undefined`, interactive controls set `scroll-margin-block`, and wide tables reuse `revealFocusedTable` + `scrollHorizontally`.
8. **Reduced motion, keyboard parity & civilian scope:** Zero required `requestAnimationFrame`/`setInterval` loops; every visual has native keyboard controls and a `<details>` tabular equivalent; SAR and Sonar stay strictly civilian/scientific with original deterministic synthetic fixtures.
