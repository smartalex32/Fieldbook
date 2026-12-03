# Batch 6 implementation

## Handoff and baseline

The [preflight](batch-06-preflight.md) is Gemini's *Fieldbook — Batch 6 Research and Curriculum Architecture*, supplied as `Fieldbook_Batch_6_Research_and_Curriculum_Architecture.md` (attachment reference `1ec90eb2-5e8e-48ae-bf2a-87f9910b1423`, original SHA-256 `f7f52a7085c40e69c878ed4f8006400ff9f0be52f7c55f469dcb3cf427c2d41f`). The archive preserves its source, lesson, figure, lab and verification identifiers. Markdown hard breaks use backslashes to follow the Batch 5 convention. The handoff records research proposals and a December 2026 research baseline. Version-specific claims require primary-source evidence.

Batch 6 starts at the clean Batch 5 merge, `2691f00`, with 29 registered courses and 604 lessons. The baseline Node suite passed 268 checks. Vite built the production site with a 3,791.34 kB eager entry (1,272.89 kB gzip). The Playwright web server initially hit Vite's existing-process lock. The browser baseline uses a separate server at 4137 started with `--bypass-lock`.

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
