# Digital Engineering & MBSE course plan

## Audience and scope

For STEM professionals, including software engineers new to systems engineering. Assume basic algebra, SI units and the ability to read a simple flow chart. No SysML tool, modelling background or municipal operating experience is required. The course uses international English and SI units. The requested course ID, scope and standards supersede the brief's respective defaults. The audience follows the brief default, no checkpoint was requested, and the two independent curricula inform the scope. No specialised hazardous topic is required. All station identifiers, timings, energy figures, configurations, observations and decisions are invented for instruction.

The course follows a municipal water-level and weather monitoring station, ST-01. A persistent water-level threshold crossing under nominal connectivity drives R-17. The 35 s requirement becomes a proposed 20 s requirement. Learners follow this change through P-03 (sample period), the controller, IF-02 (telemetry and durable acknowledgement), the timing and power analyses, VC-17 (verification case), and the result tied to an earlier baseline. Baseline values are 30 s sampling, 5 s downstream processing and acknowledgement, 0.80 W idle draw, 6 J extra energy per cycle and a 1.15 W budget. The stage-time allocation and power budget are project decisions.

### Fieldbook handoffs

The registry supplies optional preparation links. The manifest teaches the required refreshers locally.

| Course | Published lesson | Use |
| --- | --- | --- |
| [Systems Engineering](../src/courses/systems-engineering/course.js) | `system-lifecycle`, `measurable-requirements`, `architecture-views`, `configuration-change` | Lifecycle, requirements development, architecture descriptions and change control |
| [Modeling & Simulation](../src/courses/modeling-simulation/course.js) | `intended-use`, `discrete-events` | Scope an analysis and develop an executable event model |
| [Software Architecture & System Design](../src/courses/software-architecture-system-design/course.js) | `software-contracts`, `events-and-delivery`, `architecture-decisions` | Deepen schema contracts, duplicate handling and decision records |
| [Verification, Validation & Accreditation](../src/courses/verification-validation-accreditation/course.js) | `acceptance-and-traceability`, `reproducible-baselines` | Build evidence and decide whether it applies to a configuration |

## Sources

Public sources checked 2026-12-03. Specifications inform terminology and examples. The station diagrams are original teaching sketches.

- Object Management Group (OMG), *OMG Systems Modeling Language (OMG SysML)*, v1.7, formal/24-01-07, formally adopted June 2024. Clauses 7–17 cover the language's structure, behaviour, allocation, requirements and profiles. [Edition record](https://www.omg.org/spec/SysML/1.7/) · [PDF](https://www.omg.org/spec/SysML/1.7/PDF)
- OMG, *OMG Systems Modeling Language (SysML)*, v2.0. OMG records June 2025 adoption and lists formal publication in September 2025. Part 1, *Language Specification*, is the March 2026 editorial PDF, formal/2026-03-02. Clause 7 covers definitions/usages, requirements, behaviour, constraints, cases, views and viewpoints. Part 2, *SysML v1 to SysML v2 Transformation*, formal/2026-03-03, addresses version migration. [Adoption summary](https://www.omg.org/sysml/) · [Formal catalog](https://www.omg.org/specifications/) · [Edition record](https://www.omg.org/spec/SysML/2.0/) · [Language PDF](https://www.omg.org/spec/SysML/2.0/Language/PDF) · [Transformation PDF](https://www.omg.org/spec/SysML/2.0/Transformation/PDF)
- OMG, *Systems Modeling API and Services*, v1.0, formal September 2025. The linked March 2026 edition PDF is formal/2026-03-04. Clauses 7–8 describe service concepts and REST/HTTP and OSLC bindings. [Edition record](https://www.omg.org/spec/SystemsModelingAPI/1.0/) · [PDF](https://www.omg.org/spec/SystemsModelingAPI/1.0/PDF)
- OMG, *Kernel Modeling Language (KerML)* v1.0, §10.2–10.3, covers interchange projects and project packages. [Specification PDF](https://www.omg.org/spec/KerML/1.0/PDF)
- ISO/IEC/IEEE 42010:2022, *Software, systems and enterprise — Architecture description*, second edition, November 2022. The public abstract establishes scope, architecture versus description, and viewpoints/model kinds. The course makes no conformance claim and uses the public material. [ISO edition record and abstract](https://www.iso.org/standard/74393.html)
- U.S. Department of Defense, *DoD Instruction 5000.97, Digital Engineering*, 21 December 2023. §§1.1–1.2 define applicability and policy, §§3.1–3.2 address capability, and §§3.3–3.5 address training, implementation and authoritative sources. This is organisational policy. [Official instruction](https://www.esd.whs.mil/Portals/54/Documents/DD/issuances/dodi/500097p.PDF)
- Jeffrey Voas, Peter Mell, Phillip Laplante and Vartan Piroumian, *Security and Trust Considerations for Digital Twin Technology*, NIST IR 8356, final, February 2025. §§2–3 and 9 address definition, simulation and trust/synchronisation. [NIST publication](https://csrc.nist.gov/pubs/ir/8356/final)
- NASA, *NASA Systems Engineering Handbook*, NASA/SP-2016-6105 Rev 2, 2016. §§4–6 address needs, design, product realisation and technical management. It informs requirements and evidence practice and is organisational guidance. [NASA handbook](https://www.nasa.gov/reference/systems-engineering-handbook/)
- Leon F. McGinnis and Chris Paredis, Georgia Institute of Technology, *ISyE 4xxx/ME 4803 section M: Model Based Systems Engineering*, Fall 2010 syllabus, Course Topics pp. 2–3. Used as an independent v1-era curricular outline. [Syllabus](https://www.me.gatech.edu/files/ug/ME4803M.pdf)
- MIT Learn, *What are the key concepts covered in Model-Based Systems Engineering?*, updated 21 January 2026, items 1–21. Used as an independent decision- and integration-oriented outline. [Official course outline](https://support.learn.mit.edu/hc/en-us/articles/42201697863323-What-are-the-key-concepts-covered-in-Model-Based-Systems-Engineering)

## Coverage map

The map distinguishes the supporting lessons from full notation or tool proficiency. Isolated syntax, including pins, swimlanes, generalisation and interaction references, is introduced at recognition level.

| Topic | Reference | Destination |
| --- | --- | --- |
| Introductory modelling and object-oriented thinking | Georgia Tech 1a | `model-abstraction`, `sysml-versions`. Proprietary tool operation deferred |
| Systematic design, cross-cutting aspects and verification overview | Georgia Tech 1b | `requirements-and-traceability`, `system-context`, `verification-and-validation` |
| Packages, blocks, properties, generalisation, composition, ports, flows, block definition and internal block diagrams | Georgia Tech 2a | `structure-and-interfaces`, `sysml-versions` |
| Activities, actions, object flow, parameters, pins, allocation and swimlanes | Georgia Tech 2b | `functions-and-activities` |
| Lifelines, synchronous/asynchronous messages and interaction references | Georgia Tech 2c | `sequence-and-viewpoints` |
| States, actions, transitions, triggers and guards | Georgia Tech 2d | `state-machines` |
| Use cases, associations, include/extend/generalise, and requirements relationships | Georgia Tech 2e | `system-context`, `requirements-and-traceability`. Use-case association and include/extend/generalise notation deferred |
| Constraint blocks/properties/parameters and binding connectors | Georgia Tech 2f | `constraints-and-budgets` |
| Allocation, refinement, test cases and rationale | Georgia Tech 2g | `requirements-and-traceability`, `functions-and-activities`, `verification-and-validation` |
| Design steps, domain/enterprise and collaboration | Georgia Tech 3a | `system-context`, `digital-engineering`, `adoption-and-change` |
| Functional, logical and physical decomposition and CAD integration | Georgia Tech 3b | `functions-and-activities`, `structure-and-interfaces`, `model-exchange`. CAD integration is introduced through transfer checks. CAD-tool practice is deferred. |
| Design/analysis integration and named analysis-tool demonstrations | Georgia Tech 3c | `trade-studies`, `model-exchange`. Tool walkthroughs deferred |
| Reuse, stereotypes, profiles and libraries | Georgia Tech 3d | `sysml-versions`, `model-exchange`. Custom profile authoring deferred |
| Federation, transformations and factory models | Georgia Tech 3e | `digital-thread-and-twins`, `model-exchange`. Factory modelling deferred |
| MBSE foundations | MIT 1 | `digital-engineering` |
| Comparison with document-led practice | MIT 2 | `digital-engineering` |
| Scope and project approach | MIT 3 | `model-abstraction`, `adoption-and-change` |
| Introductory SysML interpretation | MIT 4 | `sysml-versions` |
| Critique an implementation | MIT 5 | `adoption-and-change` |
| Ownership, access and model lifecycle management | MIT 6 | `digital-thread-and-twins`, `adoption-and-change` |
| Industry examples across scopes | MIT 7 | Deferred. The synthetic case rehearses the method without claiming deployment results. |
| Model purpose and value | MIT 8 | `model-abstraction` |
| Development and progressively increased fidelity | MIT 9 | `model-abstraction`, `verification-and-validation` |
| Variables, objectives, constraints and optimisation | MIT 10 | `constraints-and-budgets`, `trade-studies`. Numerical optimisation algorithms deferred |
| Model credibility and fidelity | MIT 11 | `verification-and-validation` |
| Single versus ensemble of models and conflicting results | MIT 12 | `digital-thread-and-twins`, `trade-studies`, `verification-and-validation` |
| Integration of subsystem models | MIT 13 | `model-exchange` |
| Model verification and validation | MIT 14 | `verification-and-validation` |
| Physical and virtual prototype trades | MIT 15 | `verification-and-validation` introduces evidence from each setting. A worked comparison across prototyping tools is deferred. |
| Architecture, boundary and interfaces | MIT 16 | `system-context`, `structure-and-interfaces` |
| Completeness and consistency reviews | MIT 17 | `sequence-and-viewpoints`, `adoption-and-change` |
| Solution-neutral framing and design structure matrices | MIT 18 | `system-context`, `trade-studies`, `adoption-and-change`. Design structure matrix construction and optimisation deferred |
| Process matrices, sequencing and change propagation | MIT 19 | `adoption-and-change`. Process sequencing algorithms deferred |
| Architect and stakeholder collaboration | MIT 20 | `sequence-and-viewpoints`, `adoption-and-change` |
| Architecture deliverables and frameworks | MIT 21 | `sequence-and-viewpoints`, `model-exchange`. Framework comparison deferred |
| Digital engineering capability and authoritative sources | DoDI 5000.97, §§1, 3 | `digital-engineering`, `digital-thread-and-twins`, `adoption-and-change` |
| Twin representation, simulation and trust | NIST IR 8356, §§2–3, 9 | `digital-thread-and-twins` |
| Modelling services and exchange | OMG API and Services 1.0, §§7–8 | `model-exchange` |

## Outline

Foundations introduces the case and connects stakeholder intent to model elements. Applied develops complementary station representations and a quantitative trade. Advanced follows these artifacts into delivery, operation and change control.

| Unit | Lesson ID | Outcome | Prerequisite lessons | Visual |
| --- | --- | --- | --- | --- |
| Working with models | `digital-engineering` | Classify engineering work by how it manages and uses information | Entry | 3 figures |
| Working with models | `model-abstraction` | Select and bound an abstraction for a decision | Digital engineering | 3 figures |
| Design intent | `system-context` | Set the system boundary and describe a use case | Model abstraction | 3 figures |
| Design intent | `requirements-and-traceability` | Build a typed trace chain with a measurable requirement | System context | 3 figures |
| Station architecture | `sysml-versions` | Recognise v1 and v2 representations of comparable ideas | Requirements and traceability | 4 figures |
| Station architecture | `structure-and-interfaces` | Distinguish part types, roles, connections and contract responsibilities | SysML versions and system context | 3 figures |
| Station architecture | `functions-and-activities` | Decompose a service and allocate actions to elements | Structure and interfaces | 3 figures |
| Station architecture | `state-machines` | Predict state and side effects for a link-loss scenario | Functions and activities | 3 figures, delivery lab |
| Station architecture | `sequence-and-viewpoints` | Reconcile a scenario view against its structural and behavioural counterparts | State machines and structure/interfaces | 3 figures |
| Analysis and decisions | `constraints-and-budgets` | Bind typed values and check a latency and power budget | Structure and interfaces, requirements and traceability | 3 figures, crossing lab |
| Analysis and decisions | `trade-studies` | Screen alternatives and decide what more evidence is needed | Constraints and budgets | 3 figures, trade lab |
| Lifecycle information | `digital-thread-and-twins` | Identify the authority, links and synchronisation required for different uses | Trade studies and sequence/viewpoints | 3 figures |
| Lifecycle information | `model-exchange` | Specify an exchange contract and test its fidelity | Digital thread and twins, SysML versions | 4 figures, exchange lab |
| Evidence and change | `verification-and-validation` | Match an evidence method and configuration to a claim | Model exchange and trade studies | 3 figures, evidence lab |
| Evidence and change | `adoption-and-change` | Trace a proposed change, disposition evidence and plan a small adoption pilot | Verification and validation, digital thread and twins | 2 figures, impact lab |

Estimate 204 lesson minutes plus 75 minutes for six unit assessments (5 minutes each) and the capstone (45 minutes). Each lesson includes a worked example, at least two revealable questions and a scored check. Unit checks and the capstone's closed questions assess selected interpretations. The capstone rubric calls for a reviewable change package and gives a separate basis for self-assessment.

## Labs

| Lab | Control and expected observations | Assumptions and limits |
| --- | --- | --- |
| Delivery states | Send, lose link, restore, then confirm. Record M-1 survives and two sends yield one stored record and one confirmation. A confirmation with a different ID leaves the current record pending. | One stored record and serial events, no queue, elapsed time or transport process. |
| Crossing wait | Opens at a 30 s period with the crossing just after a sample: 35 s in all. Moving the crossing to the middle of the gap gives 20 s. A 15 s period shortens the longest case to 20 s and raises the draw to 1.20 W, over the budget. | One crossing that lasts, a working link, a fixed 5 s after the sample and 6 J per cycle. |
| Sampling trade | At 35 s and 6 J, 30 s sampling yields 35 s bound and 1.00 W. Select the 20 s deadline to see why 15 s sampling at 6 J fails on power. At 3 J it passes both checks with 20 s and 1.00 W. Raise the downstream bound to 6 s to see the 15 s period fail timing and compare the feasible bounds. | Periodic nominal sampling, 5 s downstream bound, constant 0.80 W idle, one extra energy increment per cycle. Screening only. |
| Unit exchange | Opens with a bare 15 read as milliseconds, which makes the firmware sample 1,000 times too often. An importer that uses the unit refuses the bare 15 and reads both 15 s and 15000 ms correctly. | One value and one conversion. Names, versions and links are not modelled. |
| Evidence fit | Change the review baseline or method scope. An apparent pass from the old configuration is out of scope. The B-15 fixture also stays out of scope for B-10 even though the deadline is the same. An aligned nominal result is still limited to its method and conditions. | Synthetic evidence metadata, a single measured time per fixture and exact baseline/scope match. No automatic equivalence or approval. |
| Change impact | Start at R-17 with complete links. Delivery, sampling, interface, power, verification and prior evidence enter review. Hide the P-03-to-power dependency to see the power analysis disappear from the result. | Directed review edges, deliberately limited station model, reachability is a review queue. |

### Figures

Drawings sit directly after the concept they explain. Titles and captions are in `content/diagrams.js`, and the drawings are in `figures/`. They all follow station ST-01 and use the domain colour map in [ProjectFigure](../src/components/lab/ProjectFigure.jsx). The model comparison ranges, commit numbers and eight timing runs are invented examples, and the captions say so.

### Symbols

| Symbol | Meaning | Unit |
| --- | --- | --- |
| T | Sample period (P-03) | s |
| d | Fixed nominal downstream time bound | s |
| L | Nominal end-to-end latency bound | s |
| D | Approved or proposed deadline | s |
| P | Modelled average station draw | W |
| P₀ | Idle draw | W |
| E | Extra energy per cycle | J |
| Pₘₐₓ | Average power budget | W |

## Future candidates

Tool workflows (including MagicDraw and named analysis applications) require a selected, available version. Detailed use-case relationship syntax, custom profiles, factory-domain modelling, industry case reviews, architecture framework comparisons, numerical optimisation and design/process structure matrix algorithms would need further examples or datasets. Detailed API conformance, transformation implementation and executable twin infrastructure would need a separate tool-based course.

## Excluded topics

None required by the assigned civilian scope.

## Review record

- 2026-12-24, visual and plain-English rebuild. Replaced nine box diagrams with 46 drawings, rebuilt the four labs on the shared lab kit and added the crossing wait and unit exchange labs. Split dense paragraphs, added everyday openings to the technical lessons and defined abstraction, telemetry, durable receipt, protocol, backlog, multiplicity and fixture at first use. Questions and answers are unchanged.
- 2026-12-25, independent review fixes. The trade lab compares its two bounds with a tolerance, so a period that meets both limits is always shown. The delivery lab counts every send, the impact lab always shows its dependency switch, and the drawings of states, twins and import checks were corrected. Two practice prompts and one answer now spell “behaviour” in British English. Scored questions are unchanged.
- Author review checked the cited editions, prerequisite order, worked calculations, keyed answers and consistent use of the station identities and limits. Bench results are synthetic. Illustrations are teaching diagrams.
- The README Node suite passed 131 tests, including seven focused course tests. The standard production build and 90 existing browser tests passed.
- A temporary production build included the course through an in-memory registry addition. Chromium rendered all lessons, the overview and the source map at 320 px and 1280 px in light and dark themes. The run exercised all four labs and reset controls, figure expansion, glossary, practice, reference math, completion and the seven unit/capstone assessment routes and score persistence.
- On 3 December 2026, an independent Codex Sol reviewer checked all 15 lessons, 30 worked practice answers, 32 scored keys, eight figures and four lab models. The review reproduced 2,945 trade-lab settings, the original 12 evidence selections, the delivery transitions and all eight impact-lab settings. The integrated course now identifies the B-15 fixture by build and configuration, distinguishes timeout from reconnect, marks teaching figures and arrow conventions, corrects specification citations, and narrows the source map's claims for CAD, prototypes and matrices.
- On 3 December 2026, Claude Sonnet independently reviewed sequencing, assessment alignment, worked numbers, the four lab models and the course plan. The integrated course introduces station scenarios in each lesson, teaches trace semantics before version-specific notation, compares and assesses the four modelling capabilities, improves distractors and cumulative items, and adds the downstream sensitivity, stored-record and evidence-scope interactions. The impact model includes cadence effects on the service interface. Worked examples cover the candidate trade and v2 part declarations. The coverage map identifies recognition-level notation and deferred tool workflows. Human subject-matter expert approval is pending.
