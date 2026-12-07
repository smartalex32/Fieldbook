# Batch 9 course expansion

Integration branch `fieldbook/batch-09` · 7 December 2026

## Baseline and research provenance

Batch 9 started from a clean `main` at `bdf1c05`, with 44 courses and 999 lessons. The [preflight](preflight.md) records the frozen PostgreSQL, Chromium and WebKit baseline, the course boundaries, and the lessons reused from earlier batches. The [parallel research brief](research.md) preserves the initial curriculum and candidate sources. Each course has its own source-backed plan, including what the author could inspect, linked preparation, topic-to-lesson mapping, verification cases and deferred specialist content.

A separate reviewer recalculated quantitative cases and identified discrepancies in section references, fixtures and conventions. The [plan review](plan-review.md) records the dispositions. The [verification record](verification.md) gives the integration lead's primary-source and executable checks. Sources that responded to an automated URL check and sources whose contents were inspected are different evidence.

## Catalog startup

Curriculum search now builds and retains normalized text when the learner enters a nonempty search for that course. On the 44-course baseline, the median catalog module import fell from 120 to 85 ms and retained heap after garbage collection fell from 35.25 to 32.67 MB with Node 26.14.0. A first Radar content search took 4.13 ms with the change and returned the same 16 matches. Seven alternating cold loopback Chromium visits per build at 4× CPU throttling and 390 × 844 gave median first contentful paint of 736 ms before and 544 ms after the search change. These are local measurements with the same lesson content and a static guest setup.

## Cross-course learning paths

- **Physical observations.** Review vectors and derivatives in Applied Engineering Mathematics, model a station condition in Physics, then use EO/IR and Computer Vision to separate image formation from calibrated measurements. Learners entering Robotics, GNC or Orbital Mechanics can use the mechanics links directly.
- **Trusted measurement delivery.** Follow Applied Cryptography with Secure Software to specify who can read and change a station record. In Infrastructure, choose where the service and data run. Use Observability to define the evidence that the runtime preserves freshness and recovery objectives.
- **Analytical evidence.** Use Statistics to interpret uncertainty and Data Engineering to understand observation grain and lineage. In Data Visualization, reconcile sensor and simulation records, investigate confounding, and present a defensible report.

The fictional monitoring cases share a scientific setting. Each course supplies its own inputs so learners can open and complete exercises independently.

## Retrospective and recommended Batch 10 priorities

Committing the course plans first made scope and source decisions visible while the implementation worktrees stayed independent. Separating the research brief from primary-source verification caught release notes that had changed since the materials being summarised. Independent calculations exposed undocumented assumptions even when the reported numerical result was correct. A frozen browser baseline distinguished existing WebKit issues from the changes that needed investigation in this batch.

Protect catalog startup and navigation as lesson text grows. The course media can load on demand, and the current catalog still sends lesson prose in the initial JavaScript entry. A separate catalog performance study can evaluate moving lesson prose behind course routes while preserving direct links, search, and local and account progress.

1. **Engineering Economics** to extend the infrastructure and renewable-energy trade studies into discounted costs, sensitivity and investment decisions.
2. **Environmental Modeling** to carry physical balances and measurement uncertainty into calibration and validation with environmental data.
3. **Kubernetes & Orchestration** to teach operational cluster deployment, diagnosis and recovery from the architecture decisions introduced here.
4. **Technical Writing & Communication** to build on capstone evidence, reproducible figures and architecture decisions.

Batch 10 remains in the roadmap backlog.
