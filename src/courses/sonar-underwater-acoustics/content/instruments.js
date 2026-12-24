import { introduction, lesson } from './lesson.js';
import { sources as s } from './sources.js';

const math = String.raw;

export const instrumentOpening = introduction({
  id: 'transducers-and-sonar-equations-introduction', title: 'From electricity to sound and back',
  summary: 'Follow a ping and a listening record through the instruments that produce them.',
  intuition: 'A loudspeaker turns electricity into sound, and a microphone turns sound back into electricity. A sounder is both in one box, made to work under water.',
  figureAfter: 'A voltage starts or records a wave',
  conceptFigures: { 'Direction and path matter': 'one-or-many' },
  preparation: 'Recall underwater pressure levels, one-way loss and the difference between ambient noise and reverberation.',
  concepts: [
    ['A voltage starts or records a wave', 'The channel sounder converts an electrical pulse into motion that pushes water. A receiver converts pressure variation into voltage. The moored hydrophone only listens.\n\nCalibration tells the team how much sound a voltage represents and how the response changes with frequency.'],
    ['Direction and path matter', 'Several transducers can work together as an array to send or listen more strongly in selected directions.\n\nA level budget follows the sound to the receiver. For the sounder’s own ping, an echo budget follows the pulse out to the seabed and back.'],
  ],
  sources: [s.oceanExplorer, s.s5a('H2.1')],
});

const calibration = lesson({
  id: 'transducers-hydrophones-and-calibration', title: 'Transducers, hydrophones and calibration',
  summary: 'Convert hydrophone voltage into pressure and find faults that calibration can reveal.',
  intuition: 'A bathroom scale shows a number, but you trust it only after you have put a known weight on it. A hydrophone shows a voltage. Calibration is the known weight that tells you what pressure the voltage means.',
  figureAfter: 'Follow the signal chain',
  conceptFigures: { 'Measure sensitivity and preserve headroom': ['volts-to-pressure', 'compare-in-turn', 'clipped-peaks'] },
  prerequisites: [instrumentOpening.id],
  concepts: [
    ['Follow the signal chain', 'The crew changes a hydrophone before the next Kestrel Bay deployment. Can they still compare the new recordings with the old ones?\n\nA piezoelectric material changes shape when voltage is applied and produces charge when it is squeezed. A projector uses the first effect to send sound. A hydrophone uses the second to measure pressure.\n\nReceive sensitivity tells you the voltage per unit pressure. Transmit response tells you the far-field pressure–distance factor per drive voltage, at a stated frequency and direction. Both can vary with frequency.'],
    ['Measure sensitivity and preserve headroom', math`Work back from the recorder to the water, one step at a time. For receive sensitivity $M$ in volts per micropascal (V/µPa), use $20\log_{10}[M/(1\,\mathrm{V/\mu Pa})]$ to express the sensitivity in decibels (dB) re 1 V/µPa. Divide the measured sensor voltage by $M$ after correcting for gain, the number of times the amplifier enlarged it.

In comparison calibration a reference hydrophone and the instrument see a known field in turn. Reciprocity calibration uses reversible transducers and measurements between pairs to infer an absolute response under controlled conditions.

Dynamic range runs from the smallest useful signal to the largest one the chain can record cleanly. A clipped waveform has flattened peaks. This happens when the signal is larger than the recorder can hold. Turning it down on a later display cannot restore information clipped earlier in the chain.`],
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
  intuition: 'When a choir sings together, a listener straight in front hears every voice at once. A listener far off to one side hears the near voices before the far ones, and the words blur. A row of elements favours one direction for the same reason.',
  figureAfter: 'Add signals in a chosen direction',
  conceptFigures: { 'Add signals in a chosen direction': 'main-and-side-lobes', 'Use the aperture in wavelengths': ['beam-footprint', 'quiet-from-other-ways'] },
  lab: 'beam-pattern',
  labPrompt: 'A wave arrives from straight ahead and the eight traces line up. Move it to 25° and watch the traces slip out of step until the sum is only 17% of the best. Point the array to 25° and they line up again. Return both to 0°, then raise the number of elements from 8 to 16. The main lobe narrows from 12.8° to 6.4°. Turn shading on and compare the side lobes with the width.',
  labModelNote: 'The elements are half a wavelength apart and equally sensitive. The wave comes from far away. Water, noise and the instrument’s own housing are left out.',
  
  
  concepts: [
    ['Add signals in a chosen direction', 'A Kestrel Bay sounder sees a reef echo outside the main patch of seabed. To see why, look at how a beam is made.\n\nAn array combines signals from several elements, which are small transducers in a row. Beamforming applies delays or equivalent phase shifts so waves from a chosen direction line up before summing. Waves from elsewhere stay out of step and largely cancel.\n\nThe main lobe is the strongest angular response. Side lobes are smaller responses elsewhere, and a strong reef can be heard through one of them.\n\nShading gives less weight to elements at the ends to reduce side lobes, usually widening the main lobe.'],
    ['Use the aperture in wavelengths', math`The aperture is the length of the working row. A long row makes a narrow beam. What counts is its length in wavelengths.

For a long line with equal weights that looks straight ahead, the full half-power width is approximately $\beta=0.886\lambda/L$ radians. Here $L$ is aperture length and $\lambda$ is wavelength, both in metres. Half-power points are 3 dB below peak power. The footprint on a flat bottom at distance $z$ below a downward-pointing head is $2z\tan(\beta/2)$. Use consistent angular units in calculator functions.

Directivity index describes, in decibels, how much a beam favours a sound straight ahead over diffuse noise, which arrives equally from every side. It depends on the beam pattern and cannot stand in for the exact effects of a directional vessel or a strong off-axis echo.`],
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
  intuition: 'Treat sound like pocket money. You start with an amount, pay for the journey and see what is left. An echo pays for the journey twice. If what is left is more than the noise, you can hear it.',
  figureAfter: 'Follow the decibel terms',
  conceptFigures: { 'Follow the decibel terms': 'passive-ladder', 'Check the other returns': 'reverberation-rises-too' },
  lab: 'propagation-loss', labOptions: { initialMode: 'active', showBudget: true },
  labPrompt: 'The ping returns with 23 dB to spare. Move the target to 3000 m and the spare is gone. Go back to 1000 m and raise the frequency to 100 kHz. The echo sinks far below the noise, because the extra loss counts twice. Then choose “Only listen” and see how much stronger a single trip leaves the sound.',
  labModelNote: 'The target sends back a fixed share of the sound and the noise comes from every side. Echoes from the bed or the surface are not included.',
  
  
  concepts: [
    ['Follow the decibel terms', math`The Kestrel Bay hydrophone listens to a workboat. The sounder transmits and listens to the seabed. A sonar equation is a running total in decibels for each case.

In both budgets start with source level $SL$ in dB re 1 µPa·m. One-way transmission loss $TL$ is the path correction in decibels referenced to 1 m.

The received level $RL$ in dB re 1 µPa is $SL-TL$ for a passive path. Passive means listening only. For a reciprocal active path, add echo strength $TS$ and subtract both legs, giving $SL-2TL+TS$. Active means sending your own sound.

Target strength $TS$ is a decibel correction for a compact reflector’s return, conventionally expressed using a square-metre reference under the stated scattering convention. A patch of seabed may need an area-dependent scattering model.

Now compare with the noise. An effective noise level of $NL-DI$ uses in-band noise level $NL$ in dB re 1 µPa and receive directivity index $DI$ in dB, assuming diffuse noise. Subtract that level and the required signal-to-noise margin $DT$ (detection threshold, dB) from $RL$ to find signal excess $SE$ in dB.`],
    ['Check the other returns', 'For an active sounder in a reverberating scene, compare the echo with the background of returned sound as well.\n\nIf one interference term dominates, its level approximates the combined interference. If they are comparable, combine powers on a linear scale.\n\nTurning up the source can raise both the wanted echo and the reverberation, leaving little improvement.'],
  ],
  examples: [['A compact training reflector in the channel', 'Use source level 210 dB re 1 µPa·m, one-way loss 65 dB and target strength −10 dB. The return is 210 − 130 − 10 = 70 dB re 1 µPa. With noise 60 dB re 1 µPa, directivity index 15 dB and threshold 10 dB, the signal excess is 70 − (60 − 15) − 10 = +15 dB. If received reverberation is 66 dB re 1 µPa and dominates the noise, a 10 dB margin would require about 76 dB re 1 µPa, beyond this echo.']],
  practice: [['A passive hydrophone listens to a source of 150 dB re 1 µPa·m across a path with 70 dB loss. Noise is 75 dB re 1 µPa, directivity gain is zero and the required margin is 6 dB. What is the excess?', 'The received level is 150 − 70 = 80 dB re 1 µPa. Subtract 75 and then 6 to get −1 dB. The expected signal falls slightly below the chosen margin.']],
  check: ['If one-way loss rises by 5 dB, what happens to the return from an unchanged reflector with equal outward and return paths?', ['It falls by 10 dB.', 'It falls by 5 dB.', 'It rises by 10 dB.'], 0, 'Each leg loses an additional 5 dB.'],
  sources: [s.s5a('H2.1a(viii) and H2.1c'), s.iso18405, s.noiseGuide, s.oceanExplorer],
});

export const signalsOpening = introduction({
  id: 'echoes-and-spectra-introduction', title: 'Find the useful part of a recording',
  summary: 'Learn what an echo delay, a frequency plot and a Doppler shift each tell you.',
  intuition: 'When a siren passes you, you notice three things: when you first hear it, how high it sounds, and how the pitch drops as it goes by. A recording under water holds the same three clues.',
  figureAfter: 'A delay becomes a distance',
  conceptFigures: { 'Frequency changes carry different information': 'pitch-of-a-passing-boat' },
  preparation: 'You will use times in seconds, frequencies in hertz and the two-way path from the sonar budget.',
  concepts: [
    ['A delay becomes a distance', 'The Kestrel Bay sounder receives a record with a small fish return before the seabed return.\n\nThe processor needs to decide which part is the echo of interest and where it starts. The pulse shape and background noise affect that choice.'],
    ['Frequency changes carry different information', 'A spectrum summarises the frequencies in a short piece of sound. A stack of spectra shows how those frequencies change over time.\n\nWhen a source or scatterer moves along the line of sight, its received pitch changes. This is the Doppler effect. That change can help measure water motion.'],
  ],
  sources: [s.s5a('B3.4(v) and H2.1a(vii)–(xi)'), s.mit2682],
});

const echo = lesson({
  id: 'echo-timing-and-range-resolution', title: 'Echo timing and range resolution',
  minutes: 20,
  summary: 'Turn a timed return into range and assess whether two returns can be separated.',
  intuition: 'Shout at a cliff and count until the echo returns. Half the time was spent going there. If two cliffs stand close together, one long shout gives one blurred echo. A short clap gives two.',
  figureAfter: 'Time the outgoing and return legs',
  conceptFigures: { 'Separate nearby returns': ['merge-or-separate', 'pulse-shape-fits'] },
  lab: 'echo-reconstruction',
  labPrompt: 'Raise the noise to 20%. The best fit still finds the bed. Now choose the first crossing of a threshold, and it picks a spike of noise near 3.5 m. Set the noise back to 8% and it picks the fish instead. Last, make the pulse longer and watch each echo grow thicker in the record.',
  labModelNote: 'The record holds only the strength of the echo. A real receiver also compares the shape of the wave inside the pulse, which works even better.',
  prerequisites: [signalsOpening.id], 
  
  concepts: [
    ['Time the outgoing and return legs', math`The Kestrel Bay sounder measures the two-way time $t$ in seconds. Half of it was spent on the way down. With a straight reciprocal path and documented sound speed $c$ in m/s, slant range, the distance along the path, is $r=ct/2$ metres. At vertical incidence this is depth below the sensor. At an angle, convert the range and direction to position before charting.`],
    ['Separate nearby returns', math`The first pulse is a short burst of one steady tone. This is called an unmodulated pulse. It has duration $\tau$ seconds. A first estimate of range resolution is $\Delta r=c\tau/2$ metres. Two returns that are closer than this overlap in the record.

A chirp is a pulse whose pitch slides through a bandwidth $B$ in hertz. Because every part of it sounds different, the receiver can squeeze a long chirp into a short peak. This is pulse compression, and a common estimate is then $\Delta r=c/(2B)$.

Resolution is the separation needed to distinguish two returns. A calibrated system also needs accuracy, which measures how close a sounding is to the true position.

The receiver must still decide when the echo began. A threshold detector can pick the first sampled value above a set level. A matched filter correlates the record with a shifted copy of the transmitted pulse and looks for the shift that fits best. This can improve the contrast of a known pulse over random noise, but a strong fish echo or reflection can still be picked.`],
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
  intuition: 'A sheet of music shows which notes sound and when. A spectrogram is sheet music that a computer writes from a recording. Look at a very short snippet and you know exactly when, but not quite which note. A longer snippet reverses that.',
  figureAfter: 'View sound against frequency',
  conceptFigures: { 'View sound against frequency': 'short-or-long-window', 'Choose a band for the question': 'band-pass' },
  lab: 'spectrogram',
  labPrompt: 'Two bright lines are the steady tones, and the block near the middle is the burst. Choose the 16 ms window. The burst has sharp sides but the tones melt together. Choose 256 ms and the tones become thin while the burst smears. Then lower the upper edge to 200 Hz and only the lower tone is left.',
  labModelNote: 'Each window fades in and out and overlaps the next one by half.',
  
  
  concepts: [
    ['View sound against frequency', math`The harbour recorder contains a steady hum and a short broadband burst. On a plot of pressure against time they are tangled together.

Sampling measures pressure at evenly spaced times. With sample rate $f_s$ in samples per second, the highest unaliased frequency must be below $f_s/2$. A faster tone is recorded as a slower one that was never there. This is aliasing. An analogue low-pass filter before sampling removes content that would otherwise appear as a false tone.

A fast Fourier transform (FFT) measures frequency content in a block of $N$ samples. Its bin spacing is $\Delta f=f_s/N$ hertz and its block duration is $N/f_s$ seconds. A bin is one narrow step on the frequency axis.

A spectrogram plots a sequence of these spectra along time. A window fades each block in and out, so that a tone does not leak into distant bins. Longer windows sample frequency more finely but smear rapid timing changes.`],
    ['Choose a band for the question', 'A band-pass filter keeps fluctuations in a chosen frequency range and removes the rest. Compare signal and noise over a common band and time interval.\n\nRemoving power outside the band can make a tone easier to see. Noise that overlaps the tone remains. If the recorder is not calibrated, the plot can compare moments within one record, but it cannot give a pressure in pascals.'],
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
  intuition: 'In a stairwell you hear a clap, then the same clap again from another wall. The copy took a longer way round. If the person who claps also runs towards you, the sound arrives slightly squeezed and higher.',
  figureAfter: 'Check for a second route',
  conceptFigures: { 'Check for a second route': 'late-peak', 'Use the speed along the path': 'shift-once-or-twice' },
  lab: 'spectrogram', labOptions: { initialScene: 'doppler-active' },
  labPrompt: 'The echo sits 400 Hz above the dashed line, because the target closes at 3 m/s. Set the speed to zero, then to −3 m/s, and follow the line. Next choose the passing boat and move the moment from 1 s to 3 s. The bright line crosses from above the dashed line to below it, because the shift changes sign as the boat goes by.',
  labModelNote: 'Sound travels at 1500 m/s. A shift smaller than the finest step in pitch is real but cannot be seen.',
  
  
  concepts: [
    ['Check for a second route', 'The Kestrel Bay crew sends a known pulse and sees two peaks when cross-correlating it with the recorded samples. Cross-correlation measures similarity over a series of time offsets, called lags. In plain words, slide the sent pulse along the record and note where it fits.\n\nAn echo creates a peak near its arrival lag.\n\nMultipath occurs when sound arrives by more than one route, for example directly and after reflection at the surface. The second lag can be a longer route from the same source.'],
    ['Use the speed along the path', math`Doppler shift is the change in received frequency caused by motion along the acoustic path. Crests bunch up when the gap closes and spread out when it opens. Motion across the path has no effect.

Let $v$ be radial speed in m/s, positive for closing, $f_0$ be transmitted frequency in hertz, and $c$ the sound speed in m/s. For a moving source with a stationary receiver, $f_r=f_0/(1-v/c)$. For a monostatic echo, with transmit and receive at the same place, $\Delta f \approx 2vf_0/c$ when $|v|\ll c$. The return involves two changes, one on reception by the moving scatterer and one on the way back.`],
  ],
  examples: [['A moving reflector in the bay', 'At 100 kHz a calibration reflector closes at 3 m/s in 1500 m/s water. The two-way shift is about 2 × 3 × 100,000 / 1500 = +400 Hz. A fixed receiver listening directly to an emitter moving at the same speed would instead receive 100,000 / (1 − 3/1500) ≈ 100,200.4 Hz. If a later correlation peak follows the first by 2 ms, the extra travelled length is 1500 × 0.002 = 3 m. Check reflected paths before inferring another reflector.']],
  practice: [['An echo at 75 kHz is shifted −150 Hz in 1500 m/s water. What is the radial speed under the monostatic approximation?', 'Solve v = c Δf / (2f₀) = 1500 × (−150) / (2 × 75,000) = −1.5 m/s. The scatterer is opening under the chosen sign convention.']],
  check: ['What best supports a surface-multipath interpretation of a later peak?', ['Its spectrum has more bins.', 'Its pressure reference is in pascals.', 'It matches the extra time of the reflected path.'], 2, 'A reflected route predicts a specific extra path length and therefore a later arrival.'],
  sources: [s.s5a('B3.4(v), H2.4a(x–xi)'), s.mit2011('lectures 7–10')],
});

export const instruments = [instrumentOpening, calibration, beams, budget];
export const signals = [signalsOpening, echo, spectra, doppler];
