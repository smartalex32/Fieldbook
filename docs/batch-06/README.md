# Batch 6 implementation

## Handoff and baseline

The [preflight](batch-06-preflight.md) is Gemini's *Fieldbook — Batch 6 Research and Curriculum Architecture*, supplied as `Fieldbook_Batch_6_Research_and_Curriculum_Architecture.md` (attachment reference `1ec90eb2-5e8e-48ae-bf2a-87f9910b1423`, original SHA-256 `f7f52a7085c40e69c878ed4f8006400ff9f0be52f7c55f469dcb3cf427c2d41f`). The archive preserves its source, lesson, figure, lab and verification identifiers. Markdown hard breaks use backslashes to follow the Batch 5 convention. The handoff records research proposals and a December 2026 research baseline. Version-specific claims require primary-source evidence.

The independent [source verification](source-verification.md) covers all ten `VER-B6` items and gives reference values for lab checks. Record each implementation's departures from the preflight in its course plan.

Batch 6 starts at the clean Batch 5 merge, `2691f00`, with 29 registered courses and 604 lessons. The baseline passed 268 Node, 189 Chromium and 189 WebKit tests. Vite built the production site with a 3,791.34 kB eager entry (1,272.89 kB gzip). The Playwright web server initially hit Vite's existing-process lock. The browser baseline used a separate server at 4137 started with `--bypass-lock`. The compatibility snapshot covers 1,013 published routes and 583 assessment records, including pre-catalog Radar routes and progress.

## Curriculum boundaries

| Workstream | Owns | Preparation |
| --- | --- | --- |
| Graphics | Object-to-pixel geometry, rendering and interpretation of scientific fields. Keep world-scale georeferencing with GIS and perceptual evaluation with UX/HCI. | Mathematics, Coordinate Systems, Numerical Methods, UX/HCI |
| GIS | Earth reference systems, spatial data contracts, terrain, remote sensing and geographic analysis. Keep optical and radar instrument physics with the sensor courses. | Coordinate Systems, Radar, EO/IR, Orbital Mechanics, Statistics, Database Engineering |
| Embedded | Firmware and hardware timing, interrupt semantics, scheduling guarantees and evidence on a specific platform. Linux covers process-facing kernel services. | GNC, Concurrency, Networking, Systems Engineering |
| HPC | Implementation, memory movement and measured execution of scientific workloads. Numerical Methods covers discretization and conditioning. Concurrency covers general synchronization and execution models. | Numerical Methods, Mathematics, M&S, Distributed Simulation, Concurrency |
| Linux | Kernel/user boundaries, resource mechanisms and diagnosis. Containerization covers OCI and orchestration. Security+ covers defensive objectives and authorization policy. | Containerization, Security+, Networking, Concurrency, DevSecOps |

The prerequisite links provide optional preparation. Batch 6 courses introduce the material needed for their own lessons. Cross-course pathways connect graphics with geospatial and HPC results, and embedded timing with Linux gateway resources. The Cascade Basin scenario is synthetic and civilian. Each course can teach its part with local fixtures. These fixtures support a common narrative without implying an integrated data pipeline or measured field deployment.

## Registered courses

The batch adds 88 lessons, 59 static figures and 20 distinct interactive labs. Each lesson has a formative check, each unit has an assessment, and each course has a cumulative capstone. A lab can appear in multiple lessons with different starting conditions. The complete catalog has 34 courses and 692 lessons.

| Course and plan | Groups | Units | Lessons | Figures | Labs | Capstone |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| [Computer Graphics & Visualization](../computer-graphics-visualization-course-plan.md) | 3 | 7 | 18 | 10 | 4 | Terrain, sensors and a plume field with explicit geometry and colour conventions |
| [GIS, Remote Sensing & Geospatial Engineering](../geospatial-engineering-course-plan.md) | 3 | 6 | 18 | 12 | 4 | Reproducible environmental analysis and spatial release |
| [Embedded & Real-Time Systems](../embedded-real-time-systems-course-plan.md) | 3 | 7 | 18 | 12 | 4 | Solar hydrology node with timing and power evidence |
| [Scientific & High-Performance Computing](../scientific-high-performance-computing-course-plan.md) | 3 | 7 | 16 | 12 | 4 | Parallel advection–diffusion and a reproducibility report |
| [Linux & Operating Systems](../linux-operating-systems-course-plan.md) | 3 | 7 | 18 | 13 | 4 | Restricted gateway deployment and incident triage |
| **Total** | **15** | **34** | **88** | **59** | **20** | **5 capstones** |

Graphics and Embedded are in Software engineering. GIS is in Sensors, aerospace and physical systems. HPC is in Modeling & data science, and Linux is in Infrastructure and cybersecurity. Preparation destinations are maintained in the [registry](../../src/courses.js), with additional optional reading in the plans. Each Batch 6 course depends only on preparation from the earlier catalog.

## Reconciliation and deferred material

| Workstream | Implementation choices | Follow-up topics or test environments |
| --- | --- | --- |
| Graphics | The projection lab exposes clip-space depth and the matrices. The lighting, ray and field labs use deterministic CPU models. The ray lab uses a BVH that chooses splits by perimeter-weighted cost on two axes with a fixture that checks identical paths against brute force. Three.js and shader examples remain external to the app runtime. | GPU execution of the shader examples and advanced rendering topics such as production path tracing and complex isosurface processing. |
| GIS | The detailed matrix has six units despite the summary's seven. WGS84 ground-normalized local area scaling supplies a reproducible distortion oracle. The route overlays use a spherical model. Preserve axis order at each API boundary and treat missing data explicitly. | Real QGIS projects, CesiumJS terrain and tileset delivery, full enterprise services, advanced propagation and deep-learning Earth observation. |
| Embedded | The final preflight block is split into two units. The 12-bit endpoint-scaled floor quantiser gives 2047 at half scale. A virtual period length is separated from STM32's inclusive ARR count. | Physical target timing, DMA cache behaviour, signal integrity, recovery and battery validation. Formal temporal verification and board-specific bring-up are deferred. |
| HPC | The final block is split into measurement and production. At 16 ranks the halo ratio is 2.5× for fixed boundaries and 2× for periodic boundaries. The capstone uses a travelling-wave reference, and the Roofline is scoped to DRAM. | Accelerator hardware, multi-node scaling, parallel archive backends and cross-vendor MPI binary interchange. PETSc and advanced fabric tuning are deferred. |
| Linux | IPC has its own unit. The EEVDF-style model is scoped to its simplifying assumptions. Restricted workflows use an unprivileged replay, a target acceptance exercise and clearly synthetic evidence where a Linux target is unavailable. | Live Linux systemd, cgroup and tracing checks, native screen-reader review, advanced placement and NUMA, filesystem and hypervisor internals. |

## Architecture decisions

- The repository uses Node-importable JavaScript manifests, lazy JSX media, hash routes, and existing score and progress records. Keep `gfx`, `gis`, `emb`, `hpc` and `os` from the handoff. They replace unpublished roadmap reservations, so no route migration is required.
- Reuse `StaticFigure`, `PlotKit`, `LabCard`, `SourceDocuments`, and shared assessment routes. The suggested grid, schedule and graph engines overlap with existing plotting, table and grouping primitives. Keep a model in its owning course unless a repeated interface needs sharing.
- Course worktrees own lessons, visuals, lab models, targeted tests and their course plan. The integration branch owns the registry, shared dependencies, integrated regression coverage and the batch record.
- Browser demos use small deterministic models. Runtime experiments, real hardware and standards conformance need their own evidence. Course review records distinguish AI verification from human subject-matter approval.
- An axe-core 4.14.1 baseline on 56 Batch 5 overview, lab, reference, source and capstone views flagged the light-theme quiet text token on the shared muted surface at 4.33:1. The adjusted token yields 5.01:1 and cleared the finding on the same views. The UX/HCI lab's intentionally low-contrast teaching specimen still appears in that scan.
- The Linux accessibility scan flagged glossary buttons nested inside the practice answer disclosure. The practice renderer now places its answer button beside the glossary-enabled prompt. Existing tooltip, equation and answer behaviour passed the Radar and AI/ML browser cases. A production scan of 32 Linux views had no automated violations. Native screen-reader review remains open.
- The Impeccable detector exception is scoped to the existing `side-tab` rule in `src/styles/lesson.css`. That border identifies the lab instruction callout and predates Batch 6. The exception leaves the styling and other detector rules intact.

## Independent integration experiments

- **Graphics.** Three.js r187 projected camera-space distances 0.5, 5 and 50 through a 60° perspective camera with near and far planes at 0.5 and 50. Expected NDC depths were `−1, 9/11, 1` for WebGL and `0, 10/11, 1` for WebGPU, each reproduced within `1e-12`. This experiment used the camera math in Node. [Three.js PerspectiveCamera](https://threejs.org/docs/pages/PerspectiveCamera.html), [WebGPU coordinate systems](https://www.w3.org/TR/webgpu/#coordinate-systems)
- **Graphics shader and draw checks.** The published GLSL Blinn helper compiled in Chromium WebGL2 and returned 146 on an 8-bit output for a 15° halfway angle with exponent 16, matching the calculation. The published WGSL terrain-band shader compiled and formed a render pipeline on Chromium's software WebGPU adapter. The Three.js r187 triangle produced the same linear offscreen pixel `(17,71,118,255)` through the software WebGPU and forced WebGL paths. GPU device performance and on-device presentation remain separate checks.
- **GIS.** PROJ 9.8.1, via pyproj 3.8.0, reported latitude first in the authority definition of EPSG:4326. Transforming longitude −121°, latitude 46° using `always_xy=True` returned `(−13469658.385986, 5780349.220256) m` in EPSG:3857, matching the spherical equations within `1e-7 m`. The authority-ordered call produced the same result when supplied latitude first. PostGIS 3.7.0 in PGlite returned the projected coordinates from the source-verification fixture within 1 mm, selected the expected station in an envelope, and placed it within 120 m of a point 0.001° north. GDAL 3.12.2 through Rasterio preserved NoData and the first cell centre `(500005,5099995) m` on a 2 × 2 COG round trip. [PROJ axis order FAQ](https://proj.org/en/stable/faq.html#why-is-the-axis-ordering-in-proj-not-consistent), [PGlite PostGIS extension](https://pglite.dev/extensions/), [GDAL COG driver](https://gdal.org/en/stable/drivers/raster/cog.html)
- **GIS published SQL.** The course's exact PostGIS `ST_Covers` left join and GiST statement ran in the local PostGIS 3.7.0 fixture. One gauge on a shared edge returned counts `1, 1, 0` across three synthetic watersheds. The vector-tile query reached `ST_AsMVTGeom`, which reported the WebAssembly build lacked protobuf support, so native vector-tile output remains unverified.
- **Embedded.** With independent, preemptible periodic tasks and implicit deadlines on one core, fixed-priority response-time iteration converges to `[1, 3, 6]` for the preflight's `(C,T) = [(1,4),(2,6),(2,10)]`, despite utilization above the three-task sufficient bound. For `[(2,5),(4,7)]`, the second response-time iteration reaches 8, exceeding its deadline of 7, while EDF's implicit-deadline utilization test passes. The preflight's endpoint-scaled floor ADC formula yields 2047 at half scale. A floor quantizer using 4096 equal bins with clipping yields 2048. Apple clang 21 targeting Cortex-M4 emitted one `str` for a volatile 32-bit store and a separate `ldr`, OR, and `str` for volatile `|=`. This establishes what that compiler emitted for the fixture. [Liu and Layland](https://dl.acm.org/doi/10.1145/321738.321743), [Lee and Seshia](https://ptolemy.berkeley.edu/books/leeseshia/), [GCC volatile semantics](https://gcc.gnu.org/onlinedocs/gcc/Volatiles.html)
- **HPC.** On the arm64 macOS development machine, MPICH 5.0.2 exchanged integer edge values 10 and 11 across two local ranks using `MPI_Sendrecv`. Apple clang 21 and Homebrew libomp reproduced the analytic reduction sum 2080 across the integers 1 through 64 with four threads. At 16 ranks and halo width one, a nonperiodic 64 × 64 four-neighbour stencil crosses 1,920 directed cell edges for slabs and 768 for square blocks, a factor of 2.5. [MPI Forum documents](https://www.mpi-forum.org/docs/), [OpenMP specifications](https://www.openmp.org/specifications/)
- **OS.** A local POSIX exercise on macOS opened a file, removed its sole directory entry, and checked that name lookup returned `ENOENT`, `fstat` returned a link count of zero, and the open descriptor still read the original bytes. Linux-specific scheduler and cgroup behaviour require Linux evidence. [POSIX unlink](https://pubs.opengroup.org/onlinepubs/9799919799/functions/unlink.html), [Linux unlink(2)](https://man7.org/linux/man-pages/man2/unlink.2.html)


## Cross-course pathways

- **From a sensor sample to a dated observation.** Embedded teaches sampling, interrupt latency and a deadline budget. Linux teaches the gateway's process, descriptor and storage paths and how to diagnose a stalled ingest.
- **From geographic data to a defensible picture.** GIS reconciles axis order, elevation datum and raster masks. Graphics turns an aligned metre grid into view geometry and displays the data with explicit colour and uncertainty cues. UX/HCI supplies display evaluation and perceptual encoding.
- **From a model to a measured computation.** Numerical Methods and Modeling & Simulation establish discretisation and the intended result. Linux supplies execution and resource vocabulary. HPC validates a partitioned workload and measures data movement and scaling. Graphics displays the resulting fields and exposes the data conventions.
- **From a requirement to evidence.** Systems Engineering and the VV&A course connect the hydrology node's timing guarantee, gateway recovery criteria and data-quality limits to separate software, hardware and operational evidence.

## Workstreams and review

Codex Sol was the integration provider and led registry and shared-interface changes. Five independent Codex Sol worktrees authored separate courses. A sixth Codex Sol worktree checked Gemini's handoff against primary sources before integration. Graphics and GIS shared a technical reviewer and a separate instructional reviewer. Embedded and HPC shared another technical reviewer and separate instructional reviewer. Linux used one technical and one instructional reviewer in separate worktrees. Gemini supplied the preliminary research. Implementation, verification and reviews required no Claude or Gemini coding sessions and no provider fallback.

| Workstream | Original author commit | Integrated author commit | Material review resolutions |
| --- | --- | --- | --- |
| Graphics | `445626a` | `36a323f` | Fixed camera notation and clip-plane roundoff, explained the grazing-angle energy overshoot and extinction convention, added both ray-hit readouts, and gave units and capstone reproducible starting fixtures. |
| GIS | `d8c67f9` | `a154839` | Classified ground drives terrain, with gaps and separate roof height. The terrain lab reports signed clearance. The COG example rebuilds averaged overviews, and interpolation, two-date classification and capstone fixtures are explicit. |
| Embedded | `9c5cbd4` | `5c4a97b` | Fixed ADC input rounding and acquisition guidance, I²C STOP setup and keyboard scrolling, PWM reload assumptions, MMIO and waiting examples, and the one-record-per-second capstone charge ledger. |
| HPC | `a2e718f` | `d67f3b1` | Repaired the OpenMP data scope and transpose validation, added a two-stage halo fixture and matched-grid evidence requirement, and improved affinity practice, equation reflow and keyboard navigation. |
| Linux | `98f56ef` | `b3da0f4` | Scoped OOM and CPU quota evidence, required wakeup before modelled self-actions, constrained offline install and shell preflight, and added a restricted deployment acceptance transcript and prerequisite explanations. |

Each plan records the review evidence and unresolved runtime or specialist checks. Reviews were author-independent AI reviews. Human subject-matter expert approval remains pending for all five courses.

## Validation evidence

- `npm test` passed all 326 tests. The compatibility check replayed all 29 prior course IDs, 604 ordered lesson IDs, 1,013 published bookmarks and 583 saved-assessment records. It also reproduced progress migration for unqualified Radar routes.
- The complete Playwright suite passed all 238 tests in Chromium and all 238 in WebKit using the repository's development entry point. The production-only smoke suite uses the published routes. The three tests that load `/browser/fixtures/` require Vite's development server and passed in both full runs.
- The 49 Batch 6 Chromium tests passed against the production build. They cover all 88 lesson routes at 320 px and 1,280 px in light and dark themes, plus preparation, search, completion isolation, lab interaction and reset, figure expansion, reference and Sources pages, and scored feedback.
- An axe-core 4.14.1 scan across 160 Batch 6 views in the production build found no automated violations after fixes. It covered overview, reference, Sources, capstone and one location for each distinct lab at both widths and in both themes. Coverage also includes Playwright checks for keyboard controls and accessible names. Visual inspection used desktop and mobile lab captures. Automated checks do not establish native screen-reader behaviour or WCAG conformance.
- Compared with the merge baseline, the production entry grew from 3,791.34 to 4,332.48 kB, or 1,272.89 to 1,469.96 kB gzip. Lessons remain eager and media are lazy. The build still reports chunk-size and dependency directive warnings.
- In a loopback Chromium smoke measurement, the median time to a visible lesson heading rose from 213 to 236 ms on both the existing Radar and Numerical Methods routes. In-sidebar search medians were 4 to 4 ms and 13 to 10 ms respectively. Each median uses six fresh browser contexts after one discarded warmup per route. These local timings establish a comparison point for load architecture work.
- A mechanical pass resolved 90 local documentation links and 290 relative imports. The repository issue search returned no matching Batch 6 issue. The roadmap and course plans carry the tracking record.

The [maintainability and adversarial UI follow-up](maintainability-and-ui-test.md) records the later review and stress-test results.

## Retrospective and suggested Batch 7 priorities

The preliminary research accelerated authoring because it named lesson IDs, verification risks and lab witnesses. It also contained mismatched summary and detailed unit counts and rapidly changing version statements. Preserve source IDs, test the proposed oracles independently, and reconcile the report to the live catalog before turning it into lessons. Small pinned fixtures made comparison across toolchains practical. Existing course components covered the new media without a new rendering or modelling dependency.

For the next authorized batch, consider **Physics for Engineers** and **Electrical Engineering Fundamentals** to strengthen sensor and embedded preparation, **Optimization & Operations Research** to extend mathematical decision and computational workflows, **Data Engineering** for recoverable scientific data pipelines, and **Observability & Reliability Engineering** for interpreting gateway and cluster evidence. Treat eager lesson delivery as a separate app design decision, informed by the measured entry growth and bookmark/search compatibility. Batch 7 work has not begun.
