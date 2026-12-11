# Batch 16 preflight

The integration branch starts from fetched `origin/main` at `0d00f9b6`. The checkout includes the scoped CI and lazy lesson recovery changes that landed after Batch 15. Importing the live registry confirms **75 courses, 1,964 lessons and 1,521 scored assessments**. The target is 80 courses. The five reserved IDs retain their assigned domains. [Roadmap](../course-roadmap.md#batch-16--space--distributed-intelligence) · [Batch 15 retrospective](../batch-15/README.md#retrospective)

| Workstream | Ownership and case | Optional preparation in the published catalog |
| --- | --- | --- |
| Space Mission Operations & Ground Systems | Ground infrastructure, contact scheduling, telemetry evidence and recovery decisions in a synthetic civilian Earth observation mission. Treat vehicle resources and environmental state as inputs. | Orbital Mechanics `ground-tracks-and-visibility`, Communications `thermal-noise-and-budget`, Systems `measurable-requirements`, Messaging `outbox-and-inbox`. |
| Spacecraft Systems Engineering | Vehicle integration and resource trades for a synthetic scientific satellite. Treat station scheduling and environmental predictions as external inputs. | Systems `trade-studies`, Electrical `current-resistance-power`, Mechanical `structural-loads-and-safety`, GNC `inside-a-feedback-loop`. |
| Space Environment & Space Weather | Environmental drivers and exposure for a synthetic scientific spacecraft. Supply environmental inputs and uncertainty for subsystem and operations decisions. | Orbital Mechanics `space-environment`, Physics `angular-momentum-and-gravity`, RF `electric-and-magnetic-fields`, Mechanical `structural-loads-and-safety`. |
| Edge Computing & IoT Architecture | Field-device, gateway and cloud placement, offline continuity and reconciliation for a remote environmental network. Apply previously taught protocol semantics to a deployment decision. | Embedded `emb-memory-flash-ram-nvm`, Infrastructure `ha-and-failure-domains`, Distributed Systems `consistency-contracts`, Messaging `mqtt-5`. |
| Agentic Design Patterns & Workflow Engineering | Coordinated engineering workflows for research, implementation and review of scientific software. Own execution and recovery contracts. Build on tool use and retrieval. Leave evidence-based release assurance to the later evaluation course. | Generative AI `tool-contracts`, Software Architecture `state-and-invariants`, Distributed Systems `delivery-and-idempotency`, Observability `traces-and-dependencies`. |

Keep preparation links directed to published lessons. Use further study for the other courses in this batch. Use a civilian scientific monitoring scenario where examples align, with each course stating its own assumptions, units and synthetic inputs. Make the distinction between an observation, model estimate and engineering decision visible in the text and the relevant figure or lab.

The integration branch owns shared components, registration, prerequisite routes, compatibility fixtures and integrated browser checks. Each course workstream owns its source inventory, plan, course module and focused model tests. Commit authored work at useful checkpoints so it can be recovered at a provider handoff.

The previous batch identified several general risks. Calculate model witnesses from stated inputs before looking at implementations. Open the primary source and confirm specific claims before assigning provenance. Exercise focus, wide content, progress and lazy loading through the public learner route on a frozen build. Use disposable databases and separate browser server ports for independent runs. [Batch 15 review](../batch-15/README.md#independent-review-and-resolutions) · [Completion checks](../development.md#completion-checks)

## Baseline validation

The 75-course baseline passed all 836 Node tests with disposable PostgreSQL 17.12 databases, 844 Chromium browser tests, four platform browser tests and three Node and Worker runtime smoke tests. Node 26.14.0 and Playwright 1.65.2 were used. Type checking and the production build passed. The build warned about its existing large bundle and third-party module directives.

The catalog probe measured 3,489,304 bytes of compressed JavaScript before navigating to any lesson. Opening the Radar lab added 45,107 bytes of compressed JavaScript. Median time to the first catalog card was 224 ms across five fresh local Chromium contexts. Use the same [catalog probe](../batches-11-14/measure-catalog.mjs) for comparisons.

WebKit on the detached baseline passed 836 of 844 cases. The eight pre-existing failures are a guest progress dialog focus case, five curator workspace cases, one 320 px equation legend and one Technical Project Management ledger keyboard case. The focused new-course acceptance uses Option+Tab for sequential navigation in macOS WebKit, following the repository’s established keyboard tests.
