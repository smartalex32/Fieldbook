# Radar Curriculum Extension: Primary Source & Coverage Map

**Date:** 2026-12-02

**Scope:** Civilian educational and engineering source map covering all **7 elective tracks** from [curriculum-crosscheck.md](curriculum-crosscheck.md) (§4) and all **11 civilian backlog rows** from [source-audit.md](source-audit.md) (§6.1). Strictly excludes military operational employment, weapon guidance, offensive RF/EW, and evasion material.

**Verification note:** All direct URLs below were verified on `2026-12-02`. Entries tagged *(HTTP 200)* returned live payloads; entries tagged *(DOI → publisher)* resolved cleanly via `doi.org` to the publisher record (IEEE Xplore / IET return automated-fetch challenges `202`/`403` to headless scripts, not broken links).

---

## Specialist lessons in Fieldbook

Open `#course/radar/<lesson id>` to jump to any lesson below. All lessons have worked practice, a dedicated static illustration, and an embedded lab. Thirteen lessons use new, simplified interactive models. Five pair a new illustration with a lab already used elsewhere in Radar.

| Previous audit topic | Lesson IDs |
| :--- | :--- |
| T-1 · Automotive FMCW and MIMO | `automotive-mimo-and-perception` |
| T-2 · Terminal weather, surface surveillance, and avian hazard monitoring | `airport-weather-and-surface-radar` |
| T-3 / B-1 · Weather radar hydrology | `weather-radar-hydrology` |
| T-4 / B-2 · Spaceborne SAR, PolSAR, and InSAR | `spaceborne-sar-polarimetry-products`, `insar-phase-and-deformation` |
| T-5 / B-8 · Low-power hardware and metrology | `low-power-radar-metrology-lab` |
| T-6 / B-6 · GPR, marine ARPA, and passive bistatic radar | `gpr-infrastructure-survey`, `marine-arpa-relative-motion`, `civilian-passive-bistatic-radar` |
| T-7 · Civilian spectrum coordination | `spectrum-coordination-and-scheduling` |
| B-3 · Moving-platform clutter | `moving-platform-clutter` |
| B-4 · RF hardware depth | `waveguide-modes-and-rf-devices` |
| B-5 · Shaped reflectors and radomes | `reflector-shaping-and-radomes` |
| B-7 · HF ocean and ionospheric radar | `hf-ocean-current-radar` |
| B-9 · Radar history and case studies | `civil-radar-instrument-case-studies` |
| B-10 · Atmospheric and planetary radar | `atmospheric-research-radars`, `planetary-delay-doppler-radar` |
| B-11 · Millimeter-wave presence and vital-sign sensing | `mmwave-presence-and-privacy` |

## 1. Overlap & Consolidation Matrix (§4 Elective Tracks vs. §6.1 Backlog)

| Curriculum Module | §4 Track | §6.1 Backlog | Relationship / Scope Boundary |
| :--- | :--- | :--- | :--- |
| **Automotive 77–79 GHz FMCW & MIMO** | **T-1** | *(links to B-11)* | Standalone track; shares mmWave FMCW phase/chipset physics with B-11, adds TDM/DDM-MIMO virtual arrays, DOA super-resolution, ghost rejection, V2V interference, and ADAS fusion. |
| **Aviation Terminal Weather & Airport Surface** | **T-2** | *(links to B-1, B-5)* | Standalone track: C-band microburst/wind-shear (TDWR), 6-level ASR-11 weather, multi-sensor surface fusion (ASDE-X), and airport avian hazard radar. |
| **Operational Weather Radar & QPE** | **T-3** | **B-1** | **Direct overlap.** B-1 covers Z–R relations, dual-pol QPE, attenuation correction, and VCP design; T-3 wraps B-1 with velocity dealiasing and bright-band/AP quality control. |
| **Spaceborne SAR, InSAR & PolSAR** | **T-4** | **B-2** | **Direct overlap.** B-2 focuses on InSAR processing (coherence, phase unwrapping, PS-InSAR); T-4 adds L0/SLC/GRD/RTC pipelines, PolSAR, L-band Faraday rotation, and EO applications. |
| **ISM Benchtop Hardware & RF Metrology** | **T-5** | **B-8** | **Strong overlap.** T-5 centers on building/calibrating a 2.4 GHz CW/FMCW/SAR kit with speed/RCS uncertainty budgets; B-8 generalizes bench measurement (VNA, sensitivity, SFDR, time sidelobes, phase noise). |
| **GPR, Maritime ARPA & Passive Bistatic** | **T-6** | **B-6** | **Partial direct overlap.** B-6 maps to the passive/bistatic broadcast-illuminator component of T-6; T-6 also bundles lossy-dielectric GPR and marine X/S-band ARPA collision avoidance. |
| **Civilian Spectrum Coexistence & Cognitive Radar** | **T-7** | *(links to T-1, T-2)* | Standalone track: 5 GHz DFS weather-radar protection, 3.5 GHz CBRS/SAS coexistence, interference-aware scheduling, and compliance testing. |
| **Moving-Platform Clutter Suppression (DPCA/STAP)** | — | **B-3** | Standalone advanced backlog module; restricted to civil Earth-observation and spaceborne/airborne highway traffic-monitoring framing. |
| **RF Hardware Depth (Waveguides & Vacuum Tubes)** | — | **B-4** | Standalone hardware-depth backlog module: rectangular/circular waveguide modes, klystrons/TWTs/magnetrons, duplexers, and microwave semiconductors. |
| **Reflectors, Shaped Beams & Radomes** | — | **B-5** | Standalone antenna-depth backlog module: parabolic/Cassegrain optics, cosecant-squared fan beams, and dry/wet radome loss and bias. |
| **HF Ionospheric & Ocean-Current Radar** | — | **B-7** | Standalone propagation/remote-sensing backlog module: coastal HF surface-wave Bragg scatter (HFRNet) and ionospheric HF sounding (SuperDARN). |
| **Extended Radar History & Instrument Case Studies** | — | **B-9** | Standalone enrichment backlog module: technical lineage from Hülsmeyer and Rad Lab to civil meteorology, ATC, SAR, and radio astronomy. |
| **Planetary & Atmospheric Science Radars** | — | **B-10** | Standalone scientific-radar backlog module: MST/incoherent-scatter radars, RASS temperature profiling, 94 GHz cloud radar, and planetary radar astronomy. |
| **Human-Presence / Vital-Sign mmWave & Ethics** | — | **B-11** | Standalone emerging-application backlog module: 60/77 GHz micro-displacement phase extraction paired with explicit privacy governance and RF ethics. |

---

## 2. Cross-Cutting Units, Conventions & Core Misconceptions

| Domain | Standard Units & Sign Conventions | Frequent Learner Misconceptions |
| :--- | :--- | :--- |
| **Weather Radar (T-2, T-3, B-1)** | Reflectivity factor $Z$ in $\text{mm}^6\,\text{m}^{-3}$, logarithmic $\text{dBZ} = 10\log_{10}(Z / 1\;\text{mm}^6\,\text{m}^{-3})$; $Z_{DR}$ in $\text{dB}$; $K_{DP}$ in $^\circ\,\text{km}^{-1}$; $\rho_{hv}$ dimensionless $[0,1]$; rain rate $R$ in $\text{mm\,h}^{-1}$; radial velocity $v_r > 0$ outbound (away from radar), $v_r < 0$ inbound. | Treating $\text{dBZ}$ as proportional to rainfall rate linearly (it is $Z \propto \sum D^6$, so a few large hailstones inflate $Z$ without matching liquid water); assuming bright-band enhancement means heavier surface rain. |
| **SAR / InSAR (T-4, B-2)** | Backscatter coefficients $\sigma^0, \gamma^0, \beta^0$ dimensionless ($\text{m}^2\,\text{m}^{-2}$), reported in $\text{dB}$; interferometric phase $\Delta\phi \in (-\pi,\pi]\;\text{rad}$ with one $2\pi$ fringe $= \lambda/2$ two-way line-of-sight (LOS) displacement; perpendicular baseline $B_\perp$ in $\text{m}$; coherence $|\gamma| \in [0,1]$. | Confusing LOS phase displacement with purely vertical subsidence (InSAR measures projection onto slant-range look vector); treating unwrapped phase as absolute elevation/motion without a reference tie point. |
| **mmWave FMCW & MIMO (T-1, B-11)** | Carrier $f_0$ in $\text{GHz}$ (60 / 76–81 GHz); chirp slope $S = B/T_c$ in $\text{MHz}\,\mu\text{s}^{-1}$; beat/IF frequency $f_b = 2SR/c$ in $\text{Hz}$ or $\text{MHz}$; range resolution $\Delta R = c/(2B)$; micro-displacement phase $\Delta\phi = 4\pi\,\Delta R / \lambda$ (rad). | Confusing sweep bandwidth $B$ with ADC sampling rate $f_s$ (in complex I/Q FMCW, $R_{\max} = f_s c/(2S)$, while real-only IF halves $R_{\max}$); assuming MIMO virtual elements increase transmit power or SNR like a full phased array (TDM reduces duty cycle per TX and shrinks unambiguous Doppler $v_u$ by $1/N_{\text{TX}}$). |
| **RF Metrology & Hardware (T-5, B-4, B-5, B-8)** | Phase noise $\mathcal{L}(f)$ in $\text{dBc\,Hz}^{-1}$ at offset $f$; power in $\text{dBm}$ ($\text{re } 1\;\text{mW}$) or $\text{dBW}$; RCS $\sigma$ in $\text{m}^2$ or $\text{dBsm}$; $S$-parameters dimensionless ($\text{dB}$); SFDR, $\text{IIP3}$, $P_{1\text{dB}}$ in $\text{dB}$ / $\text{dBm}$; waveguide cutoff $f_c$ in $\text{GHz}$. | Confusing single-sideband phase noise $\mathcal{L}(f)$ with integrated jitter without specifying integration bandwidth; equating receiver $P_{1\text{dB}}$ with maximum usable linear dynamic range (third-order intermodulation limits SFDR well below $P_{1\text{dB}}$). |
| **GPR, HF & Passive Bistatic (T-6, B-6, B-7)** | Relative permittivity $\varepsilon_r$ (dimensionless), conductivity $\sigma$ in $\text{mS\,m}^{-1}$, wave speed $v \approx c/\sqrt{\varepsilon_r}$ ($\text{m\,ns}^{-1}$); bistatic range sum $R_T + R_R - L$; ocean Bragg wavelength $\lambda_w = \lambda_r / 2$ (monostatic backscatter). | Using vacuum speed $c$ for GPR depth conversion (wet soil $\varepsilon_r \approx 16\text{–}25$ slows waves by $4\text{–}5\times$); assuming higher GPR frequency always improves results (higher $f$ sharpens resolution but raises conductive attenuation rapidly); assuming passive radar bistatic range equals target-to-receiver range. |

---

## 3. Elective Tracks (§4) & Overlapping Backlog Coverage

### T-1 · Automotive 77–79 GHz FMCW & MIMO Sensing
*Covers: TDM/DDM-MIMO virtual arrays, multi-target ghost rejection, angular super-resolution (MUSIC/ESPRIT), mutual V2V interference, ADAS perception fusion.* *(Shares mmWave FMCW foundation with B-11.)*

- **Primary verified references:**
  - **eCFR 47 CFR Part 95 Subpart M** — *The 76–81 GHz Band Radar Service* (regulatory power, bandwidth, and vehicular/airport FOD allocations): https://www.ecfr.gov/current/title-47/chapter-I/subchapter-D/part-95/subpart-M *(HTTP 200)*
  - **Texas Instruments Application Report SWRA554A (S. Rao)** — *MIMO Radar* (TDM/BPM virtual-array synthesis, azimuth/elevation aperture): https://www.ti.com/lit/an/swra554a/swra554a.pdf *(HTTP 200)*
  - **Texas Instruments White Paper SPRY312** — *Moving from Legacy 24 GHz to State-of-the-Art 77 GHz Radar* (4 GHz sweep bandwidth, $\sim 3.75\;\text{cm}$ range resolution): https://www.ti.com/lit/wp/spry312/spry312.pdf *(HTTP 200)*
  - **Patole, Torlak, Wang & Ali (2017)** — *Automotive Radars: A Review of Signal Processing Techniques*, *IEEE Signal Processing Magazine* 34(2):22–35: https://doi.org/10.1109/MSP.2016.2628914 *(DOI → IEEE Xplore)*
  - **Schmidt (1986)** — *Multiple Emitter Location and Signal Parameter Estimation* (foundational MUSIC paper), *IEEE TAP* 34(3):276–280: https://doi.org/10.1109/TAP.1986.1143830 *(DOI → IEEE Xplore)*
  - **Roy & Kailath (1989)** — *ESPRIT—Estimation of Signal Parameters via Rotational Invariance Techniques*, *IEEE TASSP* 37(7):984–995: https://doi.org/10.1109/29.32276 *(DOI → IEEE Xplore)*
- **Units & conventions:** $76\text{–}77\;\text{GHz}$ (long-range, $1\;\text{GHz}$ BW, $\Delta R \approx 15\;\text{cm}$) vs. $77\text{–}81\;\text{GHz}$ (short/medium-range, up to $4\;\text{GHz}$ BW, $\Delta R \approx 3.75\;\text{cm}$); virtual array length $N_v = N_{\text{TX}} N_{\text{RX}}$ with element spacing $d = \lambda/2$ ($\approx 1.95\;\text{mm}$ at $77\;\text{GHz}$).
- **Misconceptions to address:**
  1. *TDM-MIMO phase error:* Moving targets introduce Doppler-induced phase shifts between sequential TX chirps that bias DOA unless Doppler-compensated before angle FFT.
  2. *Subspace DOA fragility:* MUSIC/ESPRIT assume spatially uncorrelated sources and accurately known array manifolds; coherent multipath (guardrails, under-car bounce) breaks rank assumptions without spatial smoothing.
  3. *Mutual V2V interference:* Asynchronous crossing chirps raise the noise floor (broadband impulsive spikes in IF), whereas synchronous chirps can create false ghost targets.

---

### T-2 · Aviation Terminal Weather & Airport Surface Radar
*Covers: C-band microburst/wind-shear detection (TDWR), 6-level ATC weather channels (ASR-11), runway incursion multi-sensor fusion (ASDE-X), avian hazard monitoring.*

- **Primary verified references:**
  - **FAA Terminal Doppler Weather Radar (TDWR)** — C-band ($5.6\text{–}5.65\;\text{GHz}$) microburst and gust-front detection architecture: https://www.faa.gov/air_traffic/weather/tdwr *(HTTP 200)*
  - **FAA Airport Surveillance Radar (ASR-11)** — S-band terminal primary surveillance with integrated 6-level digital weather channel: https://www.faa.gov/air_traffic/technology/asr-11 *(HTTP 200)*
  - **FAA Airport Surface Detection Equipment, Model X (ASDE-X)** — X-band surface movement radar fused with multilateration (MLAT) and ADS-B: https://www.faa.gov/air_traffic/technology/asde-x *(HTTP 200)*
  - **FAA Advisory Circular AC 150/5220-25** — *Airport Avian Radar Systems* (official federal selection, performance, siting, and physics-limits guidance): https://www.faa.gov/documentlibrary/media/advisory_circular/150_5220_25.pdf *(HTTP 200)*
  - **FAA Wildlife Hazard Mitigation Portal** — civil strike statistics and radar integration context: https://www.faa.gov/airports/airport_safety/wildlife *(HTTP 200)*
  - **FAA AIM Ch. 4 Sec. 5** — *Surveillance Systems* (pilot/controller operational procedures and limitations): https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_5.html *(HTTP 200)*
- **Units & conventions:** Aviation distances in nautical miles ($\text{nmi}$, $1\;\text{nmi} = 1852\;\text{m}$), altitudes in $\text{ft}$ MSL/AGL, wind shear loss/gain alerts in knots ($\text{kt}$, $1\;\text{kt} = 0.5144\;\text{m\,s}^{-1}$); NWS/FAA 6-level VIP precipitation intensity scale mapped to $\text{dBZ}$ thresholds.
- **Misconceptions to address:**
  1. *ASR weather vs. TDWR:* ASR-11 uses a broad vertical cosecant-squared fan beam optimized for aircraft detection, so its 6-level weather channel averages vertically and cannot resolve low-altitude microburst divergence like TDWR's narrow ($0.55^\circ$) pencil beam.
  2. *Avian radar as real-time tactical ATC:* FAA AC 150/5220-25 emphasizes that avian radars supplement Wildlife Hazard Management Plans (strategic/tactical wildlife control) rather than directly issuing ATC aircraft separation vectors.
  3. *Surface surveillance redundancy:* ASDE-X fuses non-cooperative X-band primary radar (catches unequipped vehicles/aircraft) with cooperative MLAT/ADS-B (supplies callsigns and mitigates building multipath).

---

### T-3 & B-1 · Operational Weather Radar & Quantitative Hydrology (Direct Overlap)
*Covers: NEXRAD VCPs, velocity dealiasing, bright-band/AP quality control (T-3), plus Z–R relations, dual-pol QPE, and attenuation correction (B-1).*

- **Primary verified references:**
  - **NOAA/OFCM Federal Meteorological Handbook No. 11 (FMH-11), Part C** — *WSR-88D Products and Algorithms* (authoritative equations for reflectivity, velocity, VCPs, and dual-pol QPE): https://www.icams-portal.gov/resources/ofcm/fmh/FMH11/fmh11partC.pdf *(HTTP 200)*
  - **NOAA WDTD Dual-Pol Quality Control (VLab)** — operational bright-band, biological-clutter ($\rho_{hv} < 0.95$), and AP mitigation: https://vlab.noaa.gov/web/wdtd/-/dual-pol-quality-control *(HTTP 200)* and WDTD hub https://vlab.noaa.gov/web/wdtd *(HTTP 200)*
  - **NOAA NSSL Multi-Radar/Multi-Sensor (MRMS) Project** — operational multi-radar dual-pol QPE and gauge-merging pipelines: https://www.nssl.noaa.gov/projects/mrms/ *(HTTP 200)*
  - **NOAA NCEI NEXRAD Overview** — WSR-88D network architecture and Level-II/Level-III data archive: https://www.ncei.noaa.gov/products/radar/next-generation-weather-radar *(HTTP 200)*
  - **NOAA JetStream** — VCPs (https://www.noaa.gov/jetstream/vcp_max), Doppler Velocity & Aliasing (https://www.noaa.gov/jetstream/velocity), Dual Polarization (https://www.noaa.gov/jetstream/dual-polarization) *(all HTTP 200)*
  - **Marshall & Palmer (1948)** — *The Distribution of Raindrops with Size*, *Journal of Meteorology* 5(4):165–166 (origin of the $Z = aR^b$ empirical relation): https://journals.ametsoc.org/view/journals/atsc/5/4/1520-0469_1948_005_0165_tdorws_2_0_co_2.xml *(HTTP 200)*
  - **Radartutorial Weather Radar Equation (`wr05`)** — distributed-volume $R^{-2}$ derivation: https://www.radartutorial.eu/15.weather/en/wr05.en.html *(HTTP 200)*
- **Units & conventions:** Marshall–Palmer stratiform $Z = 200 R^{1.6}$ vs. WSR-88D convective $Z = 300 R^{1.4}$ vs. tropical $Z = 250 R^{1.2}$ ($Z$ in $\text{mm}^6\,\text{m}^{-3}$, $R$ in $\text{mm\,h}^{-1}$); dual-pol estimators $R(Z, Z_{DR})$, $R(K_{DP})$, and specific attenuation $R(A)$ ($A$ in $\text{dB\,km}^{-1}$).
- **Misconceptions to address:**
  1. *Single universal Z–R:* No single $(a,b)$ pair fits all drop-size distributions (DSDs); dual-pol $K_{DP}$ and $A$ reduce DSD and hail-contamination bias and are immune to absolute radar calibration offset (for $K_{DP}$) and partial beam blockage.
  2. *S-band means zero attenuation:* While S-band ($\sim 10\;\text{cm}$) suffers far less path attenuation than C- or X-band, heavy hail cores and wet radomes still introduce measurable dB bias.
  3. *VCP tradeoffs:* Faster low-level updates (e.g., SAILS/MESO-SAILS) trade vertical sampling density or dwell pulses, affecting Doppler velocity variance and dealiasing reliability.

---

### T-4 & B-2 · Spaceborne Earth Observation SAR, InSAR & PolSAR Pipelines (Direct Overlap)
*Covers: Repeat-pass interferometric coherence, phase unwrapping, PS-InSAR (B-2), plus L-band Faraday rotation, L0/SLC/GRD/RTC product levels, PolSAR, and flood/subsidence/forestry applications (T-4).*

- **Primary verified references:**
  - **ESA TM-19 (Ferretti, Monti-Guarnieri, Prati, Rocca & Massonnet, 2007)** — *InSAR Principles: Guidelines for SAR Interferometry Processing and Interpretation* (open textbook PDF covering interferograms, coherence, unwrapping, D-InSAR, PS-InSAR): https://earth.esa.int/eogateway/documents/20142/37627/InSAR-Principles-Guidelines-for-SAR-Interferometry-Processing-and-Interpretation.pdf *(HTTP 200)*
  - **NASA Earthdata SAR Basics & NISAR Resources** — L0/SLC/GRD/RTC product levels and L-band/S-band NISAR mission docs: https://www.earthdata.nasa.gov/learn/earth-observation-data-basics/sar *(HTTP 200)*; https://www.earthdata.nasa.gov/data/platforms/space-based-platforms/nisar/resources *(HTTP 200)*; https://science.nasa.gov/mission/nisar/ *(HTTP 200)*
  - **Alaska Satellite Facility (NASA DAAC)** — *NISAR Data User Guide* (https://nisar-docs.asf.alaska.edu/), *HyP3 InSAR Product Guide* (https://hyp3-docs.asf.alaska.edu/guides/insar_product_guide/), and *HyP3 RTC Product Guide* (https://hyp3-docs.asf.alaska.edu/guides/rtc_product_guide/) *(all HTTP 200)*
  - **Copernicus Sentinel-1 SentiWiki** & **CEOS Analysis Ready Data (ARD)** — operational C-band IW/TOPSAR acquisition and NRB/RTC standards: https://sentiwiki.copernicus.eu/web/s1-mission *(HTTP 200)*; https://ceos.org/ard/ *(HTTP 200)*
  - **ESA PolSARpro** — polarimetric SAR decompositions (Pauli, Cloude–Pottier, Freeman–Durden) and Faraday rotation context: https://earth.esa.int/eogateway/tools/polsarpro *(HTTP 200)*
  - **Rosen et al. (2000)** — *Synthetic Aperture Radar Interferometry*, *Proc. IEEE* 88(3):333–382: https://doi.org/10.1109/5.838084 *(DOI → IEEE Xplore)*
  - **Ferretti, Prati & Rocca (2001)** — *Permanent Scatterers in SAR Interferometry*, *IEEE TGRS* 39(1):8–20: https://doi.org/10.1109/36.898661 *(DOI → IEEE Xplore)*
  - **Radartutorial InSAR (`rp16`)**: https://www.radartutorial.eu/02.basics/en/rp16.en.html *(HTTP 200)*
- **Units & conventions:** Radiometric terrain correction converts radar brightness $\beta^0$ and ground-range $\sigma^0$ to terrain-flattened $\gamma^0$ ($\text{dB}$); Faraday rotation angle $\Omega \propto \text{TEC}/f^2$ (radians; negligible at X/C-band, several degrees at L-band, critical at P-band); InSAR temporal baseline $B_t$ (days) and perpendicular baseline $B_\perp$ ($\text{m}$).
- **Misconceptions to address:**
  1. *GRD vs. SLC for InSAR:* Ground Range Detected (GRD) products discard phase during multilooking/detection and cannot be used for interferometry; Single Look Complex (SLC) is mandatory.
  2. *Coherence loss vs. motion:* Low coherence ($|\gamma| \to 0$) over vegetation or water prevents reliable phase unwrapping regardless of SNR; PS-InSAR exploits isolated time-stable reflectors (buildings, rock outcrops) to bridge decorrelated scenes.
  3. *Atmospheric phase screen (APS):* Tropospheric water vapor and ionospheric TEC gradients create multi-centimeter phase fringes that mimic tectonic or subsidence deformation unless modeled or stacked across many epochs.

---

### T-5 & B-8 · Hands-On ISM-Band Hardware & Bench Metrology Lab (Strong Overlap)
*Covers: Building and calibrating a low-power 2.4 GHz CW/FMCW/SAR benchtop radar with speed/RCS uncertainty budgets (T-5), plus RF bench measurement practice: VNA S-parameters, sensitivity, dynamic range, time sidelobes, and phase noise (B-8).*

- **Primary verified references:**
  - **MIT OCW RES.LL-003 (G. Charvat et al.)** — *Build a Small Radar System Capable of Sensing Range, Doppler, and Synthetic Aperture Radar Imaging* (complete 2.4 GHz coffee-can CW/FMCW/SAR schematics, lectures, MATLAB/processing guides): https://ocw.mit.edu/courses/res-ll-003-build-a-small-radar-system-capable-of-sensing-range-doppler-and-synthetic-aperture-radar-imaging-january-iap-2011/ *(HTTP 200)*
  - **eCFR 47 CFR § 15.247 & § 15.249** — U.S. unlicensed 2.400–2.4835 GHz ISM emission and field-strength limits for educational low-power hardware: https://www.ecfr.gov/current/title-47/chapter-I/subchapter-A/part-15/subpart-C/subject-group-ECFR2f2e5828339709e/section-15.247 *(HTTP 200)*; https://www.ecfr.gov/current/title-47/chapter-I/subchapter-A/part-15/subpart-C/subject-group-ECFR2f2e5828339709e/section-15.249 *(HTTP 200)*
  - **NIST Calibration of Speed Enforcement Down-the-Road Radars** & **RCS Calibration Uncertainty** — formal Type A/B metrology uncertainty budgets: https://www.nist.gov/publications/calibration-speed-enforcement-down-road-radars *(HTTP 200)*; https://www.nist.gov/publications/uncertainty-analysis-radar-cross-section-calibration-etcheron-valley-range *(HTTP 200)*
  - **NIST Microwave Uncertainty Framework (MUF)** — VNA S-parameter SOLT/TRL calibration and correlated covariance propagation: https://www.nist.gov/services-resources/software/wafer-calibration-software *(HTTP 200)*; technical overview PDF https://www.nist.gov/system/files/documents/2017/05/09/05616433.pdf *(HTTP 200)*
  - **NIST Time & Frequency Metrology / Technical Note 1337** — frequency stability and single-sideband phase noise $\mathcal{L}(f)$ definitions and measurement: https://www.nist.gov/pml/time-and-frequency-division/time-and-frequency-metrology *(HTTP 200)*; https://tf.nist.gov/general/tn1337/Tn190.pdf *(HTTP 200)*
  - **Radartutorial Measuring Practice (`mp03`)** — spectrum/network analyzer tests, MDS, dynamic range, time sidelobes, phase noise: https://www.radartutorial.eu/22.messpraxis/en/mp03.en.html *(HTTP 200)*
- **Units & conventions:** Minimum Discernible Signal (MDS) in $\text{dBm}$ tied to explicit resolution bandwidth ($\text{RBW}$); integrated sidelobe ratio ($\text{ISLR}$) and peak sidelobe ratio ($\text{PSLR}$) in $\text{dB}$; NIST GUM expanded uncertainty $U = k u_c$ (typically $k = 2$, $\approx 95\%$ confidence).
- **Misconceptions to address:**
  1. *VCO nonlinearity in DIY FMCW:* Free-running VCOs have nonlinear $f(V)$ tuning curves that smear beat frequencies across range bins (degrading range resolution and elevating range sidelobes) unless linearized or calibrated.
  2. *Range correlation of phase noise:* In homodyne FMCW/CW radars using a shared LO, TX-to-RX leakage and short-range clutter experience phase-noise cancellation at small delays ($\tau \ll 1/f_{\text{offset}}$), whereas longer-range echoes decorrelate and raise the close-in noise floor.
  3. *Near-field RCS calibration errors:* Measuring a calibration sphere or corner reflector inside the Fraunhofer distance ($R < 2D^2/\lambda$) introduces phase-curvature bias that invalidates plane-wave RCS formulas.

---

### T-6 & B-6 · GPR, Maritime ARPA & Civilian Passive Bistatic Radar (Partial Overlap)
*Covers: Lossy-dielectric subsurface GPR imaging, marine X/S-band sea-clutter suppression & ARPA collision avoidance (T-6), plus passive bistatic radar using broadcast FM/DVB-T/GNSS illuminators (T-6 & B-6).*

- **Primary verified references:**
  - **US EPA Environmental Geophysics — Ground-Penetrating Radar (GPR)** — subsurface permittivity, conductivity attenuation, antenna frequency selection: https://www.epa.gov/environmental-geophysics/ground-penetrating-radar-gpr *(HTTP 200)*
  - **USGS Surface-Water / Subsurface GPR Publications** — hydrological and civil-infrastructure GPR field physics: https://water.usgs.gov/ogw/bgas/publications/gpr_surfwater/ *(HTTP 200)*
  - **USCG Amalgamated Navigation Rules (COLREGS Rule 7 & Rule 19)** — mandatory systematic radar plotting/ARPA and prohibition of "scanty radar information": https://www.navcen.uscg.gov/navigation-rules-amalgamated *(HTTP 200)*; PDF https://navcen.uscg.gov/sites/default/files/pdf/navRules/navrules.pdf *(HTTP 200)*
  - **IMO Resolution MSC.192(79)** — *Revised Performance Standards for Radar Equipment* (marine X-band 9.2–9.5 GHz & S-band 3.05 GHz detection, sea/rain clutter suppression, ARPA CPA/TCPA accuracy): https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.192%2879%29.pdf *(HTTP 200)*
  - **NASA CYGNSS Mission** — spaceborne passive bistatic GNSS-Reflectometry (GNSS-R) for tropical cyclone ocean-wind sensing: https://science.nasa.gov/mission/cygnss/ *(HTTP 200)*
  - **Griffiths & Baker (2005)** — *Passive Coherent Location Radar Systems, Parts 1 & 2* (performance prediction & broadcast waveform ambiguity functions), *IEE Proc. Radar Sonar Navig.* 152(3):153–168: https://doi.org/10.1049/ip-rsn:20045082 and https://doi.org/10.1049/ip-rsn:20045083 *(DOI → IET)*
  - **Palmer et al. (2019, arXiv:1910.04435)** — *Surveillance of Space using Passive Radar and the Murchison Widefield Array* (civil FM-broadcast passive bistatic tracking): https://arxiv.org/html/1910.04435v1 *(HTTP 200)*
  - **Radartutorial Passive Radar (`bs07`)**: https://www.radartutorial.eu/05.bistatic/en/bs07.en.html *(HTTP 200)*
- **Units & conventions:** GPR attenuation $\alpha$ in $\text{dB\,m}^{-1}$, two-way travel time (TWTT) in $\text{ns}$; marine CPA in $\text{nmi}$ and TCPA in $\text{min}$, relative vs. true motion vectors; passive bistatic ellipse defined by constant range sum $R_T + R_R$ and bistatic angle $\beta$ (with forward-scatter zone near $\beta \to 180^\circ$).
- **Misconceptions to address:**
  1. *GPR in wet clay or saline soils:* Conductive pore water ($\sigma > 10\text{–}30\;\text{mS\,m}^{-1}$) attenuates GPR within centimeters regardless of transmit power; lack of reflections does not prove absence of buried utilities.
  2. *ARPA relative vs. true vectors & AIS:* Confusing relative and true motion vectors causes fatal COLREGS misjudgments; AIS cannot replace primary marine radar because small craft, ice, and buoys may not transmit AIS.
  3. *Passive radar dynamic range bottleneck:* Direct-path interference (DPI) from the broadcast tower is often $80\text{–}100\;\text{dB}$ stronger than aircraft echoes; without adaptive DPI/multipath cancellation (e.g., ECA/NLMS), cross-correlation sidelobes completely mask targets.

---

### T-7 · Civilian Spectrum Coexistence & Cognitive Radar
*Covers: Dynamic frequency sharing between weather/ATC radars and 5G/Wi-Fi wireless services, interference-aware waveform scheduling, and regulatory compliance testing.*

- **Primary verified references:**
  - **NTIA U.S. Frequency Allocation Chart** — civil/federal radar vs. wireless spectrum boundaries: https://www.ntia.gov/page/2011/united-states-frequency-allocation-chart *(HTTP 200)*
  - **NTIA Technical Report (2012)** — *Case Study: Investigation of Interference into 5 GHz Weather Radars from Unlicensed National Information Infrastructure Devices* (empirical TDWR interference findings): https://www.ntia.gov/report/2012/case-study-investigation-interference-5-ghz-weather-radars-unlicensed-national-information *(HTTP 200)*
  - **NTIA Report (2019)** — *Lessons Learned from the Development and Deployment of 5 GHz U-NII DFS* (compliance testing and detect-and-avoid governance): https://www.ntia.gov/report/2019/lessons-learned-development-and-deployment-5-ghz-unlicensed-national-information-infrastructure-u *(HTTP 200)*
  - **eCFR 47 CFR § 15.407** (5 GHz U-NII DFS rules) & **47 CFR Part 96** (3.55–3.70 GHz CBRS three-tier SAS sharing): https://www.ecfr.gov/current/title-47/chapter-I/subchapter-A/part-15/subpart-E/section-15.407 *(HTTP 200)*; https://www.ecfr.gov/current/title-47/chapter-I/subchapter-D/part-96 *(HTTP 200)*
  - **NIST NASCTN & CBRS Sharing Ecosystem Assessment (SEA)** — empirical RF spectrum-sharing metrology and SigMF datasets: https://www.nist.gov/ctl/nasctn *(HTTP 200)*; https://pages.nist.gov/SEA-DATA/ *(HTTP 200)*
  - **Haykin (2006)** — *Cognitive Radar: A Way of the Future*, *IEEE Signal Processing Magazine* 23(1):30–40 (closed-loop perception–action waveform scheduling): https://doi.org/10.1109/MSP.2006.1593335 *(DOI → IEEE Xplore)*
  - **Khawar et al. (2017, arXiv:1705.03364)** — *Coexistence of Radar and Communication Systems in CBRS Bands Through Downlink Power Control*: https://arxiv.org/html/1705.03364v1 *(HTTP 200)*
- **Units & conventions:** Interference-to-noise ratio $I/N$ in $\text{dB}$ (ITU/NTIA radar protection threshold typically $I/N = -6\;\text{dB}$ to $-10\;\text{dB}$, corresponding to $\le 0.5\text{–}1\;\text{dB}$ sensitivity degradation); DFS Channel Availability Check ($\text{CAC}$, $60\;\text{s}$ or $10\;\text{min}$ on TDWR channels), Channel Move Time ($\le 10\;\text{s}$), and Non-Occupancy Period ($\text{NOP} \ge 30\;\text{min}$).
- **Misconceptions to address:**
  1. *Non-overlapping bands guarantee zero interference:* Adjacent-channel out-of-band emissions (OOBE) and radar receiver front-end overload/blocking cause interference even when nominal carrier frequencies do not overlap.
  2. *Cognitive radar = "AI black box":* Classical cognitive radar is a closed-loop Bayesian/control-theoretic feedback cycle (sense environment → update target/interference state → adapt waveform/dwell) constrained by strict regulatory emission masks.

---

## 4. Standalone Civilian Backlog Rows (§6.1: B-3, B-4, B-5, B-7, B-9, B-10, B-11)

*(Rows **B-1**, **B-2**, **B-6**, and **B-8** are integrated with their overlapping elective tracks T-3, T-4, T-6, and T-5 in §3 above.)*

### B-3 · Clutter-Adaptive Processing for Moving Platforms (DPCA / STAP — Civil Framing)
*Covers: Moving-platform clutter angle–Doppler coupling, 2-channel DPCA clutter cancellation, and STAP covariance filtering framed strictly around civil Earth observation and highway traffic monitoring.*

- **Primary verified references:**
  - **MIT Lincoln Laboratory Graduate Radar Systems Engineering** — lectures on airborne MTI, clutter ridge geometry, and Space-Time Adaptive Processing: https://www.ll.mit.edu/outreach/web-based-course-radar-graduate-level *(HTTP 200)*
  - **DLR (Suchandt et al., 2007)** — *Space-Borne Traffic Monitoring with TerraSAR-X* (dual-receive along-track interferometry / DPCA vehicle velocity measurement): https://elib.dlr.de/50825/1/Space_Borne__Preprint_IRS2007.pdf *(HTTP 200)*
  - **Radartutorial STAP (`ab11`)** — conceptual angle–Doppler clutter ridge: https://www.radartutorial.eu/20.airborne/en/ab11.en.html *(HTTP 200)*
  - **Classic reference (citation):** J. Ward, *Space-Time Adaptive Processing for Airborne Radar*, MIT Lincoln Laboratory Technical Report 1015 (1994) *(DTIC portal currently under maintenance; cite bibliographically alongside MIT LL Graduate lectures)*.
- **Units & conventions:** Normalized spatial frequency $\vartheta = (d/\lambda)\cos\theta$ and normalized Doppler $\varpi = f_d / \text{PRF}$; clutter-ridge slope $\beta = 2 v_p T_r / d$ (DPCA condition holds cleanly at integer $\beta = 1$, where the trailing phase center occupies the leading phase center's prior position one PRI later).
- **Misconceptions to address:**
  1. *1D Doppler MTI suffices on a moving aircraft/satellite:* Platform motion spreads stationary ground clutter across Doppler ($f_d = (2 v_p/\lambda)\cos\theta\cos\phi$), so 1D filtering notches out slow moving vehicles; 2D angle–Doppler filtering (DPCA/STAP) is required.
  2. *Exact sample-matrix inversion works with few training cells:* Reed–Mallett–Brennan (RMB) rule requires $\ge 2NM$ i.i.d. target-free training snapshots for $\le 3\;\text{dB}$ SINR loss, motivating reduced-rank/factored STAP in heterogeneous urban/coastal scenes.

---

### B-4 · RF Hardware Depth: Waveguides, Vacuum Electronics & Specialized Subassemblies
*Covers: Rectangular/circular waveguide TE/TM modes and cutoff, klystron/TWT/magnetron vacuum-electronic physics, duplexers, circulators, couplers, and microwave semiconductor switches.*

- **Primary verified references:**
  - **MIT OCW 6.013** — *Electromagnetics and Applications* (boundary-value waveguide TE/TM mode derivations, dispersion, evanescence, transmission-line matching): https://ocw.mit.edu/courses/6-013-electromagnetics-and-applications-spring-2009/ *(HTTP 200)*
  - **SLAC National Accelerator Laboratory (Caryotakis, SLAC-PUB-10620)** — *High Power Klystrons: Theory and Practice* (velocity modulation, bunching cavities, high-power RF extraction): https://www.slac.stanford.edu/pubs/slacpubs/10500/slac-pub-10620.pdf *(HTTP 200)*
  - **NASA Technical Reports Server (NTRS 20100009688)** — *Space-Qualified Traveling-Wave Tube* (Glenn Research Center high-efficiency TWT amplifier physics & reliability): https://ntrs.nasa.gov/citations/20100009688 *(HTTP 200)* and NASA Glenn SCaN RF/vacuum electronics overview https://www.nasa.gov/glenn/glenn-expertise-space-exploration/scan/ *(HTTP 200)*
  - **Radartutorial** — Transmission Lines & Waveguides (`tl03`: https://www.radartutorial.eu/03.linetheory/en/tl03.en.html) and Transmitters & Tubes (`tx03`: https://www.radartutorial.eu/08.transmitters/en/tx03.en.html) *(both HTTP 200)*
- **Units & conventions:** Rectangular waveguide $\text{TE}_{10}$ cutoff $f_c = c/(2a)$ with guide wavelength $\lambda_g = \lambda / \sqrt{1 - (f_c/f)^2} > \lambda$; phase velocity $v_p > c$ while group/energy velocity $v_g = c^2/v_p < c$; VSWR $\in [1,\infty)$ and return loss $\text{RL} = -20\log_{10}|\Gamma|$ ($\text{dB}$).
- **Misconceptions to address:**
  1. *$v_p > c$ violates relativity:* Waveguide phase velocity exceeds $c$ because the wave bounces obliquely off walls, whereas signal energy and pulse envelopes travel at group velocity $v_g < c$.
  2. *Solid-state GaN has completely obsoleted vacuum tubes:* While solid-state T/R modules dominate phased arrays and short/medium-range systems, klystrons (e.g., WSR-88D legacy, planetary radar) and space-qualified TWTs (e.g., CloudSat 94 GHz EIK, deep-space/EO SAR) remain unmatched in peak power or mmWave efficiency.
  3. *Magnetron vs. klystron coherence:* Pulsed magnetrons start each pulse with random RF phase (requiring receive-side COHO locking for MTI), whereas klystron/TWT/solid-state MOPA chains are intrinsically fully coherent.

---

### B-5 · Reflector Geometry, Shaped-Beam Synthesis & Radome Characterization
*Covers: Parabolic/Cassegrain optics, feed spillover vs. illumination taper, cosecant-squared vertical fan beams for ATC, and dry/wet radome attenuation and polarimetric bias.*

- **Primary verified references:**
  - **NASA JPL DESCANSO Book Series, Monograph 4 (W. Imbriale)** — *Large Antennas of the Deep Space Network* (parabolic/Cassegrain/beam-waveguide reflector optics, aperture efficiency, surface-tolerance Ruze loss): https://descanso.jpl.nasa.gov/monograph/mono.html *(HTTP 200)*; front matter PDF https://descanso.jpl.nasa.gov/monograph/series4/Mono4_Title-FM.pdf *(HTTP 200)*
  - **University of Oklahoma ARRC (Mancini et al., 2018)** — *Wet Radome Attenuation* Part I (hydrophobic coatings, water-film thickness modeling, S/C/X-band reflectivity & $Z_{DR}$ bias): https://arrc.ou.edu/~boonleng/pdf/mancini++18-radome-part-i.pdf *(HTTP 200)*
  - **MIT Lincoln Laboratory Intro to Radar Systems** — Antenna lecture (aperture illumination tapers, reflector efficiency, shaped beams): https://www.ll.mit.edu/outreach/web-based-course-radar-introduction-radar-systems *(HTTP 200)*
  - **Radartutorial** — Parabolic Antennas (`an21`: https://www.radartutorial.eu/06.antennas/en/an21.en.html), Cosecant-Squared Pattern (`an23`: https://www.radartutorial.eu/06.antennas/en/an23.en.html), and Radomes (`bt24`: https://www.radartutorial.eu/17.bauteile/en/bt24.en.html) *(all HTTP 200)*
- **Units & conventions:** Focal-length-to-diameter ratio $f/D$; aperture efficiency $\eta_a \approx 0.55\text{–}0.70$ for prime-focus dishes; Ruze surface-error gain loss $\Delta G = \exp[-(4\pi\sigma_{\text{rms}}/\lambda)^2]$; cosecant-squared elevation gain $G(\theta) \propto \csc^2\theta$ for constant received power from constant-altitude aircraft; two-way wet-radome loss in $\text{dB}$.
- **Misconceptions to address:**
  1. *Uniform illumination maximizes reflector gain without penalty:* Uniform illumination maximizes directivity ($-13.2\;\text{dB}$ first sidelobe) only in the absence of spillover; practical feeds taper edge illumination by $10\text{–}12\;\text{dB}$ to balance spillover loss against sidelobe suppression.
  2. *Radomes are electromagnetically transparent:* Space-frame seams cause depolarization and sidelobe fill-in, and a thin sheet of rain water ($0.1\text{–}0.3\;\text{mm}$) on a non-hydrophobic radome can add several $\text{dB}$ of two-way attenuation at C/X-band and bias dual-pol $Z_{DR}$.

---

### B-7 · HF / Ionospheric & Ocean-Current (HF Surface-Wave) Radar
*Covers: Coastal HF surface-wave Bragg scattering for ocean currents (3–30 MHz), radial-to-vector synthesis, and high-latitude HF ionospheric plasma-convection radar (SuperDARN).*

- **Primary verified references:**
  - **NOAA IOOS High-Frequency Radar Program** — U.S. coastal surface-current network physics, search-and-rescue, and spill-response applications: https://ioos.noaa.gov/project/hf-radar/ *(HTTP 200)*
  - **IOOS National HF Radar Network (HFRNet)** — live operational radial/total ocean-current portal and station metadata: https://hfradar.ioos.us/hfrnet/ *(HTTP 200)*
  - **Barrick (1972)** — *First-Order Theory and Analysis of MF/HF/VHF Scatter from the Sea*, *IEEE TAP* 20(1):2–10 (foundational Bragg-peak derivation): https://doi.org/10.1109/TAP.1972.1140123 *(DOI → IEEE Xplore)*
  - **Virginia Tech SuperDARN** & **NOAA Space Weather Prediction Center (SWPC)** — HF ionospheric refraction and F-region plasma convection sounding: https://vt.superdarn.org/ *(HTTP 200)*; https://www.spaceweather.gov/ *(HTTP 200)*
  - **Radartutorial** — OTH / HF Propagation (`wa51`: https://www.radartutorial.eu/07.waves/en/wa51.en.html) and Bragg Scattering (`wa52`: https://www.radartutorial.eu/07.waves/en/wa52.en.html) *(both HTTP 200)*
- **Units & conventions:** Ocean surface currents in $\text{cm\,s}^{-1}$; deep-water Bragg wave speed $v_B = \sqrt{g\lambda_r/(4\pi)}$ giving baseline Bragg Doppler $f_B = \pm\sqrt{g f_0/(\pi c)}$ ($\text{Hz}$); current velocity shifts both $\pm f_B$ peaks by $\Delta f = 2 v_r / \lambda_r$; ionospheric virtual height in $\text{km}$ and plasma drift in $\text{m\,s}^{-1}$.
- **Misconceptions to address:**
  1. *HF ocean radar measures bulk water column flow:* Surface-wave Bragg scatter probes only the top $\sim \lambda_w / (4\pi)$ (roughly $0.5\text{–}2\;\text{m}$) of the ocean surface, where wind-driven Ekman shear differs from deeper ADCP currents.
  2. *One coastal radar yields 2D current vectors:* Each site measures only the radial component along its look angle; at least two stations with favorable geometric dilution of precision (GDOP, crossing angles away from $0^\circ/180^\circ$) are needed to reconstruct 2D $(u,v)$ vectors.

---

### B-9 · Extended Radar History & Instrument Case Studies
*Covers: Technical evolution from 1904 collision-avoidance concepts through microwave cavity magnetrons, the MIT Radiation Laboratory, civil ATC Mode S, Mount Fuji/NEXRAD meteorology, Seasat digital SAR, and planetary/atmospheric observatories.*

- **Primary verified references:**
  - **MIT Lincoln Laboratory** — *MIT Radiation Laboratory History* (1940–1945 civil-led microwave engineering, 28-volume Rad Lab Series legacy): https://www.ll.mit.edu/about/history/mit-radiation-laboratory *(HTTP 200)*
  - **IEEE Engineering and Technology History Wiki (ETHW) Milestones** *(all HTTP 200)*:
    - *Radar Predecessor (Hülsmeyer Telemobiloscope), 1904*: https://ethw.org/Milestones:Radar_Predecessor,_1904
    - *Development of the Cavity Magnetron, 1939–1941*: https://ethw.org/Milestones:Development_of_the_Cavity_Magnetron,_1939-1941
    - *MIT Radiation Laboratory, 1940–1945*: https://ethw.org/Milestones:MIT_Radiation_Laboratory,_1940-1945
    - *Detection of Radar Signals Reflected from the Moon (Project Diana), 1946*: https://ethw.org/Milestones:Detection_of_Radar_Signals_Reflected_from_the_Moon,_1946
    - *NAIC/Arecibo Radiotelescope, 1963*: https://ethw.org/Milestones:NAIC/Arecibo_Radiotelescope,_1963
    - *Mount Fuji Weather Radar System, 1964*: https://ethw.org/Milestones:Mount_Fuji_Radar_System,_1964
    - *Mode S Air Traffic Control Radar Beacon System, 1969–1995*: https://ethw.org/Milestones:Mode_S_Air_Traffic_Control_Radar_Beacon_System,_1969-1995
    - *First Digitally Processed Image from a Spaceborne SAR (Seasat), 1978*: https://ethw.org/Milestones:First_Digitally_Processed_Image_from_a_Spaceborne_Synthetic_Aperture_Radar,_1978
  - **NOAA NWS Historical Timeline** (WSR-57 → WSR-88D NEXRAD → Dual-Pol transition): https://www.weather.gov/timeline *(HTTP 200)*
  - **Smithsonian National Air and Space Museum** (aviation/space sensing collections portal): https://airandspace.si.edu/ *(HTTP 200)*
  - **Radartutorial History Index (`hi03`)**: https://www.radartutorial.eu/04.history/en/hi03.en.html *(HTTP 200)*
- **Conventions & framing:** Present historical systems by their physical bottleneck solved (wavelength shrinkage from metric HF/VHF to centimetric S/X-band via the cavity magnetron; analog-to-digital matched filtering on Seasat; coherent Doppler & dual-pol in meteorology) rather than military tactics.
- **Misconceptions to address:**
  1. *"Single inventor" myth:* Radar emerged independently across multiple nations (Hülsmeyer 1904, NRL Taylor/Young 1922, Watson-Watt/Chain Home 1935–1938, Randall/Boot cavity magnetron 1940, MIT Rad Lab 1940–1945).
  2. *Digital SAR started with modern satellites:* Early spaceborne SAR (Seasat, 1978) initially relied heavily on optical film correlators before JPL/MDA demonstrated digital SAR image formation.

---

### B-10 · Planetary & Atmospheric Science Radars (MST, ISR, RASS, Cloud, Planetary)
*Covers: Clear-air MST and incoherent-scatter geospace radars, Radio Acoustic Sounding Systems (RASS) for virtual temperature, 94 GHz spaceborne cloud radar, and delay–Doppler planetary radar astronomy.*

- **Primary verified references:**
  - **MIT Haystack Observatory** — *Millstone Hill Incoherent Scatter Radar* & *Geospace Portal* (UHF 440 MHz ionospheric plasma diagnostics): https://www.haystack.mit.edu/about/haystack-telescopes-and-facilities/millstone-hill-incoherent-scatter-radar/ *(HTTP 200)*; https://www.haystack.mit.edu/geospace/ *(HTTP 200)*
  - **AMISR / PFISR (SRI International)** & **EISCAT** & **Jicamarca Radio Observatory (IGP)** — phased-array UHF and equatorial VHF MST/ISR facilities: https://amisr.com/amisr/ *(HTTP 200)*; https://eiscat.se/ *(HTTP 200)*; https://www.igp.gob.pe/observatorios/radio-observatorio-jicamarca/ *(HTTP 200)*
  - **IEEE ETHW Milestone** — *The MU (Middle and Upper Atmosphere) Radar, 1984* (46.5 MHz active phased-array MST landmark): https://ethw.org/Milestones:The_MU_%28Middle_and_Upper_atmosphere%29_radar,_1984 *(HTTP 200)*
  - **NOAA PSL Wind Profilers** & **NCAR/EOL PSL RASS Technical Description PDF** — UHF/VHF clear-air Doppler beam swinging and acoustic-Bragg RASS virtual temperature profiling: https://psl.noaa.gov/data/obs/instruments/WindProfilerDescription.html *(HTTP 200)*; https://data.eol.ucar.edu/ramp_files/originals/2024/BDBX-CACP-WZ11/PSL_RASS_description.pdf *(HTTP 200)*
  - **NASA CloudSat / Cloud Profiling Radar (CPR)** — 94 GHz W-band ($\lambda \approx 3.2\;\text{mm}$) spaceborne cloud vertical-structure radar: https://earth.gsfc.nasa.gov/climate/missions/cloudsat *(HTTP 200)*; Data Processing Center https://www.cloudsat.cira.colostate.edu/ *(HTTP 200)*
  - **NASA JPL Asteroid Radar Research (Goldstone Solar System Radar, GSSR)** — 70 m DSS-14 X-band ($8.56\;\text{GHz}$) delay–Doppler planetary and NEA imaging: https://echo.jpl.nasa.gov/ *(HTTP 200)*
  - **Radartutorial Cloud Radar (`wr08`)**: https://www.radartutorial.eu/15.weather/en/wr08.en.html *(HTTP 200)*
- **Units & conventions:** RASS Bragg matching sets acoustic wavelength $\lambda_a = \lambda_r / 2$ to infer virtual temperature $T_v$ ($\text{K}$ or $^\circ\text{C}$) via speed of sound $c_a = 20.047\sqrt{T_v}\;\text{m\,s}^{-1}$; CloudSat CPR sensitivity down to $\sim -30\;\text{dBZ}$; planetary radar delay ($\mu\text{s}$), Doppler limb-to-limb bandwidth $B = 4\pi D \cos\delta / (\lambda P)$ ($\text{Hz}$), and circular polarization ratio $\mu_C = \text{SC}/\text{OC}$ (surface roughness diagnostic).
- **Misconceptions to address:**
  1. *Planetary delay–Doppler images are optical photographs:* Delay–Doppler maps are range vs. line-of-sight velocity projections that suffer north–south hemispheric ambiguity unless resolved over multiple viewing aspects or interferometry.
  2. *94 GHz cloud radars replace S-band precipitation radars:* At W-band ($\lambda = 3.2\;\text{mm}$), non-Rayleigh Mie effects and heavy liquid-water attenuation rapidly extinguish the beam in moderate-to-heavy rain; W-band complements S/C-band by detecting tiny non-precipitating cloud droplets.
  3. *RASS measures true kinetic air temperature directly:* Sound speed depends on virtual temperature $T_v$ (incorporating humidity) and is shifted by vertical air motion $w$, so vertical wind from the co-located profiler must be subtracted.

---

### B-11 · Human-Presence / Vital-Sign mmWave Sensing (with Privacy & Ethics Module)
*Covers: Non-contact 60/77 GHz FMCW/CW respiration and cardiac micro-displacement sensing, motion-artifact rejection, FCC Part 15.255 rules, and explicit privacy/consent/ethics governance.*

- **Primary verified references:**
  - **eCFR 47 CFR § 15.255** — *Operation within the band 57–71 GHz* (unlicensed short-range field disturbance sensor EIRP, duty-cycle, and in-cabin/indoor compliance limits): https://www.ecfr.gov/current/title-47/chapter-I/subchapter-A/part-15/subpart-C/subject-group-ECFR2f2e5828339709e/section-15.255 *(HTTP 200)*
  - **NIST Dynamic RCS Calibration Target** & **NIST Close-Range JCAS RCS** — reproducible metrology phantoms for physiological micro-motion and indoor mmWave sensing: https://www.nist.gov/publications/simulation-and-analysis-dynamic-calibration-target-through-wall-and-through-rubble *(HTTP 200)*; https://www.nist.gov/publications/effective-radar-cross-section-close-range-joint-communication-and-sensing-applications *(HTTP 200)*
  - **Open-access technical literature:**
    - *Detection of Vital Signs Based on Millimeter Wave Radar* (PMC open-access review of phase unwrapping, clutter removal, and heart/breathing separation): https://pmc.ncbi.nlm.nih.gov/articles/PMC12317012/ *(HTTP 200)*
    - *Comprehensive mm-Wave FMCW Radar Dataset for Vital Sign Monitoring* (arXiv:2405.12659 — reproducible evaluation under posture/motion extremes): https://arxiv.org/abs/2405.12659 *(HTTP 200)*
  - **Privacy & Ethics Governance:**
    - **NIST Privacy Framework** (Identify, Govern, Control, Communicate, Protect — operationalizing data minimization, notice, and consent for ambient RF sensors): https://www.nist.gov/privacy-framework *(HTTP 200)*
    - **IEEE Ethically Aligned Design (v2)** (human rights, transparency, accountability for autonomous/ambient sensing systems): https://standards.ieee.org/wp-content/uploads/import/documents/other/ead_v2.pdf *(HTTP 200)*
- **Units & conventions:** Typical chest-wall displacement amplitudes: respiration $4\text{–}12\;\text{mm}$ ($0.1\text{–}0.5\;\text{Hz}$, $6\text{–}30\;\text{breaths\,min}^{-1}$) vs. cardiac ballistocardiogram $0.2\text{–}0.5\;\text{mm}$ ($0.8\text{–}2.0\;\text{Hz}$, $48\text{–}120\;\text{bpm}$); at $60\;\text{GHz}$ ($\lambda = 5\;\text{mm}$), a $0.5\;\text{mm}$ cardiac motion produces $\Delta\phi = 4\pi(0.5)/5 \approx 1.26\;\text{rad}$ ($72^\circ$) phase swing.
- **Misconceptions to address:**
  1. *"Range resolution must be sub-millimeter to measure heartbeat":* Range bin width is $\sim 4\text{–}10\;\text{cm}$, yet phase across slow time within a single range bin resolves sub-millimeter displacements ($\Delta\phi = 4\pi\Delta R/\lambda$), provided static clutter DC offset is accurately calibrated before arctangent demodulation.
  2. *"No camera means no privacy risk":* Ambient mmWave radar still reveals sensitive health state (apnea, arrhythmias, sleep patterns), occupancy schedules, and even biometric gait/breathing signatures without visual cues; ethical deployment requires clear disclosure, informed consent, edge-only processing/data minimization, and clinical-validation disclaimers (distinguishing wellness sensors from FDA-cleared medical devices).
  3. *Harmonic confusion:* The 2nd–4th harmonics of strong respiration ($4\text{–}12\;\text{mm}$) frequently overlap the weak cardiac fundamental ($0.2\text{–}0.5\;\text{mm}$) and cause false heart-rate locks unless suppressed via harmonic-aware filtering.
