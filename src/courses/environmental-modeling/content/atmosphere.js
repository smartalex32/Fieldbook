import { checkpoints } from './assessments.js';
import { circulation, climate, energy, energyResponse, layers, mixing, nwp, pressure } from './sources.js';

export default [
  {
    id: 'why-the-air-moves',
    title: 'Why does the air over Alder Creek move?',
    summary: 'Connect uneven heating and changes in wind to the conditions at Willow Bend.',
    intro: true,
    minutes: 5,
    prerequisites: ['what-crosses-the-boundary'],
    intuition: 'Beside a lake on a hot day the land warms faster than the water, and a breeze often starts. Uneven heating sets air moving. Hills and trees then steer it and slow it.',
    conceptFigures: {
      'Compare a sunny slope and a shaded hollow': 'slope-breeze',
      'Ask a question with a time horizon': 'two-clocks',
    },
    concepts: [
      { title: 'Compare a sunny slope and a shaded hollow', text: 'Sunlight warms the ground unevenly. The ground then exchanges heat with nearby air. Warm air can expand and become less dense than nearby cooler air. Differences in air pressure, the push air exerts on a surface per unit area, help drive winds. Terrain can redirect those winds, and friction near the ground slows them.' },
      { title: 'Ask a question with a time horizon', text: 'A ranger planning tomorrow’s fieldwork needs a weather forecast, a prediction of specific conditions. A planner sizing a wetland project over future decades needs climate information, a description of distributions and patterns over periods. The same storm can interrupt fieldwork and contribute one observation to that longer record.' },
    ],
    questions: [],
    sources: [circulation, energy, nwp],
  },
  {
    id: 'pressure-and-heat-bridge',
    title: 'Pressure, heat and energy per area',
    summary: 'Prepare to read a vertical pressure gradient and a radiation ledger.',
    intro: true,
    minutes: 7,
    prerequisites: ['why-the-air-moves', 'rates-for-environmental-balances'],
    intuition: 'Someone at the bottom of a pile of blankets feels all their weight, and someone near the top feels little. Air presses in the same way. The higher you go, the less air there is above you.',
    conceptFigures: {
      'Pressure comes from a force acting over an area': 'air-column',
      'Energy, power and temperature are different quantities': 'flux-on-a-square',
    },
    concepts: [
      { title: 'Pressure comes from a force acting over an area', text: 'One pascal is one newton per square metre. Pressure usually decreases with elevation because a higher surface has less air above it. The pressure gradient is the change in pressure per metre in a chosen direction. Use absolute pressure, measured relative to a vacuum, when relating pressure, density and absolute temperature.' },
      { title: 'Energy, power and temperature are different quantities', text: 'Energy is measured in joules and power is energy per second in watts. Radiative flux tells you how quickly radiation delivers or removes energy over an area. Its unit is watts per square metre. Add the energy received and subtract the energy lost over the same area and time. When comparing ratios of absolute temperature, use kelvin. A change of one kelvin has the same size as a change of one degree Celsius.' },
    ],
    questions: [],
    sources: [pressure, energy],
  },
  {
    id: 'air-pressure-and-energy',
    knowledgeCheck: checkpoints.energy,
    title: 'Atmospheric pressure and Earth’s energy budget',
    summary: 'Follow pressure through a layer and radiation across the top of the atmosphere.',
    outcome: 'Calculate a local pressure change and interpret a signed radiative imbalance.',
    minutes: 16,
    figureAfter: 'Choose a radiation boundary',
    prerequisites: ['why-the-air-moves', 'pressure-and-heat-bridge'],
    lab: 'energy',
    labPrompt: 'Press play and watch the warming slow down. Compare the warming after 20 years with the final warming. Then lower the restoring feedback to 1 and see what changes. Last, set the forcing to zero.',
    labModelNote: 'One heat store stands for the whole Earth. Real oceans warm in layers, and real feedbacks can change with time.',
    intuition: 'Put a pan on a low flame and it warms quickly at first. The warmer it gets, the more heat it loses, until loss and gain match. Then its temperature stays steady. Earth also warms until the energy leaving matches the energy arriving.',
    conceptFigures: {
      'Air above you has weight': ['pressure-with-height', 'temperature-layers'],
      'Explain the greenhouse effect with energy exchange': 'emission-height',
    },
    concepts: [
      { title: 'Air above you has weight', text: String.raw`Higher up, there is less air above you pressing down. To estimate the pressure drop between two nearby heights, account for the weight of the air in between.

Over a shallow layer at rest with nearly constant density, $\Delta p\approx-\rho g\Delta z$. Here the pressure change $\Delta p$ is in Pa, the air density $\rho$ is in kg/m³, gravity $g$ is in m/s², and the upward height change $\Delta z$ is in m. For an air density of 1.2 kg/m³ and a climb of 20 m, the pressure falls by about 235 Pa. Over kilometres the density changes too, so the simple formula no longer fits.

The **troposphere** is the lowest layer of the atmosphere. Most weather happens there, and it usually gets colder with height. The **stratosphere** lies above it. Ozone in the stratosphere absorbs ultraviolet sunlight, so over much of that layer the air gets warmer with height.` },
      { title: 'Choose a radiation boundary', text: 'Sunlight arrives mainly as **shortwave radiation**. **Albedo** is the fraction of sunlight that is reflected. The air, the clouds and the surface absorb the rest. Earth and its atmosphere send out heat radiation at longer wavelengths, called **longwave radiation**.\n\nPut the boundary at the top of the atmosphere. Start with the incoming sunlight, then subtract the reflected sunlight and the outgoing longwave radiation. A positive result adds energy to the Earth system.\n\nAt the ground the account has more lines. It also includes radiation from the atmosphere and the energy that leaves by warming the air and evaporating water.' },
      { title: 'Explain the greenhouse effect with energy exchange', text: 'Greenhouse gases absorb and emit infrared radiation in certain bands of wavelength. When more gas makes the air less transparent in such a band, the radiation that escapes to space comes from higher up. The air there is colder and sends out less energy, so at first Earth loses less than it gains.\n\nThe planet then warms, and warming increases the outgoing radiation again. The oceans store heat, which delays the change in temperature.\n\nA **feedback** is an effect of the warming that changes the energy balance in turn. Melting snow is an example, because darker ground reflects less sunlight.' },
      { title: 'Compare current adjustment with equilibrium', text: String.raw`A **forcing** $F$ is a push on the energy balance in W/m². The planet warms by $T$, in K above its starting state, and sends out more heat as it warms. The imbalance that is left is $F-\lambda T$, where $\lambda>0$ is the restoring feedback in W/(m² K).

Warming stops when the imbalance is zero, at $T=F/\lambda$. A forcing of 4 W/m² with a feedback of 2 W/(m² K) gives a final warming of 2 K.

The lab stores heat in one box with a heat capacity of 20 W·year/(m² K). Divide the imbalance by this number to get the warming rate in K per year. The heat capacity and the feedback are teaching values.` },
    ],
    examples: [{ title: 'Read the sign of a radiation budget', text: 'In a synthetic global mean, incoming sunlight is 340 W/m², reflected sunlight is 100 W/m² and emitted longwave radiation is 238 W/m². Net gain is 340 − 100 − 238 = 2 W/m². That arithmetic uses the top boundary of the whole Earth system. Estimating a surface temperature change also requires how energy is stored and distributed.' }],
    questions: [{ prompt: 'At unchanged incoming sunlight and thermal emission, reflected sunlight increases by 4 watts per square metre. How does the illustrative budget change?', answer: 'Net flux decreases by 4 W/m², from +2 to −2 W/m². Over the interval when other terms stay fixed, the system loses energy. This comparison alone leaves the magnitude of later temperature change open.' }],
    sources: [pressure, layers, energy, energyResponse],
  },
  {
    id: 'air-mixing-and-dispersion',
    title: 'Winds, the boundary layer and dispersion',
    summary: 'Distinguish wind transporting material from turbulence mixing it through a larger volume.',
    outcome: 'Predict how ventilation and mixing depth affect a well-mixed concentration enhancement.',
    minutes: 16,
    prerequisites: ['air-pressure-and-energy', 'conservation-and-equilibrium'],
    lab: 'atmosphere',
    labPrompt: 'Double the depth from 100 m to 200 m and read the added dust. Go back to 100 m and double the wind instead. Then look for the worst case, a shallow layer with hardly any wind.',
    labModelNote: 'The box gives one average. The air close to the works can be much dirtier.',
    intuition: 'Smoke from burnt toast clears faster in a large kitchen with the windows open. A strong draught carries it away, and a high ceiling gives it more air to mix with. The same two things, wind and mixing depth, thin a plume outdoors.',
    conceptFigures: {
      'Read circulation at the right scale': 'turning-wind',
      'Wind moves material and turbulence spreads it': ['day-and-night-mixing', 'carry-and-spread'],
      'Screen a mean enhancement with a ventilated box': 'ventilated-box',
    },
    concepts: [
      { title: 'Read circulation at the right scale', text: 'Uneven heating sets up differences in pressure, and these push the air. Earth turns under the moving air, so seen from the ground the wind appears to bend. This is called the **Coriolis effect**.\n\nLarge wind patterns and moving weather systems carry heat and moisture around the planet. Local winds also depend on warm slopes, the shape of a valley and the roughness of the ground. The wind beside the wetland can therefore blow in a different direction from the regional wind.' },
      { title: 'Wind moves material and turbulence spreads it', text: 'The **atmospheric boundary layer** is the lowest part of the atmosphere, where the ground quickly affects the air. **Turbulence** is irregular air motion that mixes material.\n\nWarm ground by day can stir a deep layer. On a clear night, cool air can lie under warmer air. This is a **temperature inversion**, and it can hold back vertical mixing like a lid.\n\n**Dispersion** spreads a patch of material out. The wind carries the whole patch downstream.' },
      { title: 'Screen a mean enhancement with a ventilated box', text: 'Think of a box of air with clean wind blowing in at one side. After some time the mass that leaves each second equals the mass that is added. $$C=E/(uWH).$$ Here $C$ is the concentration above that of the incoming air in g/m³, $E$ is the added mass per second in g/s, $u$ is the wind speed in m/s, $W$ is the width of the box across the wind in m, and $H$ is the mixed depth in m. The product under the line is the volume of air that passes each second, called the **ventilation**.\n\nThe formula needs some wind and enough time to settle. In still air the mass keeps building up, and you need a balance that changes with time.' },
    ],
    examples: [{ title: 'Compare two mixed depths', text: 'With 2 g/s of synthetic particulate input, a 2 m/s wind, a 200 m width and a 100 m mixed depth, ventilation is 40,000 m³/s. Added concentration is 0.00005 g/m³, or 50 µg/m³. At 200 m mixing depth with the same wind and width, it is 25 µg/m³. These are volume-mean enhancements, with no local exposure or air-quality threshold implied.' }],
    questions: [{ prompt: 'Wind speed doubles while the mixed layer becomes half as deep. What happens to the box estimate?', answer: 'Their product stays fixed so the calculated enhancement stays fixed. The result is conditional on fixed width, source and steady mixing. Vertical and near-source concentration patterns can still differ.' }],
    sources: [circulation, mixing],
  },
  {
    id: 'weather-and-climate-models',
    title: 'Weather forecasts and climate scenarios',
    summary: 'Choose an initialised weather forecast or a conditional climate projection according to the decision.',
    outcome: 'Trace a local input back to its forecast or climate experiment and identify a source of uncertainty.',
    minutes: 15,
    prerequisites: ['air-mixing-and-dispersion', 'observations-and-scales'],
    lab: 'ensemble',
    labPrompt: 'Play the 15 days with a starting error of ±0.1 and note the day when the runs split. Then use ±0.001, which is a hundred times better. How many more days does that buy? Compare the bars with the long-run outline.',
    labModelNote: 'These are the Lorenz equations, a famous toy for weather. The values and the days are not a forecast for any place.',
    intuition: 'You cannot say what the next throw of a dice will be, but you can say how often a six comes up. Weather forecasting is like predicting the next throw. Climate work is like describing the dice, including how it changes if someone adds weight to one side.',
    conceptFigures: {
      'Weather starts from the current state': 'forecast-spread',
      'Climate describes patterns under conditions': 'grid-in-grid',
      'Keep different uncertainty sources visible': 'scenario-fan',
    },
    concepts: [
      { title: 'Weather starts from the current state', text: '**Numerical weather prediction** divides the atmosphere into a grid and steps equations for motion, moisture and energy forward in time.\n\nIt needs a good estimate of the weather now. **Data assimilation** builds that estimate from observations and the previous model run.\n\nAn **ensemble** is a set of runs with slightly different starting states or model settings. Each run is called a member. If the members stay close together, the forecast is more trustworthy than if they spread apart.' },
      { title: 'Climate describes patterns under conditions', text: 'A **global climate model** simulates large-scale climate and may link the atmosphere, oceans, ice and land. It runs under a **scenario**, which is one possible path of conditions such as greenhouse gas emissions.\n\nA **regional climate model** uses a finer grid over a smaller area. A global model, or a reconstruction of past weather, supplies the conditions at its edges. This is called **dynamical downscaling**.\n\nSmaller cells can show hills and coasts better. They can still inherit large errors from the global model, and they still miss processes that are smaller than a cell.' },
      { title: 'Keep different uncertainty sources visible', text: 'Two runs under the same climate scenario can give different weather, because the climate varies by itself. This is called **internal variability**. Runs can also differ because the models are built differently, or because the scenarios assume different futures. Keep these reasons separate when you present results.\n\nA list of scenarios does not say how likely each one is.\n\nBefore you use a regional product for a creek, check that its seasons and the timing of its storms are realistic at the scale that your water model needs.' },
    ],
    examples: [{ title: 'Two decision clocks', text: 'The Willow Bend team needs an overnight rain window to schedule sampling. Compare the current weather ensemble for that location. For a 30-year retrofit, instead test alternatives against several conditional change factors for seasonal rainfall and severe storms. Keep each factor next to its source, baseline and time period, and check the result against independent local observations where a historical comparison is possible.' }],
    questions: [{ prompt: 'A finer regional run shows a heavier storm in Alder Creek. What evidence would support using this signal for an infrastructure comparison?', answer: 'Check the model’s usual pattern of storms over many years, and its biases, against gauges and other evidence, compare across models and scenarios, and test the design’s sensitivity to plausible changes in both totals and duration. A finer grid alone cannot establish the local claim.' }],
    sources: [nwp, climate],
  },
];
