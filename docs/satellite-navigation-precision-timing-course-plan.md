# Satellite Navigation & Precision Timing course plan

## Audience and scope

A STEM practitioner will locate civilian survey marks, compare time at two environmental monitoring stations and decide whether position or timestamps meet a stated requirement. The course moves from Foundations to Applied and Advanced work. Entry requires reading axes, rearranging an equation and converting seconds, milliseconds, nanoseconds, metres and kilometres. No receiver, external software or prior satellite course is needed. The lab and capstone observations are synthetic.

This course owns satellite positioning measurements, corrections, clocks and integrity. Orbital Mechanics owns orbit propagation, Coordinate Systems owns full transformations, Communications owns receiver signal processing, Guidance, Navigation & Control owns vehicle navigation, Sensor Fusion owns filter implementation, and Instrumentation owns calibration procedure. Course 14 and general sections 7–11 of the approved expansion attachment define the assignment. Batch 18 preflight supplies the starting case and navigation links. The provider arrangement assigns implementation to Codex, visual direction to the separate Codex fallback session and independent review to integration.

## Preparation by stage

| First use | Readiness and preparation |
| --- | --- |
| `satellites-and-visibility` | Interpret bearing and elevation. Define both locally. Optional Orbital Mechanics [Describing an orbit](../src/courses/orbital-mechanics-space-systems/content/introductions.js) at `orbital-mechanics-space-systems/describing-an-orbit`. |
| `signal-to-observable` | Read a time difference, identify a fraction of a cycle and convert prefixes. Teach alignment locally. Optional `communications-engineering/timing-and-carrier`. |
| `frames-and-epochs` | Distinguish geographic coordinates, Earth-centred Earth-fixed axes, and local east, north and up. Define each locally. Optional `coordinate-systems-transformations/geodetic-and-ecef` and `coordinate-systems-transformations/earth-rotation-and-epochs`. |
| `range-rows` | Read a vector as a list of components and multiply and sum four terms. Teach the row, sign and near-reference approximation before the fit. |
| `uncertainty-budget` | Square a quantity, take a square root and distinguish signed offsets from spreads. Teach assumptions for adding variances before use. Optional `instrumentation-measurement-science/fit-and-check-calibration` for held-out evidence. |
| `phase-and-ambiguity` | Read a fractional cycle and convert cycles to metres. Review code versus phase and teach the integer model before comparing methods. |
| `clock-rates-and-scales` | Compare clock readings and fractional frequency; introduce them before holdover. |
| `inertial-and-independent-checks` | Read a prediction and a measurement difference. Teach the comparison locally. Optional `guidance-navigation-control/dead-reckoning-and-gnss` and `sensor-fusion-state-estimation/kalman-filter` as further study. |

## Sources and coverage

### Independent curriculum anchors inspected

- Penny Axelrad, University of Colorado Boulder, *ASEN 5090 Introduction to GNSS*, Fall 2022, pp. 1–2. The five-part subject outline moves from basics to errors, solutions, signals and applications. The assignment description includes a sequence that builds a position solution. Fieldbook introduces the meaning of receiver measurements before solving and later revisits the receiver's limits. [Syllabus](https://www.colorado.edu/aerospace/sites/default/files/attached-files/asen5090_syllabus2022.pdf)
- United Nations Office for Outer Space Affairs, *Global Navigation Satellite Systems: Education Curriculum*, ST/SPACE/59, 2012, section V, printed pp. 11–16, modules I–IX. The module detail distinguishes coordinate/time references, positioning methods, error and augmentation technologies, receivers, integration and applications. Use its structure and historical attribution. Its 2012 descriptions of system development are historical. [Curriculum](https://www.unoosa.org/pdf/icg/2013/ED_GNSS_E_ebook.pdf#page=21)

### Technical references

- European GNSS Service Centre, Galileo Open Service in-force registry, updated 10 December 2026, lists Open Service Signal-in-Space Interface Control Document (OS SIS ICD) issue 2.3, December 2026. The archive lists 2.2 (November 2025) and 2.1 (November 2023), among other earlier editions. The UN curriculum and archived teaching articles are dated separately and do not establish current interface requirements. Use the current registry for version authority and the historical material for concepts. [In-force registry](https://www.gsc-europa.eu/electronic-library/programme-reference-documents/galileo-in-force/open-service) · [Historical registry](https://www.gsc-europa.eu/electronic-library/programme-reference-documents/galileo-archived/open-service)
- U.S. Space Force, *IS-GPS-200N*, 22 August 2022, clock and time references in §§20.3.3.3.3 and 20.3.3.5.2. GPS.gov lists revision notices separately, including the 16 June 2026 civil integrity message revision. [Public interface specifications and notices](https://www.gps.gov/interface-control-documents-icds-interface-specifications-iss)
- J. Sanz Subirana, J. M. Juan Zornoza and M. Hernández-Pajares, University of Catalonia, 2011, *Navipedia*: [GNSS Measurements Modelling, Introduction](https://gssc.esa.int/navipedia/index.php/GNSS_Measurements_Modelling) · [Positioning Error, Formal and Predicted Accuracy](https://gssc.esa.int/navipedia/index.php/Positioning_Error) · [Relativistic Clock Correction, equations 1–2](https://gssc.esa.int/navipedia/index.php/Relativistic_Clock_Correction).
- GMV, *Navipedia*, 2011, introduction and limitations of [Real Time Kinematics](https://gssc.esa.int/navipedia/index.php/Real_Time_Kinematics) and [Precise Point Positioning](https://gssc.esa.int/navipedia/index.php/Precise_Point_Positioning).
- NIST, Time and Frequency Division, *Common View GPS Time Transfer*, subtraction of simultaneous readings and differential delay calibration. [NIST](https://tf.nist.gov/time/commonviewgps.htm)
- Bartock et al., NIST IR 8323 rev. 1, January 2023, *Foundational PNT Profile*, detection, response and recovery guidance applied here to passive supervision. [NIST report](https://doi.org/10.6028/NIST.IR.8323r1)

| Coverage contract | Destination |
| --- | --- |
| Colorado 1, UN I.1/I.3, architecture, Global Positioning System (GPS), Galileo, GLONASS and BeiDou, constellations and orbit geometry | `environmental-station`, `satellites-and-visibility`. Mention regional systems as context. Full orbit and ground-track computation belongs to Orbital Mechanics. |
| Colorado 4, UN I.4, V.1–3, receiver limitations, navigation signal fundamentals and time of flight | `signal-to-observable`, `pseudorange-and-clock`, `range-errors`. Detailed radio design, receiver tracking algorithms and software-defined receiver implementation are deferred. Operational interference, manipulation and waveform synthesis are outside scope. |
| Colorado 2–3, UN II.1–4, IX.4, pseudorange, receiver clock, trilateration/multilateration, least squares, satellite geometry and dilution of precision | `fix-overview`, `range-rows`, `least-squares-fix`, `geometry-and-dop`. Carrier phase and Doppler as different observables in `signal-to-observable` and `phase-and-ambiguity`. Doppler velocity solution is deferred. |
| UN I.2 and IX.1, Earth frames, height, navigation time, synchronization and accuracy of time/coordinates | `frames-and-epochs`, `clock-rates-and-scales`, `synchronize-stations`. Full terrestrial/celestial transformations and detailed geoid modelling remain in Coordinate Systems. |
| UN III.1–2/III.6, VIII.1–8, atmosphere, satellite orbit and clock errors, multipath, noise, uncertainty, space weather and passive detection | `range-errors`, `uncertainty-budget`, `clock-rates-and-scales`, `residuals-and-integrity`. Defer ionospheric higher-order modelling, occultation and specialized space-weather monitoring to Space Environment and specialist work. |
| UN III.3–5 and IX.5–8, code differential, augmentation, integer ambiguity, real-time kinematic (RTK) and precise point positioning (PPP) | `corrections-overview`, `shared-errors-and-augmentation`, `phase-and-ambiguity`, `rtk-and-ppp`. Compare regional and global reference networks; specific equipment operation and production processing are deferred. |
| UN IV, VI and IX.2, sensors, inertial integration and weighting | `inertial-and-independent-checks`. Accelerometer and gyroscope roles, solution-level and observable-level fusion, drift and correlated outages. Embedded hardware and filter implementation belong to Embedded Systems and Sensor Fusion. |
| Colorado 5, UN VII and IX.3/IX.10–13, practical application and performance | `synchronize-stations`, `clock-holdover`, `station-acceptance` and capstone. Environmental monitoring, precision timing, survey, scientific instrumentation and data provenance are in scope. Geospatial database design, location-service software, integrated communications/surveillance and GNSS business models are separate topics. Survey file standards and hardware projects are further study. |

## Lesson sequence

Each unit opens with explanation only. The row names the direct preparation, the concrete opening, and the idea defined before practice. Figures use shared components with accessible text; the four labs share the same synthetic station case. Six unit reviews and one capstone revisit the named decisions. Estimated study time is the sum of individual lesson times plus 8 minutes per unit review and 35 for the capstone.

| Level · unit | Lesson ID | Prior lesson IDs | Opening and outcome | Media |
| --- | --- | --- | --- | --- |
| Foundations · Receiving a measurement | `environmental-station` | Entry skills | A flood sensor needs coordinates and comparable timestamps. Distinguish the space, control and user segments. | Figure |
| | `satellites-and-visibility` | `environmental-station` | A ridge changes what a receiver sees. Identify constellations, passes, bearing, elevation and visibility. | Figure |
| | `signal-to-observable` | `environmental-station` | A receiver logs three different measurements. Read the roles of the code, carrier and navigation message. | |
| | `pseudorange-and-clock` | `signal-to-observable` | A 70 ms reading mixes distance and clock time. Convert a positive or negative clock offset into metres using one-way time. | Lab |
| Applied · Position from several ranges | `fix-overview` | `pseudorange-and-clock` | One range leaves a shell of possible positions. Explain why a fourth unknown appears and what several observations constrain. | Figure |
| | `frames-and-epochs` | `fix-overview` | Two crews report different heights. Compare Earth-fixed and local coordinates, frame, epoch and height reference. | |
| | `range-rows` | `frames-and-epochs` | An eastward step changes one predicted range more than another. Bridge unit vectors, dot products, metres and signed slopes. | Figure |
| | `least-squares-fix` | `fix-overview`, `range-rows` | Extra surveys disagree by centimetres or metres. Form observed-minus-predicted differences and fit east, north, up and clock together. | Lab |
| | `geometry-and-dop` | `least-squares-fix` | Five satellites share nearly the same elevation. Separate geometry, estimated spread and failure to determine all four unknowns. | Lab |
| Applied · Turning a reading into evidence | `errors-overview` | `geometry-and-dop` | A tight cluster lands off the control mark. Distinguish bias, spread and an independent reference. | |
| | `range-errors` | `errors-overview`, `pseudorange-and-clock` | Two range corrections move the reading in opposite directions. Read clock, orbit, atmospheric, reflection and noise terms. | Lab |
| | `uncertainty-budget` | `range-errors`, `geometry-and-dop` | A survey needs a defensible spread. Combine independent components and keep shared bias and measured error visible. | Lab |
| | `residuals-and-integrity` | `errors-overview`, `least-squares-fix` | One extra observation disagrees. Use fit residuals as a warning and explain which failures can escape it. | Lab |
| Advanced · Corrections and precise position | `corrections-overview` | `range-errors`, `residuals-and-integrity` | A survey crew can receive corrections from different sources. Compare local shared errors with model-based products. | |
| | `shared-errors-and-augmentation` | `corrections-overview` | Two receivers see a shared positive range error. Apply a reference correction and compare local code differential with broadcast augmentation. | Lab |
| | `phase-and-ambiguity` | `corrections-overview`, `signal-to-observable` | A dial shows a fraction of a cycle. Explain phase range, the unknown whole count, and loss of continuity. | |
| | `rtk-and-ppp` | `phase-and-ambiguity`, `shared-errors-and-augmentation` | A rover and a remote static site have different links. Defend a method and identify evidence needed before accepting a precise estimate. | |
| Advanced · Time transfer and holdover | `timing-overview` | `pseudorange-and-clock` | Two stations log what might be the same flood pulse. Separate clock offset, clock rate and timestamp delay. | |
| | `clock-rates-and-scales` | `timing-overview` | One receiver log declares a system time and one declares civil time. Interpret atomic standards, relativistic corrections and constellation time scales. | |
| | `synchronize-stations` | `timing-overview`, `clock-rates-and-scales` | An early event could reflect cable delay. Compare one-way and common-view time transfer, calibration and uncertainty. | Figure |
| | `clock-holdover` | `synchronize-stations`, `uncertainty-budget` | An antenna stops supplying usable time. Calculate a conservative holdover allowance and when to degrade. | Lab |
| Advanced · Trusting a station report | `assurance-overview` | `clock-holdover`, `residuals-and-integrity` | A monitor must give a readable state during an outage. Distinguish accuracy, integrity, availability and continuity. | |
| | `inertial-and-independent-checks` | `assurance-overview`, `residuals-and-integrity` | A mobile survey returns through trees. Compare inertial drift with an independent check and handle inconsistencies. | |
| | `passive-resilience` | `assurance-overview`, `inertial-and-independent-checks`, `clock-holdover` | Signal-quality logs and the independent clock disagree. Flag uncertain data, constrain use, preserve observations and verify recovery. | Figure |
| | `station-acceptance` | `assurance-overview`, `passive-resilience`, `rtk-and-ppp` | An engineer must accept or hold a survey and a clock independently. Compare signed/absolute errors, spread, coverage and held-out conditions. | |

## Lab design and independently computed witnesses

All coordinates and readings are synthetic SI quantities. Python scalar arithmetic and the symmetry calculation below are independent of the browser implementation. Comparisons use absolute tolerance of 1e-8 for fitted metre quantities and dilution values, and 1e-10 for scalar unit conversions where representable.

| Lab | Model, default and contrast | Independent witness |
| --- | --- | --- |
| Range and clock | Vacuum one-way flight 60–90 ms and receiver offset −200 to +200 ns. Start at 70 ms and +100 ns. Vary offset through zero and compare component lengths. | 70 ms = 20,985,472.06 m with exact SI speed 299,792,458 m/s. The positive clock adds 29.9792458 m, a negative clock subtracts it, and zero recovers geometric range. |
| Geometry and position | Four cardinal satellites at 30° and a fifth variable from 30° to 90°, at 0° bearing. The local row is negative East/North/Up direction with +1 clock column. Work with range differences around a fixed nearby origin at one epoch. Include a full-rank four-observation subset and a fifth-observation mismatch. | At zenith, inverse geometry diagonal is (2/3, 2/3, 5, 2). Position dilution 2.5166114784 and geometry including clock 2.8867513459. Equal elevations force the Up column to −0.5 times the clock column. For clean truth (12, −8, 5, 29.9792458) m, add +8 m to north. Cardinal mean gains 2 m while zenith is unaffected, so Up and clock each rise 4 m. North falls by 8/(2 cos 30°) = 4.6188021535 m. Observed-minus-fitted residuals are (+2, −2, +2, −2, 0) m in N/E/S/W/zenith order. Root-mean-square residual is √(16/5) = 1.788854382 m. The illustrative threshold is 1.50 m maximum absolute residual and requires redundancy. |
| Error and correction ledger | Use one satellite range after receiver clock handling. Fixed common signed error +6 m, local rover contribution +2 m, apply a signed common estimate adjustable from −6 to +12 m. Independent spread contributors 3, 4 and 12 m, kept apart from the signed residual. | Raw +8 m with no estimate applied. Subtracting +6 m leaves +2 m; subtracting −6 m leaves +14 m. Independent standard deviations combine to 13 m. An overestimate of +12 m leaves −4 m. |
| Clock holdover | Initial magnitude allowance 20 ns and adjustable maximum fractional frequency error 0–10 parts per billion, with elapsed time 0–120 s and a 100 ns inclusive course requirement. Default 2 ppb and 30 s. | 2 ppb accumulates at most 2 ns/s under the stated bound. At 30 s the total is 80 ns. At 40 s it is 100 ns and at 41 s it is 102 ns. Zero rate keeps the model at 20 ns. |

The phase example uses an invented 0.19 m wavelength and 120.25 cycles, yielding 22.8475 m, to teach ambiguity only. Planned coordinate and timing figures show the measurement chain, sky directions, range shells, signed local directions, calibrated station clocks and the decision sequence. Timing and corrections keep usable-state text and exact-value tables alongside graphics. Visual design will be finalized after the shared Batch 18 guidance arrives.

## Review and boundaries

Radar calibration covered `what-is-radar` (3 concepts, 3 questions; follow send, return and display), `how-an-echo-measures-distance` (3 and 2; compare delays at two ranges), `pulse-echo` (4 and 11; change separation and repetition), and `iq-phasors-spectra` (3 and 4; teaches the complex representation, sampling and windowing without a lab prompt). Fieldbook links retain the preparation-first and worked-example pattern.

Future candidates include time-varying trajectory processing, estimation with a covariance-aware stochastic model, detailed reference-frame realization, file exchange and real survey campaign validation. Excluded topics include interference generation, navigation manipulation, live signal synthesis and transmission, and certified safety-of-life processing. Independent technical and instructional review and human subject-matter approval remain separate from author verification. Integration owns registration, shared release checks and release reporting.

## Implementation and shared visual guidance

The course has 3 groups, 6 units, 25 lessons (7 explanation-only readings including the range-row bridge), 8 original illustrations, 4 lazy lab modules across 8 lessons, 36 worked practice questions and 25 scored assessments. The scored work includes 18 lesson checks, 6 unit reviews and the capstone. The 477-minute estimate adds 394 minutes of lesson work, 48 minutes of unit review and 35 minutes for the capstone. The reference has 43 glossary entries, four equations and four working notes.

The shared visual contract at integration commit `c0f127d` informed the signs, table equivalents, sky and clock layouts and passive decisions. The existing course fixtures remain the numerical basis.

- **Range and N1 geometry.** The one-way travel diagram separates the physical trip from the two time labels and shows four measurement contributions before the equation. The signed-input lab retains the +100 ns witness. The sky, line-of-sight table, dimensionless dilution, model state and residual degrees of freedom share the same observation array. The fifth elevation varies, leaving the preflight cardinal ring at 30°. The four-row setting keeps the fifth direction and drops west. At 90° this gives a full-rank exact fit with zero spare rows, while at 30° both observation settings are rank three. The redundant north disagreement follows the independently checked 8 m witness above.
- **N2 correction and uncertainty.** The signed ledger preserves the fixed +6 m common and +2 m local terms and allows incorrect reference estimates. A missing reference keeps raw error visible and withholds corrected output. A separate spread view shows 3, 4 and 12 m combine to 13 m for independent terms. A method-origin figure and a nearby worked phase example accompany the precise-positioning comparison.
- **N3 holdover.** The clock lesson shows a conservative magnitude allowance with an inclusive 100 ns requirement, retaining the 40 s and 41 s witnesses. Independent frozen checks are +10 ns at acceptance and +62 ns at 30 s. Both fit the default 2 ns/s bound. A zero rate gives a 20 ns allowance, so the 30 s check disagrees while its observed offset stays fixed. That disagreement blocks output once reached, as does an inconsistent receiver report or an exceeded requirement. Fresh acceptance is possible at time zero with a valid report. The model distinguishes frozen observations, the bound and the requirement by filled squares, a dashed line and a dash-dot line. All status inputs are passive synthetic cases.
- **Source edition.** The current Galileo reference in the Sources view is the December 2026 issue listed by the official registry. The updated Navipedia NeQuick teaching article cites the 2025 Galileo interface, corresponding to archived issue 2.2. The 2012 syllabus and the older Navipedia modelling articles provide historical or conceptual context. [In-force Galileo registry](https://www.gsc-europa.eu/electronic-library/programme-reference-documents/galileo-in-force/open-service) · [Galileo archive](https://www.gsc-europa.eu/electronic-library/programme-reference-documents/galileo-archived/open-service) · [NeQuick teaching article, reference 5](https://gssc.esa.int/navipedia/index.php/NeQuick_Ionospheric_Model#References)

## Author verification

### Maintainability review

The Node-importable manifest owns the lesson data and lazy entry points. Models stay independent of React, and charts, controls, navigation, sources and responsive tables use the shared Fieldbook conventions. The author checked all 25 lessons for first-use terminology, backward-only preparation, examples and answer keys. The catalog check follows every planned lesson and published preparation route. The six course Node tests, TypeScript check and production build passed with temporary local registration. A warm Node 26.14 microbenchmark took about 0.004 ms per local fit across 20 batches of 500 varied four- and five-row solves. That measures model execution only.

### Desktop acceptance

The focused Playwright suite passed 20 Chromium and 20 WebKit cases against the built app. At 1280 px in both themes, it exercised domain navigation, preparation, search, practice, scored checks, saved progress, all lesson routes, figure expansion, Sources and reference pages. Pointer and keyboard controls changed lab inputs and restored the defaults.

### Mobile acceptance

Chromium and WebKit passed the 320 px lesson and lab routes in both themes, plus touch emulation at 375 px in both themes and 390 px in dark mode. A tap changed the range or applied correction and reset restored the initial values. Figure dialogs closed and returned focus. Tables that needed extra space scrolled within labelled keyboard-reachable regions without adding page overflow. Touch testing used emulated phones.

### Adversarial UI testing

At 320 and 1280 px with both themes, 200% root text and reduced motion, the suite checked figure text bounds, control limits, focus, keyboard table scrolling and finite readouts. It distinguished rank loss from a four-row fit, showed the 2 m redundant warning, preserved signed and unavailable correction states, kept frozen clock observations unchanged and checked the shift from 100 ns to 102 ns. Forced geometry-module failure left the lesson readable and the reload action recovered the lab. The final diff contains the course, plan and focused tests. The temporary registry entry was restored for integration. Broader repository regression and independent technical and instructional review belong to the integration workstream. The fixtures establish behaviour for synthetic teaching cases. Field calibration, performance qualification, certified integrity and human subject-matter approval are outside this author verification.
