# DevSecOps & CI/CD course plan

## Audience and scope

STEM professionals and early-career software engineers who can read a small program, use a terminal and interpret a timestamped record. Default audience, primary-source research and no review checkpoint apply. The assigned scope expands the shared university core into defensive release engineering. The synthetic municipal station reports water level in metres and weather observations to an ingest service. Every quantity, release identity, report and incident in the exercises is synthetic. Use SI units and international English.

Study time is 384 min, including the staged Git, image and provenance examples. The course starts with source history and ends with an auditable release and recovery decision. Each lesson includes two worked practice questions and a scored check. Each unit’s additional questions connect its lessons, and the capstone combines closed questions with design evidence for self-review.

The integration lead owns registration and optional preparation links. Suggested destinations follow the Batch 3 contract.

| Course | Preparation to link |
| --- | --- |
| Security+ (`security-plus`) | Identity and access management (`objective-4-5`) and defensive vulnerability management (`objective-4-3`). |
| Containerization (`containerization`) | Deployment and recovery (`deployments-and-rollouts`), image identity (`registry-and-platforms`) and runtime settings (`config-and-secrets`). |
| Computer Networking (`computer-networking`) | Service reachability and encrypted trust (`http-and-tls`, `diagnosing-a-path`). |
| Software Architecture & System Design (`software-architecture-system-design`) | Service contracts (`software-contracts`), persistent state (`state-and-invariants`) and deployment boundaries (`deployment-boundaries`). |

## Sources

Accessed 3 December 2026. The course uses published standards and documentation for definitions. The teaching YAML uses GitLab 19.6 syntax and an isolated disposable exercise project and runner. Core exercises use features available on Free. The optional protected-environment workflow is Premium or Ultimate, and the SBOM-based offline scanner example names GitLab 19.6 Self-Managed Ultimate.

| Key | Citation | Use |
| --- | --- | --- |
| HB | University of Borås, [C1DOIA syllabus, DevOps: Continuous Development, Integration and Delivery](https://www.hb.se/globalassets/global/hb---externt/international-office/kursplaner-informatik/vt26_c1doia._devops---continuous-development-integration-and-delivery.pdf), spring 2026, pp. 1–2 | Independent scope, culture and delivery project |
| KTH | KTH Royal Institute of Technology, [DD2482 Automated Software Testing and DevOps, syllabus edition 2](https://www.kth.se/student/kurser/kurs/kursplan/DD2482-20221.pdf?lang=en), spring 2022, pp. 2–3 | Independent scope, test quality and collaborative delivery |
| SSDF | Souppaya, Scarfone and Dodson, NIST [SP 800-218, Secure Software Development Framework 1.1](https://csrc.nist.gov/pubs/sp/800/218/final), February 2022 | Prepare the Organization, Protect the Software, Produce Well-Secured Software, Respond to Vulnerabilities |
| Status | NIST, [SSDF publications](https://csrc.nist.gov/Projects/ssdf/publications) | Revision 1 proposing SSDF 1.2 is a draft. The course references the final 1.1. |
| SSC | Chandramouli and Butcher, NIST [SP 800-204D, Strategies for the Integration of Software Supply Chain Security in DevSecOps CI/CD Pipelines](https://csrc.nist.gov/pubs/sp/800/204/d/final), February 2024 | Supply chain controls, inventory and evidence |
| Git | Chacon and Straub, [Pro Git, 2nd ed., Basic Branching and Merging](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging) | Commits, branches and merges |
| YAML | GitLab, [CI/CD YAML syntax reference](https://docs.gitlab.com/ci/yaml/) | Jobs, stages, rules, needs, artifacts and manual gates |
| Release | GitLab, [Patch releases](https://docs.gitlab.com/releases/patches/) | The 19.6 patch baseline was 19.6.2 on 3 December 2026. |
| MR | GitLab, [Merge request pipelines](https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/) and [Merged results pipelines](https://docs.gitlab.com/ci/pipelines/merged_results_pipelines/) | Event, tested revision and tier distinctions |
| Runner | GitLab, [Configuring runners](https://docs.gitlab.com/ci/runners/configure_runners/) | Job matching, protected runners |
| Storage | GitLab, [Caching in GitLab CI/CD](https://docs.gitlab.com/ci/caching/) and [Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/) | Optional caches, job outputs and durable releases |
| Deploy | GitLab, [Resource group](https://docs.gitlab.com/ci/resource_groups/) and [Deployment approvals](https://docs.gitlab.com/ci/environments/deployment_approvals/) | Concurrency and protected environment approvals |
| Secrets | GitLab, [Use external secrets in CI/CD](https://docs.gitlab.com/ci/secrets/) | Job-scoped secret retrieval |
| Scan | GitLab, [Detect](https://docs.gitlab.com/user/application_security/detect/) and [Offline environments](https://docs.gitlab.com/user/application_security/offline_deployments/) | Report scope, status, mirrored analyzers and separately refreshed metadata |
| Actions | GitHub, [Workflow syntax for GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) | Events, jobs, dependencies and runners |
| Jenkins | Jenkins, [Pipeline Syntax](https://www.jenkins.io/doc/book/pipeline/syntax/) | Declarative steps, parallel stages and agents |
| npm | npm, [npm ci](https://docs.npmjs.com/cli/commands/npm-ci/) | Clean frozen installation and lockfile consistency |
| Version | Preston-Werner et al., [Semantic Versioning 2.0.0](https://semver.org/) | Public interface compatibility labels |
| Images | Docker, [Building best practices](https://docs.docker.com/build/building/best-practices/) and Open Container Initiative, [Content Descriptors](https://specs.opencontainers.org/image-spec/descriptor/) | Base-image inputs, build stages and content digests |
| IaC | HashiCorp, [terraform plan command reference](https://developer.hashicorp.com/terraform/cli/commands/plan) | Desired infrastructure, proposed changes and sensitive plan data |
| BOM | Linux Foundation, [SPDX Specification 3.0.1](https://spdx.github.io/spdx-spec/v3.0.1/) and OWASP Foundation / Ecma International, [CycloneDX 1.7 specification overview](https://cyclonedx.org/specification/overview/) | Component inventory and relationships, format compatibility |
| SLSA | OpenSSF, [Supply-chain Levels for Software Artifacts v1.2, Build: Verifying artifacts](https://slsa.dev/spec/v1.2/verifying-artifacts) | Authenticated provenance, subject digest and expected build parameters |
| GitOps | CNCF OpenGitOps, [GitOps principles](https://opengitops.dev/#principles) | Declarative, versioned and immutable, pulled automatically, continuously reconciled |
| Reliability | Google, [The Site Reliability Workbook, Implementing SLOs](https://sre.google/workbook/implementing-slos/) | Service-level indicators and objectives |
| Delivery | DORA, [Continuous delivery](https://dora.dev/capabilities/continuous-delivery/), [Test automation](https://dora.dev/capabilities/test-automation/) and [Software delivery performance metrics](https://dora.dev/guides/dora-metrics/) | Continuous practices and current five metrics |

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| DevOps fundamentals, agile collaboration and culture | HB main areas, outcomes 1.1, 3.2 | `delivery-lifecycle` |
| Automation and tools, CI and continuous delivery | HB main areas, outcome 1.3 | `continuous-practices`, `pipeline-graphs` |
| Principles, advantages and drawbacks across the lifecycle | HB outcomes 1.2, 1.4 | `delivery-lifecycle`, `continuous-practices` |
| Containerisation across development, test and production | HB outcomes 1.3, 2.1 | `container-pipeline`, `environment-promotion` |
| Design, document and present a delivery pipeline | HB practical application, outcomes 2.2–2.3 | `pipeline-graphs`, capstone |
| Development environment management and troubleshooting | HB outcome 2.4 | `build-inputs`, `release-observability` |
| Scalability, automation and tool selection | HB outcomes 3.1–3.2 | `pipeline-graphs`, `delivery-metrics`, `restricted-delivery` |
| Hosted cloud microservice project and presentation | HB project and seminar | Deferred as a hosted deployment. The capstone supplies a synthetic design, validation and review instead. |
| Test design, execution and quality | KTH content and outcomes | `test-evidence` |
| Continuous integration | KTH content and outcomes | `git-integration`, `continuous-practices`, `pipeline-graphs` |
| Continuous delivery and deployment | KTH content and outcomes | `continuous-practices`, `environment-promotion`, `deployment-recovery` |
| Continuous monitoring | KTH content | `release-observability`, `delivery-metrics` |
| Collaborative platforms and infrastructure automation | KTH outcomes | `git-integration`, `configuration-and-secrets` |
| Microservices and container orchestration | KTH outcomes | `container-pipeline`, `deployment-recovery`, `gitops-reconciliation`. Cluster administration is deferred. |
| Tool evolution and experience with a modern platform | KTH outcomes | `pipeline-graphs`, `delivery-metrics`, capstone |
| Secure lifecycle and compliance evidence | SSDF, SSC | `delivery-lifecycle`, `release-evidence` |
| Scanner coverage and inventory | Scan, BOM | `defensive-checks`, `software-inventory` |
| Origin, content identity and release admission | SLSA, SSC | `signing-and-provenance` |
| Local runner isolation, mirrors and import currency | Runner, Scan | `restricted-delivery` |

## Outline

Prerequisites are the minimum earlier concepts used in each lesson. F indicates a static figure and L an interactive lab.

| Group / unit | Lesson and outcome | Earlier prerequisites | Media |
| --- | --- | --- | --- |
| Foundations / Collaborative delivery | `delivery-lifecycle` — Trace a station change through shared ownership and the operating feedback loop. | Entry knowledge | F |
| | `git-integration` — Choose which revision to review and test before merging. | Lifecycle | F |
| | `continuous-practices` — Classify CI, delivery and deployment using the production trigger. | Git integration | F |
| Foundations / Pipeline engineering | `pipeline-graphs` — Calculate a critical path and explain job readiness and runner constraints. | Continuous practices | F + L pipeline |
| | `build-inputs` — Diagnose locked dependency restoration and select the right cache and artifact. | Pipeline graphs | F + L dependency (inputs) |
| | `test-evidence` — Choose a test layer and explain what a passing report establishes. | Pipeline graphs, build inputs | F |
| Controlled delivery / Release mechanics | `release-artifacts` — Trace an immutable release back to its source and evidence. | Test evidence, build inputs | F |
| | `container-pipeline` — Identify image build inputs and the exact image tested. | Release artifacts | F |
| | `environment-promotion` — Promote a tested digest through a blocking release gate. | Continuous practices, container pipeline | F |
| Controlled delivery / Deployment control | `configuration-and-secrets` — Separate infrastructure, settings and credential authority. | Environment promotion | F |
| | `deployment-recovery` — Choose a rollout and recovery based on observable health and compatibility. | Configuration, environment promotion | F + L deployment |
| | `gitops-reconciliation` — Trace desired state, drift and reconciliation after recovery. | Deployment recovery | F |
| Assurance and operations / Supply chain | `defensive-checks` — Distinguish scanner coverage, execution and policy decisions. | Test evidence, container pipeline | F |
| | `software-inventory` — Connect inventory and advisory evidence to an exact release. | Defensive checks, release artifacts | F |
| | `signing-and-provenance` — Evaluate signature, artifact digest and build expectations separately. | Software inventory, environment promotion | F |
| Assurance and operations / Operating evidence | `restricted-delivery` — Verify required inputs and evidence transfer without external package access. | Build inputs, configuration, signing and provenance | F + L dependency (offline) |
| | `release-observability` — Localise a synthetic delivery failure and confirm recovery at the user boundary. | Deployment recovery, restricted delivery | F + L failure |
| | `delivery-metrics` — Calculate delivery measures and select an improvement consistent with the evidence. | Pipeline graphs, release observability | F + L pipeline |
| | `release-evidence` — Reconstruct a release decision and map it to a stated control. | Signing and provenance, delivery metrics | F |

The course has 19 lessons for a total of **384 min**, including 294 min of lesson work, 30 min of unit checks and 60 min of capstone work. The last unit has four lessons to give compliance evidence its own worked example.

## Drawings and labs

Every lesson opens with an everyday comparison and has three drawings and one lab. Captions are in `content/diagrams.js` and drawings in `figures/`. Calculations are in `labs/models.js` and `labs/delivery-models.js`.

The colours have the same meaning as in Applied Cryptography: orange is unchecked data, blue is the system’s own parts, violet is a credential, green is allowed, red is refused or lost, amber is a rule, limit or time, and grey is unused.

| Lesson | Lab | Opens with |
| --- | --- | --- |
| `delivery-lifecycle` | `install-release`: the day of installation and the day of release | Installed Monday, on from Wednesday |
| `git-integration` | `combined-check`: branch alone, merged result and merge train | Branch alone, green |
| `continuous-practices` | `release-trigger`: how long changes wait and how many go out together | An operator, Tuesday and Thursday |
| `pipeline-graphs` | `pipeline`: job order, dependencies and runner slots | Stage barriers, 2 slots, 18 min |
| `build-inputs` | `dependency`: mirror, cache and outside source | Complete mirror, cold cache |
| `test-evidence` | `test-scope`: which test covers a planted fault | Wrong conversion, unit test |
| `release-artifacts` | `keep-for-rollback`: how long each copy is kept | Needed on day 60, not published |
| `container-pipeline` | `image-platform`: tag, index and platform image | Station asks by tag, arm64 not tested |
| `environment-promotion` | `deploy-queue`: two overlapping installations | 4 min at once, older version stays |
| `configuration-and-secrets` | `credential-lifetime`: how long a copied credential works | 10 min, copied in minute 5 |
| `deployment-recovery` | `deployment`: canary share, error rates and rollback | 10% of requests, 2% errors |
| `gitops-reconciliation` | `reconcile`: changes by hand and in the record | Record and station agree on B |
| `defensive-checks` | `scan-gate`: three reports behind green jobs | One finding and one missing report |
| `software-inventory` | `advisory-match`: what a list recorded during the build and an image list show | encoder-lib 2.3, build list |
| `signing-and-provenance` | `admission-check`: six checks in order | Held at the builder |
| `restricted-delivery` | `dependency`, with the age of the advisory data | 3 days old, may go on |
| `release-observability` | `failure`: four cases and their records | Case A, no record open |
| `delivery-metrics` | `lead-time`: waiting time and pipeline time | 50 + 15 + 25 = 90 min |
| `release-evidence` | `release-sample`: records looked at in one quarter | 1 of 40 |

The times, limits and versions are examples. No lab contacts a runner, a registry or a cluster.

## Notation and measurement

| Symbol | Meaning and unit |
| --- | --- |
| $T_\mathrm{crit}$, $t_j$, $P$ | Ideal critical-path time in minutes, job j duration in minutes, and a directed dependency path. |
| $p$, $e_\mathrm{old}$, $e_\mathrm{new}$, $e$ | Canary traffic fraction and old, new and combined error fractions, all dimensionless. |
| $N$, $N_\mathrm{fail}$, $N_\mathrm{rework}$, $W$, $F$, $C$, $R$ | Production deployment count, failed and rework counts, observation duration in days, deployments per day, change fail fraction and deployment rework fraction. |
| $L$, $t_\mathrm{prod}$, $t_\mathrm{commit}$ | One change's lead time and production and commit timestamps, in a consistent time unit. |

## Future candidates

A hosted microservice project and cluster administration would require their own infrastructure setup and ongoing platform maintenance. Deeper test design, infrastructure architecture and multi-service release coordination belong in dedicated courses. These lessons supply the shared delivery practices.

## Excluded topics

- Exploit development and vulnerability reproduction.
- Live-target scanning and offensive automation.
- Operational control of physical infrastructure.

## Review record

Radar calibration for entry depth used 3 concepts and 2 worked questions each in `what-is-radar` (detection, range, wave, echo, transmitter/receiver; step through the signal) and `how-an-echo-measures-distance` (pulse, delay, colocated range and time units; compare 30 and 80 km). Engineering calibration used 4 concepts and 3 worked questions in `pulse-echo` (round trip, measurement chain, resolution and unambiguous range) and 3 concepts and 3 worked questions in `iq-phasors-spectra` (in-phase/quadrature, aliasing, observation window and padding). Their engineering lesson entries use the pulse and I/Q labs without individual prompts.

The course author cross-checked standards, prerequisite direction, examples and model boundaries on 3 December 2026. The integrated learner-flow results are recorded in the Batch 3 roadmap.

### Implementation validation

- The six focused Node tests exercise the standalone catalog, curriculum order, coverage, references, formula syntax and four pure lab models. The full Node suite passed 130 tests.
- The regular production build and all 90 existing Chromium checks passed. A temporary in-memory registration also built the new course and verified all 76 lesson, width and theme combinations at 320 and 1280 px. The course check included figure label fit, typeset math, all lab controls, overview, sources, reference, answer reveal and completion and score persistence.
- The three GitLab YAML fragments parsed locally. Their POSIX scripts passed the expected paths and rejected an incorrect unit and changed candidate. GitLab event and environment behavior was checked against the official documentation. This validation used no GitLab instance.

Independent technical AI review by Codex Sol on 3 December 2026 covered 19 lessons, 38 practice answers, 41 scored items, 19 figures and four lab models. It reproduced the DORA ledger, candidate/aggregate error rates, boundary cases and local fixture scripts. Integration clarified the required job graph and runner boundary, checked the signer–builder pair and predicate, tied consumed advisory data to the candidate, and corrected rollback eligibility and version/tier guidance. The YAML and local fixture scripts were tested. GitLab runner execution and human subject-matter expert approval are pending.

Claude Sonnet independently reviewed instruction on 3 December 2026. Integration balanced and strengthened assessment choices, replaced the first mechanics check with a conversion fixture that can fail, reserved advisory controls for the restricted-delivery lesson, and linked image anatomy preparation. Exercises now distinguish graph priority from runner capacity, assertion strength from coverage, and simulated checksum mismatch from release identity. The revised lessons include a defensive trust-boundary exercise, evidence-based finding triage and SSDF practice mapping. The 15 min per lesson figures are planning estimates.
