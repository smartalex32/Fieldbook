# Fieldbook Batch 11 Visual & Lab Design Specification

Design baseline: 8 December 2026 · Branch `t3/batch-11-visual-design` · Scope: primary visual, figure, and interactive lab specification for the five Batch 11 courses only.

This specification gives active Batch 11 authors technically verified, immediately implementable visual and lab designs built exclusively on existing Fieldbook primitives — [`StaticFigure.jsx`](../../src/components/StaticFigure.jsx), [`LabCard.jsx`](../../src/app/LabCard.jsx), [`PlotKit.jsx`](../../src/components/lab/PlotKit.jsx), [`plot-kit.css`](../../src/components/lab/plot-kit.css), [`labs.css`](../../src/styles/labs.css), [`controls.css`](../../src/styles/controls.css), and [`theme.css`](../../src/styles/theme.css) — with **zero shared-component edits and zero new dependencies**.

| # | Batch 11 course | Visual core | Key neighboring Fieldbook handoffs |
| --- | --- | --- | --- |
| 1 | **Computer Architecture** | RV32I-style datapath, 5-stage pipeline & hazards, cache & TLB hierarchy, branch prediction, DRAM/Roofline | `os`, `emb`, `hpc`, `concurrency-parallel-programming` |
| 2 | **Programming Languages & Compiler Engineering** | Single progressive language (**`Calx`**) traced from tokens → parse/AST → types → SSA IR/CFG → optimizations → stack VM | `algorithms-data-structures`, `software-design-patterns`, `software-testing-quality-engineering` |
| 3 | **Antenna & Microwave Engineering** *(civilian scientific & comms only)* | Polar/Cartesian radiation patterns, polarization ellipse, impedance/admittance matching Smith chart, waveguide modes, 2-port S-parameters | `rf-electromagnetic-engineering`, `communications-engineering`, `radar` |
| 4 | **Mechanical Engineering & Materials Science** | Stress–strain curves, beam shear/moment/deflection & section stress, Mohr's circle, S–N fatigue/LEFM, Ashby selection charts | `physics-for-engineers`, `numerical-methods`, `modeling-simulation` |
| 5 | **Digital Image & Signal Compression** | 8×8 DCT vs. DWT subbands, artifact inspection rasters, operational rate–distortion & SSIM/PSNR, scientific radiometric accuracy | `digital-signal-processing`, `computer-vision-image-processing`, `communications-engineering` |

---

## 1. Shared visual, token, and accessibility contract (all 5 courses)

Every Batch 11 figure and lab must satisfy [`browser/fixtures/course-experience.js`](../../browser/fixtures/course-experience.js) across **320 px and 1280 px**, **Field Paper (light) and Blueprint Dark (dark)**, **`fontSize: 200%`**, **`reducedMotion: 'reduce'`**, and **WCAG 2.2 AA** (ISO/IEC 40500:2025).

### 1.1 Verified theme token & contrast roles (`src/styles/theme.css`)

Direct WCAG 2.2 relative-luminance audit against `--plot` (`#f7f5ef` light / `#0c1628` dark) and `--surface` (`#ffffff` / `#111b2e`):

| Token (`PlotKit` alias) | Light vs. `--plot` | Dark vs. `--plot` | Permitted visual role |
| --- | ---: | ---: | --- |
| `--text` | 16.00 : 1 | 15.51 : 1 | All SVG text labels, axis titles, schematic callouts, table cells (SC 1.4.3) |
| `--muted` (`color.muted`) | 6.79 : 1 | 7.05 : 1 | Tick labels, captions, secondary metadata, inactive pipeline/AST nodes |
| `--accent` | 6.15 : 1 | 9.77 : 1 | Focus rings, active tab/step state, slider fill, primary action emphasis |
| `--chart-secondary` (`color.teal`) | 4.97 : 1 | 9.83 : 1 | Secondary/reference series, matched/hit/valid/pass state, return/output path |
| `--chart-blue` (`color.blue`) | 6.66 : 1 | 7.58 : 1 | Third series, forwarding/control paths, admittance arcs, reference models |
| `--chart-rose` (`--chart-rose`) | 5.52 : 1 | 7.35 : 1 | Fourth series, hazards/misses/stalls/errors, fracture/yield boundary |
| `--chart-cyan` (`--chart-cyan`) | 4.97 : 1 | 10.43 : 1 | Fifth series, phase/wavelet detail subbands, secondary data flow |
| `--chart-violet` (`--chart-violet`) | 6.50 : 1 | 8.04 : 1 | Sixth series, optimization diffs, higher-order waveguide/array modes |
| `--danger` | 6.03 : 1 | 8.18 : 1 | Violation markers, overflow/error badges, failure threshold callout text |
| `--chart-primary` (`color.lime`) | **3.90 : 1** | 9.77 : 1 | **Graphical curves, bars, and strokes ONLY** (passes SC 1.4.11 ≥ 3:1; **do not use for small SVG text** in light mode) |
| `--chart-warning` (`color.amber`) | **4.00 : 1** | 10.57 : 1 | **Threshold lines, highlights, and strokes ONLY** (passes SC 1.4.11 ≥ 3:1; **do not use for small SVG text** in light mode) |
| `--chart-axis` / `--chart-grid` | 3.08 : 1 | 3.88 : 1 | Axis spines, gridlines, structural box borders only |

**Mandatory color rules:**
1. **No hardcoded theme hex colors in SVG.** Always reference CSS custom properties (`var(--text)`, `var(--surface)`, `var(--plot)`, `var(--line)`, `var(--chart-*)`).
2. **SVG `<text>` contrast & halo.** Fill small SVG text with `var(--text)` or `var(--muted)` and apply `paintOrder="stroke" stroke="var(--chart-halo)" strokeWidth="3" strokeLinejoin="round"` wherever text crosses gridlines or curves.
3. **Non-color redundancy (SC 1.4.1).** Pair every series or state color with a distinct stroke dash (`solid`, `6 4`, `2 3`, `8 3 2 3`), marker shape (`circle`, `square`, `diamond`, `triangle`, `×`), or explicit text tag (`HIT`/`MISS`, `FWD`, `STALL`, `LHCP`/`RHCP`).
4. **Canvas `Raster` palettes.** `PlotKit` `Raster` frames raw RGB pixels inside dark `--raster-bg` (`#0e1719` / `#0c1416`) in both themes. Use perceptually monotonic, CVD-safe ramps via `interpolatePalette` (never rainbow/jet):
   - *Sequential (field magnitude, DCT/DWT energy, error magnitude):* Cividis-like `[[12,24,48], [32,76,112], [96,132,126], [186,178,108], [248,231,116]]`.
   - *Diverging (signed field $E_y$, signed DCT basis/error, residual):* Blue–neutral–warm `[[37,92,188], [134,174,218], [238,236,230], [232,158,92], [198,64,40]]`.
   - *Grayscale luminance (image compression reconstructions):* Linear/sRGB gray `[v, v, v]` paired with a sequential error-heatmap view and `Colorbar`.

### 1.2 Primitives, layout, mobile 320 px, and 200% text scaling

| Surface | Primitive & container | Mobile 320 px & 200% zoom rules |
| --- | --- | --- |
| **Static figures** | `<StaticFigure title caption viewBox="0 0 560 190">` (or `0 0 560 220`–`260` for tall schematics) | Keep SVG font sizes `>= 13`–`16` in `560`-wide viewBoxes so labels remain legible before expanding; avoid dense multi-column prose inside SVG—place detail in `caption`. `Expand diagram` + `ZoomIn` modal works automatically. |
| **1D functional charts** | `PlotKit` `<Axes responsive xTicks compactXTicks ...>` | Always pass `compactXTicks` (≤ 5 short ticks) whenever `xTicks` has > 5 items, decimals, or log/negative labels. Use `vectorEffect="non-scaling-stroke"` on `<path>`. |
| **Aspect-true 2D plots** | `PlotKit` `<Axes square ...>` or `<figure className="lab-figure extra-plot square-plot"><svg viewBox="0 0 300 300">` | Required for **polar radiation patterns, polarization ellipses, Smith charts, Mohr's circle, and 2D spatial/basis grids** so circles stay circular and angles remain truthful. |
| **Pixel/field grids** | `PlotKit` `<Raster width height label draw>` + `<Colorbar palette labels>` | Bound canvas logical resolution (e.g., `64×64` to `128×128`) for fast synchronous redraw (`< 16 ms` under 4× CPU throttle). Overlay SVG guides use `#edf4f2` with `#0b1416` stroke halo per `plot-kit.css`. |
| **Schematics, pipelines, trees, tables** | Custom `<svg>` inside `<figure className="lab-figure extra-plot">` + native HTML `<table>` inside `<div className="...scroll">` | Root wrapper uses `.extra-lab` (`display: grid; gap: 14px; min-width: 0`). Every grid/flex child gets `min-width: 0`. Page `document.documentElement.scrollWidth` must equal `320` at 320 px and 200% root font size; any wide trace/register/matrix table scrolls **only** inside its own `overflow-x: auto; max-width: 100%` container with `tabIndex={0}` and `role="region"` + `aria-label`. |
| **Controls & readouts** | `PlotKit` `Slider`, `Metrics`, `Legend`, plus local `<select>`, `<input type="checkbox">`, `.button` | Control grids use `grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr))`. Give `<select>`, `<input>`, and custom buttons `min-height: 2.75rem` (`44px`), `font-size: max(1rem, 16px)` on mobile (prevents iOS focus zoom), `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`, and `scroll-margin-block: calc(var(--workspace-bar-height, 0px) + var(--lesson-tabs-height, 44px) + 12px) 12px;` (prevents sticky `.lesson-tabs` focus occlusion at 320 px). |

### 1.3 Keyboard, reset, reduced motion, and accessible equivalent data

- **Keyboard parity (SC 2.1.1):** Never rely on pointer-only SVG clicks or drags. Every interactive state (cycle number, instruction step, angle, frequency, load position, cache set, quantization step) is controllable via native `Slider`, `<select>`, `<input type="checkbox">`, or `<button type="button">` (`Previous step` / `Next step`). If pointer scrubbing is added on desktop, mirror the exact state in a keyboard control and set `touch-action: pan-y` on horizontal drag zones.
- **Deterministic reset contract:** `LabCard` resets a lab by incrementing `key={revision}`. Keep all lab state in component-local `useState` initialized from `labOptions` props. Never store mutable state in module scope or leave active timers.
- **Boundary-safe readouts (`Home` / `End`):** Automated checks press `Home` and `End` on every slider and fail if any `.lab-metrics` cell matches `/\b(?:NaN|Infinity|undefined)\b/`. Guard every zero denominator, cutoff singularity ($f \le f_c$), log-zero ($|S_{11}| = 0$, $\text{MSE} = 0$), or open-circuit ($\text{VSWR} \to \infty$) with explicit formatted strings (e.g., `"Evanescent (f ≤ fc)"`, `"∞ (exact lossless)"`, `"< −60 dB"`).
- **Reduced motion (`prefers-reduced-motion: reduce`, SC 2.2.2 / 2.3.3):** **No required `requestAnimationFrame` or `setInterval` loops.** Model clock cycles, VM steps, wave phase $\omega t$, and cyclic fatigue damage via explicit deterministic `Slider` or `Step` buttons. Any optional `Play` control must default to **paused**, check `window.matchMedia('(prefers-reduced-motion: reduce)').matches`, advance in discrete non-interpolated jumps when reduced motion is active, and wrap decorative CSS transitions in `@media (prefers-reduced-motion: no-preference)`.
- **Accessible equivalent data (SC 1.1.1 / 4.1.2):**
  - Every `Axes`, `Raster`, and custom `<svg role="img">` carries a descriptive sentence `aria-label` naming axes, units, series encodings, and the active state headline.
  - Every `Slider` passes a unit-bearing `format` callback so visible `<output>` and `aria-valuetext` carry explicit units (e.g., `v => fixed(v, 1) + ' GHz'`).
  - Keep `Metrics` to 3–5 scannable quantities with symbols and SI/engineering units. Wrap `Metrics` in `aria-live="polite"` only for discrete button/select steppers (not continuous slider drags).
  - Every dense visual (pipeline diagram, cache tag array, AST/IR/VM state, S-parameter sweep, beam diagram values, DCT/wavelet table) includes a sibling `<details className="lab-data-disclosure"><summary>Inspect tabular data</summary>...</details>` providing an exact HTML `<table>` (with `<thead>`, `<th scope="col">`) or ordered trace equivalent.

---

## 2. Course 1 — Computer Architecture

**Pedagogical anchor:** Clean RV32I-style 32-bit load/store architecture (`add`, `sub`, `lw`, `sw`, `beq`, `jal`) so learners see hardware mechanisms without legacy ISA encoding noise; hand off OS traps/virtual memory policy to `os`, MCU peripherals/interrupts to `emb`, and vector/cluster scaling to `hpc`.

### 2.1 Static figures (`StaticFigure`)

| Figure ID / concept | Layout & visual encoding (`viewBox`) | Accessible caption & equivalent cue |
| --- | --- | --- |
| `arch-single-cycle-datapath` | `0 0 560 220`. Left-to-right blocks (`PC` → `IMEM` → `RegFile` → `ALU` → `DMEM` → `WB Mux`) with solid `--chart-primary` data bus, dashed `--chart-blue` control signals, and `--chart-warning` critical-path highlight (`lw` path). | Names every stage in execution order and states why `lw` sets the single-cycle clock period. |
| `arch-pipeline-register-cuts` | `0 0 560 200`. Same datapath sliced by four vertical tall bars (`IF/ID`, `ID/EX`, `EX/MEM`, `MEM/WB`) filled in `--surface-muted` with `--accent` borders showing stored payload width (PC, rs1/rs2, imm, rd, ctrl). | Explains what state crosses each clock boundary. |
| `arch-cache-address-split` | `0 0 560 180`. 32-bit address bar segmented into `Tag` (`--chart-blue`), `Set Index` (`--chart-secondary`), and `Block Offset` (`--chart-primary`) with bit-range brackets (`[31:12]`, `[11:6]`, `[5:0]`) and arrows into a 2-way tag/valid/dirty array. | States exact bit-width formulas $\log_2(\text{block bytes})$ and $\log_2(\text{sets})$. |
| `arch-memory-hierarchy-pyramid` | `0 0 560 200`. 4-tier stepped bar chart (L1 → L2 → L3 → DRAM → SSD) pairing capacity (left) and typical latency cycles/ns (right) with log-scale numeric labels (`1 ns` to `100 µs`). | Gives concrete latency orders of magnitude without relying on triangle area. |
| `arch-virtual-to-physical-walk` | `0 0 560 210`. VPN/Page Offset split feeding parallel TLB lookup (fast hit path in `--chart-secondary`) and 2-level page table walk (slow miss path dashed `--chart-rose`) converging on `PPN || Offset`. | Distinguishes TLB hit latency from full page-table walk + page fault trap to OS. |

### 2.2 Interactive labs (pure JS models + `PlotKit`)

#### Lab 1A: `PipelineHazardLab` — 5-Stage Pipeline & Forwarding Explorer
- **Relationship:** Shows how RAW data hazards (ALU–ALU, load-use) and control hazards (`beq` taken/not-taken) create bubbles or flushes, and how EX/MEM and MEM/WB forwarding recover IPC.
- **Controls:**
  - `<select>` **Program workload**: *ALU Chain (RAW)*, *Load-Use Dependency*, *Loop Branch (Taken)*, *Independent Stream (Ideal)*.
  - `<input type="checkbox">` **Enable EX/MEM & MEM/WB forwarding** (default `true`).
  - `<select>` **Branch resolution**: *MEM stage (3-cycle flush)*, *ID stage (1-cycle flush)*, *Predict-Taken BTB*.
  - `Slider` **Inspect cycle $t$** (`1` to `maxCycles`, step `1`, format `v => 'Cycle ' + v`) + `Prev cycle` / `Next cycle` buttons.
- **Visuals:**
  - Custom `<svg>` cycle-by-instruction space–time grid inside `.lab-figure.extra-plot` (`viewBox="0 0 600 220"`): rows = 5–6 instructions, columns = clock cycles `1..14`. Each cell displays stage text (`IF`, `ID`, `EX`, `MEM`, `WB`, `STALL`, `FLUSH`) inside a rounded box: normal stages use `--surface-raised` + `--chart-secondary` border; `STALL` uses dashed `--chart-warning` border + diagonal hatch; `FLUSH` uses dotted `--chart-rose` border + `×` mark; active cycle column gets a subtle `--accent-soft` highlight; forwarding arrows draw curved `--chart-blue` arcs from producer `EX`/`MEM` to consumer `EX`.
  - `Metrics` (4 items): `Completed cycles`, `Stall + flush bubbles`, `Effective CPI`, `Speedup vs. non-pipelined`.
  - `Legend` with shape/dash/text tags.
  - `<details>` **Inspect cycle-by-cycle stage table** (accessible HTML matrix of Instruction × Cycle + active hazard explanation).
- **Mobile & reduced motion:** SVG scales cleanly; instruction mnemonics stay short (`lw x2, 0(x1)`). Cycle scrubber is 100% deterministic with zero timer loops.
- **Model witness:** 5-instruction ideal stream finishes in $5 + (5-1) = 9$ cycles; load-use (`lw x2, 0(x1)` followed immediately by `add x3, x2, x4`) still requires **1 stall bubble even with forwarding** (data not ready until end of `MEM`).

#### Lab 1B: `CacheHierarchyLab` — Cache Geometry, 3C Misses & AMAT
- **Relationship:** Connects cache capacity, block size, associativity, and replacement policy (LRU vs. FIFO) to Compulsory/Capacity/Conflict misses and multi-level AMAT.
- **Controls:**
  - `<select>` **Access trace**: *Sequential Array (Spatial)*, *Power-of-2 Stride (Conflict Thrash)*, *Working-Set Exceed (Capacity)*, *2D Matrix Row vs. Column*.
  - `<select>` **Associativity**: `Direct-mapped (1-way)`, `2-way set-associative`, `4-way`, `Fully associative`.
  - `Slider` **Block size** (`16` to `128` B in powers of 2 via exponent slider `4..7`, format `v => (1 << v) + ' B'`).
  - `Slider` **L1 miss penalty (L2/DRAM)** (`10` to `200` cycles, step `5`, format `v => v + ' cycles'`).
  - `Slider` **Trace step** (`1` to `N`, step `1`, format `v => 'Access #' + v`).
- **Visuals:**
  - Compact `<svg>` address-decoder bar (`Tag | Index | Offset` bits dynamically sized) + set-way slot grid highlighting the accessed set (`--accent` border), `HIT` (`--chart-secondary` + check icon) vs. `MISS` (`--chart-rose` + miss type badge `Comp` / `Cap` / `Conf`).
  - `PlotKit` `<Axes responsive>` comparing stacked/grouped miss breakdown or AMAT curve vs. block size (`compactXTicks` explicit).
  - `Metrics`: `Hit rate (%)`, `Miss breakdown (Comp / Cap / Conf)`, `AMAT (cycles)` (witness: $1 + 0.05(12 + 0.20 \times 150) = 3.10\text{ cycles}$), `Tag overhead (%)`.
  - `<details>` **Inspect access trace & cache directory** (HTML table of address hex, tag/index/offset, hit/miss, evicted tag).
- **Edge guards:** Keep total cache lines bounded (e.g., 8–32 lines in the interactive visual trace) so every set fits legibly at 320 px and zero sets overflow.

#### Lab 1C: `BranchPredictorLab` — 1-Bit, 2-Bit Saturating & Gshare Accuracy
- **Relationship:** Shows why a 2-bit saturating counter tolerates a single loop-exit anomaly where a 1-bit predictor suffers two consecutive mispredictions per inner loop iteration, and quantifies misprediction CPI penalty.
- **Controls:**
  - `<select>` **Branch pattern**: *Nested Loop (4×T, 1×N)*, *Alternating (T,N,T,N)*, *Correlated Guard*, *Long Warmup Loop (9×T, 1×N)*.
  - `<select>` **Predictor**: *Always Taken*, *1-Bit Bimodal*, *2-Bit Saturating (SN/WN/WT/ST)*, *2-Bit Global History (Gshare)*.
  - `Slider` **Mispredict flush penalty** (`1` to `18` cycles, step `1`, format `v => v + ' cycles'`).
  - `Slider` **Branch event step** (`1` to `24`, step `1`, format `v => 'Event ' + v`).
- **Visuals:**
  - Top: 4-state FSM strip (`SN` ↔ `WN` ↔ `WT` ↔ `ST`) highlighting the active state and last transition arrow.
  - Bottom: `PlotKit` `<Axes responsive>` plotting cumulative prediction accuracy (%) over events `1..24` for the selected predictor (solid `--chart-primary`) alongside static always-taken baseline (dashed `--chart-secondary`).
  - `Metrics`: `Correct / Total`, `Accuracy (%)`, `Added branch CPI` (at 20% branch frequency), `Current FSM state`.
  - `<details>` **Inspect branch event log** (Event, Outcome, Predicted, State before → after, Result).

#### Lab 1D: `MemoryRooflineLab` — Virtual Memory TLB + DRAM/Roofline Bound
- **Relationship:** Connects arithmetic intensity $I$ ($\text{FLOP/byte}$) to attainable performance $\min(P_{\text{peak}}, I \cdot \beta_{\text{mem}})$ on a log–log Roofline chart, plus TLB reach and DRAM row-buffer hit penalty.
- **Controls:**
  - `Slider` **Kernel arithmetic intensity $I$** (log-spaced `0.125` to `64` FLOP/B via index `0..18`, format `v => fixed(v, 2) + ' FLOP/B'`).
  - `Slider` **Peak compute $P_{\text{peak}}$** (`16` to `256` GFLOP/s, step `16`, format `v => v + ' GFLOP/s'`).
  - `Slider` **Memory bandwidth $\beta$** (`10` to `120` GB/s, step `5`, format `v => v + ' GB/s'`).
  - `<select>` **Page & access preset**: *4 KiB Streaming (High TLB Hit)*, *4 KiB Random (TLB Miss)*, *2 MiB Hugepage*.
- **Visuals:**
  - `PlotKit` `<Axes responsive>` log2–log2 Roofline plot (`xTicks` powers of 2, explicit `compactXTicks={[0.25, 1, 4, 16, 64]}`) showing the slanted memory roof (`--chart-primary`), horizontal compute roof (`--chart-secondary`), vertical ridge-point marker $I^* = P_{\text{peak}}/\beta$ (dashed `--chart-warning`), and kernel operating marker (diamond in `--chart-blue`).
  - `Metrics`: `Attainable performance (GFLOP/s)`, `Ridge point I* (FLOP/B)`, `Regime (Memory-bound / Compute-bound)`, `TLB reach (MiB)`.
  - `<details>` **Inspect Roofline & TLB parameters** (table of ceiling values at octave points).

---

## 3. Course 2 — Programming Languages & Compiler Engineering

### 3.1 The single progressive educational language: **`Calx`**

All figures and interactive labs across the course trace **one small, original, statically typed language (`Calx`)** through every compiler phase so learners see exact correspondence between characters, tokens, AST nodes, types, SSA IR, optimized CFG blocks, and bytecode VM frames.

**Minimal `Calx` grammar (LL(1)-friendly, Pratt expressions, deterministic pure-JS frontend/backend):**
```ebnf
program   := (fn_decl | stmt)* EOF
fn_decl   := "fn" IDENT "(" param_list? ")" ":" type block
stmt      := "let" IDENT ":" type "=" expr ";"
           | IDENT "=" expr ";"
           | "if" "(" expr ")" block ("else" block)?
           | "while" "(" expr ")" block
           | "return" expr ";"
type      := "int" | "bool"
expr      := equality / comparison / additive / multiplicative / unary / call / primary
```

**Canonical shared program presets** (used across all 4 labs so a learner can follow the exact same program across units):
1. `const-fold`: `let a: int = 2 + 3 * 4; let dead: int = a + 1; return a * 2;` (shows precedence, constant folding, and dead-code elimination).
2. `abs-branch`: `if (x < 0) { r = 0 - x; } else { r = x; } return r;` (shows CFG diamond, SSA $\phi$-node, and conditional jumps).
3. `sum-loop`: `let s: int = 0; let i: int = 1; while (i <= n) { s = s + i; i = i + 1; } return s;` (shows loop back-edge, $\phi$-merging at header, LICM opportunity if invariant added, and VM stack/local trace).
4. `type-err` (for lexer/parser/typechecker): `let ok: bool = true; return ok + 1;` (shows exact span-anchored diagnostic without crashing the lab).

### 3.2 Static figures (`StaticFigure`)

| Figure ID / concept | Layout & visual encoding (`viewBox`) | Accessible caption & equivalent cue |
| --- | --- | --- |
| `pl-compiler-pipeline` | `0 0 560 190`. Six horizontal stages (`Source` → `Lexer` → `Parser/AST` → `Typecheck` → `SSA IR + Opt` → `Bytecode VM`), grouped under Frontend (`--chart-blue`), Middle-end (`--chart-secondary`), and Backend (`--chart-primary`) brackets with artifact labels underneath each arrow. | Lists every intermediate artifact in order and marks where errors halt compilation. |
| `pl-parse-tree-vs-ast` | `0 0 560 220`. Side-by-side comparison of `2 + 3 * 4`: left shows concrete grammar non-terminals (`Expr`, `Term`, `Factor`, parens/punctuation in `--muted`); right shows pruned 5-node AST (`+` root, `2`, `*`, `3`, `4` in `--chart-secondary` / `--chart-primary`). | Explains why AST drops syntactic noise while preserving precedence. |
| `pl-ssa-phi-diamond` | `0 0 560 220`. 4-block CFG (`entry` → `then` / `else` → `merge`) for `abs-branch`, with `r1` and `r2` definitions in branches and `r3 = phi(r1: then, r2: else)` highlighted in `--chart-warning` in `merge`. | Explains single-assignment invariant and predecessor-keyed $\phi$ selection. |
| `pl-stack-frame-layout` | `0 0 560 200`. Vertical call-stack schematic showing Caller Frame (`locals`, `saved IP`, `base pointer FP`) stacked beneath Callee Frame (`args`, `locals`, `operand stack` growing up with `SP` arrow). | Explains lexical slots, return address restoration, and recursion depth. |

### 3.3 Interactive labs (pure JS `Calx` compiler + `PlotKit`)

#### Lab 2A: `LexerParserLab` — `Calx` Tokenizer, Precedence & AST Inspector
- **Relationship:** Links raw character spans (`line:col`) to DFA token classes and step-by-step Pratt/recursive-descent AST construction.
- **Controls:**
  - `<select>` **Program preset**: *Precedence (`2 + 3 * 4`)*, *Parenthesized (`(2 + 3) * 4`)*, *Branch (`abs-branch`)*, *Type Error (`ok + 1`)*.
  - `<select>` **View mode**: *Token stream + spans*, *Concrete Parse Trace*, *Abstract Syntax Tree (AST)*.
  - `Slider` **Inspect step** (`1` to `steps.length`, step `1`, format `v => 'Step ' + v + ' / ' + steps.length`) + `Prev` / `Next` step buttons.
- **Visuals:**
  - Source strip with the active token/expression character range underlined (`border-bottom: 2px solid var(--accent)`, `--accent-soft` highlight) and monospace token chips (`KW`, `IDENT`, `INT`, `OP`) carrying explicit type badges (never color-only).
  - Clean layered SVG tree (`viewBox="0 0 560 230"`) rendering active AST/parse nodes with crisp orthogonal/straight edges (`--chart-axis`), active node halo (`--accent`), and inferred type pills (`: int` / `: bool` / `: error` in `--danger`).
  - `Metrics`: `Tokens scanned`, `AST nodes`, `Max tree depth`, `Diagnostic status`.
  - `<details>` **Inspect token table & indented S-expression AST** (full accessible text tree and token span table).

#### Lab 2B: `TypeScopeLab` — Static Type Checking & Lexical Environments
- **Relationship:** Shows bidirectional/bottom-up type checking, lexical scope shadowing, and why static checking catches errors before execution while showing the exact failing sub-expression.
- **Controls:**
  - `<select>` **Program preset**: *Valid arithmetic*, *Nested block shadowing*, *Bool + Int mismatch*, *Unbound identifier*, *Missing return branch*.
  - `Slider` **Walk node index** (`1` to `nodeCount`, step `1`, format `v => 'Node #' + v`).
- **Visuals:**
  - Split SVG/HTML card: annotated AST on top/left with inferred type tag on every visited node (`int` solid `--chart-secondary`, `bool` dashed `--chart-blue`, `ERR` dotted `--danger` + `!` badge); active lexical environment chain (`Global` → `fn` → `block`) displayed as a compact stacked table below/beside.
  - `Metrics`: `Nodes checked`, `Active scopes`, `Type errors`, `Result type`.
  - `<details>` **Inspect symbol table & type rules applied** (HTML table of Identifier, Scope depth, Type, Line).

#### Lab 2C: `IrOptimizationLab` — SSA Three-Address IR, CFG & Pass Diff
- **Relationship:** Demonstrates how lowering AST to SSA CFG enables sound local/global optimizations (Constant Folding, Copy/Constant Propagation, Dead-Code Elimination, Loop-Invariant Code Motion) and measures instruction reduction.
- **Controls:**
  - `<select>` **Program preset**: `const-fold`, `abs-branch`, `sum-loop`, `licm-loop` (loop with invariant `k = a * 4`).
  - Independent `<input type="checkbox">` pass toggles: **Constant Folding**, **Constant Propagation**, **Dead-Code Elimination (DCE)**, **Loop-Invariant Code Motion (LICM)**.
- **Visuals:**
  - Interactive SVG CFG (`viewBox="0 0 560 250"`): basic blocks (`B0: entry`, `B1: cond`, `B2: body`, `B3: exit`) with crisp directed edges (`True` solid `--chart-secondary`, `False` dashed `--chart-rose`, back-edge curved `--chart-violet`). Removed instructions stay visible as struck-through `--muted` lines with `[DCE]` tag (optional toggle) so the learner sees *what* each pass eliminated.
  - `PlotKit` `<Axes responsive>` horizontal/vertical comparison bar chart: **Unoptimized vs. Optimized** static IR instructions and estimated dynamic instructions for $n = 10$.
  - `Metrics`: `Static IR ops (before → after)`, `Eliminated ops`, `Dynamic ops (n = 10)`, `SSA φ-nodes`.
  - `<details>` **Inspect before/after SSA IR listing** (side-by-side/stacked accessible `<pre>` + pass log table).

#### Lab 2D: `BytecodeVmLab` — Stack-Based Bytecode VM Stepper
- **Relationship:** Connects compiled `Calx` bytecode (`PUSH_CONST`, `LOAD_LOCAL`, `STORE_LOCAL`, `ADD`, `LT`, `JZ`, `JMP`, `RET`) to instruction pointer (`IP`), operand stack height, and local variable slots.
- **Controls:**
  - `<select>` **Program preset**: `const-fold`, `abs-branch`, `sum-loop`.
  - `Slider` **Input argument `n` or `x`** (`-5` to `8`, step `1`, format `v => 'arg = ' + v`).
  - `<input type="checkbox">` **Run optimized bytecode** (default `false`, toggling visibly shrinks executed step count!).
  - `Slider` **VM execution step** (`0` to `trace.length - 1`, step `1`, format `v => 'Step ' + v + ' / ' + (trace.length - 1)`) + `Step back` / `Step forward` buttons.
- **Visuals:**
  - Three responsive panels (`.extra-lab` grid, stacks vertically at 320 px):
    1. **Bytecode listing** (bounded scroll box, active `IP` row highlighted with `→` marker and `--accent-soft` background).
    2. **Operand stack & locals SVG/list** (top-of-stack highlighted, stack depth bar).
    3. **Stack-depth vs. step mini-plot** (`PlotKit` `<Axes responsive>`, `compactXTicks` explicit) marking current step with a vertical `--accent` cursor line.
  - `Metrics`: `Current opcode`, `IP`, `Stack depth`, `Total steps executed`, `Return value`.
  - `<details>` **Inspect full execution trace** (table of Step, IP, Opcode, Stack snapshot, Locals).
- **Safety guard:** Hard cap VM execution at 256 steps in the pure-JS interpreter so any loop input terminates instantaneously without hanging Chromium/WebKit.

---

## 4. Course 3 — Antenna & Microwave Engineering *(civilian scientific & communications only)*

**Scope boundary:** Strictly civilian radio astronomy, Earth observation, satellite telemetry, terrestrial point-to-point links, and microwave test benches. **Excluded (titles only):** Electronic warfare and jamming antennas · Weaponized high-power microwave systems · Military emitter geolocation and seeker homing.

**Handoff to `rf-electromagnetic-engineering`:** `rf-electromagnetic-engineering` owns basic 1-port transmission-line standing waves and single-line Smith-chart rotation (`LineLabs.jsx`). This course owns **radiation & array synthesis, polarization ellipses, dual $Z/Y$ impedance matching networks, metallic waveguides, and two-port S-parameter networks**.

### 4.1 Static figures (`StaticFigure`)

| Figure ID / concept | Layout & visual encoding (`viewBox`) | Accessible caption & equivalent cue |
| --- | --- | --- |
| `ant-field-regions` | `0 0 560 190`. Concentric semi-annuli radiating from aperture $D$: Reactive near-field ($R < 0.62\sqrt{D^3/\lambda}$), Radiating Fresnel near-field, and Fraunhofer far-field ($R \ge 2D^2/\lambda$), with wave-front curvature flattening from spherical to planar. | States the Fraunhofer boundary formula $2D^2/\lambda$ and condition $D \gg \lambda$. |
| `ant-dipole-current-pattern` | `0 0 560 200`. Left: center-fed $\lambda/2$ dipole showing sinusoidal current $I(z) = I_0\cos(kz)$ (`--chart-primary`) and zero current at tips. Right: E-plane figure-eight pattern with `HPBW = 78°` arc and null along the wire axis ($\theta = 0^\circ, 180^\circ$). | Ties current distribution directly to broadside peak ($2.15\text{ dBi}$) and axial nulls. |
| `ant-linear-array-geometry` | `0 0 560 190`. $N$-element uniform linear array spaced by $d$, parallel far-field rays at angle $\theta$, and right-triangle path difference $\Delta r = d\sin\theta$ (`--chart-warning`) producing phase shift $\psi = kd\sin\theta + \beta$. | Defines array factor geometry and broadside vs. end-fire steering sign convention. |
| `ant-waveguide-te10-fields` | `0 0 560 210`. Cross-section ($a \times b$, $a > b$) and longitudinal cut of rectangular waveguide $\mathrm{TE}_{10}$: vertical electric field lines $\mathbf{E}_y$ (solid `--chart-primary`, peak at $x=a/2$, zero at walls) and closed magnetic loops $\mathbf{H}_{x,z}$ (dashed `--chart-secondary`). | Explains why $E_y$ vanishes on vertical conducting walls ($x=0,a$) forcing $a \ge \lambda/2$. |
| `ant-two-port-s-network` | `0 0 560 185`. Two-port microwave network box with incident waves $a_1, a_2$ (solid `--chart-primary`) and reflected/transmitted waves $b_1, b_2$ (dashed `--chart-secondary`), plus signal-flow arrows labeled $S_{11}, S_{21}, S_{12}, S_{22}$. | Distinguishes reflection ($S_{11}, S_{22}$) from transmission ($S_{21}, S_{12}$) in $Z_0$-matched ports. |

### 4.2 Interactive labs (pure JS models + `PlotKit`)

#### Lab 3A: `RadiationPatternLab` — Dipole & Uniform Linear Array Pattern (Polar + Cartesian)
- **Relationship:** Shows how element length $L/\lambda$, array element count $N$, spacing $d/\lambda$, and progressive phase $\beta$ control main-beam HPBW, first sidelobe level (SLL), directivity, and grating lobes ($d/\lambda \ge 1/(1+|\sin\theta_0|)$).
- **Controls:**
  - `<select>` **Antenna mode**: *Thin Dipole ($L/\lambda$)*, *Uniform Linear Array (Isotropic)*, *Uniform Linear Array ($\lambda/2$ Dipoles)*.
  - `Slider` **Element count $N$** (`2` to `16`, step `1`, format `v => v + ' elements'`) or **Dipole length $L/\lambda$** (`0.1` to `1.5`, step `0.05`, format `v => fixed(v, 2) + ' λ'`).
  - `Slider` **Spacing $d/\lambda$** (`0.25` to `1.5`, step `0.05`, format `v => fixed(v, 2) + ' λ'`).
  - `Slider` **Scan angle $\theta_0$** (`-60` to `60`, step `5`, format `v => v + '°'`).
  - `<select>` **Scale**: *Normalized dB (−30 to 0 dB)* or *Linear power*.
- **Visuals:**
  - **Square polar plot** (`<figure className="lab-figure extra-plot square-plot"><svg viewBox="0 0 300 300">`): concentric rings at `0, -10, -20, -30 dB`, radial spokes every `30°`, solid `--chart-primary` total pattern, dashed `--chart-secondary` element pattern (when array uses dipoles), and shaded `-3 dB` HPBW sector (`--chart-warning` dashed radials).
  - Companion `PlotKit` `<Axes responsive>` Cartesian cut (`θ` from `-90°` to `+90°`, `compactXTicks={[-90, -45, 0, 45, 90]}`) so learners can read exact null angles and SLL in dB without polar distortion.
  - `Metrics`: `Directivity D0 (dBi)` (witness: $\lambda/2$ dipole $= 2.15\text{ dBi}$), `HPBW (°)`, `Peak sidelobe (dB)`, `Grating lobes (None / Present at θ)`.
  - `<details>` **Inspect angular pattern table** (every `15°` plus main lobe peak, `-3 dB` points, and first null).
- **Guard:** Clamp dB floor to `-30 dB` (`Math.max(-30, 10*Math.log10(p))`) so exact pattern nulls never output `-Infinity`.

#### Lab 3B: `PolarizationEllipseLab` — Wave Polarization & Polarization Loss Factor (PLF)
- **Relationship:** Visualizes instantaneous tip trajectory of $\mathbf{E}(t)$ looking along propagation ($+z$, IEEE Std 145-2025 RHCP/LHCP convention) and computes mismatch loss $\mathrm{PLF} = |\hat{\rho}_w \cdot \hat{\rho}_a^*|^2$ between incoming wave and receiving antenna.
- **Controls:**
  - `Slider` **Amplitude ratio $E_y/E_x$** (`0` to `2`, step `0.1`, format `v => fixed(v, 1)`).
  - `Slider` **Phase difference $\delta = \phi_y - \phi_x$** (`-180` to `180`, step `15`, format `v => v + '°'`).
  - `Slider` **Wave phase scrubber $\omega t$** (`0` to `360`, step `15`, format `v => v + '°'`, deterministic—no auto-animation loop).
  - `<select>` **Receiving antenna polarization**: *Horizontal LP*, *Vertical LP*, *45° Slant LP*, *RHCP*, *LHCP*.
- **Visuals:**
  - `PlotKit` `<Axes square>` (`xDomain={[-1.2, 1.2]}`, `yDomain={[-1.2, 1.2]}`): polarization ellipse (`--chart-primary`), major/minor axes dashed (`--chart-axis`), instantaneous $\mathbf{E}(\omega t)$ vector arrow (`--chart-blue`), directional sense chevron (`CW`/`CCW` text + arrow), and receive-antenna reference ellipse (dashed `--chart-secondary`).
  - `Metrics`: `Polarization class (LP / CP / Elliptical)`, `IEEE sense (RHCP / LHCP / Linear)`, `Axial ratio (dB)`, `Tilt angle τ (°)`, `PLF (linear & dB)`.
  - `<details>` **Inspect Jones vectors & PLF breakdown** (wave vector, antenna vector, $|\hat{\rho}_w \cdot \hat{\rho}_a^*|^2$).
- **Guard:** For pure linear polarization ($\sin\delta = 0$), report Axial Ratio as `"∞ dB (Linear)"` and for exact cross-polarization ($\mathrm{PLF} = 0$), report `"0.000 (−∞ dB, cross-pol null)"`.

#### Lab 3C: `ImpedanceMatchingLab` — Dual Z/Y Smith Chart & L-Section / Stub Matching
- **Relationship:** Extends `rf-electromagnetic-engineering`'s single-line rotation into active **impedance matching** on a dual impedance ($z$, solid `--line`) and admittance ($y$, dotted `--chart-cyan` low-opacity) Smith chart, plus frequency-swept bandwidth showing the $Q$-factor trade-off.
- **Controls:**
  - `Slider` **Load resistance $R_L$** (`10` to `200` Ω, step `5`, format `v => v + ' Ω'`).
  - `Slider` **Load reactance $X_L$** (`-100` to `100` Ω, step `5`, format `v => (v >= 0 ? '+' : '') + v + ' Ω'`).
  - `<select>` **Matching topology**: *L-Section (Shunt then Series)*, *L-Section (Series then Shunt)*, *Single Shunt Open Stub*.
  - `Slider` **Design frequency $f_0$** (`1.0` to `6.0` GHz, step `0.5`, format `v => fixed(v, 1) + ' GHz'`).
- **Visuals:**
  - **Square Smith chart** (`viewBox="0 0 300 300"`): impedance grid + optional admittance `g=1` circle (`--chart-cyan` dashed), load marker (circle `--chart-primary`), intermediate matching node (diamond `--chart-warning`), matched center $z=1$ (square `--chart-secondary`), and two distinct trajectory arcs (`Arc 1` solid `--chart-primary`, `Arc 2` dashed `--chart-blue`).
  - Companion `PlotKit` `<Axes responsive>` plotting $|S_{11}(f)|$ in dB from `0.5 f0` to `1.5 f0` (`compactXTicks` explicit) with a `-10 dB` horizontal match-bandwidth threshold (`--chart-warning` dashed).
  - `Metrics`: `Element 1 (L/C or stub d/l)`, `Element 2`, `Matched |S11| at f0`, `−10 dB fractional BW (%)`, `Loaded Q`.
  - `<details>` **Inspect matching trajectory & frequency sweep** (table of normalized $z, y, \Gamma$ at Load → Intermediate → Input + swept $|S_{11}|$ dB).
- **Guard:** When a selected L-section topology has no real solution for the current $(R_L, X_L)$ (inside the forbidden circle), display an explicit status callout (`"Forbidden region for this topology — switch to the complementary L-section"`) and avoid `NaN`.

#### Lab 3D: `WaveguideModeLab` — Rectangular Waveguide Modes, Dispersion & S-Parameters
- **Relationship:** Connects waveguide aperture $(a, b)$ and mode $(m, n)$ to cutoff $f_{c,mn}$, evanescent attenuation below cutoff, phase/group velocity dispersion ($v_p v_g = c^2$), and cross-sectional field distribution.
- **Controls:**
  - `<select>` **Waveguide band**: *WR-90 X-band (22.86 × 10.16 mm)*, *WR-62 Ku-band (15.80 × 7.90 mm)*, *WR-42 K-band (10.67 × 4.32 mm)*.
  - `<select>` **Mode**: `TE10` (dominant), `TE20`, `TE01`, `TE11`, `TM11`.
  - `Slider` **Operating frequency $f$** (`4` to `26` GHz, step `0.5`, format `v => fixed(v, 1) + ' GHz'`).
- **Visuals:**
  - `PlotKit` `<Raster width={96} height={48}>` + `<Colorbar>` showing normalized cross-sectional field magnitude ($|E_t(x,y)|$) inside the $a \times b$ aperture (aspect-preserving `2:1` rectangle for WR-90/62/42) with crisp white-halo node labels.
  - `PlotKit` `<Axes responsive>` plotting normalized $v_p/c$ (solid `--chart-primary`, $>1$ above $f_c$) and $v_g/c$ (dashed `--chart-secondary`, $<1$ above $f_c$) vs. $f$ with vertical cutoff markers for `TE10`, `TE20`, `TE01` (showing the single-mode operating window!).
  - `Metrics`: `Cutoff fc (GHz)` (witness WR-90 `TE10` $= 6.557\text{ GHz}$, `TE20` $= 13.114\text{ GHz}$), `Status (Propagating / Evanescent)`, `vp / c` and `vg / c` (witness at 10 GHz: `1.3245` and `0.7550`), `Guide wavelength λg (mm)`.
  - `<details>` **Inspect mode cutoff table** (`TE10`, `TE20`, `TE01`, `TE11`, `TM11` cutoff frequencies and single-mode band).

#### Lab 3E: `SParameterNetworkLab` — Two-Port S-Parameter & Filter/Transformer Sweep
- **Relationship:** Links two-port network topology (quarter-wave transformer, 3rd-order Chebyshev/Butterworth low-pass prototype, lossy attenuator pad) to $|S_{11}|$ (return loss), $|S_{21}|$ (insertion loss), passivity $|S_{11}|^2 + |S_{21}|^2 \le 1$, and group delay.
- **Controls:**
  - `<select>` **Two-port network**: *Quarter-Wave Transformer ($Z_L$)*, *3-Pole Butterworth LPF*, *3-Pole Chebyshev LPF (0.5 dB ripple)*, *Lossy 6 dB Pad*.
  - `Slider` **Normalized frequency marker $f/f_0$** (`0.2` to `2.0`, step `0.05`, format `v => fixed(v, 2) + ' f₀'`).
  - `Slider` **Load mismatch / loss parameter** (context-sensitive: $Z_L$ `25..200 Ω` or conductor loss `0..3 dB`).
- **Visuals:**
  - `PlotKit` `<Axes responsive>` (`yDomain={[-40, 2]}`, `compactXTicks={[0.2, 0.6, 1.0, 1.4, 1.8]}`): $|S_{21}|$ dB (solid `--chart-secondary`), $|S_{11}|$ dB (dashed `--chart-primary`), and active frequency marker vertical line (`--chart-warning`).
  - `Metrics`: `|S11| (dB) / Return Loss`, `|S21| (dB) / Insertion Loss`, `Power sum |S11|² + |S21|²`, `Dissipated power (%)`.
  - `<details>` **Inspect S-parameter frequency table** (10 swept points + exact marker row).

---

## 5. Course 4 — Mechanical Engineering & Materials Science

**Handoff to `physics-for-engineers`:** `physics-for-engineers` covers Newtonian point/rigid kinematics, friction, and introductory transport (`MechanicsLabs.jsx`). This course owns **continuum solid mechanics (stress/strain, beam bending, Mohr's circle), failure mechanics (yield, S–N fatigue, LEFM fracture), and microstructure-driven Ashby materials selection**.

### 5.1 Static figures (`StaticFigure`)

| Figure ID / concept | Layout & visual encoding (`viewBox`) | Accessible caption & equivalent cue |
| --- | --- | --- |
| `mech-stress-strain-anatomy` | `0 0 560 210`. Canonical ductile metal curve with shaded elastic resilience triangle (`--chart-secondary` low opacity), `0.2%` offset construction line (dashed `--chart-blue`), labeled `Yield (σ_y)`, `UTS (σ_u)`, `Necking onset`, and `Fracture`, alongside a steep brittle curve (`--chart-rose` dashed). | Separates stiffness ($E$), strength ($\sigma_y, \sigma_u$), ductility ($\varepsilon_f$), and toughness (area). |
| `mech-beam-sign-convention` | `0 0 560 190`. Cut beam free-body segment showing positive internal shear $V$ (clockwise couple) and positive bending moment $M$ (sagging: top compression, bottom tension), paired with neutral-axis strain profile $\varepsilon(y) = -y/\rho$. | Establishes unambiguous sign rules for $V(x)$ and $M(x)$ diagrams. |
| `mech-crystal-slip-dislocation` | `0 0 560 200`. Edge dislocation schematic in a regular atomic lattice: extra half-plane (`--chart-primary` column), Burgers vector $\mathbf{b}$ arrow (`--chart-blue`), and slip plane dashed horizontal line (`--chart-warning`). | Explains why metals yield far below theoretical cleavage shear strength. |
| `mech-fracture-modes-crack` | `0 0 560 190`. Plate of width $2W$ with central crack $2a$ under remote tension $\sigma$, showing Mode I opening arrows (`--chart-primary`), crack-tip plastic zone $r_p$ (`--chart-warning`), and $K_I = Y\sigma\sqrt{\pi a}$ callout. | Distinguishes global nominal stress from crack-tip stress intensity factor $K_I$. |

### 5.2 Interactive labs (pure JS models + `PlotKit`)

#### Lab 4A: `StressStrainLab` — Uniaxial Tensile Test & Engineering vs. True Curves
- **Relationship:** Compares elastic stiffness, `0.2%` offset yield (ASTM E8/E8M-24), strain hardening, engineering vs. true stress ($\sigma_T = \sigma_E(1+\varepsilon_E)$, $\varepsilon_T = \ln(1+\varepsilon_E)$ up to necking), and elastic unloading recovery.
- **Controls:**
  - `<select>` **Material preset**: *A36 Structural Steel*, *6061-T6 Aluminum*, *Ti-6Al-4V Titanium*, *Alumina Technical Ceramic (Brittle)*.
  - `Slider` **Applied engineering strain $\varepsilon$** (`0` to material fracture strain, step `0.001`, format `v => fixed(v * 100, 1) + '%'`).
  - `<input type="checkbox">` **Overlay true stress–strain up to UTS** (default `true`).
  - `<input type="checkbox">` **Show 0.2% offset line & elastic unload path** (default `true`).
- **Visuals:**
  - `PlotKit` `<Axes responsive>` plotting engineering curve (solid `--chart-primary`), true curve to UTS (dashed `--chart-secondary`), `0.2%` offset construction (dotted `--chart-blue`), and elastic unloading return line (`--chart-warning` showing permanent plastic set $\varepsilon_p$ when $\varepsilon > \varepsilon_y$).
  - `Metrics`: `Young's modulus E (GPa)`, `Current stress σ (MPa)`, `Permanent plastic strain (%)`, `Strain energy density (MJ/m³)`, `Regime (Elastic / Yielded / Fractured)`.
  - `<details>` **Inspect material benchmark table** (comparing $E, \sigma_y, \sigma_u, \varepsilon_f$, toughness across all four presets).

#### Lab 4B: `BeamBendingLab` — Synchronized Load, Shear $V(x)$, Moment $M(x)$ & Deflection $w(x)$
- **Relationship:** Shows differential equilibrium $dV/dx = -q(x)$, $dM/dx = V(x)$, and Euler–Bernoulli curvature $EI\,w''(x) = M(x)$, plus cross-section bending stress $\sigma_{\max} = M_{\max} c / I$.
- **Controls:**
  - `<select>` **Support & load case**: *Simply Supported — Point Load $P$ at $a$*, *Simply Supported — Uniform Load $q$*, *Cantilever — Tip Load $P$*, *Cantilever — Uniform Load $q$*.
  - `Slider` **Span $L$** (`1.0` to `6.0` m, step `0.5`, format `v => fixed(v, 1) + ' m'`).
  - `Slider` **Load magnitude ($P$ or $qL$)** (`2` to `40` kN, step `2`, format `v => v + ' kN'`).
  - `Slider` **Probe position $x/L$** (`0` to `1`, step `0.05`, format `v => fixed(v * L, 2) + ' m'`).
  - `<select>` **Cross-section (equal area comparison)**: *Solid Square*, *Hollow Box Tube*, *Wide-Flange I-Beam* (same material & mass/m to highlight $I$ efficiency!).
- **Visuals:**
  - Compact beam load schematic SVG (`viewBox="0 0 560 95"`) showing supports (pin/roller or fixed wall), load arrow(s), and vertical probe cursor at $x$.
  - Two stacked (or tabbed on mobile via `<select>` / segmented buttons) `PlotKit` `<Axes responsive>` plots:
    1. **Shear $V(x)$ (kN)** (solid `--chart-blue`) and **Bending Moment $M(x)$ (kN·m)** (solid `--chart-primary`, zero-line `--chart-axis`) — or clean separate synchronized plots so dual-unit confusion is impossible! **Decision: use two separate stacked `Axes` (`V(x)` and `M(x)`) plus a selectable third view or toggle for `Deflection w(x) (mm)`**, each with synchronized vertical probe line at $x$.
  - `Metrics`: `Max |M| (kN·m)`, `Max deflection |w| (mm)` (witness: SS center load $P=10\text{ kN}, L=4\text{ m}, E=200\text{ GPa}, I=2\times 10^{-5}\text{ m}^4 \implies M_{\max}=10.00\text{ kN}\cdot\text{m}, w_{\max}=3.333\text{ mm}$), `Peak bending stress σ_max (MPa)`, `Safety factor vs. yield`.
  - `<details>` **Inspect beam table at 11 stations** ($x$, $V(x)$, $M(x)$, $w(x)$, $\sigma_{\max}(x)$).

#### Lab 4C: `MohrCircleLab` — 2D Plane Stress Transformation & Yield Envelope
- **Relationship:** Maps stress state $(\sigma_x, \sigma_y, \tau_{xy})$ to a 1:1 Mohr's circle, showing principal stresses $\sigma_1, \sigma_2$, rotation $2\theta$, maximum in-plane shear $\tau_{\max}$, and von Mises vs. Tresca yield check.
- **Controls:**
  - `Slider` **$\sigma_x$** (`-150` to `150` MPa, step `5`, format `v => v + ' MPa'`).
  - `Slider` **$\sigma_y$** (`-150` to `150` MPa, step `5`, format `v => v + ' MPa'`).
  - `Slider` **$\tau_{xy}$** (`-100` to `100` MPa, step `5`, format `v => v + ' MPa'`).
  - `Slider` **Element rotation $\theta$** (`-90` to `90`, step `5`, format `v => v + '°'`).
- **Visuals:**
  - `PlotKit` `<Axes square>` (`xDomain={[-220, 220]}`, `yDomain={[-220, 220]}`): Mohr's circle (`--chart-primary`), reference diameter at $\theta = 0$ (dashed `--chart-axis`), rotated diameter at $2\theta$ (solid `--chart-blue` with distinct `X'` circle and `Y'` square endpoints), principal stress diamonds on $\tau = 0$ axis (`--chart-secondary`), and optional toggle for von Mises equivalent stress comparison bar.
  - `Metrics`: `Principal σ1, σ2 (MPa)` (witness: $\sigma_x=80, \sigma_y=-20, \tau_{xy}=40 \implies \sigma_1 = 94.03, \sigma_2 = -34.03\text{ MPa}, \tau_{\max}=64.03\text{ MPa}$), `Principal angle θp (°)`, `von Mises σ_vm (MPa)`, `Transformed (σ_x', τ_x'y')`.
  - `<details>` **Inspect stress transformation equations & values**.

#### Lab 4D: `FatigueFractureAshbyLab` — S–N Fatigue, LEFM Crack Criticality & Ashby Selection
- **Relationship:** Two focused modes (or separate registered labs sharing `materials-models.js`):
  1. **`FatigueFractureLab`**: Log–log S–N curve (`PlotKit` `<Axes responsive>`, `x = log10(N)` from `10³` to `10⁸` with explicit `compactXTicks={[3, 4, 5, 6, 7, 8]}` labeled `10³..10⁸`) comparing ferrous steel (endurance knee at $10^6$ cycles, solid `--chart-primary`) vs. 6061-T6 aluminum (no knee, dashed `--chart-secondary`), plus Goodman mean-stress derating and LEFM critical crack length $a_c = \frac{1}{\pi}(K_{Ic}/(Y\sigma))^2$ readout (ASTM E466 / E399).
  2. **`AshbySelectionLab`**: Log–log Ashby chart (`PlotKit` `<Axes responsive>`, $\log_{10}\rho$ vs. $\log_{10}E$ or $\log_{10}\sigma_y$) plotting 6 material-family convex hulls (Steels, Al alloys, Ti alloys, CFRP composites, Technical ceramics, Engineering polymers) with distinct fills + marker shapes, and a movable performance-index guideline (`Mass-min tie E/ρ` slope 1, `Stiff beam E^(1/2)/ρ` slope 2, `Stiff plate E^(1/3)/ρ` slope 3) controlled by a `Slider` for index value $M$.
- **Metrics & equivalent data:** Candidate count above index line, top-ranked material family, specific stiffness/strength ratio, and full `<details>` material property table ($\rho, E, \sigma_y, K_{Ic}$, index score).

---

## 6. Course 5 — Digital Image & Signal Compression

**Handoff to `digital-signal-processing`, `computer-vision-image-processing`, and `communications-engineering`:** DSP owns 1D sampling/DFT/FIR filtering; CV owns spatial filtering/histograms/geometry; Communications owns foundational entropy/Huffman/channel coding. This course owns **transform energy compaction (DCT-II & DWT), quantization & chroma subsampling, artifact anatomy, operational rate–distortion ($R(D)$, PSNR vs. SSIM), and scientific/radiometric fidelity bounds**.

### 6.1 Static figures (`StaticFigure`)

| Figure ID / concept | Layout & visual encoding (`viewBox`) | Accessible caption & equivalent cue |
| --- | --- | --- |
| `comp-codec-pipeline` | `0 0 560 190`. Four-stage encoder chain (`Color/Decorrelate` → `Transform (DCT/DWT)` → `Quantize (Lossy step)` → `Entropy Code (Lossless)`) with a prominent `--chart-rose` boundary callout marking **Quantization** as the sole irreversible lossy stage. | Corrects the common misconception that DCT/DWT or Huffman coding discards information. |
| `comp-dct-zigzag-order` | `0 0 560 210`. 8×8 coefficient matrix showing `DC (0,0)` in `--chart-blue`, low-frequency corner in `--chart-secondary`, high-frequency corner in `--surface-muted`, and the ITU-T T.81 zigzag traversal path (`--chart-primary` polyline with arrowheads) ending in an `EOB` run of zeros. | Explains how zigzag scanning turns 2D energy compaction into long trailing zero runs. |
| `comp-dwt-subband-pyramid` | `0 0 560 200`. 2-level Mallat 2D wavelet decomposition square partitioned into `LL2` (`--chart-blue`), `LH2/HL2/HH2` (`--chart-secondary`), and `LH1/HL1/HH1` (`--chart-primary` / `--chart-warning`) with spatial orientation arrows (horizontal, vertical, diagonal edges). | Contrasts multi-resolution full-frame wavelets with non-overlapping 8×8 blocks. |
| `comp-chroma-subsampling` | `0 0 560 185`. Three 4×2 pixel grids side-by-side (`4:4:4`, `4:2:2`, `4:2:0`) showing full luminance `Y'` dots on every pixel and shared `Cb/Cr` sampling boxes (`--chart-secondary` / `--chart-primary` dashed frames) with exact sample ratios (`1.0×`, `0.67×`, `0.50×`). | Explains why chroma subsampling halves raw color samples with minimal luminance loss, and when it fails (thin colored text/line art). |

### 6.2 Interactive labs (pure JS models + `PlotKit`)

*All image fixtures are small deterministic synthetic grids (`32×32` or `64×64` float/8-bit arrays generated purely in JS—zero external copyrighted test images!)*:
- **Fixture 1 (`natural-scene`):** Smooth sky gradient + angled building roof edge + fine brick texture.
- **Fixture 2 (`sharp-edge-text`):** High-contrast step edge and 1-px fiducial crosshairs (exposes JPEG ringing/Gibbs mosquitoes and chroma bleeding).
- **Fixture 3 (`science-point-source`):** Synthetic astronomical/remote-sensing radiometric frame containing a faint Gaussian star/plume peak (peak +18 DN above noisy background 40 DN) plus a calibrated radiance ramp (exposes scientific bias even at high PSNR!).

#### Lab 5A: `TransformCompactionLab` — 8×8 DCT-II vs. 2D Haar/CDF Wavelet Energy Compaction
- **Relationship:** Shows how orthogonal/biorthogonal transforms concentrate signal variance into a handful of coefficients, and how zeroing small coefficients impacts reconstruction error differently for block-DCT vs. global DWT.
- **Controls:**
  - `<select>` **Transform**: *8×8 Block DCT-II (ITU-T T.81)*, *2D Haar DWT (3-level)*, *2D CDF 5/3 Integer Wavelet (JPEG 2000 / CCSDS lossless-capable)*.
  - `<select>` **Synthetic test patch**: *Smooth Ramp*, *Diagonal Step Edge*, *Periodic Stripes*, *Scientific Point Source*.
  - `Slider` **Retained coefficients (%)** (`2` to `100`, step `2`, format `v => v + '% kept'`).
- **Visuals:**
  - Two synchronized `PlotKit` `<Raster width={64} height={64}>` panels (side-by-side on desktop, stacked at 320 px): **Reconstructed patch** (grayscale) and **Log-magnitude transform spectrum** (Cividis palette + `Colorbar`, overlaid with subband or 8×8 block gridlines).
  - `PlotKit` `<Axes responsive>` cumulative energy-compaction curve (% signal energy vs. % top coefficients retained) comparing DCT (solid `--chart-primary`) and DWT (dashed `--chart-secondary`) simultaneously.
  - `Metrics`: `Non-zero coefficients`, `Retained energy (%)`, `RMSE (codes)`, `PSNR (dB)` (witness: 8-bit `MSE = 16` → `36.09 dB`; `MSE = 0` → `"∞ dB (Exact)"`).
  - `<details>` **Inspect top-10 coefficients & subband energy table**.

#### Lab 5B: `ArtifactInspectorLab` — Quantization, Chroma Subsampling & Error Amplification
- **Relationship:** Makes compression failure modes visibly and quantitatively concrete: 8×8 JPEG blocking, edge ringing (Gibbs oscillations), wavelet blurring, and 4:2:0 chroma bleeding.
- **Controls:**
  - `<select>` **Codec model**: *8×8 Block DCT + JPEG Quantization Matrix*, *Global 2D Wavelet + Uniform Deadzone Quantizer*, *Uncompressed + 4:2:0 Chroma Subsampling*.
  - `<select>` **Test fixture**: `natural-scene`, `sharp-edge-text`, `science-point-source`.
  - `Slider` **Quantization scale / Quality factor** (`10` to `95`, step `5`, format `v => 'Q = ' + v`).
  - `<select>` **Display view**: *Reconstructed*, *Original*, *4× Amplified Absolute Error $|x - \hat{x}|$*.
- **Visuals:**
  - `PlotKit` `<Raster width={64} height={64}>` showing the chosen view (`4× Amplified Error` uses Cividis ramp + `Colorbar`, immediately revealing 8×8 block boundaries vs. edge-localized wavelet error).
  - Companion `PlotKit` `<Axes responsive>` **1D horizontal scanline profile** through the critical edge/peak row (`Original` solid `--chart-secondary`, `Reconstructed` dashed `--chart-primary`) so learners see exact overshoot/ringing and staircase blocking even without subtle grayscale acuity!
  - `Metrics`: `Estimated rate (bpp)`, `PSNR (dB)`, `SSIM (0–1, Wang et al. 2004)`, `Max absolute error L∞ (codes)`, `Block-boundary discontinuity metric`.
  - `<details>` **Inspect scanline sample values** (16 evenly spaced columns: Original, Reconstructed, Signed Error).

#### Lab 5C: `RateDistortionLab` — Operational R(D) Curves, Shannon Bound & Metric Divergence
- **Relationship:** Plots operational bitrate (bits/pixel, estimated via first-order symbol entropy of quantized indices) against PSNR and SSIM, alongside the theoretical Gaussian rate–distortion curve $R(D) = \max(0, \frac{1}{2}\log_2(\sigma^2/D))$, and demonstrates how PSNR and SSIM disagree on structured vs. blurred distortions.
- **Controls:**
  - `<select>` **Fixture**: `natural-scene`, `sharp-edge-text`, `science-point-source`.
  - `<select>` **Distortion axis**: *PSNR (dB)*, *SSIM (0–1)*, *MSE (log scale)*.
  - `Slider` **Target bitrate budget** (`0.2` to `4.0` bpp, step `0.2`, format `v => fixed(v, 1) + ' bpp'`).
- **Visuals:**
  - `PlotKit` `<Axes responsive>` (`compactXTicks={[0.5, 1, 2, 3, 4]}`) plotting operational curves for **Block DCT** (solid `--chart-primary` + circle markers), **Wavelet DWT** (dashed `--chart-secondary` + square markers), **Scalar Spatial Quantizer** (dotted `--chart-blue` + triangle markers), and **Shannon Gaussian Bound** (dash-dot `--chart-warning`), with a vertical target-bitrate cursor.
  - `Metrics`: `DCT quality at budget`, `DWT quality at budget`, `Compression ratio vs. 8-bit`, `Gap to Gaussian R(D) (bpp)`.
  - `<details>` **Inspect operational R–D operating points** (table of Q-step, bpp, MSE, PSNR, SSIM for each codec).

#### Lab 5D: `ScientificFidelityLab` — Scientific & Radiometric Compression Accuracy Audit
- **Relationship:** Demonstrates why entertainment codecs tuned for perceptual PSNR/SSIM can violate scientific requirements, contrasting **lossy DCT/DWT** against **error-bounded near-lossless ($L_\infty \le \epsilon$, CCSDS 123.0-B-2 / DPCM-style)** and **integer lossless** coding on quantitative sensor data.
- **Controls:**
  - `<select>` **Compression mode**: *Lossy 8×8 DCT*, *Lossy DWT (CDF 9/7)*, *Near-Lossless Error-Bounded ($|e| \le \epsilon$)*, *Lossless Integer CDF 5/3*.
  - `Slider` **Rate / Tolerance parameter** (DCT/DWT quality `15..95` or max error bound $\epsilon \in \{0, 1, 2, 4, 8\}$ DN).
- **Visuals:**
  - `PlotKit` `<Raster width={64} height={64}>` of `science-point-source` with SVG target aperture ring around the faint signal peak (`#edf4f2` dashed circle) and optional signed-residual heatmap view.
  - `PlotKit` `<Axes responsive>` cross-section through the faint Gaussian peak (`True radiance` solid `--chart-secondary`, `Decoded` dashed `--chart-primary`, `±ε` tolerance envelope dotted `--chart-warning`).
  - `Metrics`: `Peak flux bias (%)`, `PSNR (dB)`, `Worst-pixel error L∞ (DN)`, `Bitrate (bpp)`, `Science spec pass/fail (|bias| ≤ 2% & L∞ ≤ 2 DN)`.
  - `<details>` **Inspect radiometric audit table** (comparing all 4 modes on Peak Bias, Centroid Shift, $L_\infty$, PSNR, and bpp).
- **Pedagogical contrast:** At moderate lossy DCT (`Q = 50`), global `PSNR` exceeds `38 dB` (visually clean), yet the faint point source loses > 10% peak flux or shifts centroid; near-lossless $\epsilon = 1\text{ DN}$ preserves both peak flux and strict $L_\infty \le 1\text{ DN}$ bound with transparent compression cost.

---

## 7. Primary Source Verification & Claims Register

Follows the Fieldbook three-state provenance convention (`Confirmed 2026-12-08`, `Reported 2026-12-08`, `Recalled, not inspected`). Authors must open any `Recalled` textbook chapter before citing section numbers in lesson prose.

| Domain | Source / Standard | Inspection status | Verified claims & authoring note |
| --- | --- | --- | --- |
| **Accessibility** | **W3C WCAG 2.2** / **ISO/IEC 40500:2025** ([w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/)) | **Confirmed 2026-12-08** (carried from Batch 10) | Normative AA contrast (`4.5:1` text, `3:1` graphical marks), reflow (`320 px`), `200%` text scaling, non-color redundancy, focus not obscured, reduced motion. |
| **Computer Arch.** | **RISC-V Unprivileged ISA Specification** ([docs.riscv.org](https://docs.riscv.org/), [github.com/riscv/riscv-isa-manual](https://github.com/riscv/riscv-isa-manual)) | **Confirmed 2026-12-08** | Official public specification for RV32I/RV64I base integer ISA, standard extensions (`M/A/F/D`), CSRs, and RVWMO memory model. Use RV32I mnemonics in datapath/pipeline figures. |
| **Computer Arch.** | Patterson & Hennessy, *Computer Organization and Design: RISC-V Edition* (2nd ed., 2020); Hennessy & Patterson, *Computer Architecture: A Quantitative Approach* (6th ed., 2017) | **Recalled, not inspected** | Canonical 5-stage pipeline, forwarding/hazard conditions, 3C cache classification, AMAT, Roofline model (Williams, Waterman & Patterson, *CACM* 2009). Inspect chapter numbers before citing. |
| **PL & Compilers** | Nystrom, *Crafting Interpreters* ([craftinginterpreters.com](https://craftinginterpreters.com/)) | **Confirmed 2026-12-08** | Free public reference covering tree-walk AST interpretation, Pratt parsing, and stack-based bytecode VM architecture; informs `Calx` progressive pipeline presentation. |
| **PL & Compilers** | Cooper & Torczon, *Engineering a Compiler* (3rd ed.); Aho, Lam, Sethi & Ullman, *Compilers* (2nd ed.); Cytron et al., "Efficiently Computing Static Single Assignment Form" (*ACM TOPLAS* 1991) | **Recalled, not inspected** | Canonical sources for LL(1)/Pratt parsing, SSA $\phi$-placement, dataflow optimizations (constant propagation, DCE, LICM). Inspect editions/sections before citing. |
| **Antennas & MW** | **IEEE Std 145-2025** (*IEEE Standard for Definitions of Terms for Antennas*, published Mar 2026, superseding **IEEE Std 145-2013**) ([standards.ieee.org](https://standards.ieee.org/)) | **Confirmed 2026-12-08** | Active IEEE antenna terminology standard (radiation pattern, directivity, HPBW, IEEE RHCP/LHCP polarization sense). Cite 145-2025 in `Sources.jsx` (verify exact clause numbers if paywalled text is inspected). |
| **Antennas & MW** | Orfanidis, *Electromagnetic Waves and Antennas*, Rutgers Univ. (open author text, [eceweb1.rutgers.edu/~orfanidi/ewa](https://www.ece.rutgers.edu/~orfanidi/ewa/)) | **Confirmed 2026-12-08** | Public textbook covering waveguides, impedance matching, S-parameters, dipole/aperture radiation, and uniform linear arrays. |
| **Antennas & MW** | Balanis, *Antenna Theory* (4th ed.); Pozar, *Microwave Engineering* (4th ed.) | **Recalled, not inspected** | Canonical formulas for dipole directivity ($2.15\text{ dBi}$), array factor, Smith chart L-section/stub matching, WR-90 cutoff ($f_{c,10}=6.557\text{ GHz}$), and two-port S-parameters. |
| **Mech. & Materials** | **ASTM E8/E8M-24** (approved Jan 2024, published Mar 2024, *Tension Testing of Metallic Materials*), **ASTM E466** (*Axial Fatigue Tests*), **ASTM E399** (*Plane-Strain Fracture Toughness $K_{Ic}$*) ([astm.org](https://www.astm.org/)) | **Confirmed 2026-12-08** (E8/E8M-24 edition confirmed; E466/E399 active scope confirmed; full paywalled text not read) | Standard definitions for `0.2%` offset yield strength, constant-amplitude S–N curves, and linear-elastic $K_{Ic}$ validity. State simplified textbook models clearly in lab captions. |
| **Mech. & Materials** | Callister & Rethwisch, *Materials Science and Engineering*; Beer, Johnston et al., *Mechanics of Materials*; Ashby, *Materials Selection in Mechanical Design* | **Recalled, not inspected** | Standard beam deflection/stress formulas, Mohr's circle conventions, Goodman/Miner fatigue models, and Ashby performance indices ($E/\rho$, $E^{1/2}/\rho$, $E^{1/3}/\rho$). |
| **Compression** | **ITU-T Rec. T.81 \| ISO/IEC 10918-1** (JPEG-1, [itu.int](https://www.itu.int/rec/T-REC-T.81)) & **ITU-T Rec. T.800 \| ISO/IEC 15444-1** (JPEG 2000, [itu.int](https://www.itu.int/rec/T-REC-T.800)) | **Confirmed 2026-12-08** | Normative specifications for 8×8 DCT-II + zigzag quantization (JPEG-1) and lossless/lossy 2D DWT subband coding (JPEG 2000). |
| **Compression** | **CCSDS 122.0-B-2** (*Image Data Compression*, Sep 2017) & **CCSDS 123.0-B-2** (*Low-Complexity Lossless and Near-Lossless Multispectral & Hyperspectral Image Compression*) ([ccsds.org](https://ccsds.org/)) | **Confirmed 2026-12-08** | Open public space-agency standards for 2D DWT bit-plane coding and scientific error-bounded near-lossless compression; grounds Lab 5D. |
| **Compression** | Wang, Bovik, Sheikh & Simoncelli, "Image Quality Assessment: From Error Visibility to Structural Similarity", *IEEE Trans. Image Processing* 13(4), pp. 600–612, Apr 2004 (DOI `10.1109/TIP.2003.819861`) | **Confirmed 2026-12-08** | Defines SSIM luminance/contrast/structure index used in Labs 5B–5C. |

---

## 8. Author Pre-Implementation Visual Checklist (Anti-Regression Gate)

Per the [Batch 10 retrospective](../batch-10/README.md#retrospective-and-batch-11-priorities), verify these seven visual/model invariants before requesting independent review:

1. **Plotted contrast matches prose:** Every control named in `labPrompt` visibly changes the rendered SVG/Canvas geometry and `Metrics` in the direction the lesson describes.
2. **Pure-JS model witnesses pass in Node:** Assert at least one closed-form witness and one boundary/degenerate case per lab (e.g., load-use 1-cycle stall with forwarding; `Calx` type error & 256-step VM cap; WR-90 $f_{c,10}=6.557\text{ GHz}$ & evanescent guard; $\lambda/2$ dipole $2.15\text{ dBi}$; SS beam $w_{\max}=3.333\text{ mm}$; Mohr $\sigma_1=94.03\text{ MPa}$; 8-bit `MSE=16` → `36.09 dB` & lossless `MSE=0` guard).
3. **Zero light-theme text contrast defects:** No SVG `<text>` uses `--chart-primary` (`color.lime`) or `--chart-warning` (`color.amber`); every SVG label uses `var(--text)` or `var(--muted)` with halo where over data.
4. **Aspect-true geometry:** Polar patterns, polarization ellipses, Smith charts, and Mohr's circle render in `square` (`1:1`) SVG containers.
5. **320 px + 200% zoom + sticky-tab focus:** `documentElement.scrollWidth === 320`, `Home`/`End` on every slider produces zero `NaN`/`Infinity`/`undefined`, and all interactive lab controls set `scroll-margin-block`.
6. **Reduced motion & keyboard parity:** Zero `requestAnimationFrame`/`setInterval` loops needed to inspect any visual state; every visual has a keyboard control and a `<details>` equivalent data table.
7. **Civilian scope & original fixtures:** Antenna & Microwave stays strictly civilian/scientific; Compression uses original deterministic pure-JS synthetic fixtures with zero external copyrighted datasets.
