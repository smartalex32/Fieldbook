import { introduction, lesson } from './lesson.js';
import { sources as s } from './sources.js';

const math = String.raw;

export const wavesOpening = introduction({
  id: 'sound-waves-in-water-introduction', title: 'What does a hydrophone feel?',
  summary: 'Follow a workboat’s sound from its propeller to the Kestrel Bay listening mooring.',
  preparation: 'You will use the amplitude, frequency and period of a sine wave, ratios and base-10 logarithms.',
  figure: true,
  concepts: [
    ['A pressure change reaches the mooring', 'When the boat’s propeller pushes nearby water, a small rise in pressure travels away through the water. The water at the mooring moves slightly back and forth as the pattern passes. A hydrophone, an underwater microphone, senses the pressure variation around the much larger steady pressure at its depth.'],
    ['Three descriptions of the same sound', 'The size of the pressure variation gives its amplitude. The rate at which it repeats gives its frequency. A level in decibels expresses how large the variation is compared with a named reference. These descriptions help the survey team compare recordings and choose instruments for later measurements.'],
  ],
  sources: [s.mit2011('lecture 6'), s.oceanExplorer],
});

const pressure = lesson({
  id: 'pressure-and-particle-motion', title: 'Pressure and particle motion',
  summary: 'Use the same pressure reading in water and air to compare particle motion, intensity and power.',
  prerequisites: [wavesOpening.id],
  figureAfter: 'Follow one travelling wave',
  concepts: [
    ['Follow one travelling wave', 'A microphone and a hydrophone each report a pressure variation of one pascal. To compare how much energy passes each sensor, you need to know how easily each fluid moves. Acoustic pressure is the change above or below the steady pressure. Particle velocity is the local back-and-forth speed of the fluid. A longitudinal wave moves the fluid along its direction of travel. The pressure pattern can travel far while each bit of water only oscillates nearby.'],
    ['Connect pressure to energy flow', math`A plane wave has a flat wavefront. For a single travelling plane wave, characteristic impedance $Z=\rho c$ gives the pressure change per unit particle velocity. Density $\rho$ is in kilograms per cubic metre and sound speed $c$ in metres per second. Impedance is in pascal-seconds per metre (rayls). Pressure $p$ in pascals and velocity $u$ in metres per second satisfy $u=p/Z$.

Intensity $I$ is the average power crossing one square metre perpendicular to the wave. With root-mean-square pressure $p_{\mathrm{rms}}$ (the square root of the mean squared variation), $I=p_{\mathrm{rms}}^2/Z$ in watts per square metre. For uniform intensity across area $A$ in square metres, power is $P=IA$ in watts. Reflections can make pressure and velocity behave differently, so this plane-wave relation needs a travelling-wave field.`],
  ],
  examples: [['The Kestrel Bay hydrophone', 'Take water density 1025 kg/m³ and sound speed 1500 m/s. The product gives 1,537,500 rayls. At 1 Pa root-mean-square, particle speed on the same basis is 1 / 1,537,500 = 0.650 µm/s and intensity is 0.650 µW/m². Across 2 m² that is 1.30 µW. Air at 1.2 kg/m³ and 343 m/s gives 412 rayls, so the same 1 Pa gives about 2.43 mW/m² in a travelling wave.']],
  practice: [['In water of impedance 1.50 million rayls, what intensity does a 3 Pa root-mean-square travelling wave carry?', 'Square 3 Pa and divide by 1.50 million. The intensity is 6.00 µW/m². Tripling pressure multiplies intensity by nine in the same water.']],
  check: ['What happens to intensity when pressure doubles in the same travelling plane wave?', ['It doubles.', 'It quadruples.', 'It stays the same.'], 1, 'Impedance stays fixed and the pressure is squared.'],
  sources: [s.s5a('B3.4 and H2.1d'), s.lurton('chapter 2')],
});

const phase = lesson({
  id: 'frequency-wavelength-and-phase', title: 'Frequency, wavelength and phase',
  prerequisites: ['pressure-and-particle-motion'],
  summary: 'Compare two sounders and use a wave’s phase to interpret a delay between hydrophones.',
  figureAfter: 'Relate time to distance',
  concepts: [
    ['Relate time to distance', math`Kestrel Bay’s 12 and 200 kilohertz sounders send vibrations through the same water. A higher frequency packs more cycles into each metre. Wavelength $\lambda$ is the distance between equal points on successive cycles. For sound speed $c$ in metres per second and frequency $f$ in cycles per second (hertz), $\lambda=c/f$ in metres and period $T_p=1/f$ in seconds.

Phase tells you where a wave is in its cycle. A full cycle is 360° or $2\pi$ radians. Wavenumber $k=2\pi/\lambda$ counts radians of phase per metre. For two hydrophones a distance $x$ apart along the travel direction, the second lags by $kx$ radians. Phase alone repeats every cycle, so it can leave a whole-cycle ambiguity.`],
    ['Scale matters', 'Short waves can respond to smaller features, but range resolution also depends on pulse bandwidth. Beamwidth depends on the size of the transducer in wavelengths. Water usually absorbs higher frequencies faster, so the survey must balance detail against useful range.'],
  ],
  examples: [['Compare the two Kestrel Bay sounders', 'Using 1500 m/s, divide by 12,000 to get 0.125 m and by 200,000 to get 0.00750 m. On the 12 kHz system, hydrophones separated by 0.03125 m along the path are one quarter of a wavelength apart. The second sees a 90° lag, equivalent to 20.8 µs.']],
  practice: [['At 1500 m/s, two hydrophones sit 0.05 m apart along a 15 kHz travelling tone. What phase lag should they see?', 'The wavelength is 1500 / 15,000 = 0.10 m. The separation is half a wavelength, so the lag is 180° or π radians.']],
  check: ['At a fixed sound speed, what does doubling frequency do?', ['Halves wavelength and period.', 'Doubles wavelength and period.', 'Halves wavelength and doubles period.'], 0, 'Both wavelength and period vary inversely with frequency.'],
  sources: [s.s5a('B3.4(i)'), s.mit2011('lecture 6')],
});

const decibels = lesson({
  id: 'underwater-decibels', title: 'Decibels under water',
  prerequisites: ['pressure-and-particle-motion'],
  relevance: 'Optional refresher before changing a pressure reference. [Exponentials and logarithmic ratios](#course/applied-engineering-mathematics/exponentials-and-logarithms).',
  summary: 'Convert pressure references and add independent sound contributions on a linear scale.',
  figureAfter: 'Name the pressure reference',
  concepts: [
    ['Name the pressure reference', math`A Kestrel Bay news story compares 180 decibels in the water with a jet engine in air. First ask what the ratio measures and what reference it uses. Sound pressure level $L_p=20\log_{10}(p_{\mathrm{rms}}/p_0)$ is in decibels. Both pressures must use the same units. The underwater reference $p_0$ is 1 µPa. The usual airborne reference is 20 µPa. The coefficient is 20 because mean-square pressure scales as the square of the amplitude. Power and intensity ratios use $10\log_{10}$.

Source level characterises emission in a direction using the far-field pressure–distance product. Report it in **dB re 1 µPa·m** (older shorthand is **dB re 1 µPa @ 1 m**). The value can be extrapolated from a far-field reading. A physical measurement at 1 m may be in the source’s near field.`],
    ['Combine independent sounds', 'For two uncorrelated sources in the same band and averaging interval, convert levels to mean-square pressure ratios, add the ratios, and turn the sum back into decibels. Two equal contributions add about 3 dB. Coherent waves can interfere, so their relative phase matters. To compare energy flux in water and air, convert pressure and account for the impedance of each medium.'],
  ],
  examples: [['Change the reference for the bay reading', '180 dB re 1 µPa corresponds to 10^(180/20) µPa = 1000 Pa. With a 20 µPa reference the same pressure gives 180 − 20 log₁₀(20) = 153.98 dB. This changes only the reference for the same measurement. Two independent 180 dB contributions in water give 180 + 10 log₁₀(2) = 183.01 dB re 1 µPa.']],
  practice: [['A recording contains 40 µPa root-mean-square. What are its levels relative to 1 and 20 µPa?', 'The pressure ratios are 40 and 2. Twenty times their base-10 logarithms gives 32.04 dB re 1 µPa and 6.02 dB re 20 µPa.']],
  check: ['Two uncorrelated contributions are each 80 dB re 1 µPa in the same band. What is the combined level?', ['80 dB re 1 µPa', '83 dB re 1 µPa', '160 dB re 1 µPa'], 1, 'The two equal mean-square pressure ratios sum to twice either ratio, a rise of 3.01 dB.'],
  sources: [s.iso18405, s.noiseGuide, s.s5a('B3.4(iii) and H2.1a(vi)')],
});

export const speedOpening = introduction({
  id: 'sound-speed-and-refraction-introduction', title: 'Why does the same echo give different depths?',
  summary: 'Follow a sounding through a water column that changes between spring and summer.',
  preparation: 'Keep the difference between distance and travel time in mind. You will revisit right-triangle geometry before using angled beams.',
  concepts: [
    ['The clock measures time', 'A Kestrel Bay sounder times an echo from the channel floor. It needs a speed to turn the time into distance. The river freshens the surface in spring and the sun warms it in summer. Either change can alter the sound speed without changing the seabed.'],
    ['A profile also changes the path', 'The survey crew measures how sound speed changes with depth. This series of readings is a profile. An angled sound path bends as it crosses water with a different speed. The next lessons use the profile to work out both how long the trip takes and where it goes.'],
  ],
  sources: [s.soundSpeed, s.mit2011('lecture 6')],
});

const temperature = lesson({
  id: 'temperature-salinity-and-sound-speed', title: 'Temperature, salinity and sound speed',
  minutes: 20,
  summary: 'Turn a conductivity, temperature and depth cast into speeds and a travel-time average.',
  prerequisites: [speedOpening.id], lab: 'ts-profile',
  labPrompt: 'Lower surface salinity to model a river plume, then change bottom temperature. Which change moves the vertical travel-time average most?',
  labModelNote: 'This cast uses smooth synthetic transitions and Mackenzie’s stated limits. Near a strong front, use casts that sample each water mass.',
  concepts: [
    ['Measure the layers', 'At the Kestrel Bay river mouth a cast from a conductivity, temperature and depth instrument (CTD) gives temperature, salinity inferred from conductivity, and depth inferred from pressure. A thermocline is a layer where temperature changes quickly with depth. A halocline is a layer where salinity changes quickly. Sound generally travels faster in warmer, saltier or higher-pressure water within ocean ranges. Stiffness as well as density affects the wave speed.'],
    ['Calculate speed and then travel time', math`In the Mackenzie fit, temperature $T$ is in °C, salinity $S$ is a numerical salinity value near 35, and depth $z$ is in metres. The fitted speed $c$ is in m/s.

$$
\begin{aligned}
c={}&1448.96+4.591T-0.05304T^2+0.0002374T^3\\
 &+1.340(S-35)+0.01630z+1.675\,10^{-7}z^2\\
 &-0.01025T(S-35)-7.139\,10^{-13}Tz^3 .
\end{aligned}
$$

Use the fit within 2–30 °C, salinity 25–40 and depths 0–8000 m. Practical Salinity is a dimensionless conductivity-based scale. The Thermodynamic Equation of Seawater 2010 (TEOS-10) uses Absolute Salinity in g/kg and is a separate method.

For a vertical path through layers of thickness $h_i$ metres and speed $c_i$ m/s, add their one-way times $h_i/c_i$. The effective speed $c_{\mathrm{eff}}=\sum h_i/\sum(h_i/c_i)$ is a thickness-weighted harmonic mean. Slower layers contribute more time per metre.`],
  ],
  examples: [['A simplified Kestrel Bay cast', 'At 15 °C, salinity 35 and 0 m, the salinity and depth terms vanish. The temperature polynomial gives 1506.69 m/s. For a two-layer sounding, round the upper 10 m to 1507 m/s and the lower 10 m to 1480 m/s. Add 10 / 1507 + 10 / 1480 = 0.01339 s one way. The effective speed is about 1493.38 m/s and the echo takes 26.79 ms.']],
  practice: [['A vertical path crosses 5 m at 1500 m/s and 15 m at 1470 m/s. What effective speed would you use?', 'The one-way time is 5 / 1500 + 15 / 1470 ≈ 0.01354 s. Divide 20 m by the unrounded time to get 1477.39 m/s. The thicker and slower lower layer contributes most of the time.']],
  check: ['Which measurement lets you estimate the depth-dependent speed in a river plume?', ['The water depth alone.', 'The surface temperature alone.', 'Temperature, salinity and depth from a cast.'], 2, 'Salinity and temperature can both vary quickly near the surface. A profile is needed to capture their combined effect.'],
  sources: [s.soundSpeed, s.mackenzie, s.teos],
});

const refraction = lesson({
  id: 'refraction-through-layers', title: 'Refraction through layers',
  prerequisites: ['temperature-salinity-and-sound-speed'],
  minutes: 20,
  summary: 'Trace a slant beam using a consistent grazing angle and check when it turns.',
  figureAfter: 'Keep one angle convention', lab: 'ray-paths',
  labPrompt: 'Compare the straight-water baseline and summer profile. Choose the same launch and source depth and follow the change in slope.',
  labModelNote: 'Layers have constant speed and straight ray segments. The chart joins the segments, with idealised reflections at horizontal boundaries.',
  concepts: [
    ['Keep one angle convention', math`A beam sent across the Kestrel Bay channel crosses the summer thermocline. In the ray approximation, draw a line tangent to the direction the wave is travelling. Its grazing angle $\theta$ is measured from horizontal. Its angle $\phi$ from vertical has magnitude $90^\circ-|\theta|$ in the downward half-plane. Across each horizontal layer, Snell’s law keeps $\cos\theta/c$ fixed. This ratio is the ray parameter, in seconds per metre, with sound speed $c$ in m/s. In the vertical-angle convention it is $\sin\phi/c$.

Entering slower water increases the magnitude of the grazing angle. The ray steepens towards the slower layer. Entering faster water makes the path shallower. If the next layer would require $\cos\theta>1$, the ray turns back into slower water. In a smooth profile it reaches horizontal at the turning point.`],
    ['Add distance and time through each layer', math`For vertical thickness $h$ metres, the right triangle gives horizontal offset $h/\tan|\theta|$ and path length $h/\sin|\theta|$. Divide path length by the layer speed and add the times. Ray models capture geometry at wavelengths small relative to environmental scales. Near strong boundaries and shadow edges, waves can reach places a simple ray plot leaves empty.`],
  ],
  examples: [['Trace a two-layer training cast', 'Use 20 m at 1480 m/s over 30 m at 1520 m/s, with a 30° launch from vertical. The invariant is sin(30°) / 1480. In the second layer sin φ = 1520 × 0.5 / 1480 = 0.51351, giving φ = 30.90° from vertical. Summing 20 tan(30°) + 30 tan(30.90°) gives 29.50 m horizontally. Sum the layer lengths divided by their speeds to get 38.61 ms one way, or 77.21 ms for the corresponding reciprocal path.']],
  practice: [['A ray at 10° grazing travels from 1480 m/s into a layer at 1520 m/s. Can it cross?', 'The required cosine is cos(10°) × 1520 / 1480 ≈ 1.0114. There is no real transmitted angle for a propagating ray, so the path turns in the layered ray model.']],
  check: ['A downward ray enters colder, slower water. What happens to its angle measured from horizontal?', ['It grows.', 'It shrinks.', 'It stays fixed.'], 0, 'The same ray parameter times a smaller speed gives a smaller cosine, hence a steeper angle.'],
  sources: [s.s5a('H1.4 and H2.1e'), s.mit2011('lecture 6')],
});

const ducts = lesson({
  id: 'ducts-channels-and-shadow-zones', title: 'Ducts, channels and shadow zones',
  prerequisites: ['refraction-through-layers'],
  summary: 'Use the shape of a speed profile to explain why two receivers hear different sounds.',
  figureAfter: 'Look for a speed minimum', lab: 'ray-paths', labOptions: { initialPreset: 'duct' },
  labPrompt: 'Compare the surface duct and deep channel. Move the source away from the local speed minimum and inspect the turning depths.',
  labModelNote: 'Shading shows cells sampled by no pre-bottom ray in this launch fan. It is a geometric indication and depends on source depth, launch angles and the horizontal-layer approximation.',
  concepts: [
    ['Look for a speed minimum', 'A shallow hydrophone hears a workboat that a deeper receiver misses. In a surface duct, speed increases below the surface and shallow rays can turn upward and reflect from the surface repeatedly. In a deep sound channel, rays are bent back towards a speed minimum from above and below. The sound fixing and ranging (SOFAR) channel commonly forms where cooling with depth stops outweighing the pressure increase. Its axis varies by location.'],
    ['An empty ray plot is evidence about paths', 'A shadow zone is a region where few or no direct rays reach a receiver in the model. Diffraction, scattering and reflected paths can still bring sound there. A river front or an internal wave, a moving disturbance between layers, can change the profile along the path or over time. Long-path travel times can also constrain average ocean temperature. Inferring temperatures from several such paths is acoustic tomography.'],
  ],
  examples: [['A surface duct in a training profile', 'Use 1500 m/s at the shallow source and 1503 m/s just below the warm layer. At 3° grazing the required cosine at the faster depth is cos(3°) × 1503 / 1500 ≈ 1.00063. The shallow ray turns before it penetrates the faster layer. At 10° the cosine is about 0.9868, so the ray can pass that depth. The duct traps only some launch angles.']],
  practice: [['Why might a receiver in a ray-model shadow still hear a later pulse after a storm?', 'A surface- or bottom-reflected path can arrive later along a longer route. A storm can also change the profile or surface scattering, so the dry ray calculation should be compared with measured arrivals and conditions.']],
  check: ['Where are shallow-angle rays in a deep sound channel bent back towards?', ['The deepest seabed.', 'The sound-speed minimum.', 'The nearest warm front.'], 1, 'Speed increases away from the minimum on either side, bending shallow rays towards the channel axis.'],
  sources: [s.mit2011('lecture 6'), s.mit2682, s.munk],
});

export const boundariesOpening = introduction({
  id: 'boundaries-and-losses-introduction', title: 'Where does the sound go?',
  summary: 'Follow the outgoing pulse, its spreading energy and the returns that reach a receiver.',
  preparation: 'Recall the travelling-wave impedance and decibel ratios from the first unit.',
  concepts: [
    ['A pulse returns with less energy', 'A ping near the reef spreads across more water as it travels. Some energy turns into heat. Some turns back at the seabed, and some continues into it. The strength arriving at a sensor reflects all these effects.'],
    ['The return can overlap other sound', 'Fish, bubbles and rough ground can scatter parts of the same ping toward the receiver. That collection of returns can hide the seabed as effectively as a workboat’s background noise. The unit separates these mechanisms so you can decide what to change in the survey.'],
  ],
  sources: [s.s5a('H2.1b–d'), s.absorption],
});

const reflection = lesson({
  id: 'reflection-and-transmission', title: 'Reflection and transmission at boundaries',
  minutes: 20,
  summary: 'Use impedance and angle to interpret a pressure reflection and the energy that continues across a boundary.',
  prerequisites: [boundariesOpening.id], lab: 'boundary-reflection',
  labPrompt: 'Compare the sand and air interfaces at 90° grazing, then move sand below its critical grazing angle.',
  labModelNote: 'Both sides are ideal lossless fluids. The sediment and rock settings represent illustrative impedances, with no shear waves, roughness or sediment attenuation.',
  concepts: [
    ['Compare the two impedances', math`A downward ping in Kestrel Bay reflects at both sand and mud. The pressure jump depends on the contrast in how strongly each medium resists acoustic motion. At normal incidence (straight into the boundary), the reflected-to-incident pressure ratio is $\mathcal{R}=(Z_2-Z_1)/(Z_2+Z_1)$. The impedances $Z_1$ and $Z_2$ are in rayls. Negative $\mathcal{R}$ means the reflected pressure changes sign. The reflected fraction of power is $|\mathcal{R}|^2$. At normal incidence in this lossless fluid model, the transmitted fraction is $1-|\mathcal{R}|^2$.`],
    ['Change the grazing angle', math`At the sea surface the second impedance is very small, so the pressure-release approximation sets $\mathcal R\approx -1$. For a faster lower fluid, the critical grazing angle is $\theta_c=\cos^{-1}(c_1/c_2)$. Below this angle the ideal fluid model has total reflection in power. A real bottom can scatter, absorb or carry shear waves. Reflection loss, in decibels, is $-20\log_{10}|\mathcal R|$.`],
  ],
  examples: [['A normal return from an illustrative sand patch', 'Use 1.5 million rayls for water and 3.0 million for sand. The pressure ratio is (3.0 − 1.5) / (3.0 + 1.5) = 1/3. Reflected power is 1/9 or 11.1%. The loss of the reflected component is 9.54 dB. The remaining 88.9% goes into the lower fluid in this ideal case.']],
  practice: [['Equal-impedance fluids meet at normal incidence. What fraction of power is reflected?', 'The numerator of the pressure coefficient is zero, so the reflected power is zero. The incident power is transmitted in the lossless model.']],
  check: ['What does a reflection coefficient near −1 at the sea surface indicate?', ['Nearly all power reflects, with pressure inverted.', 'Nearly all power enters the air.', 'The reflection loses one decibel.'], 0, 'The magnitude determines how much power reflects. The negative sign gives the phase reversal.'],
  sources: [s.s5a('H2.1d'), s.lurton('chapter 3')],
});

const propagation = lesson({
  id: 'spreading-and-absorption', title: 'Spreading and absorption',
  prerequisites: ['underwater-decibels', 'boundaries-and-losses-introduction'],
  minutes: 20,
  summary: 'Separate the loss caused by geometry from the loss caused by the water.',
  figureAfter: 'Account for geometry first', lab: 'propagation-loss',
  labPrompt: 'Compare 10 and 100 kHz at 1 km, then select cylindrical spreading. Which contribution changes in each comparison?',
  labModelNote: 'The absorption fit uses Ainslie–McColm. The cylindrical option is matched to spherical spreading at 100 m. Boundaries and coherent interference are outside this loss estimate.',
  concepts: [
    ['Account for geometry first', math`To choose a frequency for the channel, estimate how much acoustic level the path takes away. With spherical spreading, the same power crosses a sphere with area proportional to range squared. From a 1 m reference the geometric loss is $20\log_{10}[r/(1\,\mathrm m)]$, with range $r$ in metres. An ideal duct that limits vertical spreading can be approximated by cylindrical spreading. Beyond transition range $H$ metres, add $10\log_{10}(r/H)$ to the spherical loss at $H$.`],
    ['Add absorption along the path', math`Absorption converts acoustic energy into heat. In seawater, Ainslie–McColm adds three terms for boric acid, magnesium sulphate and pure-water viscosity. Their relative contributions depend on frequency, temperature, salinity, depth and acidity. Evaluate the coefficient $\alpha$ in dB/km at those conditions. Multiply by $r/1000$ for range in metres, then add to spreading to get one-way transmission loss. At 1 dB/km, the remaining energy fraction from absorption alone after 1 km is $10^{-1/10}\approx 0.794$.`],
  ],
  examples: [['A 10 kHz leg across Kestrel Bay', 'At 10 °C, salinity 35, pH 8 and nominal surface pressure, the model gives about 0.99 dB/km. At 1 km the spherical part is 20 log₁₀(1000) = 60 dB, giving about 61 dB total. A cylindrical approximation beyond 100 m gives 40 + 10 = 50 dB of spreading, and about 51 dB total. Either estimate needs evidence about the actual paths before it is used in the field.']],
  practice: [['A 2 km spherical path has absorption 4 dB/km. What loss should go into a one-way budget?', 'Add 20 log₁₀(2000) = 66.02 dB to 4 × 2 = 8 dB, giving 74.02 dB. The outbound and return losses together would be 148.04 dB if the paths were reciprocal.']],
  check: ['What changes when frequency rises in this model and geometry stays fixed?', ['Only the spreading term.', 'The absorption coefficient, which often rises.', 'The 1 µPa pressure reference.'], 1, 'Geometric spreading depends on range and assumed geometry. The absorption fit depends on frequency and water properties.'],
  sources: [s.absorption, s.ainslie, s.s5a('H2.1a(iv–v)')],
});

const scattering = lesson({
  id: 'scattering-reverberation-and-noise', title: 'Scattering, reverberation and noise',
  prerequisites: ['reflection-and-transmission', 'spreading-and-absorption'],
  summary: 'Distinguish interference caused by your own pulse from sound already in the bay.',
  figureAfter: 'Compare ping-on and ping-off records',
  concepts: [
    ['Compare ping-on and ping-off records', 'A bottom return at Kestrel Bay sits above a raised background. Scattering redirects sound from rough ground, bubbles, and bodies in the water. Scattering strength expresses the returned intensity relative to the incident intensity using a named area or volume convention. Many overlapping scattered returns from your own pulse form reverberation. Compare recordings with the sounder on and off to help separate this from ambient noise, the background present even without your ping.'],
    ['Compare in the same band and time window', 'Ship machinery often adds low-frequency tones. Wind and breaking waves add broadband sound. Organisms and rain can also contribute. The diagram illustrates overlapping bands, with local records needed for actual levels. The signal-to-noise ratio (SNR) compares signal and background power. With comparable in-band levels in decibels and the same pressure reference, subtract the background level from the signal level. A narrow receive band can cut out noise outside the echo’s band.'],
  ],
  examples: [['Diagnose a busy channel recording', 'In the chosen band a vessel raises the noise level from 62 to 72 dB re 1 µPa while the echo stays at 85 dB re 1 µPa. The signal-to-noise ratio falls from 23 to 13 dB. If background also rises immediately after transmission and drops as echoes fade, examine reverberation separately using the recorded ping timing.']],
  practice: [['In the same pressure reference and bandwidth, a 75 dB echo is surrounded by 67 dB noise. What is the ratio in decibels and what happens if the background rises by 5 dB?', 'The ratio is 8 dB. The new noise level is 72 dB, so the ratio drops to 3 dB. The echo level is unchanged.']],
  check: ['Which observation suggests reverberation?', ['A tone continues unchanged with the transmitter off.', 'The background rises after each ping and then fades.', 'The recorder clips with the input disconnected.'], 1, 'Reverberation follows the outgoing ping because it is made from many returned copies.'],
  sources: [s.s5a('H2.1c–d'), s.mit2682],
});

export const waves = [wavesOpening, pressure, phase, decibels];
export const speed = [speedOpening, temperature, refraction, ducts];
export const boundaries = [boundariesOpening, reflection, propagation, scattering];
