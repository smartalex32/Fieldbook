import { introduction, lesson } from './lesson.js';
import { sources as s } from './sources.js';

const math = String.raw;

export const wavesOpening = introduction({
  id: 'sound-waves-in-water-introduction', title: 'What does a hydrophone feel?',
  summary: 'Follow a workboat’s sound from its propeller to the Kestrel Bay listening mooring.',
  intuition: 'Tap one end of a long table and a friend at the other end feels the tap. The table has not moved along. Only the push has travelled. Sound moves through water in the same way.',
  figureAfter: 'A pressure change reaches the mooring',
  conceptFigures: { 'Three descriptions of the same sound': 'three-descriptions' },
  preparation: 'You will use the amplitude, frequency and period of a sine wave, ratios and base-10 logarithms.',
  concepts: [
    ['A pressure change reaches the mooring', 'When the boat’s propeller pushes nearby water, a small rise in pressure travels away through the water.\n\nThe water at the mooring moves slightly back and forth as the pattern passes. It does not travel to the mooring itself.\n\nA hydrophone, an underwater microphone, senses the pressure variation around the much larger steady pressure at its depth.'],
    ['Three descriptions of the same sound', 'The size of the pressure variation gives its amplitude. The rate at which it repeats gives its frequency, which we hear as pitch. A level in decibels expresses how large the variation is compared with a named reference.\n\nThese descriptions help the survey team compare recordings and choose instruments for later measurements.'],
  ],
  sources: [s.mit2011('lecture 6'), s.oceanExplorer],
});

const pressure = lesson({
  id: 'pressure-and-particle-motion', title: 'Pressure and particle motion',
  summary: 'Use the same pressure reading in water and air to compare particle motion, intensity and power.',
  intuition: 'Picture a long queue of people. Someone at the back leans forward, bumps the next person and rocks back. The bump runs to the front of the queue, but everyone stays in place. A sound wave is that bump, and each bit of water is one person.',
  figureAfter: 'Follow one travelling wave',
  conceptFigures: { 'Follow one travelling wave': 'ripple-on-steady-pressure', 'Connect pressure to energy flow': 'same-pressure-two-fluids' },
  prerequisites: [wavesOpening.id],
  concepts: [
    ['Follow one travelling wave', 'Still water already presses on everything in it, and the push grows with depth. Sound adds a small ripple to that steady push. Acoustic pressure is the change above or below the steady pressure. It is measured in pascals (Pa). One pascal is a push of one newton, roughly the weight of a small apple, spread over a square metre.\n\nThe water also moves. Particle velocity is the local back-and-forth speed of the fluid. A sound wave in water is a longitudinal wave, which means that it moves the fluid along its direction of travel. Where the water is pushed together the pressure is high. Where it is pulled apart the pressure is low.\n\nThe pressure pattern can travel far while each bit of water only oscillates nearby.'],
    ['Connect pressure to energy flow', math`A microphone in air and a hydrophone in water both report one pascal. Does the same energy pass each of them? The answer depends on how hard each fluid is to move.

Characteristic impedance measures that. Water has a high impedance, so a given pressure moves it very little. Air has a low impedance and moves a lot.

A plane wave has a flat wavefront, like a wave far from its source. For a single travelling plane wave, characteristic impedance $Z=\rho c$ gives the pressure change per unit particle velocity. Density $\rho$ is in kilograms per cubic metre and sound speed $c$ in metres per second. Impedance is in pascal-seconds per metre (rayls). Pressure $p$ in pascals and velocity $u$ in metres per second satisfy $u=p/Z$.

Intensity $I$ is the average power crossing one square metre perpendicular to the wave. With root-mean-square pressure $p_{\mathrm{rms}}$ (the square root of the mean squared variation), $I=p_{\mathrm{rms}}^2/Z$ in watts per square metre. For uniform intensity across area $A$ in square metres, power is $P=IA$ in watts. Where reflected sound crosses the wave, pressure and velocity no longer rise and fall together. Use this relation only for a wave that travels one way.`],
  ],
  examples: [['The Kestrel Bay hydrophone', 'Take water density 1025 kg/m³ and sound speed 1500 m/s. The product gives 1,537,500 rayls. At 1 Pa root-mean-square, particle speed on the same basis is 1 / 1,537,500 = 0.650 µm/s and intensity is 0.650 µW/m². Across 2 m² that is 1.30 µW. Air at 1.2 kg/m³ and 343 m/s gives 412 rayls, so the same 1 Pa gives about 2.43 mW/m² in a travelling wave.']],
  practice: [['In water of impedance 1.50 million rayls, what intensity does a 3 Pa root-mean-square travelling wave carry?', 'Square 3 Pa and divide by 1.50 million. The intensity is 6.00 µW/m². Tripling pressure multiplies intensity by nine in the same water.']],
  check: ['What happens to intensity when pressure doubles in the same travelling plane wave?', ['It doubles.', 'It stays the same.', 'It quadruples.'], 2, 'Impedance stays fixed and the pressure is squared.'],
  sources: [s.s5a('B3.4 and H2.1d'), s.lurton('chapter 2')],
});

const phase = lesson({
  id: 'frequency-wavelength-and-phase', title: 'Frequency, wavelength and phase',
  prerequisites: ['pressure-and-particle-motion'],
  summary: 'Compare two sounders and use a wave’s phase to interpret a delay between hydrophones.',
  intuition: 'Stand in a stadium while the crowd does a wave. You stand up a moment after the person on one side of you. How long after depends on how far apart you sit and how fast the wave runs. Two hydrophones compare the same moment in the same way.',
  figureAfter: 'Relate time to distance',
  conceptFigures: { 'Relate time to distance': ['two-wavelengths', 'whole-cycles-hide'], 'Scale matters': 'detail-or-reach' },
  lab: 'hydrophone-phase',
  labPrompt: 'The gap is a quarter of a wave, so hydrophone 2 is 90° behind. Drag the moment through the cycle and watch each dot follow its own trace. Now set the gap to 156.25 mm. That is one wave and a quarter. The delay is five times as long, but the lag you can read is still 90°.',
  labModelNote: 'The sound travels at 1500 m/s along the line between the hydrophones, with no noise and no echoes.',
  concepts: [
    ['Relate time to distance', math`Kestrel Bay’s 12 and 200 kilohertz sounders send vibrations through the same water. One kilohertz is a thousand vibrations each second. A higher frequency packs more cycles into each metre.

Wavelength $\lambda$ is the distance between equal points on successive cycles. For sound speed $c$ in metres per second and frequency $f$ in cycles per second (hertz), $\lambda=c/f$ in metres and period $T_p=1/f$ in seconds.

Phase tells you where a wave is in its cycle. A full cycle is 360° or $2\pi$ radians. Wavenumber $k=2\pi/\lambda$ counts radians of phase per metre. For two hydrophones a distance $x$ apart along the travel direction, the second lags by $kx$ radians. That means it reaches the same point of the cycle a little later.

Phase alone repeats every cycle, so a lag of a quarter cycle and a lag of one and a quarter cycles look the same. This is called a whole-cycle ambiguity.`],
    ['Scale matters', 'Short waves can respond to smaller features. They also make it easier to aim sound in a narrow beam. The transducer, the part that sends and receives, can form a narrow beam when it is many wavelengths wide.\n\nHow finely a sounder can separate two distances also depends on its pulse bandwidth, the range of frequencies in the pulse. A later lesson returns to this.\n\nWater usually absorbs higher frequencies faster, so the survey must balance detail against useful range.'],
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
  intuition: 'A lift button says floor 20. To know how high that is, you need to know where the building starts counting. A decibel value is the same. It counts steps up from a starting pressure, and water and air use different starting points.',
  figureAfter: 'Name the pressure reference',
  conceptFigures: { 'Name the pressure reference': ['decibel-steps', 'source-level-worked-back'], 'Combine independent sounds': 'two-boats-add' },
  concepts: [
    ['Name the pressure reference', math`A Kestrel Bay news story compares 180 decibels in the water with a jet engine in air. Is the comparison fair?

Pressures in water range from millionths of a pascal to thousands of pascals. The decibel (dB) scale squeezes that range into small numbers. Each step of ten times in pressure adds 20 dB. First ask what the ratio measures and what reference it uses.

Sound pressure level $L_p=20\log_{10}(p_{\mathrm{rms}}/p_0)$ is in decibels. Both pressures must use the same units. The underwater reference $p_0$ is 1 µPa. The usual airborne reference is 20 µPa. The symbol µ means one millionth. The words “re 1 µPa” after a level name its reference.

The coefficient is 20 because mean-square pressure scales as the square of the amplitude. Power and intensity ratios use $10\log_{10}$.

Source level describes how strongly a source sends sound in one direction. It is measured in the far field, the region far enough away for the sound to fade smoothly with distance. There, pressure times distance stays constant. Report it in **dB re 1 µPa·m** (older shorthand is **dB re 1 µPa @ 1 m**). The value is worked back from a distant reading. A physical measurement at 1 m may be in the near field, where sound from different parts of the source still mixes unevenly.`],
    ['Combine independent sounds', 'Decibels are not added like ordinary numbers. Two uncorrelated sources are not in step with each other. For two of them in the same band and averaging interval, convert levels to mean-square pressure ratios, add the ratios, and turn the sum back into decibels. Two equal contributions add about 3 dB.\n\nCoherent waves keep a fixed step with each other. They can strengthen or cancel, so their relative phase matters.\n\nTo compare energy flux in water and air, convert pressure and account for the impedance of each medium.'],
  ],
  examples: [['Change the reference for the bay reading', '180 dB re 1 µPa corresponds to 10^(180/20) µPa = 1000 Pa. With a 20 µPa reference the same pressure gives 180 − 20 log₁₀(20) = 153.98 dB. This changes only the reference for the same measurement. Two independent 180 dB contributions in water give 180 + 10 log₁₀(2) = 183.01 dB re 1 µPa.']],
  practice: [['A recording contains 40 µPa root-mean-square. What are its levels relative to 1 and 20 µPa?', 'The pressure ratios are 40 and 2. Twenty times their base-10 logarithms gives 32.04 dB re 1 µPa and 6.02 dB re 20 µPa.']],
  check: ['Two uncorrelated contributions are each 80 dB re 1 µPa in the same band. What is the combined level?', ['80 dB re 1 µPa', '83 dB re 1 µPa', '160 dB re 1 µPa'], 1, 'The two equal mean-square pressure ratios sum to twice either ratio, a rise of 3.01 dB.'],
  sources: [s.iso18405, s.noiseGuide, s.s5a('B3.4(iii) and H2.1a(vi)')],
});

export const speedOpening = introduction({
  id: 'sound-speed-and-refraction-introduction', title: 'Why does the same echo give different depths?',
  summary: 'Follow a sounding through a water column that changes between spring and summer.',
  intuition: 'You time a friend who runs to a wall and back. The time tells you how far the wall is only if you know how fast your friend runs. An echo sounder has the same problem, and the runner’s speed changes with the season.',
  figureAfter: 'The clock measures time',
  conceptFigures: { 'A profile also changes the path': 'profile-bends-path' },
  preparation: 'Keep the difference between distance and travel time in mind. You will revisit right-triangle geometry before using angled beams.',
  concepts: [
    ['The clock measures time', 'A Kestrel Bay sounder times an echo from the channel floor. It needs a speed to turn the time into distance.\n\nThe river freshens the surface in spring and the sun warms it in summer. Either change can alter the sound speed without changing the seabed.'],
    ['A profile also changes the path', 'The survey crew measures how sound speed changes with depth. This series of readings is a profile.\n\nAn angled sound path bends as it crosses water with a different speed. The next lessons use the profile to work out both how long the trip takes and where it goes.'],
  ],
  sources: [s.soundSpeed, s.mit2011('lecture 6')],
});

const temperature = lesson({
  id: 'temperature-salinity-and-sound-speed', title: 'Temperature, salinity and sound speed',
  minutes: 20,
  summary: 'Turn a conductivity, temperature and depth cast into speeds and a travel-time average.',
  intuition: 'On a trip with half the distance on a motorway and half on a farm track, the track takes most of the time. Your average speed is closer to the track’s. Sound crossing slow and fast layers behaves in the same way.',
  conceptFigures: { 'Measure the layers': 'a-cast-in-three-panels', 'Calculate speed and then travel time': ['what-adds-speed', 'slow-layer-takes-longer'] },
  lab: 'ts-profile',
  labPrompt: 'Lower the surface salinity from 31 to 25, as a river in flood would. The average speed drops by less than 1 m/s, because the fresh layer is thin. Set it back and lower the bottom temperature to 2 °C. The average drops by more than 17 m/s, and the depth error grows from 0.14 m to 0.61 m.',
  labModelNote: 'The cast is made up: a smooth change at the thermocline, a fresh layer a few metres thick and salinity 35 below. Speed comes from Mackenzie’s formula at every metre.',
  prerequisites: [speedOpening.id], 
  
  concepts: [
    ['Measure the layers', 'At the Kestrel Bay river mouth a cast from a conductivity, temperature and depth instrument (CTD) gives temperature, salinity inferred from conductivity, and depth inferred from pressure. Salt water carries electricity better than fresh water, so conductivity shows how salty it is.\n\nA thermocline is a layer where temperature changes quickly with depth. A halocline is a layer where salinity changes quickly.\n\nSound generally travels faster in warmer, saltier or higher-pressure water within ocean ranges. Two properties set the speed. Stiffer water passes a push on faster, and denser water is slower to start moving.'],
    ['Calculate speed and then travel time', math`Nobody works out the speed from first principles at sea. Surveyors use a formula fitted to careful measurements. In the Mackenzie fit, temperature $T$ is in °C, salinity $S$ is a numerical salinity value near 35, and depth $z$ is in metres. The fitted speed $c$ is in m/s.

$$
\begin{aligned}
c={}&1448.96+4.591T-0.05304T^2+0.0002374T^3\\
 &+1.340(S-35)+0.01630z+1.675\,10^{-7}z^2\\
 &-0.01025T(S-35)-7.139\,10^{-13}Tz^3 .
\end{aligned}
$$

Use the fit within 2–30 °C, salinity 25–40 and depths 0–8000 m. Practical Salinity is a dimensionless conductivity-based scale. The Thermodynamic Equation of Seawater 2010 (TEOS-10) uses Absolute Salinity in g/kg and is a separate method.

To turn the speeds into a depth, add up times and not speeds. For a vertical path through layers of thickness $h_i$ metres and speed $c_i$ m/s, add their one-way times $h_i/c_i$. The effective speed $c_{\mathrm{eff}}=\sum h_i/\sum(h_i/c_i)$ is a thickness-weighted harmonic mean, which is total distance divided by total time. Slower layers contribute more time per metre.`],
  ],
  examples: [['A simplified Kestrel Bay cast', 'At 15 °C, salinity 35 and 0 m, the salinity and depth terms vanish. The temperature polynomial gives 1506.69 m/s. For a two-layer sounding, round the upper 10 m to 1507 m/s and the lower 10 m to 1480 m/s. Add 10 / 1507 + 10 / 1480 = 0.01339 s one way. The effective speed is about 1493.38 m/s and the echo takes 26.79 ms.']],
  practice: [['A vertical path crosses 5 m at 1500 m/s and 15 m at 1470 m/s. What effective speed would you use?', 'The one-way time is 5 / 1500 + 15 / 1470 ≈ 0.01354 s. Divide 20 m by the unrounded time to get 1477.39 m/s. The thicker and slower lower layer contributes most of the time.']],
  check: ['Which measurement lets you estimate the depth-dependent speed in a river plume?', ['The water depth alone.', 'Temperature, salinity and depth from a cast.', 'The surface temperature alone.'], 1, 'Salinity and temperature can both vary quickly near the surface. A profile is needed to capture their combined effect.'],
  sources: [s.soundSpeed, s.mackenzie, s.teos],
});

const refraction = lesson({
  id: 'refraction-through-layers', title: 'Refraction through layers',
  prerequisites: ['temperature-salinity-and-sound-speed'],
  minutes: 20,
  summary: 'Trace a slant beam using a consistent grazing angle and check when it turns.',
  intuition: 'Push a shopping trolley from a smooth path onto grass at a slant. One front wheel reaches the grass first and slows down. The other keeps going, so the trolley swings towards the grass. Sound swings towards slower water for the same reason.',
  figureAfter: 'Keep one angle convention',
  conceptFigures: { 'Keep one angle convention': ['wavefronts-turn', 'ray-turns-back'], 'Add distance and time through each layer': 'triangle-in-each-layer' },
  lab: 'ray-paths',
  labPrompt: 'Start with the summer thermocline and the source at 5 m. Every ray is bent down and meets the bed. Choose the constant sound speed. The rays are straight again, and three of the seven never meet the bed. Return to summer and lower the source to 30 m, into the cool water. Two of the seven now stay clear of the bed.',
  labModelNote: 'Speed changes only with depth. Real water also changes along the path, and sound can bend a little way into places that no ray reaches.',
  
  
  concepts: [
    ['Keep one angle convention', math`A beam sent across the Kestrel Bay channel crosses the summer thermocline and bends. A ray is a line drawn along the direction in which the wave travels.

Two angles describe the same ray, so always say which one you use. Its grazing angle $\theta$ is measured from horizontal. Its angle $\phi$ from vertical has magnitude $90^\circ-|\theta|$ for a ray that points downward.

Across each horizontal layer, Snell’s law keeps $\cos\theta/c$ fixed. This ratio is the ray parameter, in seconds per metre, with sound speed $c$ in m/s. With the angle from vertical, the same ratio is $\sin\phi/c$.

Entering slower water increases the magnitude of the grazing angle. The ray steepens towards the slower layer. Entering faster water makes the path shallower.

A cosine can never be larger than 1. If the next layer would require $\cos\theta>1$, the ray turns back into slower water. In a smooth profile it reaches horizontal at the turning point.`],
    ['Add distance and time through each layer', math`Each layer gives one right triangle. For vertical thickness $h$ metres, the right triangle gives horizontal offset $h/\tan|\theta|$ and path length $h/\sin|\theta|$. Divide path length by the layer speed and add the times.

Ray models work well when the wavelength is much smaller than the features in the water. Near strong boundaries and shadow edges, waves can reach places a simple ray plot leaves empty.`],
  ],
  examples: [['Trace a two-layer training cast', 'Use 20 m at 1480 m/s over 30 m at 1520 m/s, with a 30° launch from vertical. The invariant is sin(30°) / 1480. In the second layer sin φ = 1520 × 0.5 / 1480 = 0.51351, giving φ = 30.90° from vertical. Summing 20 tan(30°) + 30 tan(30.90°) gives 29.50 m horizontally. Sum the layer lengths divided by their speeds to get 38.61 ms one way, or 77.21 ms for the corresponding reciprocal path.']],
  practice: [['A ray at 10° grazing travels from 1480 m/s into a layer at 1520 m/s. Can it cross?', 'The required cosine is cos(10°) × 1520 / 1480 ≈ 1.0114. There is no real transmitted angle for a propagating ray, so the path turns in the layered ray model.']],
  check: ['A downward ray enters colder, slower water. What happens to its angle measured from horizontal?', ['It shrinks.', 'It stays fixed.', 'It grows.'], 2, 'The same ray parameter times a smaller speed gives a smaller cosine, hence a steeper angle.'],
  sources: [s.s5a('H1.4 and H2.1e'), s.mit2011('lecture 6')],
});

const ducts = lesson({
  id: 'ducts-channels-and-shadow-zones', title: 'Ducts, channels and shadow zones',
  prerequisites: ['refraction-through-layers'],
  summary: 'Use the shape of a speed profile to explain why two receivers hear different sounds.',
  intuition: 'A marble rolled along a rain gutter climbs one side, rolls back down and climbs the other. It never leaves the gutter. Sound does this around a layer where it travels slowest, and can cross an ocean that way.',
  figureAfter: 'Look for a speed minimum',
  conceptFigures: { 'Look for a speed minimum': 'surface-duct', 'An empty ray plot is evidence about paths': 'shadow-still-heard' },
  lab: 'ray-paths', labOptions: { initialPreset: 'duct' },
  labPrompt: 'The lab opens on the surface duct. The level ray is trapped near the surface, and the steeper ones leave. Lower the source to 200 m, below the duct. Three rays now swing about the slowest depth. Then choose the deep sound channel. All seven rays keep crossing the slowest water and none of them meets the bed.',
  labModelNote: 'A receiver in a shaded block could still hear a bounce. Look for a dashed line near it.',
  
  
  concepts: [
    ['Look for a speed minimum', 'A shallow hydrophone hears a workboat that a deeper receiver misses. The speed profile explains why. Rays always bend towards slower water, so a layer of slow water can trap them.\n\nIn a surface duct, speed increases below the surface and shallow rays can turn upward and reflect from the surface repeatedly.\n\nIn a deep sound channel, rays are bent back towards a speed minimum from above and below. The sound fixing and ranging (SOFAR) channel is the best-known example. Near the surface, cooling with depth slows sound down. Far below, rising pressure speeds it up. The slowest depth lies between them and is called the channel axis. Its depth varies by location.'],
    ['An empty ray plot is evidence about paths', 'A shadow zone is a region where few or no direct rays reach a receiver in the model. Sound can still arrive there by other routes. It can bend around an edge, which is called diffraction. It can scatter off rough places, or bounce off the surface or the bed.\n\nA river front or an internal wave, a moving disturbance between layers, can change the profile along the path or over time.\n\nLong-path travel times can also constrain average ocean temperature. Inferring temperatures from several such paths is acoustic tomography.'],
  ],
  examples: [['A surface duct in a training profile', 'Use 1500 m/s at the shallow source and 1503 m/s at the bottom of the warm mixed layer, where pressure has raised the speed. At 3° grazing the required cosine at the faster depth is cos(3°) × 1503 / 1500 ≈ 1.00063. The shallow ray turns before it penetrates the faster layer. At 10° the cosine is about 0.9868, so the ray can pass that depth. The duct traps only some launch angles.']],
  practice: [['Why might a receiver in a ray-model shadow still hear a later pulse after a storm?', 'A surface- or bottom-reflected path can arrive later along a longer route. A storm can also change the profile or surface scattering, so the dry ray calculation should be compared with measured arrivals and conditions.']],
  check: ['Where are shallow-angle rays in a deep sound channel bent back towards?', ['The sound-speed minimum.', 'The deepest seabed.', 'The nearest warm front.'], 0, 'Speed increases away from the minimum on either side, bending shallow rays towards the channel axis.'],
  sources: [s.mit2011('lecture 6'), s.mit2682, s.munk],
});

export const boundariesOpening = introduction({
  id: 'boundaries-and-losses-introduction', title: 'Where does the sound go?',
  summary: 'Follow the outgoing pulse, its spreading energy and the returns that reach a receiver.',
  intuition: 'Shout across a valley. Your voice spreads out, some of it fades into the air, and the far wall sends a little back. The echo that returns is only a small share of the shout. A ping loses its energy in the same ways.',
  figureAfter: 'A pulse returns with less energy',
  conceptFigures: { 'The return can overlap other sound': 'hidden-echo' },
  preparation: 'Recall the travelling-wave impedance and decibel ratios from the first unit.',
  concepts: [
    ['A pulse returns with less energy', 'A ping near the reef spreads across more water as it travels, so each patch of water gets less. Some energy turns into heat. Some turns back at the seabed, and some continues into it. The strength arriving at a sensor reflects all these effects.'],
    ['The return can overlap other sound', 'Fish, bubbles and rough ground can scatter parts of the same ping toward the receiver.\n\nThat collection of returns can hide the seabed as effectively as a workboat’s background noise.\n\nThe unit separates these mechanisms so you can decide what to change in the survey.'],
  ],
  sources: [s.s5a('H2.1b–d'), s.absorption],
});

const reflection = lesson({
  id: 'reflection-and-transmission', title: 'Reflection and transmission at boundaries',
  minutes: 20,
  summary: 'Use impedance and angle to interpret a pressure reflection and the energy that continues across a boundary.',
  intuition: 'Flick a rope tied to a thick, heavy rope and most of the flick comes back. Tie it to a similar rope and most of the flick runs on. What matters is how different the two ropes are. Water and seabed work the same way.',
  figureAfter: 'Compare the two impedances',
  conceptFigures: { 'Change the grazing angle': 'critical-angle' },
  lab: 'boundary-reflection',
  labPrompt: 'Lower the angle over sand from 50° to 20°. The ray into the bed disappears below 28.1°, and all of the power turns back. Set the angle to 90° and compare sand with soft mud: 12.6% of the power returns against 2.2%. Then choose air. Almost everything returns, and the pulse comes back upside down.',
  labModelNote: 'Both sides are ideal fluids with a smooth boundary. At about 10° soft mud hardly reflects in this model. Real sediment is less tidy.',
  prerequisites: [boundariesOpening.id], 
  
  concepts: [
    ['Compare the two impedances', math`A downward ping in Kestrel Bay reflects at both sand and mud, but not equally. The reflection depends on how different the two impedances are. Impedance, from the first unit, measures how hard a material is to move with sound.

At normal incidence (straight into the boundary), the reflected-to-incident pressure ratio is $\mathcal{R}=(Z_2-Z_1)/(Z_2+Z_1)$. The impedances $Z_1$ and $Z_2$ are in rayls. The first belongs to the water that the ping comes from.

Negative $\mathcal{R}$ means the reflected pressure changes sign, so a push comes back as a pull. The reflected fraction of power is $|\mathcal{R}|^2$. At normal incidence in this simple model, in which no sound is turned to heat, the transmitted fraction is $1-|\mathcal{R}|^2$.`],
    ['Change the grazing angle', math`Air above the sea has a very small impedance, so it cannot push back. The pressure-release approximation sets $\mathcal R\approx -1$ there.

Now tilt the ping towards a bed in which sound travels faster than in water. The critical grazing angle is $\theta_c=\cos^{-1}(c_1/c_2)$. Below this angle the ideal fluid model sends all the power back, because no ray can enter the bed. This is the same limit as the ray that turned back in the refraction lesson.

A real bottom can scatter, absorb or carry shear waves, in which the solid moves sideways. Reflection loss, in decibels, is $-20\log_{10}|\mathcal R|$.`],
  ],
  examples: [['A normal return from an illustrative sand patch', 'Use 1.5 million rayls for water and 3.0 million for sand. The pressure ratio is (3.0 − 1.5) / (3.0 + 1.5) = 1/3. Reflected power is 1/9 or 11.1%. The loss of the reflected component is 9.54 dB. The remaining 88.9% goes into the lower fluid in this ideal case.']],
  practice: [['Equal-impedance fluids meet at normal incidence. What fraction of power is reflected?', 'The numerator of the pressure coefficient is zero, so the reflected power is zero. The incident power is transmitted in the lossless model.']],
  check: ['What does a reflection coefficient near −1 at the sea surface indicate?', ['Nearly all power enters the air.', 'Nearly all power reflects, with pressure inverted.', 'The reflection loses one decibel.'], 1, 'The magnitude determines how much power reflects. The negative sign gives the phase reversal.'],
  sources: [s.s5a('H2.1d'), s.lurton('chapter 3')],
});

const propagation = lesson({
  id: 'spreading-and-absorption', title: 'Spreading and absorption',
  prerequisites: ['underwater-decibels', 'boundaries-and-losses-introduction'],
  minutes: 20,
  summary: 'Separate the loss caused by geometry from the loss caused by the water.',
  intuition: 'Butter spread over a bigger slice of bread gets thinner, though no butter is lost. Leave the bread by the fire and some butter really does disappear. Sound thins out as it spreads, and the water also turns a little of it into heat.',
  figureAfter: 'Account for geometry first',
  conceptFigures: { 'Account for geometry first': 'sphere-or-duct', 'Add absorption along the path': ['absorption-by-frequency', 'heat-takes-a-share'] },
  lab: 'propagation-loss',
  labPrompt: 'At 1000 m, raise the frequency from 10 to 100 kHz. Spreading stays at 60 dB, but heat grows from 1.0 to 34.3 dB. Now choose the trapped layer. Spreading falls to 50 dB, and heat stays where it was.',
  labModelNote: 'Absorption uses the Ainslie and McColm formula for salinity 35 and pH 8 near the surface. Bounces and scattering are left out.',
  
  
  concepts: [
    ['Account for geometry first', math`To choose a frequency for the channel, estimate how much acoustic level the path takes away. The total is called transmission loss.

With spherical spreading, the same power crosses a sphere with area proportional to range squared. From a 1 m reference the geometric loss is $20\log_{10}[r/(1\,\mathrm m)]$, with range $r$ in metres. Each doubling of distance costs about 6 dB.

An ideal duct that limits vertical spreading can be approximated by cylindrical spreading, because the sound can grow only sideways. Beyond transition range $H$ metres, add $10\log_{10}(r/H)$ to the spherical loss at $H$.`],
    ['Add absorption along the path', math`Absorption converts acoustic energy into heat. It grows quickly with frequency, which is why high-frequency sounders have a short reach.

In seawater, Ainslie–McColm adds three terms for boric acid, magnesium sulphate and pure-water viscosity (internal friction). Their relative contributions depend on frequency, temperature, salinity, depth and acidity. Evaluate the coefficient $\alpha$ in decibels per kilometre (dB/km) at those conditions. Multiply by $r/1000$ for range in metres, then add to spreading to get one-way transmission loss.

When the echo returns along the same path, the two paths are called reciprocal and the loss counts twice. At 1 dB/km, the remaining energy fraction from absorption alone after 1 km is $10^{-1/10}\approx 0.794$.`],
  ],
  examples: [['A 10 kHz leg across Kestrel Bay', 'At 10 °C, salinity 35, pH 8 and nominal surface pressure, the model gives about 0.99 dB/km. At 1 km the spherical part is 20 log₁₀(1000) = 60 dB, giving about 61 dB total. A cylindrical approximation beyond 100 m gives 40 + 10 = 50 dB of spreading, and about 51 dB total. Either estimate needs evidence about the actual paths before it is used in the field.']],
  practice: [['A 2 km spherical path has absorption 4 dB/km. What loss should go into a one-way budget?', 'Add 20 log₁₀(2000) = 66.02 dB to 4 × 2 = 8 dB, giving 74.02 dB. The outbound and return losses together would be 148.04 dB if the paths were reciprocal.']],
  check: ['What changes when frequency rises in this model and geometry stays fixed?', ['The absorption coefficient, which often rises.', 'Only the spreading term.', 'The 1 µPa pressure reference.'], 0, 'Geometric spreading depends on range and assumed geometry. The absorption fit depends on frequency and water properties.'],
  sources: [s.absorption, s.ainslie, s.s5a('H2.1a(iv–v)')],
});

const scattering = lesson({
  id: 'scattering-reverberation-and-noise', title: 'Scattering, reverberation and noise',
  prerequisites: ['reflection-and-transmission', 'spreading-and-absorption'],
  summary: 'Distinguish interference caused by your own pulse from sound already in the bay.',
  intuition: 'Clap once in a church and the sound lingers. That is your own clap coming back from every wall. A bus outside is different. It rumbles on whether you clap or not. A sounder has both problems.',
  figureAfter: 'Compare ping-on and ping-off records',
  conceptFigures: { 'Compare ping-on and ping-off records': 'smooth-or-rough', 'Compare in the same band and time window': ['noise-bands', 'gap-above-the-noise'] },
  concepts: [
    ['Compare ping-on and ping-off records', 'A bottom return at Kestrel Bay sits above a raised background. Is the background your own sound or someone else’s?\n\nScattering redirects sound from rough ground, bubbles, and bodies in the water. A smooth surface sends sound one way, like a mirror. A rough one sends a little in every direction.\n\nScattering strength expresses the returned intensity relative to the incident intensity using a named area or volume convention.\n\nMany overlapping scattered returns from your own pulse form reverberation. It starts with each ping and fades. Compare recordings with the sounder on and off to help separate this from ambient noise, the background present even without your ping.'],
    ['Compare in the same band and time window', 'Ship machinery often adds low-frequency tones. Wind and breaking waves add broadband sound, which covers many frequencies at once. Organisms and rain can also contribute. The bands in the diagram are typical ranges. Use local records for actual levels.\n\nThe signal-to-noise ratio (SNR) compares signal and background power. With comparable in-band levels in decibels and the same pressure reference, subtract the background level from the signal level.\n\nA narrow receive band can cut out noise outside the echo’s band.'],
  ],
  examples: [['Diagnose a busy channel recording', 'In the chosen band a vessel raises the noise level from 62 to 72 dB re 1 µPa while the echo stays at 85 dB re 1 µPa. The signal-to-noise ratio falls from 23 to 13 dB. If background also rises immediately after transmission and drops as echoes fade, examine reverberation separately using the recorded ping timing.']],
  practice: [['In the same pressure reference and bandwidth, a 75 dB echo is surrounded by 67 dB noise. What is the ratio in decibels and what happens if the background rises by 5 dB?', 'The ratio is 8 dB. The new noise level is 72 dB, so the ratio drops to 3 dB. The echo level is unchanged.']],
  check: ['Which observation suggests reverberation?', ['A tone continues unchanged with the transmitter off.', 'The recorder clips with the input disconnected.', 'The background rises after each ping and then fades.'], 2, 'Reverberation follows the outgoing ping because it is made from many returned copies.'],
  sources: [s.s5a('H2.1c–d'), s.mit2682],
});

export const waves = [wavesOpening, pressure, phase, decibels];
export const speed = [speedOpening, temperature, refraction, ducts];
export const boundaries = [boundariesOpening, reflection, propagation, scattering];
