import { introduction, lesson } from './lesson.js';
import { sources as s, standard } from './sources.js';

export const orientation = [
  introduction('space-environment-introduction', 'What does a spacecraft meet after launch?', 'Follow an environmental change from its source to a spacecraft decision.', [
    ['Meet Kittiwake', 'A camera in orbit starts losing height. Would it fare better higher up? Kittiwake is a fictional 150 kg satellite. It samples the thin air above Earth and takes pictures in ultraviolet light, beyond the violet end of the colours we see.\n\nOrbit A is 450 km above Earth. Its inclination, the tilt of the orbit to the equator, is 51.6°. Orbit B is 700 km up and near polar. That means it passes close to both poles. The team would sample air 250 km higher in B.', 'kite-orbits'],
    ['Follow the change', 'The space environment includes sunlight, gas, charged particles, magnetic fields and bits of rock or debris. Space weather describes how the Sun and Earth’s response change these conditions.\n\nWhen the upper air absorbs more energy from sunlight, it heats up and expands. More gas can then reach the height of the satellite. Collisions with that gas cause drag, a force opposing the satellite’s motion through the gas. Drag takes energy from the orbit, so the satellite loses height.\n\nDensity means mass per unit volume. In a model of moderate solar activity, a cubic metre of air holds about 35 times as much mass at A as at B. The lower orbit gives Kittiwake more gas to sample. The higher orbit usually gives it more time before it falls back.', 'kite-path'],
    ['Keep a record of what you know', 'The extra heating is the driver, the change that starts the sequence. The denser air is the environment Kittiwake meets. The extra drag is an effect. The team needs to compare measurements with predictions before deciding whether the extra time in orbit is worth giving up the denser samples.'],
  ], [s.drag, s.pymsis, standard('§§1, 6–11')]),
  lesson({
    id: 'drivers-environments-and-effects', title: 'Drivers, environments and effects', summary: 'Trace a change from the Sun to a detector and work out how many particles reach each square centimetre.',
    prerequisites: ['space-environment-introduction'],
    concepts: [
      ['Follow four paths from the Sun', 'How much rain collects when a heavy shower turns to drizzle? It depends on how hard it rains and how long each spell lasts. Kittiwake’s team faces the same question when a burst of particles reaches a detector. First they need to know what arrived.\n\nLight can heat the upper air. The solar wind, a stream of electrically charged particles, pushes against Earth’s magnetic field. The wind also carries a magnetic field from the Sun. A change in its direction can let more energy enter the region around Earth. Some fast particles can race ahead of the wind and leave energy in a circuit.\n\nAt about 300,000 km per second, light covers the roughly 149.6 million km to Earth in 499 seconds. A cloud of gas from the same eruption can take days.', 'solar-paths'],
      ['Count particles crossing a surface', 'Imagine marking out one square centimetre (cm²) on a detector. Particle flux tells us how many particles cross that area each second. Fluence tells us how many have crossed per square centimetre since we started counting.\n\nAt 200 particles per cm² per second, 30 seconds gives 6,000 particles per cm². Write the steady flux as $\\phi$, the time in seconds as $t$ and the fluence as $\\Phi$. Then $\\Phi=\\phi t$. On a graph of flux against time, the width of each rectangle is the duration and its height is the rate. Add their areas when the rate changes.', 'flux-stairs'],
      ['Describe energy per particle', 'Two detectors can receive the same number of particles but very different amounts of energy. One electronvolt (eV) is the energy an electron gains when a voltage of one volt accelerates it. One eV equals $1.602176634\\times10^{-19}$ joules. Whether a particle reaches a circuit also depends on its type, its energy and the material in the way.'],
    ],
    example: ['Two spells of particles', 'In this example the first 30 seconds give 200 × 30 = 6,000 particles/cm². The flux then drops to 50 particles per cm² per second for 60 seconds. That adds 50 × 60 = 3,000 particles/cm². The detector receives 9,000 particles/cm² in all. The first spell accounts for two thirds of the total.'],
    lab: 'particle-exposure', labPrompt: 'Double the weaker spell from 60 to 120 seconds. Compare the two shaded areas and read the new total. Then try zero seconds.',
    practice: [['A flat detector receives 80 particles/(cm² s) for 45 s. What fluence reaches it?', 'The flux stays at 80 particles per square centimetre per second. Multiply by 45 seconds to get 3,600 particles/cm².']],
    check: ['Which quantity describes exposure accumulated per unit area?', ['Particle energy', 'Instantaneous flux', 'Particle fluence'], 2, 'Fluence adds the flux over the exposure time.'],
    sources: [s.wind, s.cme, s.sep, standard('§9.1')], equationNotation: { '\\phi': 'Particle flux in particles per square centimetre per second.', '\\Phi': 'Particle fluence in particles per square centimetre.', t: 'Exposure time in seconds.' },
  }),
  lesson({
    id: 'observations-models-and-decisions', title: 'Observations, models and decisions', summary: 'Label evidence so a team can reproduce an environmental estimate and its decision.',
    prerequisites: ['drivers-environments-and-effects'],
    concepts: [
      ['Put the time and place on the reading', 'A weather forecast and your thermometer disagree. Did they describe the same place and time? Start with the same check when Kittiwake measures air density. An observation is a reading from an instrument. Record where and when it was taken, its units and how the instrument was checked against a known value. That check is called calibration.\n\nHere is a synthetic example, with numbers invented for practice. At noon, 450 km above the equator, the sensor reports 4 trillionths of a kilogram per cubic metre. A model gives 3 for the same pass in the same units. Each step on the scale below is one trillionth, or 10⁻¹² kg/m³.', 'density-point'],
      ['Ask what supports the estimate', 'Empirical means fitted to observations. An empirical model uses patterns in earlier readings to estimate conditions elsewhere. A physics estimate starts from a physical law, for example how gravity bends the path of a satellite. Record the model version, inputs, assumptions and range of conditions where it has been tested.\n\nDivide the reading by the estimate to compare them. A ratio of 1 means they agree. Here 4 ÷ 3 is about 1.33, so the reading is about 33% higher. To see whether the model usually gives low estimates, compare many passes and check the instrument for errors too.', 'ratio-check'],
      ['Write the choice on its own line', 'A margin is extra allowance for uncertainty. The team might decide to design for twice the predicted density so the spacecraft can cope with more drag. Record who chose that factor and why. The decision leaves both the reading and the prediction unchanged.'],
    ],
    example: ['Three numbers for one pass', 'In the example, the sensor reads 4 × 10⁻¹² kg/m³ and the model predicts 3 × 10⁻¹² kg/m³. Their difference is +1 × 10⁻¹² kg/m³. The team doubles the prediction, giving 2 × 3 × 10⁻¹² = 6 × 10⁻¹² kg/m³ for design. A different choice of margin would change only the last number.'],
    practice: [['A model gives an orbit life of 4 years. The team sets a 5-year disposal limit. How should the team label the 5-year value?', 'Label it as a requirement or decision threshold. The four-year value is the model result and needs its inputs and uncertainty.']],
    check: ['What information makes a model estimate reproducible?', ['Version, input values and assumptions', 'Decision threshold and responsible team', 'Instrument name and calibration date'], 0, 'Another analyst needs to run the same model under the same conditions.'],
    sources: [standard('§§7.2, 9.3 and 10.2')],
  }),
];

export const solarActivity = [
  introduction('solar-activity-introduction', 'Why does the Sun’s output change?', 'Distinguish the Sun’s steady light, changing spectrum and sudden bursts.', [
    ['Look at the visible surface', 'The photosphere is the thin layer that emits most of the visible sunlight we see. Dark patches called sunspots mark places where strong magnetic fields hinder the flow of heat to the surface.'],
    ['Look above it', 'The corona is the Sun’s hot outer atmosphere. It is faint in visible light and easy to see with instruments sensitive to shorter wavelengths. Magnetic activity can change these wavelengths strongly while total sunlight changes by a small fraction.'],
    ['Watch two clocks', 'Sunspot populations rise and fall over roughly a decade. A flare, a sudden release of energy in the solar atmosphere, can change the X-ray signal over minutes. Kittiwake’s power, drag and communications analyses need different parts of that story.'],
  ], [s.sun, s.cycle]),
  lesson({
    id: 'solar-structure-and-radiation', title: 'Solar structure and radiant output', summary: 'Relate solar layers and wavelength bands to spacecraft power and upper-atmosphere heating.',
    prerequisites: ['solar-activity-introduction'], figure: true,
    concepts: [
      ['Trace energy outward', 'Fusion releases energy in the core. Radiation transports it through the radiative zone. Rising and sinking material transports it through the convection zone. Outside the visible photosphere lie the chromosphere and hot corona. Observations at different wavelengths can show different layers.'],
      ['Spread the same power across a bigger sphere', 'Total solar irradiance is incoming solar power per square metre of surface facing the Sun, summed over wavelengths. At distance $d$ in astronomical units (one astronomical unit is about 150 million km), a steady Sun gives $S=S_1/d^2$. Both $S$ and the reference $S_1=1361$ W/m² at one astronomical unit are irradiances.'],
      ['Use the wavelength the effect responds to', 'A solar array responds to part of the incident spectrum. Extreme ultraviolet (EUV) light deposits energy in the upper atmosphere, where it causes heating and ionisation. The short-wavelength bands can vary far more in percentage terms than the total.'],
    ],
    example: ['Illumination at 1.5 astronomical units', 'Physics estimate. With the 1361 W/m² reference, divide by $1.5^2=2.25$ to get about 605 W/m². A surface tilted to the beam intercepts less power per square metre.'],
    practice: [['What total irradiance does the same reference predict at 2 astronomical units?', 'Divide 1361 W/m² by four. The result is 340 W/m² to three significant figures.']],
    check: ['Which measurement is more directly related to energy deposited by short-wavelength sunlight in the thermosphere?', ['Solar-array electrical output', 'Extreme-ultraviolet irradiance', 'Total visible irradiance'], 1, 'Extreme-ultraviolet photons are absorbed and ionise the upper atmosphere.'],
    sources: [s.sun, standard('§6 and Table 6-2')], equationNotation: { S: 'Total solar irradiance at distance d in watts per square metre.', S_1: 'Reference total irradiance at one astronomical unit in watts per square metre.', d: 'Distance from the Sun in astronomical units.' },
  }),
  lesson({
    id: 'sunspots-and-the-solar-cycle', title: 'Sunspots, magnetic activity and the solar cycle', summary: 'Use a solar activity proxy while keeping its meaning and limits visible.',
    prerequisites: ['solar-structure-and-radiation'], figure: true,
    concepts: [
      ['Read a changing population', 'The sunspot number combines counts of individual spots and groups. It rises and falls on a cycle of about 11 years. The Sun’s global magnetic polarity reverses around each maximum, so returning to the original polarity takes roughly two cycles, or 22 years. The cycles vary in shape, length and strength.'],
      ['Turn a radio measurement into a model input', 'F10.7 is measured solar radio flux density at wavelength 10.7 cm, around 2800 MHz. One solar flux unit (sfu) is 10⁻²² W/(m² Hz). The radio signal correlates with activity at wavelengths that heat the thermosphere, so density models use it as a proxy.'],
      ['Keep today and the background separate', 'An 81-day mean smooths short-lived changes. A large daily value alongside a lower running mean can flag a short excursion. A high mean suggests sustained activity. Neither fixes the future timing or size of a storm.'],
    ],
    example: ['Convert a model input', 'Synthetic input. The daily value is 150 sfu and the 81-day mean is 120 sfu. The daily flux density is $150\\times10^{-22}=1.50\\times10^{-20}$ W/(m² Hz). Supply both values if the model accepts both.'],
    practice: [['A daily reading is 190 sfu and its 81-day mean is 125 sfu. How far above the mean is today’s value?', '$190-125=65$ sfu, or $6.5\\times10^{-21}$ W/(m² Hz). The difference describes radio flux density.']],
    check: ['What role does F10.7 play in a density model?', ['It predicts when a solar eruption will occur', 'It measures the local mass density directly', 'It supplies a proxy for solar activity'], 2, 'The observed 10.7 cm radio signal traces activity that affects heating.'],
    sources: [s.f107, s.cycle, standard('§6.1 and Annex A')],
  }),
  lesson({
    id: 'flares-and-radio-blackouts', title: 'Solar flares and radio blackouts', summary: 'Convert a GOES X-ray reading to a flare class and interpret the radio impact.',
    prerequisites: ['solar-structure-and-radiation'], figure: true,
    concepts: [
      ['Light arrives first', 'A solar flare rapidly releases energy from the Sun’s magnetic field. Its light crosses the Sun–Earth distance in about 8 minutes. The Geostationary Operational Environmental Satellites (GOES) measure the peak X-ray irradiance in the 0.1–0.8 nm band used for flare classes.'],
      ['Read the letter and multiplier together', 'The A, B, C, M and X classes begin at 10⁻⁸, 10⁻⁷, 10⁻⁶, 10⁻⁵ and 10⁻⁴ W/m², respectively. M5 is five times the M1 threshold. The National Oceanic and Atmospheric Administration (NOAA) radio blackout scale R1 to R5 starts at M1, M5, X1, X10 and X20.'],
      ['Find the affected radio path', 'Extra X-rays ionise the lower dayside ionosphere, the region of the upper atmosphere with free electrons and ions. In the lower D region, collisions help those electrons absorb high-frequency (HF) radio waves. Identify frequency and whether the path crosses the sunlit side before acting on a scale level.'],
    ],
    example: ['A dayside HF link during an M5 flare', 'Synthetic irradiance. A peak of $5\\times10^{-5}$ W/m² divided by $10^{-5}$ W/m² gives 5 in the M band. The flare is M5 and reaches the R2 threshold. The team would check a dayside HF path for loss of signal and use its local link evidence.'],
    practice: [['A peak reaches 2 × 10⁻⁴ W/m² in the GOES class band. What is its flare class?', 'Divide by the X-class base of $10^{-4}$ W/m². The multiplier is 2, so the flare is X2.']],
    check: ['A flare reaches X1. Which impact does R3 describe?', ['Dayside radio absorption linked to X-rays', 'Disturbance of Earth’s magnetic field', 'Exposure to fast particles from the Sun'], 0, 'R3 describes radio effects on the sunlit side based on the flare’s peak X-ray irradiance.'],
    sources: [s.xray, s.scales],
  }),
];

export const solarWind = [
  introduction('solar-wind-introduction', 'What fills the space between the Sun and Earth?', 'Separate the steady flow from passing disturbances and the particles that outrun them.', [
    ['An expanding atmosphere', 'The solar wind is a continual outflow of electrons and ions from the Sun. It carries the interplanetary magnetic field, the solar field stretched through the space between planets. Its speed, density and field direction change as different streams pass Earth.'],
    ['Several signals from one event', 'A coronal mass ejection is a large cloud of magnetised solar material. It takes time to travel. Light from an associated flare arrives first, and some energetic particles can arrive before the cloud. Separate reports on these signals help Kittiwake work out what environment could change next.'],
  ], [s.wind, s.cme, s.sep]),
  lesson({
    id: 'solar-wind-and-imf', title: 'The solar wind and interplanetary magnetic field', summary: 'Compute solar-wind pressure and distinguish it from magnetic direction.',
    prerequisites: ['solar-wind-introduction'], figure: true,
    concepts: [
      ['Use the flow that arrives at Earth', 'Slow solar wind often travels near 400 km/s. Fast streams from coronal holes can travel around 500–800 km/s. A fast stream can catch up with slow wind and compress it. When the compression pattern turns around with the Sun, it is called a co-rotating interaction region.'],
      ['Count momentum arriving per second', 'The dynamic pressure is momentum flow per unit area. For proton number density $n$ in m⁻³, proton mass $m_p$ in kg and speed $v$ in m/s, the proton-only estimate is $P_{dyn}=nm_pv^2$ in pascals. One cm⁻³ is $10^6$ m⁻³. A nanopascal (nPa) is $10^{-9}$ Pa.'],
      ['Track the field direction separately', 'The Sun turns while the wind moves outward. Successive parts of a magnetic field line leave from different longitudes, giving a spiral pattern called the Parker spiral. Near Earth, the north–south component of the interplanetary magnetic field (IMF) helps determine how readily the wind transfers energy to Earth’s magnetic environment.'],
    ],
    example: ['Quiet-wind pressure', 'Synthetic inputs. At 5 protons/cm³ and 400 km/s, substitute $5\\times10^6$ m⁻³, $1.67\\times10^{-27}$ kg and $4.0\\times10^5$ m/s. The product is $1.34\\times10^{-9}$ Pa, or 1.34 nPa.'],
    practice: [['What pressure follows if speed doubles to 800 km/s while density stays at 5 protons/cm³?', 'The square of speed gives a factor of four. The pressure is approximately $4\\times1.34=5.36$ nPa.']],
    check: ['If density doubles and speed halves, what happens to dynamic pressure?', ['It stays the same', 'It falls to one half', 'It rises by a factor of two'], 1, 'The density factor is two and the squared speed factor is one quarter.'],
    sources: [s.wind, standard('§8.2.6 and Table 8-2')], equationNotation: { 'P_{dyn}': 'Solar-wind dynamic pressure in pascals.', n: 'Proton number density in particles per cubic metre.', m_p: 'Proton mass in kilograms.', v: 'Bulk solar-wind speed in metres per second.' },
  }),
  lesson({
    id: 'coronal-mass-ejections', title: 'Coronal mass ejections and their arrival', summary: 'Estimate a cloud’s travel time and identify what arrival alone leaves uncertain.',
    prerequisites: ['solar-wind-and-imf'], figure: true,
    concepts: [
      ['Recognise the cloud and the material ahead', 'A coronal mass ejection (CME) carries plasma and magnetic field into the solar wind. A sufficiently fast CME can drive a shock. Compressed material between shock and ejecta is the sheath. An ejecta with characteristic organised magnetic field and plasma properties can be called a magnetic cloud.'],
      ['Estimate the time from distance over speed', 'A constant-speed estimate divides travel distance by speed and assumes the cloud is Earth-directed. The actual speed can change in the background wind. An image shows motion projected onto the image plane, so the outward speed and direction are uncertain.'],
      ['Wait for evidence about the magnetic field', 'A fast cloud can exert strong pressure. The north–south field component, written Bz in an Earth-oriented coordinate system, helps determine energy transfer. A prolonged southward field favours coupling. Its sign can change as the sheath and ejecta pass.'],
    ],
    example: ['A first arrival window', 'Physics estimate. At 1,000 km/s the 149.6 million km trip takes 149,600 s, or 41.6 h. With speeds of 800–1,200 km/s the same calculation gives roughly 35–52 h. A team can prepare for the interval and revise it as observations arrive.'],
    practice: [['How long would an Earth-directed cloud take at constant 600 km/s over 149.6 million km?', '$149{,}600{,}000\\text{ km}/600\\text{ km/s}=249{,}333\\text{ s}$. Divide by 3,600 s/h to get 69.3 h.']],
    check: ['What extra evidence helps estimate how strongly an arriving cloud couples to Earth’s magnetic field?', ['The visible diameter of the photosphere', 'The flare’s peak X-ray class alone', 'The direction and duration of its field'], 2, 'The field orientation and how long it lasts help determine coupling.'],
    sources: [s.cme, s.storm, s.riley],
  }),
  lesson({
    id: 'energetic-particles-and-cosmic-rays', title: 'Solar energetic particles and galactic cosmic rays', summary: 'Distinguish transient proton events from the persistent cosmic-ray background.',
    prerequisites: ['coronal-mass-ejections'], figure: true,
    concepts: [
      ['Watch the event population', 'Solar energetic particles (SEPs) include protons, electrons and heavier ions. They can be accelerated near a flare and at shocks driven by an ejection. A magnetic connection to the source affects when particles reach Earth. At Earth, high-latitude orbits can give particles greater access to the spacecraft.'],
      ['Read the proton threshold with its energy band', 'The National Oceanic and Atmospheric Administration (NOAA) solar radiation storm scale, S1 through S5, counts protons with energies of at least 10 megaelectronvolts (MeV). One MeV is one million electronvolts. The scale uses the flux of those protons, measured in proton flux units (pfu). One pfu is one proton per cm² per second per steradian, a unit of solid angle. That is 10,000 protons per m² per second per steradian. The five lower boundaries are 10, 100, 1,000, 10,000 and 100,000 pfu.'],
      ['Keep the background spectrum in the analysis', 'Galactic cosmic rays (GCRs) are energetic particles arriving from outside the solar system, mostly protons with helium and heavier nuclei. Changes in the solar wind and its magnetic field modulate their intensity, often reducing it near solar maximum. Earth’s field also screens particles according to their momentum per charge and access direction.'],
    ],
    example: ['Classify a synthetic proton reading', 'A reading of 420 pfu above 10 MeV exceeds the 100 pfu S2 threshold and stays below 1,000 pfu. It qualifies as S2 for this exercise. To estimate electronics effects, the analyst still needs the particle spectrum, exposure geometry and part response.'],
    practice: [['A sensor reports 1,200 pfu for protons above 10 MeV. What is the highest NOAA S threshold reached?', 'It passes 1,000 pfu for S3 and remains below 10,000 pfu for S4.']],
    check: ['Which population provides a persistent, highly penetrating background even between solar eruptions?', ['Galactic cosmic rays', 'Shocked solar-wind plasma', 'Solar energetic particle bursts'], 0, 'Galactic cosmic rays arrive from outside the solar system and remain a background between events.'],
    sources: [s.sep, s.scales, s.gcr, standard('§9.1.2')],
  }),
];
