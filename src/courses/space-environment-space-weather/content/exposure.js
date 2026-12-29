import { introduction, lesson } from './lesson.js';
import { sources as s, standard } from './sources.js';

export const atmosphere = [
  introduction('upper-atmosphere-introduction', 'Why does an orbit decay faster at solar maximum?', 'Connect heating, atmospheric density and spacecraft drag.', [
    ['Put an orbit inside a thin gas', 'Why is a satellite slowed by air so thin we call it space? The thermosphere is a region of the upper atmosphere where temperature generally rises with height as the gas absorbs energy from sunlight. It is thin enough for satellites to orbit inside it. A spacecraft moving through the gas transfers momentum to it and loses orbital energy. Neutral atoms have no net electric charge. Count them separately from free electrons. Kittiwake A flies at 450 km and B at 700 km.', 'gas-section'],
    ['Separate neutral gas and free electrons', 'The thermosphere describes temperature and neutral gas. The ionosphere describes free electrons and ions. They overlap. The neutral mass matters for drag, while free electrons can delay or scatter a radio signal.'],
    ['Heat changes conditions at a fixed height', 'Heating slows the fall in density with height. Extra heat during strong solar activity or a geomagnetic disturbance can raise the density Kittiwake sees at its altitude. Its drag estimate needs both atmospheric state and the area presented to the flow. At 450 km the example global means rise from 1.770 to 8.526 in units of 10⁻¹² kg/m³, a factor of 4.82.', 'hot-profile'],
  ], [standard('§§7–8'), s.drag], true),
  lesson({
    id: 'thermosphere-structure-and-scale-height', title: 'Thermosphere structure and scale height', summary: 'Use an exponential profile locally and explain why scale height changes.',
    prerequisites: ['upper-atmosphere-introduction'], minutes: 20,
    lab: 'drag-decay', mode: 'profile', labPrompt: 'Find the density near 450 km in the moderate profile. Switch to the active case and compare the slope higher up.',
    concepts: [
      ['Start from the weight of the overlying gas', 'How quickly does the air thin as you climb? Hydrostatic balance means that pressure below supports the weight of the gas above. For a gas of fixed temperature, molecular mass and gravity, mass density falls exponentially. The scale height is the height gain that reduces density by a factor of e, about 2.72.', 'column-weight'],
      ['See what changes the slope', 'For one gas at constant temperature, $H=kT/(mg)$. Scale height $H$ is in metres, $k$ is Boltzmann’s constant in J/K, $T$ is temperature in K, $m$ is particle mass in kg and $g$ is gravity in m/s². Warmer or lighter gas has a larger scale height. Atomic oxygen becomes important after sunlight breaks oxygen molecules apart, and lighter species can dominate farther out.', 'scale-fall'],
      ['Use effective scale height locally', 'Real profiles mix species and vary in temperature. Exospheric temperature is a model parameter for the upper limiting temperature. The lab interpolates frozen global means from the Naval Research Laboratory Mass Spectrometer and Incoherent Scatter Radar model (NRLMSIS 2.1) and estimates slope near the selected height. A global mean loses local time, latitude and seasonal detail.'],
    ],
    example: ['Step up one scale height', 'Physics estimate. At a reference height where density is 3.0 × 10⁻¹² kg/m³, take a constant local scale height of 50 km. At 50 km higher, density is 3.0 × 10⁻¹² divided by 2.718, or 1.1 × 10⁻¹² kg/m³.'],
    practice: [['With the same 50 km scale height, what fraction of reference density remains 100 km higher?', 'The gain is two scale heights. The fraction is one over e squared, about 0.135.']],
    check: ['What does a larger local scale height mean?', ['Density falls faster with altitude', 'Density falls more slowly with altitude', 'Density stays constant at all altitudes'], 1, 'The same multiplicative drop in density takes a greater change in altitude.'],
    sources: [standard('§7'), s.density, s.pymsis], equationNotation: { H: 'Local scale height in metres.', k: 'Boltzmann’s constant in joules per kelvin.', T: 'Temperature in kelvins.', m: 'Particle mass in kilograms.', g: 'Gravitational acceleration in metres per second squared.' },
  }),
  lesson({
    id: 'thermospheric-variability', title: 'Solar and geomagnetic density variability', summary: 'Separate solar and geomagnetic heating and document a density-model run.',
    prerequisites: ['thermosphere-structure-and-scale-height', 'geomagnetic-storms-and-indices', 'sunspots-and-the-solar-cycle'],
    concepts: [
      ['Identify two heating routes', 'Why does the same satellite slow more on some days? Extreme-ultraviolet sunlight heats and ionises the upper atmosphere. During magnetic disturbance, electric currents dissipate energy and moving ions exchange momentum with neutrals. This Joule heating and energy deposited by precipitating particles can spread disturbance away from the high latitudes. As the gas warms and expands, more of it reaches the same orbital height.', 'heat-routes'],
      ['Give the empirical model observations or scenario inputs', 'A Naval Research Laboratory Mass Spectrometer and Incoherent Scatter Radar model (NRLMSIS) run uses space and time, the daily 10.7 cm solar radio flux F10.7, its background mean and geomagnetic activity. The examples use the same daily and background solar value and repeated ap values, then averages over a latitude–longitude grid for one date. This makes a reproducible sensitivity study. The ap index describes magnetic disturbance. The quiet, moderate and active cases pair solar flux in solar flux units with ap. The pairs are (65, 7), (140, 15) and (250, 100).', 'model-nodes'],
      ['Use real events to ask better questions', 'Fang and colleagues analysed the loss of satellites launched into a low insertion orbit on 3 February 2022. Their analysis links enhanced density during a minor geomagnetic storm to increased drag. Low insertion altitude and spacecraft configuration matter when applying the lesson to another mission. Compare the launch on 3 February with the density estimate for 4 February, one day later.', 'event-strip'],
    ],
    example: ['Compare two table nodes', 'Empirical estimates. At 400 km the frozen global means give 6.76 × 10⁻¹³ kg/m³ for 65 solar flux units and ap 7, and 1.63 × 10⁻¹¹ kg/m³ for 250 units and ap 100. The ratio is about 24. These paired cases change both drivers.'],
    practice: [['Two density scenarios change solar flux and ap together. What additional run would isolate the effect of ap?', 'Hold solar flux, location, time and altitude fixed and change only ap. Compare the resulting density with the baseline.']],
    check: ['Which information is needed to reproduce a local density estimate?', ['Model version, time, coordinates, altitude and activity inputs', 'Spacecraft software version, mass and processor rating', 'Magnetopause shape, X-ray class and dose margin alone'], 0, 'Location, time, solar activity and geomagnetic disturbance are environmental model inputs.'],
    sources: [s.drag, s.fang, s.density, standard('§7.2 and Table 6-3')],
  }),
  lesson({
    id: 'drag-and-orbital-decay', title: 'Drag, ballistic coefficient and orbital decay', summary: 'Convert neutral density to initial orbit loss and explain why lifetime needs integration.',
    prerequisites: ['thermospheric-variability'], minutes: 20,
    lab: 'drag-decay', mode: 'lifetime', labPrompt: 'Start at Kittiwake’s 450 km option. Switch to 700 km, then change the density uncertainty factor. Compare the initial daily loss with the much longer lifetime range.',
    relevance: 'For the orbital-energy refresher, see [drag and radiation pressure](#course/orbital-mechanics-space-systems/drag-and-radiation).',
    concepts: [
      ['Link area and mass to orbital energy loss', 'Why does a satellite fall faster as it gets lower? The ballistic coefficient compares mass with effective drag area. A larger value means less slowing at the same density and speed. In this course it is $C_b=m/(C_D A)$. Here $m$ is mass in kg, $C_D$ is the dimensionless drag coefficient and $A$ is projected area in m². The coefficient $C_b$ is in kg/m². Higher mass or lower area makes the same drag force change the orbit more slowly. Some sources use the reciprocal.', 'area-mass'],
      ['Use the circular approximation at the current height', 'Drag force magnitude is half the local mass density times relative speed squared times drag coefficient and area. Use circular orbital speed and neglect atmospheric rotation. Converting lost specific orbital energy to radius gives $da/dt=-\\rho\\sqrt{\\mu a}/C_b$. Here $a$ is circular orbital radius in m, $t$ is time in s, $\\rho$ is kg/m³ and Earth’s gravitational parameter $\\mu$ is in m³/s².', 'initial-rate'],
      ['Recompute density while descending', 'Drag usually increases as altitude falls. Integrate the changing decay rate along the descent. The lab stops at 150 km as a model boundary for useful orbit life. A disposal assessment needs changing activity, attitude, a mission-end state and an agreed end condition. With moderate activity and a coefficient of 75.8 kg/m² the model reaches 150 km in 1.52 years from 450 km and 66.70 years from 700 km. Doubling density throughout halves each time.', 'decay-shape'],
    ],
    example: ['Initial loss at 450 km', 'Synthetic vehicle and model density. The 150 kg, 0.90 m² spacecraft at drag coefficient 2.2 gives $C_b=75.8$ kg/m². At 450 km, $a=6.821\\times10^6$ m. With 1.77 × 10⁻¹² kg/m³ the rate is about −0.00122 m/s, or −105 m/day. This is an initial rate.'],
    practice: [['At the same altitude and density, the spacecraft doubles its projected area. How does its initial altitude loss change?', 'The ballistic coefficient halves, so the magnitude doubles from about 105 to 210 m/day.']],
    check: ['Why can a constant initial altitude-loss rate overestimate lifetime in a fixed activity case?', ['Density usually increases as the orbit descends', 'The gravitational parameter falls with time', 'The spacecraft’s mass automatically increases'], 0, 'The increased density raises the drag and speeds up the later descent.'],
    sources: [s.drag, standard('§7.1')], equationNotation: { C_b: 'Ballistic coefficient in kilograms per square metre, m/(C_D A).', C_D: 'Dimensionless drag coefficient.', m: 'Spacecraft mass in kilograms.', A: 'Projected area in square metres.', a: 'Circular orbital radius in metres.', t: 'Time in seconds.', '\\rho': 'Neutral mass density in kilograms per cubic metre.', '\\mu': 'Earth’s gravitational parameter in cubic metres per second squared.' },
  }),
  lesson({
    id: 'ionosphere-and-radio-propagation', title: 'The ionosphere and radio propagation', summary: 'Use electron content to calculate group delay and identify where it leaves out signal fades.',
    prerequisites: ['upper-atmosphere-introduction', 'flares-and-radio-blackouts'], minutes: 20, figure: true,
    lab: 'pulse-delay', labPrompt: 'Keep the column at 10 TECU. Double the frequency from 1 to 2 GHz and compare arrival times.',
    concepts: [
      ['Follow electrons along the ray', 'Why can two radio frequencies report different distances to one satellite? Solar radiation creates free electrons. Collision rates, chemistry and sunlight give the ionosphere its D, E and F regions. The F region often contains the electron-density maximum. The critical frequency of a layer is the highest frequency returned by that layer at vertical incidence in a simple unmagnetised model. Total electron content counts electrons along the ray in a column one square metre across. Ten groups of 10¹⁶ electrons give 10¹⁷ in that column.', 'electron-tube'],
      ['Estimate how late a radio pulse arrives', 'Total electron content (TEC) is electron density integrated along the radio path. One total electron content unit (TECU) is 10¹⁶ electrons/m². For a frequency well above the local plasma frequency, the first-order excess group path is $\\Delta s=40.3 N_e/f^2$. Here $\\Delta s$ is in metres, $N_e$ is electrons/m² and $f$ is in hertz. Divide by light speed for delay in seconds. A gigahertz (GHz) is a billion hertz. At 10 TECU a 1 GHz pulse travels an extra 4.03 m, equivalent to 13.44 nanoseconds (ns). At 2 GHz the values fall to about 1.01 m and 3.36 ns.', 'group-delay'],
      ['Distinguish delay and flicker', 'Scintillation is rapid variation in signal amplitude or phase as the wave crosses small-scale electron-density structures. The integrated electron content can give a useful delay estimate with little information about those structures. A link budget must consider the relevant latitude, frequency and propagation conditions.', 'flicker-wave'],
    ],
    example: ['A slant path at 1 GHz', 'Synthetic input. Ten TECU is 10¹⁷ electrons/m². Using 10⁹ Hz gives $40.3\\times10^{17}/10^{18}=4.03$ m of group path, or about 13.44 ns of delay.'],
    practice: [['What group path excess follows for the same 10 TECU at 2 GHz?', 'Doubling the frequency reduces the excess by four, to about 1.01 m.']],
    check: ['Which mechanism explains rapid fades even when total path electron content changes little?', ['Ballistic drag', 'Ionospheric scintillation', 'Radiation dose accumulation'], 1, 'Small-scale electron density structure can affect amplitude and phase without changing the integral much.'],
    sources: [s.tec, standard('§8.2.3')], equationNotation: { '\\Delta s': 'First-order excess group path in metres.', N_e: 'Electron column density along the path in electrons per square metre.', f: 'Radio frequency in hertz.' },
  }),
];

export const radiation = [
  introduction('radiation-effects-introduction', 'How can one particle reset a computer?', 'Distinguish accumulated damage from an immediate circuit effect.', [
    ['Follow energy inside a part', 'How can a computer make one mistake yet work normally afterwards? A particle that reaches a chip can create electrical charge along its path. Over time, many interactions can change the chip’s operating characteristics. A single track can also upset a memory cell immediately. The relevant measurement is different for each mechanism. An upset changes stored information. Accumulated damage changes how the part works.', 'chip-track'],
    ['Trace the path from space to hardware', 'The orbit supplies the incident mixture of particles. Material between space and the part changes what reaches it, including particles created in the shielding itself. The design team combines an exposure model with measured part behaviour. The example aluminium shield is 2.5 mm thick. Divide by ten to get 0.25 cm.', 'shield-path'],
  ], [s.radiation, standard('§9')],
  ),
  lesson({
    id: 'fluence-dose-and-shielding', title: 'Fluence, dose and shielding', summary: 'Read a dose-depth curve and convert material thickness into areal density.',
    prerequisites: ['radiation-effects-introduction', 'radiation-belts-and-the-south-atlantic-anomaly'], minutes: 20,
    lab: 'exposure', mode: 'dose', labPrompt: 'Compare options A and B at 2.5 mm aluminium over three years. Increase thickness and look for diminishing returns and the separate design requirement.',
    concepts: [
      ['Record energy per unit mass', 'Does twice as much metal halve the radiation reaching a chip? Fluence counts incoming particles per area. Absorbed dose counts energy deposited per kilogram. Name the absorbing material with the dose. One gray (Gy) is one joule per kilogram, equal to 100 rad. One krad is 10 Gy. Silicon dose is written krad(Si) because different materials absorb differently. One joule deposited in one kilogram gives 1 Gy. Spread it through two kilograms and the dose falls to 0.5 Gy.', 'dose-unit'],
      ['Compare the material along the path', 'Areal density, in g/cm² here, is thickness in centimetres times density in g/cm³ for a uniform slab. Penetration depends on particle type, energy and the material’s stopping behaviour. When energetic electrons slow in a shield, they can produce X-rays called bremsstrahlung. The lab adds a synthetic X-ray term in two orbits where trapped electrons matter. At larger thicknesses, the X-rays can contribute more dose than the direct electrons.', 'shield-column'],
      ['Read the model label before using the curve', 'A dose-depth curve shows estimated dose behind a stated material and geometry. The lab uses a synthetic aluminium-sphere model with a fast-falling electron component, a slower proton component and a floor. Flight analysis needs radiation transport for the actual geometry and spectra. At 2.5 mm, option A gives about 0.801 krad(Si) over three years. Option B gives 2.56. Choosing a factor of two sets requirements of 1.60 and 5.12 krad(Si). It leaves the actual dose unchanged.', 'shield-dose'],
    ],
    example: ['Convert the processor’s spot shielding', 'Synthetic Kittiwake input. 2.5 mm of aluminium is 0.25 cm. With density 2.70 g/cm³ this gives 0.675 g/cm². The teaching curve for option B gives about 0.853 krad(Si) per year. Three identical years give about 2.56 krad(Si), or 25.6 Gy(Si).'],
    practice: [['What is the areal density of 4 mm of aluminium at 2.70 g/cm³?', 'Convert to 0.4 cm and multiply by 2.70 g/cm³ to get 1.08 g/cm².']],
    check: ['What must be specified whenever quoting absorbed dose for electronics?', ['The dose material, such as silicon', 'The orbital period alone', 'The number of power cycles alone'], 0, 'Absorption differs by material. A dose value should state what absorbed it.'],
    sources: [s.radiation, standard('§9.3')],
  }),
  lesson({
    id: 'total-ionizing-dose-and-displacement-damage', title: 'Total ionising dose and displacement damage', summary: 'Identify gradual failure mechanisms and apply a dose margin to a part rating.',
    prerequisites: ['fluence-dose-and-shielding'],
    concepts: [
      ['Follow trapped charge', 'A sensor becomes less sensitive over time. Which damage test explains it? Ionisation frees charge. Displacement moves an atom out of its usual place. Total ionising dose (TID) measures accumulated energy deposited by ionisation. Trapped charge in insulating oxides and defects at interfaces can shift transistor thresholds or leakage. Bias, temperature, time for partial recovery and dose rate can affect the result. A transistor switches when the voltage on its control terminal, the gate, crosses a threshold. Trapped positive charge can move that threshold. The size and direction depend on the part.', 'trapped-charge'],
      ['Follow atoms moved from their sites', 'Displacement damage accumulates when radiation knocks atoms out of the lattice. Detectors can develop increased dark current and solar cells can lose output. Non-ionising energy loss (NIEL) describes energy available to displacement processes per unit path mass thickness. Analysts weight the fluence spectrum with an appropriate material response. Imagine nine regularly spaced sites. Moving one atom away leaves only eight of those sites occupied.', 'moved-atom'],
      ['Apply a design factor at a documented point', 'The radiation design margin is a chosen factor on predicted mission exposure in this course. Multiply dose by the factor and compare with a compatible test rating. A separate displacement damage analysis and single-event test cover additional mechanisms. For the example below the difference between rating and requirement is 30 − 5.12 = 24.88 krad(Si).', 'dose-gate'],
    ],
    example: ['A processor dose requirement', 'Synthetic model output. For 2.56 krad(Si) over three years and a chosen factor of two, require 5.12 krad(Si). A rating of 30 krad(Si) clears this numerical comparison. Confirm the rating’s bias, dose rate and acceptance conditions before qualification.'],
    practice: [['At a predicted 12 krad(Si), what dose tolerance is required with a factor of 2.5?', 'Multiply $12\\times2.5=30$ krad(Si). Then check the test conditions and part lot.']],
    check: ['Which mechanism best fits cumulative dark-current growth from crystal defects?', ['Surface charging', 'A single memory upset', 'Displacement damage'], 2, 'Defects from atoms displaced in the detector lattice can raise dark current.'],
    sources: [s.radiation, standard('§9.3')],
  }),
  lesson({
    id: 'single-event-effects', title: 'Single-event effects', summary: 'Compute an event rate from a tested cross-section and a particle spectrum.',
    prerequisites: ['total-ionizing-dose-and-displacement-damage'], minutes: 20, figure: true,
    lab: 'exposure', mode: 'events', labPrompt: 'Keep orbit A and raise the linear energy transfer threshold from 5 to 10 MeV cm²/mg. See which bins still contribute to the total event rate and how the total changes.',
    concepts: [
      ['Compare track charge with a circuit threshold', 'How often might one memory cell flip? A single-event effect (SEE) occurs when a particle or secondary track deposits enough charge to disturb a device. The charge needed to change a stored state is its critical charge. A single-event upset changes a bit or state. A transient is a momentary pulse. Latchup creates a sustained high-current path and can damage a part without protection. Imagine two pulses reaching 0.8 and 1.2 times the critical charge.', 'charge-pulse'],
      ['Use testing to measure susceptibility', 'Linear energy transfer (LET) describes energy deposited along a track per material mass thickness, commonly in MeV cm²/mg. Divide the number of events by the incident fluence to obtain an effective area. Tests report this cross-section for a defined outcome, in cm² per device or per bit. A Weibull curve often describes an onset, rising response and saturation.'],
      ['Multiply matching columns, then sum', 'For each energy-transfer bin, multiply bin flux in particles/(cm² day) by cross-section in cm²/device. Add the contributions to estimate events/(device day). The lab uses a synthetic heavy-ion spectrum and omits secondary proton reactions and part-specific state dependence. Scrubbing can help recover memory upsets, while latchup needs suitable current protection. The lab uses 120 narrow intervals. For option A raising the threshold from 5 to 10 MeV cm²/mg lowers the estimated annual count per device from about 0.000480 to 0.000223.', 'bin-sum'],
    ],
    example: ['Two bins for one device', 'Synthetic inputs. A flux of 5/(cm² day) below threshold contributes zero. A second bin at 0.20/(cm² day) and 2.0 × 10⁻⁴ cm²/device contributes 4.0 × 10⁻⁵ events/(device day), or 0.01461 events per device-year.'],
    practice: [['What rate contribution comes from 0.50 particles/(cm² day) and 4 × 10⁻⁵ cm²/device?', 'Multiply the flux and cross-section to get $2\\times10^{-5}$ events/(device day).']],
    check: ['Which independent evidence supports a modelled single-event upset rate?', ['The part’s total dose rating at a stated bias', 'Upset cross-section for the relevant particles', 'The altitude and inclination of the launch orbit'], 1, 'A single-event rate combines the susceptibility of a part with the particle exposure.'],
    sources: [s.radiation, standard('§9.3')],
  }),
];

export const materials = [
  introduction('materials-introduction', 'What wears a spacecraft’s surfaces?', 'Trace charge, molecules, light and temperature to distinct effects.', [
    ['Start at the instrument aperture', 'Why might a clean lens go cloudy after launch? The aperture is the opening through which light reaches the instrument. Kittiwake can lose sensitivity if a film coats its optics, if ultraviolet light changes a coating or if a repeated temperature swing strains a bonded joint. At low altitude, individual oxygen atoms can also remove material from exposed polymers. In an illustrative test a beam of 100 units delivers 90 units through clean optics and 87 after a film forms.', 'film-optic'],
    ['Look for both charge and matter', 'Plasma particles can leave electrical charge at a surface or deep in a material. Molecules released inside the vehicle can travel to colder surfaces. Engineers separate these pathways because a material or test suited to one may leave the others uncovered. Compare a film one micrometre (µm) thick with erosion that removes 1 µm. A micrometre is a millionth of a metre.', 'surface-change'],
  ], [standard('§§8.2 and 11'), s.charging, s.ao]),
  lesson({
    id: 'spacecraft-charging', title: 'Surface and internal charging', summary: 'Use current balance and a dielectric charging time to distinguish two failure paths.',
    prerequisites: ['materials-introduction', 'plasma-fundamentals'], minutes: 20, figure: true,
    lab: 'layer-charge', labPrompt: 'Compare the field after one time constant of 2660 s with the field after two, at 5320 s.',
    concepts: [
      ['Balance currents at a surface', 'Why might insulation store charge long after a disturbance? Current is charge moving per second. A mismatch changes stored charge. When more negative charge arrives than leaves, the surface potential can become negative relative to the plasma. Ions, electrons, photoelectrons released by sunlight and secondary electrons all contribute. In eclipse the photoelectron current disappears. Different materials can reach different potentials and discharge across a gap. If three electrons arrive while two leave, one extra electron remains.', 'surface-arrows'],
      ['Trace penetrating electrons', 'Energetic electrons can stop inside a dielectric, a material through which charge moves poorly. In a uniform layer with constant deposition, the electric field approaches a steady value $E_s=J\\rho_e$ in volts per metre. Here $J$ is the deposited current per unit area in amperes per square metre and $\\rho_e$ is electrical resistivity in ohm metres. The leakage time constant is $\\tau=\\epsilon\\rho_e$ in seconds, where $\\epsilon$ is the material’s permittivity in farads per metre. After that time, the field has made about 63% of its change from its starting value. Time-dependent deposition, material temperature and local defects can change the result. A kilovolt per metre (kV/m) is 1000 V/m. In the example below the field reaches 63.2 kV/m at 2660 s and 86.5 kV/m at 5320 s.', 'buried-field'],
      ['Match protection to the mechanism', 'Bond conductive surfaces and avoid isolated conductors to limit potential differences at accessible surfaces. For internal charging, examine shielding, dielectric thickness, conductivity and deep electron flux. A single surface-potential reading provides limited evidence about buried charge.'],
    ],
    example: ['Charge a simple insulating layer', 'Physics estimate. Let resistivity be 10¹⁴ Ω m and permittivity 2.66 × 10⁻¹¹ F/m. Their product is 2,660 s, about 44 min. At a deposition current density of 10⁻⁹ A/m² the steady field is 10⁵ V/m. Starting from zero field, it reaches about 63,200 V/m after one time constant.'],
    practice: [['If resistivity doubles at fixed permittivity and deposition current, how does charging time change?', 'The leakage time constant doubles because it is proportional to resistivity at fixed permittivity.']],
    check: ['What directly drives internal dielectric charging?', ['Energetic electrons stopping within insulation', 'Slow ions collecting only at a conducting surface', 'An X-ray peak converted to an R-scale level'], 0, 'Internal charging involves deposition below the surface and leakage through the material.'],
    sources: [s.charging, standard('§8.2.5 and Annex I.1.6')],
    equationNotation: { E_s: 'Steady electric field in volts per metre.', J: 'Charge deposition current density in amperes per square metre.', '\\rho _e': 'Electrical resistivity in ohm metres.', '\\tau': 'Leakage time constant in seconds.', '\\epsilon': 'Material permittivity in farads per metre.' },
  }),
  lesson({
    id: 'vacuum-outgassing-and-contamination', title: 'Vacuum, outgassing and contamination', summary: 'Interpret a materials screening result and trace how a film reaches an optic.',
    prerequisites: ['spacecraft-charging'], figure: true,
    lab: 'cold-plate', labPrompt: 'Reduce collected mass from 3 to 2 mg. Does the sample still exceed the collector limit?',
    concepts: [
      ['Follow molecules between surfaces', 'Where does the smell from a new adhesive go in a vacuum? Outgassing means molecules leave a material. Some can settle on a cooler surface. In free-molecular flow the typical distance between gas collisions is large relative to the hardware. Molecules leaving adhesives or coatings can fly directly to another surface. Outgassing is release of molecules from a material. A colder optic can collect a film that scatters light or reduces transmission. If a 2 g sample loses 12 mg and a cold plate catches 3 mg, it catches a quarter of the loss.', 'collector-view'],
      ['Read screening and deposition separately', 'A material test reports total mass loss (TML) and collected volatile condensable material (CVCM) as percentages of the starting sample mass. A common spacecraft screen uses a 1.0% TML and 0.10% CVCM threshold under specified test conditions. Geometry, temperatures and time affect flight deposition, so the screening result is an input to the contamination analysis.', 'loss-bars'],
      ['Consider contact in vacuum as well', 'Clean metal contacts can adhere strongly under load in vacuum, a risk called cold welding. Surface treatment and contact material selection address that mechanism. Vent paths, bakeout and keeping sensitive optics away from emitters address molecular contamination.'],
    ],
    example: ['Check a candidate adhesive', 'Synthetic screening test. A 2.00 g sample loses 12 mg and the collector gains 3.0 mg. The loss is 12/2000 × 100 = 0.60%. The collected fraction is 3/2000 × 100 = 0.15%. It clears the mass-loss threshold and exceeds the collector threshold.'],
    practice: [['A collector gains 1 mg from a 2 g test sample. What is the collected percentage?', '$1/2000\\times100=0.05\\%$, under the stated screening basis.']],
    check: ['Why should the optical team check line of sight even after a material passes screening?', ['Screening fixes the flight orbit’s pressure everywhere', 'Flight geometry affects how much material reaches the optic', 'Collected material represents solar radiation dose'], 1, 'A screen measures release and collection in a test geometry. The optic’s placement affects deposition in flight.'],
    sources: [s.outgassing, standard('§11.2')],
  }),
  lesson({
    id: 'atomic-oxygen-and-ultraviolet', title: 'Atomic oxygen and ultraviolet exposure', summary: 'Estimate polymer recession and connect ultraviolet aging to thermal performance.',
    prerequisites: ['vacuum-outgassing-and-contamination', 'thermosphere-structure-and-scale-height'], minutes: 20,
    lab: 'exposure', mode: 'oxygen', labPrompt: 'Compare the 450 km and 700 km cases with the same exposure time. Halve the ram-facing fraction at 700 km and compare fluence and recession.',
    concepts: [
      ['Use the density of oxygen atoms', 'Which side of a moving vehicle meets the most air? Ram-facing means facing into the incoming stream. Atomic oxygen (AO) forms when sunlight breaks oxygen molecules apart. A spacecraft’s orbital motion brings atoms onto its forward surface, called the ram side. In a simple exposure model, number density times ram speed gives flux. Multiply by time for fluence and adjust for the fraction of time a patch faces the flow.', 'oxygen-face'],
      ['Convert fluence into material removed', 'Erosion yield is the volume removed per incident atom under specified conditions. Multiplying cm³/atom by atoms/cm² gives recession in centimetres. A reference value for Kapton H is 3.0 × 10⁻²⁴ cm³/atom. Coatings and defects can change the local result. For three years at 450 km the example gives 4.3804 × 10²¹ atoms/cm². The assumed yield gives a depth of 131.41 µm. At 700 km it gives 3.229 µm. Halving the facing fraction there gives 1.615 µm.', 'eroded-edge'],
      ['Follow ultraviolet aging separately', 'Ultraviolet (UV) light can change a polymer or coating and alter its solar absorptance, the fraction of sunlight it absorbs. Higher absorption at fixed infrared emissivity can raise temperature. Thermal models use measured optical properties at the appropriate stage of life. For 100 W incident power, a change in absorptance from 0.2 to 0.3 raises absorbed power from 20 to 30 W.', 'uv-change'],
    ],
    example: ['One year of exposure at a frozen density', 'Empirical density plus a physics estimate. At 400 km the moderate table gives 1.342 × 10¹⁴ oxygen atoms/m³. Multiply by 7,600 m/s to get 1.02 × 10¹⁸ atoms/(m² s), or 1.02 × 10¹⁴ atoms/(cm² s). Over 3.156 × 10⁷ s the fluence is 3.22 × 10²¹ atoms/cm². Multiply by the Kapton H yield to get 0.00966 cm, about 97 µm.'],
    practice: [['If the patch faces ram for half the time in the same density and speed, what recession does this model give?', 'The fluence and recession both halve. The estimate becomes about 48 µm.']],
    check: ['What additional measurement helps predict a temperature increase after ultraviolet exposure?', ['Change in coating solar absorptance', 'Number of receiver channel bits', 'Peak mass of each debris fragment'], 0, 'Greater solar absorption can raise temperature at fixed emission and geometry.'],
    sources: [s.ao, s.thermal, standard('§§7 and 11.2')],
  }),
  lesson({
    id: 'thermal-cycling-and-material-degradation', title: 'Thermal cycling and material degradation', summary: 'Estimate constrained stress and identify what a cycling test must reproduce.',
    prerequisites: ['atomic-oxygen-and-ultraviolet'], figure: true,
    relevance: 'Review [thermal expansion and stress](#course/mechanical-engineering-materials-science/thermal-expansion-and-stress) for the mechanics of a constrained joint.',
    concepts: [
      ['Follow a joint from sunlight to eclipse', 'Why does a glued joint crack after repeated heating? A thermal cycle is a repeated swing in temperature. A board and its attached hardware can expand by different amounts. The coefficient of thermal expansion gives fractional length change per kelvin. When the two parts are bonded, mismatch can strain solder, adhesive or coatings. Expansion mismatch is how much more one layer would stretch if free. Over 100 mm a difference of 20 millionths per kelvin and a 50 K swing give a gap of 0.1 mm.', 'joint-slip'],
      ['Estimate an elastic upper-scale stress', 'For a fully constrained uniaxial elastic layer, stress magnitude is $\\sigma_{\\mathrm{th}}=E\\Delta\\alpha_{\\mathrm{th}}\\Delta T$. Here $\\sigma_{\\mathrm{th}}$ and Young’s modulus $E$ are in pascals, $\\Delta\\alpha_{\\mathrm{th}}$ is the magnitude of expansion mismatch per kelvin and $\\Delta T$ is the temperature swing in kelvins. Joint compliance, plasticity and temperature gradients change the result.', 'joint-stress'],
      ['Choose test cycles with a purpose', 'Temperature extremes, ramp rate, dwell time and the number of cycles matter. An orbital count is an upper-scale starting point for once-per-orbit cycles. The local temperature history and the hardware’s damage mechanism determine the test profile. Dwell time is the time held at a temperature. Compare holding a rise of 50 K for one minute with holding it for ten minutes.', 'cycle-dwell'],
    ],
    example: ['A bonded layer during eclipse entry', 'Synthetic inputs. With a 3 GPa modulus, 20 × 10⁻⁶/K mismatch and a 50 K change, strain is 0.001. Full constraint gives $3\\times10^9\\times0.001=3$ MPa. A compliant joint can redistribute the strain.'],
    practice: [['At the same modulus and mismatch, what full-constraint stress follows a 100 K swing?', 'The temperature change doubles, giving twice the stress, or 6 MPa.']],
    check: ['Which test input best represents how a joint experiences orbital heating changes?', ['Total ionising dose', 'Thermal ramp, dwell and swing', 'Dayside magnetopause distance'], 1, 'Thermal-cycle damage depends on the actual temperature history of the joint.'],
    sources: [s.thermal, s.ao, s.test], equationNotation: { '\\sigma _{\\mathrm{th}}': 'Estimated uniaxial stress in pascals.', E: 'Young’s modulus in pascals.', '\\Delta\\alpha _{\\mathrm{th}}': 'Magnitude of thermal expansion coefficient mismatch per kelvin.', '\\Delta T': 'Temperature change in kelvins.' },
  }),
];

export const debris = [
  introduction('debris-introduction', 'What is the chance of being hit?', 'Distinguish small-particle exposure from conjunctions with tracked objects.', [
    ['Separate origins', 'Meteoroids are natural particles moving through space. Orbital debris includes human-made fragments, objects and retired hardware. Both can strike a spacecraft at several kilometres per second.'],
    ['Separate two kinds of evidence', 'Tracking can predict close approaches for some larger objects. Smaller objects are accounted for statistically. A flux describes the expected count crossing an area over time for a stated size range. The team needs both kinds of evidence to manage different impact risks.'],
  ], [s.debris, standard('§10')]),
  lesson({
    id: 'meteoroid-and-debris-flux', title: 'Meteoroid and debris flux', summary: 'Use a flux model to estimate the probability of at least one impact.',
    prerequisites: ['debris-introduction'],
    concepts: [
      ['Read the size cut and orbit', 'Environmental flux models describe particles meeting a specified size, speed or direction condition at a location. The European Space Agency’s Meteoroid and Space Debris Terrestrial Environment Reference (MASTER) and the National Aeronautics and Space Administration’s Orbital Debris Engineering Model (ORDEM) support statistical exposure estimates. Trackable conjunctions need a different analysis based on orbit data.'],
      ['Turn an expected count into a probability', 'For independent impacts with constant rate, the mean count is $\\bar{N}=FAt$ and the probability of at least one is $1-e^{-\\bar{N}}$. Here $F$ is flux per m² per year, $A$ is effective area in m², $t$ is duration in years and $\\bar{N}$ is the expected number of impacts. The constant $e$ is approximately 2.718. At small expected count, probability is approximately the count.'],
      ['Preserve direction and model scope', 'Relative encounter speeds and directions depend on the populations and orbit. A surface’s projected area changes with orientation. A nominal flux from one orbit, size cut or direction model cannot represent all hardware vulnerabilities.'],
    ],
    example: ['A low-probability exposure', 'Synthetic input. For 0.002/(m² year), 0.90 m² and 3 years, the mean count is 0.0054. The chance of at least one is $1-e^{-0.0054}=0.00539$, or 0.539%. This counts impacts from the stated population.'],
    practice: [['At fixed flux and area, what is the new expected count if exposure grows from three to six years in the example?', 'The duration doubles. The new mean count is $2\\times0.0054=0.0108$.']],
    check: ['What is the probability of at least one impact if the expected count is 1?', ['About 37%', 'About 63%', 'Exactly 100%'], 1, 'The model gives one minus the probability of no impacts, or one minus exp(−1).'],
    sources: [s.master, s.ordem, standard('§10.2')], equationNotation: { '\\bar{N}': 'Expected impact count, dimensionless.', F: 'Particle flux per square metre per year.', A: 'Effective area in square metres.', t: 'Exposure duration in years.', e: 'Base of the natural logarithm.' },
  }),
  lesson({
    id: 'impact-protection-and-debris-mitigation', title: 'Impact protection and debris mitigation', summary: 'Relate encounter energy to test conditions and distinguish protection from prevention.',
    prerequisites: ['meteoroid-and-debris-flux'], figure: true,
    concepts: [
      ['Calculate energy for a stated encounter', 'Impact energy is half the mass times the square of relative speed. At fixed material density, a sphere’s mass scales with diameter cubed. Energy helps compare cases. Penetration also depends on angle, projectile properties and the target structure.'],
      ['Spread an impact before it reaches a wall', 'A Whipple shield uses a thin outer bumper separated from a rear wall. At hypervelocity, the bumper can break the projectile into a spreading cloud. The rear wall must withstand that cloud. A ballistic limit describes the projectile conditions the tested construction can withstand.'],
      ['Reduce risk through the mission life', 'Conjunction screening and manoeuvres address tracked encounters with suitable warning. Avoiding fragment release and passivating a retired spacecraft, for example by removing stored energy, help reduce future debris. Disposal rules depend on mission and authorisation. Kittiwake uses its own synthetic five-year post-mission requirement.'],
    ],
    example: ['A small aluminium particle in a test scenario', 'Physics estimate. A 1 mm sphere at 2,700 kg/m³ has volume 5.24 × 10⁻¹⁰ m³ and mass 1.41 × 10⁻⁶ kg. At 10 km/s, half the mass times speed squared is about 71 J. Use a test or validated ballistic limit to infer wall damage.'],
    practice: [['How does energy change if diameter doubles at fixed speed and material?', 'Mass scales with diameter cubed. Doubling diameter multiplies mass and energy by eight.']],
    check: ['Which action directly limits the chance that retired hardware later fragments?', ['Increasing the number of dose monitors', 'Thickening an optical baffle', 'Removing stored energy during passivation'], 2, 'Passivation reduces energy available for a battery, tank or other component to cause a breakup.'],
    sources: [s.debris, s.ordem, standard('§10')],
  }),
];
