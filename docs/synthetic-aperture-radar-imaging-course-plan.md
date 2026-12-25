# Synthetic Aperture Radar (SAR) & Radar Imaging course plan

Course ID `synthetic-aperture-radar-imaging` · Batch 15 · Plan date 9 December 2026 · Author: Claude (curriculum architecture and implementation) · Visual direction: [Batch 15 visual design](batch-15/visual-design.md) by Gemini, adapted as recorded under [Labs](#labs).

## Audience and scope

**Audience.** STEM professionals, including software engineers and GIS analysts, who want to form, read and use civilian synthetic aperture radar (SAR) images of Earth. The course starts from generic radar and reaches the level needed to choose a Sentinel-1 product, explain what a pixel measures, correct it for terrain, and defend a flood-extent or ground-motion claim with stated uncertainty.

**Entry skills (Required preparation).** Learners should be able to:

- explain how a pulse echo measures distance from round-trip delay, and what bandwidth does for range resolution (Radar `pulse-echo`, `sampling-pulse-compression`);
- read a complex number as an amplitude and a phase, and add two complex numbers as arrows (Radar `iq-phasors-spectra`, RF `waves-and-phase`);
- use sine, cosine and right-triangle geometry with angles in degrees;
- convert a power ratio to decibels and back;
- read a line graph, a histogram and a raster image with a colour bar.

**Optional refreshers (Batch 15 preflight).** Radar `iq-phasors-spectra`, DSP `a-spectrum-from-a-short-record`, RF `waves-and-phase`, Coordinate Systems `coordinates-and-frames`, GIS `gis-from-globe-to-coordinate-grid`, Computer Vision `sampling-and-quantization`. Every route was resolved against the registered catalog on 9 December 2026. Integration owns the registry-level prerequisite links. Lessons link refreshers at first use through `relevance`.

**Depth.** Applied. Unit openings match Radar `what-is-radar`. Practice lessons match Radar `pulse-echo`: three or four dense concepts, formulas with every symbol named, worked numbers with units and stated assumptions, and a misconception question.

**Boundary with Radar.** Radar keeps general radar engineering and its overview lessons `sar-coherent-imaging`, `sar-earth-observation`, `spaceborne-sar-polarimetry-products` and `insar-phase-and-deformation`. This course does not re-teach echoes, pulse compression, Doppler or I/Q sampling. It refreshes them in one sentence at first use and links the Radar lesson. It extends those overviews into side-looking geometry, aperture synthesis, products, calibration, terrain correction, speckle statistics, polarimetry, interferometry, time series and applications.

**Civilian scope.** Earth observation only: hydrology, agriculture, forestry, cryosphere, geology, natural hazards, infrastructure stability and land cover. No lesson, lab, example or exercise addresses military, targeting or surveillance uses. The [excluded topics](#excluded-topics) list titles only.

**Input defaults applied.**

| Field | Value used |
| --- | --- |
| Course area | Synthetic Aperture Radar & Radar Imaging (assigned) |
| Audience | Brief default (STEM professionals), narrowed to Earth-observation users |
| Scope and emphasis | Assignment brief: aperture synthesis through InSAR time series and applications, with a progressive Sentinel-1 case |
| Provided sources | None. Public ESA, NASA, USGS, Copernicus and ASF sources were researched |
| Exclusions | Military, targeting and surveillance uses, by title only |
| Course ID | `synthetic-aperture-radar-imaging` (reserved in the roadmap) |
| Review checkpoint | `no` |
| Units | SI, international English, angles in degrees with radians where phase is computed |

**Study-time basis.** Readings 5–7 minutes, practice lessons 12–18 minutes, labs 5 minutes extra, unit assessments 8 minutes, capstone 90 minutes. The overview total is computed from lesson minutes plus assessments and the capstone.

## Preparation by stage

| Skill or concept | First lesson that uses it | Earlier lesson, introductory bridge, or linked refresher |
| --- | --- | --- |
| Round-trip delay gives range, \(R = c\tau/2\) | `why-image-with-radar` | Entry skill · refresher [Radar `pulse-echo`](#course/radar/pulse-echo) |
| A complex sample has amplitude and phase | `complex-pixels-amplitude-phase` (bridge) | Taught in the bridge · refresher [Radar `iq-phasors-spectra`](#course/radar/iq-phasors-spectra) |
| Wavelength and phase of a wave | `complex-pixels-amplitude-phase` | Refresher [RF `waves-and-phase`](#course/rf-electromagnetic-engineering/waves-and-phase) |
| Bandwidth sets range resolution, \(c/2B\) | `range-resolution-and-sampling` | Refreshed in the lesson · [Radar `sampling-pulse-compression`](#course/radar/sampling-pulse-compression) |
| Pixel spacing versus resolution, sampling | `range-resolution-and-sampling` | Taught in the lesson · refresher [Computer Vision `sampling-and-quantization`](#course/computer-vision-image-processing/sampling-and-quantization) |
| Beamwidth \(\approx \lambda/L\) of an aperture | `why-a-real-antenna-blurs` | Taught in the reading (one sentence and figure) |
| Doppler shift from closing speed | `phase-history-and-doppler` | Refreshed in the lesson · [Radar `doppler-prf-tradeoff`](#course/radar/doppler-prf-tradeoff) |
| A spectrum from a finite record | `image-formation-and-focusing` | Refresher [DSP `a-spectrum-from-a-short-record`](#course/digital-signal-processing/a-spectrum-from-a-short-record) |
| Decibels for power ratios | `sigma-beta-gamma-and-decibels` | Entry skill, refreshed in the lesson |
| Histogram, mean and standard deviation | `speckle-statistics` | Taught in `why-sar-images-sparkle` and the lesson |
| Map coordinates, datums and elevation models | `geocoding-and-terrain-correction` | Refreshers [GIS `gis-from-globe-to-coordinate-grid`](#course/gis/gis-from-globe-to-coordinate-grid), [Coordinate Systems `coordinates-and-frames`](#course/coordinate-systems-transformations/coordinates-and-frames) |
| Complex conjugate product gives a phase difference | `interferogram-phase-and-wrapping` | Taught in `complex-pixels-amplitude-phase` and `two-looks-at-the-same-ground` |
| Projecting a vector onto a direction (dot product) | `unwrapping-and-line-of-sight` | Taught in `from-phase-to-motion` |
| Fitting a straight line to a time series | `persistent-scatterers-and-time-series` | Taught in the lesson with a worked two-point and least-squares example |

## Sources

Inspection status follows the Batch 15 convention. **Inspected 2026-12-09** means the author fetched and read the cited passage during this plan. **Identified, not inspected** means a standard reference whose table of contents or citation is known but whose pages were not read in this pass; lessons cite these only for general orientation and never for a specific number.

### Inspected authoritative sources

| # | Citation | URL | Accessed | Topics supported |
| --- | --- | --- | --- | --- |
| S1 | ESA SentiWiki · Sentinel-1 Mission (orbit, C-SAR instrument, acquisition modes, sub-swath angles) | https://sentiwiki.copernicus.eu/web/s1-mission | 2026-12-09 | 693 km altitude, 98.18° inclination, 12-day repeat, 175 orbits per cycle, 5.405 GHz (~5.55 cm), 0–100 MHz bandwidth, 12.3 m × 0.821 m antenna, SM 80 km / IW 250 km / EW 410 km swaths, IW incidence 29.1°–46.0°, NESZ −22 dB, Sentinel-1B end, 1C launch 5 Dec 2024, 1D launch 4 Nov 2025 |
| S2 | ESA SentiWiki · Sentinel-1 Products (naming convention, resolution and pixel-spacing tables, relative-orbit formula) | https://sentiwiki.copernicus.eu/web/s1-products | 2026-12-09 | Product name fields, CRC-16 product ID, IW SLC 2.7–3.5 m × 22 m resolution and 2.3 m × 14.1 m spacing, IW GRDH 20 × 22 m resolution, 10 × 10 m spacing, 5 × 1 looks, ENL 4.4, IW GRDH per-sub-swath look bandwidths 14.1/12.1/10.7 MHz, relative orbit = mod(absolute − 73, 175) + 1 for S1A |
| S3 | ESA SentiWiki · Sentinel-1 Processing (Level-1 algorithms) | https://sentiwiki.copernicus.eu/web/s1-processing | 2026-12-09 | Calibration vectors annotated in every product to convert intensity to σ⁰ or γ⁰, thermal-noise removal, TOPS de-burst and merge |
| S4 | European Commission · Legal notice on the use of Copernicus Sentinel Data and Service Information | https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice | 2026-12-09 | Free, full and open access; required notices “Copernicus Sentinel data [Year]” and “Contains modified Copernicus Sentinel data [Year]” |
| S5 | Copernicus Emergency Management Service · Activation EMSR664, Flood in Italy (activation API record) | https://mapping.emergency.copernicus.eu/activations/EMSR664/ | 2026-12-09 | Event 16 May 2023, activation 16 May 2023 14:33 UTC, Emilia-Romagna, earlier flood on 2 May 2023, eight areas of interest including Forlì |
| S6 | Alaska Satellite Facility · Search API records for Sentinel-1A relative orbit 117, frame 143 | https://api.daac.asf.alaska.edu/services/search/param?platform=SENTINEL-1&processingLevel=GRD_HD&beamMode=IW&relativeOrbit=117&intersectsWith=POINT(12.0%2044.4)&start=2023-04-20T00:00:00Z&end=2023-06-10T00:00:00Z&output=geojson | 2026-12-09 | Product IDs, absolute orbits, datatakes, ascending direction, VV+VH, footprint 43.94°–45.84° N, 9.89°–13.56° E, IPF 003.61 ([case record](#sentinel-1-case-record)) |
| S7 | Alaska Satellite Facility · HyP3 RTC Product Guide | https://hyp3-docs.asf.alaska.edu/guides/rtc_product_guide/ | 2026-12-09 | γ⁰ versus σ⁰ normalisation, power, amplitude and dB scales, layover–shadow mask with No Data pixels, thresholding surface water without a universal threshold |
| S8 | Alaska Satellite Facility · HyP3 InSAR Product Guide | https://hyp3-docs.asf.alaska.edu/guides/insar_product_guide/ | 2026-12-09 | Sign conventions (unwrapped phase negative toward the sensor, LOS displacement positive toward the sensor, vertical positive uplift), coherence 0–1, wrapped phase −π to π, reference point at highest coherence, perpendicular and temporal baselines, critical baseline about 5 km for Sentinel-1, vegetation decorrelation, LOS-only sensitivity, atmospheric, DEM and orbit errors |
| S9 | NASA Earthdata · What is Synthetic Aperture Radar? | https://www.earthdata.nasa.gov/learn/earth-observation-data-basics/sar | 2026-12-09 | Band table (X, C, S, L, P wavelengths and uses), surface, volume and double-bounce sensitivity by polarisation, speckle reduced by multilooking, look and incidence angle definitions |
| S10 | NASA Science · NISAR, Get to know SAR | https://science.nasa.gov/mission/nisar/get-to-know-sar/ | 2026-12-09 | Phase history focusing, azimuth resolution approaching half the antenna length, NISAR 24 cm L-band and 9.4 cm S-band, ~240 km swath |
| S11 | Flores-Anderson, A. I., Herndon, K. E., Thapa, R. B., Cherrington, E. (eds.) (2019). *The SAR Handbook: Comprehensive Methodologies for Forest Monitoring and Biomass Estimation*. NASA SERVIR. Chapter 2 (Meyer, F.), pp. 21–43. doi:10.25966/nr2c-s697 | https://doi.org/10.25966/nr2c-s697 | 2026-12-09 | Ch. 2 §2.1.4 foreshortening, layover (θ < α) and shadow, §2.1.5 speckle, Table 2.1 speckle filters, §2.2.1 dielectric properties and penetration, §2.2.2 roughness criterion \(h > \lambda/(32\cos\theta_i)\), §2.4 data types, §2.6 geocoding, RTC, InSAR and change detection; Ch. 3–5 forest applications |
| S12 | Moreira, A., Prats-Iraola, P., Younis, M., Krieger, G., Hajnsek, I., Papathanassiou, K. P. (2013). A tutorial on synthetic aperture radar. *IEEE Geoscience and Remote Sensing Magazine* 1(1), 6–43. doi:10.1109/MGRS.2013.2248301 | https://elib.dlr.de/82313/1/SAR-Tutorial-March-2013.pdf | 2026-12-09 | §II slant-range resolution \(c/2B\), azimuth resolution, PRF ≥ Doppler bandwidth \(2v/d_a\), imaging modes, speckle as multiplicative and multilook; §III scattering matrix, reciprocity, decompositions; §IV across-track interferometry, critical baseline and height of ambiguity, differential InSAR, coherence, multilooked phase noise; §V–VI PS and SBAS concepts, wide-swath trade-offs |
| S13 | USGS Volcano Hazards Program · InSAR—satellite-based technique captures overall deformation “picture” | https://www.usgs.gov/programs/VHP/insar-satellite-based-technique-captures-overall-deformation-picture | 2026-12-09 | Amplitude and phase, motion toward or away from the satellite, South Sister uplift example (1995–2001) |
| S14 | Copernicus Land Monitoring Service · European Ground Motion Service (EGMS) explorer | https://egms.land.copernicus.eu/ | 2026-12-09 | Public Europe-wide Sentinel-1 ground-motion products used as a time-series reference |
| S15 | ESA · InSAR Principles: Guidelines for SAR Interferometry Processing and Interpretation (TM-19), Ferretti, A., Monti-Guarnieri, A., Prati, C., Rocca, F., Massonnet, D. (2007) | https://www.esa.int/About_Us/ESA_Publications/InSAR_Principles_Guidelines_for_SAR_Interferometry_Processing_and_Interpretation_br_ESA_TM-19 | 2026-12-09 (landing page only) | Publication identity and scope. Chapter text not inspected; lessons cite it for orientation only |

### Identified, not inspected

| # | Citation | Use in this course |
| --- | --- | --- |
| R1 | Cumming, I. G., Wong, F. H. (2005). *Digital Processing of Synthetic Aperture Radar Data*. Artech House. | Scope map B table of contents; further study for range-Doppler and chirp-scaling processors |
| R2 | Woodhouse, I. H. (2006). *Introduction to Microwave Remote Sensing*. CRC Press. | Further study for scattering and roughness |
| R3 | Richards, J. A. (2009). *Remote Sensing with Imaging Radar*. Springer. | Further study for speckle statistics and polarimetry |
| R4 | Lee, J.-S., Pottier, E. (2009). *Polarimetric Radar Imaging: From Basics to Applications*. CRC Press. | Further study for H/A/α and model-based decompositions |
| R5 | Hanssen, R. F. (2001). *Radar Interferometry: Data Interpretation and Error Analysis*. Kluwer. | Further study for InSAR error budgets |
| R6 | Rodriguez, E., Martin, J. M. (1992). Theory and design of interferometric synthetic aperture radars. *IEE Proceedings F* 139(2), 147–159. | Origin of the multilooked phase-noise approximation used in the coherence lab (Gemini design §8 witness); flagged as an approximation in the lab |
| R7 | Small, D. (2011). Flattening gamma: radiometric terrain correction for SAR imagery. *IEEE TGRS* 49(8), 3081–3093. | Cited by S11 for RTC; further study |

The numbers taught as facts trace to S1–S14. Standard textbook relations that the inspected sources state (\(c/2B\), \(L_a/2\), \(\lambda/2\) per fringe, λ/(32 cos θ) roughness, critical baseline, height of ambiguity, speckle reduction by multilooking) are cited to S9–S12. The \(1/\sqrt{L}\) speckle contrast and the multilooked phase-noise formula are stated as model results with the condition under which they hold, cited to S12 §II and §IV and R3/R6 as identified further reading.

## Sentinel-1 case record

The progressive case follows the May 2023 Emilia-Romagna floods (Copernicus EMS activation EMSR664) through one Sentinel-1A ascending track. All four products were confirmed in the ASF search API on 9 December 2026 (S6). The data are free, full and open under S4. Any figure or table derived from them carries “Contains modified Copernicus Sentinel data 2023”. Downloading from ASF requires a free NASA Earthdata login. Public browse images are reachable through ASF Vertex and the Copernicus Browser.

| Role | Product ID | Start (UTC) | Absolute orbit | Relative orbit | Datatake (hex) | Polarisation | Direction |
| --- | --- | --- | ---: | ---: | --- | --- | --- |
| Pre-event GRD | `S1A_IW_GRDH_1SDV_20230429T170653_20230429T170718_048314_05CF81_FDF6` | 2023-04-29 17:06:53 | 48314 | 117 | 05CF81 | VV+VH | Ascending |
| Post-event GRD | `S1A_IW_GRDH_1SDV_20230523T170654_20230523T170719_048664_05DA5B_0063` | 2023-05-23 17:06:54 | 48664 | 117 | 05DA5B | VV+VH | Ascending |
| Pre-event SLC | `S1A_IW_SLC__1SDV_20230429T170652_20230429T170719_048314_05CF81_BECB` | 2023-04-29 17:06:52 | 48314 | 117 | 05CF81 | VV+VH | Ascending |
| Post-event SLC | `S1A_IW_SLC__1SDV_20230523T170653_20230523T170720_048664_05DA5B_80A6` | 2023-05-23 17:06:53 | 48664 | 117 | 05DA5B | VV+VH | Ascending |

Footprint (frame 143): latitude 43.94°–45.84° N, longitude 9.89°–13.56° E, which contains the EMSR664 areas of interest around Forlì, Lugo and Ravenna. Processor (IPF) 003.61. Between the two dates the absolute orbit advances by 350 = 2 × 175, so the pair spans exactly two 12-day cycles (24 days). Sentinel-1B had stopped delivering data in December 2021, so a single satellite gave 12-day repeats on this track in 2023 (S1).

**Real and synthetic material.** The course includes two original Alaska Satellite Facility Sentinel-1 browse JPEGs for scene orientation, credited as modified Copernicus Sentinel data 2023. They have unspecified display scaling and channel composition, so quantitative conclusions use calibrated measurement products. The interactive rasters are labelled **synthetic teaching scenes** with backscatter values chosen to be typical of the classes described in S7, S9 and S11. The April-to-May pair spans both May floods. The capstone offers the same-track 11 May acquisition as a sensitivity check and asks learners to account for residual water from the first event. Learners reproduce the real analysis themselves in the capstone.

## Coverage map

Two independent curriculum scope maps were built from inspected tables of contents: **Map A**, the NASA SAR Handbook Chapter 2 (S11) for an applied Earth-observation sequence; **Map B**, the Moreira et al. tutorial (S12) sections I–VI, cross-checked with the Cumming & Wong table of contents (R1, identified) for the image-formation sequence. Product and mission rows come from S1–S3, S7 and S8.

| Topic | Reference | Destination |
| --- | --- | --- |
| Why imaging radar, side-looking airborne radar | A §2.1.1–2.1.2 · B §I | `why-image-with-radar` |
| Complex amplitude and phase of a pixel | A §2.4.2 · B §II | `complex-pixels-amplitude-phase` |
| Slant range, ground range, look and incidence angles | A §2.1.4 · S9 | `side-looking-geometry` |
| Range resolution from bandwidth, ground projection, pixel spacing | B §II · S2 | `range-resolution-and-sampling` |
| Real-aperture azimuth resolution | B §II eq. (1)–(2) | `why-a-real-antenna-blurs` |
| Synthetic aperture, phase history, Doppler bandwidth | A §2.1.3 · B §II · S10 | `phase-history-and-doppler` |
| Azimuth resolution \(L_a/2\), PRF and swath trade-off | B §II eq. (9) | `azimuth-resolution-and-prf` |
| Range compression, range migration, azimuth compression, focusing algorithms | B §II · R1 chs 3–7 | `image-formation-and-focusing` |
| Motion errors and autofocus | B §II · R1 | `image-formation-and-focusing` (concept); deferred detail |
| Stripmap, ScanSAR/TOPS, spotlight | B §II Fig. 6 · S1 | `choosing-an-imaging-mode`, `stripmap-spotlight-wide-swath` |
| Raw, SLC, detected, polarimetric and higher-level products | A §2.4 · S2 · S3 | `slc-grd-products-and-metadata` |
| Free and open data policy | A §2.5.1 · S4 | `slc-grd-products-and-metadata`, `flood-mapping-with-sentinel-1` |
| Dielectric properties and penetration | A §2.2.1 · S9 | `what-controls-backscatter`, `roughness-dielectric-and-wavelength` |
| Surface roughness criterion | A §2.2.2 eq. (2.8) | `roughness-dielectric-and-wavelength` |
| Wavelength bands and their uses | A §2.3.1 · S9 | `roughness-dielectric-and-wavelength` |
| Scattering matrix, reciprocity, Pauli decomposition | B §III.A–B | `polarization-and-scattering-mechanisms` |
| Entropy/alpha and model-based decompositions | B §III.B · R4 | deferred (specialist inversion; see Future candidates) |
| Radiometric calibration, σ⁰, β⁰, γ⁰, noise floor | S3 · S7 · S1 | `sigma-beta-gamma-and-decibels` |
| Speckle origin | A §2.1.5 · B §II | `why-sar-images-sparkle` |
| Speckle statistics, ENL | B §II · S2 · R3 | `speckle-statistics` |
| Multilooking and speckle filters | A §2.1.5 Table 2.1 · B §II | `multilook-and-speckle-filters` |
| Foreshortening, layover, shadow | A §2.1.4 · S7 | `when-mountains-lean`, `foreshortening-layover-shadow` |
| Geocoding and radiometric terrain correction | A §2.6.1 · S7 · R7 | `geocoding-and-terrain-correction` |
| Product uncertainty and quality flags | S1 · S2 · S7 · S8 | `calibration-and-product-uncertainty` |
| Across-track interferometry, interferogram formation | B §IV.A · A §2.6.2 · S8 | `two-looks-at-the-same-ground`, `interferogram-phase-and-wrapping` |
| Phase wrapping and sign conventions | S8 · B §IV | `interferogram-phase-and-wrapping` |
| Coherence and decorrelation sources | B §V.A · S8 | `coherence-and-decorrelation` |
| Baselines, critical baseline, height of ambiguity, DEM generation | B §IV.A eq. (32) · S8 | `baselines-and-topography` |
| Differential InSAR and deformation | B §IV.B · S8 · S13 | `from-phase-to-motion`, `unwrapping-and-line-of-sight` |
| Phase unwrapping, reference point | S8 · B §IV | `unwrapping-and-line-of-sight` |
| Repeat-pass atmosphere, orbit and DEM errors | S8 | `repeat-pass-and-atmosphere` |
| Persistent scatterers, small-baseline stacks, time series | B §V.B · S14 · S15 | `persistent-scatterers-and-time-series` |
| Change detection with SAR | A §2.6.3 · S7 | `flood-mapping-with-sentinel-1` |
| Flood mapping | S5 · S7 · S9 | `flood-mapping-with-sentinel-1` |
| Forest monitoring and biomass | A Ch. 3–5 · S9 | `forests-agriculture-and-land-cover` |
| Agriculture and land cover | S7 · S9 | `forests-agriculture-and-land-cover` |
| Sea ice, glaciers and offset tracking | S8 Table 1 · S9 | `ice-geology-and-coastal-change` |
| Geology, landslides and volcanoes | S9 · S13 | `ice-geology-and-coastal-change` |
| Earthquakes, damage and infrastructure stability | S8 · S13 · S14 | `disasters-and-infrastructure` |
| SAR and optical complementarity | S9 · A Ch. 1 | `matching-sar-to-the-question`, `sar-and-optical-together` |
| SAR tomography and Pol-InSAR | B §V | deferred (research topic beyond Applied depth) |
| Bistatic and multistatic SAR, digital beamforming, MIMO SAR | B §VI | deferred (instrument design; Radar covers beamforming and MIMO) |
| Along-track interferometry for moving objects | S8 Table 1 · B §IV | excluded (see Excluded topics) |
| Ocean wind and wave products (Level-2 OCN) | S1 | deferred (oceanography extension) |
| Ionospheric correction at L-band | B §III · Radar `spaceborne-sar-polarimetry-products` | deferred (mention only in `repeat-pass-and-atmosphere`) |

## Outline

Four groups, nine units, 36 lessons, nine unit assessments and one capstone. Each unit opens with an explanation-only reading (`intro: true`, no questions, examples, lab or check). One bridge (`complex-pixels-amplitude-phase`) is also explanation-only. The first practice lesson of every unit lists the opening reading in `prerequisites`. All prerequisites point backward.

### Group 1 · `image-formation` — How a radar makes an image

Build an image from echoes: geometry, resolution in both directions, and the products that come out.

**Unit `side-looking-radar` — Seeing with a side-looking radar** (assessment `side-looking-review`)

1. `why-image-with-radar` · *Why image Earth with radar?* · **Reading.** Opening problem: a cloud-covered flood plain at night that optical satellites cannot see. Concepts: active sensing brings its own illumination; side-looking so near and far echoes arrive at different times; two image directions, azimuth along the track and range across it; a pixel stores a complex number. First-use terms: SAR, active sensor, azimuth, range, swath. Prerequisites: entry skills. Figure `why-image-with-radar` (side-looking geometry).
2. `complex-pixels-amplitude-phase` · *A pixel is a complex number* · **Bridge (explanation-only).** Opening problem: two pixels with the same brightness but different phase. Concepts: amplitude, intensity \(|s|^2\), phase as a place in the cycle; two-way phase \(\phi = -4\pi R/\lambda\) modulo 2π; why phase alone in one image looks random but phase differences carry distance. First-use terms: complex amplitude, intensity, phase, wavelength. Prerequisites: `why-image-with-radar`. Figure `complex-pixels-amplitude-phase` (phasor sum).
3. `side-looking-geometry` · *Slant range, ground range and incidence* · Opening problem: where on the ground is the echo that arrives 5.8 ms after transmission? Concepts: slant range and ground range; look angle versus incidence angle (flat and curved Earth); near and far range and the swath. Terms: slant range, ground range, look angle, incidence angle, near range, far range, nadir. Prerequisites: `why-image-with-radar`, `complex-pixels-amplitude-phase`. Lab `geometry`. Worked example: Sentinel-1 at 693 km, look angle 35° → incidence 39.5°, slant range 870 km.
4. `range-resolution-and-sampling` · *Range resolution and pixel spacing* · Opening problem: a GRD pixel is 10 m wide, so why can two 15 m-apart features merge? Concepts: slant-range resolution \(c/2B\); ground-range resolution divides by \(\sin\theta_i\); pixel spacing versus resolution and oversampling. Terms: range resolution, ground-range resolution, pixel spacing. Prerequisites: `side-looking-geometry`. Lab `geometry` (resolution option). Worked example: IW1 range look bandwidth 14.1 MHz → 10.6 m slant → 19.6 m ground at 32.9° (S2 quotes 20.4 m).

**Unit `aperture-synthesis` — Synthesising a long antenna** (assessment `aperture-review`)

5. `why-a-real-antenna-blurs` · *Why a real antenna blurs along the track* · **Reading.** Opening problem: a 12.3 m antenna at 850 km lights a 3.8 km strip. Concepts: beamwidth \(\approx\lambda/L_a\); footprint grows with range; a longer antenna is impractical in orbit. Terms: real aperture, footprint, beamwidth. Figure `why-a-real-antenna-blurs`.
6. `phase-history-and-doppler` · *Phase history and the synthetic aperture* · Prerequisites `why-a-real-antenna-blurs`, `complex-pixels-amplitude-phase`. Concepts: range to one point changes as the platform passes (hyperbolic history); phase history and Doppler; coherent sum versus incoherent sum; synthetic aperture length \(L_s = \lambda R/L_a\). Terms: phase history, synthetic aperture, Doppler bandwidth, coherent integration. Lab `aperture`.
7. `azimuth-resolution-and-prf` · *Azimuth resolution and pulse rate* · Prerequisites `phase-history-and-doppler`. Concepts: \(\delta_{az} \approx L_a/2\) independent of range; PRF ≥ \(2v/L_a\); the unambiguous range window \(c/(2\,\mathrm{PRF})\) and the swath trade-off. Terms: PRF, azimuth ambiguity, range ambiguity. Lab `aperture` (resolution view). Worked example: 7.51 km/s, 12.3 m → PRF ≥ 1.22 kHz → window ≤ 123 km.
8. `image-formation-and-focusing` · *From raw echoes to a focused image* · Prerequisites `azimuth-resolution-and-prf`. Concepts: range compression; range cell migration; azimuth compression with a reference phase history; backprojection versus range-Doppler; impulse response, sidelobes and weighting; motion and timing errors defocus. Terms: range compression, range cell migration, azimuth compression, impulse response, backprojection. Lab `aperture` (phase-error option). Knowledge check `focusing-check`.

**Unit `modes-and-products` — Imaging modes and products** (assessment `modes-products-review`)

9. `choosing-an-imaging-mode` · *Choosing an imaging mode* · **Reading.** Opening problem: map a 250 km flood or a 5 km dam? Concepts: dwell time is shared among swath and resolution; stripmap, ScanSAR/TOPS, spotlight in plain words. Figure `choosing-an-imaging-mode`.
10. `stripmap-spotlight-wide-swath` · *Stripmap, spotlight and wide-swath modes* · Prerequisites `choosing-an-imaging-mode`, `azimuth-resolution-and-prf`. Concepts: spotlight lengthens the synthetic aperture; burst modes divide it; TOPS steering and Sentinel-1 IW and EW; mode table. Terms: stripmap, spotlight, ScanSAR, TOPS, burst. Worked example: SM 80 km 5 × 5 m, IW 250 km 5 × 20 m, EW 410 km 20 × 40 m.
11. `slc-grd-products-and-metadata` · *SLC and GRD products and their metadata* · Prerequisites `stripmap-spotlight-wide-swath`, `range-resolution-and-sampling`. Concepts: processing levels; SLC keeps phase in slant range; GRD detects, multilooks and projects to ground range; the SAFE package, annotation, calibration and noise vectors, orbit state vectors; decoding the product name; licence and attribution. Terms: SLC, GRD, SAFE, product level, state vector, ENL. Worked example: decode the post-event case GRD. Case begins.

### Group 2 · `reading-sar-images` — Reading brightness and geometry

Explain what makes a pixel bright, measure it in calibrated units, and correct it for terrain.

**Unit `backscatter` — What makes a pixel bright** (assessment `backscatter-review`)

12. `what-controls-backscatter` · *What controls backscatter?* · **Reading.** Opening problem: why calm lakes are black and towns are white. Concepts: roughness relative to wavelength, moisture and the dielectric constant, structure, viewing angle. Figure `what-controls-backscatter`.
13. `roughness-dielectric-and-wavelength` · *Roughness, moisture and wavelength* · Prerequisites `what-controls-backscatter`, `side-looking-geometry`. Concepts: roughness criterion \(h > \lambda/(32\cos\theta_i)\); specular water and wind roughening; dielectric constant and penetration; band choice (X, C, S, L, P). Worked example: Sentinel-1 at 39° → 2.2 mm.
14. `polarization-and-scattering-mechanisms` · *Polarisation and scattering mechanisms* · Prerequisites `roughness-dielectric-and-wavelength`. Concepts: HH, HV, VH, VV; scattering matrix and reciprocity; surface, double-bounce and volume signatures; Pauli combination; dual-pol VV+VH ratio. Terms: co-polarised, cross-polarised, PolSAR, scattering matrix, Pauli decomposition, double bounce, volume scattering. Lab `polarimetry`.
15. `sigma-beta-gamma-and-decibels` · *Calibrated backscatter: σ⁰, β⁰, γ⁰ and decibels* · Prerequisites `polarization-and-scattering-mechanisms`, `slc-grd-products-and-metadata`. Concepts: calibration vector converts digital numbers; three area normalisations; dB arithmetic; noise floor (NESZ −22 dB). Terms: sigma nought, beta nought, gamma nought, NESZ, calibration. Figure `sigma-beta-gamma-and-decibels`. Knowledge check `calibration-check`. Worked example: −15 dB σ⁰ at 39° → −13.9 dB γ⁰.

**Unit `speckle` — Speckle and multilooking** (assessment `speckle-review`)

16. `why-sar-images-sparkle` · *Why SAR images sparkle* · **Reading.** Opening problem: a uniform field looks salt-and-pepper. Concepts: many scatterers per cell add as arrows; speckle is repeatable interference, not thermal noise; averaging independent looks. Figure `why-sar-images-sparkle`.
17. `speckle-statistics` · *Speckle statistics and equivalent looks* · Prerequisites `why-sar-images-sparkle`, `complex-pixels-amplitude-phase`. Concepts: single-look intensity is exponential (mean = standard deviation); multiplicative model; L looks → contrast \(1/\sqrt{L}\); ENL estimate from a uniform area. Terms: fully developed speckle, multiplicative noise, coefficient of variation, ENL. Lab `speckle`.
18. `multilook-and-speckle-filters` · *Multilooking and speckle filters* · Prerequisites `speckle-statistics`. Concepts: multilook trade with resolution; boxcar, Lee-type and multitemporal filters (S11 Table 2.1); filters preserve or blur edges and point targets; when not to filter. Lab `speckle` (filter option).

**Unit `terrain-and-calibration` — Terrain distortion and map products** (assessment `terrain-review`)

19. `when-mountains-lean` · *When mountains lean toward the radar* · **Reading.** Opening problem: a ridge whose summit is imaged before its base. Concepts: range ordering, foreshortening, layover, shadow, ascending and descending views. Figure `when-mountains-lean`.
20. `foreshortening-layover-shadow` · *Foreshortening, layover and shadow* · Prerequisites `when-mountains-lean`, `side-looking-geometry`. Concepts: slope compression factor \(\sin(\theta_i-\alpha)/\sin\theta_i\); layover when \(\alpha \ge \theta_i\); shadow when the back slope is steeper than \(90^\circ-\theta_i\); local incidence angle. Lab `distortion`.
21. `geocoding-and-terrain-correction` · *Geocoding and terrain correction* · Prerequisites `foreshortening-layover-shadow`, `sigma-beta-gamma-and-decibels`. Concepts: range-Doppler geocoding with orbit and DEM; geometric terrain correction; radiometric terrain correction to γ⁰ with illuminated area; layover–shadow masks and No Data; DEM errors.
22. `calibration-and-product-uncertainty` · *Calibration, metadata and product uncertainty* · Prerequisites `geocoding-and-terrain-correction`, `speckle-statistics`. Concepts: what an absolute calibration claim means; radiometric uncertainty from speckle, noise floor and terrain; geolocation from orbit and DEM; the metadata record a reproducible claim needs. Knowledge check `uncertainty-check`.

### Group 3 · `interferometry` — Phase, interferometry and ground motion

Compare complex images to measure height and motion, and judge when the phase can be trusted.

**Unit `insar-foundations` — Comparing phase between passes** (assessment `insar-foundations-review`)

23. `two-looks-at-the-same-ground` · *Two looks at the same ground* · **Reading.** Opening problem: did the ground near a bridge move 1 cm between passes? Concepts: phase difference tracks path change; fringes; what else changes the path. Figure `two-looks-at-the-same-ground`.
24. `interferogram-phase-and-wrapping` · *Interferogram phase and wrapping* · Prerequisites `two-looks-at-the-same-ground`, `complex-pixels-amplitude-phase`. Concepts: \(s_1 s_2^*\); phase terms; one fringe = λ/2 of LOS change; wrapping to (−π, π]; sign conventions (S8). Terms: interferogram, fringe, wrapped phase, line of sight. Lab `interferogram`.
25. `coherence-and-decorrelation` · *Coherence and decorrelation* · Prerequisites `interferogram-phase-and-wrapping`, `speckle-statistics`. Concepts: coherence estimator; temporal, geometric, volume and thermal decorrelation; estimator bias with few samples; phase noise versus coherence and looks. Terms: coherence, decorrelation. Lab `coherence`.
26. `baselines-and-topography` · *Baselines, height of ambiguity and DEMs* · Prerequisites `coherence-and-decorrelation`. Concepts: perpendicular and temporal baseline; height of ambiguity \(h_a = \lambda R\sin\theta_i/(2B_\perp)\); critical baseline; removing topography with a DEM and the effect of DEM error; single-pass DEM missions. Terms: perpendicular baseline, height of ambiguity, critical baseline, DEM. Lab `interferogram` (baseline option). Knowledge check `baseline-check`.

**Unit `ground-motion` — Measuring ground motion** (assessment `ground-motion-review`)

27. `from-phase-to-motion` · *From phase to ground motion* · **Reading.** Opening problem: a subsiding town seen from one look direction. Concepts: differential InSAR removes topography; the radar sees only the component along its line of sight; motion is relative to a reference. Figure `from-phase-to-motion`.
28. `unwrapping-and-line-of-sight` · *Unwrapping and line-of-sight projection* · Prerequisites `from-phase-to-motion`, `interferogram-phase-and-wrapping`. Concepts: unwrapping adds whole cycles; reference point and connected components; LOS projection of vertical and east motion; combining ascending and descending; blind direction along the track. Lab `deformation` (projection view).
29. `repeat-pass-and-atmosphere` · *Repeat-pass errors: atmosphere, orbits and DEMs* · Prerequisites `unwrapping-and-line-of-sight`, `baselines-and-topography`. Concepts: turbulent and stratified tropospheric delay; orbit ramps; DEM error scales with baseline; temporal sampling and aliasing of fast motion; stacking.
30. `persistent-scatterers-and-time-series` · *Persistent scatterers and time series* · Prerequisites `repeat-pass-and-atmosphere`, `coherence-and-decorrelation`. Concepts: persistent and distributed scatterers; small-baseline networks; fitting velocity and seasonal terms; checking against GNSS and EGMS. Lab `deformation` (time-series view). Knowledge check `time-series-check`.

### Group 4 · `applications` — Applications and evidence

Use calibrated products to answer civilian Earth-observation questions and report the evidence.

**Unit `earth-observation-applications` — Earth observation applications** (assessment `applications-review`)

31. `matching-sar-to-the-question` · *Match the SAR product to the question* · **Reading.** Opening problem: five agencies ask five questions of the same region. Concepts: wavelength, polarisation, time and product type follow the question; SAR and optical see different properties.
32. `flood-mapping-with-sentinel-1` · *Flood mapping with Sentinel-1* · Prerequisites `matching-sar-to-the-question`, `geocoding-and-terrain-correction`, `multilook-and-speckle-filters`. Concepts: low backscatter of calm water; change ratio between dates; false alarms and misses (wind, flooded vegetation, urban, shadow); validating against the EMS map. Case: EMSR664 pre/post GRD pair. Lab `sar-vs-optical` (flood scene).
33. `forests-agriculture-and-land-cover` · *Forests, agriculture and land cover* · Prerequisites `flood-mapping-with-sentinel-1`, `polarization-and-scattering-mechanisms`. Concepts: VH volume and saturation; L-band for biomass; crop time series and the VH/VV ratio; coherence as a land-cover feature; classification and validation.
34. `ice-geology-and-coastal-change` · *Ice, geology and coastal change* · Prerequisites `forests-agriculture-and-land-cover`, `persistent-scatterers-and-time-series`. Concepts: sea ice and glacier motion by offset tracking; volcanoes and landslides by InSAR; coastline and wetland change.
35. `disasters-and-infrastructure` · *Disasters and infrastructure stability* · Prerequisites `ice-geology-and-coastal-change`. Concepts: co-seismic interferograms; coherence loss as a damage proxy; subsidence along linear infrastructure; reporting responsibly. Case: the SLC pair over the flood.
36. `sar-and-optical-together` · *SAR and optical together* · Prerequisites `disasters-and-infrastructure`. Concepts: what each sensor measures; timing and cloud; fusion and when it misleads; an evidence record. Lab `sar-vs-optical` (sensor comparison). Leads to the capstone.

**Capstone `emilia-romagna-flood-evidence`.** Reproduce a flood-extent and coherence-change assessment for EMSR664 from the two GRD and two SLC products, and submit an evidence record. Closed questions check product decoding, calibration, distortion masks and interpretation. Criteria cover licence notice, product IDs, processing chain, threshold justification, mask handling, validation against EMS and stated uncertainty.

### Assessments and verification witnesses

Each unit assessment has three scored questions linked to lessons in that unit. Knowledge checks: `focusing-check`, `calibration-check`, `uncertainty-check`, `baseline-check`, `time-series-check`.

| Witness | Inputs | Expected |
| --- | --- | --- |
| Sentinel-1 wavelength | \(c/5.405\) GHz | 0.05547 m; λ/2 = 27.73 mm |
| Curved-Earth incidence | H = 693 km, look 35° | incidence 39.49°, slant range 869.9 km |
| Range resolution | B = 14.1 MHz, θᵢ = 32.9° | 10.63 m slant, 19.57 m ground |
| Gemini geometry witness | B = 50 MHz, θᵢ = 35°, L_a = 12 m, α = +20° | 2.998 m, 5.227 m, 6.00 m, compression 0.4512 |
| PRF bound | v = 7.51 km/s, L_a = 12.3 m | PRF ≥ 1.221 kHz, window ≤ 122.8 km in the simplified single-channel model |
| Real aperture footprint | λ = 0.05547 m, L_a = 12.3 m, R = 850 km | 3.83 km |
| Roughness criterion | λ = 0.05547 m, θᵢ = 39° | 2.23 mm |
| γ⁰ from σ⁰ | −15 dB at 39° | −13.9 dB |
| Speckle contrast | L = 4, 16 | 0.500, 0.250 |
| Height of ambiguity | R = 800 km, θᵢ = 35°, B⊥ = 150 m | 84.84 m |
| Phase noise | γ = 0.80, L = 16 | 0.1326 rad |
| LOS projection | 10 mm subsidence, θᵢ = 39° | 7.77 mm away from the sensor |
| Relative orbit | S1A absolute 48664 and 48314 | 117 and 117 |
| Orbit difference | 48664 − 48314 | 350 = 2 cycles = 24 days |

## Labs

All labs are lazy React components on the shared lab kit, with pure model modules in `labs/models/`. Models use a seeded Mulberry32 generator, so Node tests and screens agree. Every lab has a drawing of the thing itself beside a graph or a second view, and each control changes the drawing. Axes stay fixed, except the wrapped-phase graph, which states its limits. Radar pictures use fixed greys in both themes: dark is little echo and light is strong echo. Wrapped phase uses the Batch 15 cyclic palette. No timers or animation loops.

| Lab ID | Title | What the learner changes and sees | Lessons | Assumptions and limits |
| --- | --- | --- | --- | --- |
| `geometry` (rebuilt) | Side-looking geometry and resolution | Look angle and altitude move a ray over a round Earth. Bandwidth and look angle separate or merge two posts. Opens at 35°, or at 14 MHz for the resolution lesson. | `side-looking-geometry`, `range-resolution-and-sampling` | Spherical Earth of radius 6,371 km, no terrain, ideal rectangular spectrum |
| `aperture` (rebuilt) | Aperture synthesis and focusing | Echo arrows add at the place tested. The pulse-rate view folds the Doppler line and changes the range window. Opens at 12.3 m and 1,300 Hz. | `phase-history-and-doppler`, `azimuth-resolution-and-prf` | One still point, straight track, 850 km range |
| `focusing` (added) | Follow and focus one echo | Follow the curved delay or read one bin, and add a phase error. Opens with an 80° edge error. | `image-formation-and-focusing` | Teaching record of 33 equal pulses on a shortened path |
| `modes` (added) | Share the time between strips | Share the beam between strips or hold it on one place. One view shows which strip the beam points at over time. The time received sets the width of the peak. | `stripmap-spotlight-wide-swath` | Equal shares and no switching time. Sentinel-1 has no spotlight mode. |
| `roughness` (added) | Rough or smooth for this wave | Change band, incidence and height variation over the same drawn surface. Opens at C-band and 5 mm. | `roughness-dielectric-and-wavelength` | Gaussian random heights. The mirror share says nothing about the direction of the rest. |
| `polarimetry` (rebuilt) | Polarisation and scattering | Mix surface, double bounce and volume. Stacked bars show HH, HV, VV and the Pauli powers. | `polarization-and-scattering-mechanisms` | Ideal mechanisms whose powers add. The volume is a cloud of thin dipoles turned at random, so its HV is a third of its VV. |
| `areas` (added) | Three areas for one echo | Change incidence and see the three reference areas and their values in decibels. Opens at 39° and −15 dB. | `sigma-beta-gamma-and-decibels` | Level ground |
| `speckle` (rebuilt) | Speckle and multilooking | Average looks or neighbours in one scene. See the spread of cells or a row across the edges. | `speckle-statistics`, `multilook-and-speckle-filters` | Fully developed speckle in a made-up scene of water, field and town |
| `distortion` (rebuilt) | Terrain distortion | Change incidence and slopes. Lines join each place on the map to its place in the image. Opens at 35° with a 20° facing slope. | `foreshortening-layover-shadow` | Flat-Earth local geometry, one ridge, parallel rays |
| `terrain` (added) | Put a hill in the right place | Change height and slope and compare the map before and after correction. | `geocoding-and-terrain-correction` | One even patch, slope towards or away from the radar only |
| `registration` (added) | Real change or shifted pixels | Shift the second image or change the field. Opens with a shift of one cell. | `calibration-and-product-uncertainty` | One row of 20 m cells without speckle |
| `interferogram` (rebuilt) | Wrapped phase and fringes | Change motion, height error, band, baseline and reference. The map and a line across it follow. The baseline lesson opens at +150 m and a 10 m height error. | `interferogram-phase-and-wrapping`, `baselines-and-topography` | Gaussian bowl, no weather, 800 km range at 35° |
| `coherence` (rebuilt) | Coherence and phase noise | Add the pairs in one window as arrows and compare 64 windows. Opens at 0.80 with 16 pairs. | `coherence-and-decorrelation` | Circular Gaussian pixels. The phase-noise formula is hidden where it is unreliable. |
| `deformation` (rebuilt) | Motion along the line of sight | Turn east, north and up motion into motion along the view. Opens with 10 mm of sinking on an ascending pass. | `unwrapping-and-line-of-sight` | Right-looking radar over level ground |
| `series` (rebuilt from `deformation`) | Two years of dates | Fit a line or a yearly cycle, add noise and lose one whole turn. Opens at −8 mm a year with a 6 mm yearly swing. | `persistent-scatterers-and-time-series` | 12-day sampling, independent noise |
| `atmosphere` (added) | Average away the weather | Average pairs and add an orbit ramp. The weather shrinks and the ramp stays. | `repeat-pass-and-atmosphere` | One made-up 10 km line of unwrapped C-band phase |
| `sar-vs-optical` (rebuilt) | Radar and optical flood views | Change the rule, wind and trees. Maps show the cells found, missed and wrongly called. The last lesson adds cloud and night and shows who can see each cell. | `flood-mapping-with-sentinel-1`, `sar-and-optical-together` | Made-up 64 × 48 valley with known truth. The cloud setting is the share of cells hidden. Not Sentinel-1 pixels. |
| `crop` (added) | A field through one season | Move the day and wet the soil. VV and VH arrows and curves follow. | `forests-agriculture-and-land-cover` | Made-up powers for one field |
| `tracking` (added) | Track a patch of ice | Slide a trial patch until its texture matches. Opens at zero with a true movement of 3 cells. | `ice-geology-and-coastal-change` | Made-up texture on 20 m cells over 12 days |

### Static figures

Each of the 36 lessons has two or three drawings, 98 in all. Titles and captions are in `content/diagrams.js` and the drawings are in `figures/`. Each drawing sits beside the concept it explains. The flood lesson also keeps the two archived Sentinel-1 browse images with their credits, dates and licence. Those images are unchanged.

### Symbols

One symbol per quantity across the course.

| Symbol | Quantity | Unit |
| --- | --- | --- |
| \(c\) | Speed of light, 299,792,458 | m/s |
| \(\lambda\) | Carrier wavelength | m |
| \(f_0\) | Carrier frequency | Hz |
| \(B\) | Range (chirp) bandwidth | Hz |
| \(R\) | Slant range | m |
| \(R_0\) | Slant range at closest approach | m |
| \(H\) | Platform altitude | m |
| \(\theta_l\) | Look angle | degrees |
| \(\theta_i\) | Incidence angle | degrees |
| \(\alpha\) | Terrain slope (positive facing the radar) | degrees |
| \(\delta_r\), \(\delta_g\), \(\delta_{az}\) | Slant-range, ground-range and azimuth resolution | m |
| \(L_a\) | Antenna length along track | m |
| \(L_s\) | Synthetic aperture length | m |
| \(v\) | Platform speed | m/s |
| PRF | Pulse repetition frequency | Hz |
| \(s\) | Complex pixel value | — |
| \(I\) | Intensity \(|s|^2\) | — |
| \(\phi\), \(\Delta\phi\) | Phase, interferometric phase | rad |
| \(L\) | Number of looks | — |
| \(\sigma^0\), \(\beta^0\), \(\gamma^0\) | Sigma, beta and gamma nought | m²/m² or dB |
| \(\gamma\) | Complex coherence magnitude (written \(|\gamma|\) where both appear) | — |
| \(B_\perp\) | Perpendicular baseline | m |
| \(h_a\) | Height of ambiguity | m |
| \(d_{\mathrm{LOS}}\) | Line-of-sight displacement, positive toward the radar | m |
| \(\sigma_\phi\) | Phase standard deviation | rad |

## Future candidates

- Entropy/anisotropy/alpha and model-based polarimetric decompositions: specialist inversion that needs a full coherency-matrix treatment.
- SAR tomography and polarimetric interferometry: research depth beyond this Applied course.
- Chirp-scaling and omega-k processors in detail, autofocus algorithms: a signal-processing extension.
- Ocean wind and wave Level-2 products: an oceanography extension.
- Ionospheric correction for L-band interferometry: relevant once NISAR products are routinely used.
- Bistatic and multistatic SAR formations: instrument design.

## Excluded topics

Titles only. These fall outside the civilian Earth-observation scope of the course.

- Military target recognition
- Targeting and strike support
- Moving-target indication from SAR
- Surveillance of people or vehicles
- Countermeasures and anti-jamming

## Review record

| Date | Reviewer | Scope | Findings | Disposition |
| --- | --- | --- | --- | --- |
| 2026-12-09 | Claude (author self-check) | Plan, witnesses and source inspection | Witnesses recomputed in Node; Gemini witnesses reproduced | Author self-check completed. |
| 2026-12-09 | Gemini, independent AI review | All registered lessons, figures, models and assessments | [Technical and instructional review](batch-15/reviews/lidar-and-sar.md) | Integration applied the findings. Human subject-matter approval is pending. |
| 2026-12-24 | Claude (author self-check) | Drawing and lab rebuild | The course had 12 drawings and nine labs. It now has 98 drawings and 19 labs, and all 281 equation terms have a definition. Terms such as sidelobe, broadside, monostatic, dispersive and biomass are now explained where they first appear. Teaching models without a listed source: the mirror-direction share, the crop and forest curves, the bank, ice and weather models, and all made-up scenes. | 12 course Node tests, the shared drawing and equation-term tests and the full `npm test` run pass. The course browser file passes in Chromium at 320 and 1280 px with every low, middle and high combination of each lab. Wide-letter checks at 320, 375 and 1280 px, 200% text and every drawing expanded found no unresolved fault. Human subject-matter approval is pending. |
| 2026-12-25 | Independent AI review, resolved by Claude | Drawings, labs and captions | Return arrows, burst brightness, the marked place in the strips lab, the volume HV share, preview orientation and several labels and prompts were wrong or unclear. | All confirmed findings are fixed. New Node tests cover the volume share, burst pictures, cloud share, averaging verdict, fringe count and shift-only change. |
