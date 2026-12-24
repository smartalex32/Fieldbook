import { lesson } from './lesson.js';
import { chapter, sources } from './sources.js';

export const operations = [
  lesson({
    id: 'battery-performance',
    title: 'Battery state, rates and losses',
    summary: 'Convert nominal ratings into usable energy and understand limits set by the battery management system.',
    outcome: 'Calculate usable energy, discharge duration and round-trip efficiency at a specified boundary.',
    prerequisites: ['battery-chemistry'],
    intuition: 'An old phone shows 100% in the morning and is empty by the afternoon. The percentage describes the battery as it is now, not as it was when new. Large batteries need the same careful reading.',
    conceptFigures: {
      'State and available energy': 'usable-window',
      'Power is a separate constraint': 'empty-at-rates',
      'Charging slows near the voltage limit': 'charge-taper',
      'Measure the whole cycle and protect the pack': 'meter-round-trip',
    },
    lab: 'battery-charging',
    labPrompt: 'Start at 20% with 0.50C. Compare the current after 1 h and after 1.5 h. How long does the whole charge take? Then double the rate to 1.00C. Does the whole charge take half as long? Look at how full the pack is when the current starts to fall.',
    labModelNote: 'This is a simplified example. The level where the current starts to fall comes from tests of one small lithium-ion cell. The smooth fall and the 95% stop are invented. Temperature and ageing are left out. A fast charge can damage a cell, so follow the maker’s data for a real battery.',
    concepts: [
      ['State and available energy', '**State of charge** (SOC) is how full the battery is now, as a share of what it can hold today. It can count charge or energy, so say which. **Depth of discharge** (DOD) is the share that has been taken out.\n\n**State of health** (SOH) compares the battery with a new one, usually by how much it can still hold. A battery with 80% of its capacity left may have more or less than 80% of its power.'],
      ['Power is a separate constraint', String.raw`The **C-rate** compares the current with the size of the battery. At 1C, a 100 Ah battery gives 100 A and is empty in one hour. At 0.5C it gives 50 A and lasts two hours.

For a power model with usable stored energy $S$ and discharge efficiency $\eta_d$, a constant AC discharge $P_d$ lasts at most $S\eta_d/P_d$ hours. The converter, cell voltage, temperature and current limits may shorten it.`],
      ['Charging slows near the voltage limit', 'Many lithium-ion chargers work in two stages. First they hold the current steady while the voltage rises. When the battery reaches its voltage limit, they hold the voltage and let the current fall. This fall is called the **taper**. The charger stops when the current is small enough.\n\nAt a steady 0.50C with no losses, gaining 50 percentage points takes 1 h. The taper then slows things down, so the first rate cannot predict the whole charging time.\n\nA higher rate reaches the voltage limit sooner, while the battery is less full. In tests of one small cell, the current began to fall at about 79% with 0.5C and at about 63% with 1C. More of the charge then goes in during the slow taper.'],
      ['Measure the whole cycle and protect the pack', '**Round-trip efficiency** compares the energy you get back with the energy you put in when the battery finishes at the same state it started at. A meter on the AC side also counts the inverter, cooling and controls.\n\nBatteries age in two ways. **Calendar ageing** happens with time, even at rest. **Cycle ageing** comes from use, and depends on depth, temperature and rate.\n\nA **battery management system** (BMS) watches the cells, estimates how full they are, evens them out and stops unsafe use. It adds up the current to follow the charge. A small sensor error grows over time, so the count needs regular correction. The standard IEC 61427-2 covers tests for batteries connected to the grid. A meter at a real site also counts equipment outside the battery.'],
    ],
    example: ['Usable window of an ageing pack', 'A 20 kWh pack retains 90% energy capacity and operates between 20% and 90% energy SOC. The window is 20 × 0.90 × 0.70 = 12.6 kWh internal. At 90% discharge efficiency it delivers 11.34 kWh AC over that window. At 4 kW AC that is about 2.84 h if voltage, temperature and power limits permit.'],
    practice: [
      ['What discharge current is 0.5C for a 120 Ah cell?', '0.5 × 120 A = 60 A.'],
      ['How much charge leaves a 120 Ah cell that sustains a 0.5C discharge for one hour?', 'At 60 A for one hour, the cell supplies 60 Ah. Delivered energy also depends on the voltage over that hour.'],
    ],
    check: ['A pack returns 8.1 kWh AC from 10 kWh AC with matched endpoint state. What is AC round-trip efficiency?', ['90%', '81%', '19%'], 1, 'Divide the energy delivered at the AC boundary by the energy supplied at that boundary.'],
    sources: [chapter(11, 'battery storage'), sources.storage, sources.batterySpec, sources.charging, sources.fastCharging],
  }),
  lesson({
    id: 'long-duration-storage',
    title: 'Thermal, mechanical, flow and hydrogen storage',
    summary: 'Compare storage chains by output form, duration and site constraints.',
    outcome: 'Select candidates for a service and estimate usable capacity or returned energy on a common boundary.',
    prerequisites: ['battery-performance', 'hydropower'],
    intuition: 'You can save energy for later by filling a hot-water bottle, lifting a weight, squeezing air or charging a battery. The best choice depends on what you want back and how long you must wait for it.',
    conceptFigures: {
      'Store useful heat or cold': 'heat-without-warming',
      'Store motion, pressure or potential energy': 'three-mechanical',
      'Separate power from inventory': ['power-and-inventory', 'hydrogen-steps'],
    },
    concepts: [
      ['Store useful heat or cold', String.raw`One tank stores more heat by getting hotter. A store that freezes or melts can also exchange energy while its temperature stays near the melting point.

**Sensible** storage gets hotter or colder. It holds $E=mc_p\Delta T$ for mass $m$, temperature change $\Delta T$ and **specific heat** $c_p$, the energy that warms one kilogram by one degree.

**Latent** storage melts or freezes. It holds $mL$, where $L$ is the heat needed to melt one kilogram. Water tanks and molten salt can serve heating directly. Making electricity from the heat later runs into the heat-engine limit.

A store is also limited by heat that leaks away, by how fast heat can be taken out and by the lowest temperature that is still useful.`],
      ['Store motion, pressure or potential energy', String.raw`A **flywheel** is a heavy spinning wheel. It stores $E=\tfrac12 J\omega^2$ at angular speed $\omega$. The **inertia** $J$ says how hard the wheel is to speed up. Between minimum and maximum allowed speeds, usable mechanical energy is $\tfrac12 J(\omega_{\max}^2-\omega_{\min}^2)$ before conversion and standby losses. For the same wheel, a minimum speed of half the maximum leaves 75% of full-speed energy usable.

Pumped hydro depends on volume and head.

**Compressed-air** plants pump air into a cavern or tank. Squeezing air makes it hot and letting it out makes it cold, so what the plant does with that heat matters. All of these need a suitable site.`],
      ['Separate power from inventory', '**Inventory** means how much is stored. A **flow battery** keeps its liquid in tanks and pumps it through a **stack** of cells. The stack mostly sets the power, and the tanks mostly set the energy. The pumps use some of the output.\n\nA **hydrogen** store has three parts. **Electrolysis** splits water with electricity, a tank holds the hydrogen, and a **fuel cell** joins it with oxygen to make electricity, heat and water. Each step loses some energy. There are two ways to state the energy in hydrogen, so use the same one throughout. If somebody can use the hydrogen or the heat directly, compare that service instead.'],
    ],
    example: ['Compare two output boundaries', 'In an illustrative hydrogen chain, 100 kWh AC becomes 70 kWh of chemical energy on a consistent heating-value basis. After 90% usable retention and 50% fuel-cell electric efficiency the result is 31.5 kWh AC. A 1000 kg water store operated across 30 K stores 1000 × 4.18 × 30 = 125,400 kJ, about 34.8 kWh of heat before losses. Neither value is a general technology rating.'],
    practice: [['At 24 MWh usable on the delivery side and a 6 MW converter, what is the ideal duration?', '4 h at rated power. For an internal energy rating, convert to delivered energy before dividing.']],
    check: ['Which comparison best matches the service of storing wind energy for later AC delivery?', ['Input AC energy through to output AC energy', 'Battery terminal DC electricity versus stored heat', 'Tank volume alone'], 0, 'A common input, output and duration boundary supports the service comparison.'],
    sources: [chapter(11, 'storage'), sources.storage, sources.pumped, sources.hydrogen, sources.csp],
  }),
  lesson({
    id: 'forecasting-flexibility',
    title: 'Forecasting, net load and demand flexibility',
    summary: 'Use time-aligned forecasts to locate shortfalls, then test load shifting and curtailment.',
    outcome: 'Compute residual demand and evaluate a demand shift without changing total energy.',
    prerequisites: ['solar-systems', 'wind-turbines', 'battery-performance'],
    relevance: 'Before dispatch, practise converting kW to kWh across an interval and applying an efficiency as a decimal. The energy table below walks through the stored-energy inventory before it introduces a sizing decision.',
    intuition: 'If you know that the sun will shine at noon, you can run the washing machine then instead of in the evening. A small energy system can plan its day in the same way.',
    conceptFigures: {
      'Align the time series': 'net-load',
      'Use forecasts at the decision horizon': 'forecast-misses',
      'Shift only flexible demand': 'shift-the-work',
    },
    lab: 'station-dispatch',
    labOptions: { view: 'shift' },
    labPrompt: 'The lab opens at 18:00 with the evening wind missing. Turn on the flexible load shift. Compare the blocks at 12:00 and 18:00, and check that total demand stays at 69 kWh.',
    labModelNote: 'The shift moves 1 kW for three hours. The outage is a test case, and nothing here says how likely it is.',
    concepts: [
      ['Align the time series', String.raw`Subtract wind and solar output from the load for the same interval. The result is net load. A surplus at noon cannot fill an evening shortage unless the system stores energy or moves some work to noon.

**Net load**, also called residual demand, is $L_t-P_{\rm PV,t}-P_{\rm wind,t}$ at a common AC boundary. A positive value must be supplied or avoided. A negative value can charge a battery, run flexible work or be curtailed. Check that all series use the same time zone, clock changes and interval length. A site can have excess daily energy alongside sharply positive evening net load.`],
      ['Use forecasts at the decision horizon', 'The simplest forecast is **persistence**: it says that things stay as they are now. A weather forecast predicts sun, cloud and wind, and a model of the equipment turns that into power.\n\nThe **horizon** is how far ahead you look. Test each forecast on days it has not seen, and check that it beats persistence at the same horizon. The **mean absolute error** is the typical size of a miss.\n\nA range of possible outcomes helps you decide how much **reserve**, or spare supply, to keep. Study rare large misses separately.'],
      ['Shift only flexible demand', '**Demand response** moves, reduces or stops some loads when that helps the system. Charging a car, heating a water tank or running a long computation can often wait for the midday surplus. In this model, moved work uses the same energy at a new time.\n\nWork that is cancelled, or that uses more energy later, must be counted separately. In an isolated system, any surplus that no load or battery can take is curtailed.'],
    ],
    examples: [
      { title: 'Turn forecast error into a reserve requirement', text: 'Two previous forecast issues at noon predict the same three-hour interval starting at 18:00. Observed average output is 1 and 0 kW across the two days, versus 3 and 3 kW by persistence and 2 and 1 kW by a weather model. Mean absolute error is (2 + 3)/2 = 2.5 kW for persistence and (1 + 1)/2 = 1 kW for the weather model. The better forecasts still understate net load by 1 kW on both days. To cover a miss of this size for the full interval, budget 3 kWh AC, at least 1 kW of spare converter capacity and 3/0.9 ≈ 3.33 kWh internal at 90% discharge efficiency. Two observations illustrate the calculation and leave reserve coverage over longer periods unmeasured.' },
      { title: 'Convert an evening deficit into a daytime load', text: 'If noon has 2 kW of surplus and evening has a 1.5 kW deficit, shifting a 1 kW process for three hours leaves 1 kW noon surplus and 0.5 kW evening deficit. Demand still totals the same kWh. The needed storage change depends on what would have happened to the original surplus.' },
    ],
    applications: 'At 18:00 in the station example, 0 kW PV and 2 kW nominal wind meet part of a 3 kW load. The residual jumps from 1 to 3 kW if wind is unavailable. Moving a 1 kW flexible process to noon reduces the shortage in the test to 2 kW and raises the noon demand by 1 kW.',
    practice: [
      ['A forecast gives PV generation of 6 kW, wind generation of 1 kW, and load of 5 kW. What is forecast net load?', 'Subtract generation from load, 5 − 6 − 1 = −2 kW. The negative value denotes surplus generation.'],
      ['A forecast gives PV generation of 6 kW, wind generation of 1 kW, and load of 5 kW. What can the operator do about the forecast surplus if the battery is full and export is unavailable?', 'Shift flexible demand into the surplus interval if possible. Curtail any surplus the site cannot use.'],
    ],
    check: ['Which evidence is especially relevant to planning reserve for tomorrow evening?', ['Annual mean solar yield alone', 'Nameplate sum alone', 'Time-aligned forecast error during similar evening hours'], 2, 'Decision-time forecast errors near the evening ramp help identify reserve and energy needs.'],
    sources: [chapter(12, 'off-grid and microgrids'), sources.integration, sources.pvwatts],
  }),
];

export const design = [
  lesson({
    id: 'microgrid-dispatch',
    title: 'Microgrid dispatch, sizing and reliability',
    summary: 'Track a hybrid station through surplus and deficit and search capacity choices against a reliability target.',
    outcome: 'Reconcile the accounts of AC energy and stored energy and explain how candidate sizes are compared.',
    prerequisites: ['forecasting-flexibility', 'long-duration-storage'],
    intuition: 'Imagine a cabin with a solar panel, a small wind turbine and one battery. Nobody can send more power. Each hour you use what you make, save what is left over and hope that it lasts through the night.',
    conceptFigures: {
      'Dispatch in chronological order': 'station-island',
      'Audit the two balances': 'two-ledgers',
      'Carry the battery state into the next interval': 'state-carry',
      'Optimise design with an explicit time model': 'candidate-grid',
    },
    lab: 'station-dispatch',
    labOptions: { view: 'sizing' },
    labPrompt: 'Step through the day and follow the battery. Then turn on the evening wind outage and find the block where energy goes missing. Raise the battery from 12 kWh to 24 kWh. Now only 0.99 kWh is missing. What limits the station now?',
    labModelNote: 'With the 24 kWh battery, the day has too little spare energy to fill it, so more battery alone cannot help. The station starts the day with an empty battery and has no outside supply. The rule is simple: serve the load first, then charge. Short peaks inside a block do not show.',
    concepts: [
      ['Dispatch in chronological order', String.raw`A microgrid must decide what to do in each time interval. Use local generation to serve demand, charge storage with spare energy when possible, and draw on storage during shortages. Carry the remaining charge into the next interval.

A **microgrid** is a small group of loads and local sources that are controlled together. This one is isolated, so it imports nothing. Each step uses available generation to serve load, charges from surplus, and discharges into deficit.

The **AC bus** is the shared connection where everything meets. With charge $C_t$ and discharge $D_t$ measured there, stored energy updates as $S_{t+1}=S_t+\eta_c C_t-D_t/\eta_d$.

Charge is limited by surplus, converter energy $P_c\Delta t$ and the empty space in the battery divided by $\eta_c$. Discharge is limited by deficit, $P_d\Delta t$ and $\eta_d S_t$.`],
      ['Audit the two balances', String.raw`At the bus, available generation plus discharge equals served load plus charge plus curtailment. Demand equals served plus unserved energy. Report how long the shortage lasts as well as how much energy is missing. A single event of 1 kW for 3 h and a 3 kW shortage for 1 h both produce 3 kWh unserved.

Also report how full the battery is at the start and the end. If the day must repeat, the battery has to finish as full as it began, or you must follow it over many days.`],
      ['Carry the battery state into the next interval', `Use a small version of the research station with a 6 kWh usable store, a 4 kW bidirectional converter, and 90% charge and discharge efficiencies. The first row starts empty. Each 2 h interval has an 8 kWh converter limit (4 kW × 2 h). AC flows and stored energy are measured at different boundaries.

| Interval | Generation / load (kW) | Bus energy before storage | Binding storage limit | AC charge / discharge (kWh) | Conversion loss (kWh) | Stored in → out (kWh) | Unserved (kWh) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 09–11 | 6 / 3 | 6 kWh surplus | Surplus 6 kWh | 6 / 0 | 0.60 | 0 → 5.40 | 0 |
| 11–13 | 1 / 4 | 6 kWh deficit | 90% × 5.40 kWh = 4.86 kWh AC | 0 / 4.86 | 0.54 | 5.40 → 0 | 1.14 |

The first row can accept all 6 kWh AC because the store has room for 6 × 0.90 = 5.40 kWh. In the second row, emptying that inventory delivers 4.86 kWh AC and loses 0.54 kWh in conversion. The remaining gap is 6 − 4.86 = 1.14 kWh. When comparing designs, carry the end inventory forward and sum unmet energy across rows.`],
      ['Optimise design with an explicit time model', 'For a small problem, list every sensible combination of sizes and test each one.\n\nLarger problems use an **optimiser**, a program that searches for the cheapest design that meets all the rules. Equipment that comes in whole units, or that is either on or off, makes the search harder. Check that the answer never charges and discharges at the same moment.\n\nThe rule used here, serve the load first and then charge, is called **greedy** because it never plans ahead. With forecasts or changing prices, saving the battery for later can be better. Voltage and control need separate studies.'],
    ],
    example: ['One interval from case A', 'At 09:00 generation is 8 × 0.75 + 4 × 0.25 = 7 kW, and load is 4 kW. There is 9 kWh of surplus over 3 h. The pack begins empty, charges with 9 kWh AC and reaches 8.1 kWh internal. At 12:00 another 12 kWh surplus arrives; only (12 − 8.1)/0.9 ≈ 4.33 kWh can be accepted. About 7.67 kWh is curtailed.'],
    practice: [['At 2 kW deficit for 3 h, with 2.7 kWh stored, 90% discharge efficiency and a 4 kW converter, find unserved energy.', 'Demand beyond generation is 6 kWh. The store can deliver 2.43 kWh AC. Unserved energy is 3.57 kWh.']],
    check: ['A design ends a test trace at 5 kWh stored. How should you compare it with a second test?', ['Give both cases the declared initial state and report ending state', 'Ignore the energy left at the end when projecting repeated cycles', 'Count end energy as AC already delivered'], 0, 'Energy left at the end is available later, within conversion and rate limits. The rules for the start and end affect comparisons.'],
    sources: [chapter(12, 'off-grid and microgrids'), sources.integration],
  }),
  lesson({
    id: 'discounted-cost',
    title: 'Discounted LCOE and LCOS',
    summary: 'Normalise future costs by delivered energy on a consistent lifetime boundary.',
    outcome: 'Calculate discounted unit cost and choose the right denominator for generation or storage.',
    prerequisites: ['microgrid-dispatch'],
    relevance: 'Economics uses powers and ratios. For example, (1 + 0.10)² = 1.21, so 121 credits at year two have a present value of 121 / 1.21 = 100 credits at a 10% annual rate.',
    intuition: 'Would you rather have 100 credits today or in ten years? Most people prefer today, because money can be put to work. Fair cost comparisons must include this waiting time.',
    conceptFigures: {
      'Discount costs and output consistently': 'shrinking-credits',
      'Use storage discharge for LCOS': 'storage-costs',
      'Apply levelised metrics to a defined service': 'cheap-but-absent',
    },
    lab: 'unit-cost',
    labPrompt: 'At a 5% discount rate, note the unit cost. Move the rate to 0% and then to 10%. Then shorten the lifetime from 20 to 10 years. Why does a high rate make a long lifetime matter less?',
    labModelNote: 'All years are alike. Real projects lose output with age and need replacements.',
    concepts: [
      ['Discount costs and output consistently', String.raw`Discounting expresses a future expense in today’s terms. Use the same timing rule for the energy in the denominator so candidates with different schedules are compared on the same basis.

The **present value** of an amount in year $t$ is that amount times $(1+r)^{-t}$, where $r$ is the **discount rate**. Prices that include inflation need a rate that includes it, called a **nominal** rate. Prices without inflation need a **real** rate.

The **levelised cost of electricity** (LCOE) divides all discounted costs by all discounted electricity delivered at a stated meter. Include the building cost in year zero, upkeep, replacements and removal, over the same number of years for each candidate.`],
      ['Use storage discharge for LCOS', 'The **levelised cost of storage** (LCOS) divides by the energy that the store gives back. Include the cost of the charging energy, upkeep, replacements and the store’s own use.\n\nIf the solar panels are already in the same sum, do not count their energy again as a charging cost.\n\nUsing the store more often spreads its fixed cost over more kWh, but can also wear it out sooner. State the timing, the end of life and whether charging is included.'],
      ['Apply levelised metrics to a defined service', 'A low LCOE does not say that power arrives when it is needed, or what the whole system costs. For the station, first keep only the designs that serve the load in the test cases. Then compare their costs.\n\nOne test day is not enough to claim a lifetime cost. That needs a typical year and an allowance for ageing.'],
    ],
    example: ['Two single-year cost boundaries', 'Generation costs 1000 credits now and 110 at year 1. It delivers 100 kWh at year 1. At 10%, present cost is 1100, present energy is 100/1.1, and LCOE is 12.10 credits/kWh. If the same costs are for storage with 80 kWh discharge and 55 credits charging cost in year 1, LCOS is (1000 × 1.1 + 110 + 55)/80 = 15.8125 credits/kWh.'],
    practice: [['All else equal, how does halving forecast storage discharge affect LCOS?', 'Holding discounted costs and energy timing constant, half the throughput doubles LCOS. In a real operating model charging and replacements may also change.']],
    check: ['Which denominator belongs in LCOS?', ['Installed battery kWh', 'Discounted discharge throughput', 'Discounted charging energy only'], 1, 'Storage service is measured at the discharge boundary across the analysis horizon.'],
    sources: [chapter(9, 'project appraisal'), sources.lcoe, sources.lcos],
  }),
  lesson({
    id: 'lifecycle-impacts',
    title: 'Life-cycle impacts, land and materials',
    summary: 'Compare designs with consistent service, environmental boundaries and uncertainty.',
    outcome: 'Build a transparent impact comparison and identify evidence still needed for a site decision.',
    prerequisites: ['bioenergy', 'marine-geothermal', 'discounted-cost'],
    intuition: 'A glass bottle and a paper cup both hold one drink. To compare them fairly, you ask how they were made, how often each is used and where it ends up. Energy projects need the same questions.',
    conceptFigures: {
      'Define the functional unit and inventory': 'life-stages',
      'Represent land, materials and recovery': 'two-footprints',
      'Compare uncertainty and constraints': ['spread-thinner', 'dominated'],
    },
    concepts: [
      ['Define the functional unit and inventory', 'Before comparing two projects, agree what useful service they both deliver. A functional unit is that common unit of service. Count the impacts needed to provide it over the same boundaries.\n\n**Life-cycle assessment** (LCA) adds up the impacts of that service from start to finish. Include mining, manufacturing, transport, construction, use, replacement, and end-of-life treatment.\n\nIf a battery charges from bought electricity, count the emissions of that electricity once. Greenhouse gases are added up as **kg CO₂e**, the amount of carbon dioxide with the same warming effect. Water, land and habitat need their own numbers.'],
      ['Represent land, materials and recovery', 'The **direct footprint** is the land under roads, pads and foundations. The **total project area** also includes the space between them. Report both, because roads can divide a habitat even when they cover little of it. Battery materials, copper, silicon and magnets are mined, refined and recycled in different ways.\n\nCollecting an old battery is not the same as recovering good material from it. Check what is really recovered before you give credit for recycling. A design with lower emissions can still use more water or harm more habitat.'],
      ['Compare uncertainty and constraints', 'Compare candidates that give the same service. Then change the uncertain inputs, such as battery life and capacity factor, and see if the order changes.\n\nA candidate is **dominated** when another is at least as good on every measure and better on one. You can drop it. Among the rest, each choice gives up something. Note the limits of the site as well, because a ranking by numbers cannot see them.'],
    ],
    example: ['Screen an inventory at common service', 'A project with 10,000 kg CO₂e of total modelled emissions and 250,000 kWh delivered over life gives 0.040 kg CO₂e/kWh. If delivered energy falls to 200,000 kWh with emissions unchanged, intensity rises to 0.050 kg CO₂e/kWh. Record factors, exclusions and lifetime assumptions.'],
    practice: [['A wind layout needs 2 ha of pads and roads across a 60 ha lease. Which is its land footprint?', 'Report both numbers with their definitions. Land occupied directly and total area affected by project spacing answer different questions.']],
    check: ['Two storage cases reach identical annual demand but one needs an extra battery replacement. What belongs in its cradle-to-grave inventory?', ['Replacement manufacturing and end-of-life treatment', 'Only the first pack because rated capacity is the same', 'Only the additional rated kWh'], 0, 'A service-equivalent inventory includes every pack needed over the stated lifetime.'],
    sources: [chapter(9, 'project appraisal'), sources.lca, sources.eroi],
  }),
];
