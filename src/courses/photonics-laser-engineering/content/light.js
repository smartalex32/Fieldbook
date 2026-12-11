import { lesson, reading } from './lesson.js';
import { source } from './sources.js';

export const describingLight = [
  reading({
    id: 'light-as-evidence',
    title: 'Two ways to describe light',
    summary: 'Decide when a wave picture helps and when you need to count energy packets.',
    concepts: [
      ['A pattern and a set of clicks', 'A camera on an enclosed optical bench sees alternating bright and dark stripes, called fringes. A sensitive detector looking at one stripe can register separate events as it absorbs light. The pattern tells you where light is likely to arrive. The clicks tell you that energy arrives in discrete transfers.'],
      ['Pick a description for the question', 'A wave describes how an electric field varies through space and time. Use it to predict where two paths make bright or dark fringes. A photon is a quantum, or single unit, of light energy at a given frequency. Count photons when a sensor records only a few arrivals in each measurement interval.'],
      ['Follow the same light through the instrument', 'The bench splits light into two paths, recombines the paths and detects one output. A fibre sends the resulting measurements to a computer. First we need a way to describe where each wave is in its cycle and how two waves add.'],
    ],
    sources: [source.syllabus, source.constants],
  }),
  reading({
    id: 'wave-phase-bridge',
    title: 'Add waves before squaring',
    summary: 'Use a cycle and a rotating arrow to keep amplitude separate from phase.',
    prerequisites: ['light-as-evidence'],
    figure: true,
    concepts: [
      ['Two copies of a ripple', 'Imagine two equal ripples meeting at the same point. If both are at a crest, their heights add. If one is at a crest and the other is equally far below the middle, they cancel. The amplitude sets the size of a wave. Phase is where it is in its cycle, measured from a reference.'],
      ['Use the angle around a circle', 'A full cycle is 360° or 2π radians. A half cycle is 180° or π radians. A phasor is an arrow whose length gives amplitude and whose angle gives phase. Put two arrows tip to tail to add them. You can also store the arrow as a complex number, with one value for each of its two perpendicular coordinates.'],
      ['Add fields, then find intensity', 'On the same detector port, model the overlapping electric fields by adding their arrows, then square the length of the result. Intensity is optical power per area and is proportional to that square when the waves share the same medium. Equal and opposite arrows sum to zero in the ideal case. Another output of a lossless combiner can receive the power that is missing from the dark port.'],
    ],
    sources: [source.waves],
  }),
  lesson({
    id: 'waves-and-photons',
    title: 'From wavelength to photon energy',
    summary: 'Convert vacuum wavelength into frequency, photon energy and expected photon arrivals.',
    prerequisites: ['light-as-evidence'],
    concepts: [
      ['A wavelength is a distance', 'A spectrometer separates light by wavelength. Its red and violet channels report equal power. They need not deliver equal numbers of photons. Light is an electromagnetic wave, a travelling change in electric and magnetic fields. Wavelength is the distance between matching points on successive cycles, such as crests. Frequency is how many cycles pass a fixed point each second. In vacuum, a short wavelength means more cycles pass per second.'],
      ['Energy in one event', 'Each photon transfers an energy that grows with frequency. $$\\nu=c/\\lambda_0,\\qquad E_\\gamma=h\\nu$$ Here $\\nu$ is frequency in hertz (cycles per second), $c$ is vacuum light speed in metres per second, $\\lambda_0$ is vacuum wavelength in metres, $E_\\gamma$ is one photon’s energy in joules, and $h$ is Planck’s constant in joule seconds. The vacuum speed is exactly 299,792,458 m/s and $h$ is exactly 6.62607015 × 10⁻³⁴ J·s.'],
      ['From optical power to arrivals', 'Power is energy per second. Divide the optical power by the energy per photon to estimate the photon flux, the average number crossing a surface each second. Real detectors record a fraction of those photons. A broad spectrum, which contains a range of frequencies, needs a contribution from each band because each has a different photon energy.'],
    ],
    example: ['A red spectral line', 'For a model vacuum wavelength of 632.8 nm, use $\\lambda_0=6.328\\times10^{-7}$ m. Divide 299,792,458 m/s by this wavelength to get $4.738\\times10^{14}$ Hz. Multiplying by $h$ gives $3.139\\times10^{-19}$ J per photon. At 1.00 nW (10⁻⁹ J/s), the average incident flux is $10^{-9}/(3.139\\times10^{-19})\\approx3.19\\times10^9$ photons/s.'],
    practice: [
      ['At equal optical power, does 450 nm light or 900 nm light deliver more photons per second?', '900 nm light. Its frequency and photon energy are half as large, so it delivers twice as many photons per second.'],
      ['A filter passes half the power from a narrow 632.8 nm line. What happens to its photon energy?', 'The photon energy stays about 3.14 × 10⁻¹⁹ J because the frequency stays the same. The transmitted photon rate halves.'],
    ],
    check: ['The wavelength of a narrow line in vacuum doubles at fixed power. What doubles?', ['Energy per photon', 'Incident photons per second', 'Optical frequency', 'The speed of light'], 1, 'Doubling wavelength halves frequency and photon energy. Fixed power therefore requires twice the photon rate.'],
    equationNotation: { '\\nu': 'Optical frequency in hertz.', c: 'Speed of light in vacuum, in metres per second.', 'λ_0': 'Vacuum wavelength in metres.', 'E_\\gamma': 'Energy per photon in joules.', h: 'Planck’s constant in joule seconds.' },
    sources: [source.syllabus, source.constants],
  }),
  lesson({
    id: 'coherence-and-interference',
    title: 'When two paths make fringes',
    summary: 'Turn optical path difference into phase and predict fringe contrast.',
    prerequisites: ['wave-phase-bridge', 'waves-and-photons'],
    relevance: 'Optional refresher on [adding waves and reading interference patterns](#course/physics-for-engineers/interference-and-modes).',
    concepts: [
      ['What changes at a combiner', 'Two paths on a virtual bench meet at a detector. At first the output is bright. Lengthening one path turns it dark. Interference means the two electric fields combine before we calculate power. The output depends on how far one wave has advanced through its cycle relative to the other.'],
      ['Count optical path, then convert to angle', 'A material can slow the advance of a wave. The phase index $n$ is the ratio of the vacuum light speed to phase speed, the speed of its crests. The optical path of a uniform segment is its physical length multiplied by $n$. Add that product over each path, then subtract the reference path from the test path. With equal fixed phase shifts at both outputs, $$\\phi=2\\pi\\Delta\\ell/\\lambda_0.$$ The phase difference $\\phi$ is in radians, the optical path difference $\\Delta\\ell$ and vacuum wavelength $\\lambda_0$ are in metres. A path change of half a wavelength adds π rad. A reflection or other component can add a separate phase shift.'],
      ['A stable phase makes a visible fringe', 'Coherence describes how well a phase relationship survives averaging. Temporal coherence sets how far apart two arrivals can be and still form fringes. Spatial coherence describes how well fields at different points across a wavefront keep a relationship. With equal input powers and matched polarization, the coherence magnitude sets the visibility, the difference between maximum and minimum divided by their sum. In the ideal combiner the selected port receives $$P/P_\\mathrm{in}=(1+\\gamma\\cos\\phi)/2.$$ Both $P$, the port power, and $P_\\mathrm{in}$, the sum entering the combiner, are in watts. Coherence magnitude $\\gamma$ ranges from zero to one and the model assumes the coherence has no extra phase. A mismatched power ratio or polarization can also reduce measured visibility.'],
    ],
    example: ['A half-wave of optical path', 'Use 632.8 nm light and an extra 316.4 nm of optical path on one arm. The phase changes by $2\\pi(316.4\\,\\mathrm{nm})/(632.8\\,\\mathrm{nm})=\\pi$ rad. With $\\gamma=1$ the selected output is 0 of the incident power. With $\\gamma=0.6$, the minimum is $(1-0.6)/2=0.20$ and the maximum is 0.80. The visibility is $(0.80-0.20)/(0.80+0.20)=0.60$.'],
    practice: [
      ['The same combiner starts at a maximum. What phase change results from an additional 158.2 nm of optical path at 632.8 nm?', 'The path change is a quarter of the vacuum wavelength. The phase increases by π/2 rad and the cosine output moves to its midpoint.'],
      ['In a matched equal-power model, the output varies from 0.35 to 0.65 of incident power. What is its visibility?', 'The difference is 0.30 and the sum is 1.00, giving visibility 0.30. A real instrument would also need to check arm balance and polarization.'],
    ],
    lab: 'interference',
    labPrompt: 'Move the optical path from 0 to 0.5 waves. Then reduce coherence to 0.40 and compare the minimum and maximum port powers.',
    check: ['One arm adds one full vacuum wavelength of optical path. What happens to the ideal port reading?', ['It stays at the same point in the fringe.', 'It becomes a minimum for any starting phase.', 'The coherence falls to zero.', 'The phase changes by π radians.'], 0, 'One vacuum wavelength of optical path adds 2π rad. The cosine repeats.'],
    equationNotation: { '\\phi': 'Phase difference in radians.', '\\Delta\\ell': 'Difference between the two optical path lengths in metres.', 'λ_0': 'Vacuum wavelength in metres.', P: 'Power at the selected port in watts.', 'P_\\mathrm{in}': 'Total input power in watts.', '\\gamma': 'Dimensionless coherence magnitude from zero to one.' },
    sources: [source.coherence, source.optics],
  }),
  lesson({
    id: 'polarization-of-light',
    title: 'Which way the field points',
    summary: 'Predict power after an ideal polarizer and explain a wave plate’s effect.',
    prerequisites: ['wave-phase-bridge', 'waves-and-photons'],
    figure: true,
    concepts: [
      ['A direction across the beam', 'A rotating filter in a microscope can make the same illuminated sample go dark. Polarization describes how the electric field points in the plane across the beam. In linear polarization the field oscillates along one line. In circular polarization it traces a circle each cycle because two perpendicular components have equal amplitude and differ in phase by one quarter cycle. Other amplitude and phase combinations can trace an ellipse.'],
      ['A filter selects one component', 'An analyser is a polarizer used to measure a polarization component. An ideal linear analyser passes the field component along its transmission axis. The projection gives a factor of cosine on the field. Power then follows Malus’s law. $$P=P_0\\cos^2\\theta.$$ Here $P$ and $P_0$ are transmitted and incident powers in watts, and $\\theta$ is the angle in radians between the incoming linear polarization and the analyser axis. Two perpendicular ideal axes give zero transmission.'],
      ['Change phase with a wave plate', 'A birefringent material has different phase indices for two polarization axes. A wave plate uses this difference to delay one component relative to the other. A quarter-wave plate at its design wavelength adds a quarter cycle. A linear input with equal components along the plate axes can then become circular. A real analyser leaks some of the rejected component, and a plate operated far from its design wavelength changes the phase by a different amount.'],
    ],
    example: ['Rotate an analyser by 60°', 'A 2.0 µW linearly polarized model input makes a 60° angle with the analyser axis. Its field component along the axis is half the original. The transmitted power is $2.0\\,\\mathrm{\\mu W}\\times(0.5)^2=0.50\\,\\mathrm{\\mu W}$. Use that fraction as the ideal reference when checking for leakage.'],
    practice: [
      ['An ideal analyser at 45° receives 4 µW of linearly polarized light. What power is transmitted?', 'The squared cosine at 45° is 0.5. The transmitted power is 2 µW.'],
      ['Linearly polarized light points along just one axis of a quarter-wave plate. What polarization leaves the plate?', 'It stays linear along that axis. There is no perpendicular component with which to form a rotating field.'],
    ],
    check: ['Why does an ideal analyser at 60° pass one quarter of the power?', ['It blocks half the beam area.', 'It shifts the optical frequency.', 'It halves the field amplitude, and power scales with squared amplitude.', 'It cuts the path length in half.'], 2, 'The field projection is cos 60° = 0.5, and the power ratio is its square.'],
    equationNotation: { P: 'Transmitted optical power in watts.', P_0: 'Incident optical power in watts.', '\\theta': 'Angle between linear polarization and analyser axis, in radians.' },
    sources: [source.waves, source.optics],
  }),
];
