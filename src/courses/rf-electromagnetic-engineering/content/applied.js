import { check, concept, math, practice } from './lesson.js';
import { mit, network, vt } from './sources.js';

export const lines = {
  id: 'transmission-lines',
  title: 'Transmission lines and electrical length',
  summary: 'Find how long a wave takes to pass through a cable. Explain why the cable and the device on its end can have different impedances.',
  outcome: 'Apply the lossless transmission-line model and recognise when cable length matters.',
  minutes: 15,
  markdown: true,
  relevance: 'For cable and matching work, be ready to convert a complex number between rectangular and magnitude–phase forms and read the amplitude and phase of two sinusoids at the same frequency. Refresh [Complex numbers in two forms](#course/applied-engineering-mathematics/complex-numbers), [Phasors and phase](#course/applied-engineering-mathematics/phasors-and-phase) and [Impedance and AC dividers](#course/electrical-engineering-fundamentals/impedance) as needed.',
  prerequisites: ['how-a-cable-guides-a-wave', 'maxwell-laws', 'waves-and-phase', 'reflection-and-refraction'],
  figureAfter: 'Cable geometry guides fields',
  conceptFigures: { 'Distributed storage sets speed and impedance': 'storage-along-the-line', 'Compare physical and electrical length': 'electrical-length' },
  lab: 'cable-pulse',
  labPrompt: 'Play the pulse along the 2.0 m cable with the 50 Ω load. Then set Load resistance to 100 Ω and play it again. Watch what reaches the source end and when.',
  labModelNote: 'The cable is lossless and carries the pulse at 2.0 × 10⁸ m/s. The source is matched to the cable, so a returning pulse is absorbed there.',
  intuition: 'An oscilloscope sees a change at the far end of a long cable after the near-end change. Until information about the termination returns, the source sees the cable’s own characteristic impedance.',
  concepts: [
    concept('Cable geometry guides fields', 'A transmission line guides voltage and current waves along conductors. A coaxial cable has an inner conductor and a surrounding outer conductor. With its fundamental transverse electromagnetic (TEM) mode, the electric field is radial in the dielectric and the magnetic field circles the inner conductor. Transverse means that both fields lie across the direction of travel. Most of the energy flows along the cable between conductors.\n\nAt high enough frequencies a line can support other field patterns called modes. A hollow metal waveguide, for example, has no ordinary two-conductor TEM mode. Each propagating mode has a cutoff, a threshold frequency below which that mode decays along the guide. The simple single-mode cable model assumes operation where higher modes are absent.'),
    concept('Distributed storage sets speed and impedance', math`Imagine marking a short length Δx along the coax. The inner conductor has series inductance L′Δx along that segment. Inductance is storage of energy in a magnetic field. The dielectric between inner conductor and shield supplies capacitance C′Δx across the two conductors. Capacitance is storage of energy in an electric field.

The lossless model leaves out series resistance and leakage across the dielectric. Repeating those segments gives coupled voltage and current equations, called the telegrapher equations. With inductance per metre $L'$ and capacitance per metre $C'$, the wave speed and characteristic impedance are

$$
v=1/\sqrt{L'C'},\qquad Z_0=\sqrt{L'/C'}.
$$

$v$ is in m/s, $Z_0$ in ohms, $L'$ in H/m and $C'$ in F/m. Characteristic impedance is the voltage-to-current ratio of a forward travelling wave. The actual voltage-to-current ratio at a particular point can also involve a reflected wave and can differ from $Z_0$.`),
    concept('Compare physical and electrical length', math`Electrical length is the phase accumulated along the line at the specified frequency. For a cable of length $\ell$ metres, the magnitude of the phase lag is $\beta\ell$ radians with $\beta=2\pi f/v$ in rad/m. One-way delay is $\ell/v$ seconds.

A phasor is the complex amplitude that remains when the common time factor $e^{j\omega t}$ is removed, with $j^2=-1$. It keeps the size and the starting phase in one number and leaves out the steady rotation that every voltage and current on the line shares. Travelling the length $\ell$ then multiplies the phasor of the wave by $e^{-j\beta\ell}$. Here $\omega=2\pi f$ is angular frequency in rad/s and $t$ is time in seconds.

For a fast step compare delay against the input rise time, the time over which the transition occurs. A cable that is electrically short at the repetition rate can still alter fast edges.

A real cable attenuates its waves due to conductor and dielectric losses. Microstrip, a strip over a ground plane, can have frequency-dependent phase speed and field distribution. Use measured or specified cable delay and attenuation where those details matter.`),
  ],
  examples: [{ title: 'Delay through an instrument cable', text: 'Take a 2.0 m coaxial cable with phase speed 2.0 × 10⁸ m/s in its dielectric. An input pulse reaches the far end after 2.0 m / (2.0 × 10⁸ m/s) = 10 ns. Timing tells you the speed. Before any reflection returns, measuring 1.0 V and 20 mA for the forward pulse at the launch plane gives a different property, the travelling-wave impedance 1.0 V / 0.020 A = 50 Ω. At 100 MHz the guided wavelength is 2.0 m, so the cable spans one full turn of phase. A steady tone can appear at the same phase modulo 360° while a new change still arrives 10 ns later.' }],
  questions: [
    practice('A lossless line has inductance 250 nH/m and capacitance 100 pF/m. What is the characteristic impedance?', 'Z₀ = √[(250 × 10⁻⁹ H/m)/(100 × 10⁻¹² F/m)] = 50 Ω.'),
    practice('A lossless line has inductance 250 nH/m and capacitance 100 pF/m. What is the propagation velocity?', 'v = 1/√[(250 × 10⁻⁹ H/m)(100 × 10⁻¹² F/m)] = 2.0 × 10⁸ m/s.'),
    practice('A step travels through the example cable to an unmatched load. When can the first load reflection reach the source?', 'The round trip is 4.0 m at 2.0 × 10⁸ m/s, so it reaches the source after 20 ns.'),
  ],
  takeaways: 'Use guided wavelength and delay from the line’s own speed. The travelling-wave ratio Z₀ is set by the line.',
  knowledgeCheck: check('transmission-lines', 'Choose the wavelength', 'A coax wave travels at two thirds of vacuum speed. At fixed frequency its wavelength is what fraction of the vacuum wavelength?', ['3/2', '1', '2/3'], 2, 'Wavelength scales directly with phase speed at fixed frequency.'),
  sources: [mit('L11–L13 and L16'), vt('I', 'ch. 3, Transmission Lines'), vt('II', 'chs. 6 and 7')],
};

export const standing = {
  id: 'standing-waves',
  title: 'Reflections and standing waves',
  summary: 'Convert a load mismatch into an amplitude reflection, reflected power and a voltage standing-wave ratio.',
  outcome: 'Infer what a standing-wave envelope reveals about a load and what requires phase information.',
  minutes: 15,
  prerequisites: [lines.id],
  figureAfter: 'Compare the waves at one plane',
  conceptFigures: { 'The load sets the returning wave': 'returns-by-load', 'The sum forms an envelope': 'standing-envelope', 'Use amplitude and power conventions': 'return-loss-scale' },
  lab: 'standing-wave',
  labPrompt: 'Start with a 100 Ω load on a 50 Ω line. Set Load resistance to 25 Ω and leave reactance at zero. Compare the first maximum and the first minimum, and where they occur.',
  labModelNote: 'The incident wave is held at 1 V peak. The load is at the right end and distance is counted from it toward the source. The outline shows the largest voltage at each place, and the curve inside it shows the voltage at one moment.',
  intuition: 'Connect different loads to the same test cable. Both can send back the same amount of power, yet one can give a voltage peak at the load while the other gives a dip there.',
  concepts: [
    concept('The load sets the returning wave', math`Impedance is the complex ratio of voltage phasor to current phasor. Write load impedance \(Z_L=R_L+jX_L\), with resistance \(R_L\) and reactance \(X_L\) in ohms. Resistance represents absorbed power for a passive load; reactance represents energy storage.

The load voltage is the sum of incident and reflected waves. Their currents subtract because the waves travel in opposite directions relative to the chosen current axis.

The voltage reflection coefficient at the load is \(\Gamma_L=(Z_L-Z_0)/(Z_L+Z_0)\), a unitless complex ratio. A matched load has \(Z_L=Z_0\) and produces zero reflection. An ideal open circuit has \(\Gamma_L=+1\); an ideal short has \(\Gamma_L=-1\). For a lossless line with real \(Z_0\), reflected power fraction is \(|\Gamma_L|^2\).`),
    concept('Compare the waves at one plane', math`Mark plane A at the load. With the incident voltage as the phase reference at A, the 100 Ω termination on a 50 Ω line has a reflected-to-incident voltage magnitude of 1/3 and relative phase 0°. The 25 Ω termination has the same magnitude but phase 180°.

Mark plane B a quarter guided wavelength toward the source. On a lossless cable the magnitudes at B stay 1/3. The round-trip phase from B to A and back is −180°, so the relative phases at B are 180° and 0°, respectively, modulo 360°.

At each plane add the voltage waves only after tracking their relative phase. For a 1 V peak incident wave, in-phase gives 1 + 1/3 = 1.33 V peak. Opposite phase gives 1 − 1/3 = 0.67 V peak.`),
    concept('The sum forms an envelope', math`At each point along a cable, record the peak voltage over one cycle. Those peaks trace the standing-wave envelope. They rise where the forward and returning waves reinforce and fall where the waves oppose.

In a lossless line the peak-voltage magnitude at distance \(\ell\) metres toward the source is \(|V^+|\,|1+\Gamma_L e^{-j2\beta\ell}|\), where \(|V^+|\) is the peak incident voltage in volts and \(\beta\) is in rad/m.

The relative phase changes at twice the one-way rate. Adjacent maxima are half a guided wavelength apart and a neighbouring maximum and minimum are a quarter wavelength apart.

The voltage standing-wave ratio (VSWR) is the maximum divided by the minimum, \((1+|\Gamma_L|)/(1-|\Gamma_L|)\). It equals one at a match and tends to infinity as the minimum tends to zero.`),
    concept('Use amplitude and power conventions', math`A decibel (dB) expresses a ratio on a logarithmic scale. Use ten times the base-ten log of a power ratio, or twenty times the log of an amplitude ratio across equal real impedances. Doubling power adds about 3.01 dB. Doubling amplitude at fixed impedance adds about 6.02 dB.

Return loss is \(-20\log_{10}|\Gamma_L|\) in decibels (dB), equivalently minus ten times the log of reflected power fraction. Larger return loss means less reflected power.

A display showing the reflected amplitude in dB often plots \(20\log_{10}|\Gamma_L|\), with the opposite sign. A reflection magnitude or VSWR gives mismatch severity. The location of the voltage maxima or the phase of the reflection distinguishes loads with the same magnitude.`),
  ],
  examples: [{ title: 'Compare 100 Ω and 25 Ω terminations', text: 'On a 50 Ω line the 100 Ω load gives +1/3 and the 25 Ω load gives −1/3. Both reflect 1/9 of incident power, both have VSWR 2, and both have approximately 9.54 dB return loss. At the load, 100 Ω gives a voltage maximum and 25 Ω gives a minimum.' }],
  questions: [
    practice('A lossless cable has a 75 Ω load and 50 Ω characteristic impedance. What is the voltage reflection magnitude anywhere along the cable?', 'The load coefficient is (75 − 50)/(75 + 50) = +0.20. Its magnitude remains 0.20 along this lossless line. The reflected power fraction is 4%.'),
    practice('A lossless cable has a 75 Ω load and 50 Ω characteristic impedance. What is the relative reflected voltage phase at the load?', 'The reflection coefficient at the load is positive real, so its phase is 0°.'),
    practice('A lossless cable has a 75 Ω load and 50 Ω characteristic impedance. What is the relative reflected voltage phase a quarter wavelength toward the source?', 'The extra round-trip phase is half of a full turn, so the relative phase is 180°.'),
    practice('What fraction of incident power reflects when an ideal bench measurement shows 20 dB return loss?', '|Γ| = 10^(−20/20) = 0.10, so reflected power is 0.10² = 0.01, or 1% of the incident power.'),
    practice('A lossless line has 0.60 m guided wavelength. An ideal short puts a voltage minimum at the load. Where is the next minimum?', 'Adjacent minima are half a guided wavelength apart. The next minimum is 0.30 m toward the source.'),
  ],
  takeaways: 'A mismatch returns a complex voltage wave. Square its magnitude for reflected power and preserve reflection phase when inferring impedance.',
  knowledgeCheck: check('standing-waves', 'Read reflected power', 'A 50 Ω line sees a load with |Γ| = 0.50. What fraction of incident power reflects?', ['25%', '50%', '75%'], 0, 'The reflected-to-incident power ratio on the real reference impedance is the squared amplitude ratio.'),
  sources: [mit('L13'), vt('I', 'ch. 3, Load Reflection, Standing Waves and Power Flow'), network],
};

export const matching = {
  id: 'impedance-matching',
  title: 'Impedance matching at a chosen frequency',
  summary: 'Design a quarter-wave match for a resistive load and explain why it changes with frequency.',
  outcome: 'Choose an impedance transformer and identify when a reactive match or broadband termination is more appropriate.',
  minutes: 16,
  prerequisites: [standing.id],
  figureAfter: 'A quarter wavelength inverts impedance',
  conceptFigures: { 'Match at the specified reference plane': 'match-at-a-plane', 'Match bandwidth belongs to the design': 'other-ways-to-match' },
  lab: 'quarter-wave-match',
  labPrompt: 'The section is 70.7 Ω and a quarter wavelength long at 500 MHz. Move Frequency from 500 to 1,000 MHz and compare the input impedance. Then return to 500 MHz and try Section impedance 50 Ω.',
  labModelNote: 'The load is a pure resistance at every frequency and the line has no loss. Real loads and sections change with frequency too.',
  intuition: 'A sensor has a nearly resistive 100 Ω input near its operating frequency. The feed line and instrument both use 50 Ω. A short piece of a different cable between them can stop the reflection, much as a coating on spectacles stops glare.',
  concepts: [
    concept('Match at the specified reference plane', 'A reference plane is the cross-section where the voltage, impedance or reflection is defined. A lossless matching network transforms the impedance seen at its input. To eliminate reflection from a 50 Ω incident line, make that input 50 Ω.\n\nFor a source with a general complex output impedance, maximum available power transfer in a linear circuit uses its complex conjugate as the load. Conjugation flips the reactance sign. These criteria agree at a real impedance such as 50 Ω.'),
    concept('A quarter wavelength inverts impedance', math`For a uniform lossless line of length \(\ell\) in metres and characteristic impedance \(Z_0\) in ohms, the impedance looking into it is
\[Z_{\rm in}=Z_0\frac{Z_L+jZ_0\tan(\beta\ell)}{Z_0+jZ_L\tan(\beta\ell)}.\]\(Z_{\rm in}\) and \(Z_L\) are in ohms, and \(\beta\) is the guided phase constant in rad/m.

A half wavelength repeats the load. At a quarter wavelength, use the limit as the tangent grows without bound. For a finite nonzero load, \(Z_{\rm in}=Z_0^2/Z_L\). For a positive real \(Z_L\), a quarter-wave section with characteristic impedance \(Z_m=\sqrt{Z_{\rm feed} Z_L}\) produces a real input equal to the real feed impedance \(Z_{\rm feed}\), where all impedances are in ohms.`),
    concept('Match bandwidth belongs to the design', 'A physical quarter-wave section is a quarter wavelength at its design frequency. Its electrical length varies with frequency and a real load may vary too.\n\nA small series reactance can cancel the load’s reactance at one frequency; if the remaining resistance differs from the feed, another transformation is necessary. A shorted or open stub is a branch of transmission line that supplies a tunable reactive contribution through its length.\n\nOn a wider band, a resistive termination, multi-section transformer or measured broadband design may trade loss, space and complexity for bandwidth.'),
  ],
  examples: [{ title: 'Select a transformer for 100 Ω', text: 'The desired section impedance is √[(50 Ω)(100 Ω)] ≈ 70.7 Ω. At 500 MHz with section speed 2.0 × 10⁸ m/s, the guided wavelength is 0.40 m and section length is 0.10 m. The input is (70.7 Ω)²/(100 Ω) ≈ 50 Ω. At 1.00 GHz the same section is a half wavelength under the constant-speed model, so it repeats the 100 Ω load.' }],
  questions: [
    practice('Find the matching section impedance between a 50 Ω feed and a 200 Ω load at the design frequency.', 'Choose √[(50 Ω)(200 Ω)] = 100 Ω. At one quarter guided wavelength the section then presents (100 Ω)² / (200 Ω) = 50 Ω.'),
    practice('A load is 50 + j20 Ω at the operating frequency. What ideal series reactance matches it at that frequency?', 'A series reactance of −20 Ω cancels the +20 Ω reactive part, leaving 50 Ω. Verify frequency dependence before applying the result across a band.'),
  ],
  takeaways: 'Make the target impedance and reference plane explicit. Check the match over frequency as well as at the design point.',
  knowledgeCheck: check('impedance-matching', 'Evaluate a transformer', 'A lossless 75 Ω quarter-wave section ends in 112.5 Ω. What is its input impedance?', ['50 Ω', '37.5 Ω', '75 Ω'], 0, 'At one quarter wavelength the section gives (75 Ω)²/(112.5 Ω) = 50 Ω.'),
  sources: [mit('L13 and L15'), vt('I', '§§3.15–3.22, Input impedance, stubs and matching')],
};

export const smith = {
  id: 'smith-chart',
  title: 'Read a Smith chart',
  summary: 'Locate a load on the reflection plane and follow its impedance as the reference plane moves.',
  outcome: 'Normalise a load, rotate its reflection correctly and recover impedance.',
  minutes: 16,
  prerequisites: [matching.id],
  figureAfter: 'A grid drawn in the reflection plane',
  conceptFigures: { 'Read a point and convert units': 'read-a-smith-point', 'Move the reference plane': 'rotate-to-the-source' },
  lab: 'smith-chart',
  labPrompt: 'Start at 100 Ω and zero length. Move Distance toward source to 0.125 λ, then 0.25 λ. Follow the input point and compare its reactance and resistance.',
  labModelNote: 'The chart and the line drawing show the same plane. The chart uses a fixed 50 Ω reference and a single frequency expressed in guided wavelengths. Real cable loss would shrink the radius as the reference plane moves toward the source.',
  intuition: 'A measurement of the same component through two lengths of low-loss cable shows nearly equal reflection magnitudes but very different impedances.',
  concepts: [
    concept('A grid drawn in the reflection plane', math`A Smith chart is a map with one point for every possible reflection. It places the complex reflection coefficient on ordinary horizontal and vertical axes. Over them it draws curves of constant normalised resistance and reactance. Normalised means divided by a chosen reference.

Normalise impedance by the chart’s real reference impedance \(Z_0\) in ohms. The maps are
\[z_n=Z/Z_0,\qquad \Gamma=(z_n-1)/(z_n+1),\qquad z_n=(1+\Gamma)/(1-\Gamma).\]\(Z\) is the impedance in ohms at the chosen plane, and \(z_n\) and \(\Gamma\) are unitless.

The centre has \(z_n=1\). The left edge on the real axis is a short, and the right edge is the open-circuit limit. Positive reactance lies in the upper half, negative in the lower half.`),
    concept('Read a point and convert units', 'Follow the grid circle passing through the point to read normalised resistance and the curved arc to read normalised reactance. For a 50 Ω chart a point at 1 + j0.5 represents 50 + j25 Ω.\n\nA passive load is one that adds no power of its own. It lies in or on the unit circle, and its distance to the centre equals the reflection magnitude. Equal distances correspond to equal return loss for a real reference. The grid lines represent impedance values, while equal angular changes around the centre represent reflection phase changes.'),
    concept('Move the reference plane', math`For a lossless line with the same \(Z_0\) as the chart, moving a distance \(\ell\) metres towards the source multiplies the load reflection by \(e^{-j2\beta\ell}\). With \(\beta\) in rad/m and the \(e^{j\omega t}\) convention, this is clockwise rotation. A quarter wavelength makes a half turn and a half wavelength makes a full turn.

Cable attenuation reduces the reflection radius on the way back through the cable. Moving along a uniform lossless line changes the impedance and phase while leaving mismatch magnitude fixed. To make a match, a circuit must move the overall input point to the centre.`),
  ],
  examples: [{ title: 'Follow a 100 Ω load through a 50 Ω line', text: 'The load normalises to 2 and Γ = +1/3. At a point one eighth of a guided wavelength away from the load, the reflected wave has travelled an extra quarter wavelength out and back. The reflection coefficient rotates −90° to −j/3, giving zₙ = (1 − j/3)/(1 + j/3). Multiply numerator and denominator by the denominator’s conjugate, 1 − j/3, to get (8/9 − j2/3)/(10/9) = 0.8 − j0.6, or 40 − j30 Ω. At one quarter wavelength it reaches Γ = −1/3, corresponding to 25 Ω.' }],
  questions: [
    practice('A Smith chart normalised to 50 Ω shows zₙ = 0.5 + j1.2. Recover the impedance.', 'Multiply both components by 50 Ω. The impedance is 25 + j60 Ω.'),
    practice('A load maps to Γ = −0.40 on a 50 Ω chart. What impedance and VSWR does it represent?', 'The normalised impedance is 0.60 / 1.40 ≈ 0.429, so Z ≈ 21.4 Ω. The voltage standing-wave ratio (VSWR) is 1.40 / 0.60 ≈ 2.33.'),
  ],
  takeaways: 'Record chart reference impedance, frequency and plane. Rotating around the centre preserves mismatch radius on a lossless line.',
  knowledgeCheck: check('smith-chart', 'Move around the chart', 'On the same lossless line, how does Γ change one eighth of a wavelength toward the source?', ['It rotates 90° anticlockwise', 'It rotates 45° clockwise', 'It rotates 90° clockwise'], 2, 'The reflection accrues a two-way phase change.'),
  sources: [mit('L13'), vt('I', '§3.15, Input Impedance of a Terminated Lossless Transmission Line'), network],
};

export const radiation = {
  id: 'antenna-radiation',
  title: 'Antenna radiation and patterns',
  summary: 'Relate driven currents to radiation and interpret a dipole pattern in its far field.',
  outcome: 'Choose a suitable measurement region and read a labelled pattern cut.',
  minutes: 15,
  prerequisites: ['what-an-antenna-does', 'polarisation', 'diffraction', lines.id],
  figureAfter: 'Read a cut through the pattern',
  conceptFigures: { 'Driven current launches a wave': 'spreading-patches', 'Plan the antenna measurement': 'far-field-bench' },
  intuition: 'Rotate a vertical antenna while measuring a steady received tone. The result depends on which axis you rotate around and whether the receiving probe lies near the antenna.',
  concepts: [
    concept('Driven current launches a wave', math`An alternating current on a conductor produces electric and magnetic fields. A small electric dipole models a short current element. Far from it, the outgoing field varies as \(1/d\), with distance \(d\) in metres. The power flux density then varies as \(1/d^2\) in free space because the area occupied by a fixed angular sector grows with the square of distance.

Close to an antenna, stored electric and magnetic energy can create strong reactive fields. In the far field the angular pattern becomes essentially independent of distance and the outward field locally resembles a plane wave.

Electrically large means many wavelengths across. For such an antenna with largest dimension \(a\) metres, a common Fraunhofer distance estimate is \(2a^2/\lambda\) metres. Check also that \(d\) is large compared with both \(a\) and \(\lambda\); the estimate alone can be too small for electrically small antennas.`),
    concept('Read a cut through the pattern', math`A radiation pattern shows how an antenna’s field or power varies with angle. An angular cut is one slice through that three-dimensional pattern.

With polar angle \(\theta\) measured from the axis of an ideal electrically short dipole, the normalised far-field power pattern is \(\sin^2\theta\). It peaks broadside at 90° and has nulls, directions of zero response, on the dipole axis. Broadside means straight out from the side of the rod. The dipole is omnidirectional in its broadside plane, meaning the response is constant with azimuth, the direction around the rod. Its response still varies over elevation.`),
    concept('Plan the antenna measurement', 'An aperture is a radiating opening or surface. Different parts of it can add in phase toward a desired direction, and its size relative to wavelength shapes its lobe, the main bulge of the pattern.\n\nAn antenna pattern measured on a bench may also contain cable motion, nearby reflections or receiver drift. Keep the feed and reference polarisation fixed, record the angle convention, and repeat the sweep at a second suitable distance or with a changed background. Compare the normalised cuts after accounting for the change in spreading loss.'),
  ],
  examples: [{ title: 'Size a far-field bench layout', text: 'For a 0.40 m aperture at 10 GHz in air, λ ≈ 0.030 m and 2a²/λ ≈ 10.7 m. A 2 m bench is shorter than this far-field estimate even though it spans many wavelengths. At 15 m the estimate and both scale checks are satisfied; reflected paths still need attention.' }],
  questions: [
    practice('What normalised power does an ideal short dipole have 30° from its axis?', 'sin² 30° = 0.25 of its broadside peak. The corresponding field amplitude ratio is 0.50.'),
    practice('If a short dipole is vertical, does rotating it about its vertical axis trace the two nulls in the illustrated cut?', 'No. Those nulls lie along the vertical axis. Turning about that axis samples azimuth at constant elevation, where the ideal dipole pattern is unchanged.'),
  ],
  takeaways: 'Document power or field normalisation, the angular cut, antenna orientation, and the measurement distance.',
  knowledgeCheck: check('antenna-radiation', 'Interpret a dipole pattern', 'Where is a short dipole’s ideal far-field power largest?', ['Along the dipole axis', 'At 45° to its axis', 'Perpendicular to its axis'], 2, 'The normalised power varies as sin² of angle from the axis.'),
  sources: [mit('L17–L20'), vt('II', 'chs. 9–10, Radiation and Antennas')],
};

export const gain = {
  id: 'antenna-gain',
  title: 'Directivity, gain and effective aperture',
  summary: 'Compare where an antenna sends its power, how much it turns into heat and how much reflects at the connector.',
  outcome: 'Convert between directivity, gain and receive aperture at a stated wavelength.',
  minutes: 15,
  prerequisites: [radiation.id, standing.id],
  figureAfter: 'Directivity describes concentration',
  conceptFigures: { 'Gain accounts for radiation efficiency': 'power-through-an-antenna', 'Antenna capture can be expressed as area': 'capture-area' },
  intuition: 'Two antennas have the same peak directivity on paper, but one converts less input power to radiation and measures lower gain.',
  concepts: [
    concept('Directivity describes concentration', math`Radiation intensity \(U\) is radiated power per unit solid angle in W/sr. A solid angle measures how much of your view an object covers in three dimensions. Its unit is the steradian (sr). An isotropic radiator is a reference that spreads its power evenly over the full \(4\pi\) sr sphere.

Directivity \(D_a=4\pi U/P_{\rm rad}\) is the ratio of intensity in a specified direction to the mean intensity over all angles, with total radiated power \(P_{\rm rad}\) in watts. An antenna data sheet may give peak directivity. A link uses the value in the direction of the other terminal.`),
    concept('Gain accounts for radiation efficiency', math`Radiation efficiency \(\eta_{\rm rad}=P_{\rm rad}/P_{\rm acc}\) is radiated power divided by accepted input power, both in watts. Gain is \(G=\eta_{\rm rad}D_a\), a unitless ratio to an isotropic radiator at the same accepted power. In logarithmic units \(G_{\rm dBi}=10\log_{10}G\), where dBi denotes decibels relative to isotropic gain.

Ordinary gain includes dissipation inside the antenna. Realised gain includes feed mismatch as well, multiplying \(G\) by \(1-|\Gamma|^2\) for a real reference impedance. Use either realised gain or ordinary gain and an explicit mismatch term at that plane.`),
    concept('Antenna capture can be expressed as area', math`For a reciprocal antenna receiving a far-field plane wave with matched polarisation and a conjugately matched termination, effective aperture \(A_e\) in square metres is the ratio of available receive power in watts to incident power flux density in W/m². Conjugately matched means that the load takes the largest power the antenna can give. Reciprocity here means that the transmit and receive directional properties agree under the same conditions.

The area is \(A_e=G\lambda^2/(4\pi)\), with unitless directional gain \(G\) and wavelength \(\lambda\) in metres. Effective area describes capture and can differ from the physical area of a wire or an aperture antenna.`),
  ],
  examples: [{ title: 'Compare the feed and free-space figures', text: 'At λ = 0.125 m, take peak directivity 8 and radiation efficiency 0.75. Gain is 6, or 7.78 dBi, and the matched effective aperture is 6(0.125 m)²/(4π) ≈ 0.00746 m². If |Γ| = 0.25 at a real feed reference, realised gain is 6(1 − 0.25²) = 5.625, or about 7.50 dBi.' }],
  questions: [
    practice('An antenna’s peak directivity is 10 and half the accepted power is dissipated. What is its peak gain?', 'Radiation efficiency is 0.50. Gain is 10 × 0.50 = 5, or 10 log₁₀ 5 ≈ 7.0 dBi.'),
    practice('At a specified gain, how does aperture change when wavelength doubles?', 'Aₑ scales as λ² for fixed gain, so it quadruples. This comparison holds gain fixed; an actual antenna’s gain may vary with frequency.'),
  ],
  takeaways: 'Gain uses accepted power. Realised gain also includes reflection at a stated reference plane. Include each loss once.',
  knowledgeCheck: check('antenna-gain', 'Account for mismatch', 'A vendor quotes realised gain for the same 50 Ω reference plane used by the link. Where should that measured antenna mismatch appear in the budget?', ['Within realised gain', 'As another independent path loss', 'In the receiver noise figure'], 0, 'Realised gain already includes the antenna mismatch relative to its quoted reference impedance.'),
  sources: [mit('L17–L19'), vt('II', 'ch. 10, Directivity, Gain and Effective Aperture')],
};
