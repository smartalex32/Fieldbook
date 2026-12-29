# Secure Software Engineering course plan

## Audience and scope

Applied entry for STEM practitioners and software developers who can read a function, a small HTTP request/response and a simple database query. Refresh HTTP, identity and components in context. Use international English, explicit units where applicable and synthetic examples. The case is Cedar Watch, a multi-user monitoring app for two research stations. It grows from a read-only dashboard into alert acknowledgement, recorded exports, a restricted build and a maintained release. Work on design, preventive code and decisions over local data. The course ID is `secure-software-engineering`, in Infrastructure & security. Use the existing Fieldbook schema and delegate registration to the integration lead.

Optional preparation, with direct lesson targets:

- Security+, `objective-1-1`, for confidentiality, integrity and availability.
- Applied Cryptography, `tls-and-forward-secrecy`, for channel identity and protection.
- Computer Networking, `http-and-tls`, for request and transport boundaries.
- Software Architecture & System Design, `software-contracts`, for interface and failure contracts.
- DevSecOps & CI/CD, `signing-and-provenance`, for trusted promotion.

Estimate 344 minutes. The 18 lessons with exercises use 14 minutes each, and each unit begins with a four-minute reading. Allow another 30 minutes for six unit assessments and 38 minutes for the capstone.

## Sources and access register

Checked 7 December 2026. Lesson citations pin standard versions where relevant. Fixture constants are editorial policy, expressed as bytes or elapsed seconds, or as counts where indicated.

| Primary source and access | Scope used |
| --- | --- |
| [OWASP Application Security Verification Standard 5.0.0, May 2025](https://asvs.owasp.org/downloads/) · public. [OWASP project](https://owasp.org/projects/asvs) lists 5.0.0 as stable. [Releases](https://github.com/OWASP/ASVS/releases) also lists an automated bleeding-edge build. Tagged chapter files were reachable through GitHub's API when the web listing was unavailable. | Versioned web application verification baseline, chapters V1–V16 as mapped below |
| [Souppaya, Scarfone and Dodson, NIST SP 800-218, SSDF 1.1, February 2022](https://csrc.nist.gov/pubs/sp/800/218/final) · public final. [NIST publication list](https://csrc.nist.gov/projects/ssdf/publications) lists Rev. 1, SSDF 1.2, as draft, published 17 December 2025. | Application of PO, PS, PW and RV practice groups throughout the lifecycle |
| [University of Arizona, SFWE 401 Software Assurance and Security, schedule pp. 5–6](https://ecse.engineering.arizona.edu/sites/ece.engineering.arizona.edu/files/SFWE-401-Syllabus.pdf) · public syllabus. D2L materials are course-restricted and were unnecessary. | Independent syllabus map A |
| [Carnegie Mellon University ECE, 18-335 Secure Software Systems, course description](https://courses.apps.ece.cmu.edu/18335) · public outline. | Independent syllabus map B |
| [Saltzer and Schroeder, The Protection of Information in Computer Systems, §I.A.3, 1975](https://www.cs.virginia.edu/~evans/cs551/saltzer/) · public author text hosted by UVA. [Microsoft Learn, data-flow modelling](https://learn.microsoft.com/en-us/training/modules/tm-create-a-threat-model-using-foundational-data-flow-diagram-elements/) and [Microsoft Cloud Security Benchmark, STRIDE](https://learn.microsoft.com/en-us/security/benchmark/azure/mcsb-v2-devops-security#ds-11-implement-stride-based-threat-modeling) · public. [Schneier, Attack Trees, 1999](https://www.schneier.com/academic/archives/1999/12/attack_trees.html) · public. | Protection principles, DFD notation, STRIDE, AND/OR trees |
| [Rose et al., NIST SP 800-207, Zero Trust Architecture, §2](https://csrc.nist.gov/pubs/sp/800/207/final) and [Hu et al., SP 800-162, ABAC, §2](https://csrc.nist.gov/pubs/sp/800/162/upd2/final) · public final. | Resource access and subject, object, operation and environment attributes |
| [NIST SP 800-63B-4, Authentication and Authenticator Management, §§2, 3.1.1, 4 and 5](https://pages.nist.gov/800-63-4/sp800-63b.html) · public final. | Factors, passwords, account recovery and session lifecycle |
| [IETF RFC 9700, OAuth 2.0 Security Best Current Practice, §2](https://www.rfc-editor.org/rfc/rfc9700.html#section-2), [OpenID Foundation, OpenID Connect Core 1.0 errata set 2, §§2–3](https://openid.net/specs/openid-connect-core-1_0.html) and [IETF RFC 8725, JWT Best Current Practices, §3](https://www.rfc-editor.org/rfc/rfc8725.html#section-3) · public published specifications. | Delegated access, authentication assertions, validation and distinct token contexts |
| [Oracle Java SE 25 JDBC PreparedStatement](https://docs.oracle.com/en/java/javase/25/docs/api/java.sql/java/sql/PreparedStatement.html), [Oracle Java SE 25 Math](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Math.html) and [React DOM common components](https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html) · public API references. | Bound query parameters, checked arithmetic and JSX text rendering |
| [Souppaya et al., NIST SP 800-190, Application Container Security Guide, §§4–5](https://doi.org/10.6028/NIST.SP.800-190), [SLSA v1.2 Build Track, verifying artifacts](https://slsa.dev/spec/v1.2/verifying-artifacts), [NSA/CISA/ODNI open-source software and SBOM recommendations, 2023](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/3613105/nsa-and-esf-partners-release-recommended-practices-for-managing-open-source-sof/), [2026 Minimum Elements for an SBOM](https://www.cyber.gov.au/publication/2026-minimum-elements-for-a-software-bill-of-materials-sbom) · public. | Hardening, supply-chain provenance and component inventory |
| [LLVM project, libFuzzer introduction](https://llvm.org/docs/LibFuzzer.html#introduction) · public. | Defensive, local invariant testing concepts |
| [MITRE CWE programme overview](https://cwe.mitre.org/about/index.html), [CVE Program terminology](https://www.cve.org/Resources/Media/Archives/OldWebsite/about/terminology.html), [FIRST CVSS v4.0 specification](https://www.first.org/cvss/v4.0/specification-document) and [CISA KEV catalogue](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) · public. CVE's current overview needed JavaScript in the direct fetch. The programme's public terminology archive was readable. | Weakness classes, disclosed vulnerability IDs, severity and exploitation evidence |
| [Householder et al., CERT/CC Guide to Coordinated Vulnerability Disclosure](https://certcc.github.io/CERT-Guide-to-CVD/) · public. | Intake, coordination and disclosure |

## Coverage map

This is a selected teaching map. ASVS chapter mappings name relevant requirement groups, and pinned item IDs identify representative requirements exercised by the course. SSDF practice mappings name lifecycle work. Neither framework is used as a certification rubric for Cedar Watch.

| Topic or reference coverage | Lesson IDs |
| --- | --- |
| ASVS scope and evidence, confidentiality/integrity/availability, testable security requirements, SSDF PO.1–PO.4 | `security-requirements` |
| Trust boundaries, attack surface, data-flow diagrams, Microsoft Learn and SSDF PW.1–PW.2 | `data-flow-boundaries` |
| STRIDE, attack trees, defence in depth, least privilege, default-deny, separation of duties, fail-safe behaviour and zero trust. Microsoft Learn, Schneier, Saltzer and Schroeder, SSDF PW.1–PW.2 and NIST SP 800-207. | `threats-and-design` |
| Input and business rules, SQL and other interpreter separation, ASVS V1/V2/V4, including `v5.0.0-1.2.4` (bound queries), `v5.0.0-2.2.1` (expected shape and limits) and `v5.0.0-2.2.2` (trusted validation), SSDF PW.5 | `input-contracts` |
| Cross-site scripting and cross-site request forgery prevention, ASVS V1–V3 | `browser-boundaries` |
| SSRF, path traversal and file handling, ASVS V1.3.6, V5.3–V5.4, V13.2.4–V13.2.5 and V15.3.2, SSDF PW.5 | `files-and-egress` |
| Bounds, memory and integer safety, unsafe deserialisation, ASVS V1.4–V1.5 and V2, SSDF PW.5–PW.6 | `safe-parsing` |
| Races, atomic invariants and duplicate delivery, ASVS V2/V15.4, including `v5.0.0-15.4.2` (atomic check and write), SSDF PW.5 | `atomic-state` |
| Data exposure, cryptographic protection boundaries, errors and logging, ASVS V11/V12/V14, V15.3.1, and V16, including `v5.0.0-16.2.5` (sensitive data handling) and `v5.0.0-16.3.2` (authorisation denial records) | `private-data` |
| Factors, password security, sessions, cookie controls and recovery, ASVS V6/V7 | `people-and-sessions` |
| RBAC/ABAC, object and tenant authorisation, ASVS V8, including `v5.0.0-8.2.2` (object scope), `v5.0.0-8.3.1` (trusted enforcement) and `v5.0.0-8.4.1` (tenant isolation), NIST SP 800-162 | `object-authorisation` |
| OAuth vs OIDC, JWT and service identity, ASVS V9/V10/V12 | `delegation-and-service-identity` |
| Secrets, secure configuration, containers, segmentation, ASVS V12/V13, SSDF PO.5/PW.9 | `runtime-boundaries` |
| Dependencies, scanning, software bills of materials, provenance, secure builds and restricted networks, ASVS V15.1.2 and V15.2.4, SSDF PS.1–PS.3/PW.4/PW.6 | `build-and-supply-chain` |
| Release identity, scoped evidence and exception decisions, SSDF PO.4/PS.2–PS.3 | `release-evidence` |
| Code review, SAST/DAST/SCA, local defensive fuzz and regression tests, SSDF PW.2/PW.7–PW.8 | `defensive-verification` |
| CWE/CVE/CVSS, inventory match, exposure and remediation priority, ASVS V15.1.1 and V15.2.1, SSDF RV.1–RV.2 | `vulnerability-triage` |
| Monitoring, coordinated disclosure, fix and root cause, retention and lifecycle evidence, ASVS V16, SSDF RV.1–RV.3 | `monitor-and-respond` |
| ASVS V17 WebRTC | Deferred. Cedar Watch uses ordinary browser requests. |

## Syllabus coverage

| Reference | Topic | Destination |
| --- | --- | --- |
| A modules 1–2 | Assurance, losses and secure lifecycle | `security-requirements`, `release-evidence`, `monitor-and-respond` |
| A module 3 | Threat modelling, STRIDE | `data-flow-boundaries`, `threats-and-design` |
| A module 3 | DREAD and OCTAVE | Deferred. The exercise prioritises by explicit impact, exposure and evidence. |
| A module 4 | Weaknesses, CWE | `safe-parsing`, `atomic-state`, `vulnerability-triage` |
| A module 4 | Bugs Framework | Deferred. One weakness taxonomy suffices for the project. |
| A modules 4 and 6 | Vulnerability construction and attack exercises | Excluded for defensive scope. |
| A modules 5–6 | Permissions, defensive coding, static tests | `threats-and-design`, `input-contracts`, `object-authorisation`, `defensive-verification` |
| A module 7 | Coordinated disclosure | `monitor-and-respond` |
| A modules 8–9 | Maturity models and jurisdiction/sector regulations | Deferred. Organisational maturity and legal obligations require separate assessment frameworks. |
| B topics | Design process and language, OS, database and distributed platform choices | `threats-and-design`, `input-contracts`, `safe-parsing`, `atomic-state`, `delegation-and-service-identity`, `runtime-boundaries` |
| B topics | Buffer safety, races, auditing and software properties | `safe-parsing`, `atomic-state`, `private-data`, `defensive-verification` |
| B topics | Open versus closed development | `build-and-supply-chain` for auditable inputs across both source models. Licensing and comparative claims about inherent security are deferred. |
| B topics | Watermarking, code obfuscation and tamper-resistant software | Deferred. These require different mechanisms and objectives. |
| B topics | Software as a mechanism for attack | Excluded for defensive scope. |

## Outline

The [lesson concept map](batch-09/lesson-flow.md#secure-software-engineering) lists the orientation readings and preparation alongside the practice lessons.

| Group and unit | Lesson | Prerequisites within course | Outcome and media |
| --- | --- | --- | --- |
| Design / Protection requirements | `security-requirements` | Entry knowledge | Specify a measurable disclosure, modification or availability requirement. |
| | `data-flow-boundaries` | security-requirements | Identify who must check an assumption on a flow. DFD lab. |
| | `threats-and-design` | data-flow-boundaries | Attach preventive controls and checks to design-level threat categories and AND/OR dependencies. |
| Implementation / Inputs and browser boundaries | `input-contracts` | threats-and-design | Apply a typed input contract and keep interpreter syntax under code control. Validation lab. |
| | `browser-boundaries` | input-contracts | Choose text rendering and independent request checks for browser state changes. |
| | `files-and-egress` | input-contracts, data-flow-boundaries | Keep file names and request destinations inside explicit authority. |
| Implementation / Processing and data | `safe-parsing` | input-contracts | Bound allocation and parse inert data with explicit types and sizes. |
| | `atomic-state` | safe-parsing, threats-and-design | Preserve single acknowledgement and distinct approval under stale snapshots. State lab. |
| | `private-data` | atomic-state, files-and-egress | Derive a safe response and a minimally useful audit record from one rejected operation. |
| Implementation / Identity and access | `people-and-sessions` | browser-boundaries, private-data | Define login, renewal, expiry and revoke boundaries. |
| | `object-authorisation` | people-and-sessions, atomic-state | Compute decisions with server-known membership, object scope and actor separation. Policy lab. |
| | `delegation-and-service-identity` | object-authorisation, people-and-sessions | Distinguish delegated API permission, sign-in assertions and workload identity. Token-flow figure and token lab. |
| Operations / Delivery and release | `runtime-boundaries` | delegation-and-service-identity, files-and-egress | Assign service-specific secrets, network permissions and runtime defaults. |
| | `build-and-supply-chain` | runtime-boundaries | Tie dependencies, build and restricted promotion checks to one artifact. |
| | `release-evidence` | build-and-supply-chain, object-authorisation | Decide whether available evidence covers the candidate and environment. Evidence lab. |
| Operations / Verification and response | `defensive-verification` | release-evidence, input-contracts, atomic-state | Design review and bounded tests against a stated invariant. |
| | `vulnerability-triage` | defensive-verification, build-and-supply-chain | Rank remediation from applicability, exposure and impact. |
| | `monitor-and-respond` | vulnerability-triage, private-data | Close the loop from signal to fix, disclosure and a regression requirement. |

## Labs and assessment register

| Model | Controls and assumptions | Independent reference and limiting cases |
| --- | --- | --- |
| `flow-boundaries` | Pick a directed flow and user or export view. Fixed local actor, process and store topology. Crossing means different trust zones. | Hand-enumerate flows and zones. Verify same-zone and crossing edges, missing flow and view. |
| `reading-validation` | Pick sensor, sample count (0–34) and measured bytes (0–136) with sliders. Known sensor, 1–32 samples, exactly 4 bytes/sample and 128 bytes maximum. Floor/ceiling limits include equality. | Enumerate allowed integers and compute expected sizes by repeated addition. Verify zero, 1, 32, 33, unequal size and non-integers. |
| `acknowledgement-state` | Two authorised operators share a captured version, choose submission order and second snapshot version. The model is a single atomic state transition. | Only the first current-version pending request can advance state. Check stale compare, replay, already acknowledged, both orders and no version wrap. |
| `access-matrix` | Pick principal, action, alert and membership status, inspect the matrix and reasons. Use fixed server-known object facts. | Hand-authored truth table over all principals and actions. Check other tenant, suspended/missing subject, expired membership and same requester/approver. |
| `release-review` | Choose sealed, stale-advisory, missing-deployment or mixed-digest records. Required scopes are bound to the candidate, and a synthetic advisory freshness policy is explicit. | Hand-classify unchanged, stale, absent, failed and mismatched cases. Check exactly at freshness limit, future age and missing candidate. |

Each lesson gets a worked exercise and one scored item. Each unit assessment combines its lessons with two decisions. Stable course capstone ID `cedar-watch-release`. Learners record a boundary control, validation and access rows, a release decision and one lifecycle response. Include a reference result and an evidence ledger linking requirement, check, candidate, scope, result, limitation and owner. Scored choices measure interpretation. The project has a separate self-review rubric.

| Verification | Evidence and limit |
| --- | --- |
| Author source and terminology check | Trace every control family to the primary lesson references. Validate code examples as excerpts with explicit preconditions. |
| Analytical fixture check | Exercise known-answer, exhaustive finite policy and limiting cases with Node. Models have no network or live identities. |
| Security and instructional review | Author review verifies controls, keying, progression and safety. The [independent review](batch-09/secure-software-review.md) also checked assessment keying and progression. Human subject-matter approval is pending. |
| Runtime evidence required | Verify identity provider settings, token and session lifecycle, database isolation and concurrent transactions, file quarantine, egress and container policy, trusted builder and deployed digests, logging, retention and alert delivery in the actual environment. |
| Human decisions required | Review data classification, operational failure behaviour, exception risk and expiry, incident escalation and coordinated disclosure. |
| Fieldbook integration | Verify registry and direct routes, mobile and desktop interaction, persistence, both themes and adversarial UI on the integration branch. |

## Drawings and labs

Every lesson opens with an everyday comparison. Practice lessons have two to four drawings and one lab, and unit introductions have two drawings. Captions are in `content/diagrams.js` and drawings in `figures/`. Calculations are in `labs/models.js`, `labs/flows.js` and `labs/lab-models.js`.

The colours have the same meaning as in Applied Cryptography: orange is unchecked data, blue is the system’s own parts, violet is a credential, green is allowed, red is refused or leaked, amber is a rule, limit or time, and grey is unused.

| Lesson | Lab | Opens with |
| --- | --- | --- |
| `security-requirements` | `requirement-check`: one read, and a report of the allowed and the denied case | North reading, tenant rule on |
| `data-flow-boundaries` | `flow-boundaries`: what is sent on each arrow and where it is checked | Dashboard, reading request |
| `threats-and-design` | `attack-tree-review`: protections that close OR and AND branches | Both paths open |
| `input-contracts` | `reading-validation`: every byte of a batch, grouped by sample | 8 samples, 32 bytes |
| `browser-boundaries` | `request-intent`: cookie and token on a real and a false request | Dashboard, token check on |
| `files-and-egress` | `outgoing-request`: approved list and egress rule | Approved archive, both controls on |
| `safe-parsing` | `check-then-convert`: bits of a count before and after narrowing | 2³² + 8, check first |
| `atomic-state` | `acknowledgement-state`: two operators and one stored version | Jules first, Lee with version 4 |
| `private-data` | `log-fields`: fields, the questions they answer and what they expose | Six fields, one of them not needed |
| `people-and-sessions` | `session-clock`: idle limit, sign-out and a copied session | 105 minutes, still signed in |
| `object-authorisation` | `access-matrix`: four gates and all answers for one person | Morgan approves the North export |
| `delegation-and-service-identity` | `token-desk`: five checks at the readings API | Access token, North |
| `runtime-boundaries` | `service-reach`: what a taken-over worker reaches | Shared credential, no network rules |
| `build-and-supply-chain` | `digest-join`: a changed package and three records | Version 2.1, all records fit |
| `release-evidence` | `release-review`: four packets for one candidate | All four records fit |
| `defensive-verification` | `validator-map`: 4,386 pairs and two planted faults | Correct rule |
| `vulnerability-triage` | `finding-order`: presence and exploitation before the score | A absent, B in use |
| `monitor-and-respond` | `denial-rate`: refusals, attempts and lost events | 12 of 40, none lost |

The limits, times and readings are examples. No lab sends anything or contains a working attack.

## Future candidates

Formal verification beyond simple invariants, maturity assessment, risk-method comparisons, WebRTC, watermarking and specialised platform protections. Regulatory and notification obligations require jurisdiction-specific treatment.

## Excluded topics

Exploit construction, vulnerability reproduction, payload recipes, live-target workflows and offensive automation are outside the defensive scope.

## Implementation verification

### Maintainability review

The plan was committed first at `a90d936`. The manifest indexes on its own, and the five inline lesson links resolve in the published catalog. The author reviewed course-local ownership, lazy components, existing schema entry points and stable IDs. Codex checked the security and instructional scope on 7 December 2026 against the tagged ASVS requirements, SSDF practices and two independent syllabi. The author review corrected the Security+ preparation target and replaced a broken supply-chain landing page with the publisher’s report. The Java excerpts compiled with OpenJDK 25 and the size helper returned 4 and 128 bytes at the bounds while rejecting 0, 33 and the maximum integer. TypeScript strict checking and an independent run accepted counts 1 and 32 and rejected five off-contract inputs. The JSX rendering excerpt escaped ordinary angle-bracket and ampersand text as intended.

The finite model tests cover the six DFD flows, 13,755 sample-policy rows and malformed numeric values, both atomic orderings and replay or version limits, 420 access-matrix cases and exact reasons for important denials, and release digest, environment, missing evidence, age and duplicate checks. The separate archive, runtime identity, authorisation, storage and monitoring claims in the verification register still require deployed evidence. The independent instructional review is recorded in the batch report. Human subject-matter review remains pending.

### Desktop acceptance

Chromium at 1,280 × 800 in light and dark themes ran against a production build with a temporary in-memory catalog entry. It opened all 18 lesson routes, checked five lab results and resets, verified glossary and diagram focus, revealed practice, checked concept search and all five preparation links, and verified knowledge, unit and capstone scoring and persistent progress.

### Mobile acceptance

Chromium simulated touch at 390 × 800 and 320 × 800 in both themes. All 18 lessons, lab inputs and results, reference, sources and capstone fit the viewport. Touch opened and closed the interactive diagram and reset the labs. Controls had accessible names and scoring and completion endured reload in the exercised flows.

### Adversarial UI testing

At 320 and 1,280 px, both themes passed a 200% root text size, an unbroken multilingual access-matrix label, and absent membership and invalid count decisions. Standard-size checks also exercised empty, fractional, oversize and mismatched batch input, stale and refreshed acknowledgement snapshots, cross-tenant permissions, and three evidence holds. A deliberately deferred lab module showed the loading state and recovered after navigating away and back. The course checks used a temporary Vite registration and headless Playwright. Registry wiring and final integrated acceptance belong to the Batch 9 integration branch.

### Repository checks

`npm test` passed 472 tests, including all six focused checks. Three PostgreSQL-backed tests were skipped because dedicated databases were unavailable. `npm run typecheck`, `npm run build` and the separate course-inclusive production build passed. The full Chromium run passed 362 tests and encountered three `ERR_CONNECTION_REFUSED` failures before navigating to an existing Sensors & Aerospace fixture. The complete seven-test Sensors & Aerospace spec passed on a dedicated port, including all three affected cases.
