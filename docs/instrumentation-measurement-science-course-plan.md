# Instrumentation & Measurement Science course plan

## Audience and scope

Applied entry for STEM professionals, including software engineers who work with physical data. On entry, read axes and units, rearrange a straight-line equation, find a simple mean and recognise voltage and resistance. The course teaches variance, local sensitivity, sampling and coverage in context. No equipment, software setup or prior metrology course is required. Study estimates sum to 246 minutes and include practice and labs. The four unit reviews and project are additional work.

Use SI units, international English and original explanations. The supplied Batch 17 scope and preflight establish the boundaries. All field, bench and experiment numbers are synthetic teaching fixtures. The labs run immediately with default settings. The planning checkpoint is the committed plan before authoring.

## Preparation by stage

| When | Learner preparation | Where to prepare |
| --- | --- | --- |
| Foundations | Read scales, use prefixes and distinguish a temperature value from a difference. | Entry algebra, then `define-the-measurand`. |
| Foundations | Follow a sensor output through a voltage measurement. | Local explanation in `compare-instrument-channels` and optional Electrical Engineering Fundamentals → `from-sensor-to-reading`. |
| Calibration | Read a slope and invert a straight line. Inspect offset and residual. | Explanation bridge `read-a-calibration-curve` before `fit-and-check-calibration`. |
| Acquisition | Differentiate a steady reading from a time response. Read a low-pass filter's purpose and convert period to frequency. | `why-timing-matters`, `measure-step-response`, and optional Electrical → `op-amps-filters` and Digital Signal Processing → `sampling-and-aliasing` at first use. |
| Uncertainty | Distinguish a reading's spread from the spread of repeated means. | `read-measurement-distributions` and optional Probability, Statistics & Data Analysis → `variation-and-uncertainty`. |
| Uncertainty | Scale an input change into output units and reason about common shifts. | Local slope example in `propagate-inputs`, built on the calibration bridge. |
| Application | Connect wavelength and optical power, compare an observation with a model and state the test domain. | Local optical comparison, optional EO/IR → `radiometric-quantities`, and Verification, Validation & Accreditation → `uncertainty-quantification`. Radar, LiDAR and Photonics are further study. |

## Sources and two independent maps

Sources inspected on 11 December 2026. The international guide and the US handbook were read from their own primary publications. Their contents were mapped independently. Section designations in the lessons narrow each claim to its scope.

1. JCGM Working Group 1. *Evaluation of measurement data — Guide to the expression of uncertainty in measurement*. JCGM 100:2008, GUM 1995 with minor corrections. [BIPM primary text](https://www.bipm.org/documents/20126/2071204/JCGM_100_2008_E.pdf).
2. NIST/SEMATECH. *e-Handbook of Statistical Methods*, chapter 2, *Measurement Process Characterization*. [Chapter and navigation](https://www.itl.nist.gov/div898/handbook/mpc/mpc.htm), [detailed contents](https://www.itl.nist.gov/div898/handbook/mpc/mpc_d.htm).
3. JCGM Working Group 2. *International vocabulary of metrology — Basic and general concepts and associated terms*, third edition with minor corrections, JCGM 200:2012. Define the terms with §§2.1–2.4, 2.13–2.25, 2.39–2.45, 3.1–3.3 and 4.12–4.24. Use the VIM definitions of bias and reproducibility when the older handbook uses different language. [BIPM primary text](https://www.bipm.org/documents/20126/2071204/JCGM_200_2012.pdf).
4. Barry N. Taylor and Chris E. Kuyatt. *Guidelines for Evaluating and Expressing the Uncertainty of NIST Measurement Results*, NIST Technical Note 1297, 1994. §§2–7 and Appendices A–B support Type A/B, combined uncertainty with covariance, and scoped use and reporting of coverage factors. NIST's policy applies to its own results. [NIST primary text](https://www.nist.gov/system/files/documents/2017/05/09/tn1297s.pdf).
5. BIPM. *The International System of Units*, 9th edition concise summary, 2019. Base and derived units, prefixes, kelvin and degree Celsius. [BIPM summary](https://www.bipm.org/documents/20126/41483022/SI-Brochure-9-concise-EN.pdf/2fda4656-e236-0fcb-3867-36ca74eea4e3?download=true&version=1.2).
6. Weston L. Tew. *Calibration of Cryogenic Resistance Thermometers between 0.65 K and 165 K on the International Temperature Scale of 1990*, NIST SP 250-91, §1.4.1. Supports the fractional step-response convention and conditions dependence. The river probe uses an independently stated first-order teaching model. [NIST primary text](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.250-91.pdf).
7. Walt Kester, Analog Devices. *MT-001: Taking the Mystery out of the Infamous Formula “SNR = 6.02N + 1.76dB,” and Why You Should Care*, pp. 1–2, and *MT-002: What the Nyquist Criterion Means to Your Sampled Data System Design*, pp. 2, 4–8. Supports the ideal converter and sampled-data treatment. [MT-001](https://www.analog.com/media/en/training-seminars/tutorials/MT-001.pdf), [MT-002](https://www.analog.com/media/en/training-seminars/tutorials/MT-002.pdf).
8. Thomas C. Larason and Jeanne M. Houston. *Spectroradiometric Detector Measurements: Ultraviolet, Visible, and Near Infrared Detectors for Spectral Power*, NIST SP 250-41-08, 2008. Supports spectral power responsivity and transfer standards. NIST's calibration programme clarifies spatial variation and wavelength dependence. [Publication](https://www.nist.gov/publications/spectroradiometric-detector-measurements-ultraviolet-visible-and-near-infrared), [Programme](https://www.nist.gov/programs-projects/spectral-responsivity-measurements-and-spatial-spectral-power-responsivity).
9. NIST/SEMATECH. *e-Handbook of Statistical Methods*, chapter 5, §5.3.3.2, *Randomized block designs*. Supports comparisons within blocks and random assignment. [NIST handbook](https://www.itl.nist.gov/div898/handbook/pri/section3/pri332.htm).

### JCGM 100:2008 guidance map

| Contents | Course destination |
| --- | --- |
| §§0–3 and Annex B. Introduction, scope, definitions, basics, error, correction and use. | `from-question-to-reading`, `compare-readings`, `trace-the-reference`, `why-uncertainty-matters`. |
| §4 and Annexes C–D. Input estimates, Type A, Type B, statistical and conceptual background. | `read-measurement-distributions`, `evaluate-standard-uncertainty`. Historical interpretation and additional statistical definitions deferred. |
| §5 and Annex E. Combined uncertainty, uncorrelated and correlated inputs, justification. | `propagate-inputs`, `build-an-uncertainty-budget`. Formal justification and higher-order expansion deferred. |
| §§6–7, Annex F and Annex G. Expanded uncertainty, practical considerations, confidence and degrees of freedom, reporting. | `build-an-uncertainty-budget`, `validate-and-report`. Effective degrees of freedom and numerical coverage methods deferred. |
| §8 and Annex H. Procedure and examples. | `compare-field-and-bench-evidence`, `validate-and-report` and capstone use new synthetic cases. The annex's instrument-specific examples are deferred. |
| Annexes A, J, bibliography and index. Recommendations, symbols and reference apparatus. | Guidance provenance and the notation below. Institutional history and full symbol inventory are deferred. |

### NIST/SEMATECH Measurement Process Characterization map

| Contents | Course destination |
| --- | --- |
| §2.1 Characterization, bias, repeatability, reproducibility, stability and check standards. | `compare-readings`, `trace-the-reference`, `separate-hysteresis-and-drift`, `design-a-measurement-study`. |
| §2.2 Process control and short-/long-term variability. | `separate-hysteresis-and-drift`, `design-a-measurement-study`, `validate-and-report`. Formal control-chart design deferred. |
| §2.3 Calibration issues, artefacts, designs, process control, instrument models, validation, use and uncertainty. | `why-calibrate`, `read-a-calibration-curve`, `fit-and-check-calibration`, `separate-hysteresis-and-drift`, `build-an-uncertainty-budget`. Formal multi-artefact design matrix and full artefact catalog deferred. |
| §2.4 Gauge repeatability and reproducibility, collection, variability, resolution, linearity, hysteresis, drift, configurations and remedies. | `compare-readings`, `fit-and-check-calibration`, `separate-hysteresis-and-drift`, `design-a-measurement-study`. Nested variance-component estimation deferred. |
| §2.5 Uncertainty inputs, evaluations, propagation, budget, expanded uncertainty and uncorrected bias. | `evaluate-standard-uncertainty`, `propagate-inputs`, `build-an-uncertainty-budget`, `validate-and-report`. General treatment of uncorrected bias and degrees of freedom deferred. |
| §§2.6–2.7 Instrument cases and references. | `compare-instrument-channels` and `compare-field-and-bench-evidence` teach transfer with synthetic data. Reproduction of full datasets and Dataplot analysis deferred. |

### Approved coverage overlay

| Coverage | Destination |
| --- | --- |
| Measurement principles, systems, traceability, units and standards | Foundations unit. |
| Accuracy, precision, resolution, random uncertainty, bias, systematic error, repeatability and reproducibility | `compare-readings`, `design-a-measurement-study`, `evaluate-standard-uncertainty`. |
| Calibration, static transfer functions, models, sensitivity, linearity, hysteresis and drift | Calibration unit. |
| Response time, dynamic behaviour, noise, signal conditioning, gain, filters, conversion, sampling, quantization and acquisition | Acquisition unit. |
| Electrical, optical, thermal and mechanical devices and environmental effects | `compare-instrument-channels`, `separate-hysteresis-and-drift`, `measure-step-response`, `compare-field-and-bench-evidence`. |
| Experimental design, measurement system analysis, propagation, Type A/B, combined and expanded uncertainty, budgets, validation and reporting | `design-a-measurement-study` and Uncertainty and evidence unit. |

## Exact lesson sequence

| ID and title | Min | Opening problem, teaching sequence and first-use terms | Recommended first | Planned media |
| --- | ---: | --- | --- | --- |
| **Group 1 · Build a measurement chain** | | **Unit 1 · Foundations** | | |
| `from-question-to-reading` · From a stream to a reported value | 5 | Two stations post different temperatures. Walk through metrology, measurand, transducer, indication and reported result. Explanation only. | Entry | Chain figure |
| `define-the-measurand` · Say what the number measures | 9 | Surface or submerged reading? Specify location, depth, time and unit, then distinguish an absolute value from a difference. | `from-question-to-reading` | — |
| `compare-readings` · Compare closeness, scatter and resolution | 11 | Two displays disagree with a bath reference. Define accuracy, precision, resolution, error, bias, repeatability and reproducibility. | `define-the-measurand` | Dot figure |
| `trace-the-reference` · Follow a result back to a reference | 10 | A replacement probe has a certificate. Introduce calibration, standard, check standard, uncertainty and traceability. | `compare-readings` | Traceability figure |
| `compare-instrument-channels` · Choose a sensor for the quantity | 11 | One station needs four kinds of reading. Compare electrical, thermal, mechanical and optical paths and environmental influences. | `trace-the-reference` | — |
| **Unit 2 · Calibration and measurement studies** | | | | |
| `why-calibrate` · Learn what a reference can correct | 5 | Readings agree at one point and separate elsewhere. Distinguish adjustment, calibration and verification. Explanation only. | `trace-the-reference` | — |
| `read-a-calibration-curve` · Read offset, slope and residual | 7 | A voltmeter changes by a fixed amount for a bath step. Introduce static transfer function, sensitivity, offset and residual. Explanation-only bridge. | `why-calibrate` | — |
| `fit-and-check-calibration` · Fit a curve and test it on new points | 14 | A midpoint may break a line through two references. Invert the fit, check residuals, interpolation and range of use. | `why-calibrate`, `read-a-calibration-curve` | Calibration lab |
| `separate-hysteresis-and-drift` · Separate direction, drift and environment | 12 | The same reference reads differently after a later run. Define hysteresis, drift and influence quantities. | `fit-and-check-calibration` | Drift lab |
| `design-a-measurement-study` · Make a comparison that can explain disagreement | 14 | Operators and days change together. Teach repeated measurements, crossing, blocking, randomisation and measurement system analysis. | `compare-readings`, `separate-hysteresis-and-drift` | Study figure |
| **Group 2 · Capture a changing signal** | | **Unit 3 · From sensor voltage to data** | | |
| `why-timing-matters` · Decide what the logger must catch | 5 | A short event disappears from the daily record. Follow response time, conditioning, sampling and storage. Explanation only. | `compare-instrument-channels` | — |
| `measure-step-response` · Measure how fast a sensor responds | 13 | A probe moved into a warm bath catches up gradually. Teach step, time constant, settling and attenuation of fast events. | `why-timing-matters` | Response lab |
| `condition-a-signal` · Amplify and filter without losing the signal | 12 | A small probe voltage shares its cable with interference. Teach gain, noise, bandwidth, low-pass filtering, headroom and clipping. | `measure-step-response` | Conditioning figure |
| `sample-and-quantize` · Choose when to sample and how finely to record | 15 | A fast oscillation looks slow on a logger. Teach sampling interval, aliasing, analogue filtering, quantization and converter levels. | `condition-a-signal` | Sampling lab |
| `design-data-acquisition` · Keep timing and context with each sample | 11 | A pressure peak and a temperature marker disagree in time. Teach clock alignment, missingness, channel metadata and storage policy. | `sample-and-quantize` | Acquisition figure |
| **Group 3 · Turn evidence into a result** | | **Unit 4 · Uncertainty and evidence** | | |
| `why-uncertainty-matters` · Ask what a defensible result needs | 5 | Two reports round to the same value and support different decisions. Introduce uncertainty, measurement model and evidence. Explanation only. | `trace-the-reference`, `design-data-acquisition` | — |
| `read-measurement-distributions` · Read spread in measurements and means | 7 | Two same-centre sets have different spread. Introduce distribution, variance, standard deviation, independence and expected averaging behaviour. Explanation-only bridge. | `why-uncertainty-matters` | Distribution figure |
| `evaluate-standard-uncertainty` · Put different uncertainty evidence on one scale | 15 | Compare repeated bath records, a certificate and a resolution bound. Evaluate Type A and Type B standard uncertainties. | `why-uncertainty-matters`, `read-measurement-distributions` | Distribution lab |
| `propagate-inputs` · Carry shared and independent effects through a model | 16 | Two probes share one reference. Teach local sensitivity coefficient, covariance, correlation and signed effects for sum/difference. | `evaluate-standard-uncertainty` | — |
| `build-an-uncertainty-budget` · Build and expand an uncertainty budget | 16 | A team needs comparably scaled evidence. Build budget, combine standard uncertainties, apply and explain the coverage factor. | `propagate-inputs` | Budget lab |
| `compare-field-and-bench-evidence` · Transfer the method to a detector and an experiment | 16 | Compare corrected optical power and a paired stream experiment. Teach spectral responsivity, dark correction, pairing, shared effects and independent observations. | `design-a-measurement-study`, `build-an-uncertainty-budget` | Optical figure |
| `validate-and-report` · Validate a result and write a report another team can use | 17 | A station report must survive a held-out and field check. Teach fitness for purpose, measurement scope and limitations, raw-data lineage and disposition. | `compare-field-and-bench-evidence` | Report figure |

## Cases, assessment and media

- **Stream station.** A fixed, shaded point at 0.30 m depth uses a thermal probe, electrical readout and logger. Its slowly varying temperature product and short-event capability are assessed separately. Two reference points establish a calibration, an independent midpoint checks it, and later standard checks flag drift. The capstone asks for the corrected mean, bounded budget, justified reporting, dynamic limits and validation plan. The case's independent uncertainty rows are synthetic inputs. The paired comparison teaches common effects separately.
- **Optical transfer.** A shielded bench with a stable narrowband light-emitting diode uses a photodiode, a dark reading and known spectral responsivity to report power at a specified detector plane. Changing wavelength, geometry or dark level can invalidate the comparison. Relate measurement scope to passive EO/IR, civilian LiDAR distance and weather Radar calibration.
- **Experiment.** Compare two treatments within each stable bath block, randomise order, repeat across blocks, keep sensor swaps and test conditions explicit, and report a paired difference that carries independent effects and handles shared offsets. Relate held-out observations to VV&A.
- **Assessment.** Worked case and fresh revealable transfer in each of 16 technical lessons. Scored lesson checks sample core calculations or choices. Four cumulative unit reviews use retrieval links. The capstone includes a reproducible report task, criterion-based self-review and objective scored items that exercise correction, dynamics, covariance and decision language. Introductions and bridges have no scored or revealable practice.
- **Figures.** Nine static figures listed in the outline. Use token colours, solid or marker evidence, dashed models, labelled criteria, and captions that preserve the meaning at narrow width. Use shared PlotKit, native ranges, accessible exact-value tables when appropriate, and six independent lazy lab components. Initial visual direction is Batch 16 and preflight pending Batch 17 integration guidance.

## Labs and analytical witnesses

| Lab and placement | Controls, assumptions and limits | Independent witness |
| --- | --- | --- |
| Calibration at `fit-and-check-calibration` | A curvature perturbation shifts holdout points while the two endpoint reference values remain fixed. Set an indicated voltage to invert the endpoint line. Signal is synthetic. Usable interval 10–30 °C. | 1.10 V at 10 °C and 2.10 V at 30 °C give 0.050 V/°C and 0.60 V offset. 1.60 V maps to 20 °C. Midpoint 1.64 V has +40 mV residual or +0.8 °C under the inverse. |
| Drift at `separate-hysteresis-and-drift` | Change directional gap and daily trend. Read paired observations of a stable reference. Model assumes additive effects and fixed order-independent noise of zero. | Gap 0.4 °C and rate 0.05 °C/day produce +0.35 and −0.05 °C on day 3. Zero gap collapses branches. |
| Response at `measure-step-response` | Set a first-order time constant and pulse duration. Compare ideal input and predicted output. No pure delay, overshoot, saturation or sensor noise. | A 10 °C step with time constant 5 s rises 6.321 °C at 5 s, 9.502 °C at 15 s. A 2 s pulse peaks 3.297 °C above baseline at its end. |
| Sampling at `sample-and-quantize` | Set sampling rate and bit depth on a single 7 Hz tone with an optional ideal analogue rejection demonstration. Uniform clock, ideal converter and no jitter. | 10 samples/s folds 7 Hz to 3 Hz, 20 samples/s resolves 7 Hz. In a 4 V span, an ideal 8-bit code bin is 15.625 mV. |
| Distributions at `evaluate-standard-uncertainty` | Set count, spread and common shift for a stable independent model. Compare model distributions for reading and mean. Offset is shared across each group. | With standard deviation 0.4 °C and n=4, the mean distribution has 0.2 °C standard deviation. A +0.3 °C common shift moves both centres +0.3 °C. |
| Budget at `build-an-uncertainty-budget` | Change correlation between two uncertainty rows and coverage multiplier. Compare signed sum and difference contributions. First-order and symmetric expansion display. | Independent 0.20, 0.30 and 0.10 °C combine to 0.374166 °C, expanded to 0.748331 °C at k=2. At correlation +1 the first two give 0.50 °C for sum and 0.10 °C for difference before the third term. |

Use temperature estimate T in °C, indicated voltage V in volts, line intercept b in volts, slope m in V/°C, residual r in volts, elapsed time t and constant τ in seconds. Use f, fₛ and fₐ in Hz, bin width q in volts, N for bits and n for count. Use s for observed sample standard deviation, u for standard uncertainty, u꜀ for combined uncertainty, U for expanded uncertainty, cᵢ for a signed local sensitivity coefficient and ρ for correlation. Use I for photocurrent, I₀ for dark current, R for responsivity and P for power.

## Future candidates and boundaries

Full errors-in-variables or weighted nonlinear fitting, degrees-of-freedom calculations, asymmetric or Monte Carlo coverage intervals, higher-order propagation, full gauge variance-component estimation, national-laboratory realisation procedures, formal conformity rules and accreditation workflows require more preparation. Sensor physics and DSP derivations belong to the named sibling courses. No additional exclusions from the approved civilian coverage are needed.
