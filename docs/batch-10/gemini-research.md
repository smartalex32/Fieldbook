# Batch 10 research and lab UI brief: Communications Engineering and Computational Geometry

Research baseline 7 December 2026 · Branch `t3/batch-10-research` · Base `1a6075b` (`main`, 49 courses, 1,156 lessons)

This research brief establishes authoritative primary sources, dated inspection statuses, version-sensitive standards, scope boundaries against the 49 published Fieldbook courses, independently verified high-risk formula witnesses, and reusable Fieldbook lab UI guidance for two Batch 10 workstreams: **Communications Engineering** and **Computational Geometry**. Follow [`AGENTS.md`](../../AGENTS.md), the [course agent brief](../course-agent-brief.md), the [authoring guide](../authoring.md), the [development guide](../development.md), and the [Batch 9 conventions](../batch-09/research.md).

| Proposed course | Proposed ID | Recommended domain (`overview.discipline`) | Scope mandate |
| --- | --- | --- | --- |
| Communications Engineering | `communications-engineering` | `sensors` (*Sensors, aerospace and physical systems*) | Physical-layer waveforms, modulation, detection, synchronization, fading/multicarrier links, channel coding, and Shannon information theory |
| Computational Geometry | `computational-geometry` | `mathematics` (*Engineering mathematics and science*) | Geometric predicates, floating-point robustness, exact/adaptive paradigms, convex hulls, triangulations, Voronoi/Delaunay structures, and spatial search algorithms |

---

## 1. Inspection status and provenance rules

Every source and release claim carries one of three dated statuses from [`docs/batch-09/research.md`](../batch-09/research.md#1-how-to-read-the-inspection-status):

| Status | Meaning | Required action by the course author |
| --- | --- | --- |
| **Confirmed 2026-12-07** | Official publisher, standards-body, or maintainer page located via live search on 2026-12-07; edition, date, and scope matched across at least two records. Full paywalled text was not read unless noted. | Open the specific section on the day of authoring before quoting clause numbers, constants, or normative requirements. |
| **Reported 2026-12-07** | Fact appeared only in secondary/trade summaries, or primary listings did not expose the exact sub-milestone directly. | Verify at the primary source before teaching; otherwise omit the date/version from lesson prose. |
| **Recalled, not inspected** | Long-standing canonical textbook, paper, or standard known from prior reference knowledge and not re-opened line-by-line in this session. | Inspect the table of contents and cited sections, record the access date in `docs/<course-id>-course-plan.md`, and verify section numbering. |

Per the [Batch 9 retrospective](../batch-09/README.md#retrospective-and-recommended-batch-10-priorities), keep inspection status at lesson-citation granularity, distinguish responding URLs from inspected chapters, and place volatile version/release facts in dated status notes or `Sources.jsx` rather than permanent lesson prose.

---

## 2. Scope coordination and neighboring course boundaries

### 2.1 Workstream ownership and catalog handoffs

Preparation links in `overview.prerequisites` are nonblocking and must avoid prerequisite cycles across the catalog. Each course includes a brief point-of-use refresher at first use and links out for specialist depth.

| Workstream | Owns | Reuses / hands off to published Fieldbook courses (with routes) |
| --- | --- | --- |
| `communications-engineering` | Discrete and differential entropy, KL divergence, mutual information, source coding (Kraft–McMillan, Huffman, Lempel–Ziv, rate-distortion intuition), channel capacity ($C = B\log_2(1+\mathrm{SNR})$), complex baseband equivalence, signal-space geometry, PAM/PSK/QAM/FSK ML and MAP detection, Nyquist zero-ISI pulse shaping (RC/RRC, eye diagrams), carrier/timing/frame synchronization, multipath fading (coherence time/bandwidth, Rayleigh/Rician, ergodic vs. outage capacity, diversity, OFDM cyclic prefix, water-filling, introductory MIMO), and channel coding (linear block, syndrome, Reed–Solomon, convolutional/Viterbi, and modern capacity-approaching Turbo/LDPC/Polar architectures). | **DSP** (`#course/digital-signal-processing/sampling-and-aliasing`, `impulse-response-and-convolution`, `dft-and-fft`, `fir-filter-design`) owns discrete sampling, LTI convolution, FFTs, and general filter synthesis.<br>**RF & EM** (`#course/rf-electromagnetic-engineering/impedance-matching`, `antenna-gain`, `link-budgets`, `receivers-and-noise`) owns Maxwell waves, antennas, Friis link budgets, and receiver noise figure, handing off $C/N_0$ at the modem input.<br>**Radar** (`#course/radar/iq-phasors-spectra`, `sampling-pulse-compression`, `rf-coexistence-assurance`) owns pulse-echo ranging, ambiguity functions, and radar coexistence.<br>**Networking** (`#course/computer-networking/layering`, `ethernet-switching`, `congestion-and-loss`, `latency-and-capacity`) owns L2+ framing, routing, transport, and application goodput.<br>**Applied Cryptography** (`#course/applied-cryptography/randomness-and-entropy`, `authenticated-encryption`) owns CSPRNGs, secrecy, and message authenticity.<br>**Probability & Statistics** (`#course/probability-statistics-data-analysis/conditional-probability`, `continuous-models`) owns foundational distributions and conditioning. |
| `computational-geometry` | Orientation and incircle/insphere predicates, IEEE 754 catastrophic cancellation and combinatorial failure modes, static/dynamic floating-point filters, Shewchuk adaptive expansions, kernel trade-offs (`EPICK` vs. `EPECK`), symbolic perturbation (Simulation of Simplicity), 2D/3D convex hulls (monotone chain, Graham, Jarvis, Quickhull, Chan's algorithm, $\Omega(n\log n)$ lower bound), plane-sweep segment intersection (Bentley–Ottmann invariants), planar subdivisions (DCEL / half-edge topology, Euler's formula, $y$-monotone polygon triangulation, art gallery theorem), Voronoi diagrams and Delaunay triangulations (empty-circle property, edge flips, Bowyer–Watson, constrained Delaunay triangulation and mesh angle quality), geometric search ($k$-d trees, range trees, interval/segment trees, trapezoidal point location, algorithmic R-tree/BVH complexity), and proximity/simplification (closest pair, Hausdorff and Fréchet distance, topologically safe polyline simplification, polygonal Minkowski sums). | **Numerical Methods** (`#course/numerical-methods/binary-floating-point`, `conditioning-and-stability`) owns IEEE 754 representation and general scalar/matrix conditioning.<br>**Coordinate Systems** (`#course/coordinate-systems-transformations/homogeneous-transforms`, `quaternions-and-slerp`, `geodetic-and-ecef`) owns frame transforms, rotations, and Earth datums.<br>**Computer Graphics** (`#course/gfx/gfx-primitives-meshes`, `gfx-clipping-culling-rasterization`, `gfx-ray-tracing-fundamentals`, `gfx-scene-graphs-bvh`) owns GPU rasterization, shaders, and rendering traversal.<br>**GIS** (`#course/gis/gis-earth-models-datums-crs`, `gis-vector-raster-topology`, `gis-spatial-indexing-queries`, `gis-dems-terrain-analysis`, `gis-databases-formats-ogc`) owns CRS projections, raster DEM workflows, and operational PostGIS/OGC services.<br>**Robotics** (`#course/robotics-autonomous-systems/configuration-space`, `occupancy-mapping`, `sampling-planners`) owns kinematic chains and motion-planning loops.<br>**Computer Vision** (`#course/computer-vision-image-processing/epipolar-stereo`, `robust-alignment`) owns projective camera geometry and RANSAC; **Optimization** (`#course/optimization-operations-research/linear-solvers`) owns general high-dimensional LP solvers (Computational Geometry covers fixed-dimension randomized LP such as smallest enclosing disc). |

### 2.2 Cross-batch bridge and optional shared scenario

- **Mathematical bridge (nonblocking cross-link).** Maximum-likelihood detection of a 2D I/Q signal constellation under additive white Gaussian noise partitions $\mathbb{R}^2$ into the **Voronoi diagram** of the constellation symbols. By Voronoi–Delaunay duality, nearest-neighbor pairwise error events correspond to edges of the **Delaunay triangulation**. Both courses can reference this connection in `relevance` or `applications` without introducing a course-level prerequisite cycle.
- **Optional shared civilian case.** Authors may continue the synthetic river-basin and coastal environmental network from [Batch 3](../course-roadmap.md#batch-3-prerequisite-and-terminology-agreements) and [Batch 9](../batch-09/research.md#3-shared-common-case-a-civilian-environmental-monitoring-network-optional):
  - *Communications Engineering:* remote hydrological buoy telemetry link (RF handoff $C/N_0 \to E_b/N_0$, RRC-filtered QPSK/16-QAM, water-surface two-ray multipath mitigated by OFDM cyclic prefix, CCSDS Reed–Solomon / LDPC framing).
  - *Computational Geometry:* Constrained Delaunay Triangulation of irregular gauge/buoy sites constrained by shoreline breaklines, Voronoi catchment area weights, snap-rounded flood-polygon overlay free of sliver/self-intersection crashes, and $k$-d / range-tree station queries.

### 2.3 Shared terminology and symbol agreements

| Quantity or concept | Agreed convention | Disambiguation rule |
| --- | --- | --- |
| Information units | Base-2 logarithm gives **bits** (shannons, Sh); natural logarithm gives **nats**. | Always write the logarithm base explicitly ($\log_2$ vs. $\ln$). |
| Bandwidth and rates | $B$ = passband/complex-baseband channel bandwidth (Hz); $R_s = 1/T_s$ = symbol rate (baud, $\text{symbols/s}$); $R_b$ = net information bit rate ($\text{bit/s}$); $R_c = k/n$ = dimensionless FEC code rate. | Never use "bandwidth" for bit rate $R_b$; align with Networking's link-capacity vs. goodput distinction. |
| Noise power spectral density | $N_0$ is one-sided noise PSD ($\text{W/Hz} = \text{J}$); two-sided real-process PSD is $N_0/2$. | State one-sided $N_0$ at first use in every noise/capacity lesson. |
| Energy ratios | $E_s/N_0 = (P / R_s)/N_0$ (per modulated symbol); $E_b/N_0 = (P / R_b)/N_0$ (per net information bit), so $E_s = R_c (\log_2 M) E_b$. | Always specify whether $E_b$ is per *information* bit or per *coded* channel bit ($E_c = R_c E_b$). |
| 2D coordinate orientation | Math coordinates: $+x$ right, $+y$ **up** (CCW angle positive, $\operatorname{orient2d}(A,B,C) > 0$ is a left turn). Raw SVG/Canvas pixel coordinates: $+x$ right, $+y$ **down**. | Map geometric world coordinates through upward-$y$ scale functions (`PlotKit` `Axes` `y(val)`) so visual CCW matches positive algebraic orientation. |
| Predicates vs. constructions | A **predicate** returns a discrete sign/boolean (`-1, 0, +1`) from input coordinates; a **construction** computes new numeric coordinates (e.g., circumcenter, segment intersection point). | Cascading rounded constructions into subsequent predicates is the root cause of topological crashes (`EPICK` vs. `EPECK`). |
| Polygon validity and winding | Follow OGC SFA `06-103r4`: exterior ring CCW (positive signed area in $+y$-up frame), interior hole rings CW (negative signed area), rings simple and non-crossing. | State ring winding and boundary inclusion (open vs. closed) before computing area, point-in-polygon, or boolean overlays. |

---

## 3. Version-sensitive claims and standards register

Only **Confirmed** items may appear in lesson prose, and authors should still prefer release-independent physical and algorithmic concepts, recording dated standard issues in `Sources.jsx` or dated notes.

| Standard, library, or reference | Inspection status | Evidence | Guidance for Batch 10 authors |
| --- | --- | --- | --- |
| **ITU-R P.525-5** (approved Nov 2024), *Calculation of free-space attenuation* | **Confirmed 2026-12-07** | [ITU-R Rec. P.525](https://www.itu.int/rec/R-REC-P.525/en) | Current version in force (supersedes P.525-4 of Aug 2019). Cite P.525-5 when linking RF free-space loss to $C/N_0$. |
| **ITU-R P.676-13** (Aug 2022; editorial update Jun 2024) and **ITU-R P.838-3** (Mar 2005) | **Confirmed 2026-12-07** | [ITU-R Rec. P.676](https://www.itu.int/rec/R-REC-P.676/en), [ITU-R Rec. P.838](https://www.itu.int/rec/R-REC-P.838/en) | Current in-force gaseous and rain specific-attenuation recommendations; reference as handoff context with RF & EM. |
| **ITU Radio Regulations, Edition of 2024** (entered into force 1 Jan 2025 after WRC-23) and **ITU-R M.2160-0** (Nov 2023, IMT-2030 framework) | **Confirmed 2026-12-07** | [ITU Radio Regulations](https://www.itu.int/pub/R-REG-RR), [ITU-R Rec. M.2160](https://www.itu.int/rec/R-REC-M.2160/en) | Use RR 2024 for spectrum-allocation concepts and M.2160-0 only as high-level IMT-2030 capability context. |
| **CCSDS 131.0-B-6** (published Apr 2026), *TM Synchronization and Channel Coding*, Blue Book Issue 6 | **Confirmed 2026-12-07** | [CCSDS Issue 6 publication](https://ccsds.org/view/bluebooks/entry/4803/) | Current recommended standard (supersedes Issue 5 of Sep 2023). Public open reference for convolutional, Reed–Solomon, Turbo, and LDPC space-telemetry coding. |
| **IEEE Std 802.11-2024** (approved 26 Sep 2024, published 28 Apr 2025) and **IEEE Std 802.11be-2024** (Wi-Fi 7 / EHT; approved 26 Sep 2024, published 22 Jul 2025) | **Confirmed 2026-12-07** | [IEEE SA 802.11-2024](https://standards.ieee.org/ieee/802.11/7028/), [IEEE SA 802.11be-2024](https://standards.ieee.org/ieee/802.11be/7516/) | Both are active published IEEE standards (320 MHz channels, 4096-QAM, multi-link operation). Teach OFDM/QAM trade-offs generically; cite these editions in `Sources.jsx`. |
| **3GPP Releases 18, 19, and 20**: Rel-18 (first 5G-Advanced release) frozen 2024; Rel-20 active dual-track (5G-Advanced + 6G Study Items, Stage 3 targeted Mar 2027, ASN.1 Jun 2027); Rel-19 Dec 2025 freeze completion | Rel-18 & Rel-20 schedule **Confirmed 2026-12-07** (ETSI); Rel-19 Dec 2025 completion **Reported 2026-12-07** (trade summaries) | [3GPP Releases](https://www.3gpp.org/specifications-technologies/releases), [ETSI Mobile Releases](https://www.etsi.org/technologies/mobile/releases) | Anchor 5G NR physical-layer examples (OFDM numerology $\Delta f = 2^\mu \cdot 15\text{ kHz}$, LDPC data / Polar control) to TS 38.211 / TS 38.212 rather than release freeze dates; confirm Rel-19 dates on `3gpp.org` if cited. |
| **IEEE Std 754-2019** (published Jul 2019), *IEEE Standard for Floating-Point Arithmetic* | **Confirmed 2026-12-07** | [IEEE SA 754-2019](https://standards.ieee.org/ieee/754/6210/) | Active standard (supersedes 754-2008). Shewchuk's expansion arithmetic relies on radix-2 `binary64` exact rounding (`roundTiesToEven`) without extended-register double rounding. |
| **ISO 19107:2019** (*Spatial schema*) and **OGC Simple Feature Access Part 1 v1.2.1** (OGC `06-103r4`, May 2011 / ISO 19125-1) | **Confirmed 2026-12-07** | [ISO 19107:2019](https://www.iso.org/standard/66175.html), [OGC Simple Feature Access](https://www.ogc.org/standard/sfa/) | Active standards defining planar simple-feature validity, ring orientation, WKT/WKB, and the DE-9IM topological relation matrix. |
| **CGAL 6.x** (`6.0` Sep 2024 requiring C++17; `6.1` Oct 2025 adding 3D Constrained Triangulations and dD Fréchet Distance; `6.2` Jun 2026; `6.3-beta1` Dec 2026) | **Confirmed 2026-12-07** | [CGAL Releases](https://www.cgal.org/releases.html), [CGAL Manual](https://doc.cgal.org/latest/Manual/index.html) | Teach kernel design (`Exact_predicates_inexact_constructions_kernel` vs. `Exact_predicates_exact_constructions_kernel`) rather than pinning prose to a minor release. |
| **GEOS 3.13–3.15** (`3.13.0` Sep 2024 `RelateNG`; `3.14.0` Aug 2025 coverage cleaning; `3.15.0` Sep 2026 / `3.15.1` Nov 2026) and **Shapely 2.1** (`2.1.0` Apr 2025 – `2.1.2` Sep 2025) | **Confirmed 2026-12-07** | [libgeos.org](https://libgeos.org/usage/download/), [Shapely Release Notes](https://shapely.readthedocs.io/en/stable/release/2.x.html) | Cite OverlayNG / snap-rounding and `RelateNG` as production realizations of robust boolean overlay and DE-9IM evaluation. |
| **Qhull 2020.2 (`8.0.2`)** (released 31 Aug 2020) | **Confirmed 2026-12-07** | [qhull.org](http://www.qhull.org/) | Remains the current stable upstream Quickhull release wrapped by `scipy.spatial` (`ConvexHull`, `Delaunay`, `Voronoi`). |
| **WCAG 2.2 / ISO/IEC 40500:2025** (ISO approval announced 21 Oct 2025) | **Confirmed 2026-12-07** | [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/), [W3C WAI ISO News](https://www.w3.org/WAI/news/2025-10-21/wcag22-iso/) | Normative accessibility baseline across all Batch 10 figures, labs, and assessments (§7). |

---

## 4. Communications Engineering (`communications-engineering`)

### 4.1 Primary source inventory

| Source | Type | Inspection status | Topics supported |
| --- | --- | --- | --- |
| Gallager, *Principles of Digital Communication*, Cambridge University Press, 2008, and MIT OCW 6.450 *Principles of Digital Communications I* (Fall 2006 open lecture notes). [ocw.mit.edu](https://ocw.mit.edu/courses/6-450-principles-of-digital-communications-i-fall-2006/) | Textbook + open university course | **Confirmed 2026-12-07** | Spine Anchor 1: source coding, waveform/signal-space geometry, complex baseband, Nyquist pulse shaping, AWGN ML detection, channel capacity. |
| Tse and Viswanath, *Fundamentals of Wireless Communication*, Cambridge University Press, 2005 (author-hosted open text). [stanford.edu](https://web.stanford.edu/~dntse/wireless_book.html) | Open textbook | **Confirmed 2026-12-07** | Spine Anchor 2 (wireless): multipath fading scales, Doppler/delay spread, diversity (time, frequency, antenna), OFDM, water-filling, ergodic/outage capacity, MIMO. |
| Cover and Thomas, *Elements of Information Theory*, 2nd ed., Wiley, 2006. [wiley.com](https://www.wiley.com/en-us/Elements+of+Information+Theory%2C+2nd+Edition-p-9780471241959) | Textbook | **Confirmed 2026-12-07** (edition); chapters **Recalled, not inspected** | Spine Anchor 2 (information theory): entropy, AEP, Kraft inequality, Huffman optimality, mutual information, noisy-channel coding theorem, differential entropy, Gaussian capacity, rate-distortion. |
| MacKay, *Information Theory, Inference, and Learning Algorithms*, Cambridge University Press, 2003 (author-hosted open text). [inference.org.uk](https://www.inference.org.uk/itprnn/book.html) | Open textbook | **Confirmed 2026-12-07** | Accessible intuition for entropy, arithmetic/Lempel–Ziv compression, noisy channels, linear block codes, Tanner graphs, and sum-product LDPC decoding. |
| Lichtman, *PySDR: A Guide to SDR and DSP using Python* (open online textbook). [pysdr.org](https://pysdr.org/) | Open practical reference | **Confirmed 2026-12-07** | Practical I/Q constellations, raised-cosine / RRC pulse shaping, eye diagrams, carrier/timing recovery (Costas loop, Mueller–Müller / Gardner intuition), link budgets. |
| MIT OCW 6.02 *Introduction to EECS II: Digital Communication Systems* (Fall 2012). [ocw.mit.edu](https://ocw.mit.edu/courses/6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/) | University course | **Recalled, not inspected** | Entry-level pedagogical calibration for packetized bit streams, LTI channel ISI, syndrome/convolutional decoding, and MAC channelization. |
| Proakis and Salehi, *Digital Communications*, 5th ed., McGraw-Hill, 2008; Madhow, *Fundamentals of Digital Communication*, CUP, 2008 | Textbooks | **Recalled, not inspected** | Cross-checks for $M$-PAM/$M$-PSK/$M$-QAM/FSK error-probability expressions, synchronization loops, and equalization. |
| Shannon, "A Mathematical Theory of Communication", *Bell System Technical Journal* 27(3–4), 1948 | Seminal paper | **Recalled, not inspected** | Historical and conceptual foundation for source-channel separation, entropy, and capacity. |
| CCSDS 131.0-B-6 (*TM Synchronization and Channel Coding*, Apr 2026), ITU-R P.525-5 (Nov 2024), IEEE Std 802.11-2024 / 802.11be-2024 | Open / industry standards | **Confirmed 2026-12-07** | Concrete engineering parameters for frame sync markers, RS/convolutional/LDPC code rates, free-space attenuation handoff, and modern OFDM/QAM profiles. |

**Coverage map alignment.** Construct the course plan's coverage map against **Gallager / MIT 6.450** + **Cover & Thomas / MacKay** for information theory and baseband modulation/coding, and **Tse & Viswanath** + **MIT 6.02 / PySDR** for wireless channels, synchronization, and multicarrier links.

### 4.2 Recommended curriculum architecture and labs

Follow the Sensors & Aerospace sequence ([`docs/batch-09/lesson-flow.md`](../batch-09/lesson-flow.md)): open every unit with an explanation-only reading (`intro: true`, `questions: []`), add explicit math bridges before complex baseband and parity-check/trellis algebra, and target **3 groups, 7 units, ~25–28 lessons**:

1. **Group 1 — Foundations: Information and Compression**
   - *Unit 1: Measuring information and compressing sources.* Opening reading (`what-makes-a-message-informative`) $\to$ surprise, entropy $H(X)$, joint/conditional entropy, and KL divergence $\to$ prefix codes, Kraft–McMillan inequality, and Huffman coding $\to$ universal dictionary compression (LZ77/LZ78 intuition) and rate-distortion framing.
   - *Unit 2: Noisy channels and fundamental limits.* Opening reading (`why-noise-sets-a-rate-limit`, not an error floor) $\to$ discrete memoryless channels (BSC, BEC) and mutual information $I(X;Y)$ $\to$ Shannon's channel coding theorem and source-channel separation $\to$ continuous AWGN capacity $C = B\log_2(1 + P/(N_0 B))$ and the power-bandwidth trade-off ($E_b/N_0 \ge -1.59\text{ dB}$).
2. **Group 2 — Physical Layer: Waveforms, Signal Space, and Synchronization**
   - *Unit 3: Signal space and digital modulation.* Opening reading (`turning-bits-into-waveforms`) $\to$ *Bridge:* passband-to-complex-baseband I/Q equivalence (linking DSP and RF) $\to$ orthonormal basis, Gram–Schmidt intuition, and Voronoi ML/MAP decision regions $\to$ BPSK, QPSK, $M$-PSK, Gray-coded square $M$-QAM, and orthogonal FSK ($E_b/N_0$ vs. $E_s/N_0$, union bounds).
   - *Unit 4: Bandlimited channels, pulse shaping, and synchronization.* Opening reading (`why-pulses-smear-into-neighbours`) $\to$ matched filtering and SNR maximization $\to$ Nyquist zero-ISI criterion, raised-cosine / root-raised-cosine split, and eye diagrams $\to$ carrier phase/frequency offset (Costas loop intuition), symbol timing recovery, and frame synchronization markers.
3. **Group 3 — Coding, Fading Links, and System Trade-offs**
   - *Unit 5: Error-control coding.* Opening reading (`structured-redundancy-beats-repetition`) $\to$ *Bridge:* modulo-2 vector spaces and parity-check matrices $\to$ linear block codes, Hamming distance, syndrome decoding, and cyclic/CRC/Reed–Solomon burst protection $\to$ convolutional codes and Viterbi hard vs. soft-decision trellis decoding $\to$ modern capacity-approaching codes (Turbo interleaving, LDPC Tanner graphs/belief propagation, Polar channel polarization; conceptual and architectural trade-offs).
   - *Unit 6: Multipath fading and multicarrier wireless.* Opening reading (`when-echoes-add-and-cancel`) $\to$ delay spread, coherence bandwidth, Doppler spread, coherence time, and Rayleigh/Rician envelopes $\to$ outage vs. ergodic capacity and time/frequency/spatial diversity (MRC) $\to$ OFDM subcarriers, cyclic prefix sizing, water-filling, PAPR, and $2\times 2$ MIMO spatial multiplexing intuition.
   - *Unit 7: End-to-end link design and assurance.* Opening reading (`from-rf-power-to-verified-bits`) $\to$ RF-to-modem ledger ($C/N_0 \to E_b/N_0$, coding gain, implementation margin, adaptive modulation and coding, HARQ boundary with Networking) $\to$ *Capstone:* coastal buoy / satellite telemetry physical-layer trade study.

**Candidate pure-JS labs (using `PlotKit`):**
- `entropy-huffman`: source probability sliders $\to$ $H(X)$, expected codeword length $\bar{L}$, redundancy $\bar{L} - H(X)$, and prefix tree table.
- `shannon-plane`: bandwidth $B$, received power $P$, and $N_0$ $\to$ spectral efficiency $\eta = C/B$ vs. $E_b/N_0$ plane showing the $-1.59\text{ dB}$ asymptote, power-limited vs. bandwidth-limited regimes, and practical modulation+coding operating points.
- `constellation-awgn`: square `Axes` I/Q scatter + Voronoi decision boundaries for BPSK, QPSK, 16-QAM, and 64-QAM with adjustable $E_b/N_0$ and carrier phase rotation $\Delta\phi$, reporting analytic vs. deterministic-seed sample SER/BER.
- `pulse-eye`: roll-off $\alpha \in [0, 1]$ and timing offset $\tau/T_s$ $\to$ RRC impulse/frequency response and overlaid multi-trace eye diagram opening.
- `ofdm-multipath`: two-path delay $\tau_{\max}$, cyclic prefix length $N_{\mathrm{cp}}$, and subcarrier SNR profile $\to$ ISI/ICI leakage when $N_{\mathrm{cp}} < L-1$, CP rate/energy loss, and water-filling power allocation.
- `coding-gain`: compare uncoded BPSK, Hamming $(7,4)$ hard decoding, and rate-$1/2$ convolutional soft vs. hard Viterbi decoding on a short reproducible noisy frame and analytic BER curve.

**Excluded and deferred boundaries:**
- *Excluded (titles only):* Electronic warfare and intentional jamming design · Signals intelligence interception and non-cooperative exploitation.
- *Deferred:* Multi-user network information theory proofs (interference alignment, dirty-paper coding); full algebraic finite-field Berlekamp–Massey decoder derivation; transistor-level RF front-end nonlinearity (DPD); L2+ MAC state machines and routing (owned by Computer Networking).

---

## 5. Computational Geometry (`computational-geometry`)

### 5.1 Primary source inventory

| Source | Type | Inspection status | Topics supported |
| --- | --- | --- | --- |
| de Berg, Cheong, van Kreveld, and Overmars, *Computational Geometry: Algorithms and Applications*, 3rd ed., Springer, 2008 (DOI `10.1007/978-3-540-77974-2`). [compgeom.org](https://www.compgeom.org/) | Canonical textbook | **Confirmed 2026-12-07** | Spine Anchor 1: convex hulls (ch. 1, 11), plane-sweep segment intersection & DCEL overlay (ch. 2), polygon triangulation (ch. 3), randomized LP (ch. 4), orthogonal range trees & $k$-d trees (ch. 5), trapezoidal point location (ch. 6), Voronoi (ch. 7), Delaunay (ch. 9), interval/segment trees (ch. 10), Minkowski sums & visibility graphs (ch. 13, 15). |
| Mount, *CMSC 754: Computational Geometry* Lecture Notes, University of Maryland (open full PDF). [cs.umd.edu](https://www.cs.umd.edu/~mount/754/) | Open university coursebook | **Confirmed 2026-12-07** | Spine Anchor 2: convex hulls, plane sweep, DCEL subdivisions, triangulation, randomized incremental analysis (backwards analysis), point location, Voronoi/Delaunay, geometric approximation and WSPD/proximity intuition. |
| O'Rourke, *Computational Geometry in C*, 2nd ed., Cambridge University Press, 1998; Devadoss and O'Rourke, *Discrete and Computational Geometry*, Princeton University Press, 2011 | Textbooks | **Recalled, not inspected** | Concrete degeneracy handling (collinear vertices, overlapping segments), signed area/volume formulas, ear-clipping vs. monotone triangulation, Jordan curve point-in-polygon. |
| Shewchuk, "Adaptive Precision Floating-Point Arithmetic and Fast Robust Geometric Predicates", *Discrete & Computational Geometry* 18(3), 305–363, 1997, and Quake Robust Predicates page. [cs.cmu.edu](https://www.cs.cmu.edu/~quake/robust.html) | Seminal paper + open reference code | **Confirmed 2026-12-07** | Exact floating-point expansions (`Two-Sum`, `Two-Product`), multistage adaptive `orient2d`/`orient3d`/`incircle`/`insphere` error bounds, IEEE 754 requirements. |
| Kettner, Mehlhorn, Pion, Schirra, and Yap, "Classroom examples of robustness problems in geometric computations", *Computational Geometry: Theory and Applications* 40(1), 61–78, 2008 | Peer-reviewed paper | **Recalled, not inspected** | Reproducible IEEE 754 failure modes in `orient2d`, non-transitive orientation cycles, and incremental convex-hull topological corruption. |
| Edelsbrunner and Mücke, "Simulation of Simplicity: A Technique to Cope with Degenerate Cases in Geometric Algorithms", *ACM Trans. Graph.* 9(1), 66–104, 1990 | Seminal paper | **Recalled, not inspected** | Symbolic $\varepsilon$-perturbation for consistent tie-breaking without altering non-degenerate predicate signs; caveats when degenerate features must be reported explicitly. |
| Barber, Dobkin, and Huhdanpaa, "The Quickhull Algorithm for Convex Hulls", *ACM TOMS* 22(4), 469–483, 1996, and [qhull.org](http://www.qhull.org/) | Paper + software docs | **Confirmed 2026-12-07** | Practical higher-dimensional convex hull and lifting-map Delaunay/Voronoi duality ($z = x^2 + y^2$). |
| CGAL 6.x Documentation (*2D and 3D Linear Geometry Kernel*, *2D Triangulations*, *2D Arrangements*), [doc.cgal.org](https://doc.cgal.org/latest/Manual/index.html), and GEOS Documentation (`OverlayNG`, `RelateNG`), [libgeos.org](https://libgeos.org/) | Library manuals | **Confirmed 2026-12-07** | Exact Predicates Inexact Constructions (`EPICK`) vs. Exact Constructions (`EPECK`), snap-rounding, and polygon validity repair. |
| IEEE Std 754-2019, ISO 19107:2019, and OGC Simple Feature Access v1.2.1 (`06-103r4`) | Standards | **Confirmed 2026-12-07** | Binary floating-point rounding guarantees, simple-feature topological validity, and DE-9IM predicates. |

**Coverage map alignment.** Build the course plan's coverage map against **de Berg et al. (3rd ed.)** + **Mount (CMSC 754)**, adding a dedicated foundational **Robustness & Predicates** unit anchored by **Shewchuk (1997)**, **Kettner et al. (2008)**, and **CGAL Kernel documentation**.

### 5.2 Recommended curriculum architecture and labs

Target **3 groups, 7 units, ~24–27 lessons**, opening every unit with an explanation-only `intro: true` reading and placing bridges before error-free floating-point transformations and pointer-based DCEL traversal:

1. **Group 1 — Foundations: Predicates, Robustness, and Convexity**
   - *Unit 1: Geometric primitives and numerical robustness.* Opening reading (`why-geometry-code-crashes-on-nearly-flat-triangles`) $\to$ points, vectors, signed area, and `orient2d`/`orient3d` determinants $\to$ *Bridge:* IEEE 754 cancellation, why `abs(det) < eps` breaks transitivity, and predicates vs. constructions (`EPICK` vs. `EPECK`) $\to$ interval filters, Shewchuk adaptive expansions (`Two-Sum` / `Two-Product` intuition), and symbolic perturbation (Simulation of Simplicity) vs. explicit degeneracy branches.
   - *Unit 2: Convex hulls and output sensitivity.* Opening reading (`wrapping-a-point-cloud`) $\to$ Andrew's monotone chain and Graham scan ($O(n\log n)$ sorting lower bound) $\to$ Jarvis march ($O(nh)$), Quickhull, and output-sensitive Chan's algorithm ($O(n\log h)$) $\to$ 3D convex hulls and paraboloid lifting preview ($z = x^2 + y^2$).
2. **Group 2 — Planar Arrangements, Polygons, and Triangulations**
   - *Unit 3: Plane sweep and planar subdivisions.* Opening reading (`turning-a-2d-problem-into-a-moving-1d-slice`) $\to$ segment intersection tests (proper vs. endpoint/collinear overlap) and Bentley–Ottmann plane sweep ($O((n+k)\log n)$) $\to$ *Bridge:* Doubly Connected Edge List (DCEL / half-edge twin-next-prev invariants) and Euler's planar graph relation $\to$ boolean polygon overlay, OGC validity / DE-9IM predicates, and snap-rounding for finite precision.
   - *Unit 4: Polygons and triangulation.* Opening reading (`breaking-complex-shapes-into-triangles`) $\to$ point-in-polygon (winding number vs. ray-casting boundary rules) and signed shoelace area $\to$ partitioning a simple polygon into $y$-monotone pieces and linear-time stack triangulation $\to$ art gallery theorem ($\lfloor n/3 \rfloor$ guards) and mesh topological validity.
   - *Unit 5: Voronoi diagrams and Delaunay triangulations.* Opening reading (`nearest-neighbours-and-well-shaped-triangles`) $\to$ Voronoi cells, bisectors, and $O(n)$ vertex/edge bounds $\to$ Delaunay empty-circle property, `incircle` predicate, angle maximization, and Lawson edge flips $\to$ randomized incremental / Bowyer–Watson construction and Constrained Delaunay Triangulation (CDT) for domain breaklines.
3. **Group 3 — Spatial Search, Proximity, and Engineering Applications**
   - *Unit 6: Spatial indexing and geometric queries.* Opening reading (`finding-what-is-nearby-without-scanning-everything`) $\to$ $k$-d trees (construction, orthogonal range and nearest-neighbor pruning) $\to$ orthogonal range trees ($O(\log^2 n + k)$ and fractional cascading intuition) and interval/segment trees $\to$ planar point location (trapezoidal maps and randomized DAGs, expected $O(\log n)$ query) and R-tree / BVH query trade-offs (linking Graphics and GIS).
   - *Unit 7: Proximity, simplification, and geometric decisions.* Opening reading (`comparing-shapes-and-clearing-obstacles`) $\to$ divide-and-conquer / sweep closest pair, Hausdorff vs. discrete Fréchet curve distance, and topologically safe polyline simplification (Douglas–Peucker vs. self-intersection) $\to$ fixed-dimension randomized LP (smallest enclosing circle) and polygonal Minkowski sums for 2D collision clearance $\to$ *Capstone:* robust hydrographic basin meshing, catchment overlay, and spatial query audit.

**Candidate pure-JS labs (using `PlotKit`):**
- `predicate-robustness`: inspect naive `float64` `orient2d` vs. exact expansion/BigInt-scaled sign across a $64\times 64$ ULP neighborhood around a near-collinear line (visualizing the pixelated sign-reversal/zero band as a `Raster` and demonstrating a hull failure fixed by an adaptive filter).
- `sweep-segments`: deterministic step-by-step Bentley–Ottmann sweep-line scrubber (`Step` slider + buttons) showing event queue, active sweep-line status order, neighbor swaps, and discovered intersections.
- `polygon-dcel`: interactive $y$-monotone vertex classification (start, split, end, merge, regular), helper diagonals, DCEL face/half-edge counts, and OGC ring-validity / winding-number probe.
- `voronoi-delaunay`: square `Axes` dual Voronoi + Delaunay view with empty circumcircle overlay, `incircle` determinant readout, toggleable cocircular grid degeneracy, and non-Delaunay vs. flipped-Delaunay minimum-angle comparison.
- `spatial-query`: compare $k$-d tree vs. uniform grid vs. brute-force range and nearest-neighbor search on clustered vs. uniform station sets, reporting visited node count and pruned bounding boxes.

**Excluded and deferred boundaries:**
- *Excluded (titles only):* Munitions terrain-following and weapon-guidance path planning.
- *Deferred:* Persistent data structures in full pointer detail; high-dimensional polytope volume estimation (MCMC); differential geometry / discrete exterior calculus on curved 3D manifolds; GPU shader ray-triangle intersection kernels (owned by Computer Graphics); geodetic ellipsoid geodesic solvers (owned by Coordinate Systems and GIS).

---

## 6. High-risk formula examples and verified numerical witnesses

Authors and independent reviewers must check every lesson equation, worked example, scored key, and lab model against these high-risk conventions. All seven witnesses below were verified independently in Python 3.12 (`math`, `decimal.Decimal`) and Node.js 26.14 (`Number` IEEE 754 `binary64`).

### 6.1 Communications Engineering formulas

1. **Complex/passband vs. real-baseband AWGN capacity and the $-1.59\text{ dB}$ limit**
   - *Formula:* For a passband (or complex baseband) channel of bandwidth $B\text{ Hz}$, average received signal power $P\text{ W}$, and one-sided AWGN power spectral density $N_0\text{ W/Hz}$,
     $$C = B \log_2\!\left(1 + \frac{P}{N_0 B}\right) = B \log_2\!\left(1 + \eta \frac{E_b}{N_0}\right)\quad [\text{bit/s}], \qquad \eta = \frac{C}{B} \implies \frac{E_b}{N_0} = \frac{2^\eta - 1}{\eta}.$$
   - *Pitfall:* Applying the single-real-dimension discrete formula $\frac{1}{2}\log_2(1+\mathrm{SNR})$ directly to $B$ without multiplying by $2B$ real degrees of freedom per second introduces a spurious factor of $\frac{1}{2}$. Also distinguish $\eta \to 0$ ($\lim_{\eta\to 0} \frac{2^\eta - 1}{\eta} = \ln 2$) from $\eta = 1\text{ bit/s/Hz}$ ($E_b/N_0 = 1 = 0\text{ dB}$).
   - *Verified witness:* $(E_b/N_0)_{\min} = \ln 2 \approx 0.693147$ ($-1.5917\text{ dB}$). For $B = 20\text{ MHz}$ and $\mathrm{SNR} = P/(N_0 B) = 15\text{ dB}$ ($10^{1.5} \approx 31.6228$), $C = 20\times 10^6 \log_2(32.6228) = \mathbf{100.5562\text{ Mbit/s}}$, $\eta = \mathbf{5.0278\text{ bit/s/Hz}}$, and minimum required $E_b/N_0$ at capacity is $31.6228 / 5.0278 = 6.2896$ ($\mathbf{7.9862\text{ dB}}$).

2. **Gaussian tail $Q(x)$ vs. $\operatorname{erfc}(x)$ and coherent BPSK / QPSK / square $M$-QAM error rates**
   - *Formula:*
     $$Q(x) = \frac{1}{\sqrt{2\pi}}\int_x^\infty e^{-t^2/2}\,dt = \frac{1}{2}\operatorname{erfc}\!\left(\frac{x}{\sqrt{2}}\right).$$
     For coherent BPSK and Gray-coded QPSK ($E_s = 2E_b$), exact bit error probability is $P_b = Q\!\left(\sqrt{2E_b/N_0}\right)$, and exact QPSK symbol error probability is $P_s = 2Q\!\left(\sqrt{2E_b/N_0}\right) - Q^2\!\left(\sqrt{2E_b/N_0}\right)$. For square $M$-QAM ($M = 4^m$, $E_s = (\log_2 M) E_b$), exact symbol error probability is
     $$P_s = 1 - \left(1 - P_{\sqrt{M}}\right)^2, \qquad P_{\sqrt{M}} = 2\!\left(1 - \frac{1}{\sqrt{M}}\right) Q\!\left(\sqrt{\frac{3}{M - 1}\frac{E_s}{N_0}}\right),$$
     with high-SNR Gray-coded approximation $P_b \approx P_s / \log_2 M$.
   - *Pitfall:* Omitting $1/\sqrt{2}$ inside $\operatorname{erfc}$ squares the exponential decay ($e^{-x^2}$ instead of $e^{-x^2/2}$), understating BER by four orders of magnitude at $10\text{ dB}$! Also never drop the $-Q^2$ term in 2D symbol error at low SNR, and state that $P_b \approx P_s / \log_2 M$ is a nearest-neighbor Gray approximation rather than an exact identity at low SNR.
   - *Verified witness (at $E_b/N_0 = 10\text{ dB}$, linear $10$):* BPSK/QPSK $P_b = Q(\sqrt{20}) = \mathbf{3.8721\times 10^{-6}}$ (whereas the buggy $\frac{1}{2}\operatorname{erfc}(\sqrt{20})$ gives $1.2698\times 10^{-10}$); QPSK $P_s = \mathbf{7.7442\times 10^{-6}}$. For 16-QAM at the same $E_b/N_0 = 10\text{ dB}$ ($E_s/N_0 = 40 = 16.0206\text{ dB}$), $P_4 = \frac{3}{2}Q(\sqrt{8}) = 3.5083\times 10^{-3}$, exact $P_s = \mathbf{7.0043\times 10^{-3}}$, and Gray high-SNR approximation $P_b \approx \mathbf{1.7511\times 10^{-3}}$.

3. **RF-to-modem $C/N_0 \to E_b/N_0$ conversion and passband vs. baseband Nyquist bandwidth**
   - *Formula:*
     $$\left(\frac{E_b}{N_0}\right)_{\text{dB}} = \left(\frac{C}{N_0}\right)_{\text{dB-Hz}} - 10\log_{10}\!\left(\frac{R_b}{1\text{ bit/s}}\right), \qquad B_{\text{passband}} = (1 + \alpha) R_s, \qquad B_{\text{baseband, 1-sided}} = \frac{1 + \alpha}{2} R_s,$$
     for raised-cosine roll-off $\alpha \in [0, 1]$.
   - *Pitfall:* Confusing passband QAM/PSK occupied RF bandwidth $(1+\alpha)R_s$ with one-sided baseband PAM bandwidth $\frac{1+\alpha}{2}R_s$ introduces a $2\times$ spectral-efficiency error.
   - *Verified witness:* With $C/N_0 = 76.0\text{ dB-Hz}$ and uncoded QPSK at $R_s = 4\text{ Mbaud}$ ($R_b = 8\text{ Mbit/s}$, $10\log_{10}(8\times 10^6) = 69.0309\text{ dB-Hz}$) with $\alpha = 0.25$: $E_b/N_0 = \mathbf{6.9691\text{ dB}}$, $B_{\text{passband}} = \mathbf{5.00\text{ MHz}}$, and $B_{\text{baseband, 1-sided}} = \mathbf{2.50\text{ MHz}}$.

4. **OFDM cyclic prefix ISI condition and dual rate/energy penalty**
   - *Formula:* For an $N$-subcarrier OFDM block and an $L$-tap discrete channel impulse response (delay spread $\tau_{\max} = (L-1)T_{\text{sample}}$), ISI/ICI-free circular convolution requires $N_{\text{cp}} \ge L - 1$. The cyclic prefix reduces useful symbol efficiency to $\eta_{\text{cp}} = \frac{N}{N + N_{\text{cp}}}$ and imposes a transmitted-energy overhead of $\Delta_{\text{cp}} = 10\log_{10}\!\left(\frac{N + N_{\text{cp}}}{N}\right)\text{ dB}$ when total transmit power is constant.
   - *Verified witness:* For $N = 64$ and $N_{\text{cp}} = 16$, $\eta_{\text{cp}} = 64/80 = \mathbf{0.8000}$ ($20\%$ overhead) and $\Delta_{\text{cp}} = 10\log_{10}(1.25) = \mathbf{0.9691\text{ dB}}$.

### 6.2 Computational Geometry formulas

5. **2D orientation determinant (`orient2d`) — frame handedness and IEEE 754 `binary64` sign-reversal witness**
   - *Formula:* In a right-handed Cartesian frame ($+x$ right, $+y$ **up**),
     $$\operatorname{orient2d}(A, B, C) = (A_x - C_x)(B_y - C_y) - (A_y - C_y)(B_x - C_x) = 2 \cdot \operatorname{SignedArea}(\triangle ABC).$$
     $\operatorname{orient2d}(A, B, C) > 0$ means $A \to B \to C$ turns **counter-clockwise (left)**; $< 0$ means **clockwise (right)**; $= 0$ means collinear.
   - *Pitfall 1 (SVG y-down flip):* In raw SVG coordinates ($+y$ down), positive $\operatorname{orient2d}$ appears clockwise on screen unless $y$ is mapped upward (`PlotKit` `Axes`).
   - *Pitfall 2 (Catastrophic cancellation and epsilon failure):* In IEEE 754 `binary64` (`Number` in JS), rounding in $(A - C)$ and $(B - C)$ before cross-multiplication can **reverse the strict sign** with a residual larger than naive thresholds like $10^{-15}$.
   - *Verified witness (reproducible in Node.js and Python):* Let $u = 2^{-53}$, $A = (12, 12)$, $B = (24, 24)$, and $C = (0.5 + 41u,\; 0.5 + 48u)$ (all three points are exact `binary64` values). Algebraically, $(12 - C_x)(24 - C_y) - (12 - C_y)(24 - C_x) = 12(C_y - C_x) = 12 \times 7u = 84\cdot 2^{-53} = \mathbf{+9.325873406851315\times 10^{-15}} > 0$ (strictly CCW). Evaluating `(A[0]-C[0])*(B[1]-C[1]) - (A[1]-C[1])*(B[0]-C[0])` in IEEE 754 `binary64` returns **`-5.684341886080802e-14`** ($< 0$, strictly CW—wrong sign and $6.1\times$ larger magnitude than the true value!).

6. **Delaunay `incircle` determinant — CCW vertex-ordering invariant and cocircular degeneracy**
   - *Formula:*
     $$\operatorname{incircle}(A, B, C, D) = \det \begin{bmatrix} A_x - D_x & A_y - D_y & (A_x - D_x)^2 + (A_y - D_y)^2 \\ B_x - D_x & B_y - D_y & (B_x - D_x)^2 + (B_y - D_y)^2 \\ C_x - D_x & C_y - D_y & (C_x - D_x)^2 + (C_y - D_y)^2 \end{bmatrix}.$$
   - *Pitfall:* $\operatorname{incircle}(A,B,C,D) > 0$ indicates $D$ lies strictly inside $\operatorname{circumcircle}(\triangle ABC)$ **if and only if $\operatorname{orient2d}(A,B,C) > 0$ (CCW)**. Reversing triangle orientation to CW negates the determinant! Furthermore, regular Cartesian grids contain ubiquitous four-point cocircular squares ($\operatorname{incircle} = 0$) where inconsistent floating-point rounding causes infinite edge-flipping loops unless diagonal tie-breaking is deterministic.
   - *Verified witness:* For $A = (0,0)$, $B = (2,0)$, $C = (0,2)$ ($\operatorname{orient2d}(A,B,C) = +4$, circumcenter $(1,1)$, radius $\sqrt{2}$): at $D_{\text{in}} = (1, 0.5)$, $\operatorname{incircle}(A,B,C,D_{\text{in}}) = \mathbf{+7.0}$, whereas CW-ordered $\operatorname{incircle}(A,C,B,D_{\text{in}}) = \mathbf{-7.0}$; at cocircular $D_{\text{on}} = (2,2)$, $\operatorname{incircle}(A,B,C,D_{\text{on}}) = \mathbf{0.0}$.

7. **Planar triangulation Euler counts (hull-boundary dependence) and OGC signed polygon area**
   - *Formula:* For $n \ge 3$ points in the plane (not all collinear) whose convex hull has $h$ boundary vertices and no interior point degeneracies, every triangulation of the point set has exact bounded triangle count $T$ and edge count $E$:
     $$T = 2n - 2 - h, \qquad E = 3n - 3 - h.$$
     For a simple closed polygon ring $(x_0,y_0),\dots,(x_{m-1},y_{m-1})$ with $(x_m,y_m)=(x_0,y_0)$, signed shoelace area is $A_{\text{signed}} = \frac{1}{2}\sum_{i=0}^{m-1} (x_i y_{i+1} - x_{i+1} y_i)$.
   - *Pitfall:* Stating "$2n - 6$ triangles" (which holds only when $h = 4$, or $2(n-2)$ only for triangulating an $n$-gon without interior vertices, i.e., $n - 2$ triangles!) is a classic off-by-$h$ error. For shoelace area, self-intersecting "bowtie" rings cancel opposite-signed loops rather than reporting enclosed geometric area.
   - *Verified witness:* For $n = 5$ points forming a square ($h = 4$) plus $1$ interior point, $T = 2(5) - 2 - 4 = \mathbf{4}$ triangles and $E = 3(5) - 3 - 4 = \mathbf{8}$ edges. Moving one hull corner inside a triangle of the remaining three ($n = 5, h = 3$) yields $T = \mathbf{5}$ triangles and $E = \mathbf{9}$ edges.

---

## 7. Reusable Fieldbook lab UI guidance across Batch 10

Every Batch 10 figure and lab must reuse [`StaticFigure.jsx`](../../src/components/StaticFigure.jsx), [`LabCard.jsx`](../../src/app/LabCard.jsx), [`PlotKit.jsx`](../../src/components/lab/PlotKit.jsx), and [`theme.css`](../../src/styles/theme.css), and pass the automated gates in [`course-experience.js`](../../browser/fixtures/course-experience.js) and [`batch-9-courses.spec.js`](../../browser/batch-9-courses.spec.js) across Chromium and WebKit.

### 7.1 Narrow 320 px layout and 200% text scaling (WCAG 2.2 SC 1.4.4, SC 1.4.10)

- **Zero horizontal page overflow (`scrollWidth === 320`).** Wrap custom lab root containers in `.extra-lab` (`display: grid; gap: 14px; min-width: 0`) and set `min-width: 0` on every CSS grid/flex child. For custom `<select>` or toggle rows, use `grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr))` (never fixed pixel column tracks wider than `140px`).
- **Aspect-true vs. responsive `Axes`.**
  - Use `<Axes square ...>` (`max-width: 410px`, `1:1` plot box `[52..260] × [22..230]`, `9.5px` mono ticks on narrow screens) whenever **geometric angles, distances, Voronoi bisectors, Delaunay circumcircles, or I/Q constellation circles** are shown; a non-square stretched viewBox turns circles into ellipses and visually falsifies orthogonality and empty-circle tests.
  - Use `<Axes responsive ...>` (`ResizeObserver` switching to `compact-axes` below `500px` with `compactXTicks` and `15px` mono ticks) for 1D functional curves (BER waterfalls, pulse spectra, eye diagrams, sweep-time cost curves). Supply `compactXTicks` explicitly when `xTicks` has more than 5 labels or negative/decimal numbers (e.g., `-1.59 dB`, `10⁻⁶`).
- **Touch targets and iOS zoom prevention (SC 2.5.8).** Give custom `<select>`, `<input>`, and checkbox wrappers `min-height: 2.75rem` (`44px`) and `font-size: max(1rem, 16px)` on mobile so WebKit/iOS never auto-zooms on focus.
- **Boundary and 200% zoom resilience.** Playwright sets `document.documentElement.style.fontSize = '200%'` and presses `Home` and `End` on every `slider`, asserting `scrollWidth === width` and checking all `.lab-metrics` against `/\b(?:NaN|Infinity|undefined)\b/`. Guard zero denominators and log singularities in pure-JS models (e.g., $\alpha = 0$ sinc `0/0` removable singularity in raised-cosine taps, $\eta \to 0$ in $(2^\eta - 1)/\eta$, or $\log_{10}(0)$ when $P_b$ underflows `binary64`—report `"< 10⁻¹⁵"` rather than `-Infinity dB` or `NaN`). Use `overflow-wrap: anywhere` and `tabular-nums` (built into `PlotKit` `Metrics`).

### 7.2 Light / dark theme parity and verified token contrast (SC 1.4.1, SC 1.4.3, SC 1.4.11)

Fieldbook renders **Field Paper** (`:root`, `--plot: #f7f5ef`, `--surface-muted: #efece4`) and **Blueprint Dark** (`html[data-theme="dark"]`, `--plot: #0c1628`, `--surface-muted: #16233b`). Direct luminance calculation across [`theme.css`](../../src/styles/theme.css) establishes a critical authoring rule:

| Token | Field Paper (`light`) vs. `--plot` | Blueprint Dark (`dark`) vs. `--plot` | Permitted role under WCAG 2.2 AA |
| --- | ---: | ---: | --- |
| `--text` (`#171a1f` / `#e8eef7`) | **16.00 : 1** | **15.51 : 1** | Normal & small text, primary SVG annotations (passes SC 1.4.3 $\ge 4.5:1$) |
| `--muted` (`#4e5663` / `#94a3b8`) | **6.79 : 1** | **7.05 : 1** | Secondary text, tick labels, captions (passes SC 1.4.3 $\ge 4.5:1$) |
| `--chart-secondary` / `color.teal` | **4.97 : 1** | **9.83 : 1** | Series strokes, fills, and large/bold callouts ($\ge 4.5:1$ on `--plot` and `4.59:1` on `--surface-muted`) |
| `--chart-blue` / `color.blue` | **6.66 : 1** | **7.58 : 1** | Third series stroke/fill and text callouts ($\ge 4.5:1$ in both themes) |
| `--chart-primary` / `color.lime` (`#d84b12` / `#ffab76`) | **3.90 : 1** | **9.77 : 1** | **Graphical marks, curves, and strokes ONLY** (passes SC 1.4.11 $\ge 3:1$; **fails** SC 1.4.3 $4.5:1$ for normal text in light theme!) |
| `--chart-warning` / `color.amber` (`#a86c00` / `#f6bd41`) | **4.00 : 1** | **10.57 : 1** | **Threshold lines, highlights, and strokes ONLY** (passes SC 1.4.11 $\ge 3:1$; **fails** SC 1.4.3 $4.5:1$ for normal text in light theme!) |
| `--chart-axis` (`#858d96` / `#667686`) | **3.08 : 1** | **3.88 : 1** | Axis spines and non-text graphical boundaries only (`2.85:1` on light `--surface-muted`) |

- **SVG text rule:** Never set `fill={color.lime}` or `fill={color.amber}` on small SVG `<text>` inside `Axes` or `StaticFigure`; `axe-core` or contrast audits will flag light theme. Fill SVG labels with `var(--text)` or `var(--muted)`, add a halo (`paintOrder="stroke" stroke="var(--chart-halo)" strokeWidth="3"`), and tie labels to series via `PlotKit` `Legend` plus distinct geometry.
- **Non-color redundancy (SC 1.4.1):** Pair every color distinction with shape or stroke style—for example, solid line vs. dashed `strokeDasharray="5 3"` for uncoded vs. coded BER curves; circles vs. diamonds/squares for in-range vs. pruned $k$-d tree points or transmitted vs. hard-decided constellation symbols; hatched or dashed circumcircle overlays for `incircle > 0` violations.
- **Canvas rasters (`PlotKit` `Raster`):** `Raster` frames raw RGB arrays inside dark `--raster-bg` (`#0e1719` / `#0c1416`) in both themes. Use perceptually uniform, color-vision-deficiency-safe ramps (e.g., Cividis/Viridis-like dark-navy $\to$ teal $\to$ warm-gold stops, avoiding red-green rainbow/jet) and pair every `Raster` with `Colorbar` and explicit text/metric summaries.

### 7.3 Keyboard operation, focus visibility, and reset contract (SC 2.1.1, SC 2.4.7, SC 2.4.11)

- **No pointer-only SVG interactions.** If a geometry or constellation lab allows dragging a query point, test vertex $D$, or frequency/time brush on an SVG stage (via `setPointerCapture` + `getScreenCTM().inverse()` as in [`LinkedLab.jsx`](../../src/courses/data-visualization-analysis/labs/LinkedLab.jsx)), it **must** expose synchronized keyboard controls (`Slider`s for $x$/$y$ or step index, `<select>` for preset scenarios including degenerate/boundary cases, and `<button type="button">` for clear/step) that achieve the exact same state transitions. Set `touch-action: pan-y` on horizontal drag overlays so mobile vertical page scrolling never traps the learner.
- **Prevent sticky-tab focus occlusion at 320 px (SC 2.4.11).** Batch 9 uncovered a focus bug where tabbing into a lab input at 320 px scrolled the focused control underneath sticky `.lesson-tabs`. Apply
  ```css
  scroll-margin-block: calc(var(--workspace-bar-height, 0px) + var(--lesson-tabs-height, 44px) + 12px) 12px;
  ```
  to every custom `<input>`, `<select>`, `spinbutton`, and interactive button inside course lab stylesheets (matching [`src/courses/secure-software-engineering/labs/labs.css`](../../src/courses/secure-software-engineering/labs/labs.css)).
- **Clean local state reset.** `LabCard` implements Reset by incrementing `key={revision}` on the lazy lab `Component`. Keep all interactive parameters in component-local `useState` initialized from `labOptions` props (never module-global mutable state or uncleaned timers) so pressing `Enter` on `Reset lab parameters` deterministically restores initial slider/select values and clears any active drag/step state.

### 7.4 Reduced motion (`prefers-reduced-motion: reduce`, SC 2.2.2, SC 2.3.3)

- **Deterministic scrubbers over auto-animation.** Playwright runs every course and boundary suite with `emulateMedia({ reducedMotion: 'reduce' })`. Never require a `requestAnimationFrame` or `setInterval` loop to observe a wave phase, Costas carrier lock, eye-diagram trace accumulation, or Bentley–Ottmann sweep-line event.
- **Parameterize time and algorithm step directly.** Represent time/phase $\omega t$, symbol index, or algorithm step $k \in [0, K]$ as a primary `Slider` (or `Previous step` / `Next step` buttons). If an optional `Play` button is added for desktop exploration, check `window.matchMedia('(prefers-reduced-motion: reduce)').matches`: default to paused, advance in discrete step jumps without CSS transitions when reduced motion is active, and gate decorative CSS transitions inside `@media (prefers-reduced-motion: no-preference)`.

### 7.5 Accessible text, widget naming, and math rendering (SC 1.1.1, SC 4.1.2)

- **Every interactive and image role requires a non-empty accessible name.** The Batch 9/10 widget audit iterates `['button', 'slider', 'combobox', 'checkbox', 'spinbutton', 'radio', 'textbox', 'img']` inside the lab region and asserts `toHaveAccessibleName(/\S/)`.
  - Pass a complete sentence to `Axes` `label` and `Raster` `label` naming both axes, units, and what visual encodings mean (e.g., `"Bit error probability from 10⁻⁶ to 0.5 versus Eb/N0 from 0 to 12 dB. Solid line shows uncoded BPSK; dashed line shows rate-half Viterbi soft decoding."`).
  - Always pass a unit-bearing `format` callback to `PlotKit` `Slider` (e.g., `format={v => fixed(v, 1) + ' dB'}`) so both visible `<output>` and `aria-valuetext` carry explicit units.
  - Mark purely decorative overlaid SVG hit-targets or icons `aria-hidden="true"`.
- **Live readouts and detail disclosures.** Keep `Metrics` concise (3–5 key quantities with symbols and SI/information units). Wrap `Metrics` in `<div aria-live="polite">` only when driven by discrete step/preset controls (avoid wrapping high-frequency pointer-move readouts in `aria-live` to prevent screen-reader speech queues from stalling). Provide a `<details><summary>...</summary>...</details>` tabular or list readout whenever learners need exact vertex coordinates, DCEL half-edge twins, or symbol-by-symbol syndrome/trellis values that would clutter a 320 px SVG.
- **Equations without overflow or raw delimiters.** Verify zero `.katex-error` across lessons, `reference.equations`, and `Sources.jsx` (`richMarkdown`). Break multi-step derivations across aligned lines or place long proofs in a concept's `derivation` disclosure so desktop equations fit without clipping (`browser/equation-layout.spec.js`) and narrow viewports scroll `.equation-display` internally while keeping `documentElement.scrollWidth === 320`.

---

## 8. Author and reviewer handoff checklist

1. **Before authoring:** Inspect every `Recalled` or `Reported` source used by your outline, record its access date in `docs/<course-id>-course-plan.md`, and verify two independent syllabus/textbook anchors cover every topic row (`lesson-id`, `deferred`, or title-only `excluded`).
2. **Sequence contract:** Open every unit with `intro: true` (`questions: []`), place math/data-structure bridges before first application, list the unit introduction in the first practice lesson's `prerequisites`, and verify zero cross-course overview prerequisite cycles.
3. **Pure-JS model & witness tests:** Put all lab math in pure ES modules beside the JSX lab components, and write Node unit tests asserting the §6 numerical witnesses plus boundary/degenerate inputs (`Home`/`End` slider extremes, $\alpha = 0$, $N_{\text{cp}} < L-1$, collinear/cocircular point sets, IEEE 754 `orient2d` witness).
4. **Integrated UI gates:** Verify every lesson, figure zoom dialog, glossary tooltip, reference sheet, sources view, lab control (`Home`/`End` + `Reset` at `fontSize = 200%`), and assessment at **320 px and 1280 px** in **light and dark themes** with `reducedMotion: 'reduce'` and zero `axe-core` WCAG 2.2 A/AA violations.
