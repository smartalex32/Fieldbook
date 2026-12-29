import { introduction, lesson } from './lesson.js';
import { sources as s, standard } from './sources.js';

export const plasma = [
  introduction('plasma-and-particles-introduction', 'How does a magnetic field steer a particle?', 'Follow a charged particle as its direction changes.', [
    ['A sideways push', 'Why does a charged particle follow a corkscrew path? A charge moving across a magnetic field feels a sideways force. This is the magnetic part of the Lorentz force. Point your right fingers along the motion and curl them towards the field. Your thumb gives the push on a positive charge. A negative charge bends the other way.', 'sideways-force'],
    ['Follow two parts of the motion', 'Split the velocity into a part along the field and a part across it. The magnetic force acts on the cross-field part. In a uniform field the particle circles while travelling along the field. The angle from field to velocity is the pitch angle. At 30° the part across the field is half the speed. The part along it is about 0.866 times the speed.', 'helix-split'],
    ['Look for a changing field', 'Near Earth the field varies from place to place. A particle can circle quickly, bounce between stronger-field regions, and slowly shift around the planet. The lessons separate those motions by their time scales.'],
  ], [standard('§§5.1 and 8.1')]),
  lesson({
    id: 'plasma-fundamentals', title: 'Plasma density, temperature and shielding', summary: 'Use plasma scales to decide when collective behaviour matters.',
    prerequisites: ['plasma-and-particles-introduction'], minutes: 20,
    lab: 'screening', labPrompt: 'Start with one million electrons per cubic metre. Quadruple the density at fixed energy. What happens to the ring?',
    concepts: [
      ['Count the particles and their random motion', 'How far can a small electric disturbance be felt in a gas of charges? A plasma is a gas with enough free charges for their collective electric and magnetic effects to matter. Quasi-neutral means that positive and negative charges nearly cancel over large scales. Temperature describes random motion. Plasma physicists often quote the thermal energy in electronvolts. For calculations in joules, multiply the temperature in kelvins by Boltzmann’s constant.', 'charge-cloud'],
      ['Estimate what a charge can influence', 'Screening means nearby charges move and partly cancel the disturbance. The Debye length tells us how far its field typically reaches. For electrons at fixed temperature, it falls as one over the square root of number density. The electron plasma frequency describes how fast displaced electrons oscillate against ions. It rises as the square root of density. For electron density $n_e$ in particles/m³, the length $\\lambda_D=\\sqrt{\\epsilon_0 kT_e/(n_e q^2)}$ is in metres and the frequency $f_p=\\sqrt{n_e q^2/(\\epsilon_0 m_e)}/(2\\pi)$ is in Hz. Here $\\epsilon_0$ is vacuum permittivity in F/m, $k$ is Boltzmann’s constant in J/K, $T_e$ is electron temperature in kelvins, $q$ is the elementary charge in coulombs and $m_e$ is electron mass in kilograms. At 1 eV, raising the number of electrons per cubic metre from one million to four million cuts the screening length from 7.43 m to 3.72 m. At nine million it is 2.48 m.', 'screen-length'],
      ['Compare gas pressure with magnetic pressure', 'Plasma beta is thermal pressure divided by magnetic pressure. A high beta means thermal pressure can strongly reshape the field. A low beta means the field strongly guides the flow. In a highly conducting plasma, on large scales, the field moves approximately with the fluid. This approximation breaks down in small regions where magnetic reconnection can change field connections.'],
    ],
    example: ['Compare two electron densities', 'Physics estimate. Take 1 eV electrons at 10⁶ m⁻³. Convert 1 eV to 1.60 × 10⁻¹⁹ J. Substituting this thermal energy, 8.85 × 10⁻¹² F/m, 10⁶ m⁻³ and 1.60 × 10⁻¹⁹ C gives a squared screening length of about 55.3 m². Take its square root to get 7.43 m. Increase density by a factor of 100 while holding the temperature fixed. The square root is 10, so the screening length falls to 0.743 m and the plasma frequency rises tenfold.'],
    practice: [['At fixed temperature, density rises by a factor of 16. What happens to the Debye length?', 'Its scale factor is one over the square root of 16. It falls to one quarter of its original value.']],
    check: ['An electron density increases ninefold at fixed temperature. How does the electron plasma frequency change?', ['It rises ninefold', 'It rises threefold', 'It falls threefold'], 1, 'Plasma frequency scales as the square root of electron density.'],
    sources: [standard('§8 and Annex H')],
    equationNotation: { n_e: 'Electron density in particles per cubic metre.', '\\lambda _D': 'Electron Debye length in metres.', '\\epsilon _0': 'Vacuum permittivity in farads per metre.', k: 'Boltzmann’s constant in joules per kelvin.', T_e: 'Electron temperature in kelvins.', q: 'Magnitude of electron charge in coulombs.', f_p: 'Electron plasma frequency in hertz.', m_e: 'Electron mass in kilograms.' },
  }),
  lesson({
    id: 'gyration-and-pitch-angle', title: 'Gyration, gyroradius and pitch angle', summary: 'Find the radius and sense of a charged particle’s motion.',
    prerequisites: ['plasma-and-particles-introduction', 'plasma-fundamentals'], minutes: 20,
    lab: 'particle-motion', mode: 'uniform', labPrompt: 'Start with a proton at 90°. Lower pitch to 30° and compare the radius and travel along the field. Switch to an electron and compare the turning sense.',
    relevance: 'Review [electric and magnetic fields](#course/rf-electromagnetic-engineering/electric-and-magnetic-fields) if you want a refresher on the magnetic force.',
    concepts: [
      ['Turn without changing speed', 'What happens to the loops if the particle travels more nearly along the field? Gyration means circling a field line. A gyroperiod is the time for one turn. A uniform magnetic field turns momentum perpendicular to the field while leaving the parallel component alone. The radius of the circle is the gyroradius. Reverse the charge and the turn reverses. When the particle moves exactly along the field, the magnetic force is zero.', 'gyro-split'],
      ['Convert energy into momentum', 'At energies small compared with rest energy, kinetic energy is approximately half the mass times speed squared. For faster particles use special relativity. The Lorentz factor γ is 1 plus kinetic energy divided by rest energy. Momentum p is γ times mass times speed. A kiloelectronvolt (keV) is one thousand electronvolts.'],
      ['Separate radius from rate of rotation', 'The radius in a uniform field is $r_g=p\\sin\\alpha/(|q|B)$. Here $r_g$ is in metres, $p$ is momentum in kg m/s, $\\alpha$ is pitch angle, $q$ is charge in coulombs and $B$ is field strength in teslas. Gyrofrequency is $f_g=|q|B/(2\\pi\\gamma m)$, where $f_g$ is in Hz, $m$ is mass in kg and $\\gamma$ has no unit. A nanotesla (nT) is a billionth of a tesla. At 100 nT a 10 keV proton takes 0.656 s per turn at either pitch.', 'gyro-time'],
    ],
    example: ['A proton across a 100 nT field', 'Physics estimate. A 10 keV proton has kinetic energy 1.60 × 10⁻¹⁵ J. Using mass 1.67 × 10⁻²⁷ kg gives speed 1.38 × 10⁶ m/s and momentum 2.31 × 10⁻²¹ kg m/s. At 90°, divide by (1.60 × 10⁻¹⁹ C)(10⁻⁷ T) to get a gyroradius of 144 km.'],
    practice: [['The same 10 keV proton enters the same field at 30° pitch. What is its gyroradius?', 'The perpendicular momentum is halved because sin 30° is 0.5. Multiply the 90° radius by 0.5 to get 72 km.']],
    check: ['Which change doubles gyroradius with pitch and particle momentum held fixed?', ['Halving the magnetic field', 'Doubling the magnetic field', 'Doubling the charge magnitude'], 0, 'Radius is inversely proportional to the field and charge magnitude.'],
    sources: [standard('§§5.1 and 8.1')], equationNotation: { r_g: 'Gyroradius in metres.', p: 'Relativistic momentum in kilogram metres per second.', '\\alpha': 'Angle between velocity and the magnetic field.', q: 'Particle charge in coulombs.', B: 'Magnetic flux density in teslas.', f_g: 'Gyrofrequency in hertz.', '\\gamma': 'Lorentz factor, a dimensionless multiplier.', m: 'Rest mass in kilograms.' },
  }),
  lesson({
    id: 'magnetic-mirrors-and-loss-cones', title: 'Magnetic mirrors and the loss cone', summary: 'Decide whether a particle mirrors above the atmosphere in a centred dipole.',
    prerequisites: ['gyration-and-pitch-angle'], minutes: 20,
    lab: 'particle-motion', mode: 'bounce', labPrompt: 'Compare 30° and 5° equatorial pitch on the field line that crosses the magnetic equator four Earth radii from the centre (L = 4). Read where the model places the mirror relative to the 100 km loss boundary.',
    concepts: [
      ['Move into a stronger field', 'Can a particle turn back before reaching the air? Imagine Earth’s field as the field of a short bar magnet at its centre. In this dipole model the magnetic equator lies halfway between the magnetic poles. L tells us how many Earth radii from the centre a line crosses that equator. Imagine a particle following a field line toward a pole. When the field changes little over one gyro-orbit, the ratio of squared perpendicular momentum to field strength stays nearly constant. This is the first adiabatic invariant. The total momentum magnitude stays fixed with magnetic force alone, so the parallel speed shrinks as the perpendicular part grows. If the field grows fourfold, the speed across it doubles, provided the particle has enough speed left along the line.', 'squeeze-field'],
      ['Find the place where parallel motion stops', 'A particle turns back, or mirrors, when the pitch angle reaches 90°. The mirror field is $B_m=B_{eq}/\\sin^2\\alpha_{eq}$, where $B_m$ and $B_{eq}$ are mirror and equatorial field strengths in teslas, and $\\alpha_{eq}$ is pitch angle at the magnetic equator. Lines with the same L form a shell. Away from the magnetic equator, multiply that crossing distance by the square of the cosine of magnetic latitude, the angle measured north or south from the magnetic equator. The model solves for where that line reaches the required field strength.', 'mirror-latitude'],
      ['Compare the mirror with an atmospheric boundary', 'Small equatorial pitch needs a stronger mirror field. If the line meets dense atmosphere before it reaches that field, the particle can be lost. The loss cone is the range of pitch angles that meet that condition. Our teaching boundary is 100 km altitude. Collisions and a changing field can also remove particles. On L = 4 that cone extends 5.47° either side of the field direction. A particle at 5° reaches the boundary first.', 'loss-angle'],
    ],
    example: ['A particle at 30° equatorial pitch', 'Physics estimate. The sine of 30° is 0.5, so the mirror field is four times the equatorial field. The centred dipole reaches that ratio near ±33.2° magnetic latitude. On L = 4 the 100 km boundary lies near ±59.7°, so the mirror is above it.'],
    practice: [['At 45° equatorial pitch, what multiple of equatorial field is needed to mirror?', 'The square of the sine of 45° is 0.5. Divide one by 0.5 to obtain a mirror field twice the equatorial field.']],
    check: ['What follows if a particle reaches the atmosphere before the required mirror field?', ['Its gyrofrequency stays at the equatorial value', 'It completes a full bounce above the boundary', 'Its pitch lies in the model loss cone'], 2, 'In this model the particle must pass the loss boundary to reach its mirror.'],
    sources: [standard('§5.1 and Annex E')], equationNotation: { B_m: 'Mirror-point field in teslas.', 'B_{eq}': 'Equatorial field on the same shell in teslas.', '\\alpha _{eq}': 'Equatorial pitch angle.', L: 'Equator-crossing radius in Earth radii, dimensionless.' },
  }),
  lesson({
    id: 'drift-shells-and-trapping', title: 'Bounce, drift and trapped populations', summary: 'Separate the three time scales and explain drift around Earth.',
    prerequisites: ['magnetic-mirrors-and-loss-cones'], minutes: 20, figure: true,
    lab: 'particle-motion', mode: 'drift', labPrompt: 'Start with a 10 MeV proton at 90° on the L = 4 field line. Lower energy to 5 MeV. Compare the estimated times and check whether each trace completed its turn.',
    concepts: [
      ['Follow a centre that moves', 'How can a particle circle the whole Earth while making much smaller loops? The guiding centre is the moving centre of the small circle traced by a charge. Its slow sideways motion is called drift. It also moves along the field as the particle bounces. Unequal turning on the strong and weak sides of the circle, and curvature of the field line, also move the guiding centre sideways. Over many bounces the centre drifts around Earth. On L = 4 the crossing radius is four times 6371 km, or 25,484 km.', 'drift-ring'],
      ['Read the direction and time scale', 'In the ideal dipole without an electric field, protons drift west and electrons east. Gyration is usually fastest, bounce takes longer, and a full drift around Earth takes longer still. For an equatorially mirroring particle, the period scales inversely with shell L and momentum times speed at fixed charge. The approximation requires a gyro-orbit small compared with the field’s scale. A megaelectronvolt (MeV) is a million electronvolts. At 90° on L = 4 a 10 MeV proton takes about 63.53 s per drift, or roughly 445 gyroperiods using unrounded times. At 5 MeV the drift takes about 126.72 s.', 'drift-ruler'],
      ['Connect drift with trapped populations', 'A drift shell is the surface swept out by the guiding centre as it circles Earth. Particles may remain trapped on shells until scattering puts them into the loss cone or a changing field opens a loss path. Drifting energetic ions and electrons contribute to the large-scale ring current.'],
    ],
    example: ['A 10 MeV proton on L = 4', 'Physics estimate. The equatorial dipole field with a 29.7 µT surface reference is about 0.465 µT at L = 4. The gyroperiod is about 0.143 s. The equatorial drift estimate is about 63.53 s, hundreds of gyroperiods later. A bounded lab trace can end before a complete drift at other settings. At 30° pitch, the same 10 MeV proton has gyroradius about 1.9% of the shell radius at the equator. Its traced maximum latitude is about 29.8°, compared with 33.2° from the guiding-centre model. Finite gyroradius and the chosen starting phase matter in the increasingly strong field along the bounce.'],
    practice: [['Compare two equatorially mirroring protons of the same energy on L = 2 and L = 4. What does the leading dipole approximation predict for their drift periods?', 'At fixed momentum and speed, doubling L halves the period. Check the small-gyroradius condition before using the comparison.']],
    check: ['Which motion carries a trapped particle around Earth in longitude?', ['Magnetic bounce', 'Azimuthal drift', 'Local gyration'], 1, 'Gradient and curvature effects shift the guiding centre around Earth.'],
    sources: [standard('§5.1 and Annex E')],
  }),
];

export const magnetosphere = [
  introduction('magnetosphere-introduction', 'Where does Earth’s magnetic shield end?', 'Locate the boundaries around Earth in the solar wind.', [
    ['Start on the sunward side', 'The magnetosphere is the region where Earth’s magnetic field controls much of the motion of charged particles. Incoming solar wind slows and compresses at the bow shock. It then flows through the magnetosheath, the region between the shock and the magnetopause. The magnetopause marks the outer edge of the magnetosphere.'],
    ['Follow the flow around Earth', 'The wind pushes the dayside boundary inward and stretches the nightside into a long magnetotail. The boundary moves. A satellite on a fixed orbit can sample different plasma regions when the wind changes.'],
  ], [standard('Annex E.4'), s.wind], true),
  lesson({
    id: 'geomagnetic-dipole-and-l-shells', title: 'The geomagnetic dipole and L-shells', summary: 'Use magnetic latitude and L to describe a field line and recognise departures from a dipole.',
    prerequisites: ['magnetosphere-introduction', 'magnetic-mirrors-and-loss-cones'], figure: true,
    concepts: [
      ['Start with a tilted magnetic axis', 'A dipole is the field pattern of a small magnet. The International Geomagnetic Reference Field (IGRF) describes Earth’s main field with a dipole and additional terms. The 2025 dipole part gives an equatorial surface strength of about 29.7 µT and an axis tilted about 9.2° from the rotation axis. Magnetic latitude is measured from the magnetic equator.'],
      ['Give each idealised line a label', 'In a centred dipole, L is the distance at which the line crosses the magnetic equator, expressed in Earth radii. On that line, the radius at magnetic latitude $\\lambda$ is $r=L R_E\\cos^2\\lambda$. Here $r$ and Earth radius $R_E$ are in metres and L is dimensionless. At the equator the field falls as one over the cube of distance.'],
      ['Recognise where the ideal geometry loses information', 'The real field is uneven. In the South Atlantic Anomaly the field is relatively weak and some trapped particles reach lower altitudes. Use a full field description and a radiation model along the spacecraft path to assess those passes.'],
    ],
    example: ['Read a point on L = 4', 'Physics estimate. At magnetic latitude 45°, the square of cosine is 0.5. The radius is 4 × 0.5 Earth radii = 2 Earth radii, or about 6,371 km altitude.'],
    practice: [['What is the equatorial field on L = 2 given a dipole surface equatorial field of 29.7 µT?', 'The equatorial field is $29.7/2^3=3.71$ µT.']],
    check: ['Which input is essential to locate a crossing of the South Atlantic Anomaly?', ['Orbital period and the time since launch', 'Orbital position and a realistic exposure map', 'Magnetopause distance and solar-wind speed'], 1, 'The anomaly is a geographic feature of the real field and trapped-particle population.'],
    sources: [s.igrf, s.coefficients, standard('§5 and Annex E')], equationNotation: { r: 'Distance from Earth’s centre in metres.', L: 'Equator-crossing radius in Earth radii, dimensionless.', R_E: 'Earth radius, 6,371 km.', '\\lambda': 'Magnetic latitude.' },
  }),
  lesson({
    id: 'magnetopause-and-pressure-balance', title: 'The magnetopause and pressure balance', summary: 'Estimate dayside standoff and compare it with geostationary orbit.',
    prerequisites: ['geomagnetic-dipole-and-l-shells', 'solar-wind-and-imf'], minutes: 20,
    lab: 'magnetosphere', mode: 'standoff', labPrompt: 'Leave the synthetic magnetic disturbance index (Kp) fixed. Increase speed and density and compare the three nose distances. Then hold speed and density fixed and turn the field southward. Which estimate moves?',
    concepts: [
      ['Balance the push at the nose', 'The standoff distance is the radius of the boundary on the line toward the Sun. In a dipole, field strength falls with the cube of radius. Its magnetic pressure falls with the sixth power. Equating that pressure with wind dynamic pressure makes standoff proportional to dynamic pressure raised to the power −1/6. The lab doubles the dipole field at the boundary to represent compression by boundary currents. With that assumption, the radius ratio is $r_{mp}/R_E=[(2B_0)^2/(2\\mu_0 P_{dyn})]^{1/6}$. Here $r_{mp}$ and $R_E$ are standoff distance and Earth radius in metres, $B_0$ is the equatorial surface field in teslas, $\\mu_0$ is vacuum permeability in N/A² and $P_{dyn}$ is the wind dynamic pressure in pascals.'],
      ['Compare three models on the same inputs', 'The simple balance uses field strength and proton dynamic pressure. Equation E-2 in Annex E (§E.4) of the European Cooperation for Space Standardization (ECSS) space environment standard gives another pressure-only estimate. The Shue empirical model fits boundary observations using dynamic pressure and the north–south field component. Its nominal curve moves inward for strongly southward field.'],
      ['Compare with a fixed orbit radius', 'Geostationary orbit (GEO) lies about 6.62 Earth radii from Earth’s centre. A boundary inward of that radius at the nose suggests possible access to magnetosheath plasma for spacecraft near local noon. Local time, boundary shape and forecast uncertainty determine whether a particular spacecraft crosses it.'],
    ],
    example: ['A quiet-wind baseline', 'At 5 protons/cm³ and 400 km/s, dynamic pressure is 1.34 nPa. Using 29.733 µT for the equatorial surface field and vacuum permeability of 1.257 × 10⁻⁶ N/A² gives a dimensionless ratio inside the brackets of about 1.05 × 10⁶. Its sixth root gives 10.1 Earth radii. At zero north–south field the Shue fit gives 10.9 Earth radii. The ECSS relation gives 11.1 Earth radii for the same wind. All three noses lie beyond geostationary radius, but their distances depend on the model.'],
    practice: [['A pressure-balance nose starts at 10 Earth radii. By what factor must pressure rise to move it to 5 Earth radii with everything else fixed?', 'The radius is halved. To compensate for the power −1/6, pressure must rise by $2^6=64$.']],
    check: ['What can a Shue nose at 6.1 Earth radii imply for a geostationary spacecraft at local noon?', ['Possible magnetosheath exposure', 'Confirmed crossing at all local times', 'A specific particle dose behind shielding'], 0, 'The nose is inside geostationary radius. Timing, geometry and uncertainty still matter.'],
    sources: [standard('Annex E, §E.4, Eq. E-2'), s.shue, s.scales],
    equationNotation: { 'r_{mp}': 'Subsolar magnetopause distance from Earth’s centre in metres.', R_E: 'Earth radius in metres.', B_0: 'Equatorial surface dipole field in teslas.', '\\mu _0': 'Vacuum permeability in newtons per ampere squared.', 'P_{dyn}': 'Proton-only solar-wind dynamic pressure in pascals.' },
  }),
  lesson({
    id: 'reconnection-and-energy-input', title: 'Reconnection and energy input', summary: 'Explain why sustained southward field can energise geospace.',
    prerequisites: ['magnetopause-and-pressure-balance'], figure: true,
    concepts: [
      ['Change which field lines connect', 'Magnetic reconnection changes how field lines connect through a small region. A southward interplanetary magnetic field can oppose the northward dayside field near the nose and favour reconnection. Part of Earth’s magnetic flux then connects to the solar wind.'],
      ['Transport and return flux', 'In the Dungey cycle, the solar wind carries connected flux toward the tail. Reconnection in the tail can return part of it to the dayside while accelerating plasma. A common driving proxy multiplies wind speed by the magnitude of the southward field component, with zero contribution for a northward field.'],
      ['Separate auroral activity and storm measures', 'A substorm is a reorganisation in the tail that can rapidly brighten and expand the aurora, the light from particles depositing energy in the upper atmosphere. A geomagnetic storm is a larger, lasting disturbance that can include several substorms.'],
    ],
    example: ['Compare two clouds at equal speed', 'Synthetic inputs. Both winds travel at 600 km/s. With northward 10 nT the southward component is zero. With southward 10 nT the product is 600 × 10 × 0.001 = 6 mV/m, after converting km/s and nT. The second interval supplies stronger driving in this proxy.'],
    practice: [['What is the driving proxy for a wind at 500 km/s with a 4 nT southward field?', 'Multiply $500\\times4\\times0.001=2.0$ mV/m.']],
    check: ['Which interval tends to favour sustained dayside reconnection?', ['Fast wind with a northward field throughout', 'Wind with a persistent southward field', 'A bright flare with no measured wind change'], 1, 'A southward field favours opposite field directions at the dayside boundary.'],
    sources: [s.storm, standard('Annex E.4')],
  }),
];

export const storms = [
  introduction('storms-introduction', 'What happens to geospace during a storm?', 'Distinguish storm driving, magnetic measures and trapped-particle response.', [
    ['Follow the disturbance', 'A change in the solar wind can compress the dayside and drive energy into Earth’s magnetic environment. Currents change and particles gain or lose energy. The upper atmosphere also responds. These changes can continue after the initial compression.'],
    ['Read the report at the right scale', 'Ground magnetometers measure changes in the field. Indices combine stations and time intervals to describe different parts of the disturbance. Trapped radiation can change in its own way, so a storm index gives context for an exposure estimate.'],
  ], [s.storm, standard('§§6.1 and 9.1')]),
  lesson({
    id: 'geomagnetic-storms-and-indices', title: 'Geomagnetic storms and their indices', summary: 'Use Kp and Dst for different questions and interpret a simple storm model.',
    prerequisites: ['storms-introduction', 'reconnection-and-energy-input'],
    lab: 'magnetosphere', mode: 'storm', labPrompt: 'Switch from southward to northward cloud field and compare the predicted minimum Dst and when the closest boundary occurs.',
    concepts: [
      ['Read the index interval', 'Planetary Kp summarises magnetic disturbance over three hours on a scale from 0 to 9 in thirds of a step. The derived ap index maps Kp onto an approximately linear amplitude scale. The National Oceanic and Atmospheric Administration (NOAA) geomagnetic storm scale G1 to G5 starts at Kp 5, 6, 7, 8 and 9. On 10 May 2024 NOAA reported observed G5 conditions.'],
      ['Follow a storm with Dst', 'The disturbance storm time index (Dst) measures hourly low-latitude magnetic disturbance in nanoteslas. An early positive jump can reflect compression. During the main phase the ring current grows and Dst often falls. In recovery, particle losses weaken the current. Magnetopause and other currents also contribute to Dst.'],
      ['Model injection and recovery', 'The Burton empirical model removes a pressure contribution to form corrected Dst, written Dst*. A solar-wind driving field above 0.5 mV/m injects a negative contribution. A linear loss term relaxes the model toward zero with about a 7.7 h time constant. The lab adds a pressure correction back to report Dst.'],
    ],
    example: ['A recovery estimate with driving off', 'Empirical estimate. With the driving field below threshold and corrected Dst at −100 nT, the 7.7 h recovery multiplies the value by the exponential of −1, about 0.368. The corrected Dst is about −37 nT. The reported uncorrected Dst also depends on pressure.'],
    practice: [['A three-hour planetary Kp is 7. What nominal NOAA G level does it reach?', 'Kp 7 reaches G3. Use the published scale for the detailed boundaries.']],
    check: ['Which quantity in the Burton model approaches zero exponentially when injection stops?', ['Planetary Kp', 'Corrected Dst', 'Solar-wind pressure'], 1, 'With injection off, the remaining term relaxes corrected Dst with a specified time constant.'],
    sources: [s.storm, s.scales, s.g5, s.burton, standard('§6.1 and Table 6-1')],
  }),
  lesson({
    id: 'radiation-belts-and-the-south-atlantic-anomaly', title: 'Radiation belts and the South Atlantic Anomaly', summary: 'Connect particle populations and orbit geometry to radiation-model inputs.',
    prerequisites: ['geomagnetic-storms-and-indices', 'drift-shells-and-trapping'], figure: true,
    concepts: [
      ['Find populations with different origins', 'The inner belt contains energetic protons and electrons. Some trapped protons come from the decay of neutrons created by cosmic rays in the atmosphere. The outer belt contains many energetic electrons that can be replenished, accelerated or lost during disturbed conditions. A slot between belts often has fewer electrons because wave interactions scatter them.'],
      ['Follow the path through the field', 'The dipole picture helps locate trapped motion. The South Atlantic Anomaly is a region of weaker field where the inner trapped population can reach low satellite altitudes. Inclination and local geometry change how often a spacecraft samples the region.'],
      ['Choose a model for a time and confidence level', 'Older reference models describe trapped electrons (AE8) and trapped protons (AP8). Their newer counterparts, AE9 for electrons and AP9 for protons, are part of the International Radiation Environment Near Earth (IRENE) model suite. They represent variability and let you estimate a range of exposures along a specified orbit. Solar particles and galactic cosmic rays require separate source models. Converting flux into dose also requires geometry and transport through material.'],
    ],
    example: ['Keep exposure local to the pass', 'Synthetic scenario. Kittiwake samples a belt region for 4 minutes on each of 15 orbits per day. A constant in-region flux of 200 particles/(cm² s) gives $200\\times240\\times15=720{,}000$ particles/cm² per day from those passes. Treating that flux as continuous would give a much larger fluence.'],
    practice: [['A detector crosses a high-flux region six times per day for 90 s each. How much time per day does it spend in that region?', '$6\\times90$ s is 540 s, or 9 minutes. A flux estimate still needs the particle energy band and direction.']],
    check: ['What must you add to a trapped-particle flux prediction to estimate electronics dose?', ['A geomagnetic index with no orbit history', 'An orbital period with no particle spectrum', 'A radiation transport calculation through the shielding'], 2, 'The energy distribution and material along particle paths determine deposited energy.'],
    sources: [standard('§9.1.2.1 and §9.3'), s.belts, s.beltSlot],
  }),
];
