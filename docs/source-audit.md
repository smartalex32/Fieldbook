# Source audit: course PDFs vs. radartutorial.eu and primary references

Audit date: 2026-12-02. The course covers civilian radar engineering and selected military history and public-service applications. Section 6 catalogs operational weapon guidance, targeting, electronic attack, military surveillance implementation, and evasion by title only.

## 1. Sources audited

| Source | Identifier | Pages | Notes |
|---|---|---|---|
| *Foundations of Radar Engineering*, Vol. I, 2nd Illustrated Ed., Student Coursebook (2026) | Volume I coursebook attachment | 97 | Phases 00–07, 4 lessons each, clinic, lab, gate exam; Appendices A–D (pp. 89–97) |
| *Advanced Radar Systems Engineering*, Vol. II, 2nd Illustrated Ed., Student Coursebook (2026) | Volume II coursebook attachment | 97 | Phases 08–15; same structure; Appendices A–D (pp. 89–97) |
| Vol. I Solutions & Assessment Key | Volume I answer key attachment | 39 | Per phase: lesson key, lab key, exam solutions, figure checks |
| Vol. II Solutions & Assessment Key | Volume II answer key attachment | 39 | Same layout, phases 08–15 |
| radartutorial.eu (English) | https://www.radartutorial.eu/html/sm03.en.html (site map) | 22 sections | Section site maps (`xx03.en.html`) were read on 2026-12-02 |

Page numbers below are **printed PDF page numbers**. They match the physical page index, and the footer of each page shows the same number.

Course structure (Vol. I p. 2): every phase has 4 lessons, 12 knowledge checks, a technical clinic, an applied lab and a 5‑question gate exam. A phase passes at ≥85% on the exam plus an accepted lab. Answer-key layout (both keys): phase *n* starts on key p. 6 + 4·(n mod 8). The exam solutions are on the next page and the figure checks on the page after that. Example: Phase 03 → key pp. 18 / 19 / 20.

## 2. Course topic inventory (chapter / page references)

### Volume I: Foundations (coursebook)

| Phase | Lesson (page) | Figures (page) | Clinic / Lab / Exam pp. | Key pp. |
|---|---|---|---|---|
| **00 Foundations** (p. 11) | 0.1 Dimensions, units, measurement chain (11) · 0.2 Linear power, logarithms, decibels (13) · 0.3 Complex signals, phase, spectra (15) · 0.4 Models, tests, uncertainty notebooks (16) | F00.01 (12), F00.02 (13), F00.03 (14), F00.04 (15), F00.05 (17) | 17 / 18 / 19 | 6–8 |
| **01 Radar Fundamentals** (p. 20) | 1.1 Functional architecture and signal flow (20) · 1.2 Time-of-flight, angular geometry, Doppler (22) · 1.3 Radar equation and sensitivity (24) · 1.4 Waveforms, resolution, ambiguities (26) | F01.01 (21), F01.02 (23), F01.06 mono/bistatic (24), F01.03 (25), F01.04 (26), F01.05 (27) | 27 / 28 / 29 | 10–12 |
| **02 Electromagnetics** (p. 30) | 2.1 Waves, wavelength, polarization (30) · 2.2 Free-space spreading, far field (31) · 2.3 Reflection, diffraction, multipath, terrain (33) · 2.4 Atmosphere, weather, propagation models (34) | F02.01 (31), F02.02 (32), F02.03 (33), F02.04 (34), F02.05 weather/refractivity (35), F02.06 (36) | 36 / 37 / 37–38 | 14–16 |
| **03 Signal Processing** (p. 39) | 3.1 Sampling, I/Q, digital receiver (39) · 3.2 Matched filtering, pulse compression (40) · 3.3 Slow-time Doppler, coherent integration (42) · 3.4 Clutter suppression, windows, numerics (45) | F03.01 (40), F03.02 (41), F03.08 ambiguity fn (42), F03.03 RD map (43), F03.04 (44), F03.05 (45), F03.06 MTI (46), F03.07 (47) | 47 / 48 / 49 | 18–20 |
| **04 Hardware** (p. 50) | 4.1 Waveform synthesis, transmitter chain (50) · 4.2 T/R isolation, protection (52) · 4.3 Receiver noise, gain, dynamic range (54) · 4.4 Timing, clocks, conversion, calibration (55) | F04.01 (51), F04.02 (52), F04.03 (53), F04.04 (54), F04.06 (55), F04.05 (56) | 56 / 57 / 58 | 22–24 |
| **05 Antennas** (p. 59) | 5.1 Gain, aperture, angular resolution (59) · 5.2 Patterns, sidelobes, polarization (61) · 5.3 Phased arrays, beam steering (63) · 5.4 Scan strategy, dwell, calibration (64) | F05.01 (60), F05.03 (61), F05.04 (62), F05.02 grating lobes (63), F05.05 revisit (65), F05.06 (66) | 66 / 67 / 67–68 | 26–28 |
| **06 Detection Theory** (p. 69) | 6.1 Hypothesis testing, thresholds (69) · 6.2 SNR, integration, fluctuating targets (71) · 6.3 CFAR (74) · 6.4 Evaluation, uncertainty, operating points (76) | F06.01 ROC (70), F06.02 (71), F06.03 (72), F06.06 Swerling-type (73), F06.08 (74), F06.04 (75), F06.05 CA/GO/OS (76), F06.07 (77) | 78 / 78 / 79 | 30–32 |
| **07 Tracking** (p. 80) | 7.1 State, coordinates, motion models (80) · 7.2 Alpha-beta and Kalman (82) · 7.3 Gating, data association (83) · 7.4 Initiation, confirmation, deletion (85) | F07.01 (81), F07.04 (82), F07.05 (83), F07.02 (84), F07.06 (85), F07.03 (86) | 87 / 87 / 88 | 34–36 |

Appendices (Vol. I): A Formula reference (89), B Glossary (92), C References (95–96), D Progress record (97).

### Volume II: Advanced Systems (coursebook)

| Phase | Lesson (page) | Figures (page) | Clinic / Lab / Exam pp. | Key pp. |
|---|---|---|---|---|
| **08 Target Phenomenology** (p. 11) | 8.1 RCS, scattering centres, aspect (11) · 8.2 Fluctuations, micro-Doppler (13) · 8.3 Clutter statistics, scene dependence (15) · 8.4 Measurement, attribution, signature limits (17) | F08.01 (12), F08.02 (13), F08.03 (14), F08.06 (15), F08.04 clutter models (16), F08.05 (17) | 18 / 18–19 / 19 | 6–8 |
| **09 Modern Radar** (p. 21) | 9.1 FMCW and chirp-sequence (21) · 9.2 MIMO, multistatic, virtual apertures (23) · 9.3 SAR, ISAR, coherent imaging (24) · 9.4 Digital beamforming, adaptive sensing (26) | F09.01 FMCW (22), F09.02 (23), F09.07 (24), F09.03 SAR (25), F09.04 (26), F09.05 (27), F09.06 mode matrix (28) | 28 / 29 / 30 | 10–12 |
| **10 Electronic Warfare and Interference Resilience** (p. 31) | 10.1 Interference taxonomy, victim receiver (32) · 10.2 Effects on detection/tracking (33) · 10.3 Resilience, coexistence, graceful degradation (35) · 10.4 RF, cyber, human-system assurance (37) | F10.01–F10.06 (32–37) | 38 / 38–39 / 39 | 14–16 |
| **11 Radar Software** (p. 41) | 11.1 Data contracts, processing architecture (41) · 11.2 Real-time scheduling, latency (43) · 11.3 Verification, replay, numerical testing (45) · 11.4 Visualization, controls, human factors (47) | F11.01 (42), F11.02 (44), F11.03 (45), F11.04 (46), F11.05 (47), F11.06 (48) | 48 / 49 / 50 | 18–20 |
| **12 System Design** (p. 51) | 12.1 Requirements, measurable outcomes (51) · 12.2 Trade studies, budgets (53) · 12.3 Architecture, interfaces, verification (55) · 12.4 Lifecycle, safety, calibration, review (57) | F12.01 (52), F12.03 (53), F12.02 (54), F12.06 SWaP (55), F12.04 (56), F12.05 (57) | 58 / 58–59 / 59 | 22–24 |
| **13 Simulation and Validation** (p. 61) | 13.1 Scene, truth, coherent echo synthesis (61) · 13.2 Monte Carlo, rare events (63) · 13.3 Sensitivity, uncertainty, discrepancy (65) · 13.4 Validation, replay, HIL (67) | F13.01 (62), F13.06 (63), F13.02 (64), F13.03 (65), F13.04 (66), F13.05 (67) | 68 / 68–69 / 69 | 26–28 |
| **14 Research Papers and Technical Judgment** (p. 71) | 14.1 Anatomy of a research claim (71) · 14.2 Reproduction, numerical fidelity (73) · 14.3 Statistical credibility, ablations (75) · 14.4 Writing, uncertainty, ethics (76) | F14.01 (72), F14.02 (73), F14.03 (74), F14.04 (75), F14.05 (77) | 77 / 78 / 79 | 30–32 |
| **15 Professional Capstone** (p. 80) | 15.1 Mission, requirements, risk (81) · 15.2 Waveform, echo engine, RD chain (82) · 15.3 Detection, association, HMI (84) · 15.4 Acceptance evidence, review, limits (85) | F15.01 (81), F15.02 (82), F15.03 (83), F15.04 (84), F15.05 (86) | 86 / 87 / 88 | 34–36 |

Appendices (Vol. II): A (89), B (92), C References (95–96, the same 12 links as Vol. I), D (97).

Phase 10 is framed defensively in the books: interference taxonomy, coexistence and graceful degradation. The app teaches interference recognition, coexistence, and resilience (see §6).

## 3. radartutorial.eu (English) section index mapped to course coverage

Legend: **C** = covered by the course (book reference), **P** = partial or only mentioned, **—** = not covered. "Web" marks topics supplied by this site's `src/courses/radar/content/applications.js`.

| # | radartutorial.eu section (site map URL) | Key subtopics | Coverage | Course ref / action |
|---|---|---|---|---|
| 01 | Mathematical & physical basics: https://www.radartutorial.eu/01.basics/en/rb03.en.html | range (rb07), max unambiguous range (rb09), radar equation (rb13/rb14), range resolution (rb18), angular resolution (rb19), resolution cell (rb20), coverage (rb21), dwell/hits per scan (rb22), Pd/Pfa (rb51/rb52), RCS (rb56), FSPL (rb55), Rayleigh vs Mie (rb59), height calculation (rb12), angel echoes (rb65) | **C** | Vol. I Ph 01 (pp. 20–29), 06.1 (69), 05.4 (64); RCS: Vol. II 8.1 (11). Height-finding (rb12, rb63) and Rayleigh/Mie (rb59) → **P**, used in the web weather lesson |
| 02 | Radar principles, different radar sets: https://www.radartutorial.eu/02.basics/en/rp03.en.html | pulsed (rp06), CW (rp07), FMCW (rp08), UWB (rp13), noise radar (rp14), InSAR (rp16), MIMO (rp18), PSR vs SSR (rp05), ATC radars (rp31–rp36), automotive (rp40), GPR (rp41), radar altimeter (rp42), level-probing (rp43), navigation radar (rp62), multilateration (rp52) | **P** | Pulsed/FMCW/MIMO: Vol. I 1.4 (26), Vol. II 9.1–9.2 (21–24). Civil application types (rp31–rp43, rp52, rp62) → **Web** (ATC, automotive, GPR, altimeter, level, marine) |
| 03 | Transmission lines & waveguides: https://www.radartutorial.eu/03.linetheory/en/tl03.en.html | SWR (tl06), coax (tl08), waveguide modes (tl12), rotary joints (tl14), matching (tl16) | **—** | Not in books beyond T/R chain (Vol. I 4.2, p. 52). Backlog B‑4 |
| 04 | History of radar: https://www.radartutorial.eu/04.history/en/hi03.en.html | timeline, magnetron/klystron/TWT history, biographies | **—** | Backlog B‑9 (optional enrichment) |
| 05 | Bistatic radars: https://www.radartutorial.eu/05.bistatic/en/bs03.en.html | bistatic sets (bs04), coordinates (bs06), passive radar (bs07) | **P** | Vol. I F01.06 (p. 24), Vol. II 9.2 (23). Passive/opportunistic illumination → backlog B‑6 (civil framing only) |
| 06 | Radar antennas: https://www.radartutorial.eu/06.antennas/en/an03.en.html | gain (an07), beamwidth (an08), pattern (an09), parabolic/cosec² (an21/an23), phased array (an29), DBF (an33), patch (an39), monopulse (an41), duplexers (an50–an54), grating lobes (an69) | **C** | Vol. I Ph 05 (pp. 59–68), 4.2 (52), Vol. II 9.4 (26). Cosec² fan beams and reflector types → **P** (backlog B‑5) |
| 07 | Propagation of EM waves: https://www.radartutorial.eu/07.waves/en/wa03.en.html | bands (wa04), refraction (wa06), diffraction (wa08), reflection (wa10–wa12), absorption (wa13), radar horizon (wa16), anomalous propagation (wa17), Fresnel zone (wa18), RF exposure (wa50), OTH (wa51), Bragg (wa52) | **C/P** | Vol. I Ph 02 (pp. 30–38). Radar horizon (4/3 Earth) and RF exposure → **Web** (propagation-themed concepts); OTH/HF → backlog B‑7 |
| 08 | Transmitters & tubes: https://www.radartutorial.eu/08.transmitters/en/tx03.en.html | magnetron (tx08), klystron (tx12), TWT (tx13), solid-state T/R modules (tx14), pulse compression codes (tx17, Barker tx50, Frank tx54) | **P** | Vol. I 4.1 (50), 3.2 (40). Tube physics not covered → backlog B‑4 |
| 09 | Radar receiver: https://www.radartutorial.eu/09.receivers/en/rx03.en.html | superhet (rx05), image frequency (rx06), gain control (rx08), cascaded noise (rx09), dynamic range (rx52), log amp (rx54) | **C** | Vol. I 4.3 (54), 3.1 (39); STC/AGC → **P** |
| 10 | Signal & data processing: https://www.radartutorial.eu/10.processing/en/sp03.en.html | I&Q (sp06), plot extractor (sp08), FFT (sp15), tracking (sp20–sp25), matched filter (sp50), ambiguity function (sp56), Kalman (sp57), alpha-beta (sp60), ASTERIX (sp55) | **C** | Vol. I Ph 03 (39–49), Ph 07 (80–88); data formats: Vol. II 11.1 (41). ASTERIX (civil ATC data exchange) → **Web** ATC lesson mention |
| 11 | Coherence & Doppler: https://www.radartutorial.eu/11.coherent/en/co03.en.html | clutter (co04), coherence (co05), Doppler (co06), pulse-pair (co07), filter bank (co08), blind speeds (co13), subclutter visibility (co51) | **C** | Vol. I 1.2 (22), 3.3–3.4 (42–47). Pulse-pair velocity estimation → **Web** weather lesson |
| 12 | Radar scopes / displays: https://www.radartutorial.eu/12.scopes/en/sc03.en.html | A-scope (sc05), B-scope (sc06), PPI (sc11), RHI (sc12), scan conversion (sc17), ECDIS (sc51) | **P** | Display/HMI principles in Vol. II 11.4 (47); classic scope types not named → **Web** (overview/marine lessons cover PPI, RHI) |
| 13 | Secondary radar: https://www.radartutorial.eu/13.ssr/en/sr03.en.html | interrogation/reply (sr06/sr07), SLS (sr09), FRUIT/garbling (sr14/sr15), Mode S (sr20–sr24), ADS-B extended squitter (sr25) | **—** | Not in books → **Web** "Air traffic surveillance" lesson (conceptual only) |
| 14 | Self-made CW/FMCW radar: https://www.radartutorial.eu/14.selfmade/en/sm03.en.html | block diagram (sm04), RF generator (sm05), receiver (sm07), sawtooth DAC (sm08) | **P** | Theory in Vol. II 9.1 (21); hands-on equivalent: MIT OCW "Build a Small Radar" (Appendix C [4]). Lab hardware is out of scope; link only |
| 15 | Surveillance vs weather radar: https://www.radartutorial.eu/15.weather/en/wr03.en.html | principle (wr04), weather radar equation (wr05), precipitation radar (wr07), cloud radar (wr08), wind profiler (wr09), scatterometer (wr14), products (wr20), reflectivity (wr50), dual-pol (wr51), bright band (wr53) | **P** | Books cover attenuation and weather clutter only: Vol. I 2.4 (34–35, F02.05), Vol. II 8.3 (15–16). → **Web** "Weather radar" + "Wind profilers & scatterometers" lessons |
| 16 | Electronic warfare: https://www.radartutorial.eu/16.eccm/en/ja03.en.html | — | **Restricted** | Title-level only, §6. Course Ph 10 stays limited to interference resilience |
| 17 | Special subassemblies: https://www.radartutorial.eu/17.bauteile/en/bt03.en.html | circulator (bt33), directional coupler (bt26), radome (bt24), ADC (bt45), corner reflectors (bt47/bt48), radar simulators (bt44) | **P** | ADC: Vol. I 3.1/4.4. Corner reflectors as calibration targets → **Web** imaging lesson (radiometric calibration). Rest → backlog B‑4 |
| 18 | Special radar terms: https://www.radartutorial.eu/18.explanations/en/ex03.en.html | phase noise (ex06), radar/sonar/lidar (ex07), SNR (ex09), noise figure (ex10), dB (ex15), coordinate systems (ex27), cone of silence (ex47), wind turbines & radar (ex56) | **C/P** | dB, SNR, NF, coordinates: Vol. I 0.2 (13), 4.3 (54), 7.1 (80). Wind-turbine interference → **Web** civil-surveillance concept; radar vs lidar → **Web** overview |
| 19 | Card index of radar sets: https://www.radartutorial.eu/19.kartei/en/ka03.en.html | several hundred set data sheets | **—** | Reference only. Link civil folders (ATC, weather) where useful; military folders are title-level (§6) |
| 20 | Airborne radars, SLAR & SAR: https://www.radartutorial.eu/20.airborne/en/ab03.en.html | DBS (ab05), SLAR (ab06), SAR (ab07), SAR modes (ab08), STAP (ab11), satellite altimetry (ab12), coherent change detection (ab13), footprint (ab50), active calibrator (ab51), space geometry (ab53), ISAR (ab54) | **P** | SAR/ISAR concept: Vol. II 9.3 (24–25, F09.03). Earth-observation geometry, InSAR, altimetry → **Web** "SAR for Earth observation" + "Radar altimetry". STAP → backlog B‑3 |
| 21 | Semiconductor basics: https://www.radartutorial.eu/21.semiconductors/en/hl03.en.html | diodes, PIN, Gunn, IMPATT, transistors | **—** | Backlog B‑4 (electronics prerequisite; out of core scope) |
| 22 | Measuring practice: https://www.radartutorial.eu/22.messpraxis/en/mp03.en.html | spectrum/network analyser (mp06/mp07), receiver sensitivity (mp31), dynamic range (mp32), time sidelobes (mp35), phase noise (mp36) | **P** | Calibration/metrology spirit in Vol. I 4.4 (55), Vol. II 12.4 (57), 13.4 (67). Bench procedures → backlog B‑8 |

## 4. Supplemental primary references

### 4.1 Already in the books (Appendix C, Vol. I/II pp. 95–96)

1. MIT Lincoln Laboratory, *Introduction to Radar Systems*: https://www.ll.mit.edu/outreach/web-based-course-radar-introduction-radar-systems (verified live 2026-12-02)
2. MIT LL, *Graduate Radar Systems Engineering*: https://www.ll.mit.edu/outreach/web-based-course-radar-graduate-level
3. MIT OCW RES.LL-001: https://ocw.mit.edu/courses/res-ll-001-introduction-to-radar-systems-spring-2007/
4. MIT OCW RES.LL-003, *Build a Small Radar System*: https://ocw.mit.edu/courses/res-ll-003-build-a-small-radar-system-capable-of-sensing-range-doppler-and-synthetic-aperture-radar-imaging-january-iap-2011/ (the URL wraps across lines in the PDF, p. 95)
5. MIT LL radar-intro notebooks: https://github.com/mit-ll/radar-intro
6. NOAA/NWS RADAR Basics: https://training.weather.gov/nwstc/NEXRAD/RADAR/Section1-2.html (verified)
7. NOAA/NSSL Doppler velocity patterns: https://www.nssl.noaa.gov/publications/dopplerguide/chapter1.php
8. NASA SAR Handbook Ch. 2: https://earthdata.nasa.gov/s3fs-public/2025-04/SARHB_CH2_Content.pdf
9. NASA *Get to Know SAR*: https://science.nasa.gov/mission/nisar/get-to-know-sar/ (**timed out** in the 2026-12-02 check; prefer the NASA Earthdata SAR page below)
10. Sandia *What Is SAR?*: https://www.sandia.gov/radar/pathfinder-radar-isr-and-synthetic-aperture-radar-sar-systems/what-is-sar/ (verified)
11. NIST speed-enforcement radar calibration: https://www.nist.gov/publications/calibration-speed-enforcement-down-road-radars (verified)
12. NIST RCS calibration uncertainty: https://www.nist.gov/publications/uncertainty-analysis-radar-cross-section-calibration-etcheron-valley-range

### 4.2 Added by this audit (civilian, used by `applications.js`)

| Topic | URL | Check 2026-12-02 |
|---|---|---|
| NOAA JetStream: Doppler radar intro | https://www.noaa.gov/jetstream/doppler-intro | live |
| NOAA JetStream: How radar works (VCPs, dual-pol) | https://www.noaa.gov/jetstream/doppler/how-radar-works | live |
| NEXRAD Radar Operations Center | https://www.roc.noaa.gov/ | live |
| NSSL radar research tools (phased-array weather radar) | https://www.nssl.noaa.gov/tools/radar/ | live (old `/research/radar/` is 404) |
| NOAA PSL wind profilers | https://psl.noaa.gov/data/obs/instruments/WindProfilerDescription.html | live |
| NASA Earthdata: SAR basics | https://www.earthdata.nasa.gov/learn/earth-observation-data-basics/sar | live |
| NASA NISAR mission | https://science.nasa.gov/mission/nisar/ | live (redirect from nisar.jpl.nasa.gov) |
| Copernicus Sentinel-1 mission | https://sentiwiki.copernicus.eu/web/s1-mission | live |
| NASA Jason-3 (radar altimetry) | https://sealevel.nasa.gov/missions/jason-3 | live |
| US EPA: Ground-penetrating radar | https://www.epa.gov/environmental-geophysics/ground-penetrating-radar-gpr | live |
| FAA ADS-B | https://www.faa.gov/air_traffic/technology/adsb | live on follow-up check |
| radartutorial.eu weather principle / GPR / ADS-B squitter | wr04, rp41, sr25 (URLs in §3) | live |

Not used: USGS GPR page (the guessed URL returned 404 and no replacement was confirmed), and the EUMETSAT ASCAT page (403). The scatterometer lesson uses radartutorial wr14 instead.

## 5. What the website adds (`src/courses/radar/content/applications.js`)

These are short original lessons. Each has concepts, self-check questions with answers, a lab link and sources. They fill civilian gaps the books leave open.

| id | Title | Fills gap from | Lab |
|---|---|---|---|
| `civil-radar-landscape` | Where radar works for everyone: a civilian map | rt rp30, ex07 (orientation) | `overview` |
| `weather-radar` | Weather radar: reflectivity, velocity and dual polarization | rt §15; books only Vol. I 2.4 | `weather` |
| `wind-profilers-scatterometers` | Clear-air and ocean-wind remote sensing | rt wr09, wr14, wa52 | `doppler` |
| `sar-earth-observation` | Synthetic aperture radar for Earth observation | rt §20; extends Vol. II 9.3 | `imaging` |
| `radar-altimetry` | Radar altimetry: measuring sea level and ice from orbit | rt ab12, rp42 | `pulse` |
| `ground-penetrating-radar` | Ground-penetrating radar | rt rp41 | `gpr` |
| `air-traffic-surveillance` | Civil air traffic surveillance: PSR, SSR, Mode S and ADS-B | rt §13, rp31–rp36 | `tracking` |
| `marine-navigation-radar` | Marine navigation radar and collision avoidance | rt rp62, sc11, sc51 | `propagation` |
| `automotive-industrial` | Automotive and industrial FMCW sensing | rt rp40, rp43; extends Vol. II 9.1 | `fmcw` |
| `coexistence-safety` | Spectrum sharing, wind turbines and RF exposure | rt wa50, ex56; civil side of Vol. II 10.3 | `detection` |

### 5.1 Radartutorial references within course units

The lessons below sit alongside related coursebook material in Foundations and Advanced Techniques.

| Topic in Radartutorial | Lesson in the app | Detailed extension |
|---|---|---|
| §03 and §17 · Waveguides and subassemblies | [Transmission lines and waveguides](#transmission-lines-waveguides), [RF subassemblies](#rf-subassemblies) | Guide-mode and passive component design |
| §04 · History | [Radar history and bands](#radar-history-and-bands) | Extended history and individual instrument case studies |
| §05 · Frequency diversity and bistatic sensing | [Frequency diversity](#frequency-diversity), [Radar modes and geometries](#radar-principle-families) | Passive civil field studies |
| §06, §08 and §09 · Antennas and RF chains | [Antenna families](#civilian-antenna-families), [Transmitters](#rf-transmitter-families), [Receivers](#receiver-architectures) | Device physics, reflector tolerances, and full component models |
| §10–12 · Processing and displays | [Coherent processing and plot extraction](#radar-plot-processing), [Radar scopes](#radar-display-formats), [Pulsed coverage](#pulsed-coverage-and-revisit) | Legacy display hardware and format specifications |
| §21–22 · Semiconductors and measurement | [RF subassemblies](#rf-subassemblies), [Radar measurement](#radar-bench-measurement) | Bench procedures and detailed semiconductor models |

## 6. Backlog

### 6.1 Uncovered civilian or foundational topics (candidates for future lessons)

| ID | Topic | Why | Starting references |
|---|---|---|---|
| B‑1 | Weather radar quantitative precipitation estimation (Z–R relations, attenuation correction, VCP design) beyond the intro lesson | Deeper meteorology | NOAA ROC; rt wr05, wr20 |
| B‑2 | InSAR processing (phase unwrapping, coherence, PS-InSAR) | Only conceptual in web lesson | NASA SAR Handbook; rt rp16 |
| B‑3 | Clutter-adaptive processing for moving platforms (DPCA/STAP), in Earth-observation and traffic-monitoring framing | Specialized mathematics | rt an36, ab11 (civil framing only) |
| B‑4 | RF hardware depth: guide-mode analysis, vacuum-electronic device models, specialized subassemblies | The app covers the operating principles and line matching | rt §03, §08, §17, §21 |
| B‑5 | Reflector geometry, shaped-beam synthesis, and radome characterization | The app surveys reflector and shaped-beam types | rt an21–an28, bt24 |
| B‑6 | Passive/bistatic radar using broadcast illuminators (civil research, e.g. air-traffic or atmospheric studies) | Only geometry is covered | rt bs07; Vol. II 9.2 |
| B‑7 | HF/ionospheric and ocean-current (HF surface-wave) radar | Not covered | rt wa51, wa52; NOAA IOOS HF radar (verify URL) |
| B‑8 | Bench measurement practice (sensitivity, dynamic range, time sidelobes, phase noise) | Lab realism | rt §22 |
| B‑9 | Extended radar history and instrument case studies | The app covers selected milestones | rt §04 |
| B‑10 | Planetary and atmospheric radars (MST radar, RASS, cloud radar, planetary radar astronomy) | Interesting civilian science | rt wr08, wr10, wr11 |
| B‑11 | Human-presence / vital-sign mmWave sensing, with an explicit privacy and ethics module | Emerging civil use; needs ethics treatment | Vol. II 14.4 (ethics) |

### 6.2 Restricted or specialized topics: title-level catalogue only (not to be developed)

These exist in the source landscape. This site **does not** teach them beyond naming them. Any interference content stays at the level of Vol. II Phase 10's recognition, coexistence and graceful-degradation framing.

- radartutorial §16 *Electronic Warfare* (all pages: ESM, ECM, ECCM, masking, deception, self-protection and support jamming, DRFM, range-gate pull-off, anti-radar missiles)
- radartutorial rp37 *Fire-control radar*, rp38 *Air-Defense Radars*, rp39 *Mortar Locating Radar*, rp55 *Target Illumination Radar*, rp57 *Terrain-following Radar*, rp63 *Fighter-direction Radar*, rp64 *Battlefield surveillance radar*
- radartutorial an16 *Antenna beams for command guided missiles*
- radartutorial rp11 *LPI radar* (design for low intercept)
- radartutorial §19 card-index folders `04.battle`, `06.missile`, `12.ecm`
- Course Vol. II F10.01 "Electronic attack, interference, and countermeasures" and F10.04 "Masking and burn-through intuition" (p. 32, p. 35): keep to the books' defensive, schematic level and do not expand
- Signature reduction / low-observable design (RCS reduction): title only. Vol. II 8.1 RCS physics stays as measurement and phenomenology
- Weapon guidance, engagement, and military ISR implementation: out of scope

## 7. Method and limitations

- Text was extracted from the four PDFs with `pypdf` 7.2.0. Lesson and figure page numbers come from each volume's contents and figure-index pages (pp. 4–8) and were spot-checked against page bodies (e.g. Vol. I 2.4 on p. 34; Vol. II 9.3 on p. 24).
- The radartutorial.eu inventory comes from each section's English site map. Section 19's alphabetic set index was only partly enumerated.
- URL liveness was checked once, by automated fetch, on 2026-12-02. A 403 means the site blocks automated fetches, not that the URL is wrong.
