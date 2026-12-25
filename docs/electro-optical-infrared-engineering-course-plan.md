# Electro-Optical & Infrared Engineering course plan

## Audience and scope

This course is for STEM professionals, including software engineers, who need to trace optical measurements from a scene to a defensible interpretation. It assumes algebra, scientific notation, trigonometry, exponentials, basic probability and familiarity with graphs. Integrals express sums over wavelength or direction. The lessons explain their meaning and give finite-band examples. Foundations introduces optical quantities and image formation. Applied connects them to detectors and paths. Advanced develops contrast, processing, uncertainty and validation.

The brief's default audience and shared introductory scope apply. No sources were supplied. The course uses public teaching and measurement references, SI units and international English. The review checkpoint is off. All teaching scenes, lab values and capstone requirements are synthetic. Examples use a greenhouse, building survey or civil instrument test. The 301-minute estimate includes 46 minutes of introductory reading, 210 minutes of applied lesson study and practice, and 45 minutes for unit checks and the capstone.

RF owns general electromagnetic waves, phase and polarisation. This course refreshes the optical implications and owns radiometry, optical image formation and optical detectors. The course overview links to [Math · Units and scaling](#course/applied-engineering-mathematics/units-and-scaling), [DSP · Sampling and aliasing](#course/digital-signal-processing/sampling-and-aliasing), [Radar · What is radar?](#course/radar/what-is-radar), [RF · Waves and phase](#course/rf-electromagnetic-engineering/waves-and-phase) and [RF · Polarisation](#course/rf-electromagnetic-engineering/polarisation). Radar illustrates how a sensor infers a quantity through a calibrated measurement chain. Passive optical imaging measures band-limited irradiance across a focal plane. Wave optics and spatial sampling are refreshed within the course.

## Sources

All sources were checked on 3 December 2026. The two independent course schedules define the coverage cross-check. The other sources support specific equations, instrument examples and measurement procedures.

- George Barbastathis, Colin Sheppard and Se Baek Oh. *2.71 Optics*, Spring 2009, Massachusetts Institute of Technology OpenCourseWare, [calendar](https://ocw.mit.edu/courses/2-71-optics-spring-2009/pages/calendar/) and [lecture slides](https://ocw.mit.edu/courses/2-71-optics-spring-2009/pages/lecture-slides/). Image geometry, stops, aberrations, phase, diffraction, spatial sampling and transfer.
- James M. Palmer. [*Radiometry and Photometry FAQ*](https://wp.optics.arizona.edu/jpalmer/radiometry/radiometry-and-photometry-faq/), University of Arizona, public definitions, quantities and units.
- R. John Koshel. *OPTI 306 Radiometry, Sources, and Detectors*, Fall 2025, University of Arizona Wyant College of Optical Sciences, [syllabus and lecture schedule, pp. 1–3](https://optics.arizona.edu/sites/default/files/2025-11/OPTI-306-Syllabus-F25.pdf). Radiometric taxonomy, throughput, radiative transfer, sources, detector families and noise.
- National Institute of Standards and Technology. *The International System of Units (SI)*, Special Publication 330, [§2, Table 1](https://www.nist.gov/pml/special-publication-330/sp-330-section-2). Exact vacuum light speed, Planck and Boltzmann constants, luminous efficacy reference.
- National Institute of Standards and Technology. [*Realization of the candela*](https://www.nist.gov/pml/sensor-science/optical-radiation/realization-candela), photopic weighting equation. Spectral luminous efficiency and 683 lm/W scale.
- Samuel J. Ling, Jeff Sanny and William Moebs. *University Physics Volume 3*, OpenStax, 2016, [§4.5 Circular Apertures and Resolution](https://openstax.org/books/university-physics-volume-3/pages/4-5-circular-apertures-and-resolution) and [§6.1 Blackbody Radiation](https://openstax.org/books/university-physics-volume-3/pages/6-1-blackbody-radiation). Airy first minimum, Rayleigh criterion, Planck distribution, Wien and Stefan–Boltzmann laws.
- U.S. Geological Survey. [*Landsat 8*](https://www.usgs.gov/landsat-missions/landsat-8), OLI and TIRS band tables. Examples of reflected-light and thermal passbands.
- NASA Science. [*Infrared Detectors*](https://science.nasa.gov/mission/webb/infrared-detectors/), Webb detector materials and focal plane modules. Example of cool infrared photon-detector arrays.
- Hamamatsu Photonics. [*Two-color detector K3413-05*](https://www.hamamatsu.com/us/en/product/optical-sensors/infrared-detector/two-color-detector/K3413-05.html), device architecture and spectral response, and [*Technical note: Si photodiodes*, §2-4](https://www.hamamatsu.com/content/dam/hamamatsu-photonics/sites/documents/99_SALES_LIBRARY/ssd/si_pd_kspd9001e.pdf#page=6), noise bandwidth and noise-equivalent power.
- Teledyne FLIR. [*How are FLIR’s microbolometer arrays packaged?*](https://oem.flir.com/support/support-center/knowledge-base/how-are-flirs-microbolometer-arrays-packaged-are-they-under-vacuum-why/), thermistor elements and thermal isolation.
- European Machine Vision Association. *EMVA Standard 1288*, Release 4.0 Linear, 16 June 2021, [§§2, 5–8](https://www.emva.org/wp-content/uploads/EMVA1288Linear_4.0Release.pdf). Photon conversion, gain, temporal noise, saturation, spatial nonuniformity and measurement conditions.
- U.S. Geological Survey. [*Using the USGS Landsat Level-1 Data Product*](https://www.usgs.gov/landsat-missions/using-usgs-landsat-level-1-data-product) and [*Landsat Collection 2 Atmospheric Auxiliary Data*](https://www.usgs.gov/landsat-missions/landsat-collection-2-atmospheric-auxiliary-data). Calibrated radiance, brightness temperature and atmospheric correction inputs.
- Tian Hu. [*Land Surface Temperature and Evapotranspiration Estimation*, §1, slide 3](https://eo4society.esa.int/wp-content/uploads/2025/12/LST_and_ET_Hu/Temperature%20and%20evapotranspiration_Hu.pdf), European Space Agency Earth observation teaching materials. Surface emission, reflected downwelling radiance, path attenuation and upwelling radiance.
- Brandon Lane and Eric Whitenton. [*Calibration and Measurement Procedures for a High Magnification Thermal Camera*](https://doi.org/10.6028/NIST.IR.8098), NISTIR 8098, 2016, §§2–6 (pp. 3–34). Thermal calibration, emissivity measurement, spatial response and uncertainty.
- National Institute of Standards and Technology. [*Evaluation of Thermal Imaging Cameras*](https://www.nist.gov/publications/evaluation-thermal-imaging-cameras), 2008. Noise-equivalent temperature difference and distinctions among thermal sensitivity, spatial resolution and system detection.

## Coverage map

Numbered sessions and lectures below follow the public schedules. Administrative sessions are included for traceability. A topic mapped to a lesson can be treated at refresher or survey depth.

| Topic | Reference | Destination |
| --- | --- | --- |
| Introductory optics, reflection and refraction | MIT 1 | `light-and-bands`, `rays-and-focus` |
| Optics history | MIT 1 | Deferred to keep study time on measurement |
| Reflection, refraction and dispersion | MIT 2 | `rays-and-focus` |
| Prisms and paraboloidal reflectors | MIT 2–3 | Deferred to optical component design |
| Focusing and paraxial imaging | MIT 3 | `rays-and-focus` |
| Aspheres, ellipsoids and ray-transfer matrices | MIT 3 | Deferred to multi-element design |
| Sign convention, thin lenses and real/virtual images | MIT 4 | `rays-and-focus` |
| Finite imaging | MIT 5 | `rays-and-focus` |
| Thick lenses, lens combinations and the eye | MIT 5 | Deferred to optical system design |
| Stops, pupils, numerical aperture and field of view | MIT 6 | `apertures-and-field` |
| Window conjugates, mirror layout, magnifier, microscope, telescope | MIT 6–8 | Deferred to instrument layout |
| Geometrical and chromatic aberrations | MIT 8–9 | `apertures-and-field` |
| Gradient-index media and Hamiltonian ray tracing | MIT 9, 11 | Deferred to specialised optical design |
| Wave models, phasors, dispersion, electromagnetic fields and polarisation | MIT 11–14, 26 | `light-and-bands`, `optical-diffraction` refresher. Maxwell derivation, full wave equations, group velocity, vector energy flux, wave plates and high-NA polarisation deferred to wave optics or RF |
| Energy flux and irradiance | MIT 14 | `radiometric-quantities` |
| Huygens superposition, interference, Fresnel diffraction | MIT 15 | `optical-diffraction`. Detailed interferometers and near-field propagation deferred |
| Amplitude and phase gratings | MIT 16 | Deferred to spectroscopy |
| Far-field diffraction and spatial Fourier transforms | MIT 17 | `optical-diffraction`, `contrast-and-sampling` |
| Spatial filtering and Fourier properties of lenses | MIT 18 | `contrast-and-sampling`. Fresnel propagation transfer function deferred |
| 4f architecture, pupil masks and point spread | MIT 19 | `optical-diffraction`, `contrast-and-sampling`. Physical 4f layout and pupil-mask design deferred |
| Shift invariance, amplitude transfer, numerical aperture, sampling and spatial bandwidth | MIT 20 | `contrast-and-sampling`, `apertures-and-field`. Coherent transfer, space-bandwidth product, pupil engineering, phase contrast and Talbot effect deferred |
| Coherence, optical and modulation transfer | MIT 22 | `contrast-and-sampling` |
| Single-lens imaging and resolution | MIT 23, 25 | `rays-and-focus`, `optical-diffraction` |
| Defocus and depth of field/focus | MIT 25–26 | `apertures-and-field` |
| Deconvolution and regularisation | MIT 26 | `calibrated-imagery`. Specific Tikhonov solver deferred |
| Quizzes and project | MIT 10, 21, 24 | Unit assessments and [building-survey capstone](#course/electro-optical-infrared-engineering/assessment/building-survey-capstone) |
| Intro and radiometry | Arizona 1 | `radiometric-quantities` |
| Units, solid angle, projected area, radiance and luminance | Arizona 2–3 | `radiometric-quantities` |
| Radiant intensity, exitance, irradiance and power | Arizona 4–5 | `radiometric-quantities` |
| Throughput, étendue and radiant transfer | Arizona 6–7 | `apertures-and-field`, `atmospheric-paths` |
| Configuration factors and far-field approximations | Arizona 8–9 | `radiometric-quantities`. Arbitrary configuration-factor integrals deferred |
| Cosine laws and aperture/lens radiometers | Arizona 10–11 | `radiometric-quantities`, `apertures-and-field`. Integrating-sphere implementation deferred |
| Transmission, reflectance, scatter and absorption | Arizona 12–14 | `atmospheric-paths`, `thermal-interpretation` |
| Luminescent sources | Arizona 14 | `thermal-spectra` compares source families. Detailed emission mechanisms deferred |
| Thermal sources, blackbodies and emissivity | Arizona 16–20 | `thermal-spectra`, `thermal-interpretation` |
| Colour and laser safety | Arizona 21 | `light-and-bands`, `radiometric-quantities` introduce human weighting. Colourimetry and laser laboratory practice deferred |
| Detector and noise introduction, noise bandwidth and addition | Arizona 22–24 | `focal-plane-arrays`, `signal-and-noise` |
| Photon, photoemissive, photoconductive and photovoltaic detectors | Arizona 25–28 | `focal-plane-arrays`. Device fabrication and transport equations deferred |
| Detector arrays and thermal detectors | Arizona 29–30 | `focal-plane-arrays` |
| Exams, project, recitations and elective slot | Arizona 15, 31 and pp. 2–4 | Scored checks, capstone and lab practice. Open-choice lecture deferred |
| Calibration, temperature retrieval and correction | NISTIR 8098, USGS Level-1 and atmospheric auxiliary data | `thermal-interpretation`, `calibrated-imagery`, `validating-performance` |
| Linear-sensor sensitivity and performance | EMVA 1288 Linear §§2, 5–8 | `signal-and-noise`, `validating-performance`, `design-tradeoffs` |
| Light and measurement chain, wavelength, power and solid angle | NASA, OpenStax | `seeing-and-measuring-light`, `wavelength-power-and-direction` |
| Orientation to image formation, detectors and paths | NASA, OpenStax, USGS | `what-a-lens-does`, `from-light-to-pixel-readings`, `what-reaches-an-infrared-camera` |
| Contrast, calibration and reference evidence | NIST, NASA, USGS | `detail-readings-and-calibration`, `how-we-know-an-image-measures` |

## Outline

| Group and unit | Lesson | Prerequisites | Illustration |
| --- | --- | --- | --- |
| Foundations · Light and measurements | seeing-and-measuring-light · What an optical instrument measures | Entry algebra | 3 figures |
| Foundations · Light and measurements | wavelength-power-and-direction · Wavelength, power and direction | seeing-and-measuring-light | 3 figures |
| Foundations · Light and measurements | light-and-bands · Light, bands and measurements | wavelength-power-and-direction | 3 figures and sources lab |
| Foundations · Light and measurements | radiometric-quantities · Radiance, irradiance and photometry | light-and-bands | 4 figures and cone lab |
| Foundations · Light and measurements | thermal-spectra · Planck spectra and thermal emission | radiometric-quantities | 4 figures and spectrum lab |
| Foundations · Forming an image | what-a-lens-does · What a lens does | seeing-and-measuring-light | 3 figures |
| Foundations · Forming an image | rays-and-focus · Rays, lenses and focus | what-a-lens-does, light-and-bands | 4 figures and rays lab |
| Foundations · Forming an image | apertures-and-field · Apertures, throughput and field of view | rays-and-focus, radiometric-quantities | 5 figures and rays lab |
| Foundations · Forming an image | optical-diffraction · Diffraction and optical resolution | apertures-and-field | 4 figures and point lab |
| Applied · Detectors and sensitivity | from-light-to-pixel-readings · How light becomes a pixel reading | rays-and-focus | 3 figures |
| Applied · Detectors and sensitivity | focal-plane-arrays · Visible and infrared focal planes | from-light-to-pixel-readings, thermal-spectra, apertures-and-field | 3 figures and pixel lab |
| Applied · Detectors and sensitivity | signal-and-noise · Exposure, noise and sensitivity | focal-plane-arrays | 4 figures and exposure lab |
| Applied · Scene and atmosphere | what-reaches-an-infrared-camera · What reaches an infrared camera | thermal-spectra | 3 figures |
| Applied · Scene and atmosphere | atmospheric-paths · Transmission and path radiance | what-reaches-an-infrared-camera, thermal-spectra | 4 figures and thermal lab |
| Applied · Scene and atmosphere | thermal-interpretation · Interpreting a thermal image | atmospheric-paths, signal-and-noise | 3 figures and thermal lab |
| Advanced · From samples to evidence | detail-readings-and-calibration · Detail, pixel values and calibration | optical-diffraction, focal-plane-arrays | 3 figures |
| Advanced · From samples to evidence | contrast-and-sampling · Image contrast and spatial sampling | detail-readings-and-calibration, optical-diffraction, focal-plane-arrays | 4 figures and imaging lab |
| Advanced · From samples to evidence | calibrated-imagery · Calibration and image processing | contrast-and-sampling, thermal-interpretation | 3 figures and correction lab |
| Advanced · Engineering decisions | how-we-know-an-image-measures · How we know what an image measures | calibrated-imagery | 3 figures |
| Advanced · Engineering decisions | validating-performance · Validate a performance claim | how-we-know-an-image-measures, calibrated-imagery, signal-and-noise | 3 figures and repeats lab |
| Advanced · Engineering decisions | design-tradeoffs · Choose a measurement architecture | validating-performance, apertures-and-field | 3 figures and imaging lab |

## Labs

Every lab has a drawing of the thing itself beside a graph or a second view. Each control changes the drawing. Axes stay fixed, except where the lab says that a scale changes.

| Lab | Learner controls and observations | Used in | Assumptions and limits |
| --- | --- | --- | --- |
| Reflected sunlight or its own light (added) | Choose a band, temperature, reflectance and sunlight. The arrows and curves show which kind of light leaves the surface. Opens at 0.86 µm, 300 K and 0.30 reflected in daylight. | light-and-bands | Matt opaque surface facing an overhead Sun, no atmosphere. The Sun is an ideal emitter at 5,772 K. |
| Tilt a receiver in a cone of light (added) | Change the cone and the tilt. The receiver covers less of the cone as it turns. Opens at 0.020 sr, straight on and 0.080 W/m². | radiometric-quantities | Even narrow cone and 4 W/(m²·sr) radiance |
| Compare thermal spectra (rebuilt) | Change temperature and band edges. The curve moves and the shaded band and share bars follow. Opens at 300 K and 8–14 µm. | thermal-spectra | Ideal blackbodies in vacuum with rectangular passband. No instrument response. |
| Focus a greenhouse camera (rebuilt) | Change object distance, focal length or opening. Rays move and three marks blur on the sensor picture. Opens in focus at 200 mm. The apertures lesson opens at 100 mm. | rays-and-focus, apertures-and-field | Positive ideal thin lens in air with real image. No aberration or diffraction in the drawing. |
| Compare blur and sampling (rebuilt) | Change aperture, wavelength, pitch or grating frequency to compare stripes on the sensor and as recorded. | contrast-and-sampling, design-tradeoffs | Incoherent circular pupil, square pixels with full fill, static sinusoid, shift-invariant focus. No aberrations, noise or processing. |
| Count the light in one pixel (added) | Change wavelength, irradiance, exposure and efficiency. Photons and kept electrons are drawn and plotted. Opens at 1,385 photons and 830 electrons. | focal-plane-arrays | Mean counts in a 5 µm square pixel |
| Budget a pixel exposure (rebuilt) | Change exposure and light rates. The pixel fills with signal, background and dark charge. Opens at 5 ms and a ratio of 17.31. | signal-and-noise | Linear photon detector, independent Poisson arrivals and additive read noise. No spatial effects or quantisation. |
| Interpret a wall and frame (rebuilt) | Change emissivity, surroundings and path. The camera picture shows the frame vanish against the wall when surroundings match the surfaces. | atmospheric-paths, thermal-interpretation | Opaque diffuse grey surfaces, non-scattering isothermal path with constant absorption across a synthetic band. Two uniform patches and no instrument noise. |
| Correct an uneven array (added) | Remove offset, then gain and offset, drift the offsets and narrow the display. False stripes leave and return. | calibrated-imagery | Made-up linear array of 18 by 12 pixels, two exact references, no random noise |
| Average repeated readings (added) | Change number, bias and scatter. The average settles while bias stays. Opens at 3 readings, 0.4 K bias and 0.10 K scatter. | validating-performance | Fixed list of random numbers and an exact 303.0 K reference |

## Notation

Use vacuum wavelength λ₀ (m) on all spectra, frequency ν (Hz), medium wavelength λₘ (m), vacuum light speed c (m/s), and refractive index n (dimensionless). Photon energy Q (J), radiant flux Φ (W), area A (m²), solid angle Ω (sr), irradiance E (W/m²), radiant intensity I (W/sr), exitance M (W/m²), radiance L (W/(m²·sr)), and spectral radiance Lλ or Planck radiance Bλ (W/(m²·sr·m) internally, per µm where stated). Temperature T is in K and ε is emissivity. Focal length f, object distance u, image distance v, aperture diameter D, pitch p and image height z are in m. F-number N is dimensionless. Spatial frequency ξ is in cycles/m of image space. Path length ℓ is in m, extinction coefficient κ in m⁻¹ and transmission τ is dimensionless. Exposure time t is in s and photon conversion efficiency η is dimensionless. S, B and Dₑ denote electron counts for signal, background and dark charge respectively. Noise σ with a subscript takes the units of the measured quantity.

## Future candidates

Interferometers, grating spectroscopy, polarisation optics, near-field diffraction, thick-lens and multi-element optical design, pupil engineering, detailed detector electronics, integrating-sphere metrology, colourimetry and line-by-line atmospheric transport can be developed as electives. Each requires additional laboratory or mathematical preparation.

## Excluded topics

- Weapon targeting and guidance
- Surveillance and countermeasure design
- High-power directed-energy systems

## Review record

- Author technical checks cover SI conversions, benchmark examples and model limits. Focused Node coverage checks exercise the standalone course manifest.
- Independent technical review by Codex, 3 December 2026, checked worked results, answer keys and lab defaults and limits. The capstone now distinguishes brightness-temperature residual from corrected temperature acceptance and uses an uncertainty-aware reference rule. The thermal exercise changes baseline emissivity and surroundings separately. Corrected the ESA attribution and added a public technical radiometry reference alongside the Arizona syllabus.
- Registry integration and responsive browser checks passed in Chromium and WebKit. Independent instructional review by Claude Sonnet, 3 December 2026, recomputed the worked and scored answers and checked progression and lab controls. The diffraction lab now teaches Airy radius first, all six unit checks use fresh transfer questions, and a worked example connects radiance, irradiance, charge and noise. Added an exposure comparison to the capstone and allotted more time for the advanced contrast and validation lessons. Human subject-matter expert approval is pending.

### Drawing and lab rebuild, 24 December 2026

- Each of the 21 lessons now opens with an everyday explanation and has 3 to 5 drawings, 72 in all. The course had seven drawings before. Captions, labels and shapes carry the meaning without colour. Greys in the camera pictures stay the same in both themes.
- Five labs were rebuilt and six were added. The diffraction lesson has its own lab for the image of a single point. The Node tests cover the new models: total and band radiance, the sharing of reflected and emitted light, the Airy pattern, the width of a defocused mark, rays through a flat block, two-reference correction and averaging.
- The solar temperature, solar radius and distance, the eye-response curve and the atmospheric-window shape in the drawings are teaching values without a listed source. The window drawing has no numerical transmission scale.
- The exposure lab now uses a dark rate of 1,800 electrons a second, so it opens on the ratio of 17.3 worked out in the lesson. It used 1,000 before.
- Checks: 15 course Node tests and the shared drawing and equation-term tests pass. All 391 equation terms have a definition. The course browser file passes in Chromium at 320 and 1280 px, including every low, middle and high combination of each lab. Separate checks with wide letters at 320, 375 and 1280 px, with 200% text and with every drawing expanded found no unresolved course fault and no browser error.
