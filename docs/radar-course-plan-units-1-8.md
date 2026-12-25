# Radar Engineering course plan, units 1 to 8

This plan covers the figures and labs of the 53 lessons from `listening-for-an-echo` to `radar-display-formats`. The lessons hold 169 figures. Before the rebuild, 49 of the 53 lessons had one figure each.

## Where things are

- Figures are in `src/courses/radar/figures`, one file for each unit, with captions of the same name in `content/diagrams`.
- Labs are in `src/courses/radar/labs/foundations`. The functions behind both figures and labs are in the `*-models.js` files beside them.
- A lesson places its main figure with `figureAfter` and the others with `conceptFigures`.

## Colours

Each colour keeps one meaning. A dash, a shape or a label always repeats it.

| Meaning | Token |
| --- | --- |
| Transmitted wave and its settings, drawn solid | `--chart-primary` |
| Echo, received signal and measured value, echo arrows drawn dashed | `--green` |
| Prediction, truth or reference, drawn dashed or hollow | chart blue |
| Noise, clutter and ground | muted |
| Threshold or rule | warning |
| False alarm, ambiguity or missed limit | danger |
| I and Q, or a first and a second source | violet and cyan |

The colours are set in one place, `tone` in `figures/parts-a.jsx`.

## Conventions

- Range is R, delay τ and wavelength λ. The echo travels both ways, which gives the factors 2 and 4π.
- Radial speed and Doppler shift are positive when the object comes closer, in every lesson and lab.
- Wave speed is 299,792,458 m/s, except in the waveform labs, which use 150 m of range for each microsecond.

## Figures and labs

### How radar works

| Lesson | Figures | Lab and opening state |
| --- | --- | --- |
| `listening-for-an-echo` | `listening-for-an-echo`, `clap-and-echo`, `known-start` | none, introduction |
| `what-is-radar` | `what-is-radar`, `range-ring`, `drops-scatter` | `overview` (`{introductory:true}`): stage 1, rain at 10 km |
| `how-an-echo-measures-distance` | `how-an-echo-measures-distance`, `pulse-stopwatch`, `microsecond-ruler` | `pulse` (`{view:flight}`): 30 km, pulse width 1 µs, two reflectors 300 m apart, 1,000 pulses per second, folded echo at 120 km |
| `from-echo-to-display` | `from-echo-to-display`, `look-direction`, `hill-shadow` | `scopes` (`{simple:true}`): RHI beside the plan view, look bearing 32° |
| `pulse-echo` | `pulse-echo`, `slant-triangle`, `sample-clock`, `folded-echo` | `pulse`: 30 km, pulse width 1 µs, two reflectors 300 m apart, 1,000 pulses per second, folded echo at 120 km |
| `architecture-viewing-geometry` | `architecture-viewing-geometry`, `radar-signal-chain`, `slant-to-ground` | `geometry`: 10 km slant range, azimuth 30°, elevation 12°, one site |

### Radio waves & propagation

| Lesson | Figures | Lab and opening state |
| --- | --- | --- |
| `what-travels-in-a-radio-wave` | `what-travels-in-a-radio-wave`, `leaf-on-a-ripple`, `wave-orientation`, `path-changes-echo` | none, introduction |
| `radar-history-and-bands` | `radar-history-and-bands`, `early-radio-reflection`, `phase-lines-up` | `radar-history-and-bands`: 3 GHz, 2 m dish |
| `waves-polarization-farfield` | `waves-polarization-farfield`, `power-spreads`, `far-field-crests` | `waves-polarization-farfield`: antenna turned by 60° |
| `multipath-terrain-weather` | `multipath-terrain-weather`, `terrain-mask`, `bend-and-rain` | `multipath-terrain-weather`: second path 5 cm longer, amplitude 0.5 |
| `horizons-and-medium-effects` | `horizons-and-medium-effects`, `fresnel-zone`, `surface-and-sky-wave` | `propagation`: elevation 0.5°, usual bending, 30 m mast, no ridge, storm at 150 km |

### Signals, range & motion

| Lesson | Figures | Lab and opening state |
| --- | --- | --- |
| `how-echo-strength-is-described` | `how-echo-strength-is-described`, `power-is-a-rate`, `tenfold-steps` | none, introduction |
| `decibels-model-ledgers` | `decibels-model-ledgers`, `add-noise-powers`, `verify-or-validate`, `bias-and-spread` | `decibels-model-ledgers`: two noises at −95 dBm |
| `radar-range-equation` | `radar-range-equation`, `noise-floor`, `fourth-root-range`, `gain-or-area` | `range`: buoy at 20 km, 10 kW, 30 dB gain |
| `phase-as-a-place-in-a-cycle` | `phase-as-a-place-in-a-cycle`, `two-readings`, `slow-drift` | none, introduction |
| `iq-phasors-spectra` | `iq-phasors-spectra`, `iq-trace`, `same-samples` | `iq`: 250 Hz, 4 samples, no padding |
| `doppler-prf-tradeoff` | `doppler-prf-tradeoff`, `two-clocks`, `prf-trade` | `doppler`: 20 m/s straight in, 2,400 pulses per second, 5 cm wavelength |

### Antennas & beams

| Lesson | Figures | Lab and opening state |
| --- | --- | --- |
| `where-an-antenna-looks` | `where-an-antenna-looks`, `antenna-pattern`, `opening-adds` | none, introduction |
| `antenna-aperture-patterns` | `antenna-aperture-patterns`, `gain-and-area`, `ship-in-a-side-lobe` | `array`: 16 elements half a wavelength apart, equal weights |
| `civilian-antenna-families` | `civilian-antenna-families`, `wire-antennas`, `aperture-antennas`, `row-and-panel`, `sum-and-difference` | `civilian-antenna-families`: pencil beam tilted 4°, aircraft at 8 km height and 40 km distance |
| `phased-arrays-scanning` | `phased-arrays-scanning`, `where-it-adds`, `scan-budget` | `array` (`{steering:true}`): 16 elements half a wavelength apart, equal weights |
| `reflector-shaping-and-radomes` | `reflector-shaping-and-radomes`, `equal-paths`, `radome-shift` | `reflector-surface`: 30 mm wavelength, 1 mm surface error |

### Transmitters & receivers

| Lesson | Figures | Lab and opening state |
| --- | --- | --- |
| `inside-a-radar-radio` | `inside-a-radar-radio`, `filter-and-amplify`, `shared-antenna` | none, introduction |
| `transmitters-tr-isolation` | `transmitters-tr-isolation`, `amplifier-bends`, `blind-start` | `transmitters-tr-isolation`: 15 µs pulse, 1,000 per second, 5 µs recovery |
| `rf-transmitter-families` | `rf-transmitter-families`, `one-clock`, `central-or-many`, `duplexer-and-diplexer` | `rf-transmitter-families`: drifting phase, 20° per pulse, not corrected |
| `transmission-lines-waveguides` | `transmission-lines-waveguides`, `coax-and-waveguide`, `gentle-transition` | `matching`: 100 Ω load on a 50 Ω line |
| `rf-subassemblies` | `rf-subassemblies`, `filter-passes`, `pin-switch`, `encoder-delay` | `rf-subassemblies`: reflection 0.3, directivity 30 dB |
| `receiver-noise-calibration` | `receiver-noise-calibration`, `faint-and-strong`, `clock-offset` | `receiver-noise-calibration`: 2 dB cable loss, 20 dB gain |
| `receiver-architectures` | `receiver-architectures`, `gain-over-time`, `wide-and-narrow-noise` | `receiver-architectures`: local oscillator 100 MHz, wanted 110 MHz, other signal 92 MHz, no filter |
| `radar-bench-measurement` | `radar-bench-measurement`, `slow-scope`, `reference-plane` | `radar-bench-measurement`: 0.07 m cable at 1 GHz, zero at the instrument |
| `waveguide-modes-and-rf-devices` | `waveguide-modes-and-rf-devices`, `slow-near-cutoff`, `electron-bunching` | `waveguide-modes`: 10 GHz in a guide 24 mm wide |
| `low-power-radar-metrology-lab` | `low-power-radar-metrology-lab`, `phase-noise-skirt`, `angle-halves-speed` | `bench-delay`: extra delay 0, reflector at 4 m, not corrected |

### Waveforms & processing

| Lesson | Figures | Lab and opening state |
| --- | --- | --- |
| `what-a-waveform-tells-the-receiver` | `what-a-waveform-tells-the-receiver`, `recognise-twice`, `slide-to-match` | none, introduction |
| `radar-principle-families` | `radar-principle-families`, `code-match`, `passive-radar-scene` | `radar-principle-families`: steady tone, echo from 12 |
| `two-time-scales-in-an-echo-record` | `two-time-scales-in-an-echo-record`, `one-row-of-samples`, `turning-column` | none, introduction |
| `sampling-pulse-compression` | `sampling-pulse-compression`, `round-and-clip`, `matched-filter-peak` | `chirp`: 10 µs pulse, 20 MHz sweep, second echo 40 m farther and 30 dB weaker |
| `ambiguity-and-stretch` | `ambiguity-and-stretch`, `two-shifts-look-alike`, `stretch-processing` | `ambiguity`: rising sweep, no Doppler shift |
| `range-doppler-mti` | `range-doppler-mti`, `add-in-step`, `blind-speeds`, `taper-doppler` | `range-doppler`: 18 m/s, 28 pulses |
| `pulsed-coverage-and-revisit` | `pulsed-coverage-and-revisit`, `dwell-and-revisit`, `range-speed-trade` | `pulsed-coverage-and-revisit`: 1,000 pulses per second, object at 100 km, 10 µs blanking, 16 pulses |
| `radar-plot-processing` | `radar-plot-processing`, `pulse-pair`, `notch-cuts-rain` | `radar-plot-processing`: threshold 4, no bridging, gap of 6 cells |
| `fmcw-chirp-sequence` | `fmcw-chirp-sequence`, `one-beat-many-pairs`, `sweep-train` | `fmcw`: 36 m, 75 MHz in 2 µs, 8 m/s |

### Echo signatures & detection

| Lesson | Figures | Lab and opening state |
| --- | --- | --- |
| `what-counts-as-an-echo` | `what-counts-as-an-echo`, `echo-clutter-noise`, `two-mistakes` | none, introduction |
| `rcs-micro-doppler` | `rcs-micro-doppler`, `equal-sphere`, `two-parts-add` | `micro-doppler`: 1.8 turns per second, 0.45 m radius, viewed 15° above the disc, pieces of 50 ms |
| `clutter-statistics-attribution` | `clutter-statistics-attribution`, `same-counts-two-scenes`, `split-by-day` | `clutter-statistics-attribution`: even background, scattered, threshold 6 times the mean |
| `frequency-diversity` | `frequency-diversity`, `near-and-far-looks`, `combine-looks` | `frequency-diversity`: 2 looks 5 MHz apart, 9 m extra path |
| `detection-roc-fluctuation` | `detection-roc-fluctuation`, `count-by-group`, `noise-tail`, `fading-scans` | `detection`: threshold 9, 12 dB, steady echo |
| `cfar-detector-evaluation` | `cfar-detector-evaluation`, `edge-threshold`, `rule-of-three` | `cfar` (`{start:pair,test:34}`): 7 training cells a side, 1% design rate, mean of all cells |
| `detection-models-and-clutter-edges` | `detection-models-and-clutter-edges`, `same-budget`, `heavy-tail` | `cfar` (`{start:step,test:50}`): 7 training cells a side, 1% design rate, mean of all cells |

### Tracking & displays

| Lesson | Figures | Lab and opening state |
| --- | --- | --- |
| `what-is-a-radar-track` | `what-is-a-radar-track`, `marks-or-track`, `spread-in-a-gap` | none, introduction |
| `tracking-models-kalman` | `tracking-models-kalman`, `sideways-spread`, `lag-or-jitter`, `two-hills` | `tracking`: assumed reading scatter 6 m, allowed change 0.20 m/s², scan 7 of 25 |
| `gating-association-lifecycle` | `gating-association-lifecycle`, `two-assignments`, `track-life` | `gating-association-lifecycle`: reading 1 at 4 m east and 4 m north, gate 9.21, A chooses first |
| `estimation-accuracy-and-models` | `estimation-accuracy-and-models`, `bent-spread`, `two-motions` | `estimation-accuracy-and-models`: 1 MHz, 20 dB, one look, one echo |
| `radar-display-formats` | `radar-display-formats`, `trace-and-table`, `cells-and-pixels` | `scopes`: RHI beside the plan view, look bearing 32° |

## Evidence for the numbers

No primary source was opened during this rebuild. The numbers in figures and labs were recalculated from the formulas in the lessons and compared with the practice answers. The threshold factors of the four background rules were also compared with a simulation. The lessons keep the sources they had.

These statements and values still need a primary source:

- The 1904 demonstration by Hülsmeyer with a bell, the 1978 date of Seasat, and the edges of the radar bands.
- Surface waves and sky waves in the range from 3 to 30 MHz, and Bragg scattering from the sea.
- The 4/3 Earth radius as the usual bending.
- Side lobes of an untapered response at −13.3 dB, of a Hann taper at −31.5 dB, and of the 13-element Barker code at 1/13 of the peak.
- The values of the Cramér–Rao bound in the estimation lab, which assume a flat spectrum and an unknown phase.

These values are illustrative, not measured: radar cross sections of the rain, bird, buoy and boat, lab radar settings, antenna coverage distances, the 40% transmitter efficiency, the −10 dBm mixer limit, the cable speed of 0.66 c, the spiky sea distribution, the clutter and threshold scenes, and the errors of the tracking readings.

## Tests

- `test/radar-foundations-visuals.test.js` checks the placement and captions of the figures and the model functions.
- `browser/radar-foundations.spec.js` opens every lesson at 320 and 1280 px, moves every control through its range, and checks that every equation symbol has a definition.
