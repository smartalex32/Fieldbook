import { lesson, reading } from './lesson.js';
import { source } from './sources.js';

export const integration = [
  reading({
    id: 'integration-overview',
    title: 'Move an optical bench onto a chip',
    summary: 'Identify what transfers from bench optics to a chip and what packaging adds.',
    intuition: 'An early radio filled a cabinet with separate parts. A modern one fits on a chip, yet it still needs a plug, a case and an aerial. Optical instruments can shrink too, and the connections to the outside become the hard part.',
    prerequisites: ['guided-modes', 'optical-links-and-amplifiers', 'metrology-overview'],
    concepts: [
      ['Miniaturising a bench changes its interfaces', 'A pair of optical paths and a detector can fit on a small chip. Integrated photonics makes light-guiding parts and connects them on a substrate, the supporting base of the chip.\n\nA photonic integrated circuit combines guides with parts such as splitters, filters, modulators and detectors. A splitter divides power between paths. A filter passes or removes selected wavelengths.', 'integration-overview'],
      ['Follow each signal through its package', 'A coupler transfers light between a fibre and chip, or between nearby guides.\n\nA small interface can lose power when the two field shapes differ. The enclosure and mechanical package hold the fibre, control the chip temperature and connect the readout electronics.\n\nTemperature changes can shift a filter even after a power budget has passed. Measure both the optical paths and the packaged instrument.', 'chip-package'],
    ],
    sources: [source.waves, source.rings, source.communications],
  }),
  lesson({
    id: 'photonic-integrated-circuits',
    title: 'Trace a circuit of light',
    summary: 'Predict ring resonance spacing and account for the separate interfaces in a chip link.',
    intuition: 'Run round a circular track in exactly one minute, and a bell that rings every minute always finds you at the start. Light in a tiny glass ring works in a similar way. Colours that return in step build up, and the others pass by.',
    prerequisites: ['integration-overview', 'optical-resonators', 'modulating-light'],
    concepts: [
      ['The guide does the work of a ray path', 'A bench sending several wavelengths to one fibre needs a compact filter. A silicon or silicon nitride core confines light in a narrow channel.\n\nA guide bend, splitter or nearby guide changes the local field and may introduce loss.\n\nIn a directional coupler two guides run close enough that their evanescent fields overlap and light can transfer. A Mach–Zehnder circuit uses a splitter, two guided arms and a recombiner.', 'guide-coupler'],
      ['A ring returns a wave to the same place', 'A ring resonator is a loop coupled to a straight bus waveguide, the guide that carries the passing signal.\n\nThe effective index relates phase advance in the guide to that in vacuum. Resonance occurs when the light accumulates a whole number of phase turns around the loop.\n\nAt nearby wavelengths, the inverse round-trip group delay gives the approximate frequency spacing $$\\Delta\\nu_\\mathrm{FSR}\\simeq c/(n_g L).$$\n\nThe free spectral range $\\Delta\\nu_\\mathrm{FSR}$ is in hertz, $c$ is the vacuum speed in m/s, group index $n_g$ is the dimensionless ratio $c$ to the group speed, and ring circumference $L$ is in metres.\n\nA bus detector can see a dip at a resonance when interference and loss or power transfer remove light from the through path.', 'photonic-integrated-circuits'],
      ['Design evidence for the packaged circuit', 'A chip can integrate passive guides and filters with modulators or detectors. It may use a separate laser or a joined gain material because the functions favour different materials.\n\nQuote input coupling loss, on-chip loss and output coupling loss separately. Measure the spectrum across temperature and check that the package holds the intended centre wavelength.\n\nAn isolated chip spectrum gives only part of that evidence.', 'interface-losses'],
    ],
    example: ['Estimate a teaching ring’s spacing', 'A model ring has circumference 100 µm and group index 4.0. Use $299{,}792{,}458\\,\\mathrm{m/s}/(4.0\\times10^{-4}\\,\\mathrm m)\\approx7.49\\times10^{11}$ Hz, or 749 GHz. A separate path budget has 1.5 dB input coupling loss, 2 dB guide and filter loss, and 1.5 dB output coupling loss, so the package measures about 5 dB total loss in this ideal calculation.'],
    practice: [
      ['At the same group index, what would a 200 µm ring circumference do to the 749 GHz spacing?', 'It doubles the loop travel time and halves the spacing to about 375 GHz.'],
      ['The packaged device measures 7 dB loss and the chip path was predicted to contribute 2 dB. What comparison could help localise the missing 2 dB in a 5 dB total model?', 'Measure or bound input and output coupling independently, then compare with a test structure that isolates the on-chip path. Total loss alone does not identify the individual terms.'],
    ],
    lab: 'ring',
    labPrompt: 'Read the 749 GHz spacing for the 100 µm ring. Then lengthen the loop to 200 µm and check that the dips move twice as close, to about 375 GHz.',
    check: ['The ring circumference grows while group index stays fixed. What happens to resonance spacing?', ['It grows linearly.', 'It stays fixed.', 'It shrinks as the inverse of circumference.', 'It doubles for every increase in circumference.'], 2, 'A longer loop takes more time to traverse, so the inverse round-trip time decreases.'],
    equationNotation: { 'Δν_FSR': 'Frequency spacing between adjacent ring resonances, in hertz.', c: 'Vacuum light speed in metres per second.', n_g: 'Group index, dimensionless.', L: 'Full ring circumference in metres.' },
    sources: [source.rings, source.waves],
  }),
  lesson({
    id: 'nonlinear-light',
    title: 'When light changes the response',
    summary: 'Explain frequency doubling and phase matching and recognise a nonlinear link impairment.',
    intuition: 'Turn a small loudspeaker up too far and the note gains a buzz, new pitches that were not in the music. The cone no longer follows the signal exactly. Strong light can push a material past its simple response and create new colours.',
    prerequisites: ['waves-and-photons', 'optical-spectroscopy', 'photonic-integrated-circuits'],
    concepts: [
      ['A response can create a new frequency', 'A spectrometer sees a new colour after light passes a material. In linear optics the material’s electric response is proportional to the applied field. Nonlinear optics describes the departures from that proportional relation.\n\nA response term proportional to the field squared contains a contribution at twice the original frequency.\n\nIn a suitable medium this drives a second harmonic, a wave at $2\\nu$ hertz for original frequency $\\nu$ in hertz. Its vacuum wavelength is half as large.', 'nonlinear-light'],
      ['Generated waves need to stay in step', 'Light generated at different positions adds as fields. The generated wave and its driving pattern can advance at different rates if their indices differ.\n\nPhase matching keeps their relative phase nearly constant, so the contributions accumulate instead of alternately adding and cancelling.\n\nSmall-signal harmonic estimates also assume the original wave loses little power. They fail when conversion reshapes or depletes that wave.', 'phase-matching'],
      ['Nonlinearity can be useful or harmful', 'The Kerr effect changes refractive index with optical intensity in materials that exhibit it. A pulse can then change its own phase and broaden its spectrum.\n\nIn a link carrying several wavelengths, nonlinear mixing can produce new frequency components that interfere with other channels. In a sensing circuit, controlled frequency conversion can instead move light into a detectable band.\n\nCompare spectra and transmitted power over the intended operating range to tell whether a linear model is adequate.', 'self-phase'],
    ],
    example: ['Identify a possible harmonic in a model spectrum', 'A simulated spectrum contains a line at 1064 nm and a smaller line at 532 nm. Since vacuum wavelength is inverse to frequency, the second line is at twice the frequency. This fits second harmonic generation. To test that explanation, compare baseline spectra and check that the new component responds to the sample rather than stray light or the instrument’s wavelength calibration.'],
    practice: [
      ['An ideal second harmonic is at 775 nm in vacuum. What is the fundamental wavelength?', 'The fundamental has half the frequency and twice the wavelength, 1550 nm.'],
      ['What happens to field buildup if the generated wave falls half a cycle behind successive contributions?', 'Those contributions start cancelling. Matching the phase advance helps successive contributions add.'],
    ],
    lab: 'phase-matching',
    labPrompt: 'Start with no slip and all the arrows in line. Raise the slip to 0.50 cycles and then to 1.00 cycle. Watch the arrows curl round until the new light disappears at the end of the crystal.',
    check: ['What does phase matching control in frequency conversion?', ['The detector’s electrical bandwidth', 'Whether contributions from different positions add coherently', 'The vacuum speed of light', 'The number of incident photons in the calibration reference'], 1, 'Matching phase advance keeps new contributions in step with the wave already generated.'],
    equationNotation: { '\\nu': 'Optical frequency of the fundamental in hertz.' },
    sources: [source.nonlinear, source.communications, source.waves],
  }),
  lesson({
    id: 'bench-to-fibre-review',
    title: 'Defend a bench-to-link decision',
    summary: 'Decide whether a virtual scientific instrument is ready using measurement, transport and access evidence.',
    intuition: 'A bridge inspector does not average the state of the cables, the deck and the railings. Each has to pass. An instrument needs the same treatment, and a good result in one check cannot make up for a failure in another.',
    prerequisites: ['optical-links-and-amplifiers', 'measurement-evidence', 'photonic-integrated-circuits', 'laser-safety'],
    relevance: 'Further study in [Communications Engineering](#course/communications-engineering/overview), [RF & Electromagnetic Engineering](#course/rf-electromagnetic-engineering/overview) and [Electrical Engineering Fundamentals](#course/electrical-engineering-fundamentals/overview).',
    concepts: [
      ['State the instrument’s job', 'A sealed instrument tracks a sample stage and sends readings to a remote workstation. The signal path has two different wavelengths. The bench illumination provides a reference for phase. The fibre carrier carries the encoded result.\n\nWrite the displacement tolerance and the link’s power and timing limits separately. The value in the remote message is only as good as the calibration at the bench.', 'bench-to-fibre-review'],
      ['Put evidence alongside the prediction', 'Use the beam model to choose what to inspect in the recorded profile, including whether a radius or diameter was reported.\n\nCompare the interferometer estimate with a calibrated reference using a signed residual and stated uncertainty. Label synthetic calculations and published observations.\n\nAn estimate that differs from a reading calls for checking inputs, assumptions and instrument state before attributing a cause.', 'fringe-and-reference'],
      ['Make a decision about each requirement', 'Use the link budget to check power after allowing for losses. Use the waveform to check pulse spread and measure errors under the intended conditions. Use the system’s approved records to check access controls.\n\nRecord each requirement as demonstrated, failed or awaiting evidence. Any failed condition that controls safe use takes precedence over a successful optical reading.', 'three-decisions'],
    ],
    example: ['Carry the evidence through to a handoff', 'In a synthetic vacuum case, 2.0 fringes at 632.8 nm give 632.8 nm displacement. A reference stage reports 640 nm with 15 nm standard uncertainty. The observed displacement exceeds the fringe estimate by 7.2 nm. State that model uncertainty is unspecified. A receiver measurement of −14 dBm against −18 dBm sensitivity and a 3 dB allowance leaves 1 dB. The estimated 136 ps spread is above a 100 ps allowance. Record that the power criterion passes while the timing criterion fails, and request a waveform and bit-error test after changing the source bandwidth.'],
    practice: [
      ['A replacement source narrows the spectral width to 0.25 nm over 20 km at 17 ps/(nm·km). What timing evidence is still needed beyond the 85 ps estimate?', 'Measure the transmitted and received waveforms under the expected conditions and verify the data error rate. Confirm the receiver response and any other contributors to timing.'],
      ['The receiver and reference stage meet their numerical requirements, but an enclosure fault is logged. What should the handoff say?', 'Record the metrology and link evidence separately from the access fault. Keep the instrument out of use until the approved enclosure verification clears it.'],
    ],
    check: ['The stage measurement passes its reference check, link power passes and measured pulse spread exceeds the acceptance limit. Which conclusion follows?', ['The full instrument passes because the average power is sufficient.', 'The stage measurement and power checks pass, but the link still fails timing.', 'The stage interferometer must be faulty.', 'Adding optical gain guarantees a pass.'], 1, 'A timing limit is independent of the stage calibration and optical power limit.'],
    sources: [source.nistLength, source.communications, source.gaussian, source.safety],
  }),
];
