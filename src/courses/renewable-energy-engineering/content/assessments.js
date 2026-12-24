import { item } from './lesson.js';
import { intervalHours, presentValue, station } from '../labs/models.js';

export const unitChecks = {
  accounting: {
    id: 'accounting-review',
    title: 'Energy accounting review',
    questions: [
      item('profile', 'energy-power', 'A load draws 5 kW for 2 h and 1 kW for 4 h. Find energy and maximum recorded power.',
        ['14 kWh and 5 kW', '6 kWh and 14 kW', '14 kWh and 6 kW'], 0, 'Add the interval energies and take the largest power separately.'),
      item('loss', 'conversion-limits', 'Two consecutive stages convert 50% then 80% of their respective inputs. What is overall efficiency?',
        ['65%', '30%', '40%'], 2, 'The second stage receives only half of original input. Multiply 0.50 by 0.80.'),
      item('metric', 'resource-performance', 'A 100 kW electrical plant accepts 40 kW of fuel power for 10 h and 20 kW for 4 h, and is off for the last 10 h. Conversion efficiency is 50%. What is its capacity factor across the day?',
        ['20%', '10%', '17%'], 1, 'Input energy is 480 kWh. Half reaches the electric meter, so capacity factor is 240 kWh divided by 100 kW × 24 h.'),
    ],
  },
  solar: {
    id: 'solar-review',
    title: 'Solar systems review',
    questions: [
      item('beam', 'solar-resource', 'At 60° incidence to a panel normal, what fraction of DNI reaches its plane as beam?',
        ['About 87%', '50%', '100%'], 1, 'The panel intercepts the cosine projection of the incoming beam.'),
      item('peak', 'photovoltaic-curves', 'At 30 V and 8 A, and at 36 V and 5 A, which measured point yields more power?',
        ['30 V and 8 A', '36 V and 5 A', 'Both deliver 240 W'], 0, 'The products are 240 W and 180 W. A larger voltage alone does not establish greater power.'),
      item('meter', 'solar-systems', 'Plane-of-array irradiance averages 1,000 and 500 W/m² in consecutive one-hour blocks. A 10 kW DC array scales linearly from its 1,000 W/m² reference at fixed temperature. With 96% inverter efficiency and an 8 kW AC cap, how much energy reaches the meter?',
        ['14.4 kWh', '15.0 kWh', '12.8 kWh'], 2, 'Available DC is 10 and 5 kW. Potential AC is 9.6 and 4.8 kW. Clip the first hour to 8 kW, then add interval energies.'),
    ],
  },
  movingFluids: {
    id: 'moving-fluids-review',
    title: 'Wind and hydropower review',
    questions: [
      item('weighted', 'wind-resource', 'The wind curve supplies 200 kW for 75% of the hours and zero otherwise. A hydro unit operates continuously at 2 m³/s, 10 m net head and 50% efficiency. For fresh water at 1000 kg/m³ and 9.81 m/s² gravity, that is 98.1 kW. What is the combined mean power of the two?',
        ['248.1 kW', '298.1 kW', '346.2 kW'], 0, 'The weighted wind mean is 150 kW. The hydro unit supplies 1000 × 9.81 × 2 × 10 × 0.5 W, or 98.1 kW.'),
      item('wake', 'wind-turbines', 'A wake reduces approach speed from 10 to 8 m/s. What fraction of incident power remains at constant density and area?',
        ['80%', '51.2%', '64%'], 1, 'Incident kinetic power scales with speed cubed. (8/10)³ = 0.512.'),
      item('head', 'hydropower', 'If head doubles and flow halves at constant efficiency, how does idealised hydro output change?',
        ['It doubles', 'It halves', 'It stays equal'], 2, 'The product of net head and flow is unchanged.'),
    ],
  },
  alternative: {
    id: 'resources-battery-review',
    title: 'Alternative resources and cells review',
    questions: [
      item('match', 'marine-geothermal', 'Which site can operate a tidal-stream rotor without constructing a tidal-range impoundment?',
        ['A strait with strong reversible currents', 'A still saltwater basin with steady uniform temperature', 'A steam well'], 0, 'A tidal-stream rotor captures kinetic energy from moving water.'),
      item('heat', 'bioenergy', 'A plant receives 400 kW fuel, exports 120 kW electricity and delivers 100 kW useful heat. What is combined utilisation?',
        ['30%', '25%', '55%'], 2, 'Count both useful outputs at the stated boundary and divide (120 + 100) by 400.'),
      item('pack', 'battery-chemistry', 'A marine turbine has a scheduled 15-minute generation gap at slack water. A 2 kW telemetry load is served by a full pack of two parallel strings, each with two 3 V, 100 Ah cells in series. The exercise assumes lossless delivery, no reserve floor and a converter rated for the load. How much nominal energy remains?',
        ['0.10 kWh', '0.70 kWh', '1.20 kWh'], 1, 'Each string is 6 V, and the strings total 200 Ah. The 1.20 kWh pack supplies 2 kW × 0.25 h, leaving 0.70 kWh.'),
    ],
  },
  pathways: {
    id: 'alternative-generation-review',
    title: 'Alternative generation review',
    questions: [
      item('heat-choice', 'solar-process-heat', 'A process needs 24 kW of heat. Solar thermal delivers 14 kW at the required temperature. PV produces 3 kW and can run a heat pump at COP 3 under the stated conditions. Can the two together meet the demand?', ['Yes, by 1 kW', 'No, by 1 kW', 'No, by 7 kW'], 1, 'The heat pump provides 9 kW of heat. The common heat boundary receives 23 kW, leaving a 1 kW shortfall.'),
      item('net-output', 'marine-site-design', 'A wave farm averages 40 kW gross with 90% independent availability. An alternative geothermal design produces 45 kW gross continuously and uses 12 kW for auxiliaries. Before wave delivery losses, which mean power is larger?', ['Geothermal by 3 kW', 'Both are equal', 'Wave by 3 kW'], 2, 'Expected wave power is 36 kW under the assumed availability. Geothermal net power is 33 kW. A real comparison also needs delivery losses, timing and site evidence.'),
      item('wind-hydro-timing', 'hydropower-site-design', 'A site tour identifies a wind farm and a run-of-river generator. What evidence tests whether they cover a winter demand peak together?', ['Time-aligned wind and available hydro generation after operational and environmental constraints', 'Their annual capacities added without a time series', 'A summer wind peak and mean winter river flow treated as simultaneous'], 0, 'The combined output must be available when demand is high. The hydro contribution must respect flows, head and operating limits.'),
      item('feedstock', 'bioenergy-feedstock-systems', 'A digester makes electricity from agricultural waste, and it is available when needed. You compare it with a weather-driven source on two points: enough supply at all times, and greenhouse gases. Which evidence should the comparison include?', ['Seasonal feedstock and net generation, methane leakage, and the waste treatment counterfactual', 'Nameplate electricity and zero fuel impacts because the feedstock is a waste', 'Only the expected annual hours of generator maintenance'], 0, 'Supply timing and measured losses matter for service, and the actual alternative waste treatment matters for avoided emissions.'),
    ],
  },
  operations: {
    id: 'storage-operations-review',
    title: 'Storage and flexibility review',
    questions: [
      item('duration', 'battery-performance', 'A store with 10 kWh internal usable energy and 80% discharge efficiency supplies 2 kW AC. What is maximum duration?',
        ['5 h', '4 h', '6.25 h'], 1, 'Eight kWh reach the AC bus; divide by 2 kW.'),
      item('boundary', 'long-duration-storage', 'A high-temperature store holds 12 kWh of heat, recovers 75% at the outlet and converts 30% of the recovered heat to AC electricity. How much AC electricity does it deliver?',
        ['2.7 kWh', '3.6 kWh', '9.0 kWh'], 0, 'Apply both stages to a common boundary. The recovered heat is 9 kWh, and 30% of that is 2.7 kWh AC.'),
      item('shift', 'forecasting-flexibility', 'An evening forecast overstates generation by 1 kW for three hours. An independent schedule shift moves another 1 kWh from evening to an otherwise curtailed noon. What extra internal reserve energy covers the remaining forecast miss at 80% discharge efficiency?',
        ['1.60 kWh', '2.00 kWh', '2.50 kWh'], 2, 'The forecast miss requires 3 kWh AC. The schedule shift removes 1 kWh of that deficit, leaving 2 kWh AC. Divide by 0.8 to budget internal energy.'),
    ],
  },
  storage: {
    id: 'storage-technologies-review',
    title: 'Storage technology and service review',
    questions: [
      item('inventory', 'flow-and-metal-air', 'A flow battery has usable inventory for 12 h at its stated stack output. After conversion and pumps it delivers 140 kW net. A critical load needs 150 kW for 8 h. Which changes deserve testing first?', ['Only a larger tank', 'Only a longer monitoring interval', 'Stack, converter and auxiliary constraints at the 150 kW service point, followed by the inventory check'], 2, 'A store with sufficient total energy may still fall short at the requested power.'),
      item('thermal-boundary', 'thermal-storage-services', 'A high-temperature store holds 40 kWh of heat and retains 75% through the hold. A process can use all recovered heat, or a heat engine can convert 40% of the recovered heat into electricity. What two separately usable outputs should the study compare?', ['30 kWh heat or 12 kWh electricity', '40 kWh heat plus 16 kWh electricity', '30 kWh heat or 16 kWh electricity'], 0, 'Retention gives 30 kWh heat. The electricity route converts only that retained energy.'),
      item('repeat-event', 'storage-service-design', 'An outage empties a 120 kWh internal store. The next charging window provides at most 12 kW AC for 8 h. If charge efficiency is 80%, how much internal inventory remains to be restored before another full-start event?', ['24.0 kWh', '43.2 kWh', '76.8 kWh'], 1, 'The interval restores 12 × 8 × 0.80 = 76.8 kWh internally. Subtract it from the 120 kWh target.'),
    ],
  },
  design: {
    id: 'microgrid-design-review',
    title: 'Microgrid design review',
    questions: [
      item('power-limit', 'microgrid-dispatch', 'With ample stored energy, a 2 kW converter and a 3 kW deficit for 3 h, what goes unserved?',
        ['0 kWh', '3 kWh', '6 kWh'], 1, 'The converter supplies 2 kW, leaving 1 kW short for 3 h.'),
      item('pv', 'discounted-cost', 'At 10% discount, what is the present value of 121 credits paid at year 2?',
        ['100 credits', '110 credits', '121 credits'], 0, 'Divide by 1.1 squared.'),
      item('intensity', 'lifecycle-impacts', 'Over the same study horizon, a low-cost design serves 45 MWh and misses the 50 MWh requirement. Another serves all 50 MWh and has a 2,000 kg CO₂e life-cycle inventory. What comparison respects the service requirement?',
        ['Rank both at 50 MWh and assign 0.04 kg CO₂e/kWh to the second design', 'Choose the cheaper design and use expected demand to calculate both intensities', 'Screen out the shortage case and report 0.04 kg CO₂e/kWh for the feasible design'], 2, 'The 50 MWh requirement screens the first design out. Divide the second design’s inventory by the 50,000 kWh it actually serves.'),
    ],
  },
};

const intervalTable = [
  '| Start (h) | Load (kW) | PV fraction | Wind fraction |',
  '| --- | --- | --- | --- |',
  ...station.map(row => `| ${row.hour} | ${row.loadKw} | ${row.pvFraction} | ${row.windFraction} |`),
].join('\n');

const commonPresentCost = presentValue([0, 1000, -500], 0.05);

export const capstone = {
  id: 'microgrid-sizing',
  title: 'Design an islanded research station',
  description: 'The scored questions verify bounded quantitative decisions. Use the project criteria to review the design evidence you produce.',
  task: `Design a PV–wind–battery microgrid for an isolated research station. Each row is the mean over the next ${intervalHours} hours. PV fractions express AC kW at the bus per kW of PV DC nameplate, with conversion embedded. Wind fractions express AC kW at the bus per kW of electrical nameplate. Cost and materials factors use the same rating bases. In the stress case the wind fraction becomes zero in the last two rows.

${intervalTable}

1. **Audit the inputs.** Check daily energy, peak interval load and source nameplate-to-output units. Compute the no-storage residual profile with 8 kW PV and 4 kW wind.
2. **Replay dispatch.** Use a 4 kW bidirectional converter and charge/discharge efficiencies of 0.9 each. Start empty above reserve in each scenario. Serve load from current generation first. Charge from surplus, discharge into a deficit, and prohibit import. Start your ledger with time, demand and generation (kWh), opening internal energy, AC charge/discharge, curtailment, unmet load, internal losses and closing internal energy (all kWh). For example, 9 kWh of accepted AC charge at 0.9 raises the stored inventory by 8.1 kWh. Use the Microgrid dispatch lab to compare with a spreadsheet or script.
3. **Enumerate four candidates.** Use tuples (PV kW, wind kW, usable storage kWh): A (8, 4, 12), B (8, 4, 24), C (10, 4, 24), D (8, 6, 24). Keep the original load schedule for ranking. For both traces report unserved energy, curtailed energy, losses and terminal inventory. Require zero unserved energy in both. As a sensitivity, move 3 kWh from 18:00 to 12:00 in A's stress trace and explain the result.
4. **Price the feasible options.** Installed cost is 1000 credits per kW PV, 1600 per kW wind, 400 per usable kWh battery, plus 2000 for the converter. Add 1000 maintenance credits at year 1 and subtract 500 recovery credits at year 2, discounted at 5%. Rank reliable candidates by present cost.
5. **Compare environmental evidence.** For a provisional embodied inventory use 500, 700 and 90 kg CO₂e per unit of corresponding capacity plus 200 kg for the converter. Compare feasible candidates at identical served demand. Name evidence needed for a lifetime comparison, land and habitat screening, material recovery, and longer or correlated weather deficits.

For spot checks, the original trace is 69 kWh of demand. Case A in the stress trace leaves 7.20 kWh unserved; check whether B meets the target. Compare all four cases before choosing a design.`,
  criteria: [
    'Publish the interval ledger with timestamp and units, and reconcile the AC and stored-energy balances in at least one charge and one discharge interval.',
    'Give a nominal/stress comparison for all four candidates with a stated tolerance for zero shortage, the same initial state, and terminal energy recorded.',
    'Report the load-shift sensitivity without changing baseline design ranking or total load energy.',
    'Show present costs and embodied inventories for feasible cases, choose the least-present-cost design, and explain what constrains any comparison per lifetime kWh.',
    'Name at least one power constraint, one site or habitat constraint, one materials or recycling uncertainty, and a follow-up stress scenario.',
  ],
  questions: [
    item('stress-c', 'microgrid-dispatch', 'What does case C report in the stress trace, rounded to 0.01 kWh?',
      ['0.00 kWh unserved and 4.62 kWh ending inventory', '0.99 kWh unserved and no ending inventory', '7.20 kWh unserved and no ending inventory'], 0,
      'Case C accepts sufficient midday surplus to supply the evening shortfall despite conversion losses. Its curtailed energy is 6.00 kWh.'),
    item('sizing', 'microgrid-dispatch', 'Which cases serve every block of both traces without shifting load?',
      ['A and B', 'C and D', 'B and C'], 1, 'A and B fail the stress trace by 7.20 and 0.99 kWh respectively. C and D pass both traces.'),
    item('ranking', 'discounted-cost', 'Which case has the lowest present cost among the designs that pass the reliability test?',
      ['A, at 21,698.87 present credits', 'D, at 29,698.87 present credits', 'C, at 28,498.87 present credits'], 2,
      `Common discounted maintenance and recovery add about ${commonPresentCost.toFixed(2)} credits. C is 1200 credits cheaper than D.`),
    item('functional-unit', 'lifecycle-impacts', 'Why is dividing 10,160 kg CO₂e by the test day’s 69 kWh insufficient for a lifetime intensity?',
      ['The embodied inventory and the one-day energy cover different lifetimes', 'The units of kg CO₂e and kWh cannot form an intensity', 'Wind energy does not count as delivered energy'], 0,
      'Compare matched lifetime boundaries, including operation, replacements and retirement with a representative lifetime service model.'),
  ],
};
