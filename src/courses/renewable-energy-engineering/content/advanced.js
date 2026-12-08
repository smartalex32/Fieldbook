import { lesson } from './lesson.js';
import { chapter, sources } from './sources.js';

export const operations = [
  lesson({
    id: 'battery-performance',
    title: 'Battery state, rates and losses',
    summary: 'Convert nominal ratings into usable energy and understand limits set by the battery management system.',
    outcome: 'Calculate usable energy, discharge duration and round-trip efficiency at a specified boundary.',
    prerequisites: ['battery-chemistry'],
    lab: 'battery-charging',
    labPrompt: 'Keep the start at 20% and the maximum rate at 0.50C. Compare the current after 1 h and 1.5 h. At what point does the state-of-charge curve stop rising?',
    labModelNote: 'The 80% transition, 95% stop and linear taper of current with remaining charge are synthetic. The model keeps capacity fixed and omits pack voltage, thermal limits, precharge and ageing. Use manufacturer specifications for operating decisions.',
    concepts: [
      ['State and available energy', 'State of charge (SOC) commonly means charge remaining relative to effective capacity. Energy-based SOC instead divides remaining energy by an energy capacity; state the convention. Depth of discharge (DOD) is the discharged fraction over a cycle or the complement of SOC when measured from full. State of health (SOH) can express retained capacity versus new or indicate another ageing property such as resistance. An 80% capacity SOH does not establish 80% power capability.'],
      ['Power is a separate constraint', String.raw`A C-rate uses current divided by rated charge capacity: 1C means a current numerically equal to the Ah rating in amperes. It would traverse that charge in an hour under constant current and unchanged effective capacity. For a power model with usable stored energy $S$ and discharge efficiency $\eta_d$, a constant AC discharge $P_d$ lasts at most $S\eta_d/P_d$ hours. The converter, cell voltage, temperature and current limits may shorten it.`],
      ['Charging slows near the voltage limit', 'In one common lithium-ion charging profile, a charger first regulates current, then regulates voltage as the battery reaches its voltage limit. Current tapers during the voltage-regulated phase. A charger terminates at its configured end condition. At a constant 0.50C with effective capacity equal to rated capacity and unit charge efficiency, gaining 60 percentage points takes 1.2 h. A taper then changes the slope, so the initial rate cannot predict the whole charging time.'],
      ['Measure the whole cycle and protect the pack', 'Round-trip efficiency compares the energy you get back with the energy you put in when the battery finishes at the same state it started at. Include inverter, cooling, controls and idle consumption if their meter crosses the selected boundary. Calendar ageing proceeds over time, and cycle ageing depends on throughput, DOD, temperature and rate. A battery management system (BMS) monitors cells, estimates state, balances cells and enforces protective boundaries. Current integration drifts with sensor bias and can be corrected with state estimation and validated references. IEC 61427-2 scopes on-grid secondary battery tests; a site AC meter includes additional interfaces.'],
    ],
    example: ['Usable window of an ageing pack', 'A 20 kWh pack retains 90% energy capacity and operates between 20% and 90% energy SOC. The window is 20 × 0.90 × 0.70 = 12.6 kWh internal. At 90% discharge efficiency it delivers 11.34 kWh AC over that window. At 4 kW AC that is about 2.84 h if voltage, temperature and power limits permit.'],
    practice: [
      ['What discharge current is 0.5C for a 120 Ah cell?', '0.5 × 120 A = 60 A.'],
      ['How much charge leaves a 120 Ah cell that sustains a 0.5C discharge for one hour?', 'At 60 A for one hour, the cell supplies 60 Ah. Delivered energy also depends on the voltage over that hour.'],
    ],
    check: ['A pack returns 8.1 kWh AC from 10 kWh AC with matched endpoint state. What is AC round-trip efficiency?', ['90%', '81%', '19%'], 1, 'Divide the energy delivered at the AC boundary by the energy supplied at that boundary.'],
    sources: [chapter(11, 'battery storage'), sources.storage, sources.batterySpec, sources.charging],
  }),
  lesson({
    id: 'long-duration-storage',
    title: 'Thermal, mechanical, flow and hydrogen storage',
    summary: 'Compare storage chains by output form, duration and site constraints.',
    outcome: 'Select candidates for a service and estimate usable capacity or returned energy on a common boundary.',
    prerequisites: ['battery-performance', 'hydropower'],
    concepts: [
      ['Store useful heat or cold', String.raw`One tank stores more heat by getting hotter. A store that freezes or melts can also exchange energy while its temperature stays near the melting point.

Sensible storage changes temperature, with $E=mc_p\Delta T$ at constant specific heat $c_p$. Latent storage uses a phase transition, adding $mL$ for mass $m$ and latent heat $L$. Water tanks and molten salt couple to thermal services. Delivering electricity later adds the power-cycle limit. Standby loss, heat-transfer rate and the minimum usable outlet temperature limit service.`],
      ['Store motion, pressure or potential energy', String.raw`A flywheel stores $E=\tfrac12 J\omega^2$ with rotational inertia $J$ and angular speed $\omega$. Between minimum and maximum allowed speeds, usable mechanical energy is $\tfrac12 J(\omega_{\max}^2-\omega_{\min}^2)$ before conversion and standby losses. For fixed inertia, a minimum speed of half the maximum leaves 75% of full-speed energy usable. Pumped hydro depends on volume and head. Compressed-air plants store pressurised air, and compression heat handling and expansion heating affect efficiency and fuel dependence. Geology, land and permitted pressure define site feasibility.`],
      ['Separate power from inventory', 'A flow battery uses electrochemical stacks and electrolyte tanks. Stack sizing sets much of the power capacity, and the active electrolyte and tank size set much of the energy capacity. Pumps add parasitic loads. For hydrogen storage, electrolysis converts electricity to chemical energy, conditioning and storage consume energy or lose product, and a fuel cell converts hydrogen plus oxygen to electricity, heat and water. Keep heating-value basis consistent. A chemical or heat user can change the economically relevant output boundary.'],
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
    lab: 'station-dispatch',
    relevance: 'Before dispatch, practise converting kW to kWh across an interval and applying an efficiency as a decimal. The ledger below walks through the stored-energy inventory before it introduces a sizing decision.',
    labPrompt: 'With the evening outage enabled, turn on Shift flexible load. Compare the 12:00 and 18:00 intervals and check that Total demand stays at 69 kWh.',
    labModelNote: 'The shifted 1 kW for 3 h represents a reschedulable process with no rebound beyond the declared move. The evening outage is a scenario, with no probability assigned.',
    concepts: [
      ['Align the time series', String.raw`Subtract wind and solar output from the load for the same interval. The result is net load. A surplus at noon cannot fill an evening shortage unless the system stores energy or moves some work to noon.

Residual demand (net load) is $L_t-P_{\rm PV,t}-P_{\rm wind,t}$ at a common AC boundary. Positive values need supply or load relief; negative values allow charging, flexible load or curtailment. Align time zone, daylight changes, averaging intervals and issue times before comparing the forecast with reality. A site can have excess daily energy alongside sharply positive evening net load.`],
      ['Use forecasts at the decision horizon', 'A persistence forecast carries current output or a recent condition forward. Weather-driven forecasting uses irradiance, cloud and wind predictions through equipment models. Compare errors on withheld chronological data against persistence at each horizon. Mean absolute error expresses a typical absolute miss; forecast intervals or ensembles inform reserve and storage headroom. Extreme and correlated errors deserve explicit scenarios.'],
      ['Shift only flexible demand', 'Demand response moves, trims or interrupts loads subject to occupancy, process, energy and recovery limits. A vehicle charging window, water tank or deferred computation can take midday surplus and reduce evening demand. A shifted process conserves its energy in this model; shed load or rebound needs separate accounting. Surplus after load and feasible charging is curtailed in an isolated system.'],
    ],
    examples: [
      { title: 'Turn forecast error into a reserve requirement', text: 'Two previous forecast issues at noon predict the same three-hour interval starting at 18:00. Observed average output is 1 and 0 kW across the two days, versus 3 and 3 kW by persistence and 2 and 1 kW by a weather model. Mean absolute error is (2 + 3)/2 = 2.5 kW for persistence and (1 + 1)/2 = 1 kW for the weather model. The better forecasts still understate net load by 1 kW on both days. To cover a miss of this size for the full interval, budget 3 kWh AC, at least 1 kW of spare converter capacity and 3/0.9 ≈ 3.33 kWh internal at 90% discharge efficiency. Two observations illustrate the calculation and leave reserve coverage over longer periods unmeasured.' },
      { title: 'Convert an evening deficit into a daytime load', text: 'If noon has 2 kW of surplus and evening has a 1.5 kW deficit, shifting a 1 kW process for three hours leaves 1 kW noon surplus and 0.5 kW evening deficit. Demand still totals the same kWh. The needed storage change depends on what would have happened to the original surplus.' },
    ],
    applications: 'At 18:00 in the station fixture, 0 kW PV and 2 kW nominal wind meet part of a 3 kW load. The residual jumps from 1 to 3 kW if wind is unavailable. Moving a 1 kW flexible process to noon reduces that stress residual to 2 kW and raises the noon demand by 1 kW.',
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
    outcome: 'Reconcile the AC and stored-energy ledgers and explain how candidate sizes are compared.',
    prerequisites: ['forecasting-flexibility', 'long-duration-storage'],
    lab: 'station-dispatch',
    labPrompt: 'Try 8 kW PV, 4 kW wind, 12 kWh usable battery and 4 kW converter. Enable Evening wind outage, then increase the battery to 24 kWh. Compare Unserved energy and End stored energy.',
    labModelNote: 'The isolated station starts empty above reserve, dispatches greedily and uses constant interval averages. Sub-interval peaks, network constraints, self-discharge and converter transients are absent.',
    concepts: [
      ['Dispatch in chronological order', String.raw`A microgrid must decide what to do in each time interval. Use local generation to serve demand, charge storage with spare energy when possible, and draw on storage during shortages. Carry the remaining charge into the next interval.

A microgrid is a group of loads and distributed resources with a defined electrical boundary and coordinated control. This model is isolated with no imports. Each step uses available generation to serve load, charges from surplus, and discharges into deficit. With interval energies $C_t,D_t$ on the AC bus, stored energy updates as $S_{t+1}=S_t+\eta_c C_t-D_t/\eta_d$. Charge is limited by surplus, converter energy $P_c\Delta t$ and headroom divided by $\eta_c$. Discharge is limited by deficit, $P_d\Delta t$ and $\eta_d S_t$.`],
      ['Audit the two balances', String.raw`At the bus, available generation plus discharge equals served load plus charge plus curtailment. Demand equals served plus unserved energy. Report loss of load duration and energy separately. A single event of 1 kW for 3 h and a 3 kW shortage for 1 h both produce 3 kWh unserved. Report initial and final state and apply a cyclic endpoint or multiday carryover if evaluating repeatable operation.`],
      ['Carry the battery state into the next interval', `Use a small version of the research station with a 6 kWh usable store, a 4 kW bidirectional converter, and 90% charge and discharge efficiencies. The first row starts empty. Each 2 h interval has an 8 kWh converter limit (4 kW × 2 h). AC flows and stored energy are measured at different boundaries.

| Interval | Generation / load (kW) | Bus energy before storage | Binding storage limit | AC charge / discharge (kWh) | Conversion loss (kWh) | Stored in → out (kWh) | Unserved (kWh) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 09–11 | 6 / 3 | 6 kWh surplus | Surplus 6 kWh | 6 / 0 | 0.60 | 0 → 5.40 | 0 |
| 11–13 | 1 / 4 | 6 kWh deficit | 90% × 5.40 kWh = 4.86 kWh AC | 0 / 4.86 | 0.54 | 5.40 → 0 | 1.14 |

The first row can accept all 6 kWh AC because the store has room for 6 × 0.90 = 5.40 kWh. In the second row, emptying that inventory delivers 4.86 kWh AC and loses 0.54 kWh in conversion. The remaining gap is 6 − 4.86 = 1.14 kWh. When comparing designs, carry the end inventory forward and sum unmet energy across rows.`],
      ['Optimise design with an explicit time model', 'Enumerate feasible candidates for a small discrete problem. For larger designs a linear model can use capacity variables, interval flows, energy balance and scenario constraints. Discrete equipment and minimum on/off behaviour may need integer decisions. Inspect any relaxation for simultaneous charge and discharge, especially with incentives or constrained endpoint states. Greedy dispatch is transparent for this station; forecasts and price or reserve objectives can justify using storage differently. Electrical feasibility needs separate network and control studies.'],
    ],
    example: ['One interval from case A', 'At 09:00 generation is 8 × 0.75 + 4 × 0.25 = 7 kW, and load is 4 kW. There is 9 kWh of surplus over 3 h. The pack begins empty, charges with 9 kWh AC and reaches 8.1 kWh internal. At 12:00 another 12 kWh surplus arrives; only (12 − 8.1)/0.9 ≈ 4.33 kWh can be accepted. About 7.67 kWh is curtailed.'],
    practice: [['At 2 kW deficit for 3 h, with 2.7 kWh stored, 90% discharge efficiency and a 4 kW converter, find unserved energy.', 'Demand beyond generation is 6 kWh. The store can deliver 2.43 kWh AC. Unserved energy is 3.57 kWh.']],
    check: ['A design ends a test trace at 5 kWh stored. How should you compare it with a second test?', ['Give both cases the declared initial state and report ending state', 'Ignore terminal inventory when projecting repeated cycles', 'Count end energy as AC already delivered'], 0, 'Ending inventory is available later subject to conversion and rate limits. The initial and endpoint policies affect comparisons.'],
    sources: [chapter(12, 'off-grid and microgrids'), sources.integration],
  }),
  lesson({
    id: 'discounted-cost',
    title: 'Discounted LCOE and LCOS',
    summary: 'Normalise future costs by delivered energy on a consistent lifetime boundary.',
    outcome: 'Calculate discounted unit cost and choose the right denominator for generation or storage.',
    prerequisites: ['microgrid-dispatch'],
    relevance: 'Economics uses powers and ratios. For example, (1 + 0.10)² = 1.21, so 121 credits at year two have a present value of 121 / 1.21 = 100 credits at a 10% annual rate.',
    concepts: [
      ['Discount costs and output consistently', String.raw`Discounting expresses a future expense in today’s terms. Use the same timing rule for the energy in the denominator so candidates with different schedules are compared on the same basis.

Present value of a year-$t$ amount uses weight $(1+r)^{-t}$ at discount rate $r$. Use real cash flows with a real rate, or nominal cash flows with a nominal rate. For simplified levelised cost of electricity (LCOE), divide discounted life-cycle net costs by discounted electricity delivered at the specified generator or system meter. Use year-zero capital, timed operations, replacements and net retirement or salvage on a common study horizon.`],
      ['Use storage discharge for LCOS', 'Levelised cost of storage (LCOS) uses discharge throughput as the denominator. Include charging purchases or the stated opportunity cost of charging energy when comparing full storage service, along with maintenance, replacements and auxiliary energy. Avoid counting charging twice in a combined system ledger. Higher throughput spreads fixed cost but accelerates ageing in some duty cycles. Declare timing, end of life and whether charging is included.'],
      ['Apply levelised metrics to a defined service', 'Low LCOE alone says little about adequacy during a shortage, the value of delivery at different times, or total system cost. For the station, require service in the supplied scenarios and compare present costs among feasible candidates. Use annual and lifetime delivered energy only after supplying a representative trace, degradation and endpoint policy.'],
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
    concepts: [
      ['Define the functional unit and inventory', 'Before comparing two projects, agree what useful service they both deliver. A functional unit is that common unit of service. Count the impacts needed to provide it over the same boundaries.\n\nLife-cycle assessment (LCA) compares a specified service, such as a delivered kWh at a boundary and reliability level. Document extraction, manufacturing, transport, construction, use, replacement, and end-of-life treatment. Include battery charging emissions where purchased energy supplies it, and avoid duplicating generation impacts within a joint boundary. Aggregated greenhouse gases use kg CO₂e; water, land, habitat and resource depletion need their own evidence.'],
      ['Represent land, materials and recovery', 'Separate direct footprint (pads, roads, foundations) from total project area and examine habitat fragmentation and competing uses. Battery cathodes, copper, silicon and magnets have different supply, refining and recovery paths. Distinguish collected mass from recovered material of usable quality. Verify collection routes, recycling yields, disposal and allocation rules before crediting recovery. A smaller carbon inventory can still increase water or ecological burden.'],
      ['Compare uncertainty and constraints', 'Use the same functional service and boundary for each candidate. Check scenarios for changed battery life, manufacture, capacity factor and siting. Screen feasible candidates for trade-offs: a candidate is dominated if another is at least as good on every criterion and better on one. Record siting and resource constraints before treating a numerical ranking as a design decision.'],
    ],
    example: ['Screen an inventory at common service', 'A project with 10,000 kg CO₂e of total modelled emissions and 250,000 kWh delivered over life gives 0.040 kg CO₂e/kWh. If delivered energy falls to 200,000 kWh with emissions unchanged, intensity rises to 0.050 kg CO₂e/kWh. Record factors, exclusions and lifetime assumptions.'],
    practice: [['A wind layout needs 2 ha of pads and roads across a 60 ha lease. Which is its land footprint?', 'Report both numbers with their definitions. Land occupied directly and total area affected by project spacing answer different questions.']],
    check: ['Two storage cases reach identical annual demand but one needs an extra battery replacement. What belongs in its cradle-to-grave inventory?', ['Replacement manufacturing and end-of-life treatment', 'Only the first pack because rated capacity is the same', 'Only the additional rated kWh'], 0, 'A service-equivalent inventory includes every pack needed over the stated lifetime.'],
    sources: [chapter(9, 'project appraisal'), sources.lca, sources.eroi],
  }),
];
