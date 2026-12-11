import React, { useState } from 'react';
import { BudgetBars, Lab, Select, Slider, color, fixed, format, percent } from './LabParts.jsx';
import { LARKSPUR_MASS_ITEMS, LARKSPUR_MODES, massBudget, powerModes } from './models.js';

const kg = format('kg', 1);
const watts = format('W', 1);
const min = format('min');
const maturityChoices = [['new', 'New design (20%)'], ['modified', 'Modified design (10%)'], ['existing', 'Existing design (5%)']];

function MassView() {
  const [mass, setMass] = useState(16);
  const [maturity, setMaturity] = useState('new');
  const [allocation, setAllocation] = useState(95);
  const [policyPercent, setPolicyPercent] = useState(10);
  const [redundant, setRedundant] = useState('single');
  const items = [
    { ...LARKSPUR_MASS_ITEMS[0], massKg: mass, maturity },
    ...LARKSPUR_MASS_ITEMS.slice(1),
    ...(redundant === 'redundant' ? [{ name: 'Spare avionics and power path', massKg: 1.4, maturity: 'modified' }] : []),
  ];
  const result = massBudget({ items, allocationKg: allocation, requiredMarginFraction: policyPercent / 100 });
  return <Lab scope="Input: basic item estimates and allocation. Model: maturity growth allowances. Decision: reserve policy."
    controls={<>
      <Slider name="Radiometer basic mass" min={8} max={28} step={0.5} value={mass} onChange={setMass} format={kg} />
      <Select name="Radiometer maturity" value={maturity} onChange={setMaturity} choices={maturityChoices} />
      <Slider name="Mass allocation" min={75} max={110} value={allocation} onChange={setAllocation} format={kg} />
      <Slider name="Required reserve" min={5} max={25} value={policyPercent} onChange={setPolicyPercent} format={value => value + '%'} />
      <Select name="Bus option" value={redundant} onChange={setRedundant} choices={[
        ['single', 'Baseline bus'], ['redundant', 'Spare avionics and power path'],
      ]} />
    </>}
    metrics={[
      ['Basic mass', kg(result.basicKg)], ['Growth allowance', kg(result.allowanceKg)],
      ['Predicted mass', kg(result.predictedKg)], ['Available reserve', kg(result.marginKg) + ' · ' + percent(result.marginFraction)],
      ['Decision', result.meetsPolicy ? 'Reserve policy met' : 'Reserve below policy'],
    ]}
    assumptions="The course adds 5%, 10% or 20% by item maturity. The dashed allowance is a planning amount. It does not express a measured probability or mass uncertainty. This view accounts for spare equipment mass. Check its operating power in the power view."
    headers={['Item', 'Basic (kg)', 'Growth (kg)', 'Predicted (kg)']}
    rows={result.rows.map(row => [row.name, fixed(row.massKg, 2), fixed(row.allowanceKg, 2), fixed(row.predictedKg, 2)])}>
    <BudgetBars label="Predicted mass and required reserve compared with the allocation" unit="kg" max={105} limit={allocation}
      limitLabel={'Allocation limit · ' + kg(allocation)} bars={[
        { name: 'Basic mass + growth allowance', parts: [
          { key: 'basic', value: result.basicKg, tone: color.teal },
          { key: 'growth', value: result.allowanceKg, tone: color.lime, estimate: true },
        ] },
        { name: 'Predicted mass + required reserve', parts: [
          { key: 'prediction', value: result.predictedKg, tone: color.lime, estimate: true },
          { key: 'reserve', value: result.requiredMarginKg, tone: color.amber },
        ] },
      ]} />
  </Lab>;
}

function PowerView() {
  const [imaging, setImaging] = useState(6);
  const [downlink, setDownlink] = useState(4);
  const [redundant, setRedundant] = useState('single');
  const spareW = redundant === 'redundant' ? 4 : 0;
  const durations = [60 - imaging - downlink, imaging, downlink, 35.6];
  const modes = LARKSPUR_MODES.map((mode, index) => ({ ...mode, powerW: mode.powerW + spareW, minutes: durations[index] }));
  const result = powerModes({ modes: modes.filter(mode => mode.minutes > 0) });
  const avg = result.orbitAverageW;
  const limit = 60;
  return <Lab scope="Input: mode durations and constant loads. Model: orbital-average bus power. Decision: illustrative average allowance."
    controls={<>
      <Slider name="Imaging duration per orbit" min={0} max={24} value={imaging} onChange={setImaging} format={min} />
      <Slider name="Downlink duration per orbit" min={0} max={20} value={downlink} onChange={setDownlink} format={min} />
      <Select name="Bus option" value={redundant} onChange={setRedundant} choices={[
        ['single', 'Baseline bus'], ['redundant', 'Spare avionics and power path (+4 W)'],
      ]} />
    </>}
    metrics={[
      ['Energy per orbit', fixed(result.energyWh, 2) + ' Wh'], ['Average load', watts(avg)],
      ['Peak active load', watts(result.peakW)], ['Average-power decision', avg <= limit ? 'Within allowance' : 'Allowance exceeded'],
    ]}
    assumptions="The orbit has 60 minutes of sunlight and 35.6 minutes of darkness. Loads are constant in each mode. The 60 W line is an illustrative average load allowance. Array conversion losses and recharge are treated in the power unit."
    headers={['Operating mode', 'Minutes', 'Load (W)', 'Energy (Wh)']}
    rows={modes.map(row => [row.name, fixed(row.minutes), fixed(row.powerW, 0), fixed(row.powerW * row.minutes / 60, 2)])}>
    <BudgetBars label="Orbit-average loads and peak compared with the average load allowance" unit="W" max={100} limit={limit}
      limitLabel="Average load allowance · 60 W" bars={[
        { name: 'Bus average + extra mode loads', parts: [
          { key: 'bus', value: 48 + spareW, tone: color.teal },
          { key: 'imaging', value: 42 * imaging / 95.6, tone: color.lime, estimate: true },
          { key: 'downlink', value: 30 * downlink / 95.6, tone: color.blue, estimate: true },
        ] },
        { name: 'Highest active mode load', parts: [{ key: 'peak', value: result.peakW, tone: color.blue }] },
      ]} />
  </Lab>;
}

export default function MassPower({ view = 'mass' }) {
  return view === 'power' ? <PowerView /> : <MassView />;
}
