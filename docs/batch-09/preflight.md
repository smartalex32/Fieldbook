# Batch 9 preflight and workstream boundaries

The integration branch starts clean from `main` at `bdf1c05`. The catalog has 44 courses and 999 lessons. Earlier reports record their own historical snapshots. The 29-course progression update and the subsequent sensors and aerospace progression update are present at this baseline. Existing published identifiers are frozen for replay when the five courses are integrated.

The [Batch 5 handoff](../batch-05/README.md), [Batch 6 retrospective](../batch-06/README.md#retrospective-and-suggested-batch-7-priorities), [Batch 7 report](../batch-07/README.md) and [Batch 8 report](../batch-08/README.md) inform the completion checks. The [cross-course research brief](research.md) distinguishes inspected publisher records, secondary reports and references awaiting inspection. Each author committed a plan with an independently inspected source inventory before their course implementation.

## Preparation and ownership

| Course ID | Domain | Owns | Preparatory links and boundary |
| --- | --- | --- | --- |
| `physics-for-engineers` | Mathematics and science | Physical balances, mechanics, flow, thermal systems, waves and model credibility | Applied Engineering Mathematics for vectors and rates, Numerical Methods for stepping and convergence, Electrical Engineering for circuits as further study, M&S for verification. Orbital Mechanics, GNC and Robotics use this course's mechanics. Their specialized treatments and RF and EO/IR are further study. |
| `computer-vision-image-processing` | Sensors and aerospace | Signal-to-image processing, image-to-geometry inference, learned perception and measurement validation | DSP for sampling, EO/IR for radiometry, Coordinate Systems for transforms, AI/ML for learning. Robotics and Computer Graphics provide application context. |
| `secure-software-engineering` | Infrastructure and cybersecurity | Preventive application design, identity, authorisation, safe code, delivery controls and assurance | Security+, Applied Cryptography, Networking, Software Architecture and DevSecOps supply background. Use only synthetic policy fixtures, prevention code and defensive invariant checks. |
| `infrastructure-cloud-architecture` | Infrastructure and cybersecurity | Compute, placement, storage, networking, availability, recovery and cost trade studies | Linux, Containerization, Networking, Distributed Systems, HPC, Observability and DevSecOps carry operational instruction. Vendors illustrate architecture choices. |
| `data-visualization-analysis` | Modeling, simulation and data science | Analysis, graphical encoding and technical communication | Statistics and Scientific Computing support analytical methods. Data Engineering owns pipelines, UX/HCI owns interface design, and Computer Graphics owns rendering. |

Preparation is optional just in time through direct lesson links. The five courses can use a fictional environmental station to connect physical conditions, imagery, controlled readings, infrastructure and analytical evidence. Each case is self-contained. Engineering examples use SI quantities, explicit assumptions and synthetic or openly licensed inputs.

## Reusable lessons and components

- **Physics.** Applied Engineering Mathematics supplies vectors, moments and local rates. The Modeling & Simulation `step-size` lab supplies an existing comparison between an integration step and a reference response.
- **Computer Vision.** DSP's sampling and convolution labs supply one-dimensional intuition. EO/IR's `contrast-and-sampling` imaging lab illustrates a scene, a sensor and the sampled output. Coordinate Systems supplies the transform convention.
- **Secure Software.** Applied Cryptography's TLS lesson supplies transport authenticity. Software Architecture's deployment drawings and the DevSecOps provenance lesson supply the application boundary and artifact lineage vocabulary.
- **Infrastructure.** HPC's roofline lab illustrates resource ceilings. Observability's recovery lesson supplies restore verification and the operations course supplies telemetry. This batch uses those techniques to compare placements and scope a trade study.
- **Data Visualization.** Statistics supplies confidence intervals and regression diagnostics. Graphics supplies camera projection and colour transformations. UX/HCI supplies the perceptual colormap lab and design evaluation vocabulary.

The [shared figure wrapper](../../src/components/StaticFigure.jsx), [PlotKit](../../src/components/lab/PlotKit.jsx), [lab card](../../src/app/LabCard.jsx) and [source renderer](../../src/components/SourceDocuments.jsx) already provide zoom, named controls, local reset and expandable references. Course-owned models and figures keep the cases specific to each discipline. [Playwright's shared course fixture](../../browser/fixtures/course-experience.js) covers normal learner navigation and rendering.

## Review corrections from prior batches

- Freeze the actual catalog and rerun the current test baseline. Replay completion, assessment revisions and old routes after registration.
- Commit plans before implementation and distinguish inspected sections, partial inspection and references awaiting verification. Verify current source editions and API behaviour against maintainers.
- Put independent analytic witnesses beside lab models. Include boundaries and limiting cases, and check the model's causal readout in addition to aggregates.
- Reuse StaticFigure, PlotKit and SourceDocuments. Keep heavy media lazy and measure the production entry and on-demand assets. Review narrow plot labels, long headings, glossary focus and enlarged text before handoff.
- Record author-independent technical and instructional review and resolve findings before claiming completion. Keep human subject-matter review separate from AI verification.

## Baseline validation

Node 26.14.0, Playwright 1.65.2 and an isolated PostgreSQL 17.12 cluster. The SQL-backed Node run passed 490 tests with zero skips. Type checking and production build passed. The JavaScript entry measured 6,097.87 kB uncompressed and 2,068.27 kB gzip. The four PostgreSQL platform browser tests and all three runtime HTTP smoke checks passed. An archived copy of `bdf1c05` passed all 365 Chromium checks and 358 of 365 WebKit checks.

The seven WebKit baseline failures cover focus after account feedback, focus after the guest-import review, focus during curator editing, and the curator suggestion form at 320, 390, 900 and 1,440 px. The prior batch recorded the same failure set. The frozen catalog replay covers 44 courses, 999 lessons, 1,649 bookmarks and 1,019 saved assessment records.
