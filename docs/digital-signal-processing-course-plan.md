# Digital Signal Processing course plan

## Audience and scope

Course ID `digital-signal-processing`. Uses the brief's default audience of STEM professionals, including software engineers entering a new discipline, and its default scope of shared undergraduate DSP followed by civil engineering practice. Clocked measurements begin with graphs and algebra. The sampling calculation then uses sine and cosine for a repeating trace. The Transform analysis unit requires basic complex arithmetic and a unit rotation, with a refresher and optional links to Applied Engineering Mathematics at the point of use. Lesson examples use readable indexed lists. The capstone can be completed with basic coding or a spreadsheet. Applied Engineering Mathematics owns general complex algebra, Probability, Statistics & Data Analysis owns inference and noise foundations, and Radar owns radar applications. Examples use synthetic audio, temperature and vibration in SI units with international English. The checkpoint was cleared at `663e44a`.

Allow 265 minutes, including 29 minutes for seven introductory readings, 164 minutes for 12 practice lessons, 22 minutes for five unit checks and 50 minutes for the capstone. The first group starts with clocked measurements and reaches system analysis. The second uses a quarter-turn example and a geometric series to introduce frequency and transform methods. The third uses those methods to work through a symmetric filter and its gain and delay checks before specifying rate changes.

## Sources

All accessed 3 December 2026. UT Austin, UToledo and MIT serve as independent curriculum cross-checks. MIT teaching materials and the SciPy API definition support the equations. Example inputs, criteria and numerical cases are original synthetic teaching data.

- Güner Arslan, University of Texas at Austin, [EE 351M Digital Signal Processing, lecture index](https://signal.ece.utexas.edu/~arslan/courses/dsp/), lectures 1–26. Topic coverage and mainstream undergraduate sequencing. The index was accessible, with slide decks linked as PowerPoint files.
- University of Toledo Department of Electrical Engineering and Computer Science, [EECS 4380 Digital Signal Processing course syllabus](https://www.utoledo.edu/engineering/electrical-engineering-computer-science/current-students/syllabi/eecs-4380-digital-signal-processing.html), Topics and Student Learning Objectives, updated 15 July 2024. Includes convolution, correlation, transform analysis, filter implementation and multirate systems.
- Alan V. Oppenheim, MIT OpenCourseWare, [6.341 Discrete-Time Signal Processing syllabus](https://ocw.mit.edu/courses/6-341-discrete-time-signal-processing-fall-2005/pages/syllabus/) and [lecture notes](https://ocw.mit.edu/courses/6-341-discrete-time-signal-processing-fall-2005/pages/lecture-notes/), Fall 2005. Especially lectures 2, 4–11, 15–19 and 21 for phase, sampling, filter design, multirate analysis and finite-record spectra.
- Alan V. Oppenheim, MIT OpenCourseWare, [RES.6-008 Digital Signal Processing study materials](https://ocw.mit.edu/courses/res-6-008-digital-signal-processing-spring-2011/pages/study-materials/), Spring 2011 publication. Lectures 2–10 for sequences, linear systems, DTFT, z-transform, DFT and circular convolution, and 11–20 for digital filter structures, design and the FFT.
- Alan V. Oppenheim, MIT OpenCourseWare, [RES.6-007 Signals and Systems, lecture 11](https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/resources/lecture-11-discrete-time-fourier-transform/), Spring 2011 publication. DTFT conventions and the connection between convolution and multiplication.
- SciPy developers, [`scipy.signal.correlate` API reference](https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.correlate.html), Notes. Full linear correlation, conjugation, zero extension and lag ordering.

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| Introduction, discrete sequences and conversion | UT 1–3, 7, 24 · UToledo Topics · MIT 1, 4, 6 | `sampled-signals`, `sampling-and-aliasing`. Covers ideal reconstruction and scalar quantisation. Converter architecture and oversampled noise shaping deferred. |
| LTI, difference equations, stability and convolution | UT 3–4 · UToledo SLOs 1–2 | `discrete-lti-systems`, `impulse-response-and-convolution` |
| Discrete convolution and correlation | UToledo description | `impulse-response-and-convolution`, `correlation-and-lag` |
| Continuous and discrete Fourier analysis, properties and LTI frequency response | UT 5–7, 10–12 · UToledo SLOs 4–5 · MIT 2, 4 | `discrete-time-fourier-transform`, `z-transform-and-stability`. Continuous-time Fourier analysis is reference context. Fractional-delay design and general magnitude-phase relationships deferred. |
| z-transform, inverse and rational response | UT 8–11 · UToledo SLO 3 | `z-transform-and-stability`. Invert simple rational transforms by a geometric series and region of convergence. General inverse-transform methods deferred. |
| Minimum-phase and all-pass systems | UT 13 · MIT 3 | Deferred. Requires a deeper treatment of phase and system factorisation. |
| Generalised linear phase, FIR structures and design by windowing | UT 14–15, 17 · UToledo SLOs 2, 7 · MIT 2, 7, 9 | `fir-filter-design` |
| Recursive structures and IIR design from continuous-time prototypes | UT 15–16 · UToledo SLOs 2, 7 · MIT 7–8 | `iir-filter-design`. One-pole design and second-order sections. Full prototype transformations deferred. |
| Optimum FIR approximation | UT 18 | Deferred. Window design suffices for the initial specification and verification exercise. |
| Discrete Fourier series, DFT and Fourier-domain linear filtering | UT 19–20 · UToledo Topics and SLO 6 · MIT 15–16 | `dft-and-fft`. Fourier series coefficients for the implied periodic sequence. |
| FFT and spectral analysis | UT 21–22 · UToledo Topics · MIT 17, 19, 21 | `dft-and-fft`, `windows-and-spectral-measurement`. Radix-2 decomposition and short-time analysis. |
| Periodogram, Goertzel and chirp transform | MIT 18, 20 | Deferred. Stochastic spectral estimation needs probability preparation. Alternate transforms address specialised computational needs. |
| Rate change, decimation, interpolation, polyphase and multichannel systems | UT 23 · UToledo SLO 8 · MIT 5, 10–11, 22 | `resampling`. Integer and rational conversion and polyphase computation. Modulated filter banks deferred. |
| Finite precision | UT 25 · MIT 6–7 | `sampled-signals`, `iir-filter-design`. Amplitude quantisation and coefficient/precision checks. Fixed-point error analysis deferred. |
| Linear prediction, all-pole models, Levinson–Durbin and adaptive filters | UT 26 · MIT 12–13 | Deferred. Model estimation and adaptation need additional preparation. |
| Guest lecture, Caruso audio example and exams | MIT 14, 23, syllabus | Original civil vibration project and cumulative assessments. |

## Outline

**Foundations** follows a time-domain measurement from sample clock through system output. **Frequency and transforms** develops frequency-response reasoning and finite-record analysis. **Engineering practice** selects, compares and verifies filters and rate converters.

| Unit | Lesson ID | Outcome | Prerequisites | Media |
| --- | --- | --- | --- | --- |
| Clocked measurements | `what-is-a-digital-signal` | Explain what a sample records and what makes a collection of readings a signal. | Entry | Figure |
| Clocked measurements | `sampled-signals` | Convert a sample index into a time and separate timing from amplitude quantisation. | `what-is-a-digital-signal` | Figure, Lab |
| Clocked measurements | `what-the-clock-can-miss` | Explain how two different continuous rhythms can leave the same readings. | `sampled-signals` | Figure |
| Clocked measurements | `sampling-and-aliasing` | Predict where a real tone folds and specify pre-sampling protection. | `what-the-clock-can-miss`, `sampled-signals` | Figure, Lab |
| Discrete systems | `what-a-discrete-system-does` | Distinguish an input, an output and the memory used by a processing rule. | `sampled-signals` | Figure |
| Discrete systems | `discrete-lti-systems` | Test linearity, time invariance, causality and bounded-input bounded-output stability. | `what-a-discrete-system-does`, `sampled-signals` | Figure, Lab |
| Discrete systems | `impulse-response-and-convolution` | Predict finite output by superposing shifted impulse responses. | `discrete-lti-systems` | Figure, Lab |
| Discrete systems | `correlation-and-lag` | Recover a signed delay between finite traces and report limitations. | `impulse-response-and-convolution` | Figure, Lab |
| Transform analysis | `what-a-frequency-view-shows` | Relate a time trace and a frequency description to the same signal. | `what-the-clock-can-miss`, `impulse-response-and-convolution` | Figure |
| Transform analysis | `discrete-time-fourier-transform` | Predict steady-state gain and phase from an impulse response. | `what-a-frequency-view-shows`, `sampling-and-aliasing`, `impulse-response-and-convolution` | Figure, Lab |
| Transform analysis | `how-a-recursive-memory-fades` | Connect a shrinking or growing sequence to the stability question behind the z-transform. | `discrete-time-fourier-transform` | Figure |
| Transform analysis | `z-transform-and-stability` | Recover an impulse response and determine stability from the region of convergence. | `how-a-recursive-memory-fades`, `discrete-time-fourier-transform` | Figure, Lab |
| Finite-record spectra | `a-spectrum-from-a-short-record` | Distinguish the spacing of a display’s frequency marks from its ability to separate nearby tones. | `discrete-time-fourier-transform` | Figure |
| Finite-record spectra | `dft-and-fft` | Map bins to physical frequencies and size padding for linear convolution. | `a-spectrum-from-a-short-record`, `discrete-time-fourier-transform` | Figure, Lab |
| Finite-record spectra | `windows-and-spectral-measurement` | Choose window, record length and padding for a spectral measurement. | `dft-and-fft` | Figure, Lab |
| Filters and rate conversion | `what-a-digital-filter-keeps` | Distinguish filtering a sequence from changing the times at which it is represented. | `impulse-response-and-convolution`, `windows-and-spectral-measurement` | Figure |
| Filters and rate conversion | `fir-filter-design` | Build a low-pass FIR and check gain and latency. | `what-a-digital-filter-keeps`, `impulse-response-and-convolution`, `discrete-time-fourier-transform`, `windows-and-spectral-measurement` | Figure, Lab |
| Filters and rate conversion | `iir-filter-design` | Design and verify a one-pole smoother and interpret implementation trade-offs. | `z-transform-and-stability`, `fir-filter-design` | Figure, Lab |
| Filters and rate conversion | `resampling` | Specify the filter, gain and operation ordering for a rational rate conversion. | `sampling-and-aliasing`, `fir-filter-design` | Figure, Lab |

## Labs

Every lab draws the mechanism beside its result and computes both from `labs/models.js`.

- **Choose a clock and a scale.** Set the sample rate, the step between levels and the top of the range, and see the error of every reading. Opens at 2 Hz, 0.5 °C and 21 °C.
- **Compare aliased tones.** Vary the source frequency and the sample rate. Opens at 25 Hz on an 80 Hz clock. Two zero-phase cosines share all sample values, and a folding chart shows where any tone is reported.
- **Change the input or change the output.** Apply a scale and a delay before or after one of four rules and compare the outputs. Opens with the two-point average and a scale of −1.
- **Build convolution one shift at a time.** Select one input sample and one output index. Each row is a scaled, shifted copy of the response, and the last row adds the columns. The finite records use zero extension without wraparound.
- **Slide a template along a trace.** Set the lag and read the score. A repeating trace gives several equal peaks, and a rising offset moves the largest score to lag 12.
- **Turn the taps and read the gain.** Set a tone and see each tap as a turned arrow, the sum, the gain curve and the tone before and after. Opens at 20 Hz with taps ½, ½.
- **Move a pole across the unit circle.** Set a real pole from 0.4 to 1.8 and choose the causal or left-sided response. Opens at 0.5.
- **Match a record against one bin.** Multiply 16 samples by a turning reference and place the products tip to tail. Opens with two cycles and bin 2.
- **Inspect finite-record spectra.** Vary the tone, zero padding and record length, and add a second tone 0.5 Hz higher. Amplitudes are divided by the sum of the window weights. No measurement noise is modelled.
- **Design taps against three limits.** Set the cutoff, the number of taps and the window. Opens with the five-tap example, which misses the 30 Hz limit. A 14 Hz cutoff meets all three.
- **Compare a recursive step response.** Vary the pole around the stability boundary and step round the loop. The input gain stays fixed at 0.25 to keep the pole-at-one case observable. Stable unit-gain design is treated separately in the lesson.
- **Filter before retaining samples.** Set smoothing depth and compare the 15 Hz alias and the 5 Hz wanted component after decimation. Uses coherent synthetic tones, trims startup and assesses two specified frequencies rather than a continuous transition band.

Unit checks draw together adjacent lessons. The capstone verifies an 80 Hz vibration-logging pipeline reduced to 40 Hz against specified pass gain, alias suppression and delay limits. Scored decisions assess reasoning. A separate rubric checks the learner's reproducible evidence.

## Notation

`n` is a sample index, `k` a bin index (or a summation index local to a formula), `ℓ` a lag in samples and `m` an output index. `t` and `T_s` are time and sampling interval in seconds. `f` and `f_s` are physical frequency and sample rate in hertz, `ω` is digital angular frequency in rad/sample. `x`, `y`, `h` are input, output and impulse response. `X`, `Y`, `H` denote their transforms with argument distinguishing conventions. `N` is transform size, `R` observed sample count, `L` and `M` are integer expansion and decimation factors. The signal unit depends on the sensor.

## Future candidates

General inverse z-transform methods, minimum-phase/all-pass design, advanced linear-phase types, equiripple approximation, analog prototype transformations, fractional delay, converter architectures and oversampled noise shaping, fixed-point analysis, advanced spectral estimators, alternate transforms, modulated filter banks, prediction and adaptive methods. These extend beyond the evidence and engineering decisions taught here.

## Excluded topics

Weapons, targeting and attack applications are excluded under the civil-use scope. Radar interpretation is covered by the Radar course.

## Review record

Implementation verification, 3 December 2026: Checked the manifest and routes in an isolated catalog, rendered the lesson equations through Markdown and KaTeX checks, and compared the model outputs with independent limits or closed-form results. The four-pass project candidate gives approximately 0.9253 m/s² wanted amplitude, 0.05716 m/s² alias amplitude and 25 ms delay. The checks cover reference formulas, sample-grid aliases, finite convolution tails, coherent spectral amplitude, and the stable and unstable ends of the feedback model.

Independent Codex technical review, 3 December 2026. Verified 28 scored answers, five figures and all lab control cases, including 37,648 spectral bins. Aligned the catalog discipline and clarified the meaning and limits of the DC and Nyquist amplitude rules. The course passed the integrated Chromium checks at 320 and 1280 px in both themes. Human subject-matter expert approval is pending.

2026-12-03, independent Claude instructional review. Separated the complex rotation from the transform sum, taught the shift rule and introduced deriving a recursive transfer function. Added practical attenuation and response checks. The capstone now includes a Hann-windowed candidate for independent calculation, and the lab reports measurements for comparison. An independent finite sum gave wanted and folded amplitudes of about 0.965 and 0.217 m/s² for that candidate.

## December 2026 sequence review

A temperature record establishes time, value and scale. A wheel and two traces with coincident samples introduce frequency ambiguity. The discrete-system unit builds from one delayed reading to a single-sample response. The transform unit has separate readings for Fourier analysis and recursive memory. The finite-record reading separates frequency-bin spacing from tone resolution. The filtering unit describes finite and persistent effects before the design work. [MIT on sampling](https://ocw.mit.edu/courses/6-341-discrete-time-signal-processing-fall-2005/resources/lec04/) · [MIT on discrete systems and transforms](https://ocw.mit.edu/courses/res-6-008-digital-signal-processing-spring-2011/pages/study-materials/).

## December 2026 visual review

The course has 68 figures, up from 6, and 12 labs, up from 5. Every lesson has a figure, and every introduction has an everyday opening. Signals, spectra and filter curves are computed from the same functions as the labs. One colour keeps one meaning through the course: blue for the incoming signal, orange for the result, violet for weights and responses, green for a reference and red for aliases and errors. The 80 Hz clock, the 5 Hz wanted tone and the 25 Hz unwanted tone run from the aliasing lesson to the capstone.

Text on headroom below the Nyquist frequency now has its own concept in `sampling-and-aliasing`. Terms such as sinc, clipping, pole, zero, circular wrap and polyphase are explained where they first appear. Questions, answers and the capstone did not change.

A follow-up review corrected the drawings, labs and equation legends. The correlation lab scores only lags where the whole template lies over the trace. Its offset climbs to 24, so the offset itself moves the largest score to the last lag. The aliasing lab gives a tone at exactly half the sample rate its own warning. In `sampling-and-aliasing`, gain and the decibel are taught before the section that uses them to specify a filter. The output rate in `resampling` is written $f_{\text{out}}$.
