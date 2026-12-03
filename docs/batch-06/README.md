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

## Architecture decisions

- The repository uses Node-importable JavaScript manifests, lazy JSX media, hash routes, and existing score and progress records. Keep `gfx`, `gis`, `emb`, `hpc` and `os` from the handoff. They replace unpublished roadmap reservations, so no route migration is required.
- Reuse `StaticFigure`, `PlotKit`, `LabCard`, `SourceDocuments`, and shared assessment routes. The suggested grid, schedule and graph engines overlap with existing plotting, table and grouping primitives. Keep a model in its owning course unless a repeated interface needs sharing.
- Course worktrees own lessons, visuals, lab models, targeted tests and their course plan. The integration branch owns the registry, shared dependencies, integrated regression coverage and the batch record.
- Browser demos use small deterministic models. Runtime experiments, real hardware and standards conformance need their own evidence. Course review records distinguish AI verification from human subject-matter approval.
- An axe-core 4.14.1 baseline on 56 Batch 5 overview, lab, reference, source and capstone views flagged the light-theme quiet text token on the shared muted surface at 4.33:1. The adjusted token yields 5.01:1 and cleared the finding on the same views. The UX/HCI lab's intentionally low-contrast teaching specimen still appears in that scan.

## Independent integration experiments

- **Graphics.** Three.js r187 projected camera-space distances 0.5, 5 and 50 through a 60° perspective camera with near and far planes at 0.5 and 50. Expected NDC depths were `−1, 9/11, 1` for WebGL and `0, 10/11, 1` for WebGPU, each reproduced within `1e-12`. This experiment used the camera math in Node. [Three.js PerspectiveCamera](https://threejs.org/docs/pages/PerspectiveCamera.html), [WebGPU coordinate systems](https://www.w3.org/TR/webgpu/#coordinate-systems)
- **GIS.** PROJ 9.8.1, via pyproj 3.8.0, reported latitude first in the authority definition of EPSG:4326. Transforming longitude −121°, latitude 46° using `always_xy=True` returned `(−13469658.385986, 5780349.220256) m` in EPSG:3857, matching the spherical equations within `1e-7 m`. The authority-ordered call produced the same result when supplied latitude first. [PROJ axis order FAQ](https://proj.org/en/stable/faq.html#why-is-the-axis-ordering-in-proj-not-consistent)
- **Embedded.** With independent, preemptible periodic tasks and implicit deadlines on one core, fixed-priority response-time iteration converges to `[1, 3, 6]` for the preflight's `(C,T) = [(1,4),(2,6),(2,10)]`, despite utilization above the three-task sufficient bound. For `[(2,5),(4,7)]`, the second response-time iteration reaches 8, exceeding its deadline of 7, while EDF's implicit-deadline utilization test passes. The preflight also pairs its endpoint-scaled floor ADC formula with a midscale claim of 2048. The formula yields 2047, while a floor quantizer using 4096 equal bins with clipping yields 2048. State the chosen quantization model before comparing results. [Liu and Layland](https://dl.acm.org/doi/10.1145/321738.321743), [Lee and Seshia](https://ptolemy.berkeley.edu/books/leeseshia/)
- **HPC.** On the arm64 macOS development machine, MPICH 5.0.2 exchanged integer edge values 10 and 11 across two local ranks using `MPI_Sendrecv`. Apple clang 21 and Homebrew libomp reproduced the analytic reduction sum 2080 across the integers 1 through 64 with four threads. At 16 ranks and halo width one, a nonperiodic 64 × 64 four-neighbour stencil crosses 1,920 directed cell edges for slabs and 768 for square blocks, a factor of 2.5. [MPI Forum documents](https://www.mpi-forum.org/docs/), [OpenMP specifications](https://www.openmp.org/specifications/)
- **OS.** A local POSIX exercise on macOS opened a file, removed its sole directory entry, and checked that name lookup returned `ENOENT`, `fstat` returned a link count of zero, and the open descriptor still read the original bytes. Linux-specific scheduler and cgroup behaviour require Linux evidence. [POSIX unlink](https://pubs.opengroup.org/onlinepubs/9799919799/functions/unlink.html), [Linux unlink(2)](https://man7.org/linux/man-pages/man2/unlink.2.html)
