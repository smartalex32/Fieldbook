import { lesson } from './lesson.js';
import { chapter, sources } from './sources.js';

export const movingFluids = [
  lesson({
    id: 'wind-resource',
    title: 'Wind speed distributions and energy yield',
    summary: 'Pair a wind distribution with a turbine curve to estimate energy over a stated period.',
    outcome: 'Calculate energy from wind-speed bins and identify uncertainty in the site data.',
    prerequisites: ['resource-performance'],
    intuition: 'Two towns can have the same average rainfall, one with daily drizzle and one with rare storms. Wind sites differ in the same way. The turbine cares how often each wind speed comes, not only about the average.',
    conceptFigures: {
      'Measure the resource where the rotor operates': 'wind-with-height',
      'Combine the distribution and power curve': ['two-hours', 'wind-shares'],
      'Keep timing and uncertainty separate': 'evening-calm',
    },
    lab: 'wind-site',
    labPrompt: 'Compare the mean output with the curve at the mean wind speed. Then make the wind steadier by raising the shape from 2 to 4. What happens to the gap? Last, raise the windiness and see which speeds bring the energy.',
    labModelNote: 'The turbine is the 800 kW machine from the example. Wakes, repairs and cable losses are not included.',
    concepts: [
      ['Measure the resource where the rotor operates', 'The **hub** is the centre of the rotor. Measure the wind at that height. An **anemometer** on a mast measures it directly, and a **lidar** does it from the ground with laser light. Speed generally varies with height, terrain and how strongly the air mixes up and down. Temperature and pressure affect air density.\n\nRecord direction as well as speed. A **wind rose** shows how often the wind comes from each direction, which tells you which turbines will stand behind others. A few months of data may come from an unusual year. Look for gaps and compare with a long record nearby before you rely on them.'],
      ['Combine the distribution and power curve', String.raw`Look up how much power the turbine makes at each wind speed, then weight each result by how often that speed occurs. Using just the average wind speed can give a different result because the turbine responds differently at different speeds.

A **power curve** gives the average electrical output at each wind speed. Sort the measured speeds into ranges, called **bins**.

For bins with probabilities $p_i$ and curve powers $P(v_i)$, mean power is approximately $\sum_i p_iP(v_i)$. Multiply that mean by elapsed hours to estimate energy.

The **Weibull** model is a smooth curve often used to describe how wind speeds are spread. It gives $F(v)=1-\exp[-(v/c)^k]$ for speed $v\ge 0$, scale $c>0$ in m/s and shape $k>0$. The cumulative distribution function (CDF) gives the fraction at or below a speed. For example, if $F(6)=0.30$ and $F(9)=0.70$, the fraction above 6 and at or below 9 m/s is $0.70-0.30=0.40$. Assign 40% of the hours to that bin when weighting its representative power. Look at the measured bins and the extremes before you trust a fitted curve.`],
      ['Keep timing and uncertainty separate', 'A distribution is enough to estimate the mean energy. To size storage, or to see if the wind blows when people need power, you must keep the order in time.\n\nBuildings, trees and guesses about higher levels can make the estimate wrong. **Gross** yield comes straight from the power curve. **Net** yield is what is left after wakes, repairs, cable losses and curtailment. Count each loss once.'],
    ],
    example: ['Two measured intervals', 'At 6 and 12 m/s the illustrative curve gives about 88.9 and 800 kW. Each lasts 1 h, so energy is about 888.9 kWh, mean power 444.4 kW. The curve at the mean speed 9 m/s gives about 330.2 kW.'],
    applications: 'Preview the station’s nominal wind trace. Half the blocks run at half of rated AC power and the other half at a quarter. The average over the day is 0.375 of rated power, so a turbine rated at 4 kW provides 36 kWh over 24 h. Removing the last two blocks costs 12 kWh and changes the evening dispatch even though the earlier resource is unchanged.',
    practice: [['Wind lies in an off bin for 70% of the year and in a 400 kW bin for the rest. The turbine rating is 800 kW. Estimate gross capacity factor.', 'Mean power is 0.3 × 400 = 120 kW and gross capacity factor is 120/800 = 15%. The timing of productive hours remains unknown.']],
    check: ['What does a speed histogram alone let you estimate with a suitable curve?', ['Longest continuous outage', 'Timestamp of an evening shortfall', 'Gross mean power'], 2, 'Weight curve power by bin frequencies. Outage sequences and coincidence require chronology.'],
    sources: [chapter(2, 'wind resource'), sources.windSpec],
  }),
  lesson({
    id: 'wind-turbines',
    title: 'Rotor aerodynamics and turbine operating regimes',
    summary: 'Distinguish incident wind, the ideal extraction ceiling and real electrical output.',
    outcome: 'Compute incident and limiting power and interpret a turbine curve and farm losses.',
    prerequisites: ['wind-resource'],
    intuition: 'Put your hand out of a moving car and the push grows quickly as the car speeds up. A turbine feels this too. Going from 5 to 10 m/s brings eight times the power, so the machine must catch weak wind well and survive strong wind.',
    conceptFigures: {
      'Moving air transfers momentum': ['air-tube', 'blade-forces'],
      'Why the rotor cannot take it all': 'betz-tube',
      'Operate through wind regimes': 'control-regions',
      'Place turbines in the real flow': 'wake-behind',
    },
    lab: 'wind-curves',
    labPrompt: 'Move the wind from 6 m/s to 12 m/s, and then to 24 m/s. Which two powers keep growing? Why does the turbine choose to let power go above 12 m/s? Last, go to 25 m/s and see what the turbine does.',
    labModelNote: 'The curve is an invented one for steady wind. Real turbines ride out gusts and wait for the wind to calm before they start again.',
    concepts: [
      ['Moving air transfers momentum', String.raw`Over swept area $A=\pi R^2$ for a circular rotor of radius $R$, an upstream stream at speed $v$ and density $\rho$ carries $P_{\mathrm{wind}}=\tfrac12\rho A v^3$. The blade moves, so the air it meets comes partly from the wind and partly from its own motion.

**Lift** pushes across that air flow, and part of it turns the rotor. **Drag** pushes along the flow and holds it back. The **tip speed ratio** compares the speed of the blade tip with the wind: $\lambda=\omega R/v$, where $\omega$ is angular speed. The controller can change the rotor speed and the **pitch**, which is the angle of the blades.`],
      ['Why the rotor cannot take it all', String.raw`The rotor gets energy by slowing the air. Air still has to pass through and move away behind the rotor, so the machine cannot capture all the energy in the incoming wind.

The simplest model replaces the rotor with a thin disc that slows the air. The number $a$ says how much the air has slowed when it reaches the disc. The speed is $v(1-a)$ at the disc and $v(1-2a)$ far behind it.

The **power coefficient** $C_p$ is the share of the wind’s power that is taken. The model gives $C_p=4a(1-a)^2$. This is largest at $a=1/3$, where it is $16/27$, or about 59%. That is the **Betz limit**. Real blades, losses at the tips and drag bring the share down. The gearbox and generator lose a little more.`],
      ['Operate through wind regimes', 'Below the **cut-in** speed the wind is too weak and nothing is exported. From there up to the **rated** speed the controller takes as much as it can.\n\nAbove rated speed the blades turn to spill wind and keep the power steady. At the **cut-out** speed the turbine may stop to protect itself, and it restarts only when the wind is clearly lower.\n\nThe standard IEC 61400-12-1 asks for a measured curve and its uncertainty. A curve from a brochure cannot prove what a site will yield.'],
      ['Place turbines in the real flow', 'A **wake** is the slower, rougher air behind a turbine. Wide spacing gives each turbine more wind but needs more land, cable and road.\n\nOffshore sites can have strong wind. Foundations, storms, sea cables and difficult repairs add cost and lost time. On land, hills, roads, wildlife and the distance to homes shape the layout.'],
    ],
    example: ['Same rotor, three power numbers', 'At 12 m/s a 50 m diameter rotor sees about 2.08 MW in air at 1.225 kg/m³. Betz bounds ideal extraction at about 1.23 MW. The lab turbine supplies 0.8 MW at its electrical meter. Compare the three at the same wind speed and rotor area.'],
    practice: [['Below rated, a wake lowers inflow speed by 10%. What happens to incident kinetic power at fixed density and area?', 'It drops to 0.9³ = 72.9% of the original. Electrical power needs the turbine curve and may cross a regime boundary.']],
    check: ['Why can electrical output be zero while the ideal extraction ceiling rises at very high speed?', ['The wind contains no energy above rated speed', 'The plant can stop at cut-out to manage loads', 'The Betz fraction becomes zero at cut-out'], 1, 'Cut-out is an equipment operating decision. The ideal kinetic-energy calculation still rises with wind speed.'],
    sources: [chapter(2, 'wind turbines'), sources.wind, sources.windSpec],
  }),
  lesson({
    id: 'hydropower',
    title: 'Hydropower and pumped reservoirs',
    summary: 'Use head and flow to estimate turbine power, storage and constraints.',
    outcome: 'Compute generation power from net head and distinguish reservoir energy from turbine rating.',
    prerequisites: ['conversion-limits'],
    figureAfter: 'Head, flow and stored water',
    intuition: 'Water that drops from a tall tap hits harder than water from a low one, and a wide pipe carries more than a thin one. Drop and flow are the two numbers that decide the power of a hydro plant.',
    conceptFigures: {
      'Pump uphill, generate downhill': 'pumped-cycle',
      'Reserve water for other services': 'reservoir-claims',
    },
    lab: 'head-and-flow',
    labPrompt: 'Halve the flow from 2 to 1 m³/s. What happens to the power, the time and the energy? Then return to 2 m³/s and double the head. Which of the three grow now?',
    labModelNote: 'The head stays the same while the store empties. In a real reservoir it falls with the water level.',
    concepts: [
      ['Head, flow and stored water', String.raw`A turbine gets more energy from each cubic metre of water when the usable drop is larger. It can deliver more power if more water passes through, up to its operating limits.

**Head** is the height that the water drops. **Net head** $H$ is what remains at the turbine after friction in the intake and pipes. **Flow** $Q$ is the volume that passes each second. For water density $\rho$, gravity $g$ and combined turbine-generator efficiency $\eta$, exported power is $P=\rho gQH\eta$ in W using SI.

A dam with a reservoir can hold water back and choose when to use it. A **run-of-river** plant stores little, so its output follows the river.

An **impulse** turbine is driven by jets of water and suits a high head. A **reaction** turbine runs full of water and suits a lower head with more flow.`],
      ['Pump uphill, generate downhill', String.raw`A two-reservoir plant stores gravitational energy. For constant head, the energy stored by a volume $V$ is $\rho gHV$ joules. If the head changes a lot, add up the energy layer by layer.

The pumps use more energy than the water gains, and the turbine returns less than the water gives up. An **open-loop** plant is connected to a river or another natural flow. A **closed-loop** plant is not.`],
      ['Reserve water for other services', 'Not all the water is free to use. Fish and plants need a minimum flow, sediment must move on, and the river below must not rise or fall too fast. Farms and towns need water too.\n\nA reservoir may have to keep empty space for floods even when there is plenty of water. When a release today leaves less for tomorrow, follow the reservoir through time instead of using averages.'],
    ],
    example: ['A 30 m net head', 'At 2 m³/s, 1000 kg/m³ and 85% efficiency, 1000 × 9.81 × 2 × 30 × 0.85 gives 500.31 kW. If 7200 m³ is available at that head and the flow stays constant, the run lasts one hour and supplies about 500 kWh.'],
    practice: [['At the same head and efficiency, flow falls to 1 m³/s. What changes?', 'Power halves to about 250 kW. For the same available volume the release takes twice as long, so total energy would be unchanged under those fixed assumptions.']],
    check: ['A closed-loop reservoir was filled by electric pumps. What supplies the energy delivered by its turbine?', ['The turbine adds net primary energy', 'The closed-loop label implies river inflow', 'Previously stored gravitational energy'], 2, 'Water was lifted using electrical work. Losses make returned electricity smaller than the input.'],
    sources: [chapter(3, 'hydropower'), sources.hydro, sources.pumped],
  }),
];

export const alternative = [
  lesson({
    id: 'marine-geothermal',
    title: 'Marine and geothermal resources',
    summary: 'Tell which resource drives each technology, from moving seawater to heat below ground.',
    outcome: 'Screen sites by resource, delivery profile, thermal limits and environmental evidence.',
    prerequisites: ['hydropower', 'wind-turbines'],
    intuition: 'The sea rises and falls, its waves carry storms from far away, and the ground gets warmer as you dig. Each of these can drive a machine, but each keeps its own timetable.',
    conceptFigures: {
      'Tidal range and current': 'tide-two-ways',
      'Waves and ocean thermal gradients': ['wave-machines', 'ocean-layers'],
      'Geothermal heat and electricity': 'steam-three-ways',
    },
    concepts: [
      ['Tidal range and current', 'A **tidal barrage** or lagoon holds back water and uses the difference in level, like a hydro plant with a small head.\n\nA **tidal-stream** rotor stands in the current, like a wind turbine under water.\n\nThe Moon and Sun drive the tides, so their timing is known years ahead. The strength still changes. **Spring tides** are strong and come about every two weeks, with weak **neap tides** between them. At **slack water** the current stops before it turns. Wildlife, ships and salt water limit where the machines can go and how long they last.'],
      ['Waves and ocean thermal gradients', 'A **point absorber** is a float that moves up and down with the waves. An **oscillating water column** is a chamber where the waves push air through a turbine. The power depends on wave height and on **period**, the time between waves. Surviving storms can be the hardest part of the design.\n\nOcean thermal energy conversion (OTEC) uses warmer surface water and colder deep water. The small temperature difference means a low Carnot limit, and moving so much water takes work.'],
      ['Geothermal heat and electricity', 'Hydrothermal plants use a natural source of hot fluid. Dry steam feeds a turbine directly, flash systems lower hot-water pressure to produce steam, and binary systems heat a separate working fluid.\n\n**Enhanced geothermal systems** open cracks in hot rock that water could not pass through before. Water that is too cool to make much electricity can still heat buildings. Four questions decide if a site works. Can the used water go back underground? Do its minerals block the pipes? Does the rock cool too fast? Could the work cause small earthquakes?'],
    ],
    example: ['Two different screens', 'An OTEC site at 300 K warm and 280 K cold has a best possible efficiency of 6.7% before pump losses. At a geothermal site between 400 K and 300 K it is 25%. A nearby process using geothermal heat directly avoids the electric heat-engine stage if temperatures match.'],
    practice: [['A tidal site is highly predictable. Can a station rely on its full output every hour?', 'No. Include slack tides, the strength of each cycle and the coincidence of those troughs with demand. Pairing with storage or another source can cover gaps.']],
    check: ['Which geothermal pathway transfers heat to a second fluid before driving a turbine?', ['Dry steam', 'Binary cycle', 'Tidal range'], 1, 'A binary plant separates the geothermal fluid loop from a turbine working-fluid loop.'],
    sources: [chapter(7, 'marine energy'), sources.marine, sources.geothermal],
  }),
  lesson({
    id: 'bioenergy',
    title: 'Bioenergy, feedstocks and useful heat',
    summary: 'Translate a fuel inventory into useful output and screen feedstock and land constraints.',
    outcome: 'Calculate electric and thermal outputs from an as-received fuel and name the controlling sustainability assumptions.',
    prerequisites: ['conversion-limits'],
    intuition: 'Try to light a campfire with wet logs. Much of the heat goes into drying the wood. Bioenergy starts with the same questions: how much real fuel is in the load, and who will use the heat?',
    conceptFigures: {
      'Choose a conversion pathway': 'biomass-routes',
      'Account for mass, moisture and useful demand': ['wet-and-dry', 'useful-heat'],
      'Include sourcing and counterfactuals': 'regrowth',
    },
    concepts: [
      ['Choose a conversion pathway', 'Combustion releases heat directly for a boiler or process. **Gasification** heats biomass with little air and makes a fuel gas that must be cleaned. **Anaerobic digestion** lets microbes work without air and makes **biogas**, rich in methane, from wet material. **Fermentation** turns sugars into liquid fuel.\n\nThe raw material is called the **feedstock**. Wastes, crops and algae differ in how wet they are, when they arrive and what else they could be used for.'],
      ['Account for mass, moisture and useful demand', String.raw`Wet feedstock weighs more than its dry material alone. Use the mass and heating value on the same moisture basis when estimating how much fuel energy the plant receives.

On a consistent heating-value basis, $P_{\rm fuel}=\dot m LHV$ with mass flow $\dot m$ in kg/s and lower heating value (LHV) in J/kg on the same moisture basis. LHV leaves exhaust water as vapour.

A **combined heat and power** plant supplies both electricity and useful heat. Electricity can travel to a load through a grid; heat recovery needs an actual local user, schedule and adequate temperature.`],
      ['Include sourcing and counterfactuals', 'New plants can take up the carbon that burning released, but only as fast as they grow. Clearing land, fertiliser, trucks, smoke and leaking methane also count.\n\nWaste might have caused emissions anyway if nobody had used it. What would have happened without the project is called the **counterfactual**. State it before you claim a benefit, and compare over the same number of years.'],
    ],
    example: ['A residue-fired plant', 'At 0.1 kg/s and as-received LHV 12 MJ/kg the thermal input is 1.2 MW. Electrical efficiency of 30% gives 0.36 MW electric. If 0.48 MW of heat is recovered and a process accepts 0.30 MW, useful combined output is 0.66 MW and utilisation is 55%.'],
    practice: [['What happens to the example utilisation when the process shuts down?', 'With no heat user the useful output is 0.36 MW and utilisation is 30%, assuming electrical output is unchanged.']],
    check: ['Which report supports comparing two biomass fuels?', ['A zero-carbon assumption for both', 'Dry fuel energy multiplied by wet mass without adjustment', 'Comparable moisture basis and a stated land-use and sourcing boundary'], 2, 'Moisture affects available energy, and sourcing and land-use assumptions determine much of the impact.'],
    sources: [chapter(8, 'bioenergy'), sources.resource, sources.lca, sources.wood, sources.regrowth],
  }),
  lesson({
    id: 'battery-chemistry',
    title: 'Battery reactions and chemistry choices',
    summary: 'Trace charge through a cell and compare practical trade-offs among battery families.',
    outcome: 'Explain the ion and electron paths, compute a nominal pack energy and choose a chemistry to investigate.',
    prerequisites: ['energy-power'],
    figureAfter: 'Two paths through a cell',
    intuition: 'Picture two rooms joined by a wall and a long corridor. Small guests may slip through the wall, but electrons must use the corridor. A battery makes them do useful work on the way.',
    conceptFigures: {
      'From cell to pack': 'pack-of-cells',
      'Match chemistry to service': 'chemistry-choices',
    },
    lab: 'cell-paths',
    labPrompt: 'Play the discharge and follow one electron and one ion. Then choose Charge. Which paths turn round? Double the current and compare the time for a full run.',
    labModelNote: 'The cell holds 100 Ah at every current and has a steady 3.2 V. Real cells give less at high currents, and their voltage changes.',
    concepts: [
      ['Two paths through a cell', 'During discharge, electrons travel through the outside circuit and power the load. Ions move inside the cell to balance the charge as the reactions proceed.\n\nA cell has two **electrodes**, one negative and one positive. During discharge the negative electrode gives up electrons, which is called **oxidation**. The positive electrode takes them in, which is **reduction**.\n\n**Ions** are atoms with an electric charge. They cross the liquid between the electrodes, the **electrolyte**. A **separator** lets ions through but blocks electrons. During charge an outside source drives the reactions backwards.\n\nIn the illustrated lithium-ion cell, follow both paths during discharge from the negative electrode to the positive electrode. Electrons go around through the external load, and lithium ions cross the electrolyte and separator inside the cell. During charge both paths reverse. The charger takes electrons from the positive terminal and supplies them at the negative terminal, while lithium ions cross internally from positive to negative.'],
      ['From cell to pack', String.raw`**Charge** in ampere-hours (Ah) says how much current a cell can give and for how long, under stated conditions.

Approximate nominal energy is $V_{\mathrm{nom}}Q_{\mathrm{Ah}}$ in Wh. This is an estimate, because the voltage falls a little as the cell empties.

Series cells add voltages while pack Ah stays the same for matched cells. Identical parallel paths add Ah at the same voltage. Pack performance also depends on cooling, connections and converter limits.`],
      ['Match chemistry to service', 'Lithium iron phosphate (LFP) and nickel manganese cobalt oxide (NMC) are two kinds of lithium-ion cell, named after the material of the positive electrode. LFP needs no nickel or cobalt. It usually stores less energy per kilogram than NMC cells built for high energy.\n\n**Lead–acid** is old, well known and heavy. How deeply it is discharged and how well it is looked after decide how long it lasts.\n\n**Sodium-ion** uses more common materials. Check its energy per kilogram and its behaviour in the cold with the maker’s data. **Flow batteries** keep their chemicals in tanks, so the energy and the power can be sized separately, within limits.'],
    ],
    example: ['Nominal energy of a virtual pack', 'One 3.2 V, 100 Ah cell has about 3.2 × 100 = 320 Wh of nominal energy. For example, 100 Ah can describe 10 A for 10 h at an appropriate discharge rating. Wh counts the delivered energy and depends on voltage. Four matched cells in series give 12.8 V and 100 Ah, or 1,280 Wh nominal. Two identical parallel strings give 12.8 V and 200 Ah, or about 2.56 kWh nominal. The operating window and converter losses determine what reaches a load.'],
    practice: [
      ['Two matched 3.6 V, 5 Ah cells are connected in series. What is the pack charge capacity?', 'The same current passes through both cells, so the series pack retains 5 Ah of charge capacity.'],
      ['Two matched 3.6 V, 5 Ah cells are connected in series. What is the pack\'s nominal energy?', 'Voltage adds to 7.2 V. At 5 Ah, nominal energy is about 7.2 V × 5 Ah = 36 Wh.'],
      ['Two matched 3.6 V, 5 Ah cells are connected in series. Which path carries electrons during discharge?', 'Electrons travel through the external load from the negative terminal toward the positive terminal. Ions carry charge through the cell electrolyte.'], ['Why does a separator need to conduct ions while blocking electrons?', 'Ion transport balances charge within the cell. Blocking a direct electronic path sends electrons through the load and helps prevent an internal short.'],
    ],
    check: ['What is the nominal charge capacity of three identical 50 Ah cells in series?', ['50 Ah', '150 Ah', '16.7 Ah'], 0, 'Matched series cells carry the same current. Their voltages add, and their nominal charge capacity stays at 50 Ah.'],
    sources: [chapter(11, 'energy storage'), sources.storage],
  }),
];
