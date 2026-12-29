import { introduction, lesson } from './lesson.js';
import { sources as s, standard } from './sources.js';

export const forecasting = [
  introduction('forecasting-introduction', 'How far ahead can we see a storm?', 'Follow the observing chain from the Sun, past an upstream monitor, to Earth.', [
    ['Look toward the Sun', 'Which forecast should you trust as a storm gets closer? Solar images can reveal eruptions early. They give clues about direction and speed. As an eruption travels, its position, speed and field can change. The first forecast often gives a window of arrival times. A forecast window is a range of possible arrival times. For example, a constant speed between 800 and 1200 km/s gives about 34.6 to 51.9 hours to Earth.', 'solar-window'],
    ['Watch just upstream', 'A monitor near the Sun–Earth first Lagrange point (L1) samples passing wind and magnetic field before the disturbance reaches Earth. It can refine the near-term outlook. This short warning comes later than the image-based estimate. At 800 km/s the final 1.5 million km take 1875 seconds.', 'upstream-window'],
    ['Keep the update time', 'Ground and near-Earth sensors show what actually arrived and how the environment responded. Kittiwake uses repeated updates, each with a timestamp, a forecast window and a local reason to change its plan.'],
  ], [s.enlil, standard('§8.2.6')], true),
  lesson({
    id: 'space-weather-observing-system', title: 'The space weather observing system', summary: 'Pick the instrument that answers a question and estimate the lead from upstream sampling.',
    prerequisites: ['forecasting-introduction', 'coronal-mass-ejections'],
    lab: 'lead-time', labPrompt: 'Set speed to 400 km/s, then double it. At 800 km/s allow 40 minutes for processing. How much warning remains?',
    concepts: [
      ['Match instrument to quantity', 'How much warning remains when an upstream sensor sees a change? A coronagraph blocks the bright solar disc so it can see the faint surrounding corona. Sequences help estimate ejection speed and direction. Geostationary Operational Environmental Satellites (GOES) monitor X-rays and particles near Earth. Ground magnetometers measure magnetic disturbances that contribute to indices. At a projected speed of 800 km/s a front moves 800 × 3600 = 2.88 million km across the image in an hour.', 'corona-view'],
      ['Use a local sample of the oncoming flow', 'A monitor near the Sun–Earth first Lagrange point (L1) measures density, speed and field in the solar wind about 1.5 million km sunward of Earth. Lead time is distance divided by speed, before processing delays and errors from the shape and orientation of the passing front. The crossing takes 62.5 minutes at 400 km/s or 31.25 minutes at 800 km/s. Ten minutes of processing leave 21.25 minutes in the faster case.', 'monitor-lead'],
      ['Add a different view', 'An observing position near the fifth Lagrange point (L5), such as the one planned for the European Space Agency’s Vigil mission, sees the Sun from an angle relative to the Sun–Earth line. A view from the side can help resolve the projected motion seen from Earth. L5 trails Earth by a sixth of an orbit, or 60°.', 'side-view'],
    ],
    example: ['An upstream shock in fast wind', 'Physics estimate. At 800 km/s, divide 1.5 million km by 800 km/s to get 1,875 s, or 31.25 min. Treat this as the interval available before accounting for processing, distribution and timing errors.'],
    practice: [['How much nominal warning is available at 400 km/s over the same distance?', 'Divide 1.5 million km by 400 km/s to get 3,750 s, or 62.5 min.']],
    check: ['Which instrument supplies the local upstream north–south magnetic field?', ['An Earth-based magnetometer alone', 'A coronagraph measuring a bright front', 'A magnetometer aboard an upstream solar-wind monitor'], 2, 'An upstream magnetometer samples the field in the passing wind.'],
    sources: [s.xray, s.enlil, s.vigil, standard('§8.2.6')],
  }),
  lesson({
    id: 'forecast-models-and-skill', title: 'Forecast models and their skill', summary: 'Measure timing error on matched events and interpret a forecast window.',
    prerequisites: ['space-weather-observing-system'], minutes: 20,
    lab: 'uncertainty', mode: 'arrival', labPrompt: 'Keep the speed centre at 900 km/s. Set the spread to zero, then to 200 km/s. Compare the 10th–90th percentile range and the fraction arriving before 48 hours.',
    concepts: [
      ['Choose a model for the available evidence', 'Can early and late forecasts average out and still be poor? An empirical timing model fits travel times or uses a parameterised speed change. A numerical heliosphere model such as Wang–Sheeley–Arge–Enlil (WSA–Enlil) simulates wind and disturbances on a grid after specifying background conditions and eruption inputs. Both can have timing and hit-or-miss errors. At 900 km/s the constant-speed model gives 46.17 hours to Earth. Subtract this from a 48-hour deadline to find the gap of 1.83 hours.', 'arrival-band'],
      ['Compare with an observed arrival time', 'Define the signed time error as predicted time minus observed time. A forecast at hour 40 for an arrival at hour 48 has an error of −8 hours. Negative means early. Bias is the mean signed error. Mean absolute error (MAE) averages the magnitudes. Misses and false alarms require separate counts because they have no matched timing pair. An ensemble spread describes variation across runs, and observed errors test its calibration. In the lab, 160 runs use the same sequence of random draws when the seed stays fixed. With seed 2026 and a speed spread of 200 km/s, the middle 80% span about 35.5 to 62.8 hours. Of the 160 arrivals, 93 beat hour 48.', 'signed-errors'],
      ['Read the issuer’s terms before acting', 'A watch can give time to prepare for possible conditions. A warning describes hazardous conditions expected soon, and an alert can report an observed threshold. Check the issuing product, validity window and local trigger before changing an operation.'],
    ],
    example: ['Two timed arrivals', 'Synthetic verification record. Errors are −8 h and +12 h. Bias is (−8 + 12)/2 = +2 h, while MAE is (8 + 12)/2 = 10 h. The small bias hides larger individual errors. Riley and colleagues report errors on the order of hours to tens of hours for evaluated forecasting systems.'],
    practice: [['Three event time errors are −6 h, 0 h and +9 h. What is the mean absolute error?', 'Take magnitudes, then average. $(6+0+9)/3=5$ h.']],
    check: ['What should be added when a forecast sometimes predicts arrivals that never occur?', ['A separate false-alarm count', 'A higher mean arrival speed', 'A zero timing error for each false alarm'], 0, 'False alarms have no matching observed arrival time and need their own tally.'],
    sources: [s.enlil, s.riley, s.scales],
  }),
  lesson({
    id: 'environmental-uncertainty-and-margins', title: 'Environmental uncertainty, ensembles and margins', summary: 'Propagate uncertain inputs and interpret an exceedance fraction under the stated model.',
    prerequisites: ['forecast-models-and-skill', 'drag-and-orbital-decay'], minutes: 20,
    lab: 'uncertainty', mode: 'lifetime', labPrompt: 'Keep seed 2026 and compare 450 km with 700 km at eight years. Lower the threshold to five years and compare the fraction above it.',
    concepts: [
      ['Name what can vary', 'Do repeated simulations tell you how often the real vehicle will fail? Solar activity, density, attitude and model error can all affect lifetime. Give uncertain inputs ranges or distributions justified by the decision. For independent small errors in an additive estimate, variances add. Shared drivers can make errors move together, so check dependence before treating inputs as independent.'],
      ['Carry variability through the model', 'A sampled input is one value drawn under our assumptions. It need not describe how often a condition occurs in reality. Monte Carlo propagation reruns a model with sampled inputs. Sort the outputs to find percentiles. A 90th percentile is a value near or below which 90% of the sample falls. A 10th–90th percentile interval covers the middle 80% of the model sample. A fixed seed lets you repeat the random sequence. With 200 runs, the middle 80% contains 160. The lab instead uses 160 runs in total.', 'sample-range'],
      ['Convert the spread to a question the team can act on', 'Count samples above the chosen threshold and divide by the sample size. This exceedance fraction is conditional on the input distributions and model. Finite samples, model error and a capped simulation horizon all affect how to report it. A separate design margin protects against assumptions the ensemble misses. In the lab with seed 2026, 7 of 160 runs from 450 km exceed eight years. All 160 from 700 km exceed it. Of those, 64 have yet to finish when the calculation stops at 100 years.', 'sample-cut'],
    ],
    example: ['A conditional disposal screen', 'Synthetic ensemble. Out of 200 lifetime runs, 30 exceed the eight-year launch-to-end screen for a three-year mission and five-year disposal allowance. The sample exceedance fraction is 30/200 = 15%. Re-run from the predicted mission-end state if the spacecraft changes configuration there.'],
    practice: [['In a 300-member arrival ensemble, 225 cases arrive strictly before the threshold. What fraction does the model report?', 'Divide 225 by 300 to get 0.75, or 75% under the sampled model.']],
    check: ['What does a narrow ensemble interval show by itself?', ['That the true environment falls inside it 80% of the time', 'That the simulated outputs cluster under the chosen inputs', 'That systematic model error has been removed'], 1, 'Narrow spread describes the ensemble under its assumptions. Calibration requires comparisons with observations.'],
    sources: [s.riley, s.pymsis, standard('§§7.2 and 9.3')],
  }),
];

export const qualification = [
  introduction('qualification-introduction', 'How do we show a design will survive?', 'Translate environmental conditions into evidence a project can review.', [
    ['Write the conditions first', 'An environment specification states what the spacecraft must withstand, for how long and in which configurations. The environment can change between early operations, science, eclipses and disposal. A requirement links an exposure to hardware performance.'],
    ['Ask what evidence closes the requirement', 'Qualification shows that a design withstands specified conditions. Tests, analyses and relevant flight history can contribute. Each item names the configuration, conditions, limits and performance checked. The aim is to trace each claim to evidence.'],
  ], [standard('§§1 and 5–11'), s.test]),
  lesson({
    id: 'environments-across-orbital-regimes', title: 'Environments across orbital regimes', summary: 'Compare exposure by time spent in each environment and choose qualification priorities.',
    prerequisites: ['qualification-introduction', 'radiation-belts-and-the-south-atlantic-anomaly', 'spacecraft-charging'], minutes: 20, figure: true,
    lab: 'exposure', mode: 'regimes', labPrompt: 'Compare Kittiwake’s two options, then medium and geostationary cases. Identify one priority that drops and a different one that rises.',
    relevance: 'Review [orbit regimes](#course/orbital-mechanics-space-systems/orbit-regimes) for the geometry behind these examples.',
    concepts: [
      ['Compare low and distant orbits', 'Low Earth orbit (LEO) can encounter drag, atomic oxygen, debris, trapped protons and thermal cycling. Polar LEO also gives solar energetic particles access along high-latitude field lines. A navigation orbit in medium Earth orbit (MEO) can spend long periods among outer-belt electrons. Geostationary orbit (GEO) can encounter surface charging, penetrating electrons and a moving magnetopause.'],
      ['Follow altitude and inclination through time', 'A highly elliptical orbit (HEO) can cross several plasma and radiation regions on every orbit. Duration near high altitude can dominate some effects. A low perigee, the closest point to Earth, can dominate drag. Near one astronomical unit in interplanetary space, solar particles and galactic cosmic rays remain major sources.'],
      ['Choose a test priority from the dominant exposure', 'Screen with a qualitative comparison, then evaluate the actual trajectory, spectrum, exposure time and material. A move away from the atmosphere can lower drag and surface erosion while increasing electron exposure or changing the debris population.'],
    ],
    example: ['Transfer a science payload', 'Synthetic trade. Moving Kittiwake from 450 km inclined to 700 km near polar reduces the moderate-table neutral density from 1.77 × 10⁻¹² to 5.10 × 10⁻¹⁴ kg/m³. At the same time the teaching dose curve at 2.5 mm gives about 0.267 versus 0.853 krad(Si)/year. Review polar particle access and disposal as separate requirements.'],
    practice: [['A vehicle in a highly elliptical orbit crosses the radiation belts quickly but spends many hours at high altitude. What additional input is needed to compare dose by phase?', 'Estimate particle spectra and time in each phase, then calculate dose through the shielding. Peak flux or altitude alone omits exposure duration.']],
    check: ['Which mechanism is a priority during repeated passages through the outer electron belt?', ['Atomic oxygen recession in dense neutral gas', 'Deep dielectric charging from energetic electrons', 'Increased high-frequency absorption from the D region'], 1, 'Penetrating electrons deposit charge in insulating material.'],
    sources: [standard('§§7–10'), s.charging, s.belts, s.debris],
  }),
  lesson({
    id: 'environment-specification', title: 'Writing an environment specification', summary: 'State phases, model inputs, cases, margins and evidence in a reusable requirement.',
    prerequisites: ['environments-across-orbital-regimes', 'environmental-uncertainty-and-margins'], minutes: 20, figure: true,
    relevance: 'Use [structural loads and safety](#course/mechanical-engineering-materials-science/structural-loads-and-safety) for a refresher on keeping load, allowance and capacity separate.',
    concepts: [
      ['Break the mission into phases', 'Record orbit and duration for insertion, science, abnormal operation and disposal. Include relevant attitude, eclipse, shielding or duty cycle for the hardware. State where in space or on the vehicle a value applies.'],
      ['State the model output and uncertainty basis', 'Name the source, model version and settings. State units and the sampled or bounding case. If you use a percentile, say what population it represents. Give the chosen design margin separately and specify where it is applied.'],
      ['Send an actionable requirement', 'An electronics engineer needs a dose at the part and bias or test conditions. An operations team needs the trigger, its evidence source, the action and a release condition. A disposal analysis needs a forecast of the orbit at mission end and the configuration afterwards.'],
    ],
    example: ['Write one provisional line for the processor', 'Synthetic option B screen. Identify 700 km near-polar orbit, three years, 2.5 mm aluminium-equivalent spot shielding and the course’s synthetic curve. Record the 2.56 krad(Si) estimate and a requirement of at least 5.12 krad(Si) using a factor of two. Request flight transport analysis and a representative part test before closing the requirement.'],
    practice: [['A draft says “design for high radiation”. Which fields make a dose requirement testable?', 'Name the part and material, mission duration and orbit, shielding model, estimated dose and margin basis. State the tolerance, test conditions and functional acceptance limits.']],
    check: ['Which value should be stated separately from a model percentile?', ['The model version used to produce it', 'The design margin chosen by the team', 'The unit of the quantity being modelled'], 1, 'A margin is a decision applied to model evidence. Keep the model provenance and units with the estimate.'],
    sources: [standard('§§7.2, 9.3 and 10.2'), s.test],
  }),
  lesson({
    id: 'environmental-testing-and-evidence', title: 'Environmental testing and evidence', summary: 'Match tests to failure mechanisms and describe the limits of flight heritage.',
    prerequisites: ['environment-specification'], minutes: 20,
    concepts: [
      ['Choose a test for the mechanism', 'A total ionising dose test measures gradual electrical changes under a specified source, dose rate and bias. Single-event tests measure outcomes under specified particles and device states. Thermal vacuum places the hardware in low pressure under hot and cold conditions. Thermal cycling repeats swings to check durability.'],
      ['Describe the specimen and how it fails', 'Charging tests use geometry and representative electrical conditions. Atomic oxygen tests compare materials under a stated fluence and exposure process. A coupon is a small material specimen. A coupon can reveal degradation without testing all paths through the assembled hardware. Define measurements and acceptance criteria before the test.'],
      ['Separate qualification, acceptance and heritage', 'Qualification demonstrates a design can meet its specified conditions. Acceptance checks a flight article for agreed workmanship and performance. Flight heritage carries evidence from a previous mission. Document differences in environment, build, part lot or configuration before borrowing that evidence.'],
    ],
    example: ['Close one optical requirement', 'Synthetic criterion. Expose a representative coating to the stated ultraviolet dose and atomic oxygen fluence. Measure transmittance at the science band before and after. A change from 90% to 87% is 3 percentage points and passes a synthetic 5-point limit. Separate thermal-vacuum and instrument-level tests address other paths.'],
    practice: [['A processor passed a dose test but has no particle-beam upset result. Which requirement remains open?', 'The single-event requirement remains open. The accumulated dose test does not provide upset cross-section or latchup evidence.']],
    check: ['A material coupon survives its test. What still needs assessment for an assembled optical instrument?', ['Whether its pressure gauge has a radiation rating', 'Whether the material’s name appears in the source list', 'Whether assembly geometry and interfaces create additional failure paths'], 2, 'A coupon demonstrates a material response for its test conditions. Interfaces and configuration can change the system response.'],
    sources: [s.test, s.charging, s.radiation, s.ao],
  }),
  lesson({
    id: 'kittiwake-exposure-review', title: 'Review Kittiwake’s exposure', summary: 'Build a conditional orbit recommendation from exposure, margins and evidence gaps.',
    prerequisites: ['environmental-testing-and-evidence', 'atomic-oxygen-and-ultraviolet', 'meteoroid-and-debris-flux'], minutes: 20,
    relevance: 'Further study. [Spacecraft Systems Engineering](#course/spacecraft-systems-engineering/overview) covers vehicle resource and subsystem trades. [Space Mission Operations & Ground Systems](#course/space-mission-operations-ground-systems/overview) covers procedure execution and contact decisions.',
    concepts: [
      ['Start with the science and disposal constraints', 'Kittiwake needs three science years and must end its orbit within five years of mission end. Option A is 450 km at 51.6° and option B is 700 km at about 98.2°. Use mass 150 kg, projected area 0.90 m² and drag coefficient 2.2 for the nominal vehicle. The orbital decay labs use a 150 km stop as a teaching proxy.'],
      ['Combine separate estimates in one trade', 'Compare lifetime, dose through 2.5 mm equivalent aluminium, atomic oxygen and single-event exposure. Treat light, radiation and density as distinct inputs. Flag the estimates that depend on activity, changes to attitude and how the spacecraft reaches disposal configuration.'],
      ['State what could change the recommendation', 'The lower orbit favours science in denser air and easier passive decay after science. A short lifetime in active conditions can require an orbit-hold capability. The higher orbit helps with science duration but can require a dedicated disposal plan and stronger radiation evidence. A credible review makes any such conditions explicit.'],
    ],
    example: ['Screen two orbits using the same frozen cases', 'At 140 solar flux units and geomagnetic ap = 15, the constant-activity model gives about 1.52 years to 150 km from option A and 66.7 years from B. Both synthetic three-year dose screens fit under the 30 krad(Si) rating with a factor of two: about 1.60 and 5.12 krad(Si) required. B is a conditional candidate if the team can demonstrate timely disposal and obtain part-specific radiation evidence. A needs evidence that it can hold its science orbit.'],
    practice: [['For the constant-activity option A example, what new capability could help meet three science years?', 'A means of holding or restoring altitude during science could help. Quantify its performance under high density, then model passive decay from the actual mission-end state.']],
    check: ['Which result most directly blocks an unconditional recommendation of option B?', ['A 66.7-year passive decay screen against a five-year post-mission allowance', 'A nominal dose requirement below the given part rating', 'A lower frozen atomic-oxygen density at the higher orbit'], 0, 'A short post-mission disposal allowance calls for a demonstrated end-of-mission plan. The screen points to a large gap.'],
    sources: [standard('§§7, 9–11'), s.drag, s.ao, s.radiation],
  }),
];
