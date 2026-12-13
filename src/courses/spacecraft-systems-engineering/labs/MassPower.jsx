import React, { useState } from 'react';
import { BudgetBars, Lab, PlotStage, Select, Slider, fixed, format, percent, tone } from './LabParts.jsx';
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
  const met = result.meetsPolicy;
  const heldKg = Math.max(0, result.marginKg);
  const marginTone = met ? tone.success : tone.danger;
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
      ['Basic mass', kg(result.basicKg)], ['Growth allowance', kg(result.allowanceKg), 'signal'],
      ['Predicted mass', kg(result.predictedKg), 'primary'],
      ['Available reserve', kg(result.marginKg) + ' · ' + percent(result.marginFraction), met ? 'success' : 'danger'],
      ['Decision', met ? 'Reserve policy met' : 'Reserve below policy', met ? 'success' : 'danger'],
    ]}
    assumptions="The course adds 5%, 10% or 20% by item maturity. The hatched allowance is a planning amount. It does not express a measured probability or mass uncertainty. This view accounts for spare equipment mass. Check its operating power in the power view."
    headers={['Item', 'Basic (kg)', 'Growth (kg)', 'Predicted (kg)']}
    rows={result.rows.map(row => [row.name, fixed(row.massKg, 2), fixed(row.allowanceKg, 2), fixed(row.predictedKg, 2)])}>
    <PlotStage formula="m_pred = Σ mᵢ(1 + aᵢ) · m_margin = m_alloc − m_pred"
      status={(met ? 'MARGIN MET · ' : 'SHORTFALL · ') + kg(result.marginKg)} tone={met ? 'success' : 'danger'}
      captionLeft={'Required reserve ' + kg(result.requiredMarginKg) + ' (' + policyPercent + '% of allocation)'}
      captionRight={'Allocation ' + kg(allocation)}>
      <BudgetBars label="Basic mass, growth allowance and held margin against the allocation, with the required reserve bracket"
        unit="kg" max={110} limit={allocation} limitTag={'Allocation ' + fixed(allocation, 0) + ' kg'}
        limitLabel="Allocation limit"
        bars={[
          { name: 'Predicted mass', parts: [
            { key: 'basic', label: 'Basic mass', value: result.basicKg, tone: tone.teal },
            { key: 'growth', label: 'Growth allowance', value: result.allowanceKg, tone: tone.lime, estimate: true },
          ] },
          { name: 'Allocation use', valueTone: marginTone, valueText: 'margin ' + kg(result.marginKg), parts: [
            { key: 'prediction', label: 'Predicted mass', value: result.predictedKg, tone: tone.blue },
            { key: 'held', label: 'Held margin', value: heldKg, tone: marginTone, outline: true },
          ] },
        ]}
        brackets={[{
          row: 1, from: Math.max(0, allocation - result.requiredMarginKg), to: allocation, tone: tone.amber,
          text: 'required ' + fixed(result.requiredMarginKg, 1) + ' kg', legend: 'Required reserve bracket',
        }]} />
    </PlotStage>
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
  const within = avg <= limit;
  return <Lab scope="Input: mode durations and constant loads. Model: orbital-average bus power. Decision: illustrative average allowance."
    controls={<>
      <Slider name="Imaging duration per orbit" min={0} max={24} value={imaging} onChange={setImaging} format={min} />
      <Slider name="Downlink duration per orbit" min={0} max={20} value={downlink} onChange={setDownlink} format={min} />
      <Select name="Bus option" value={redundant} onChange={setRedundant} choices={[
        ['single', 'Baseline bus'], ['redundant', 'Spare avionics and power path (+4 W)'],
      ]} />
    </>}
    metrics={[
      ['Energy per orbit', fixed(result.energyWh, 2) + ' Wh'], ['Average load', watts(avg), within ? 'success' : 'danger'],
      ['Peak active load', watts(result.peakW), 'primary'],
      ['Average-power decision', within ? 'Within allowance' : 'Allowance exceeded', within ? 'success' : 'danger'],
    ]}
    assumptions="The orbit has 60 minutes of sunlight and 35.6 minutes of darkness. Loads are constant in each mode. The 60 W line is an illustrative average load allowance. Array conversion losses and recharge are treated in the power unit."
    headers={['Operating mode', 'Minutes', 'Load (W)', 'Energy (Wh)']}
    rows={modes.map(row => [row.name, fixed(row.minutes), fixed(row.powerW, 0), fixed(row.powerW * row.minutes / 60, 2)])}>
    <PlotStage formula="P̄ = Σ Pₖ tₖ / T_orbit" status={(within ? 'WITHIN ALLOWANCE · ' : 'OVER ALLOWANCE · ') + watts(avg)}
      tone={within ? 'success' : 'danger'} captionLeft="Orbit 95.6 min · 60 min sunlit · 35.6 min eclipse"
      captionRight={'Peak ' + watts(result.peakW)}>
      <BudgetBars label="Orbit-average loads and peak compared with the average load allowance" unit="W" max={100} limit={limit}
        limitTag="Allowance 60 W" limitLabel="Average load allowance" bars={[
          { name: 'Orbit-average load', valueTone: within ? tone.success : tone.danger, parts: [
            { key: 'bus', label: 'Bus average', value: 48 + spareW, tone: tone.teal },
            { key: 'imaging', label: 'Imaging share', value: 42 * imaging / 95.6, tone: tone.lime, estimate: true },
            { key: 'downlink', label: 'Downlink share', value: 30 * downlink / 95.6, tone: tone.violet, estimate: true },
          ] },
          { name: 'Highest active mode', parts: [{ key: 'peak', label: 'Peak mode load', value: result.peakW, tone: tone.blue }] },
        ]} />
    </PlotStage>
  </Lab>;
}

export default function MassPower({ view = 'mass' }) {
  return view === 'power' ? <PowerView /> : <MassView />;
}
