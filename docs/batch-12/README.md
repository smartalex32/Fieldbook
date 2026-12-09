# Batch 12 completion report

Infrastructure & Engineering Analysis registers five courses on the integration branch. The catalog grows from **59 to 64 courses**, from **1,536 to 1,660 lessons**, and from **1,282 to 1,330 scored assessments**. The six reservations in Batches 13–14 bring the target to 70. The five independent AI reviews have implementation dispositions, and the final integration gate passed. Human subject-matter approval is pending for all five courses.

| Course and plan | Groups | Units | Lessons | Figures | Labs | Scored assessments | Scored questions |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Kubernetes & Orchestration](../kubernetes-orchestration-course-plan.md) | 3 | 6 | 30 | 6 | 5 | 8 | 27 |
| [Software Modernization](../software-modernization-course-plan.md) | 3 | 6 | 25 | 4 | 2 | 8 | 27 |
| [Engineering Economics](../engineering-economics-course-plan.md) | 3 | 8 | 28 | 6 | 5 | 13 | 31 |
| [Risk Management & Decision Analysis](../risk-management-decision-analysis-course-plan.md) | 3 | 4 | 15 | 4 | 3 | 6 | 16 |
| [Root Cause Analysis](../root-cause-analysis-course-plan.md) | 3 | 7 | 26 | 4 | 4 | 13 | 27 |
| **Batch total** | **15** | **31** | **124** | **24** | **19** | **48** | **128** |

The assessments include 31 unit reviews, 12 knowledge checks and five capstones. The courses add 170 glossary entries and 21 distinct optional preparation links. A production route inventory counted 24 rendered figures at 23 lesson placements because the software dependency comparison uses two panels together.

## Coverage and sources

| Course | Covered application | Deferred specialist depth | Curriculum anchors |
| --- | --- | --- | --- |
| Kubernetes | Trace the control plane and reconciliation, place and scale workloads, route traffic, bind persistent storage, distinguish isolation layers, and diagnose a stalled release with a recorded recovery decision. Extend Containerization's image and runtime model. | Live cluster installation and drills, scheduler plugins, CNI and CSI implementation, production operator development. | CNCF Certified Kubernetes Administrator v1.37 and Burns, Beda, Hightower and Evenson, *Kubernetes: Up and Running*, 3rd edition. Kubernetes and related projects' public docs verify version-specific behavior. |
| Software Modernization | Recover existing architecture, characterize behavior, isolate incremental changes, stage contracts and data, and demonstrate acceptance or recovery before retiring an old route. Includes executable Java and JavaScript/TypeScript cases. | Fleet migrations, production change data capture, large-scale recovery and formal canary inference. | IEEE SWEBOK v4 maintenance knowledge area and Carnegie Mellon SEI's *Modernizing Legacy Systems*. Java and TypeScript tooling documentation checks the runnable cases. |
| Engineering Economics | Compare comparable service plans using dated costs and benefits, alternative worth measures, replacement, hypothetical depreciation and tax effects, and switching analysis. The Amberwater capstone asks for a reproducible investment recommendation. | Cost of capital, financing structures, jurisdiction-specific tax, and formal portfolio optimization. | UC Davis ENG 106 and Georgia Tech ISyE 3025, cross-checked with NIST Handbook 135e2025 and IIT Roorkee's engineering economic analysis outline. |
| Risk and Decision Analysis | Classify and calibrate risk, roll back conditional decisions, propagate uncertainty, and test a mitigation with fault trees, FMEA and weighted trade criteria. The Alder capstone combines risk and decision evidence. | Bayesian inference and formal elicitation, noisy information and richer utility models, advanced simulation and time-dependent reliability. | MIT IDS.333 and NASA's *Risk-Informed Decision Making Handbook*, with MIT 22.38 and public risk-matrix, fault-tree, FMEA and multi-criteria references. |
| Root Cause Analysis | Bound uncertain clocks, keep alternative causes open, check logic and barriers, isolate changes, and verify a correction at comparable exposure. Worked cases cover software, simulation, performance and infrastructure. | Formal causal identification, safety investigation procedures, quantitative fault-tree probability and legal chain of custody. | U.S. DOE RCA guidance and ASQ tools, with Google SRE for postmortems and NASA's public fault-tree handbook for Boolean reasoning. |

The plans mark the first use of each prerequisite and map examples and experiments to public sources. The synthetic scenarios document simplifying assumptions and preserve the evidence needed to reproduce results. Review status is tracked separately from human approval.

## Provider assignments and design

Codex/Sol wrote the batch design locally using the saved [Gemini Batch 11 visual contract](../batch-11/visual-design.md#1-shared-visual-token-and-accessibility-contract-all-5-courses). The preceding quota limits made both Gemini and Claude unavailable for these assignments. Three independent Codex/Sol authoring worktrees developed Kubernetes, Software Modernization and Risk Management & Decision Analysis. The integration lead authored Economics and Root Cause Analysis and owns registry, shared validation and review disposition. Separate Codex/Sol sessions conduct the five independent course reviews. [Batch 12 visual decisions](visual-design.md)

The new labs use course-owned deterministic models with lazy renderers and existing Fieldbook plot, figure, disclosure and reset UI. The scheduling labs expose node requests and blockers, modernization separates compatibility from cutover authority, and Economics records dated cash flows and financial switches. Risk labs expose branch probabilities and mitigation gates. Diagnosis screens distinguish raw record intervals, proposed explanations, and the results and limitations of a discriminating test.

## Independent review and dispositions

- Kubernetes now exposes a reproducible evidence packet with pinned release and rollback digests, worker placement, backend membership and verified index responses. Learners can compare a valid restore against an HTTP 200 with stale content. The lab separates backend selection from request forwarding and states its rollout retirement policy. Expanded figures display and describe their original captions in the modal. [Kubernetes review and disposition](reviews/kubernetes-orchestration.md#course-local-implementation-disposition)
- Software Modernization now requires an observed compatible write and fresh keyed comparison, then records distinct shadow and candidate cohort windows before rising traffic shares. The capstone links both executable cases and provides a recovery ledger. The integrated overview displays each optional refresher once. [Modernization review and disposition](reviews/software-modernization.md#implementation-disposition)
- Economics now counts interim outflows in simple and discounted payback, distinguishes payments from conversion factors, names the equal-cost retention policy, and leads learners through complete two- and three-year ledgers. Three revised forms preserve identifiers and use revision 2. Narrow rate sliders and wide ledger keyboard control passed targeted tests. [Economics review and disposition](reviews/engineering-economics.md#implementation-disposition)
- Risk Management now states the persistence and common-supply assumptions, separates eligibility at one estimate from acceptance across a credible range, and assesses conditional rollback and weight switching. Narrow evidence tables support Arrow, Home and End navigation in both engines. [Risk review and disposition](reviews/risk-management-decision-analysis.md#disposition)
- Root Cause Analysis now executes separate versioned parser and cache-key comparisons and exposes raw input, accepted values and payload identity. The revised capstone references exact records and keeps its solution behind a revealable practice answer. Keyboard and pointer probes reached Reset by the ordinary lesson interaction in both engines. [Root Cause Analysis review and disposition](reviews/root-cause-analysis.md#implementation-disposition)

## Integrated validation

| Check | Result |
| --- | --- |
| Frozen release candidate | Commit `a7fc171` passed 734 PostgreSQL-backed Node tests without skips, type checking, the production build, four Chromium platform checks and three runtime checks. |
| Frozen production browser matrix | 138 passed, 69 each in Chromium and WebKit. |
| Final Chromium catalog and Sensors & Aerospace navigation | 60 passed. |
| Final accessibility scan | All 76 scans fit their viewport. Four target-size findings came from partial sticky-header occlusion. Each flagged control passed nine-point hit testing and the repeated rule when centred in view. |
| Node with fresh PostgreSQL databases | 728 passed, 0 skipped. |
| Type checking and production build | Passed. Vite entry 9,047.80 kB minified and 3,049.47 kB gzip at registration. |
| Five-course production browser matrix | 122 passed, 61 each in Chromium and WebKit. |
| Released compatibility | Both the frozen original 54 and Batch 11 registry replays passed. That exercises 2,116 original and 2,380 prior-batch bookmark routes, and 1,200 original and 1,282 prior-batch saved assessments. |
| PostgreSQL-backed Chromium platform suite | Four passed, covering account separation, progress migration, curator updates and recovery. A preliminary invocation stopped before test discovery because it used the Node database variable. The corrected invocation used `PLATFORM_BROWSER_DATABASE_URL`. |
| Runtime smoke | Node HTTP and public and private Worker HTTP checks passed. |
| Full Chromium at the registration checkpoint | An isolated checkout passed 698 of 698. A live integration run passed 696 of 698 while sources changed. One test looked for the old duplicated preparation labels after registration deduplicated them. The other was a desktop capstone test locator that matched a sidebar and task link. The locator now scopes to the task area. The revised course browser checks passed against frozen build output. |
| Full WebKit on the live integration checkout | 688 of 698 passed. Eight failures match the frozen baseline, covering two account flows, five curator flows and the narrow equation-legend interaction. Computational Geometry's desktop scoring check and the stale Risk preparation-label assertion failed in the live run. Both passed against frozen production output with the updated test checkout, alongside the related Geometry keyboard check. |
| Reviewed-course production rehearsals | The updated Economics and Root Cause Analysis cases passed all 36 focused checks. The integrated Kubernetes update passed 36 checks, 18 per engine. The expanded diagram shared regression passed four touch checks and four separate keyboard probes. |
| Software Modernization review revision | 28 production checks passed, 14 per engine, after the integration of the two fresh-evidence gate fixes and capstone links. |
| Frozen review checkpoint | The archive at `1b1c601` passed 732 PostgreSQL-backed Node tests, type checking, production build, four platform browser cases and three runtime checks. Two course handoffs remained at this point. |
| Draft assessment replay | The five-course registration snapshot keeps all lesson, assessment and previously scored item IDs. Forty-two draft scores still load. Six substantially revised forms use revision 2 and require a fresh attempt. These forms first appear in Batch 12. |

### Maintainability review

The integration keeps preparation in the catalog map and adds no shared lab components. Course manifests can be indexed independently. The shared registry test checks every published new lesson, overview, reference, sources and assessment route, nonblocking preparations, prerequisite order, reachable checks and absence of cycles. The labs share course-local models with focused tests for boundary inputs and expected outputs. Figure renderers, labs and the course Sources views are lazy.

### Desktop and mobile acceptance

The frozen production matrix exercised 1,280 and 320 px viewports in both themes, keyboard interaction, 200% root text, reduced motion and emulated phone touch. Its workflows include advancing and recovering rollouts, refusing premature data and traffic promotion, opening the last ledger column, viewing a replacement tie, checking input provenance and following scoring and completion separately. The Kubernetes rehearsal's shared theme, font and guest-session warnings reproduced in its baseline checkout. Root Cause Analysis verifies that an open evidence disclosure persists as the learner changes replay stages.

### Adversarial UI testing

The individual plans record empty or indeterminate inputs, blocked progression, missing shadow evidence, reversed ordering, rate and interval boundaries, and shared dependencies. Earlier target scans identified 16 px pointer sliders in Economics and Kubernetes. These now expose 28 px targets for narrow pointer viewports and retain Fieldbook's 44 px touch minimum. One earlier Kubernetes browser attempt caught trace text under the adapting sticky navigation during a 200% layout change. The release test verifies that the header and lesson navigation report their resized heights before checking the disclosure's hit point. All eight browser permutations passed.

The final scan exercised 19 labs in both themes at 320 and 1,280 px. The only rule flagged selected controls in the Economics and Modernization labs at two partially obscured 320 px scroll positions. Centred retests hit the full 28 px slider and 44 px button and produced no target-size violations. The Root Cause Analysis jump and keyboard path likewise reached Reset at both widths. Firefox's independent review attempts stopped before page load with a local profile-folder error.

### Catalog performance

| Frozen build | Initial compressed JavaScript | Additional Radar lab JavaScript | First-card median and range |
| --- | ---: | ---: | --- |
| Original 54-course catalog | 2,669,978 bytes | 44,663 bytes | 180 ms, 174–184 ms |
| Batch 11 | 2,967,220 bytes | 44,705 bytes | 193 ms, 189–199 ms |
| Batch 12 | 3,105,790 bytes | 44,748 bytes | 197 ms, 194–199 ms |

The final Vite entry is 9,045.54 kB minified and 3,050.50 kB gzip. The loopback Chromium probe measured 138,570 additional compressed bytes in the initial catalog, up 4.7% from Batch 11. The existing Radar lab added 43 bytes in the same probe. The five-context timing ranges overlap and describe this local host. Vite retains its large-entry and dependency directive warnings. [Probe and baseline](../batches-11-14/preflight.md#validation-setup)

## Human review

Human experts still need to evaluate Kubernetes controller and site recovery assumptions, Java and TypeScript migration evidence, replacement and accounting conventions, the reliability model's assumptions and acceptance criteria, and the incident evidence and corrective action scope. Instructors should attempt the capstones using the displayed evidence, project criteria and entry skills. Physical-device and screen-reader checks remain open.

## Optional cross-course sequences

- Take Linux and Containerization into Kubernetes and carry a service's failure and recovery evidence into Observability.
- Use Software Testing and Architecture to prepare for Software Modernization. Use Root Cause Analysis to investigate a divergence observed in the migrated route.
- Start with Engineering Economics to produce defensible comparable costs, then use Risk & Decision Analysis to evaluate uncertain consequences and a mitigation. Return to Systems Engineering to frame the trade study and scope.
- Pair VV&A with Root Cause Analysis for a simulation discrepancy. Use the verification claim, the exact reference and the isolation result to explain when a decision can resume.

## Retrospective

Independent reviewers distinguished the evidence a learner could reproduce from the observations a simulation supplied. The revised Cedar packets and modernization gates now identify a record, version or window wherever the lesson asks for evidence that supports a decision. Verifying exact, unique preparation destinations caught overlapping ownership between course manifests and the registry. Freezing the build and test manifests together protects evidence from changes during a long live browser run. Separate checks for sticky navigation and exposed hit targets make narrow-layout scan findings easier to reproduce.
