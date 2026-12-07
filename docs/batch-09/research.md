# Batch 9 research and planning brief

Research baseline 7 December 2026 · Branch `t3/batch-09-course-research` · Base `bdf1c05`

This parallel research brief proposes curriculum anchors, shared vocabulary, case studies and verification targets. The [coordination brief](preflight.md) records the integration decisions. Each course plan contains the author's independently inspected coverage map, lesson IDs and implementation sequence.

| Proposed course | Reserved or proposed ID | Roadmap status at baseline |
| --- | --- | --- |
| Physics for Engineers | `physics-for-engineers` | Reserved, "Planned prerequisite, coming soon" |
| Computer Vision & Image Processing | `computer-vision-image-processing` | Reserved for Batch 9 in the roadmap |
| Secure Software Engineering | `secure-software-engineering` | Reserved, backlog |
| Infrastructure & Cloud Architecture | `infrastructure-cloud-architecture` | Reserved, backlog |
| Data Visualization & Analysis | `data-visualization-analysis` | Reserved, backlog |

## 1. How to read the inspection status

Every source row carries one of three statuses. Each status is dated.

| Status | Meaning | What the course worker must do |
| --- | --- | --- |
| **Confirmed 2026-12-07** | I located the publisher's or standards body's official page through a web search on this date. The search result matched the edition, date and scope stated here, and at least one other source agreed. I did not read the full text. | Open the cited section before quoting a number or a requirement. |
| **Reported 2026-12-07** | Only secondary sources gave this fact, such as trade press, law-firm notes or Wikipedia, or the official sources disagreed with each other. | Confirm the fact at the primary source before teaching it. Otherwise leave it out of lesson text. |
| **Recalled, not inspected** | This is a long-standing textbook, paper or standard that I know from prior knowledge. I did not re-inspect it in this session. | Open it, record the access date and check the section numbers. These references are stable, but the section numbers in this brief are a guide, not a verified citation. |

Do not teach any version, date or ranking that a worker has not checked against a primary source on the day of authoring. Where possible, keep version-sensitive facts out of permanent lesson text. Put them in a dated "current status" note or in the Sources view.

The [Batch 5 preflight](../batch-05/batch-05-research-preflight.md) states several release facts without inspection status. Do not reuse its version claims without re-checking them.

## 2. Cross-course summary

| Course | Entry assumption | Owns | Borrows from existing courses (optional links) | Suggested size |
| --- | --- | --- | --- | --- |
| Physics for Engineers | School algebra and graphs. Rates of change are introduced with a bridge to Applied Engineering Mathematics. | Mechanics, oscillators, fluids, thermodynamics, heat transfer, waves and acoustics, a field and optics survey, an introduction to modern physics, physical modelling and experimental uncertainty | Applied Engineering Mathematics (vectors, derivatives, ODEs), Probability & Statistics (distributions), Numerical Methods (discretisation), M&S and VV&A (model credibility) | 3 groups, 9 or 10 units, about 30 lessons |
| Computer Vision & Image Processing | Programming, vectors and matrices. School-level probability. | Digital images and colour pipelines, filtering, frequency methods, morphology, segmentation, camera geometry and calibration, features and robust fitting, stereo, flow and structure from motion, learned vision evaluation and deployment | EO/IR (radiometry, the optical PSF and MTF, the detector), Computer Graphics (sRGB and linear light, projection), Coordinate Systems (rotations, homogeneous transforms), DSP (convolution, DFT), AI/ML (training, CNNs), GIS (photogrammetry) | 3 groups, 7 units, about 26 lessons |
| Secure Software Engineering | Professional software development and basic web/HTTP. | Defensive threat modelling, secure design principles, safe coding patterns and invariant tests, authentication, authorisation and tenancy, dependency and build integrity from a developer's view, verification, vulnerability handling and the secure lifecycle | Security+ (control vocabulary), Applied Cryptography (primitives, password hashing, TLS), DevSecOps (pipelines, SBOM, provenance, scanners), Software Testing (property-based tests), Software Architecture (trust boundaries) | 3 groups, 6 units, about 22 lessons |
| Infrastructure & Cloud Architecture | Networking basics, Linux process and filesystem literacy, and software design experience. | Physical and virtual resource models, storage systems, cloud service and network models, deployment topologies, resilience and cost, specialised infrastructure (HPC, GPU, edge, air-gapped) | Linux & OS (virtualisation, cgroups), Containerization (images, orchestration), Networking (addressing, routing), Distributed Systems (replication), Observability (SLOs), HPC (parallel jobs), DevSecOps (delivery) | 3 groups, 6 or 7 units, about 22 lessons |
| Data Visualization & Analysis | Basic statistics (means, spread, intervals) and spreadsheet- or code-level data handling. | Data quality checks for analysis, exploratory analysis and inference presentation, visual encoding and perception, chart choice for engineering, time-series, field and geospatial data, interaction and streaming displays, communicating uncertainty and accessible reporting | Probability & Statistics (inference), Data Engineering (pipelines, contracts), Computer Graphics (scientific visualisation, colour), UX/HCI (accessibility, evaluation), GIS (projections, CRS), Observability (dashboards) | 3 groups, 6 units, about 22 lessons |

Lesson counts follow the brief's rule of letting the subject set the size. Prerequisite chains drive them. Calibrate against Batch 8, which had 18 to 23 lessons per course.

### Suggested cross-course sequences

- **Physical sensing chain.** Physics for Engineers (waves, optics survey), then EO/IR, then Computer Vision. Physics also gives Electrical Engineering, RF, GNC and Orbital Mechanics their missing preparation, as the roadmap's Batch 4 priorities noted.
- **Evidence chain.** Probability & Statistics, then Data Visualization, then VV&A or Observability. Physics' uncertainty unit and Data Visualization's uncertainty unit must use one vocabulary (§4).
- **Secure delivery chain.** Software Architecture, then Secure Software Engineering, then DevSecOps, then Infrastructure & Cloud Architecture.

## 3. Shared common case: a civilian environmental monitoring network (optional)

Extend the [Batch 3 synthetic municipal environmental monitoring station](../course-roadmap.md#batch-3-prerequisite-and-terminology-agreements). That station measures water level and weather, performs local calculations and forwards timestamped observations to an ingest service. For Batch 9 it becomes a small river-basin network. Use it where it teaches the concept and drop it where a cleaner example exists. Each course's exercises must use self-contained fixtures with no real operational dependencies.

| Course | Natural uses of the case |
| --- | --- |
| Physics | Hydrostatic pressure in a level transducer and its gauge versus absolute reading. Ultrasonic level sensing, where the speed of sound depends on air temperature. Flow over a weir or through a culvert, using Bernoulli's equation and its limits. Thermal balance of a sun-heated instrument enclosure. Mast vibration from wind. Calibrating a sensor and propagating its uncertainty to discharge. |
| Computer Vision | A fixed riverbank camera reading a staff gauge. Surface flow estimated from image velocimetry, an optical-flow application. Camera calibration and a homography from image to the water-surface plane. Detecting debris or ice. Night and glare failure cases. A privacy step that masks or blurs people before images are stored. |
| Secure Software | Threat model of the ingest API. A tenancy boundary between partner municipalities. Signed firmware or configuration updates for stations, from the defender's view. Input validation of observation payloads. Invariant tests such as "a partner token never reads another partner's stations". |
| Infrastructure | An edge gateway with store-and-forward, a regional cloud ingest tier, object storage for images, a batch flood-model run on HPC or GPU, and an air-gapped archive copy for a records authority. Availability, RPO and RTO, and cost trade-offs. |
| Data Visualization | Hydrographs with gaps and flags. Rating-curve uncertainty bands. Small multiples across stations. A choropleth versus a proportional-symbol map of rainfall. A streaming operations display. A public flood-risk summary that communicates uncertainty honestly. |

Keep numbers physically plausible and SI. Label all prices and costs "synthetic". Do not model real agencies, real sites or real people.

## 4. Shared terminology agreements

| Term | Agreed usage | Notes |
| --- | --- | --- |
| Uncertainty, error, accuracy, precision | Follow JCGM 200 (VIM) and JCGM 100 (GUM). Measurement error is a measured value minus a specified reference value. Uncertainty describes the dispersion of values attributed to the measurand. Accuracy is qualitative. Specify the conditions when describing repeatability or reproducibility. | Physics owns the introduction. Probability & Statistics teaches intervals. [VIM §2.16](https://jcgm.bipm.org/vim/en/2.16.html) |
| Standard uncertainty, combined, expanded, coverage factor *k* | GUM meanings. State that *k* = 2 gives about 95 % coverage only for an approximately normal output with adequate effective degrees of freedom. | This is a common misconception. |
| Verification, validation | Verification asks whether the model or code solves its equations correctly. Validation asks whether the model represents reality well enough for the intended use. Follow ASME V&V 20 and the existing VV&A course. | CFD lessons in Physics and model evaluation in CV both need this distinction. |
| Calibration | Name its sense every time: *radiometric or photometric* (EO/IR, CV), *geometric camera calibration* (CV intrinsics, distortion, extrinsics), *sensor calibration* against a reference (Physics, metrology), or *probability calibration* (ML confidence matching observed frequency). | One word with four meanings across this batch. |
| Model | Say *physical model*, *statistical model*, *learned model* or *threat model*. | Same reason. |
| Availability, reliability, durability | *Availability* is the fraction of time a service is usable. *Reliability* is probability of failure-free operation over a period. *Durability* is probability that stored data are not lost. | Infrastructure owns these. Observability owns SLIs and SLOs. |
| Tenant, tenancy | A tenant is an organisational customer whose data and configuration are isolated from other tenants within shared software or infrastructure. | Secure Software owns application-level tenancy. Infrastructure owns resource-level isolation. |
| Colour terms | *Linear light* versus *encoded (gamma or transfer function) values*. *sRGB* means IEC 61966-2-1. Use *luminance* for the photometric quantity and *luma* for weighted encoded values. | CV and Data Visualization reuse Computer Graphics' "Colour spaces, sRGB and linear light" lesson. |
| Latency, throughput, bandwidth | Latency is time per operation, throughput is operations per time, and bandwidth is capacity. | Infrastructure, CV deployment and streaming visualisation. |
| Symbols | Physics should publish a symbol table that later physics-adjacent courses reuse. Use ISO 80000 conventions: *v* for velocity, *p* for pressure, ρ for density, *T* for thermodynamic temperature in kelvin and θ or *t* for Celsius, *Q* for heat, *W* for work (state the sign convention), *h* for the heat-transfer coefficient, *k* for thermal conductivity, ζ for damping ratio and ω for angular frequency. | Avoid reusing *k* for both the coverage factor and conductivity in one lesson, or say so explicitly. |

## 5. Version-sensitive and release facts register

Only rows marked **Confirmed** may appear in lesson text, and the worker must still check them on the day of authoring. Prefer stable concepts over version numbers.

| Fact | Status | Evidence | Course |
| --- | --- | --- | --- |
| CODATA 2022 is the current recommended set of fundamental constants. It was published in 2025 in *Rev. Mod. Phys.* 97, 025002 and in *J. Phys. Chem. Ref. Data* 54. | Confirmed 2026-12-07 | [NIST constants](https://physics.nist.gov/cuu/Constants/), [NIST publication page](https://www.nist.gov/publications/codata-internationally-reconmmended-2022-values-fundamental-physical-constants) | Physics |
| Since the 2019 SI redefinition, *h*, *e*, *k*<sub>B</sub>, *N*<sub>A</sub>, *c* and Δν<sub>Cs</sub> are exact by definition. | Recalled, not inspected. This is stable SI fact. | [BIPM SI Brochure](https://www.bipm.org/en/publications/si-brochure) | Physics |
| JCGM 100:2008 (GUM) remains the operative uncertainty guide. JCGM GUM-6:2020 covers developing measurement models. The GUM suite is being restructured into numbered parts. | Confirmed 2026-12-07 | [BIPM JCGM GUM-1](https://www.bipm.org/documents/20126/2071204/JCGM_GUM-1.pdf), [OIML G 1-GUM 6:2020](https://www.oiml.org/en/files/pdf_g/g001-gum6-e20.pdf) | Physics, Data Visualization |
| ASME V&V 20-2009 was reaffirmed in 2021 as (R2021) and is still current. | Confirmed 2026-12-07. ASME's page states the standard remains in effect. The reaffirmation year comes from BSI and FDA listings. | [ASME V&V 20](https://www.asme.org/codes-standards/find-codes-standards/standard-for-verification-and-validation-in-computational-fluid-dynamics-and-heat-transfer/2009/print-book) | Physics (CFD) |
| Lienhard and Lienhard, *A Heat Transfer Textbook*, 6th ed., Phlogiston Press, 2024. The authors provide it free online. | Confirmed 2026-12-07 | [ahtt.mit.edu](https://ahtt.mit.edu/) | Physics |
| Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., Springer, 2022. Print editions are dated 2022–2023. The author's free final draft is dated 30 Sep 2021. | Confirmed 2026-12-07 | [szeliski.org/Book](https://szeliski.org/Book), [Springer](https://link.springer.com/book/10.1007/978-3-030-34372-9) | CV |
| Torralba, Isola and Freeman, *Foundations of Computer Vision*, MIT Press, 2024, with an online version. | Confirmed 2026-12-07 | [visionbook.mit.edu](https://visionbook.mit.edu/) | CV |
| EMVA 1288 Release 4.0 (General and Linear modules) took effect in 2021 and is the current release. | Confirmed 2026-12-07 | [EMVA press release](https://www.emva.org/press/new-release-4-0-of-emva-1288-standard-for-camera-characterization/) | CV |
| OpenCV's release listing shows 5.0.0 on 6 June and 5.1.0 on 6 November 2026, alongside the maintained 4.x series. | Confirmed at integration on 2026-12-07. | [OpenCV release list](https://github.com/opencv/opencv/releases) | CV. The teaching examples use the documented 4.x APIs and explicitly state their conventions. |
| OWASP Top 10:2025 is the current edition. It adds A03 Software Supply Chain Failures and A10 Mishandling of Exceptional Conditions, and folds SSRF into A01 Broken Access Control. | Confirmed 2026-12-07. It was announced in Nov 2025, and sources disagree on when the final write-up appeared. | [OWASP Top 10:2025](https://owasp.org/Top10/2025/0x00_2025-Introduction/) | Secure Software |
| OWASP ASVS 5.0.0 was released on 30 May 2025. It drops direct CWE mappings. | Confirmed 2026-12-07 | [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/), [GitHub](https://github.com/OWASP/ASVS) | Secure Software |
| The MITRE CWE Top 25 2025 was released in Dec 2025. It is based on CVEs published between 1 Jun 2024 and 1 Jun 2025. | Confirmed 2026-12-07 | [CWE Top 25](https://cwe.mitre.org/top25/archive/2025/2025_cwe_top25.html) | Secure Software. Teach how the list is built, not its rank order. |
| NIST SP 800-218 v1.1 (SSDF, Feb 2022) is final. SP 800-218 Rev. 1 (SSDF v1.2) had its initial public draft on 17 Dec 2025, with comments closing on 30 Jan 2026. It was **still listed as a draft** in the latest NIST material found (a 20 May 2026 presentation). | Confirmed as of the latest material found. A final release after May 2026 was **not found**. | [CSRC SSDF](https://csrc.nist.gov/projects/ssdf), [SP 800-218r1 ipd](https://csrc.nist.gov/pubs/sp/800/218/r1/ipd) | Secure Software. Cite v1.1 as final. Mention v1.2 only as a draft unless the worker confirms it is final. |
| NIST SP 800-63-4 (with 63A-4, 63B-4 and 63C-4) is final as of July or Aug 2025 and supersedes 800-63-3. | Confirmed 2026-12-07 | [pages.nist.gov/800-63-4](https://pages.nist.gov/800-63-4), [CSRC](https://csrc.nist.gov/pubs/sp/800/63/4/final) | Secure Software. Check password length and rotation rules in 63B-4 itself before teaching them. |
| SLSA v1.2 was announced in Nov 2025 and adds the Source Track. It is backward compatible with v1.1. | Confirmed 2026-12-07 | [SLSA v1.2 announcement](https://slsa.dev/blog/2025/11/announce-slsa-v1.2), [What's new](https://slsa.dev/spec/v1.2/whats-new) | Secure Software, which should link to DevSecOps for depth |
| CISA, NSA and partners released the `2026 Minimum Elements for a Software Bill of Materials` on 29 July 2026. The current guidance adds fields including SBOM version, author signature and component hash. | Confirmed at integration on 2026-12-07. | [NSA release announcement](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4558391/nsa-collaborates-with-cisa-to-co-author-the-updated-software-bill-of-materials/), [Australian co-author publication](https://www.cyber.gov.au/publication/2026-minimum-elements-for-a-software-bill-of-materials-sbom) | Secure Software and DevSecOps |
| EU Cyber Resilience Act, Regulation (EU) 2024/2847. Manufacturer reporting of actively exploited vulnerabilities and severe incidents applies from 11 Sep 2026. The main obligations apply from 11 Dec 2027. | Confirmed 2026-12-07 on the Commission page. Law-firm notes agree. | [EC CRA reporting](https://digital-strategy.ec.europa.eu/en/policies/cra-reporting) | Secure Software, one lifecycle lesson. This is not legal advice. |
| CISA Secure by Design: the pledge launched in May 2024. The memory-safe roadmap guidance was revised in 2025. | Confirmed 2026-12-07. Sources disagree on the roadmap deadline. | [CISA Secure by Design](https://www.cisa.gov/securebydesign) | Secure Software. Do not teach the deadline. |
| ISO/IEC 22123-1:2023, 2nd ed., is the cloud computing vocabulary. It replaces ISO/IEC 17788:2014. | Confirmed 2026-12-07 | [ISO 82758](https://www.iso.org/standard/82758.html) | Infrastructure |
| *The Datacenter as a Computer*, 3rd ed. (2019), is open access. A 4th open-access edition is listed for 3 Sep 2025. | 3rd ed. Confirmed. 4th ed. **Reported** (Springer listing seen in search only). | [Springer 3rd ed.](https://link.springer.com/10.1007/978-3-031-01761-2) | Infrastructure |
| ANSI/TIA-942-C (May 2024) uses Rated-1 to Rated-4. The Uptime Institute Tier Standard: Topology does not assign availability percentages to tiers. | **Reported** (vendor and trade sources) | Confirm at [TIA](https://tiaonline.org/) and [Uptime Institute](https://uptimeinstitute.com/) | Infrastructure. Teach the "tiers are not percentages" point only after confirming it. |
| The upstream project lists Kubernetes 1.37.3, released 25 November 2026, and maintains three minor release branches. | Confirmed at integration on 2026-12-07. | [Kubernetes releases](https://kubernetes.io/releases/) | Infrastructure. The worked architecture remains release-independent. |
| The TOP500 list of Nov 2026 is the 68th edition. Its top 10 is unchanged since June 2026. | **Reported** | [top500.org](https://top500.org/) | Infrastructure. Do not teach rankings. They change twice a year. |
| WCAG 2.2 was approved as ISO/IEC 40500:2025 and announced on 21 Oct 2025. It is free from ISO. | Confirmed 2026-12-07 | [W3C WAI news](https://www.w3.org/WAI/news/2025-10-21/wcag22-iso) | Data Visualization |
| CF Conventions v1.13 is dated 17 Dec 2025. | Confirmed 2026-12-07 (cfconventions.org PDF and Zenodo DOI 10.5281/zenodo.17801666) | [CF 1.13](https://cfconventions.org/Data/cf-conventions/cf-conventions-1.13/cf-conventions.pdf) | Data Visualization (field data), GIS |
| Wilke, *Fundamentals of Data Visualization*, O'Reilly, 2019. It is free online under CC BY-NC-ND 4.0. | Confirmed 2026-12-07 | [clauswilke.com/dataviz](https://clauswilke.com/dataviz/) | Data Visualization |

---

## 6. Physics for Engineers (`physics-for-engineers`)

### 6.1 Primary source inventory

| Source | Type | Status | Topics supported |
| --- | --- | --- | --- |
| Ling, Sanny and Moebs, *University Physics* Vols 1–3, OpenStax, 2016, CC BY 4.0. [openstax.org](https://openstax.org/details/books/university-physics-volume-1) | Open textbook (calculus-based) | Recalled, not inspected | Spine for mechanics, oscillations, fluids (Vol 1 ch 14), thermodynamics (Vol 2 ch 1–4), electricity and magnetism survey, optics (Vol 3 ch 1–4), modern physics (Vol 3 ch 5–6) |
| MIT OCW 8.01SC *Classical Mechanics* (Fall 2016). [ocw.mit.edu](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/) | University course | Recalled, not inspected | Independent syllabus cross-check for mechanics |
| MIT OCW 8.03SC *Physics III: Vibrations and Waves* (Fall 2016). [ocw.mit.edu](https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/) | University course | Recalled, not inspected | Damped and driven oscillators, resonance, coupled modes, waves, dispersion |
| Lienhard and Lienhard, *A Heat Transfer Textbook*, 6th ed., 2024. [ahtt.mit.edu](https://ahtt.mit.edu/) | Open textbook | Confirmed 2026-12-07 | Conduction, convection, radiation, heat exchangers, transient lumped models |
| NASA Glenn Research Center, *Beginner's Guide to Aeronautics*. [grc.nasa.gov](https://www.grc.nasa.gov/www/k-12/airplane/) | Government science agency | Recalled, not inspected | Bernoulli's equation, drag, lift, the ideal gas law, speed of sound. Plain-language checks. |
| NASA Glenn, NPARC Alliance *CFD Verification and Validation* website. [grc.nasa.gov/www/wind/valid](https://www.grc.nasa.gov/www/wind/valid/) | Government agency | Recalled, not inspected | CFD verification and validation vocabulary, grid convergence studies, examining spatial convergence |
| ASME V&V 20-2009 (R2021), *Verification and Validation in Computational Fluid Dynamics and Heat Transfer* | Professional standard (paywalled) | Confirmed 2026-12-07 (status only) | Validation comparison error and validation uncertainty. Cite the scope only. Do not reproduce its text. |
| JCGM 100:2008 (GUM), JCGM 200:2012 (VIM), JCGM GUM-6:2020. [BIPM](https://www.bipm.org/en/committees/jc/jcgm/publications) | International metrology bodies | Confirmed 2026-12-07 (status) | Uncertainty evaluation, propagation, measurement models |
| Taylor and Kuyatt, NIST TN 1297 (1994). [nist.gov](https://www.nist.gov/pml/nist-technical-note-1297) | Government agency | Recalled, not inspected | Concise uncertainty reporting guidance |
| NIST/SEMATECH *e-Handbook of Statistical Methods*. [itl.nist.gov](https://www.itl.nist.gov/div898/handbook/) | Government agency | Recalled, not inspected | Calibration curves, measurement process characterisation |
| CODATA 2022 and the BIPM SI Brochure (9th ed.) | International bodies | CODATA Confirmed. SI Brochure Recalled. | Constants, exact defining constants, unit rules |
| NIST Chemistry WebBook, *Thermophysical Properties of Fluid Systems*. [webbook.nist.gov](https://webbook.nist.gov/chemistry/fluid/) | Government data | Recalled, not inspected | Water and air density, viscosity and conductivity values for worked examples |
| ISO 80000 series (quantities and units) | Standard | Recalled, not inspected | Symbol and naming conventions |

**Alignment.** Build the coverage map from at least OpenStax *University Physics* (textbook) and MIT 8.01 + 8.03 (university course). Use Lienhard (textbook) and NASA NPARC (agency) for the heat-transfer and CFD units, plus JCGM GUM (international body) for uncertainty. Each unit then has at least two independent anchors.

### 6.2 Prerequisite boundaries

- **Assumes** school algebra, graphs, SI prefixes and scientific notation.
- **Bridges inside the course.** Derivatives as rates and integrals as accumulation, each with a short refresher that links to Applied Engineering Mathematics. Introduce vectors at first use. Use ODEs only in the form *ẍ + 2ζω₀ẋ + ω₀²x = F/m*, with the solution shown rather than derived.
- **Hands off to other courses.** Circuits and AC power go to Electrical Engineering. Electromagnetic field theory, guided waves and antennas go to RF & EM. Radiometry, detectors and imaging go to EO/IR. Orbital dynamics goes to Orbital Mechanics. Numerical schemes, stability and convergence proofs go to Numerical Methods. Statistical inference goes to Probability & Statistics. Physics teaches only the physical meaning and one worked case for each of these.
- **Field and optics scope.** One unit gives a survey of charge, field, potential, induction and the electromagnetic spectrum, then geometric optics and interference. It exists only to support later sensing courses.
- **Modern physics scope.** Photons (*E = hf*), the photoelectric effect as the basis of detectors, and blackbody radiation (qualitative, with a link to EO/IR's Planck lesson). Mention special relativity only where GNSS clocks need it. It is otherwise deferred.

### 6.3 Proposed progression

The groups follow Radar's Foundations → Advanced → Applications pattern. The lesson IDs are provisional, and the worker may rename them before publication.

**Group 1. Foundations: motion, force and energy**
1. *Quantities and models.* `units-dimensions-and-estimates` (dimensional analysis, order-of-magnitude), `describing-motion` (position, velocity, acceleration, graphs).
2. *Forces.* `newtons-laws-and-free-body-diagrams`, `friction-and-contact`, `statics-and-structures` (equilibrium, moments, a simple truss joint or bracket).
3. *Energy and momentum.* `work-energy-and-power`, `momentum-and-impulse`, `rotation-and-torque` (moment of inertia and rotational energy).

**Group 2. Core engineering physics**
4. *Oscillators.* `simple-harmonic-motion`, `damping-and-resonance` (ζ, *Q*, frequency response), `vibration-isolation-and-modes` (two degrees of freedom shown qualitatively, the mast example).
5. *Fluids.* `pressure-and-buoyancy` (hydrostatics, gauge versus absolute), `continuity-and-bernoulli`, `viscosity-reynolds-and-drag` (laminar and turbulent flow, drag coefficient), `pipe-and-channel-flow` (head loss, weirs, dimensionless groups).
6. *Thermodynamics.* `temperature-heat-and-the-first-law`, `ideal-gases-and-processes`, `entropy-engines-and-limits` (the second law, Carnot bound, COP).
7. *Heat transfer.* `conduction-and-thermal-resistance`, `convection-and-the-heat-transfer-coefficient`, `radiation-and-surface-properties`, `transient-heating-and-lumped-models` (Biot number, time constant).

**Group 3. Waves, fields and modelling practice**
8. *Waves and acoustics.* `waves-speed-frequency-wavelength`, `sound-intensity-decibels-and-hearing`, `interference-standing-waves-and-doppler`.
9. *Fields, light and quanta (survey).* `charge-field-and-potential`, `induction-and-the-em-spectrum`, `rays-lenses-and-interference`, `photons-and-detectors`.
10. *Modelling and uncertainty.* `building-a-physical-model` (assumptions, control volumes, dimensionless groups), `what-cfd-computes-and-how-to-trust-it` (discretisation, mesh refinement, verification versus validation, with no solver derivation), `measurement-uncertainty-and-propagation` (Type A and Type B, sensitivity coefficients, *k*), `capstone-station-enclosure-and-level-sensor`.

The total is about 33 candidates. Merge them to about 30 if units run long.

### 6.4 Figures and labs (pure-JS models)

| Lab | Relationship shown | Controls | Lessons |
| --- | --- | --- | --- |
| Projectile and drag | Path with and without quadratic drag, and range sensitivity | Launch speed (m/s), angle (°), drag coefficient, mass (kg) | describing-motion, viscosity-reynolds-and-drag |
| Driven damped oscillator | Amplitude and phase response, resonance peak, *Q* | ω₀ (rad/s), ζ, drive frequency, force | simple-harmonic-motion, damping-and-resonance, vibration-isolation |
| Hydrostatic and Bernoulli tank | Pressure with depth, outflow speed, gauge versus absolute | Depth (m), fluid density, orifice height, atmospheric pressure (kPa) | pressure-and-buoyancy, continuity-and-bernoulli |
| Thermal resistance network | Series and parallel conduction, convection and radiation, with surface temperature | Layer thickness (mm), *k* (W m⁻¹ K⁻¹), *h* (W m⁻² K⁻¹), emissivity, solar load (W m⁻²) | conduction, convection, radiation, capstone |
| Lumped transient | Exponential approach, time constant, Biot validity warning | Mass, *c*, *h*, area | transient-heating |
| Wave superposition | Standing waves, beats, Doppler shift | Frequencies (Hz), speeds, source velocity | waves, interference-standing-waves-and-doppler |
| Mesh refinement study | Discretisation error falling with grid spacing, observed order, Richardson extrapolation | Grid levels, refinement ratio | what-cfd-computes |
| Uncertainty propagation | Linearised propagation versus Monte Carlo, with *k* coverage | Input uncertainties, correlation, distribution shape | measurement-uncertainty |

**Static figures.** Free-body diagram conventions, the control volume, a streamline over a weir, the thermal circuit, the em spectrum band chart, and the uncertainty budget table layout.

The mesh lab should solve a 1D steady heat-conduction problem with a source term. Its analytic solution lets a Node test check the observed order of accuracy.

### 6.5 Assessments

- Lesson checks mix calculation, unit-tracking and misconception items. Typical misconceptions: a heavier object falls faster in a vacuum, heat and temperature are the same thing, and Bernoulli's equation applies across a pump.
- Unit reviews connect lessons. For example, the fluids review takes the tank to a weir to a head-loss estimate.
- **Capstone.** Size a passive radiation shield and enclosure for the station's level sensor. Estimate its peak internal temperature from the thermal network. Correct the ultrasonic level reading for air temperature through the speed of sound. Produce an uncertainty budget for water level with *k* stated. Review criteria: units are consistent, assumptions are listed, the dominant uncertainty contributor is identified, and the result is reproducible from the stated inputs.

### 6.6 Technical verification pitfalls

- **Standard versus local gravity.** Standard gravity *g*<sub>n</sub> = 9.806 65 m/s² is exact by definition. Local *g* varies with latitude and altitude. Name which one is used.
- **Absolute versus gauge pressure.** Gas-law calculations need absolute pressure.
- **Sign conventions.** The first law can be written ΔU = Q − W (work done by the system) or ΔU = Q + W (work done on it). Pick one, state it and keep it course-wide.
- **Kelvin in radiation.** The Stefan–Boltzmann law needs kelvin. Differences in °C equal differences in K, but ratios do not.
- **The heat-transfer coefficient *h* is not a material property.** It depends on flow regime and geometry. Correlations have stated validity ranges, such as a Reynolds or Prandtl range.
- **The Reynolds transition (about 2300 for pipe flow) is indicative.** It depends on disturbances. Do not present it as a sharp law.
- **The Bernoulli equation** applies along a streamline in steady, incompressible, inviscid flow with no shaft work. List the assumptions in every use.
- ***Q* ≈ 1/(2ζ) holds only for light damping.** The half-power bandwidth result also assumes light damping.
- **Decibels need a stated reference.** Use 20 µPa for sound pressure level in air and 1 pW for sound power. Make clear whether a quantity is a power or a field quantity (10 log versus 20 log).
- **CFD.** "Converged residuals" are not a verified solution. Mesh independence is not validation. A grid convergence index needs at least three grids in the asymptotic range. Check the Roache safety factors (1.25 for three or more grids) against NPARC or ASME V&V 20 before teaching the numbers.
- **The GUM *k* = 2 coverage claim** (see §4). Monte Carlo propagation (JCGM 101) is needed for strongly nonlinear models.
- **Every constant from CODATA 2022.** Record the access date in the plan.

---

## 7. Computer Vision & Image Processing (`computer-vision-image-processing`, proposed)

### 7.1 Primary source inventory

| Source | Type | Status | Topics |
| --- | --- | --- | --- |
| Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., Springer, 2022. [szeliski.org/Book](https://szeliski.org/Book) | Textbook (free draft) | Confirmed 2026-12-07 | Image formation (ch 2), image processing (ch 3), features (ch 7), alignment (ch 8), motion and flow (ch 9), structure from motion (ch 11), stereo (ch 12), deep learning (ch 5), recognition (ch 6). Check chapter numbers, which changed from the 1st edition. |
| Torralba, Isola and Freeman, *Foundations of Computer Vision*, MIT Press, 2024. [visionbook.mit.edu](https://visionbook.mit.edu/) | Textbook (online) | Confirmed 2026-12-07 | Linear filtering, Fourier analysis, pyramids, camera models, multi-view geometry, learning-based vision, evaluation and bias |
| Gonzalez and Woods, *Digital Image Processing*, 4th ed., Pearson, 2018 | Textbook | Recalled, not inspected | Intensity transforms, spatial and frequency filtering, morphology, segmentation (Otsu, region growing), colour image processing |
| Hartley and Zisserman, *Multiple View Geometry in Computer Vision*, 2nd ed., CUP, 2004 | Textbook | Recalled, not inspected | Projective camera, calibration, epipolar geometry, fundamental and essential matrices, triangulation, RANSAC estimation |
| MIT 6.8300 *Advances in Computer Vision*, OCW Spring 2025. [ocw.mit.edu](https://ocw.mit.edu/courses/6-8300-advances-in-computer-vision-spring-2025/) | University course | Confirmed 2026-12-07 | Syllabus cross-check: image formation, multi-view geometry, correspondence, optical flow, learning-based vision |
| Stanford CS231A *Computer Vision: From 3D Perception to 3D Reconstruction and Beyond*. [web.stanford.edu/class/cs231a](https://web.stanford.edu/class/cs231a/) | University course | Confirmed 2026-12-07 | Camera models, calibration, epipolar geometry, SfM, stereo, SLAM survey |
| Zhang, "A flexible new technique for camera calibration", *IEEE TPAMI* 22(11), 2000 | Paper | Recalled, not inspected | Planar-target calibration |
| Fischler and Bolles, "Random sample consensus", *CACM* 24(6), 1981 | Paper | Recalled, not inspected | RANSAC and the iteration count |
| Lucas and Kanade (1981), Horn and Schunck (1981) | Papers | Recalled, not inspected | Flow assumptions, the aperture problem |
| Everingham et al., "The PASCAL VOC Challenge", *IJCV* 88, 2010, and the COCO detection evaluation page. [cocodataset.org](https://cocodataset.org/#detection-eval) | Benchmark definitions | Recalled, not inspected | IoU and average-precision definitions |
| EMVA 1288 Release 4.0. [emva.org](https://www.emva.org/standards-technology/emva-1288/) | Industry standard | Confirmed 2026-12-07 | Sensor noise, linearity, dark current, photon transfer. Link to EO/IR rather than re-teaching. |
| IEC 61966-2-1 (sRGB), ITU-R BT.709-6, CIE 015:2018 *Colorimetry* | Standards | Recalled, not inspected | Transfer functions, primaries, luma coefficients |
| OpenCV documentation: camera calibration tutorial, `calib3d` module. [docs.opencv.org](https://docs.opencv.org/) | Library docs | Recalled. Version status Reported (§5). | Practical conventions: BGR order, distortion model parameters |
| Mitchell et al., "Model Cards for Model Reporting", FAT* 2019. Gebru et al., "Datasheets for Datasets", *CACM* 64(12), 2021 | Papers | Recalled, not inspected | Deployment documentation and evaluation reporting |

**Alignment.** Use Szeliski + Gonzalez & Woods (two textbooks) for image processing. Use Hartley & Zisserman + Stanford CS231A (textbook and university course) for geometry. Use MIT 6.8300 + Torralba et al. for learned vision and evaluation.

### 7.2 Prerequisite boundaries

- **Assumes** programming, 2D and 3D vectors, matrix multiplication and basic probability.
- **Refreshers with links.** Homogeneous coordinates and rotations come from Coordinate Systems. Convolution and the DFT come from DSP. Linear light and sRGB come from Computer Graphics. The PSF, MTF and sampling come from EO/IR. Gradient descent and CNN training come from AI/ML. Give one paragraph and one figure each, then link out.
- **Owns** the digital image as an array, point operations and histograms, colour conversion for analysis, 2D filtering and edges, frequency-domain filtering, morphology, segmentation, the pinhole and distortion models, calibration, features and matching, homographies, robust fitting, two-view geometry, stereo depth, optical flow, an SfM overview, and how to evaluate and deploy a learned detector or segmenter.
- **Does not own.** Optics and detector physics belong to EO/IR. Rendering belongs to Computer Graphics. Neural network training internals belong to AI/ML. SLAM estimation belongs to Sensor Fusion and Robotics. Photogrammetric mapping products belong to GIS.

### 7.3 Proposed progression

**Group 1. Foundations: images as measurements**
1. *Pixels and colour.* `an-image-is-an-array`, which covers sampling, quantisation, bit depth, coordinate convention and the pixel-centre convention. `histograms-and-point-operations`, which covers contrast stretch and gamma. `colour-spaces-for-analysis`, which covers linear versus encoded values, HSV and Lab for segmentation, and white balance.
2. *Filtering and frequency.* `convolution-and-smoothing`, `edges-and-gradients` (Sobel, Canny steps), `frequency-domain-filtering` (DFT magnitude, low-pass and high-pass, aliasing), `pyramids-and-scale`.
3. *Morphology and segmentation.* `thresholding-and-otsu`, `morphology-and-connected-components`, `region-and-graph-segmentation-overview`.

**Group 2. Geometry and motion**
4. *Camera geometry.* `the-pinhole-camera-and-intrinsics`, `lens-distortion`, `calibrating-a-camera` (planar target, reprojection error, coverage), `homographies-and-planar-scenes` (image-to-water-surface mapping).
5. *Features and robust fitting.* `keypoints-and-descriptors`, `matching-and-ratio-tests`, `ransac-and-robust-estimation`.
6. *Depth and motion.* `epipolar-geometry`, `stereo-depth-and-its-error`, `optical-flow-and-the-aperture-problem`, `structure-from-motion-overview`.

**Group 3. Learned vision and deployment**
7. *Learned vision in practice.* `from-hand-features-to-learned-features` (CNN as a learned filter bank, linked to AI/ML), `detection-segmentation-and-their-metrics` (IoU, precision–recall, AP, confusion), `datasets-splits-and-shift` (leakage, domain shift: night, rain, season), `deploying-a-vision-model` (latency, quantisation, an edge device budget, monitoring, model cards, privacy masking), `capstone-river-camera`.

That gives about 26 lessons.

### 7.4 Figures and labs

| Lab | Relationship | Controls | Lessons |
| --- | --- | --- | --- |
| Kernel explorer | The effect of box, Gaussian, Sobel and Laplacian kernels on a synthetic image, plus border modes | Kernel type, σ (px), border mode | convolution, edges |
| Frequency filter | Spectrum, cutoff and ringing (Gibbs), aliasing on downsample | Cutoff (cycles/px), filter shape, downsample factor | frequency-domain-filtering, pyramids |
| Threshold and morphology | Otsu threshold, then opening and closing on a noisy gauge image | Noise σ, structuring element size, operation | thresholding, morphology |
| Pinhole and distortion | Projection of a 3D grid, radial distortion k₁ and k₂, principal point | Focal length (px), k₁, k₂, c<sub>x</sub>, c<sub>y</sub> | pinhole, distortion |
| Calibration coverage | Reprojection error versus held-out error as target poses cluster or spread | Number of views, pose spread, noise (px) | calibrating-a-camera |
| RANSAC | Inlier ratio, iterations needed, success probability | Outlier fraction, threshold (px), sample size, confidence | ransac |
| Stereo depth error | *Z* = *fB*/*d*, with depth error growing as *Z*² | Baseline (m), focal length (px), disparity error (px), range (m) | stereo-depth |
| Flow and aperture | A moving bar through a window shows only the normal flow | Bar angle, window size | optical-flow |
| PR curve and threshold | Precision, recall and AP as the score threshold and IoU criterion change | Threshold, IoU criterion, class imbalance | detection-metrics |

All images are synthetic and generated in JS, such as gratings, bars, a staff gauge and checkerboards. Do not use photographs of people.

### 7.5 Assessments

- Calculation items: output size after convolution with padding, the Nyquist limit in cycles per pixel, a RANSAC iteration count, stereo depth and its error, and IoU.
- Misconception items: a low reprojection error proves accurate calibration, CNN "convolution" flips the kernel, and an AP of 0.9 means 90 % of detections are correct.
- **Capstone.** Given synthetic frames from a fixed riverbank camera and a calibration fixture, the learner does four things. They estimate intrinsics and the image-to-surface homography. They read the staff-gauge water level with an uncertainty that combines pixel uncertainty with homography uncertainty. They estimate surface velocity from flow in a region. Finally they write a one-page deployment note covering the failure conditions (night, glare, rain), monitoring and privacy masking. Review criteria: the coordinate conventions are stated, the evaluation set is held out by date, the error is reported in metres, not pixels, and limitations are listed.

### 7.6 Technical verification pitfalls

- **Image coordinates.** The origin is at the top left with *y* pointing down. Pixel centres sit at integer coordinates in some libraries and at +0.5 in others. State the convention in every geometry lesson.
- **Channel order.** OpenCV loads colour images as BGR, while most other tools use RGB.
- **Integer overflow and clipping.** uint8 arithmetic overflows or clips. Filter in floating point.
- **Kernel orientation.** Convolution flips the kernel and correlation does not. Deep-learning "convolution" layers compute correlation.
- **The FFT is periodic.** Explain zero-padding and wrap-around. Use fftshift for display only.
- **Linear versus encoded values.** Gamma-encoded sRGB values are not proportional to radiance. Average and blur in linear light when photometric meaning matters.
- **Calibration.** Distortion models extrapolate poorly outside the image region covered by the targets. Report held-out reprojection error and pose coverage. Keep the units straight: intrinsics are in pixels and focal length *f* in mm needs the pixel pitch.
- **The essential and fundamental matrices differ.** *E* needs calibrated (normalised) coordinates and *F* works with pixel coordinates. Normalise coordinates before solving for *F*, using Hartley's 8-point normalisation.
- **The RANSAC iteration count** is *N* = log(1 − *p*)/log(1 − *w*<sup>*s*</sup>). It assumes independent samples and a known inlier ratio *w*.
- **Stereo depth uncertainty** grows quadratically with range. Disparity is quantised.
- **Optical flow.** The brightness-constancy assumption fails under illumination change and specular water. The aperture problem means only normal flow is observable at an edge.
- **Average precision has several definitions.** VOC 2007 used 11-point interpolation, VOC 2010+ used all points and COCO averages 101 points over IoU 0.50:0.05:0.95. Always state which one is used.
- **Leakage.** Frames from the same camera and day in both train and test inflate scores. Split by time or by site.
- **Privacy.** Environmental cameras capture people incidentally. Teach masking and retention minimisation.

---

## 8. Secure Software Engineering (`secure-software-engineering`)

**Defensive scope rule (binding on the worker).** The course teaches how to design, write, review and test software so that classes of weakness cannot occur, and how to handle reports responsibly. It contains no exploit payloads, no step-by-step vulnerability reproduction (including against "intentionally vulnerable" training apps), no attack tooling or offensive automation, and no evasion content. This applies even inside a lab. Labs model *defences and invariants*: for example, a tenancy policy evaluator with property tests, an input-validation state machine, or a threat-model diagram checker. Weakness classes are named and explained at the level of "what invariant was violated and which control restores it". Examples show the *safe* pattern next to a description, not code, of the unsafe one.

### 8.1 Primary source inventory

| Source | Type | Status | Topics |
| --- | --- | --- | --- |
| NIST SP 800-218 v1.1, *Secure Software Development Framework*, Feb 2022. [csrc.nist.gov](https://csrc.nist.gov/pubs/sp/800/218/final) | Government standard | Confirmed 2026-12-07 (status) | Lifecycle practices: Prepare the Organisation (PO), Protect the Software (PS), Produce Well-Secured Software (PW), Respond to Vulnerabilities (RV) |
| NIST SP 800-218 Rev. 1 ipd (SSDF v1.2 draft), 17 Dec 2025 | Government draft | Confirmed draft status 2026-12-07 | Mention only as a draft (§5) |
| OWASP ASVS 5.0.0 (May 2025). [owasp.org](https://owasp.org/www-project-application-security-verification-standard/) | Professional body standard | Confirmed 2026-12-07 | Verifiable requirements for authentication, session, access control, validation, logging and configuration. This is the course's verification checklist. |
| OWASP Top 10:2025. [owasp.org/Top10/2025](https://owasp.org/Top10/2025/0x00_2025-Introduction/) | Awareness document | Confirmed 2026-12-07 | Risk categories for orientation. It is not a standard. |
| OWASP Cheat Sheet Series. [cheatsheetseries.owasp.org](https://cheatsheetseries.owasp.org/) | Professional body | Recalled, not inspected | Safe patterns: query parameterisation, output encoding, authorisation, session management, logging |
| OWASP SAMM v2. [owaspsamm.org](https://owaspsamm.org/model/) | Maturity model | Confirmed 2026-12-07 (v2, continuously published) | Organisational practice and assessment |
| MITRE CWE and the CWE Top 25 2025. [cwe.mitre.org](https://cwe.mitre.org/) | Weakness taxonomy (CISA co-sponsored) | Confirmed 2026-12-07 | Weakness vocabulary, CWE versus CVE |
| NIST SP 800-63-4 (63B-4 authentication). [pages.nist.gov/800-63-4](https://pages.nist.gov/800-63-4) | Government standard | Confirmed 2026-12-07 | Authenticators, passwords, MFA, session rules |
| NIST SP 800-207, *Zero Trust Architecture*, 2020 | Government | Recalled, not inspected | Policy decision and enforcement points, per-request authorisation |
| Saltzer and Schroeder, "The Protection of Information in Computer Systems", *Proc. IEEE* 63(9), 1975 | Classic paper | Recalled, not inspected | Design principles: least privilege, fail-safe defaults, complete mediation, economy of mechanism, open design |
| Shostack, *Threat Modeling: Designing for Security*, Wiley, 2014, and the *Threat Modeling Manifesto*, 2020. [threatmodelingmanifesto.org](https://www.threatmodelingmanifesto.org/) | Textbook and practitioner consensus | Recalled, not inspected | The four questions, DFDs, STRIDE as a prompt list |
| CyBOK v1.1, *Software Security* and *Secure Software Lifecycle* knowledge areas. [cybok.org](https://www.cybok.org/) | Academic body of knowledge (UK NCSC-funded) | Recalled, not inspected | Independent curriculum anchor |
| IEEE Computer Society, SWEBOK Guide v4.0 (2024), *Software Security* KA. [computer.org/swebok](https://www.computer.org/education/bodies-of-knowledge/software-engineering) | Professional body | Recalled, not inspected | Second curriculum anchor |
| CISA *Secure by Design*. [cisa.gov/securebydesign](https://www.cisa.gov/securebydesign) | Government agency | Confirmed 2026-12-07 | Memory-safe roadmaps, secure defaults, eliminating whole weakness classes |
| SLSA v1.2, CISA SBOM minimum elements, and the OpenSSF Scorecard. [slsa.dev](https://slsa.dev/spec/v1.2/), [scorecard.dev](https://scorecard.dev/) | Industry and government | SLSA confirmed. The 2026 SBOM guidance was confirmed at integration (§5). Scorecard recalled. | Dependency and build integrity from the developer's side |
| FIRST CVSS v4.0 specification (2023). [first.org/cvss](https://www.first.org/cvss/) | Professional body | Recalled, not inspected | Severity communication. Teach that severity is not risk. |
| ISO/IEC 29147 (vulnerability disclosure) and ISO/IEC 30111 (vulnerability handling) | International standards | Recalled, not inspected | Coordinated disclosure and intake |
| EU Cyber Resilience Act, Regulation (EU) 2024/2847 | Regulation | Confirmed 2026-12-07 (dates) | Lifecycle obligations context |

**Alignment.** CyBOK + SWEBOK v4 (two independent bodies of knowledge) for the coverage map. NIST SSDF + OWASP SAMM (government and professional practice frameworks) for lifecycle practices. OWASP ASVS supplies the verification requirements.

### 8.2 Prerequisite boundaries

- **Assumes** professional programming, HTTP request and response, JSON, and basic SQL.
- **Reuses with links.** Security+ for the CIA triad and control types. Applied Cryptography for hashing, AEAD, TLS and password-hashing functions; Secure Software never designs crypto and tells learners to use maintained libraries. DevSecOps for pipeline mechanics, SBOM generation, scanners and signing. Software Testing for property-based testing. Software Architecture for trust boundaries and the quality-attribute vocabulary.
- **Owns** threat modelling as a design activity, secure design principles applied to code, input handling and output encoding as invariants, memory and type safety choices, secrets handling in code, error handling and logging safely, authentication integration, authorisation models (RBAC, ABAC, ReBAC) and tenancy isolation, dependency selection and update hygiene, security code review, invariant and property tests, fuzzing *as a robustness test of one's own code* (concept only, with no harness that targets third-party software), vulnerability intake and fix lifecycle, and secure defaults.
- **Infrastructure handoff.** Infrastructure & Cloud Architecture owns network segmentation, IAM for cloud resources and storage encryption. Secure Software covers only the application's use of them.

### 8.3 Proposed progression

**Group 1. Foundations: design for security**
1. *Thinking defensively.* `assets-trust-boundaries-and-invariants`, `threat-modelling-with-four-questions` (DFD, STRIDE as prompts, ranking and mitigations), `secure-design-principles` (Saltzer & Schroeder applied, secure defaults).
2. *Safe development.* `untrusted-input-and-validation` (parse, don't validate; allow-lists; canonicalisation), `output-encoding-and-injection-safe-apis` (parameterised queries, templating auto-escape, safe process APIs, all as safe patterns), `memory-and-type-safety-choices` (memory-safe languages, bounds-checked APIs, CISA roadmap concept), `secrets-errors-and-logging`.

**Group 2. Identity, access and the supply of code**
3. *Authentication and authorisation.* `authentication-integration` (800-63B-4 authenticator concepts, sessions, MFA, delegating to an identity provider), `authorisation-models-and-enforcement` (RBAC, ABAC and ReBAC, a central policy decision point, deny by default), `multi-tenancy-isolation` (tenant context propagation, row-level isolation, invariant tests), `service-to-service-trust` (workload identity, token audience and scope).
4. *Dependencies and builds.* `choosing-and-updating-dependencies` (Scorecard signals, pinning, update cadence), `sbom-and-provenance-from-the-developers-side` (linked to DevSecOps for pipeline detail), `configuration-and-infrastructure-as-code-review` (secure defaults, policy as code).

**Group 3. Verification and lifecycle**
5. *Verification.* `security-requirements-with-asvs`, `security-code-review`, `invariant-and-property-based-security-tests`, `static-analysis-and-fuzzing-as-robustness-evidence` (what each finds and misses, triage, false positives).
6. *Lifecycle.* `vulnerability-intake-and-coordinated-disclosure` (CVE, CWE and CVSS meanings, severity versus risk, VEX concept), `fixing-a-weakness-class-not-an-instance`, `secure-development-lifecycle-and-maturity` (SSDF, SAMM, CRA timeline), `capstone-ingest-api-security-case`.

That gives about 22 lessons.

### 8.4 Figures and labs (defensive models only)

| Lab | Relationship | Controls | Lessons |
| --- | --- | --- | --- |
| Threat model builder | A DFD with trust boundaries. Elements crossing a boundary prompt STRIDE questions, and mitigations close them. | Add or remove boundary, element type, mitigation toggles | threat-modelling |
| Validation pipeline | Canonicalise, parse, validate and then use. The model shows which malformed (non-malicious) inputs each stage rejects. | Stage order, allow-list rules | untrusted-input |
| Policy decision point | An RBAC, ABAC or ReBAC policy evaluates sample requests. The decision trace shows deny-by-default behaviour. | Roles, attributes, relationships, request | authorisation-models |
| Tenancy invariant checker | A generated set of requests is checked against the invariant "no cross-tenant read". The lab shows which missing check (absent tenant filter, cached context) breaks it. | Toggle the enforcement layer, cache, request mix | multi-tenancy, invariant-tests |
| Dependency risk view | A dependency graph with age, maintenance and provenance signals. The lab shows how pinning and update cadence change exposure windows. | Update cadence (days), pinning policy | choosing-dependencies |
| Severity versus risk | CVSS base severity combined with exposure and asset context gives a prioritisation, using synthetic data | Exposure, asset value, exploitation-known flag | vulnerability-intake |

**Static figures.** A DFD notation key, the PDP/PEP architecture, the token-flow sequence, the SSDF practice map and the vulnerability-handling timeline.

### 8.5 Assessments

- Items ask which control restores which invariant, which ASVS requirement verifies a design claim, which test would catch a regression, and what is wrong with a described design. Answers are always the defensive control.
- **Capstone.** For the station network's ingest API, which accepts observations from many partner municipalities, the learner produces five items. A threat model with trust boundaries and ranked threats. An authorisation and tenancy design. A set of invariant tests written as property statements with example generators. A short ASVS-based verification plan. A vulnerability-handling runbook. Review criteria: every high-ranked threat maps to a control and a test, deny by default is shown, the tests are reproducible, and nothing in the submission is an attack procedure.

### 8.6 Technical verification pitfalls

- **The OWASP Top 10 is not a standard.** It is an awareness document. Verifiable requirements come from ASVS. The 2025 Top 10 category names and numbering differ from 2021, so cite the edition.
- **Weakness and vulnerability are different.** CWE names a weakness type and CVE names a specific vulnerability instance. CVSS is severity, not risk.
- **Password guidance.** Check against SP 800-63B-4 directly before teaching it. That includes minimum lengths by context, the absence of composition rules and periodic rotation, blocklist checks, and the "SHALL" versus "SHOULD" language. Do not rely on memory.
- **SSDF version.** v1.1 is final. v1.2 was a draft at last check.
- **SLSA scope.** v1.2 adds the Source Track. Build levels from v1.0/v1.1 remain. Point to DevSecOps for implementation.
- **Input handling.** Validation alone does not prevent injection. The structural fix is APIs that separate code from data, such as parameterised queries or argument arrays. Teach that point.
- **Authorisation.** Checks belong at the server-side enforcement point, on every object access. Hiding UI elements is not authorisation.
- **Tenancy.** Tenant identity must come from the authenticated principal, not a client-supplied field. Caches and background jobs must carry tenant context.
- **Logging.** Never log secrets or tokens. Log enough for detection and investigation.
- **Fuzzing and static analysis.** Present these as evidence about one's own code, with known false positive and negative behaviour. Do not provide harnesses aimed at third-party targets.
- **Regulation.** CRA dates are legal facts. State them only with the Regulation citation, and say the lesson is not legal advice.

### 8.7 Excluded topics (titles only)

Exploit development and payload construction · Vulnerability reproduction against live or intentionally vulnerable targets · Offensive scanning and attack automation · Malware and persistence techniques · Detection and logging evasion · Credential-attack techniques

---

## 9. Infrastructure & Cloud Architecture (`infrastructure-cloud-architecture`)

### 9.1 Primary source inventory

| Source | Type | Status | Topics |
| --- | --- | --- | --- |
| Mell and Grance, NIST SP 800-145, *The NIST Definition of Cloud Computing*, 2011. [csrc.nist.gov](https://csrc.nist.gov/pubs/sp/800/145/final) | Government | Recalled, not inspected | The five essential characteristics, the service models and the deployment models |
| ISO/IEC 22123-1:2023, *Cloud computing — Part 1: Vocabulary*. [iso.org](https://www.iso.org/standard/82758.html) | International standard | Confirmed 2026-12-07 | Updated vocabulary, including multi-cloud and the revised hybrid cloud definition |
| NIST SP 500-292, *Cloud Computing Reference Architecture*, 2011 | Government | Recalled, not inspected | Actor roles |
| Barroso, Hölzle and Ranganathan, *The Datacenter as a Computer*, 3rd ed., 2019, open access. A 4th ed. is listed for 2025. [Springer](https://link.springer.com/10.1007/978-3-031-01761-2) | Textbook | 3rd ed. Confirmed. 4th ed. Reported. | Warehouse-scale hardware, power and cooling, PUE, failures, cost model |
| Beyer et al., *Site Reliability Engineering*, O'Reilly, 2016, free online. [sre.google/books](https://sre.google/books/) | Practitioner text | Recalled, not inspected | Availability, error budgets, load balancing, data integrity |
| AWS Well-Architected Framework, Microsoft Azure Well-Architected Framework and Google Cloud Architecture Framework | Vendor frameworks | Recalled, not inspected | Pillars (reliability, security, cost, performance, operations, sustainability). Use at least two vendors so the course stays vendor-neutral. |
| Armbrust et al., "A View of Cloud Computing", *CACM* 53(4), 2010 | Paper | Recalled, not inspected | Economics of elasticity |
| CMU 15-319/15-619 *Cloud Computing*. [cs.cmu.edu](https://www.cs.cmu.edu/~msakr/) | University course | Recalled, not inspected | Second curriculum anchor: virtualisation, storage, resource sharing, programming models |
| SNIA dictionary and NIST SP 800-209, *Security Guidelines for Storage Infrastructure*, 2020 | Industry body and government | Recalled, not inspected | Block, file and object storage, replication, erasure coding, backup |
| The Green Grid / ISO/IEC 30134-2 (PUE), and ASHRAE TC 9.9 *Thermal Guidelines for Data Processing Environments* | Standards and professional body | Recalled, not inspected | Facility efficiency and thermal envelopes |
| Uptime Institute Tier Standard: Topology, and ANSI/TIA-942-C | Industry standards | Reported (§5) | Facility redundancy classes |
| FinOps Foundation, FinOps Framework. [finops.org/framework](https://www.finops.org/framework/) | Industry body | Recalled, not inspected | Cost allocation, unit economics |
| TOP500 and Green500 lists. [top500.org](https://top500.org/) | Community benchmark | Reported | HPL as a benchmark concept. Do not teach rankings. |
| NIST SP 800-207 (zero trust), SP 800-190 (container security) | Government | Recalled, not inspected | Network trust models and container hosts. Link to Security+ and Containerization. |

**Alignment.** NIST SP 800-145 + ISO/IEC 22123-1 (two independent bodies) for definitions. *The Datacenter as a Computer* (textbook) + CMU 15-319 (university course) for systems content. Two vendor Well-Architected frameworks for design-review practice.

### 9.2 Prerequisite boundaries

- **Assumes** IP addressing and DNS (from Networking), processes, files and permissions (from Linux & OS), and service design (from Software Architecture).
- **Reuses with links.** Containerization for images and Kubernetes objects. Linux & OS for hypervisors, cgroups and namespaces. Distributed Systems for replication and consistency theory. Observability for SLIs, SLOs and incident response. HPC for MPI and job scaling. DevSecOps for delivery pipelines and air-gapped delivery mechanics. Power Systems and Renewable Energy for site power, where needed.
- **Owns** resource models (bare metal, VM, container, function), capacity and placement, storage classes and data protection, cloud service and responsibility models, virtual networks, load balancing and egress, regions and zones as failure domains, deployment topologies (single-region, multi-zone, multi-region, hybrid), infrastructure as code as a design artefact, availability arithmetic and the RPO/RTO definitions, cost models, and specialised infrastructure (HPC clusters, GPU nodes, edge sites, air-gapped and disconnected enclaves).

### 9.3 Proposed progression

**Group 1. Foundations: resources**
1. *Compute resources.* `servers-racks-and-power` (CPU, memory, NICs, power and cooling, PUE), `virtual-machines-and-hypervisors`, `containers-and-functions-as-resources` (link to Containerization), `capacity-and-placement` (utilisation, headroom, bin packing).
2. *Storage.* `block-file-and-object-storage`, `performance-iops-throughput-latency`, `durability-replication-and-erasure-coding`, `backup-snapshots-and-recovery` (3-2-1, RPO and RTO).

**Group 2. Cloud and network architecture**
3. *Cloud models and networks.* `cloud-service-and-deployment-models` (NIST/ISO definitions, shared responsibility), `virtual-networks-subnets-and-routing`, `load-balancing-dns-and-edge-delivery`, `identity-and-boundaries-for-infrastructure` (resource IAM, segmentation, private endpoints).
4. *Deployment.* `infrastructure-as-code-as-design`, `deployment-topologies-and-failure-domains`, `hybrid-and-multi-cloud-trade-offs`.

**Group 3. Resilience, economics and specialised infrastructure**
5. *Resilience and economics.* `availability-arithmetic-and-dependencies` (series and parallel, correlated failure), `disaster-recovery-patterns`, `cost-models-and-unit-economics` (on-demand, reserved and spot, egress, synthetic prices), `architecture-reviews-with-well-architected-pillars`.
6. *Specialised infrastructure.* `hpc-clusters-schedulers-and-interconnects`, `gpu-and-accelerator-infrastructure` (memory, bandwidth, interconnect, power density), `edge-sites-and-intermittent-connectivity` (store-and-forward), `air-gapped-and-disconnected-environments` (update transfer, provenance, mirrors), `capstone-monitoring-network-architecture`.

That gives about 25 candidates. Merge to about 22 if needed.

### 9.4 Figures and labs

| Lab | Relationship | Controls | Lessons |
| --- | --- | --- | --- |
| Availability calculator | Series and parallel composition, independence versus a correlated failure domain | Component availability, redundancy, shared-domain fraction | availability-arithmetic, topologies |
| Storage performance | Little's law: queue depth × latency ↔ IOPS, throughput = IOPS × block size | Block size (KiB), queue depth, device latency (ms) | performance-iops |
| Durability and erasure coding | Replication versus k+m coding: overhead, tolerated failures, rebuild time | k, m, replication factor, disk AFR, rebuild bandwidth | durability |
| Backup and recovery timeline | RPO and RTO from schedule, transfer rate and restore rate | Backup interval (h), data size (TB), link (Gb/s) | backup |
| Cost model | Monthly cost under on-demand, committed and spot use plus egress. All prices are synthetic. | Utilisation profile, commitment level, egress (TB) | cost-models |
| Edge store-and-forward | Buffer occupancy during outages, data loss threshold | Data rate (kB/s), buffer size (MB), outage length (h), uplink rate | edge-sites |
| GPU job sizing | Memory, compute and transfer time bounds for a batch model run | Model size (GB), GPU memory, interconnect bandwidth | gpu-infrastructure |

**Static figures.** The rack power and cooling chain, the shared responsibility matrix, a VPC/subnet topology, region/zone failure domains, the air-gap transfer workflow and an HPC cluster block diagram.

### 9.5 Assessments

- Calculations: combined availability, PUE, IOPS to throughput, rebuild time, RPO from schedule, and monthly cost with egress.
- Misconceptions: RAID is a backup, a multi-zone design survives a regional control-plane failure, PUE measures IT efficiency, and "five nines" across ten dependencies.
- **Capstone.** Architect the river-basin network: edge gateways, cloud ingest, image object storage, a weekly GPU or HPC flood-model run, and an air-gapped archive for a records authority. Deliver a topology diagram, an availability and RPO/RTO analysis, a synthetic cost model and a well-architected review table. Review criteria: failure domains are explicit, assumptions about independence are stated, costs are labelled synthetic, and the air-gap transfer includes integrity verification.

### 9.6 Technical verification pitfalls

- **Availability arithmetic assumes independent failures.** Shared power, network, control planes and deploys break that assumption. Always pair the formula with a failure-domain diagram.
- **Tier ratings.** Uptime Tiers and TIA-942 Rated levels are different schemes. Do not attach availability percentages to tiers unless a primary source does (§5).
- **PUE** is total facility energy over IT equipment energy. It is ≥ 1, it is a ratio of annualised energy, not instantaneous power, and it says nothing about IT efficiency.
- **Storage performance.** IOPS, throughput and latency are distinct. Vendor IOPS figures depend on block size, queue depth and read/write mix.
- **Durability and availability are different properties.** Replicas do not protect against logical deletion or corruption, which is why backups and immutability exist.
- **Object-storage consistency semantics are provider-specific and change over time.** Check the current provider documentation or teach the concept generically.
- **Vendor terms.** A vCPU is usually one hardware thread, not a core. Region and zone meanings differ by provider.
- **Prices.** Never quote real prices. Prices change frequently, so use synthetic numbers.
- **Versions and rankings.** Do not teach Kubernetes versions or TOP500 rankings.
- **Air gaps.** An air gap is a boundary with a controlled transfer process, not an absence of risk. Teach integrity checks and provenance verification at import, and link to DevSecOps' "Deliver with restricted network access" lesson.

---

## 10. Data Visualization & Analysis (`data-visualization-analysis`)

### 10.1 Primary source inventory

| Source | Type | Status | Topics |
| --- | --- | --- | --- |
| Munzner, *Visualization Analysis and Design*, CRC Press, 2014 | Textbook | Recalled, not inspected | What–why–how framework, marks and channels, effectiveness ranking, tasks, interaction, facets |
| Wilke, *Fundamentals of Data Visualization*, O'Reilly, 2019, free online. [clauswilke.com/dataviz](https://clauswilke.com/dataviz/) | Textbook | Confirmed 2026-12-07 | Chart choice by data type, colour scales, visualising uncertainty, proportions, distributions, time series |
| Cleveland and McGill, "Graphical Perception", *JASA* 79(387), 1984 | Paper | Recalled, not inspected | The ranking of elementary perceptual tasks |
| Tukey, *Exploratory Data Analysis*, 1977, and the NIST/SEMATECH *e-Handbook* ch. 1 (EDA). [itl.nist.gov](https://www.itl.nist.gov/div898/handbook/eda/eda.htm) | Classic text and government | Recalled, not inspected | EDA techniques, 4-plot, box plots, run charts |
| ASA, *GAISE College Report*, 2016. [amstat.org](https://www.amstat.org/education/guidelines-for-assessment-and-instruction-in-statistics-education-(gaise)-reports) | Professional society | Recalled, not inspected | Statistical-thinking curriculum anchor |
| UW CSE 512 *Data Visualization* (Spring 2026 site). [courses.cs.washington.edu](https://courses.cs.washington.edu/courses/cse512/26sp/) | University course | Confirmed 2026-12-07 | Syllabus cross-check |
| Harvard COMPSCI 1710 (formerly CS 171) *Visualization* | University course | Confirmed 2026-12-07 (existence and renaming) | Second syllabus cross-check |
| Padilla, Kay and Hullman, "Uncertainty Visualization", *Wiley StatsRef*, 2022. Kay et al., "When (ish) is My Bus?", CHI 2016. Hullman et al., "Hypothetical Outcome Plots", *PLOS ONE*, 2015 | Peer-reviewed | Recalled, not inspected | Interval displays, quantile dotplots, HOPs, the evidence on how people read uncertainty |
| Crameri, Shephard and Heron, "The misuse of colour in science communication", *Nat. Commun.* 11, 5444, 2020 | Peer-reviewed | Recalled, not inspected | Perceptually uniform, colour-vision-deficiency-safe colour maps |
| Heer and Shneiderman, "Interactive Dynamics for Visual Analysis", *CACM* 55(4), 2012. Shneiderman's information-seeking mantra (1996) | Peer-reviewed | Recalled, not inspected | Interaction taxonomy |
| Satyanarayan et al., "Vega-Lite", *IEEE TVCG* 23(1), 2017 | Peer-reviewed | Recalled, not inspected | Grammar of interactive graphics, encodings as specifications |
| WCAG 2.2 / ISO/IEC 40500:2025. [w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/) | Standard | Confirmed 2026-12-07 | SC 1.4.1 use of colour, SC 1.4.3 and 1.4.11 contrast, text alternatives |
| CF Conventions 1.13, ISO 8601-1:2019 | Standards | CF Confirmed. ISO 8601 Recalled. | Field metadata and units, cell methods, timestamps and time zones |
| JCGM 100 GUM | International | Confirmed status | Uncertainty vocabulary shared with Physics |

**Alignment.** Munzner + Wilke (two textbooks) and UW CSE 512 + Harvard COMPSCI 1710 (two university courses) for visualisation. NIST e-Handbook + GAISE (government and professional society) for analysis.

### 10.2 Prerequisite boundaries

- **Assumes** mean, median, standard deviation and the idea of a confidence interval, plus tabular data in a spreadsheet or dataframe.
- **Reuses with links.** Probability & Statistics owns inference methods; this course owns *showing* them. Data Engineering owns pipelines, schemas and contracts; this course owns pre-analysis quality checks. Computer Graphics owns rendering and volume visualisation. UX/HCI owns usability evaluation methods and accessibility in general. GIS owns projections and CRS. Observability owns operational dashboards and alerting design.
- **Owns** data-quality profiling for analysis, tidy structure, EDA workflow, the separation of exploratory and confirmatory claims, marks and channels, perception and colour, chart selection, time-series displays, field and geospatial data displays at the level of encoding choices, small multiples, interaction techniques, streaming and large-data reduction for display, uncertainty visualisation and accessible, honest communication.

### 10.3 Proposed progression

**Group 1. Foundations: from data to evidence**
1. *Data quality and exploration.* `profile-before-plotting` (types, units, missingness, flags, duplicates), `tidy-structure-and-aggregation`, `exploring-distributions-and-relationships` (histograms, ECDF, box plots, scatter, an Anscombe-style example).
2. *Inference you can show.* `intervals-and-error-bars-say-different-things` (SD, SE and CI), `comparisons-effect-sizes-and-multiplicity`, `exploratory-versus-confirmatory-claims`.

**Group 2. Encoding and engineering data**
3. *Visual encodings.* `marks-channels-and-perception` (Cleveland–McGill ranking), `colour-for-data` (sequential, diverging and categorical, CVD-safe, contrast), `choosing-a-chart-for-the-question`, `axes-scales-and-baselines` (zero baselines, log scales, dual axes).
4. *Engineering, time, field and geospatial data.* `time-series-gaps-and-resampling`, `small-multiples-and-comparison`, `fields-and-gridded-data` (heatmaps, contours, CF metadata), `maps-for-analysis` (choropleth normalisation, proportional symbols, link to GIS for projections).

**Group 3. Interaction and communication**
5. *Interaction and streaming.* `overview-zoom-filter-details`, `linked-views-and-brushing`, `streaming-and-large-data-displays` (windowing, min/max decimation, update rate, alerting versus display).
6. *Communicating uncertainty.* `showing-uncertainty` (bands, quantile dotplots, HOPs, the evidence on reading them), `accessible-and-honest-figures` (WCAG, alt text, captions as claims), `writing-a-figure-led-report`, `capstone-flood-season-report`.

That gives about 22 lessons.

### 10.4 Figures and labs

| Lab | Relationship | Controls | Lessons |
| --- | --- | --- | --- |
| Same data, many summaries | Identical means and SDs with different shapes. Bin width changes the story. | Dataset, bin width, plot type | exploring-distributions |
| Error-bar meanings | SD, SE and 95 % CI bars on the same samples. Overlap does not equal a test. | n, σ, bar type | intervals-and-error-bars |
| Multiplicity | False discoveries when many stations are compared | Number of comparisons, α, correction | comparisons-and-multiplicity |
| Channel ranking | Estimation error for position, length, angle, area and colour, using a self-test with synthetic stimuli | Channel, value pairs | marks-channels |
| Colour map checker | Lightness profile, CVD simulation and contrast against the background | Map type, CVD type, background theme | colour-for-data |
| Baseline and scale | Bar versus line truncation, log versus linear, dual-axis distortion | Baseline, scale, axis ranges | axes-scales |
| Gap-aware resampling | Interpolating across a gap fabricates data. Mean, max and min-max decimation compared. | Gap length, method, window | time-series, streaming |
| Choropleth normalisation | Raw counts versus rates versus area-weighted values, and class-break choice | Normalisation, classes, method | maps-for-analysis |
| Uncertainty display | Band versus dotplot versus HOP for a forecast, with a decision task | Display type, interval level, frames | showing-uncertainty |

All labs should use PlotKit and theme tokens. Colour labs must themselves pass the contrast checks they teach.

### 10.5 Assessments

- Interpretation items (what this chart supports), critique items (what misleads), calculation items (SE from SD and n, rate normalisation, contrast ratio) and redesign prompts with worked answers.
- **Capstone.** From a synthetic season of station data with gaps, quality flags, a rating-curve uncertainty and a rainfall field, produce a five-figure report. It needs a profile, a hydrograph with gaps shown, a small-multiples comparison, a normalised rainfall map and a flood-exceedance forecast with uncertainty for a public audience. Review criteria: every figure answers a stated question, units and time zone are given, error bars are defined, colour is CVD-safe and meets contrast, exploratory findings are labelled as such, and the report is reproducible from the supplied data and parameters.

### 10.6 Technical verification pitfalls

- **Error bars must be labelled.** SD, SE and CI differ. Two overlapping 95 % CIs do not imply a non-significant difference, and non-overlap is not the right test either.
- **A confidence interval is a statement about the procedure.** A 95 % CI does not contain the true value with 95 % probability. Align the wording with Probability & Statistics.
- **Bar charts encode length, so they start at zero.** Line charts may use a non-zero baseline when the change is the point, but the axis must make it visible.
- **Rainbow and jet colour maps are not perceptually uniform.** Teach perceptually uniform maps and CVD checks, and cite Crameri et al.
- **WCAG thresholds.** Text contrast is 4.5:1 for normal text at AA (SC 1.4.3). Non-text graphical objects need 3:1 (SC 1.4.11). Colour must not be the only means of conveying information (SC 1.4.1). Check the SC numbers against WCAG 2.2.
- **Time.** Store UTC and display local time with the zone named. Daylight-saving transitions create duplicate or missing hours. Irregular sampling needs gap-aware plotting.
- **Decimation.** Mean-decimation hides peaks. Min–max per pixel column preserves the visual envelope. Floods are peaks.
- **Choropleths** of raw counts mostly show population or area. Normalise. Projection distorts area, so link to GIS.
- **The garden of forking paths.** Patterns found in EDA need confirmation on new data or an adjusted analysis.
- **Accessibility of interactive charts.** Provide keyboard operation, text summaries and data tables.

---

## 11. Combined excluded and deferred topics

**Excluded (titles only).**
- *Secure Software.* As listed in §8.7.
- *Computer Vision.* Biometric identification of individuals · Person re-identification and tracking · Weapons targeting and military target recognition
- *Infrastructure.* Techniques for bypassing tenant or air-gap isolation
- *Physics.* Weapons effects and ballistics design

**Deferred (future candidates).**
- *Physics.* Lagrangian mechanics; continuum stress and strain beyond a bracket example (a strength-of-materials course); special and general relativity beyond the GNSS note; quantum mechanics beyond photons; turbulence modelling (RANS/LES detail).
- *CV.* Neural radiance fields and Gaussian splatting; 3D point-cloud deep learning; video transformers and vision-language models (link to Generative AI); full SLAM (Robotics and Sensor Fusion).
- *Secure Software.* Formal verification of security properties; language-specific secure-coding standards in depth (SEI CERT per language); mobile platform specifics.
- *Infrastructure.* Facility electrical design detail; network hardware design; vendor certification exam mapping.
- *Data Visualization.* Visualisation toolkit programming in depth; dashboard product design; visual analytics for text and graphs; volume rendering (Computer Graphics).

## 12. Handoff checklist for course workers

1. Calibrate on Radar (brief step 1) and read the overlapping Fieldbook lessons named in §2 to avoid re-teaching them.
2. Open every source marked "Recalled" or "Reported" in your section, record its access date and correct its section references.
3. Re-check every row of §5 that your course uses on the day of authoring. Keep versions out of lesson prose where possible.
4. Build the coverage map from the two named alignment anchors in your section, and give each topic a destination.
5. Use the terminology agreements in §4. Report any conflicts to the integration lead rather than diverging.
6. Secure Software only: have a second reviewer confirm the defensive scope rule (§8) holds for every lesson, question and lab.
7. Integration lead: verify the roadmap's course IDs and prerequisite links against the registered catalog.

## 13. Research method and limits

The research ran on 7 December 2026. I read `AGENTS.md`, [docs/authoring.md](../authoring.md), the [course agent brief](../course-agent-brief.md), the [roadmap](../course-roadmap.md) and the Batch 5 and Batch 8 reports. I sampled lesson titles from overlapping registered courses: Computer Graphics, EO/IR, Probability & Statistics, DevSecOps, Containerization and GIS. I verified current standards and release facts with web searches restricted to the questions in §5. I did not download or read the full text of any paywalled standard. No course content, lab code or registry change is part of this commit.
