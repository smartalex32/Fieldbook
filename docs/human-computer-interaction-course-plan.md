# UX Design & Human-Computer Interaction

The course starts from following a web form, reading labels on a simple chart and comparing small counts. Optional statistics refreshers appear at the forecast and evaluation examples. Its audience is STEM professionals, software developers and technical leads. It opens at Foundations and progresses through implementation and engineering monitoring. The estimate of 495 minutes includes 435 minutes for lessons and about 60 for unit reviews and a first capstone design pass. Building and evaluating a fully implemented capstone can take longer. Examples use international English, SI measurements and CSS pixels where web standards define them. The commissioning brief called for a complete delivery in one pass.

## OpenSky case

OpenSky is a synthetic civil atmospheric monitoring workspace. A shift operator needs to determine whether North 07 has a usable observation and give the next shift an accurate status. The case uses observation time in UTC, station identity and a separately labelled sync time. OS-OBS-01 records an operator consulting another window for a timestamp. OS-NEED-01 captures the need. Candidate OS-UX-01 checks station, timestamp and the 120 s freshness boundary. OS-UX-02 evaluates timely correct unassisted handoff under a scripted scenario. These exercise IDs qualify the UX scenario. They do not amend the Requirements Engineering baseline. The acceptance owner reviews verification and intended-use validation evidence against criteria agreed with the operator, scientist, maintainer and service owner.

## Handoff decisions

- Course ID `human-computer-interaction` follows the roadmap. All 18 curriculum-handoff lesson IDs are retained. Three added lessons cover form errors, responsive input and motion, and design critique. Evaluation follows the full workstation design. The seven implemented units include a dedicated evaluation unit, where the proposed outline counted seven but enumerated six.
- The handoff's LAB-UX-01 is `target-acquisition`, LAB-UX-02 is `accessibility`, LAB-UX-03 is `uncertainty` and LAB-UX-04 is `alarm-replay`. Sixteen further labs cover visual search, refresh times, issue discovery, navigation, hierarchy, form recovery, responsive layout, theme tokens, prototype paths, dashboard density, chart encodings, colour scales, stream clocks, freeze probes, evaluation and a sticky panel. `user-research-task-analysis` has four figures and no lab, because its method is practised with people.
- The Fitts exercise compares deterministic candidate geometries. It has no personal calibration, fitted slope or inference from synthetic pointing trials. The Hick–Hyman example uses entropy and an explicitly illustrative fit. The accessibility lab calculates opaque-sRGB contrast and uses actual HTML dialog, focus and status behaviour. The target-size demonstration isolates dimensions and does not emulate a screen reader or colour-vision deficiency.
- The uncertainty lab contrasts a central interval with quantile dots for one forecast. The lesson teaches fan charts and hypothetical outcomes, with animation and spatially correlated simulation deferred. The alarm lab compares a 40-event fixture with grouping and an actionable queue. It keeps acknowledgement separate from recovery and leaves deadband and shelving authoring as design decisions. Timing claims about operators, site alarm-rate limits and ISA conformance are outside the evidence. Its deadband figure uses 15 m/s to raise and 13.5 m/s to clear. The scenario uses a monitoring outage and removes flight-command and emergency-control details.
- UX-01 to UX-10 retain the preflight IDs. UX-02 follows the book and edition identified by the preflight publisher URL. UX-03 cites ISO's catalogue with the accessible NIST summary listed separately as UX-25. UX-04 uses W3C's December 2024 Recommendation and UX-05 its September 2026 Working Draft. UX-10 and UX-20 through UX-22 identify specific Figma documentation.
- Deferred topics include physical anthropometry, eye tracking, spatial interfaces, advanced statistical study design and detailed interface toolkit internals. Marketing tactics and brand identity are outside the scope.

## Sources

Handbook and standards catalogue entries identify scope. Where full text is licensed, rely on the public source named alongside it for teaching details. Evidence from empirical work applies to the study's task and population. Design conventions, illustrative parameters and synthetic scenarios are stated as such.

- **UX-01** [Jeff Johnson, Designing with the Mind in Mind, 3rd ed. (2020), chapters on vision, attention, memory and reading](https://www.elsevier.com/books/designing-with-the-mind-in-mind/johnson/978-0-12-818202-4)
- **UX-02** [Wickens, Helton, Hollands and Banbury, Engineering Psychology and Human Performance, 5th ed. (2022), attention, displays and automation](https://www.routledge.com/Engineering-Psychology-and-Human-Performance/Wickens-Helton-Hollands-Banbury/p/book/9781032007311)
- **UX-03** [ISO 9241-210:2019, Human-centred design for interactive systems, Clauses 5–7 (catalogue)](https://www.iso.org/standard/77520.html)
- **UX-04** [W3C, Web Content Accessibility Guidelines (WCAG) 2.2, Recommendation (2024)](https://www.w3.org/TR/WCAG22/)
- **UX-05** [W3C, Accessibility Guidelines (WCAG) 3.0, Working Draft](https://www.w3.org/TR/wcag-3.0/)
- **UX-06** [Tamara Munzner, Visualization Analysis and Design (2014), author chapter materials](https://www.cs.ubc.ca/~tmm/vadbook/)
- **UX-07** [Mica Endsley, Toward a Theory of Situation Awareness in Dynamic Systems (1995)](https://doi.org/10.1518/001872095779049543)
- **UX-08** [ISA, ANSI/ISA-18.2-2016, Management of Alarm Systems for the Process Industries (catalogue)](https://www.isa.org/products/ansi-isa-18-2-2016-management-of-alarm-systems-for)
- **UX-09** [Don Norman, The Design of Everyday Things, revised edition (2013), Chapters 1, 2 and 5](https://www.hachettebookgroup.com/titles/don-norman/the-design-of-everyday-things/9780465050659/)
- **UX-10** [Figma Help, Use variables in prototypes](https://help.figma.com/hc/en-us/articles/14506587589399-Use-variables-in-prototypes)
- **UX-11** [MIT 6.831, User Interface Design and Implementation (2011), lecture notes](https://ocw.mit.edu/courses/6-831-user-interface-design-and-implementation-spring-2011/pages/lecture-notes/)
- **UX-12** [Carnegie Mellon HCII, 05-410/610 User-Centered Research and Evaluation (2013), lecture and topic overview](https://www.cs.cmu.edu/~05610/)
- **UX-13** [Nelson Cowan, The magical number 4 in short-term memory (2001), abstract](https://pubmed.ncbi.nlm.nih.gov/11515286/)
- **UX-14** [I. Scott MacKenzie, Fitts’ Law as a Research and Design Tool in HCI (1992), §§2 and 4](https://www.yorku.ca/mack/hci1992.html)
- **UX-15** [Ray Hyman, Stimulus information as a determinant of reaction time (1953)](https://pubmed.ncbi.nlm.nih.gov/13052851/)
- **UX-16** [Jakob Nielsen, 10 Usability Heuristics for User Interface Design](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **UX-17** [Nielsen and Landauer, A Mathematical Model of the Finding of Usability Problems (1993)](https://doi.org/10.1145/169059.169166)
- **UX-18** [John Brooke, SUS: A Quick and Dirty Usability Scale (1996), Scoring SUS](https://germanupa.de/sites/default/files/2021-12/brooke1996sus.pdf)
- **UX-19** [W3C, ARIA Authoring Practices Guide, Read Me First and patterns](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/)
- **UX-20** [Figma Help, Explore component properties](https://help.figma.com/hc/en-us/articles/5579474826519-Explore-component-properties)
- **UX-21** [Figma Help, Toggle on auto layout in designs](https://help.figma.com/hc/en-us/articles/5731482952599-Toggle-on-auto-layout-in-designs)
- **UX-22** [Figma Help, Guide to inspecting in Dev Mode](https://help.figma.com/hc/en-us/articles/22012921621015-Guide-to-inspecting)
- **UX-23** [Nuñez, Anderton and Renslow, Optimizing colormaps with consideration for color vision deficiency (2018)](https://doi.org/10.1371/journal.pone.0199239)
- **UX-24** [Hullman, Resnick and Adar, Hypothetical Outcome Plots Outperform Error Bars and Violin Plots for Inferences about Reliability of Variable Ordering (2015)](https://doi.org/10.1371/journal.pone.0142444)
- **UX-25** [NIST, Human Centered Design, process summary based on ISO 9241-210:2010](https://www.nist.gov/itl/iad/human-centered-technologies/human-factors-human-centered-design)
- **UX-26** [Polson, Lewis, Rieman and Wharton, Cognitive walkthroughs (1992)](https://doi.org/10.1016/0020-7373(92)90039-N)
- **UX-27** [WHATWG, HTML Living Standard, forms and dialog](https://html.spec.whatwg.org/multipage/)
- **UX-28** [W3C, Media Queries Level 5, interaction and prefers-reduced-motion](https://www.w3.org/TR/mediaqueries-5/)
- **UX-29** [Nielsen Norman Group, Testing the Three-Click Rule, task-path study (2003)](https://www.nngroup.com/articles/three-click-rule/)
- **UX-30** [Simons and Chabris, Gorillas in our midst: sustained inattentional blindness for dynamic events (1999)](https://doi.org/10.1068/p281059)
- **UX-31** [Donald Dunn and Nicholas Sands, Alarm management questions that everyone asks, InTech (March/April 2020), pp. 16–20](https://www.isa.org/getmedia/da78a861-4536-4bb9-9974-b3f7f398e626/InTech-March-April-2020.pdf#page=16)
- **UX-32** [Kohavi et al., Controlled experiments on the web: survey and practical guide (2009), experimental design and pitfalls](https://doi.org/10.1007/s10618-008-0114-1)
- **UX-33** [Laura Faulkner, Beyond the five-user assumption (2003), abstract](https://doi.org/10.3758/BF03195514)

## Figures and labs

Each lesson opens with an everyday comparison and places its figures beside the concept they explain. Colours have one meaning per course, listed in `parts.jsx`: orange is where the person looks, points or has the focus, blue is the interface, violet is measured data, green is current or passed, amber is stale or a limit, red is an error or loss, and grey is unknown or secondary.

Labs open in the state their prompt describes. Example values are 70 ms + 100 ms per bit for moving, 180 ms + 120 ms per bit for choosing, a 120 s freshness limit, a forecast of 12 ± 3 m/s with a 15 m/s limit, and a 200 px window with an 80 px alerts panel. The station readings, pilot sessions, wind map and alarm minute are invented and labelled as examples.

## Lesson-level sequencing and evidence

The table uses lesson IDs without their common `ux-` prefix. The Sources view and individual lessons use the same source IDs.

| Lesson ID | Earlier lessons | Minutes | Visual | Sources |
| --- | --- | ---: | --- | --- |
| `perception-gestalt-attention` | Course entry | 20 | 4 figures, visual-search | UX-01, UX-02, UX-11, UX-30 |
| `working-memory-cognitive-load` | perception-gestalt-attention | 20 | 3 figures, refresh-times | UX-01, UX-02, UX-09, UX-13 |
| `hcd-iso9241-myths` | working-memory-cognitive-load | 20 | 3 figures, issue-discovery | UX-03, UX-25, UX-13, UX-17, UX-29 |
| `user-research-task-analysis` | hcd-iso9241-myths | 25 | 4 figures | UX-02, UX-03, UX-11, UX-12, UX-25 |
| `information-architecture-nav` | user-research-task-analysis | 20 | 3 figures, navigation | UX-01, UX-09, UX-11, UX-12, UX-29 |
| `visual-hierarchy-color-type` | perception-gestalt-attention, information-architecture-nav | 20 | 3 figures, hierarchy | UX-01, UX-04, UX-06, UX-11 |
| `interaction-fitts-hick-laws` | working-memory-cognitive-load, visual-hierarchy-color-type | 20 | 4 figures, target-acquisition | UX-02, UX-09, UX-14, UX-15 |
| `form-errors-and-feedback` | interaction-fitts-hick-laws | 20 | 3 figures, form-recovery | UX-04, UX-09, UX-16, UX-27 |
| `responsive-input-and-motion` | form-errors-and-feedback, visual-hierarchy-color-type | 20 | 3 figures, responsive-layout | UX-04, UX-11, UX-28 |
| `design-systems-tokens` | visual-hierarchy-color-type, responsive-input-and-motion | 20 | 3 figures, theme-tokens | UX-04, UX-10, UX-20 |
| `wireframing-prototyping-figma` | information-architecture-nav, design-systems-tokens | 20 | 3 figures, prototype-path | UX-03, UX-10, UX-11, UX-20, UX-21, UX-22 |
| `accessibility-wcag-audit` | design-systems-tokens, wireframing-prototyping-figma | 25 | 4 figures, accessibility | UX-04, UX-05, UX-19, UX-27 |
| `data-dense-tables-workflows` | interaction-fitts-hick-laws, accessibility-wcag-audit | 20 | 4 figures, dashboard-density | UX-01, UX-04, UX-06, UX-19 |
| `scientific-viz-marks-channels` | data-dense-tables-workflows | 20 | 5 figures, encoding-read | UX-06, UX-11 |
| `colormaps-perceptual-uniformity` | scientific-viz-marks-channels | 20 | 3 figures, colour-scale | UX-04, UX-06, UX-23 |
| `uncertainty-visualization` | scientific-viz-marks-channels, colormaps-perceptual-uniformity | 20 | 3 figures, uncertainty | UX-06, UX-24 |
| `multimonitor-operator-consoles` | data-dense-tables-workflows, uncertainty-visualization | 20 | 3 figures, stream-clock | UX-02, UX-06, UX-07 |
| `situation-awareness-endsley` | working-memory-cognitive-load, multimonitor-operator-consoles | 20 | 3 figures, freeze-probe | UX-02, UX-07 |
| `alert-prioritization-isa182` | situation-awareness-endsley, accessibility-wcag-audit | 20 | 3 figures, alarm-replay | UX-02, UX-08, UX-31, UX-04 |
| `usability-testing-metrics` | wireframing-prototyping-figma, alert-prioritization-isa182 | 25 | 6 figures, evaluation | UX-03, UX-11, UX-12, UX-17, UX-18, UX-32, UX-33 |
| `design-critique-and-iteration` | usability-testing-metrics | 20 | 3 figures, sticky-panel | UX-04, UX-11, UX-16, UX-26, UX-03 |

## Coverage map

MIT 6.831 (UX-11) and CMU 05-410/610 (UX-12) give independent HCI course structures. Munzner (UX-06) covers the scientific display supplement. Destination IDs use the same omitted `ux-` prefix as the sequence table.

| Reference | Topic or session | Destination or disposition |
| --- | --- | --- |
| MIT 1–4 | Usability, learnability, visibility and efficiency | hcd-iso9241-myths, working-memory-cognitive-load, perception-gestalt-attention, interaction-fitts-hick-laws |
| MIT 5–8 | Errors/control, user-centred design, task analysis, design generation | form-errors-and-feedback, hcd-iso9241-myths, user-research-task-analysis, wireframing-prototyping-figma |
| MIT 9–12 | UI architecture, layout, output and input | design-systems-tokens, visual-hierarchy-color-type, responsive-input-and-motion, interaction-fitts-hick-laws. Low-level toolkit event and output internals deferred. |
| MIT 13–16 | User testing, controlled experiments, analysis and web-scale research | usability-testing-metrics. Large-scale instrumentation and inference deferred. |
| MIT 17–21 | Prototyping, graphic design, information visualisation, colour/type, accessibility | wireframing-prototyping-figma, visual-hierarchy-color-type, scientific-viz-marks-channels, colormaps-perceptual-uniformity, accessibility-wcag-audit |
| MIT 22 | Internationalisation | responsive-input-and-motion covers long translations. Locale formatting and bidirectional design deferred. |
| MIT 23–24 | Heuristic evaluation and animation | design-critique-and-iteration, responsive-input-and-motion |
| MIT 25–26 | I/O technologies and mobile UI | responsive-input-and-motion and interaction-fitts-hick-laws cover common keyboard, mouse and touch. Device hardware survey deferred. |
| CMU 1–3 | Think-aloud, user tests and mixed methods | usability-testing-metrics, design-critique-and-iteration |
| CMU 4–6 | Walkthrough, heuristics, assistive technology, experiments and A/B | design-critique-and-iteration, accessibility-wcag-audit, usability-testing-metrics |
| CMU 7–9 | Log analysis, competitive and literature reviews, surveys and diaries | usability-testing-metrics uses outcome logs and SUS, hcd-iso9241-myths distinguishes source types. Full telemetry, survey design, competitive research and diary methods deferred. |
| CMU 10–14 | Observation, interpretation, affinity, model consolidation and visioning | user-research-task-analysis, information-architecture-nav, wireframing-prototyping-figma. Formal affinity diagram workshop deferred. |
| CMU 15–16 | Presentations | design-critique-and-iteration and ux-opensky-capstone evidence package |
| Munzner 1–6 | Purpose, data, task, levels of validation, marks/channels and design guidance | scientific-viz-marks-channels and design-critique-and-iteration. Formal nested-model analysis deferred. |
| Munzner 7–10 | Tables, spatial data, networks/trees, colour | data-dense-tables-workflows, scientific-viz-marks-channels and colormaps-perceptual-uniformity. Graph drawing and treemap layout deferred. |
| Munzner 11–14 | View manipulation, facets and coordination, reduction, focus+context | scientific-viz-marks-channels, data-dense-tables-workflows and multimonitor-operator-consoles. Advanced focus+context methods deferred. |
| Munzner 15 | Case studies | ux-opensky-capstone transfers the analytical design process to a station monitoring case. |

## Claim and model checks

| Decision or claim | Evidence and limit |
| --- | --- |
| Perception and memory | UX-30 provides an inattentional-blindness result in a specific task. UX-13 conditions its rough chunk estimate on rehearsal and regrouping controls. UI grouping and labels are design hypotheses informed by UX-01, UX-02 and UX-09. |
| Menu depth and sample size | UX-29 reports a specific path study. UX-17 supplies a discovery model. Five independent trials at 0.31 detect a particular issue with probability about 0.84, and at 0.05 about 0.23. UX-33 shows 55–99% observed coverage across samples of five in one study. |
| Pointing and choice | UX-14 §§2, 4 for the Shannon index and experimental limitations. UX-15 for choice reaction time and stimulus information. The lab's outputs are model predictions with illustrative coefficients. 240/24 gives 3.459 bits and 416 ms. 240/48 gives 2.585 bits and 328.5 ms (328 ms at integer precision). |
| Contrast and keyboard | UX-04 criteria 1.4.3, 1.4.10, 1.4.11, 2.1.2, 2.4.7, 2.4.11, 2.4.13, 2.5.8 and 4.1.3 plus the relative luminance definition. #666666/#222222 is 2.77:1, #767676/white is 4.542:1 and #777777/white is 4.478:1. UX-19 and UX-27 support native semantics and behaviour. |
| Scientific data and uncertainty | UX-06 chapters 5, 7, 8, 10 and 12; UX-23 for colour-vision considerations. UX-24 empirically compares encodings for specified probabilistic judgements. The lab uses an illustrative normal distribution and Abramowitz and Stegun 26.2.17 for a CDF approximation. At 15 m/s the analytical benchmark is 0.158655 and 3 of 20 quantile midpoints exceed the threshold. |
| Operator displays and alarms | UX-07 defines the three situation-awareness levels. UX-08 and UX-31 establish the standard's domain and inform lifecycle practice. The 40-event example verifies grouping and queue state in a fixture. No cognitive or conformance result follows from its counts. |
| Scoring and experiments | UX-18 gives the SUS scoring key. UX-11 sessions 13–15 and UX-32 support predefining metrics, experiment design and interpretation. The pilot is synthetic descriptive data. |

## Worked capstone

At 09:04 UTC, compare the observation time against the reference clock. North 07 is stale at 180 s and East 04 current at 120 s. South 01 is unknown, so it needs an investigation branch. Keep the station, observation time, age and status together. Route from Stations to North 07 and preserve the station when validating a handoff note. Have the scientist confirm the data interpretation and the maintainer confirm which source and timestamp are displayed. Keep the event queue separate from the detail trend, and preserve alarm history when the operator acknowledges an active incident.

A candidate study may use “Leave the next shift a trustworthy status for the station that needs attention” and the stated 45 s bound. The local model runner reproduces an example trace.

```sh
node src/courses/human-computer-interaction/examples/evaluate-handoff.mjs
```

The example reports Current at 120 s, Stale at 121 s and Unknown without time. It reports 14.593:1 for the illustrated light text on dark surface and two actionable conditions from 40 events. Prototype A produced 2/4 unassisted and 2/4 timely completions with 37 s median among successes. B produced 3/4 unassisted and 2/4 timely completions with a 36 s median. Both need design and operator evidence before acceptance. A plausible next decision is to investigate the late or assisted sessions on B, verify accessible handoff and repeat the scenario with representative operators. State the added scan context and space cost in the acceptance record.

## Delivery evidence

All 225 Node tests passed, including nine focused cases for catalogue and assessment contracts, lesson-source mappings, WCAG boundaries, pointing, station freshness, forecast outputs, form errors, alarm grouping, study metrics and the capstone runner. The production build and all 157 baseline browser tests passed. A temporary in-memory registration compiled the full course and exercised 21 lesson routes, sources, reference and capstone in Chromium at 320 and 1440 CSS px in light and dark themes. This covered lab rendering and selected actions including keyboard dialog/focus return, error recovery and data comparisons. The integration worktree owns permanent registration and the integrated browser suite. On 3 December 2026, an author-independent Codex Sol technical and instructional review recomputed the Fitts, contrast, uncertainty and usability results and reviewed the scored items. Integration added station validation, distinguished a valid wrong-station save from task success, kept focus in the alarm queue after acknowledgement, and added prioritisation rationale and diagram feedback. Unit and capstone questions connect research, accessibility, scientific displays, evaluation and alarm evidence. The open capstone and its untimed scored questions supply cumulative review. The proposed separate timed diagnostic is deferred. Native screen-reader output, operator trials and human subject-matter expert approval are pending.
