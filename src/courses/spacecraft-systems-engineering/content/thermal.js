import { introduction, lesson, math } from './lesson.js';
import { sources as s } from './sources.js';

const opening = introduction({
  id: 'thermal-control-introduction', title: 'Why does a spacecraft get both hot and cold?',
  summary: 'Trace heat into, through and out of the spacecraft.',
  preparation: 'You will use power in watts as a rate of heat transfer. The practice lessons introduce the temperature model one step at a time.',
  intuition: 'Why can a camera overheat in the cold of space?',
  figureAfter: 'Follow each heat path',
  conceptFigures: { 'Hold the instrument inside its limits': 'safe-band' },
  concepts: [
    ['Follow each heat path', 'Larkspur Concept’s camera can get warm while it is working and cool when it stops. The Sun heats exposed surfaces. Earth reflects some sunlight. The fraction it reflects is its **albedo**. Earth also sends out its own infrared radiation. The instrument electronics release heat inside the spacecraft. All four contributions can change as Larkspur Concept moves through its orbit.'],
    ['Heat can travel without air', '**Radiation** transfers energy by electromagnetic waves and works through a vacuum. **Conduction** transfers heat between touching materials, such as from an electronic board through a metal bracket to the outer wall. There is essentially no air outside the spacecraft to carry heat away by convection, which is heat transfer through moving fluid.'],
    ['Hold the instrument inside its limits', 'Engineers can put an insulating blanket around the instrument, guide heat to an outward-facing surface called a radiator, or power a heater in the cold part of the orbit. The radiator and heater do different jobs. A design review asks what happens at both temperature extremes.'],
  ],
  sources: [s.soaThermal('§7.2 Thermal Control Design')],
});

const radiation = lesson({
  id: 'radiative-heat-transfer', title: 'Radiative exchange: absorptivity, emissivity and view',
  summary: 'Distinguish absorbed sunlight, Earth infrared and emitted heat.',
  outcome: 'Calculate emitted heat and identify which surface property goes with each incoming flux.',
  prerequisites: [opening.id],
  relevance: 'Optional refresher [Heat paths and resistance](#course/physics-for-engineers/heat-paths-and-resistance).',
  intuition: 'Why does a white roof help in sunshine?',
  figureAfter: 'Colour in one band tells only one part of the story',
  figureId: 'plate-absorption',
  conceptFigures: { 'Emission increases steeply with temperature': 'fourth-power', 'Separate the environmental inputs': 'earth-view' },
  lab: 'plate-emission',
  labPrompt: 'Lower the temperature from 300 K to 150 K. How much of the original heat output remains?',
  labModelNote: 'Use kelvin for this comparison. Zero on the Celsius scale is 273.15 K.',
  concepts: [
    ['Colour in one band tells only one part of the story', 'Absorptivity is the fraction of incoming light a surface absorbs in a given range of wavelengths. Place two plates of equal area in sunlight. The one with greater **solar absorptivity** absorbs more of the arriving sunlight. **Infrared emissivity** is a separate property. It measures how effectively the plate emits thermal infrared compared with an ideal blackbody at the same temperature. A white thermal coating can absorb little sunshine and emit infrared well.'],
    ['Emission increases steeply with temperature', math`For a face viewing a much colder sink, $Q=\varepsilon\sigma A T^4$. Here $Q$ is heat emitted in W, $\varepsilon$ is infrared emissivity (dimensionless), $\sigma$ is the Stefan–Boltzmann constant, 5.670374419 × 10⁻⁸ W/(m²·K⁴), $A$ is emitting area in m² and $T$ is absolute temperature in K. To account for a sink at temperature $T_s$ in K that fills the view, replace $T^4$ with $T^4-T_s^4$.`],
    ['Separate the environmental inputs', '**Albedo** is the fraction of sunlight a body reflects. The spacecraft can absorb some of that reflected light as well as direct Sun. In the same infrared band, a surface that emits well also absorbs well. This model therefore uses solar absorptivity for direct and reflected sunlight, and infrared emissivity for heat arriving from Earth. The **projected area** facing the Sun is the size of the shadow a plate casts on a screen square to the rays. Tilting the plate shrinks that shadow. Earth fills many directions at once. The **view factor** tells us what fraction of the radiation leaving a face reaches Earth. Directions straight ahead count more than those near the edge. We use the same geometry for heat coming back from Earth.'],
  ],
  examples: [['An isolated radiator', 'A 0.20 m² radiator with emissivity 0.80 at 300 K viewing a 3 K sink emits 0.80 × 5.6704 × 10⁻⁸ W/(m²·K⁴) × 0.20 m² × (300⁴ − 3⁴) K⁴ ≈ 73.49 W net.']],
  practice: [['At the same temperature and view, what happens to emitted heat when emitting area falls from 0.20 m² to 0.10 m²?', 'It halves from about 73.49 W to 36.74 W. A hotter surface would be needed to reject the original heat load.']],
  check: ['Which property governs how much Earth infrared the model absorbs?', ['Solar absorptivity', 'Infrared emissivity', 'Visible colour alone'], 1, 'The simplified model uses infrared emissivity as absorptivity in the thermal infrared band.'],
  sources: [s.soaThermal('§7.2 Thermal Control Design'), s.sigma, s.earth],
});

const equilibrium = lesson({
  id: 'single-node-thermal-balance', title: 'Equilibrium temperature of a single node',
  summary: 'Balance all absorbed and internally generated heat against infrared emission.',
  outcome: 'Solve a single-node temperature and identify what evidence it leaves missing.',
  prerequisites: [radiation.id],
  lab: 'thermal-balance',
  labPrompt: 'Switch from the hot case to eclipse with the same coating. Which arrows disappear? Then raise the absorptivity in the hot case and see which term changes.',
  labModelNote: 'The shaded ±15 K band is an illustrative sensitivity interval. It has no calibrated probability coverage.',
  intuition: 'Can one temperature represent a whole camera?',
  figureAfter: 'Build one temperature from several heat paths',
  figureId: 'one-node',
  conceptFigures: { 'Heat in equals heat out at equilibrium': 'heat-cross' },
  concepts: [
    ['Build one temperature from several heat paths', 'The engineer wants a first estimate for the radiometer temperature. A **thermal node** is a part or group of parts modelled at one temperature. Add direct Sun, reflected Sun, Earth infrared and the power dissipated by the instrument to get total heating. A **hot case** and **cold case** select different environmental and operating inputs to bound likely conditions.'],
    ['Heat in equals heat out at equilibrium', math`At **equilibrium temperature** the energy of the node stays constant. If it emits only to a much colder sink, the estimate is $T=(Q_{in}/(\varepsilon\sigma A))^{1/4}$. Here $T$ is temperature in K, $Q_{in}$ is total heating in W, $\varepsilon$ is infrared emissivity, $\sigma$ is the Stefan–Boltzmann constant in W/(m²·K⁴) and $A$ is emitting area in m². For sunlight alone and fixed geometry, temperature scales with the fourth root of the absorptivity-to-emissivity ratio.`],
    ['Use a node for screening', 'A one-node balance can rank coatings or show that a radiator needs more area. A hot chip and a cold lens may have a large temperature difference even when the average is acceptable. Specify where temperatures are measured and use a model with several nodes or a thermal balance test for gradient-sensitive limits.'],
  ],
  examples: [['Check an ideal radiator against a 60 W load', 'Use emissivity 0.80 and emitting area 0.20 m². Divide 60 W by 0.80 × 5.6704 × 10⁻⁸ W/(m²·K⁴) × 0.20 m², then take the fourth root. The result is about 285.17 K, or 12.02 °C.']],
  practice: [['In a sunlight-only case at 250 K, the absorptivity-to-emissivity ratio doubles at unchanged geometry. What is the new equilibrium?', 'Multiply 250 K by the fourth root of 2, approximately 1.189. The estimate rises to about 297 K.']],
  check: ['What can this single-node model predict?', ['The hottest junction in the flight computer', 'The temperature difference across the optics', 'An equilibrium temperature for the whole node'], 2, 'A single node has only one temperature. Junctions and gradients require more spatial detail.'],
  sources: [s.soaThermal('§7.2 Thermal Control Design'), s.sigma],
});

const coatings = lesson({
  id: 'coatings-insulation-and-radiators', title: 'Coatings, insulation and radiators',
  summary: 'Control absorbed heat, route internal heat and size the surface that rejects it.',
  outcome: 'Estimate radiator area and explain its effect on the cold case.',
  prerequisites: [equilibrium.id],
  lab: 'thermal-balance', labOptions: { view: 'radiator' },
  labPrompt: 'Increase the emitting area from 0.09 to 0.16 m² in the hot case. Switch to eclipse and check what happened to the cold margin.',
  labModelNote: 'Increasing emitting area leaves the projected solar and Earth-facing areas unchanged in this sensitivity study.',
  intuition: 'Can a larger cooling panel make the camera too cold?',
  figureAfter: 'Keep heat on its intended route',
  figureId: 'blanket-cut',
  conceptFigures: { 'Size for both extremes': 'radiator-net' },
  concepts: [
    ['Control the surface properties', 'A radiator should emit heat well and take in little unwanted heat. An **optical solar reflector** has a reflective exterior system that absorbs little sunlight while emitting well in the infrared. Select beginning- and end-of-life properties because radiation, contamination and surface ageing can change them.'],
    ['Keep heat on its intended route', 'A coating changes what a surface absorbs and emits. **Multilayer insulation** uses layers with low infrared emissivity to limit exchange. Gaps, seams and compressed regions can change its performance. Heat still needs to get from the hot part to the radiator. A **heat pipe** moves heat by evaporation and condensation inside a sealed device. A **louver** changes how much of a radiating surface is exposed.'],
    ['Size for both extremes', 'At a chosen hot-limit temperature, calculate emitted watts per square metre and subtract absorbed watts per square metre of that radiator. Divide the heat to reject by this net flux. If the net is zero or negative, adding area under the same exposure will not help. More radiator area can also require more heater power in cold conditions.'],
  ],
  examples: [['Account for absorbed radiator flux', 'At 300 K and emissivity 0.80, emission is about 367 W/m². If the radiator absorbs 100 W/m², each square metre rejects about 267 W net. To remove 60 W, use 60 W ÷ 267 W/m² ≈ 0.225 m² before margin.']],
  practice: [['At a planned orientation a radiator emits 300 W/m² and absorbs 320 W/m² at its hot limit. Can more area solve the problem?', 'Net rejection is −20 W/m², so this surface gains heat. Change the view, coating or temperature requirement before sizing area.']],
  check: ['What should you check after increasing the radiator area to meet the hot limit?', ['Whether cold-case heater demand rises', 'Whether orbital period changes', 'Whether the imaging bits take less storage'], 0, 'More radiating area also rejects more heat in the cold case, which can increase heater demand.'],
  sources: [s.soaThermal('Passive thermal control'), s.sigma],
});

const timeBridge = introduction({
  id: 'thermal-response-bridge', title: 'Why temperature takes time to change',
  summary: 'Connect a mismatch between heat entering and leaving to the rate of temperature change.',
  preparation: 'Start with the single-node idea. Here the heat going in and out may be unequal for part of an orbit.',
  figureAfter: 'A cup and a pot',
  figureId: 'mug-pot',
  conceptFigures: { 'Read a response curve': 'cool-curve' },
  concepts: [
    ['A cup and a pot', 'Set a mug and a pot of warm water in the same room. Both move toward room temperature, but the one that holds more water generally takes longer for a similar rate of heat loss. Heat capacity measures how much energy it takes to raise temperature by one degree. A larger heat capacity usually slows the response.'],
    ['Read a response curve', 'At eclipse entry the sunlight stops quickly, but the temperature begins at the value reached in sunlight. It then moves toward a new equilibrium. A **time constant** describes the speed of a small response near equilibrium. After one time constant, about 37% of the original difference remains in this model. Compare that time with eclipse duration before assuming the node reaches its cold equilibrium.'],
  ],
  sources: [s.soaThermal('Thermal design and transient operation'), s.gilmore('Thermal analysis')],
});

const transient = lesson({
  id: 'heaters-and-thermal-transients', title: 'Heaters, thermal mass and transients',
  summary: 'Follow transient temperatures and measure the extra load from a thermostat heater.',
  outcome: 'Interpret an eclipse temperature trace and convert heater duty to average power.',
  prerequisites: [coatings.id, timeBridge.id],
  relevance: 'Optional refresher [First-order balances](#course/applied-engineering-mathematics/first-order-balances).',
  lab: 'thermal-transient',
  labPrompt: 'Start with the 35 W heater set to turn on below 10 °C. Record the lowest temperature and average heater draw. Set Survival heater to Disabled. How much colder does the node get? Repeat with the switch set to 2 °C. Why does it make no difference this time?',
  labModelNote: 'One thermal node and an ideal sampled thermostat. Mounts, contact conductance and limits of the heater supply are outside the trace.',
  intuition: 'Why does a thermostat wait before switching back?',
  figureAfter: 'Use heat capacity to predict a rate',
  figureId: 'heat-rate',
  conceptFigures: { 'Control heat with two thresholds': 'heater-band' },
  concepts: [
    ['Use heat capacity to predict a rate', math`The node’s **thermal capacitance** is energy per kelvin. The temperature rate is $dT/dt=(Q_{in}-\varepsilon\sigma A T^4)/C_{th}$. Here $T$ is temperature in K, $t$ is time in s, $Q_{in}$ is total heating in W, $\varepsilon$ is emissivity, $\sigma$ is the radiation constant in W/(m²·K⁴), $A$ is area in m² and $C_{th}$ is heat capacity in J/K.`],
    ['Compare the transient with the orbit', 'Near a chosen equilibrium, a small temperature change produces an almost proportional change in emitted power. Divide heat capacity by the local change in watts per kelvin to estimate the time constant in seconds. The simulation follows the full fourth-power relation through changing sunlight. The time constant is a local check, not a universal cooling time.'],
    ['Control heat with two thresholds', 'A **thermostat** switches a heater on below one temperature and leaves it on until a higher temperature is reached. The gap, called **hysteresis**, keeps the switch from chattering near one value. A **survival heater** maintains a minimum temperature so equipment can recover later. Multiply heater power by its fraction of time on to include its average electrical load.'],
  ],
  examples: [['Power cost of a cold case', 'At the starting settings the heater switches on below 10 °C and off above 14 °C. Over three orbits (3 × 95.6 = 286.8 min) it runs for 20.3 min. It uses 35 W × (20.3 / 60) h ≈ 11.84 Wh. Its average draw is 35 W × 20.3 / 286.8 ≈ 2.48 W. With the heater disabled, the lowest temperature falls from about 10.0 °C to 5.0 °C and the heater draws no power.']],
  practice: [['Two nodes near the same equilibrium have identical radiators. One has twice the heat capacity. What happens to its local time constant?', 'It doubles. The change of emitted power per kelvin is the same, so the larger energy per kelvin takes twice as long to discharge through that thermal path.']],
  check: ['Which thermostat setting helps avoid rapid switching at a temperature limit?', ['Turn on and off at the same temperature', 'Use a higher off threshold than the on threshold', 'Read the average temperature only once a day'], 1, 'A gap between thresholds requires the temperature to move before the next switch.'],
  sources: [s.soaThermal('Active thermal control'), s.gilmore('Thermal analysis')],
});

export const thermalControl = [opening, radiation, equilibrium, coatings, timeBridge, transient];
