import { introduction, lesson } from './lesson.js';
import { sources as s } from './sources.js';

const math = String.raw;

export const instrumentOpening = introduction({
  id: 'transducers-and-sonar-equations-introduction', title: 'From electricity to sound and back',
  summary: 'Follow a ping and a listening record through the instruments that produce them.',
  preparation: 'Recall underwater pressure levels, one-way loss and the difference between ambient noise and reverberation.',
  concepts: [
    ['A voltage starts or records a wave', 'The channel sounder converts an electrical pulse into motion that pushes water. A receiver converts pressure variation into voltage. The moored hydrophone only listens. Calibration tells the team how much sound a voltage represents and how the response changes with frequency.'],
    ['Direction and path matter', 'Several transducers can work together as an array to send or listen more strongly in selected directions. A level budget follows the sound to the receiver. For the sounder’s own ping, an echo budget follows the pulse out to the seabed and back.'],
  ],
  sources: [s.oceanExplorer, s.s5a('H2.1')],
});

const calibration = lesson({
  id: 'transducers-hydrophones-and-calibration', title: 'Transducers, hydrophones and calibration',
  summary: 'Convert hydrophone voltage into pressure and find faults that calibration can reveal.',
  prerequisites: [instrumentOpening.id],
  concepts: [
    ['Follow the signal chain', 'The crew changes a hydrophone before the next Kestrel Bay deployment. A piezoelectric material changes shape when voltage is applied and produces charge when stressed. A projector uses the first effect to send sound. A hydrophone uses the second to measure pressure. Receive sensitivity tells you the voltage per unit pressure. Transmit response tells you the far-field pressure–distance factor per drive voltage, at a stated frequency and direction. Both can vary with frequency.'],
    ['Measure sensitivity and preserve headroom', math`For receive sensitivity $M$ in volts per micropascal (V/µPa), use $20\log_{10}[M/(1\,\mathrm{V/\mu Pa})]$ to express the sensitivity in decibels (dB) re 1 V/µPa. Divide the measured sensor voltage by $M$ after correcting for gain. In comparison calibration a reference hydrophone and the instrument see a known field in turn. Reciprocity calibration uses reversible transducers and measurements between pairs to infer an absolute response under controlled conditions.

Dynamic range runs from the smallest useful signal to the largest one the chain can record cleanly. A clipped waveform has flattened peaks. Reducing gain on a later display cannot restore information clipped earlier in the chain.`],
  ],
  examples: [['Calibrate a Kestrel Bay recording', 'At 300 Hz the receive sensitivity is −180 dB re 1 V/µPa, giving 10^(−180/20) = 10⁻⁹ V/µPa. A recorder reads 0.020 V root-mean-square after a gain of 100. At the hydrophone that is 0.00020 V. Divide by 10⁻⁹ to get 200,000 µPa, or 0.20 Pa, giving 106.02 dB re 1 µPa.']],
  practice: [['At a frequency where sensitivity is 2 nV/µPa, a sensor produces 40 µV before gain. What pressure does this represent?', 'Divide 40 × 10⁻⁶ V by 2 × 10⁻⁹ V/µPa. The pressure is 20,000 µPa, equivalent to about 86.0 dB re 1 µPa.']],
  check: ['The recorded waveform has flat peaks during loud passes. Which change addresses the cause on the next recording?', ['Subtract 6 dB from the plotted level.', 'Lower analogue gain before the clipping stage.', 'Change the reference pressure.'], 1, 'The analogue signal must stay within the recording chain’s input range.'],
  sources: [s.s5a('H2.1a(i), (xii)'), s.lurton('chapter 5')],
});

const beams = lesson({
  id: 'beams-and-arrays', title: 'Beams and arrays',
  prerequisites: ['frequency-wavelength-and-phase', 'transducers-hydrophones-and-calibration'],
  summary: 'Estimate beamwidth and footprint and recognise how side lobes affect a return.',
  figureAfter: 'Add signals in a chosen direction',
  concepts: [
    ['Add signals in a chosen direction', 'A Kestrel Bay sounder sees a reef echo outside the main patch of seabed. An array combines signals from several elements. Beamforming applies delays or equivalent phase shifts so waves from a chosen direction line up before summing. The main lobe is the strongest angular response. Side lobes are smaller responses elsewhere. Shading gives less weight to elements at the ends to reduce side lobes, usually widening the main lobe.'],
    ['Use the aperture in wavelengths', math`For a long uniformly weighted line aperture facing broadside, the full half-power width is approximately $\beta=0.886\lambda/L$ radians. Here $L$ is aperture length and $\lambda$ is wavelength, both in metres. Half-power points are 3 dB below peak power. The footprint on a flat bottom at distance $z$ below a downward-pointing head is $2z\tan(\beta/2)$. Use consistent angular units in calculator functions.

Directivity index describes how directionality improves response to an on-axis signal relative to diffuse noise, in decibels. It depends on the beam pattern and cannot stand in for the exact effects of a directional vessel or a strong off-axis echo.`],
  ],
  examples: [['Estimate a channel sounding footprint', 'A 0.20 m line aperture at 100 kHz in 1500 m/s water has wavelength 0.015 m. The width is 0.886 × 0.015 / 0.20 = 0.0665 radians, or 3.81°. At 20 m below the head, the half-power footprint is 40 tan(1.905°) ≈ 1.33 m across. A strong return can also arrive from outside this width.']],
  practice: [['A downward head has an 8° full beamwidth and a flat bottom 30 m below it. Estimate the footprint.', 'Use the half-angle 4°. The diameter is 2 × 30 × tan(4°) ≈ 4.20 m. Doubling depth doubles this footprint under the same geometry.']],
  check: ['What usually happens when a uniform line array is shaded to suppress side lobes?', ['Its wavelength increases.', 'The seabed becomes less reflective.', 'Its main lobe widens.'], 2, 'Weighting the ends less reduces the effective aperture and typically widens the main lobe.'],
  sources: [s.s5a('H2.1a(ii) and H2.4a(xiii)'), s.lurton('chapter 5')],
});

const budget = lesson({
  id: 'passive-and-active-sonar-equations', title: 'Passive and active sonar equations',
  prerequisites: ['scattering-reverberation-and-noise', 'beams-and-arrays'],
  summary: 'Track each leg in a civilian acoustic level budget and recognise when noise alone is an inadequate model.',
  figureAfter: 'Follow the decibel terms', lab: 'propagation-loss', labOptions: { initialMode: 'active', showBudget: true },
  labPrompt: 'Switch between passive listening and an active seabed echo. Hold source level and the path fixed while you compare the receive level.',
  labModelNote: 'The active calculation assumes reciprocal legs and a compact reflector with illustrative strength. This model screens only a noise-limited measurement.',
  concepts: [
    ['Follow the decibel terms', math`The Kestrel Bay hydrophone listens to a workboat. The sounder transmits and listens to the seabed. In both budgets start with source level $SL$ in dB re 1 µPa·m. One-way transmission loss $TL$ is the path correction in decibels referenced to 1 m. The received level $RL$ in dB re 1 µPa is $SL-TL$ for a passive path. For a reciprocal active path, add echo strength $TS$ and subtract both legs, giving $SL-2TL+TS$. Target strength $TS$ is a decibel correction for a compact reflector’s return, conventionally expressed using a square-metre reference under the stated scattering convention. A patch of seabed may need an area-dependent scattering model.

An effective noise level of $NL-DI$ uses in-band noise level $NL$ in dB re 1 µPa and receive directivity index $DI$ in dB, assuming diffuse noise. Subtract that level and the required signal-to-noise margin $DT$ (detection threshold, dB) from $RL$ to find signal excess $SE$ in dB.`],
    ['Check the other returns', 'For an active sounder in a reverberating scene, compare the echo with the background of returned sound as well. If one interference term dominates, its level approximates the combined interference. If they are comparable, combine powers on a linear scale. Turning up the source can raise both the wanted echo and the reverberation, leaving little improvement.'],
  ],
  examples: [['A compact training reflector in the channel', 'Use source level 210 dB re 1 µPa·m, one-way loss 65 dB and target strength −10 dB. The return is 210 − 130 − 10 = 70 dB re 1 µPa. With noise 60 dB re 1 µPa, directivity index 15 dB and threshold 10 dB, the signal excess is 70 − (60 − 15) − 10 = +15 dB. If received reverberation is 66 dB re 1 µPa and dominates the noise, a 10 dB margin would require about 76 dB re 1 µPa, beyond this echo.']],
  practice: [['A passive hydrophone listens to a source of 150 dB re 1 µPa·m across a path with 70 dB loss. Noise is 75 dB re 1 µPa, directivity gain is zero and the required margin is 6 dB. What is the excess?', 'The received level is 150 − 70 = 80 dB re 1 µPa. Subtract 75 and then 6 to get −1 dB. The expected signal falls slightly below the chosen margin.']],
  check: ['If one-way loss rises by 5 dB, what happens to the return from an unchanged reflector with equal outward and return paths?', ['It falls by 10 dB.', 'It falls by 5 dB.', 'It rises by 10 dB.'], 0, 'Each leg loses an additional 5 dB.'],
  sources: [s.s5a('H2.1a(viii) and H2.1c'), s.iso18405, s.noiseGuide, s.oceanExplorer],
});

export const signalsOpening = introduction({
  id: 'echoes-and-spectra-introduction', title: 'Find the useful part of a recording',
  summary: 'Learn what an echo delay, a frequency plot and a Doppler shift each tell you.',
  preparation: 'You will use times in seconds, frequencies in hertz and the two-way path from the sonar budget.',
  concepts: [
    ['A delay becomes a distance', 'The Kestrel Bay sounder receives a record with a small fish return before the seabed return. The processor needs to decide which part is the echo of interest and where it starts. The pulse shape and background noise affect that choice.'],
    ['Frequency changes carry different information', 'A spectrum summarises the frequencies in a short piece of sound. A stack of spectra shows how those frequencies change over time. When a source or scatterer moves along the line of sight, its received pitch changes. That change can help measure water motion.'],
  ],
  sources: [s.s5a('B3.4(v) and H2.1a(vii)–(xi)'), s.mit2682],
});

const echo = lesson({
  id: 'echo-timing-and-range-resolution', title: 'Echo timing and range resolution',
  minutes: 20,
  summary: 'Turn a timed return into range and assess whether two returns can be separated.',
  prerequisites: [signalsOpening.id], lab: 'echo-reconstruction',
  labPrompt: 'Raise the noise, then compare first threshold crossing with the pulse-matched search. Turn the fish echo off and on and inspect the chosen time.',
  labModelNote: 'The synthetic detector works on a sampled envelope. A real matched filter correlates the received waveform with a transmitted replica and can exploit chirp phase.',
  concepts: [
    ['Time the outgoing and return legs', math`The Kestrel Bay sounder measures the two-way time $t$ in seconds. With a straight reciprocal path and documented sound speed $c$ in m/s, slant range is $r=ct/2$ metres. At vertical incidence this is depth below the sensor. At an angle, convert the range and direction to position before charting.`],
    ['Separate nearby returns', math`An unmodulated burst of a continuous tone has duration $\tau$ seconds. A first estimate of range resolution is $\Delta r=c\tau/2$ metres. For a chirp that sweeps a bandwidth $B$ in hertz and is pulse-compressed, a common estimate is $\Delta r=c/(2B)$. Resolution is the separation needed to distinguish two returns. A calibrated system also needs accuracy, which measures how close a sounding is to the true position.

A threshold detector can pick the first sampled value above a set level. A matched filter correlates the record with a shifted copy of the transmitted pulse and looks for a peak. This can improve the contrast of a known pulse over random noise, but a strong fish echo or reflection can still be picked.`],
  ],
  examples: [['Time the channel bottom', 'A vertical echo takes 24.0 ms in water with a documented effective speed of 1500 m/s. Convert to 0.0240 s, then compute 1500 × 0.0240 / 2 = 18.0 m below the head. A 0.80 ms unmodulated pulse gives 0.60 m resolution. A compressed chirp of bandwidth 10 kHz gives about 0.075 m, assuming adequate signal strength and a compatible filter.']],
  practice: [['A 32 ms return travels at 1480 m/s. What is its range and the approximate resolution with a 2 kHz compressed bandwidth?', 'The range is 1480 × 0.032 / 2 = 23.68 m. The resolution is 1480 / (2 × 2000) = 0.37 m. The first value locates the return along the path and the second estimates separability.']],
  check: ['Which input is needed along with two-way time to estimate range?', ['The receiver pressure reference.', 'The transmitted voltage alone.', 'The water sound speed along the path.'], 2, 'The wave travels out and back. The speed converts half the round-trip time to distance.'],
  sources: [s.s5a('H2.1a(ix–xi) and H2.2a(iv)'), s.oceanExplorer],
});

const spectra = lesson({
  id: 'spectra-spectrograms-and-filters', title: 'Spectra, spectrograms and filters',
  prerequisites: ['echoes-and-spectra-introduction'],
  minutes: 20,
  relevance: 'Optional refresher before using window size to choose frequency bins. [A spectrum from a short record](#course/digital-signal-processing/a-spectrum-from-a-short-record).',
  summary: 'Choose a sampling rate and window and distinguish a steady tone from a short burst.',
  lab: 'spectrogram',
  labPrompt: 'Switch between short and long windows, then move the frequency band. Compare the two tones with the start of the burst.',
  labModelNote: 'Look for vessel tones that keep the same frequency throughout, then compare the apparent width of the burst when you change window length.',
  concepts: [
    ['View sound against frequency', math`The harbour recorder contains a steady hum and a short broadband burst. Sampling measures pressure at evenly spaced times. With sample rate $f_s$ in samples per second, the highest unaliased frequency must be below $f_s/2$. An analogue low-pass filter before sampling removes content that would otherwise fold into the band.

A fast Fourier transform (FFT) measures frequency content in a block of $N$ samples. Its bin spacing is $\Delta f=f_s/N$ hertz and its block duration is $N/f_s$ seconds. A spectrogram plots a sequence of these spectra along time. A window tapers each block to reduce leakage of tone energy into distant bins. Longer windows sample frequency more finely but smear rapid timing changes.`],
    ['Choose a band for the question', 'A band-pass filter keeps fluctuations in a chosen frequency range. Compare signal and noise over a common band and time interval. Removing power outside the band can make a tone easier to see. Noise that overlaps the tone remains, and an uncalibrated plot can support comparisons within a record while leaving absolute pressure unknown.'],
  ],
  examples: [['Choose a window for the mooring', 'At 4000 samples/s, a window of 400 samples lasts 0.10 s and has 10 Hz spacing. An 800-sample window gives 5 Hz spacing and lasts 0.20 s. The longer window is useful for comparing close persistent tones. A 0.10 s burst fits in one short window and its onset is easier to place there. A Hann taper spreads each peak across nearby bins, so bin spacing alone does not guarantee resolvability.']],
  practice: [['At 8000 samples/s and 1024 samples per window, what are the bin spacing, duration and highest allowable input band edge?', 'Divide 8000 by 1024 to get 7.8125 Hz. Divide 1024 by 8000 to get 0.128 s. Inputs should be below 4000 Hz, with room for the anti-alias filter to roll off.']],
  check: ['Which change helps place the start time of a short pulse on a spectrogram?', ['Choose a longer window.', 'Shorten the analysis window.', 'Rename the frequency axis.'], 1, 'Shorter windows localise changes better in time, with wider spectral bins.'],
  sources: [s.s5a('H2.1a(vii)'), s.mit2682],
});

const doppler = lesson({
  id: 'correlation-doppler-and-multipath', title: 'Correlation lag, Doppler and multipath',
  prerequisites: ['echo-timing-and-range-resolution', 'spectra-spectrograms-and-filters'],
  summary: 'Explain a shifted echo frequency and decide why a second peak can arrive late.',
  figureAfter: 'Check for a second route', lab: 'spectrogram', labOptions: { initialScene: 'doppler-active' },
  labPrompt: 'In the active scene try closing, zero and opening speed. In the passive scene move the cursor from before to after the closest approach. Compare the predicted shift with the Fourier bin spacing.',
  labModelNote: 'Compare the predicted shift with the bin spacing. A shift can be real even when the peak stays in the same bin.',
  concepts: [
    ['Check for a second route', 'The Kestrel Bay crew sends a known pulse and sees two peaks when cross-correlating it with the recorded samples. Cross-correlation measures similarity over a series of time offsets, called lags. An echo creates a peak near its arrival lag. Multipath occurs when sound arrives by more than one route, for example directly and after reflection at the surface. The second lag can be a longer route from the same source.'],
    ['Use the speed along the path', math`Doppler shift is the change in received frequency caused by motion along the acoustic path. Let $v$ be radial speed in m/s, positive for closing, $f_0$ be transmitted frequency in hertz, and $c$ the sound speed in m/s. For a moving source with a stationary receiver, $f_r=f_0/(1-v/c)$. For a monostatic echo, with transmit and receive at the same place, $\Delta f \approx 2vf_0/c$ when $|v|\ll c$. The return involves two changes, one on reception by the moving scatterer and one on the way back.`],
  ],
  examples: [['A moving reflector in the bay', 'At 100 kHz a calibration reflector closes at 3 m/s in 1500 m/s water. The two-way shift is about 2 × 3 × 100,000 / 1500 = +400 Hz. A fixed receiver listening directly to an emitter moving at the same speed would instead receive 100,000 / (1 − 3/1500) ≈ 100,200.4 Hz. If a later correlation peak follows the first by 2 ms, the extra travelled length is 1500 × 0.002 = 3 m. Check reflected paths before inferring another reflector.']],
  practice: [['An echo at 75 kHz is shifted −150 Hz in 1500 m/s water. What is the radial speed under the monostatic approximation?', 'Solve v = c Δf / (2f₀) = 1500 × (−150) / (2 × 75,000) = −1.5 m/s. The scatterer is opening under the chosen sign convention.']],
  check: ['What best supports a surface-multipath interpretation of a later peak?', ['Its spectrum has more bins.', 'Its pressure reference is in pascals.', 'It matches the extra time of the reflected path.'], 2, 'A reflected route predicts a specific extra path length and therefore a later arrival.'],
  sources: [s.s5a('B3.4(v), H2.4a(x–xi)'), s.mit2011('lectures 7–10')],
});

export const instruments = [instrumentOpening, calibration, beams, budget];
export const signals = [signalsOpening, echo, spectra, doppler];
