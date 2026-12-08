import { lesson } from './lesson.js';
import { chapter, sources } from './sources.js';

export const movingFluids = [
  lesson({
    id: 'wind-resource',
    title: 'Wind speed distributions and energy yield',
    summary: 'Pair a wind distribution with a turbine curve to estimate energy over a stated period.',
    outcome: 'Calculate energy from wind-speed bins and identify uncertainty in the site data.',
    prerequisites: ['resource-performance'],
    lab: 'wind-curves',
    labPrompt: 'Compare electrical power at 6 m/s and 12 m/s. Explain why the average of the two powers differs from the power at 9 m/s.',
    labModelNote: 'Use the plotted steady-state illustrative curve as a lookup. The site distribution and downtime are external to this lab.',
    concepts: [
      ['Measure the resource where the rotor operates', 'A hub-height anemometer or lidar estimates wind at representative heights. Speed generally varies with height, terrain and atmospheric stability. Temperature and pressure affect air density. Record direction as well as speed; a direction distribution (wind rose) helps anticipate wake exposure. Check the averaging interval, data recovery and long-term correction before scaling a short campaign.'],
      ['Combine the distribution and power curve', String.raw`Look up how much power the turbine makes at each wind speed, then weight each result by how often that speed occurs. Using just the average wind speed can give a different result because the turbine responds differently at different speeds.

A power curve associates wind speed with average electrical output under specified conditions. For bins with probabilities $p_i$ and curve powers $P(v_i)$, mean power is approximately $\sum_i p_iP(v_i)$. Multiply that mean by elapsed hours to estimate energy. A Weibull model gives $F(v)=1-\exp[-(v/c)^k]$ for speed $v\ge 0$, scale $c>0$ in m/s and shape $k>0$. The cumulative distribution function (CDF) gives the fraction at or below a speed. For example, if $F(6)=0.30$ and $F(9)=0.70$, the fraction above 6 and at or below 9 m/s is $0.70-0.30=0.40$. Assign 40% of the hours to that bin when weighting its representative power. Inspect measured bins and extremes before fitting.`],
      ['Keep timing and uncertainty separate', 'A fitted distribution can support a mean-yield estimate; preserving time order is essential for storage sizing and coincidence with demand. Tall obstacles and imperfect extrapolation can bias mean yield. Compare gross curve-based yield against net yield after wake, availability, electrical loss and curtailment. Apply losses at their context rather than counting the same outage in two factors.'],
    ],
    example: ['Two measured intervals', 'At 6 and 12 m/s the illustrative curve gives about 88.9 and 800 kW. Each lasts 1 h, so energy is about 888.9 kWh, mean power 444.4 kW. The curve at the mean speed 9 m/s gives about 330.2 kW.'],
    applications: 'Preview the station’s nominal wind trace. Half the blocks use a 0.50 AC capacity fraction and half use 0.25. Its period-average fraction is 0.375, so a 4 kW nameplate provides 36 kWh over 24 h. Removing the last two blocks costs 12 kWh and changes the evening dispatch even though the earlier resource is unchanged.',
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
    lab: 'wind-curves',
    labPrompt: 'Move Wind speed from 12 m/s to 25 m/s. Compare the electrical curve with the rising ideal extraction ceiling.',
    labModelNote: 'The synthetic rotor has constant density, instantaneous cut-out and a piecewise curve. Actual control, restart hysteresis, turbulence, density corrections and measurement uncertainty affect output.',
    concepts: [
      ['Moving air transfers momentum', String.raw`Over swept area $A=\pi R^2$ for a circular rotor of radius $R$, an upstream stream at speed $v$ and density $\rho$ carries $P_{\mathrm{wind}}=\tfrac12\rho A v^3$. A blade sees relative air velocity from both wind and rotation. Lift has a tangential component that produces torque; drag reduces performance. Tip speed ratio is $\lambda=\omega R/v$, where $\omega$ is angular speed. Blade pitch and rotor speed adjust the operating condition.`],
      ['Why the rotor cannot take it all', String.raw`The rotor gets energy by slowing the air. Air still has to pass through and move away behind the rotor, so the machine cannot capture all the energy in the incoming wind.

An ideal one-dimensional actuator disc slows the air while leaving a moving wake so mass can pass through. With axial induction $a$ the disc speed is $v(1-a)$ and far-wake speed is $v(1-2a)$ in this ideal model. Momentum balance gives $C_p=4a(1-a)^2$, maximised at $a=1/3$, hence the Betz limit $16/27$. Finite blades, tip losses and drag reduce shaft capture, and the drivetrain and generator further reduce electrical output.`],
      ['Operate through wind regimes', 'Below cut-in there is no exported generation. Below rated speed the controller seeks efficient capture. Near and above rated, pitch or another control limits power and loads. At cut-out a turbine may shut down for protection and restart below a lower threshold. IEC 61400-12-1 calls for a measured curve and uncertainty assessment; a brochure or synthetic curve alone cannot establish site yield.'],
      ['Place turbines in the real flow', 'Wakes have slower and more turbulent air. Spacing and prevailing directions trade array yield against land, cables and access. Offshore sites can have strong resources but foundations or floating moorings, storms, subsea export and maintenance access affect costs and availability. Onshore terrain, roads, habitat and community setbacks shape feasible layout.'],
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
    concepts: [
      ['Head, flow and stored water', String.raw`A turbine gets more energy from each cubic metre of water when the usable drop is larger. It can deliver more power if more water passes through, up to its operating limits.

Net head $H$ is the effective head across the turbine after intake and conveyance losses. For water density $\rho$, gravity $g$, volumetric flow $Q$ and combined turbine-generator efficiency $\eta$, exported power is $P=\rho gQH\eta$ in W using SI. Impoundments can shift release timing. Run-of-river plants usually have less buffering and output follows usable river flow. High-head impulse turbines and lower-head reaction turbines suit different flow/head combinations.`],
      ['Pump uphill, generate downhill', String.raw`A two-reservoir plant stores gravitational energy. For constant head, internal energy for a volume $V$ is $\rho gHV$ joules. For variable head integrate over volume. Pump input exceeds potential energy added, and electrical output is below potential energy removed. Open-loop schemes are continuously connected to naturally flowing water; closed-loop schemes are not. Both require site and operating assessment.`],
      ['Reserve water for other services', 'Environmental flows, fish passage, sediment movement, inundation and downstream ramp rates can constrain energy. Drought and competing water use affect long-term reliability; flood management can constrain storage even when water is plentiful. Use the applicable net head and flow duration distribution and simulate storage if releases are time-coupled.'],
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
    concepts: [
      ['Tidal range and current', 'A tidal barrage or lagoon uses water-level difference, with power governed by usable head and turbine flow. Tidal-stream rotors use the kinetic energy of tidal currents. Astronomical prediction gives a strong timing baseline; spring–neap and slack-tide variations still matter for energy and service. Nearshore ecology, navigation and corrosion influence siting and lifetime.'],
      ['Waves and ocean thermal gradients', 'Point absorbers and oscillating water columns convert wave-driven motion using hydraulic, pneumatic or electrical power take-off. Wave height and period matter together and survival in storms can dominate design. Ocean thermal energy conversion (OTEC) uses warmer surface water and colder deep water. A small absolute temperature difference creates a small Carnot ceiling and moving large water volumes consumes work.'],
      ['Geothermal heat and electricity', 'Hydrothermal plants use a natural source of hot fluid. Dry steam feeds a turbine directly, flash systems lower hot-water pressure to produce steam, and binary systems heat a separate working fluid. Enhanced geothermal systems aim to improve access to heat in otherwise low-permeability rock. Direct heat or a heat network can make use of temperatures too low for attractive electrical yield. Reinjection, water chemistry, thermal drawdown and induced seismicity shape feasibility.'],
    ],
    example: ['Two different screens', 'An OTEC site at 300 K warm and 280 K cold has a reversible ceiling of 6.7% before pump losses. At a geothermal site between 400 K and 300 K it is 25%. A nearby process using geothermal heat directly avoids the electric heat-engine stage if temperatures match.'],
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
    concepts: [
      ['Choose a conversion pathway', 'Combustion releases heat directly for a boiler or process. Gasification converts biomass to a fuel gas that needs conditioning. Anaerobic digestion uses microbes to produce methane-rich biogas from suitable wet material. Fermentation can produce liquid fuels from sugars. Residues, dedicated crops and algae have different moisture, seasonality, processing and competing uses.'],
      ['Account for mass, moisture and useful demand', String.raw`Wet feedstock weighs more than its dry material alone. Use the mass and heating value on the same moisture basis when estimating how much fuel energy the plant receives.

On a consistent heating-value basis, $P_{\rm fuel}=\dot m LHV$ with mass flow $\dot m$ in kg/s and lower heating value (LHV) in J/kg on the same moisture basis. LHV leaves exhaust water as vapour. A combined heat and power plant supplies both electricity and useful heat. Electricity can travel to a load through a grid; heat recovery needs an actual local user, schedule and adequate temperature.`],
      ['Include sourcing and counterfactuals', 'Biogenic carbon can cycle through regrowth, but feedstock supply, land-use change, regrowth timing, fertiliser, truck movements, pollutants and methane leakage determine impacts. A waste stream may have emissions under its alternative disposal route. Make that counterfactual explicit before assigning credits and compare over a common time horizon.'],
    ],
    example: ['A residue-fired plant', 'At 0.1 kg/s and as-received LHV 12 MJ/kg the thermal input is 1.2 MW. Electrical efficiency of 30% gives 0.36 MW electric. If 0.48 MW of heat is recovered and a process accepts 0.30 MW, useful combined output is 0.66 MW and utilisation is 55%.'],
    practice: [['What happens to the example utilisation when the process shuts down?', 'With no heat user the useful output is 0.36 MW and utilisation is 30%, assuming electrical output is unchanged.']],
    check: ['Which report supports comparing two biomass fuels?', ['A zero-carbon assumption for both', 'Dry fuel energy multiplied by wet mass without adjustment', 'Comparable moisture basis and a stated land-use and sourcing boundary'], 2, 'Moisture affects available energy, and sourcing and land-use assumptions determine much of the impact.'],
    sources: [chapter(8, 'bioenergy'), sources.resource, sources.lca],
  }),
  lesson({
    id: 'battery-chemistry',
    title: 'Battery reactions and chemistry choices',
    summary: 'Trace charge through a cell and compare practical trade-offs among battery families.',
    outcome: 'Explain the ion and electron paths, compute a nominal pack energy and choose a chemistry to investigate.',
    prerequisites: ['energy-power'],
    figureAfter: 'Two paths through a cell',
    concepts: [
      ['Two paths through a cell', 'During discharge, electrons travel through the outside circuit and power the load. Ions move inside the cell to balance the charge as the reactions proceed.\n\nDuring discharge, oxidation at the negative electrode supplies electrons to the external circuit and reduction at the positive electrode consumes them. Ions carry charge through the electrolyte. A separator resists electronic conduction while permitting ionic transport. During charge an external source drives reverse reactions in a rechargeable cell. In the illustrated lithium-ion cell, follow both paths during discharge from the negative electrode to the positive electrode. Electrons go around through the external load, and lithium ions cross the electrolyte and separator inside the cell. During charge both paths reverse. The charger takes electrons from the positive terminal and supplies them at the negative terminal, while lithium ions cross internally from positive to negative.'],
      ['From cell to pack', String.raw`Rated charge in ampere-hours (Ah) measures available electrical charge under stated conditions. Approximate nominal energy is $V_{\mathrm{nom}}Q_{\mathrm{Ah}}$ in Wh. True discharge energy integrates voltage against removed charge because voltage changes during discharge. Series cells add voltages while pack Ah stays the same for matched cells. Identical parallel paths add Ah at the same voltage. Pack performance also depends on cooling, connections and converter limits.`],
      ['Match chemistry to service', 'Lithium iron phosphate (LFP) and nickel manganese cobalt oxide (NMC) trade mass and volume against materials, thermal behaviour and cycling requirements. LFP avoids nickel and cobalt in the cathode and typically has lower specific energy than energy-oriented NMC cells. Lead–acid has a mature supply chain and needs application-specific depth and upkeep assumptions. Sodium-ion changes the material supply mix; verify energy density and cold behaviour with vendor data. Flow batteries circulate liquid reactants and allow tank energy and stack power to be scaled separately within practical limits.'],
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
