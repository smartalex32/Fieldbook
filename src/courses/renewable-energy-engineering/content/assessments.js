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
      item('metric', 'resource-performance', 'A 100 kW array delivers 240 kWh over 24 h, with equipment available all day. What is daily capacity factor?',
        ['100%', '10%', '24%'], 1, '240 kWh divided by 100 kW × 24 h equals 0.10.'),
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
      item('meter', 'solar-systems', 'An array delivers 9 kW DC to a 95%-efficient 8 kW inverter. What is its AC output?',
        ['9 kW', '8.55 kW', '8 kW'], 2, 'Unclipped output is 8.55 kW. The inverter limits delivery to 8 kW.'),
    ],
  },
  movingFluids: {
    id: 'moving-fluids-review',
    title: 'Wind and hydropower review',
    questions: [
      item('weighted', 'wind-resource', 'The wind curve supplies 200 kW for 75% of hours and zero for the rest. What is the gross mean power?',
        ['150 kW', '200 kW', '50 kW'], 0, 'Weight each power by its fraction of time.'),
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
      item('pack', 'battery-chemistry', 'What nominal energy is provided by two parallel strings, each with two 3 V, 100 Ah cells in series?',
        ['0.60 kWh', '1.20 kWh', '2.40 kWh'], 1, 'Each string is 6 V, and the two strings total 200 Ah. The product is 1200 Wh.'),
    ],
  },
  operations: {
    id: 'storage-operations-review',
    title: 'Storage and flexibility review',
    questions: [
      item('duration', 'battery-performance', 'A store with 10 kWh internal usable energy and 80% discharge efficiency supplies 2 kW AC. What is maximum duration?',
        ['5 h', '4 h', '6.25 h'], 1, 'Eight kWh reach the AC bus; divide by 2 kW.'),
      item('boundary', 'long-duration-storage', 'A thermal store can supply hot water directly. What would lower its delivered energy if the service changes to electricity?',
        ['The need for a heat engine and its temperature and conversion limits', 'The fact that kWh is an electrical unit only', 'Nothing, because thermal storage has no losses'], 0, 'The power cycle can turn only a fraction of thermal energy into electricity.'),
      item('shift', 'forecasting-flexibility', 'Moving 2 kWh of flexible demand from evening to noon has what direct effect?',
        ['Total demand falls by 2 kWh', 'Generation increases by 2 kWh', 'Evening demand falls by 2 kWh and noon demand rises by 2 kWh'], 2, 'The schedule changes and energy is conserved for the declared process.'),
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
      item('intensity', 'lifecycle-impacts', 'With 2000 kg CO₂e lifetime emissions and 50 MWh delivered, what is life-cycle intensity?',
        ['40 kg CO₂e/kWh', '0.4 kg CO₂e/kWh', '0.04 kg CO₂e/kWh'], 2, 'Divide by 50,000 kWh to put energy on the stated basis.'),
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
  task: `Design a PV–wind–battery microgrid for an isolated research station. Each row is the mean over the next ${intervalHours} hours. PV and wind fractions express equivalent AC kW per installed kW at the bus. In the stress case the wind fraction becomes zero in the last two rows.

${intervalTable}

1. **Audit the inputs.** Check daily energy, peak interval load and source nameplate-to-output units. Compute the no-storage residual profile with 8 kW PV and 4 kW wind.
2. **Replay dispatch.** Use a 4 kW bidirectional converter and charge/discharge efficiencies of 0.9 each. Start empty above reserve in each scenario. Serve load from current generation first. Charge from surplus, discharge into a deficit, and prohibit import. Log both AC and storage balances. Use the Microgrid dispatch lab to compare with a spreadsheet or script.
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
      ['A, at 21,200 credits installed', 'D, at 29,200 credits installed', 'C, at 28,000 credits installed'], 2,
      `Common discounted maintenance and recovery add about ${commonPresentCost.toFixed(2)} credits. C is 1200 credits cheaper than D.`),
    item('functional-unit', 'lifecycle-impacts', 'Why is dividing 10,160 kg CO₂e by the test day’s 69 kWh insufficient for a lifetime intensity?',
      ['The embodied inventory and the one-day energy cover different lifetimes', 'The units of kg CO₂e and kWh cannot form an intensity', 'Wind energy does not count as delivered energy'], 0,
      'Compare matched lifetime boundaries, including operation, replacements and retirement with a representative lifetime service model.'),
  ],
};
