# Robotics and energy visual review

The [design language](visualization-design-language.md) sets the rules for this pass, and the [Computer Systems review](computer-systems-visual-review.md) set the method. It covers two domains: Robotics, Control & Autonomy, and Energy, Power & Environment. Together they have six courses with 178 lessons. Before the pass, 46 lessons had a drawing and 33 labs filled 53 places. Now every lesson has at least one drawing. There are 612 drawings and 97 labs in 117 places.

## Baseline and design decisions

The same problems came up in all six courses. In 132 lessons the text had no drawing. Several labs showed only numbers, or used one shared diagram for different questions. Terms were used before they were explained, and some prompts did not match the state in which the lab opened. Each lesson was read in order as a newcomer would read it. Every lesson now has an everyday comparison, and terms are explained in plain words where they first appear.

- Place each drawing directly after the idea it explains, using the `conceptFigures` field.
- Let a drawing show one thing happening, with real values, and keep the longer explanation in the caption.
- Repeat the meaning of a colour in the shape, line pattern or label, so colour is never the only cue.
- Open each lab on the situation that the lesson describes, and state what the model leaves out.

| Course | Question and action | Evidence and limits |
| --- | --- | --- |
| [Robotics & Autonomous Systems](robotics-autonomous-systems-course-plan.md) | Where is the tool or robot, and what may it do next? Bend an arm, close a gate or lose a position fix. | Show the arm, map or mission beside its values. The SLAM lab shares the closing gap equally and is not a weighted optimiser. |
| [Guidance, Navigation & Control](guidance-navigation-control-course-plan.md) | How does a correction change the motion? Turn up a gain, limit an actuator or replan a move. | Show the moving object beside its response over time. Plant and noise values are illustrative. |
| [Sensor Fusion & State Estimation](sensor-fusion-state-estimation-course-plan.md) | How much should each reading count? Link two errors, match readings or repeat shared evidence. | Show the estimate and its spread before and after. Most labs assume Gaussian errors. |
| [Power Systems Engineering](power-systems-engineering-course-plan.md) | What does the network do when load or equipment changes? Lose a line, add a fault or slow a generator. | Show flows, voltages and limits together. The networks are small teaching cases, not design studies. |
| [Renewable Energy & Energy Storage](renewable-energy-engineering-course-plan.md) | How much energy arrives, and when can it be used? Turn a panel, space turbines or fill a store. | Show the resource, the machine and the loss at each stage. Prices and many efficiencies are illustrative. |
| [Environmental Modeling & Engineering](environmental-modeling-course-plan.md) | What enters, stays and leaves? Change a storm, a time step or a repair. | Show the place, the balance and the uncertainty. Willow Bend and its data are invented. |

## Review examples

Each route starts at `#course/<course-id>/<lesson-id>`.

| Lesson ID | Action | What to look for |
| --- | --- | --- |
| `graph-search` | Close the direct gate. | The route goes round, and its length changes with it. |
| `mission-behaviour` | Lose the fresh position while the probe is running. | The probe stops at the next tick. |
| `tuning-and-saturation` | Switch conditional integration off. | The stored correction keeps growing while the actuator is at its limit. |
| `model-predictive-control` | Apply one move and plan again. | Only the first planned move is used. The next plan starts from where the belt stopped. |
| `measurement-association` | Compare separate choices with a joint choice. | Two tracks claim one reading until the choice is made jointly. |
| `contingency-studies` | Take one route out, then add local supply. | The remaining route is overloaded, then returns within its limit. |
| `wind-farm-design` | Turn the wind away from the rows. | The wakes miss the turbines behind and the output recovers. |
| `conservation-and-equilibrium` | Reverse the outlet rule. | The wetland store runs away from its balance instead of returning to it. |

## Integrated review

### Maintainability review

| Course | Lessons | Drawings | Distinct labs | Lab lessons |
| --- | ---: | ---: | ---: | ---: |
| Robotics & Autonomous Systems | 34 | 124 | 15 | 23 |
| Guidance, Navigation & Control | 30 | 96 | 16 | 19 |
| Sensor Fusion & State Estimation | 21 | 84 | 10 | 13 |
| Power Systems Engineering | 23 | 80 | 14 | 18 |
| Renewable Energy & Energy Storage | 31 | 110 | 21 | 22 |
| Environmental Modeling & Engineering | 39 | 118 | 21 | 22 |
| **Total** | **178** | **612** | **97** | **117** |

- The published IDs in the course content match the base commit. Progress keys and routes are unchanged.
- Each course keeps its drawings in `figures/`, captions in `content/diagrams.js` and calculations in plain model files next to its labs.
- Five small general files were added to [the shared lab folder](../src/components/lab/): `FigurePlot`, `GridFigure`, `LabParts`, `MotionFigure` and `SceneFigure`. No existing shared component or style changed.
- [One test](../test/robotics-energy-visuals.test.js) checks that every captioned drawing exists, is placed once and sits beside a real concept, and that every lesson has an everyday comparison.
- Replaced lab files and their styles were removed. Older review notes still name some of them, because they describe the original release.

### Desktop acceptance

- Used Chromium 159 at 1280 px in light and dark themes. All 178 lessons loaded without console errors or warnings, page overflow, or clipped, overlapping or tiny labels.
- Opened and closed all 612 drawings at normal text size. Checked every lesson page separately at 200% text, with no page overflow.
- Moved every slider to both ends and pressed every choice in the 117 lab places, which gave 1,027 lab and lesson states in each theme.

### Mobile acceptance

- Used Chromium touch emulation at 375 and 320 px in both themes with reduced motion. The same 178 lessons, 612 drawings and 1,027 states passed in each layout.
- Repeated the 320 px check with letters widened to match the Linux fonts used in CI.
- Opened and closed all 612 drawings at 320 px at normal text size, and checked every lesson page there at 200% text. Enlarged drawings open zoomed out there, with text at about 8 px until you zoom in. The shared viewer does this in every course.
- This was browser emulation. No physical phone was used.

### Adversarial UI testing

- Doubled the root text size for the 178 lessons in all six layouts and found no page overflow. Text whose size is set in pixels does not grow with this setting.
- The [browser test for the two domains](../browser/robotics-energy-visuals.spec.js) moves every slider to both ends, opens every list option, presses every choice and steps through every sequence at 320 px in dark mode. It checks the labels after each change.
- That sweep found a clipped label in Power Systems. A separate scan of slider ends found four clipped states of one label in the Environmental step-size lab. Both are fixed.
- Looked at extreme lab states by eye. This led to a chart scale that fits very large storms, bars that fit an unstable time step, and dots that follow the amount of a pollutant.

### Independent review

All six courses have each had an independent design review. The reviews found drawings that contradicted their captions, a lab chart that went blank, labs that printed an impossible value or broke their own balance, lab curves that left their axes, lab prompts that could not be followed and plain-English gaps. The fixes added eight drawings to Robotics, four to Guidance, Navigation & Control, six to Sensor Fusion, four to Power Systems and two to Renewable Energy. Environmental Modeling kept its 118 drawings, and five of them that were prose in boxes were redrawn as pictures. The [Robotics tests](../browser/robotics-autonomous-systems.spec.js), the [Guidance, Navigation & Control tests](../browser/guidance-navigation-control.spec.js), the [Sensor Fusion tests](../browser/sensor-fusion-state-estimation.spec.js), the [Power Systems tests](../browser/power-systems-engineering.spec.js), the [Renewable Energy tests](../browser/renewable-energy-engineering.spec.js) and the [Environmental Modeling tests](../browser/environmental-modeling.spec.js) now check that every shape and label stays inside its frame, for every combination of lab limits at 320 and 1280 px. The Sensor Fusion, Power Systems, Renewable Energy and Environmental Modeling tests also fail on browser errors and empty curves. The Power Systems, Renewable Energy and Environmental Modeling tests add middle slider settings, arrow heads and curves that leave their axes. The desktop and mobile totals above were measured after those changes.

No subject expert has read any of the six courses. These points need an expert first:

- **Robotics and control:** the equal sharing in the SLAM lab, and the control effort lab, which prices a run with a cut-off command. It finds that the cheapest gain does not change, and this holds only for its one-speed example.
- **Sensor fusion:** nothing specific remains. The independent review checked the shared-evidence lab with a derivation and 200,000 simulated trials, and checked the ±6 m grid against a finer ±30 m grid at every slider setting. Both held.
- **Power systems:** the frequency drawing uses an example model with a delayed governor, and its time bands were checked against Table 1.1 of the [NERC reference document](https://www.nerc.com/comm/RSTC_Reliability_Guidelines/Reference_Document_NERC_Balancing_and_Frequency_Control.pdf). The rating of 85 MW for 15 minutes is an invented example. The scope of the IEEE standards comes from public summaries, and the paid text was not read.
- **Renewables:** the collector temperatures, battery and wood heat values, tidal starting speed, wake growth and charging levels were checked against the sources in the [course plan](renewable-energy-engineering-course-plan.md). An expert should still check the split between the two lithium-ion types, because the source gives one range for both. The charging levels come from tests of one cell type, the forest regrowth curve is a sketch, and the emissions in the biogas comparison are invented.
- **Environment:** the oxygen decay value of 0.4 per day still needs a primary source. The 5 mg/L limit for fish was checked against Table 8 of the [US EPA criteria of 1986](https://www.ezview.wa.gov/Portals/_1962/Documents/SSRSAG/EPA%201986%20Freshwater%20DO%20Recommendations.pdf). It is a guide for early life in warm water and not a universal limit. The independent review found that the temperature profile matches the standard atmosphere to within a degree. The emission-height drawing exaggerates the change and says so. The storm whose concentration peaks before its flow is invented, and the lab says that some storms do the opposite.

### Validation results

- Type checking and the production build passed. The Node suite passed 1,203 tests, with 3 skipped because they need a database.
- The full Playwright suite ran 1,629 tests and 1,628 passed. The other was a menu timeout in Communications Engineering, which this work does not change. It passed when repeated five times.
- Other browser engines were not tested.
