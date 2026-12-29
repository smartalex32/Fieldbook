import { scoredQuestion } from './lesson.js';

const reviews = {
  'orientation-review': [
    ['drivers-environments-and-effects', 'A constant flux of 30 particles/(cm² s) lasts 2 minutes. What fluence reaches the detector?', ['60 particles/cm²', '1,800 particles/cm²', '3,600 particles/cm²'], 2, 'Convert 2 minutes to 120 seconds and multiply by 30.'],
    ['observations-models-and-decisions', 'A calibrated satellite reports density on one dated pass. What kind of evidence is that?', ['An observation', 'An empirical prediction', 'A design decision'], 0, 'A dated reading with an instrument and calibration is an observation.'],
    ['drivers-environments-and-effects', 'Which quantity has units of joules per particle?', ['Particle flux', 'Particle energy', 'Particle fluence'], 1, 'Energy in electronvolts converts to joules per particle.'],
    ['observations-models-and-decisions', 'A team doubles a model prediction for sizing. What should it call the doubled value?', ['A design allowance', 'A sensor reading', 'A calibrated model output'], 0, 'The chosen factor is a design allowance applied to the estimate.'],
  ],
  'solar-activity-review': [
    ['solar-structure-and-radiation', 'How does total irradiance change from 1 to 3 astronomical units in the steady-Sun model?', ['It falls to one third', 'It falls to one ninth', 'It stays the same'], 1, 'The same power spreads over nine times the area.'],
    ['sunspots-and-the-solar-cycle', 'Why might an 81-day F10.7 mean remain high on a quiet day?', ['It measures the day’s largest X-ray peak', 'It records the strongest solar wind event', 'It smooths the surrounding day-to-day variation'], 2, 'The average reflects sustained activity beyond the daily reading.'],
    ['flares-and-radio-blackouts', 'Which flare class corresponds to 6 × 10⁻⁵ W/m² in the GOES class band?', ['M6', 'C6', 'X6'], 0, 'The measurement is six times the M-class base.'],
    ['flares-and-radio-blackouts', 'Where would you first check for flare-driven high-frequency absorption?', ['At a nightside radio path', 'At a sunlit radio path', 'Inside a spacecraft dielectric'], 1, 'X-rays enhance ionisation in the sunlit lower ionosphere.'],
  ],
  'solar-wind-review': [
    ['solar-wind-and-imf', 'Two winds have the same speed; one has triple the proton density. What is its dynamic pressure relative to the other?', ['One third', 'The same', 'Three times'], 2, 'Dynamic pressure is linear in density at fixed speed.'],
    ['coronal-mass-ejections', 'Why can a bright flare and an Earth-directed cloud produce alerts at different times?', ['Photons arrive before the slower material cloud', 'Photons travel at the bulk wind speed', 'Light travels more slowly than cloud material'], 0, 'The light takes minutes. The ejecta takes hours or days.'],
    ['energetic-particles-and-cosmic-rays', 'What threshold does a synthetic ≥10 MeV flux of 45 pfu exceed?', ['S1', 'S2', 'S3'], 0, 'It exceeds 10 pfu and remains below the S2 threshold of 100.'],
    ['energetic-particles-and-cosmic-rays', 'What effect can stronger solar activity have on the galactic cosmic ray background at Earth?', ['It always removes the background', 'It can reduce the flux through solar modulation', 'It changes the origin from galactic to solar'], 1, 'Changes in the heliosphere can reduce access of galactic cosmic rays.'],
  ],
  'particle-motion-review': [
    ['plasma-fundamentals', 'At the same temperature, which plasma screens a local electric disturbance over the shorter distance?', ['The plasma with higher electron density', 'The plasma with lower electron density', 'Both screen over the same distance'], 0, 'The Debye length drops as the inverse square root of density.'],
    ['gyration-and-pitch-angle', 'What happens to the gyrofrequency if field strength doubles with the same particle energy?', ['It halves', 'It stays constant', 'It doubles'], 2, 'Gyrofrequency is proportional to magnetic field at fixed energy and species.'],
    ['magnetic-mirrors-and-loss-cones', 'Which equatorial pitch angle needs the strongest field to mirror?', ['75°', '45°', '15°'], 2, 'A smaller pitch angle means a smaller squared sine and a larger mirror field.'],
    ['drift-shells-and-trapping', 'Which ordering is typical from fastest to slowest for trapped particles?', ['Drift, bounce, gyration', 'Gyration, bounce, drift', 'Bounce, drift, gyration'], 1, 'Local turning usually takes less time than a bounce or a full drift around Earth.'],
  ],
  'magnetosphere-review': [
    ['magnetosphere-introduction', 'Which region lies between the bow shock and magnetopause?', ['The magnetotail', 'The magnetosheath', 'The ionosphere'], 1, 'The shocked solar wind flows in the magnetosheath before passing the boundary.'],
    ['geomagnetic-dipole-and-l-shells', 'In a centred dipole, where does L = 3 cross the magnetic equator?', ['Three Earth radii from Earth’s centre', 'Three Earth radii above Earth’s surface', 'One Earth radius from Earth’s centre'], 0, 'L identifies the equatorial radius measured from the centre.'],
    ['magnetopause-and-pressure-balance', 'What happens to the pressure-balance standoff when dynamic pressure rises 64-fold?', ['It drops to one eighth', 'It drops to one quarter', 'It drops to one half'], 2, 'The standoff scales as pressure to the minus one sixth.'],
    ['reconnection-and-energy-input', 'Where can flux reconnect on the nightside and return toward the dayside?', ['The magnetotail', 'The solar photosphere', 'The neutral thermosphere'], 0, 'Tail reconnection can return flux that was carried downstream.'],
  ],
  'storms-review': [
    ['geomagnetic-storms-and-indices', 'Which index describes hourly low-latitude magnetic disturbance in nanoteslas?', ['F10.7', 'Planetary Kp', 'Dst'], 2, 'Dst is the disturbance storm time index.'],
    ['geomagnetic-storms-and-indices', 'A pressure pulse raises Dst before strong injection begins. Which effect can explain that early jump?', ['Atomic oxygen erosion', 'Magnetospheric compression', 'A steady rise in trapped cosmic ray fluence'], 1, 'Magnetopause currents can produce a positive pressure contribution.'],
    ['radiation-belts-and-the-south-atlantic-anomaly', 'Which region can bring trapped protons to unusually low altitudes?', ['South Atlantic Anomaly', 'Solar-wind bow shock', 'Upstream L1 point'], 0, 'Within the anomaly, weaker geomagnetic field places some trapped populations at lower altitude.'],
    ['radiation-belts-and-the-south-atlantic-anomaly', 'Which population requires an additional source model beyond a trapped-belt calculation?', ['Outer-belt electrons', 'Inner-belt protons', 'Solar energetic particles'], 2, 'Solar energetic particles arrive from solar events and need their own source representation.'],
  ],
  'upper-atmosphere-review': [
    ['thermosphere-structure-and-scale-height', 'At fixed composition and gravity, what does a higher temperature do to an isothermal scale height?', ['It increases it', 'It leaves it unchanged', 'It decreases it'], 0, 'Scale height is proportional to temperature under the isothermal approximation.'],
    ['thermospheric-variability', 'Why record both the daily and background solar radio flux in a density model?', ['They describe pressure and drag coefficient', 'They capture short and sustained activity', 'They locate the spacecraft in the atmosphere'], 1, 'The day’s activity and the background mean inform different aspects of heating.'],
    ['drag-and-orbital-decay', 'At fixed radius and ballistic coefficient, density triples. What is the effect on instantaneous decay magnitude?', ['It drops to one third', 'It stays the same', 'It triples'], 2, 'The circular decay rate is linear in density at fixed geometry.'],
    ['ionosphere-and-radio-propagation', 'At fixed electron content, frequency rises by a factor of three. How does first-order group path excess change?', ['It falls to one ninth', 'It falls to one third', 'It rises ninefold'], 0, 'The excess scales as the inverse square of frequency.'],
  ],
  'radiation-effects-review': [
    ['fluence-dose-and-shielding', 'What dose in gray corresponds to 3 krad in the same material?', ['0.3 Gy', '3 Gy', '30 Gy'], 2, 'One krad equals 10 gray.'],
    ['total-ionizing-dose-and-displacement-damage', 'Predicted cumulative dose is 8 krad(Si) and the selected factor is 2. What minimum rating follows?', ['16 krad(Si)', '10 krad(Si)', '4 krad(Si)'], 0, 'Multiply the mission prediction by the design factor.'],
    ['single-event-effects', 'If part cross-section doubles in every bin at fixed particle flux, what happens to the predicted rate?', ['It halves', 'It stays the same', 'It doubles'], 2, 'Each bin contribution doubles, so their sum doubles.'],
    ['total-ionizing-dose-and-displacement-damage', 'Which response most directly calls for displacement-damage analysis?', ['A semiconductor detector develops lattice defects', 'A memory bit flips during one particle track', 'An exposed insulating surface acquires charge'], 0, 'Displaced atoms and lattice defects degrade some detectors over an exposure.'],
  ],
  'materials-review': [
    ['spacecraft-charging', 'What changes immediately at eclipse entry in the surface current balance?', ['Leakage permittivity becomes zero', 'Photoelectron emission from sunlight drops', 'Penetrating electrons become neutral'], 1, 'Sunlight no longer drives photoemission in eclipse.'],
    ['vacuum-outgassing-and-contamination', 'Which result measures condensable contamination in a material screen?', ['Total mass loss from the sample', 'Peak temperature of the chamber wall', 'Mass fraction collected on the test surface'], 2, 'Collected volatile condensable material tracks what deposits on the collector.'],
    ['atomic-oxygen-and-ultraviolet', 'At fixed material and geometry, doubling oxygen fluence changes recession by what factor?', ['Two', 'Four', 'One half'], 0, 'Recession is fluence times erosion yield.'],
    ['thermal-cycling-and-material-degradation', 'Which pair increases stress in the same fully constrained material?', ['Smaller expansion mismatch and smaller swing', 'Greater expansion mismatch and greater swing', 'Unchanged expansion mismatch and smaller swing'], 1, 'The constrained stress magnitude rises with both mismatch and temperature change.'],
  ],
  'debris-review': [
    ['meteoroid-and-debris-flux', 'Which evidence can estimate impacts from objects too small to be tracked individually?', ['A single close approach solution', 'A solar radiation storm scale', 'A population flux model with a size cut'], 2, 'Statistical flux represents a defined small-particle population.'],
    ['meteoroid-and-debris-flux', 'At an expected count of 0.001, what is the chance of at least one impact?', ['About 0.1%', 'About 1%', 'About 10%'], 0, 'At a small expected count the probability is close to the count, 0.001.'],
    ['impact-protection-and-debris-mitigation', 'At fixed mass, what does halving relative speed do to impact energy?', ['It halves the energy', 'It quarters the energy', 'It doubles the energy'], 1, 'Kinetic energy depends on speed squared.'],
    ['impact-protection-and-debris-mitigation', 'Which feature lets a Whipple bumper spread the fragment cloud before it hits the rear wall?', ['Its electrical bond to the bus', 'The optics placed behind the rear wall', 'The gap behind the bumper'], 2, 'Standoff gives the fragmented projectile room to spread.'],
  ],
  'forecasting-review': [
    ['space-weather-observing-system', 'An upstream disturbance travels 1.5 million km at 500 km/s. What is its nominal warning time?', ['25 min', '50 min', '100 min'], 1, 'The transit takes 3,000 seconds, or 50 minutes.'],
    ['forecast-models-and-skill', 'Which summary is zero for signed timing errors of −12 h and +12 h?', ['Bias', 'Mean absolute error', 'Maximum absolute error'], 0, 'The signed errors cancel. Their magnitudes do not.'],
    ['environmental-uncertainty-and-margins', 'Which interval represents the middle 80% of an ensemble?', ['10th to 80th percentile', '20th to 80th percentile', '10th to 90th percentile'], 2, 'It omits approximately 10% at each end.'],
    ['environmental-uncertainty-and-margins', 'Which change calls for reinterpreting an ensemble’s disposal exceedance fraction?', ['Changing the number of bins in the lifetime plot', 'Changing the solar activity distribution', 'Changing the sort order of the same runs'], 1, 'The fraction is conditional on the input distribution driving the model.'],
  ],
  'qualification-review': [
    ['environments-across-orbital-regimes', 'Which exposure can matter strongly for a low-perigee portion of a highly elliptical orbit?', ['Neutral atmospheric drag', 'Galactic cosmic rays measured at L1 only', 'An outer-belt electron maximum fixed to perigee'], 0, 'Low perigee can encounter much denser air and concentrate drag.'],
    ['environment-specification', 'Which record lets another engineer reproduce an environmental estimate?', ['Part name, cost and delivery date', 'Analyst name and a copy of the plot', 'Model version, orbit, settings and units'], 2, 'Reproduction needs the model, its inputs and the scale of its output.'],
    ['environmental-testing-and-evidence', 'What does a test of repeated hot and cold changes directly exercise?', ['Response to high-energy proton tracks', 'Durability through thermal expansion cycles', 'Momentum loss from atmospheric drag'], 1, 'Temperature cycling can stress joints and materials as they expand and contract.'],
    ['kittiwake-exposure-review', 'What evidence closes the largest lifetime concern for option A under moderate activity?', ['A longer series of 10.7 cm solar flux readings', 'A higher processor dose rating for the orbit', 'An orbit maintenance plan for three science years'], 2, 'Passive constant-activity lifetime is shorter than the science mission.'],
  ],
};

function items(entries) {
  return entries.map(([lessonId, ...question], index) => scoredQuestion(`item-${index + 1}`, question, lessonId));
}

export function unitReview(id, title) {
  return { id, title: `Review ${title.toLowerCase()}`, questions: items(reviews[id]) };
}

export const capstone = {
  id: 'kittiwake-capstone',
  title: 'Recommend an orbit for Kittiwake',
  description: 'The six scored questions check calculations and decisions. Use the criteria to review your mission trade.',
  task: `Write a short environmental assessment for Kittiwake. Compare **A: 450 km, 51.6°** and **B: 700 km, approximately 98.2°** for a 150 kg science satellite. Use 0.90 m² projected area, drag coefficient 2.2, three science years, 2.5 mm aluminium-equivalent spot shielding, a 30 krad(Si) processor rating and a five-year disposal requirement measured from mission end.

1. In the drag lab, compare both altitudes at identical vehicle settings. Record the moderate baseline, an active case and a density sensitivity factor. State when a model run reaches its time horizon. Explain why a screen from launch cannot close a disposal requirement after a configuration change.
2. For both orbits, record nominal absorbed dose, a factor-of-two requirement and the qualitative charging priority. Compare atomic oxygen recession for the same exposure time and ram fraction. State which single-event and material test data you still need.
3. Use the lifetime ensemble with a fixed seed. Record the 10th, 50th and 90th percentiles and the fraction exceeding an eight-year launch-to-end screen. Keep observations, synthetic inputs, model estimates and decisions identifiable. Cite an observed space-weather product and describe how you would use it to update the assessment.
4. Recommend an orbit with conditions, or defer the choice with a measurable gate. Give the science, subsystem and operations teams evidence they can act on.`,
  criteria: [
    'Both orbit cases use reproducible settings, model names, units and a common comparison basis.',
    'The recommendation accounts separately for science duration and a disposal case starting from mission end.',
    'The dose comparison states material, shielding, design factor and part rating. It keeps single-event and charging evidence distinct.',
    'The report labels observations and synthetic inputs, describes uncertainty and censored lifetimes (runs stopped before the full lifetime was known), and identifies the highest-priority missing evidence.',
    'Each handoff includes a concrete action, trigger or test and the evidence needed to close it.',
  ],
  questions: items([
    ['drag-and-orbital-decay', 'What ballistic coefficient follows from 150 kg, 0.90 m² and a drag coefficient of 2.2?', ['75.8 kg/m²', '150 kg/m²', '297 kg/m²'], 0, 'Divide mass by drag coefficient times projected area.'],
    ['total-ionizing-dose-and-displacement-damage', 'What requirement follows from 2.56 krad(Si) with a factor of two?', ['1.28 krad(Si)', '4.56 krad(Si)', '5.12 krad(Si)'], 2, 'Multiply the predicted mission dose by the chosen factor.'],
    ['environmental-uncertainty-and-margins', 'What does 30 of 200 lifetimes exceeding eight years report?', ['An observed failure rate of 15% in the flight record', '15% of runs under the model assumptions', 'A 15% increase in every simulated lifetime'], 1, 'The fraction is 30/200 and describes the simulation under its assumptions.'],
    ['kittiwake-exposure-review', 'Which evidence helps establish option B’s five-year disposal case?', ['A decay model starting from the mission-end orbit and configuration', 'A decay model from launch with the initial orbit and science configuration', 'A factored dose estimate for the processor over the science mission'], 0, 'The disposal clock starts at mission end, when the orbit and vehicle configuration may differ.'],
    ['atomic-oxygen-and-ultraviolet', 'Which measured property converts a known oxygen fluence to material recession?', ['Thermal expansion coefficient', 'Erosion yield per incident atom', 'Electron single-event cross-section'], 1, 'Fluence times erosion yield gives removed volume per area, or depth.'],
    ['environmental-testing-and-evidence', 'Which evidence fills the gap left by a passing total dose screen?', ['A repeat dose test with a more representative bias condition', 'A second dose prediction for the same orbit and shield thickness', 'A single-event test with relevant particle spectra'], 2, 'A part can survive cumulative dose and still suffer single-event effects.'],
  ]),
};
