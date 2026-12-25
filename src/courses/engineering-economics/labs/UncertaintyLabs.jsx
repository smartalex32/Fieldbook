import React, { useState } from 'react';
import { Block, c, ControlGroup, Curve, Drawing, FigurePlot, Guide, Key, Lab, Label, Ledger, Legend, Mark, Metrics, PlotStage, Rate, show, signed, Slider, StagePair, Strip, tone, wholePercent, yearsText } from './LabParts.jsx';
import { dutyEnergy, dutyPumps, energyMargin, lifeCycle, migrationLedger, paybackYear, runningBalance, scenarioSummary, switchingEnergyFactor } from './models.js';

const horizon = 8;
export function EnergySwitchLab() {
  const [rate, setRate] = useState(5);
  const [energy, setEnergy] = useState(100);
  const marginAt = factor => energyMargin(horizon, rate / 100, factor);
  const margin = marginAt(energy / 100);
  const crossing = switchingEnergyFactor(horizon, rate / 100);
  const equal = Math.abs(margin) < 1e-8;
  const costs = lifeCycle(horizon, rate / 100, energy / 100);
  const without = lifeCycle(horizon, rate / 100, 0);
  return <Lab caption="In the first picture only the energy part of each bar grows with the price, and the standard pump has more of it. The second picture plots the difference between the two totals. Above zero the efficient pump costs less. The ring marks the price at which they tie.">
    <StagePair>
      <PlotStage formula="Both pumps at this price" status={equal ? 'equal cost' : margin > 0 ? 'efficient pump costs less' : 'standard pump costs less'}><Drawing height={280} maxWidth={460} label={`Standard ${show(costs.standard.value)} and efficient ${show(costs.efficient.value)} at ${energy / 100} times the base energy price.`}>{width => <FigurePlot x={48} y={32} w={width - 62} h={206} xDomain={[0.4, 2.6]} yDomain={[0, 460]} xTicks={[[1, 'standard'], [2, 'efficient']]} yTicks={[0, 100, 200, 300, 400]} yLabel="Value today">{(px, py) => ['standard', 'efficient'].map((name, k) => { const half = Math.min(46, (width - 62) / 6); const [base, total] = [without[name].value, costs[name].value]; return <g key={name}><Block px={px} py={py} at={k + 1} half={half} to={base} color={k ? tone.second : tone.first} />{total > base && <Block px={px} py={py} at={k + 1} half={half} from={base} to={total} color={tone.out} />}<Label x={px(k + 1)} y={py(total) - 8} size={14} mono>{show(total, 1)}</Label></g>; })}</FigurePlot>}</Drawing><Key><Legend items={[['energy', tone.out], ['everything else, standard', tone.first], ['everything else, efficient', tone.second]]} /></Key></PlotStage>
      <PlotStage formula="Standard minus efficient" status={signed(margin)} tone={equal ? 'warning' : 'primary'}><Drawing height={280} maxWidth={460} label={`The margin is ${show(margin)} now and zero at ${crossing.toFixed(3)} times the base price.`}>{width => <FigurePlot x={48} y={32} w={width - 66} h={190} xDomain={[0, 2]} yDomain={[-42, 82]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[-40, 0, 40, 80]} xLabel="Energy price multiplier" yLabel="Difference">{(px, py) => <>
        <path d={`M${px(0)} ${py(0)}H${px(2)}`} stroke={c.axis} strokeWidth="1.8" /><Guide d={`M${px(energy / 100)} ${py(-42)}V${py(82)}`} /><Curve points={[[0, marginAt(0)], [2, marginAt(2)]]} px={px} py={py} tone={tone.today} /><circle cx={px(crossing)} cy={py(0)} r="6.5" fill={c.plot} stroke={tone.limit} strokeWidth="2.6" /><circle cx={px(energy / 100)} cy={py(margin)} r="5" fill={tone.today} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Price and rate"><Slider name="Energy price multiplier" value={energy} min={0} max={200} step={1} format={value => (value / 100).toFixed(2) + '×'} onChange={setEnergy} /><Rate value={rate} onChange={setRate} /></ControlGroup>
    <Metrics items={[['Standard minus efficient cost', show(margin)], ['Switching multiplier', crossing.toFixed(3) + '×'], ['Model preference', equal ? 'Equal cost' : margin > 0 ? 'Efficient pump' : 'Standard pump']]} />
    <Ledger label="Inspect selected price scenarios" columns={['Energy price', 'Standard cost', 'Efficient cost', 'Difference']} rows={[['Half the base price', 0.5], ['Base price', 1], ['Double the base price', 2], ['Break-even price', crossing]].map(([label, factor]) => { const options = lifeCycle(horizon, rate / 100, factor); return [label, show(options.standard.value), show(options.efficient.value), show(marginAt(factor))]; })} />
  </Lab>;
}

export function ScenarioLab() {
  const [poorChance, setPoorChance] = useState(25);
  const [goodChance, setGoodChance] = useState(25);
  const [poor, setPoor] = useState(-4);
  const outcomes = [['poor', poorChance, poor], ['normal', 100 - poorChance - goodChance, 12], ['good', goodChance, 28]];
  const { mean, lossProbability } = scenarioSummary(outcomes.map(([, chance, value]) => ({ probability: chance / 100, value })));
  return <Lab caption="The width of a bar is the chance of that outcome and its height is the value. The dashed line is the average. A normal year is worth 12 and a good year 28, and the chance of a normal year is whatever the other two leave.">
    <PlotStage formula="Three possible outcomes" status={lossProbability > 0 ? `${Math.round(lossProbability * 100)}% chance of a loss` : 'no loss in any outcome'} tone={lossProbability > 0 ? 'danger' : 'primary'}><Drawing height={290} label={`${outcomes.map(([name, chance, value]) => `${name}: ${chance}% chance of ${show(value, 0)}`).join(', ')}. The average is ${show(mean)}.`}>{width => { let from = 0; return <FigurePlot x={48} y={32} w={width - 66} h={196} xDomain={[0, 100]} yDomain={[-32, 32]} xTicks={[0, 50, 100]} yTicks={[-20, 0, 12, 28]} xLabel="Chance (%), side by side" yLabel="Net value">{(px, py) => <>
      {outcomes.map(([name, chance, value]) => { const start = from; from += chance; return chance > 0 && value !== 0 && <rect key={name} x={px(start)} y={Math.min(py(0), py(value))} width={px(start + chance) - px(start)} height={Math.abs(py(value) - py(0))} fill={value < 0 ? tone.wrong : tone.in} fillOpacity=".3" stroke={value < 0 ? tone.wrong : tone.in} strokeWidth="1.8" />; })}
      <path d={`M${px(0)} ${py(0)}H${px(100)}`} stroke={c.axis} strokeWidth="1.8" /><path d={`M${px(0)} ${py(mean)}H${px(100)}`} stroke={tone.today} strokeWidth="2.8" strokeDasharray="7 4" /></>}</FigurePlot>; }}</Drawing><Key><Legend items={[['gain', tone.in], ['loss', tone.wrong], ['average, dashed', tone.today]]} /></Key></PlotStage>
    <ControlGroup title="Outcomes"><Slider name="Chance of a poor year" min={0} max={50} step={5} value={poorChance} onChange={setPoorChance} format={wholePercent} /><Slider name="Chance of a good year" min={0} max={50} step={5} value={goodChance} onChange={setGoodChance} format={wholePercent} />{poorChance > 0 && <Slider name="Value of a poor year" min={-30} max={10} step={2} value={poor} onChange={setPoor} format={value => show(value, 0)} />}</ControlGroup>
    <Metrics items={[['Average value', show(mean)], ['Chance of a loss', Math.round(lossProbability * 100) + '%'], ['Worst outcome', show(Math.min(...outcomes.filter(([, chance]) => chance > 0).map(([, , value]) => value)), 0)], ['Chance of a normal year', outcomes[1][1] + '%']]} />
  </Lab>;
}

export function DutyLab() {
  const [full, setFull] = useState(1000);
  const [low, setLow] = useState(3000);
  const [price, setPrice] = useState(0.15);
  const pumps = Object.entries(dutyPumps).map(([name, power]) => ({ name, power, energy: dutyEnergy(power, { full, low }) }));
  const gap = (pumps[0].energy - pumps[1].energy) * price;
  return <Lab caption="The area of each block is energy: power drawn, multiplied by hours. Both pumps deliver the same water at each flow. Pump A draws less at full flow and pump B draws less at low flow, so the better choice depends on the hours. The pumps are invented.">
    <PlotStage formula="A year of running" status={Math.abs(gap) < 0.5 ? 'equal bills' : `pump ${gap > 0 ? 'B' : 'A'} saves ${Math.round(Math.abs(gap)).toLocaleString('en-GB')} a year`}><Drawing height={342} label={pumps.map(({ name, energy }) => `Pump ${name} uses ${energy.toLocaleString('en-GB')} kilowatt-hours`).join('. ')}>{width => { const k = (width - 62) / 8000; return pumps.map(({ name, power, energy }, row) => { const base = 140 + row * 150; const y = kw => base - kw * 6; const color = row ? tone.second : tone.first; return <g key={name}><Mark x={12} y={base - 112} anchor="start" color={color}>{`Pump ${name}`}</Mark><Label x={width - 12} y={base - 112} anchor="end" size={13} mono>{`${energy.toLocaleString('en-GB')} kWh`}</Label>
      {[0, 5, 10, 15].map(kw => <g key={kw}><path d={`M44 ${y(kw)}H${width - 14}`} stroke={c.grid} strokeWidth="1.2" /><Label x={38} y={y(kw) + 4.5} anchor="end" size={13} mono weight={500} tone={c.muted}>{kw}</Label></g>)}
      <rect x="44" y={y(power.full)} width={full * k} height={power.full * 6} fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.6" />{low > 0 && <rect x={44 + full * k} y={y(power.low)} width={low * k} height={power.low * 6} fill={color} fillOpacity=".16" stroke={color} strokeWidth="1.6" />}
      {row === 1 && <>{[0, 4000, 8000].map(hours => <Label key={hours} x={44 + hours * k} y={base + 20} anchor={hours === 8000 ? 'end' : 'middle'} size={13} mono weight={500} tone={c.muted}>{hours.toLocaleString('en-GB')}</Label>)}<Mark x={44 + 4000 * k} y={base + 38}>Hours in the year; power in kW</Mark></>}</g>; }); }}</Drawing></PlotStage>
    <ControlGroup title="Duty and price"><Slider name="Hours at full flow" min={500} max={4000} step={250} value={full} onChange={setFull} format={value => value.toLocaleString('en-GB') + ' h'} /><Slider name="Hours at low flow" min={0} max={4000} step={250} value={low} onChange={setLow} format={value => value.toLocaleString('en-GB') + ' h'} /><Slider name="Price of a kilowatt-hour" min={0.05} max={0.4} step={0.05} value={price} onChange={setPrice} format={value => value.toFixed(2)} /></ControlGroup>
    <Metrics items={[['Pump A, yearly bill', Math.round(pumps[0].energy * price).toLocaleString('en-GB')], ['Pump B, yearly bill', Math.round(pumps[1].energy * price).toLocaleString('en-GB')], ['Pump A minus pump B', signed(gap, 0)]]} />
  </Lab>;
}

export function MigrationLab() {
  const [moveCost, setMoveCost] = useState(90);
  const [saving, setSaving] = useState(30);
  const [overlapYears, setOverlapYears] = useState(1);
  const [years, setYears] = useState(4);
  const overlap = Math.min(overlapYears, years);
  const ledger = migrationLedger({ moveCost, saving, overlapCost: 20, overlapYears: overlap, years });
  const rows = runningBalance(ledger, 0.05);
  const value = rows.at(-1).balance;
  const back = paybackYear(ledger, 0.05);
  const level = Math.abs(value) < 0.005;
  return <Lab caption="The strips show when each platform is running. Every year with both of them costs an extra 20. The bars are the running total in today’s money at a rate of 5%. The move pays for itself if the last bar reaches the line at zero.">
    <PlotStage formula="Old platform, new platform and the bill" status={level ? 'just breaks even' : value > 0 ? `ends ${show(value)} ahead` : `ends ${show(-value)} behind`} tone={level ? 'warning' : value > 0 ? 'primary' : 'danger'}><Drawing height={340} label={`The running total starts at ${show(-moveCost)} and ends at ${show(value)} after ${yearsText(years)}.`}>{width => { const x = year => 48 + (year + 0.5) * (width - 62) / 9; const half = Math.min(28, (width - 62) / 18 - 3); return <>
      <Mark x={8} y={27} anchor="start">old</Mark>{overlap > 0 ? <Strip x={x(0)} y={12} w={x(overlap) - x(0)} h={22} tone={tone.first} /> : <Mark x={x(0) + 6} y={27} anchor="start" color={c.muted}>switched off at once</Mark>}<Mark x={8} y={57} anchor="start">new</Mark><Strip x={x(0)} y={42} w={x(years) - x(0)} h={22} tone={tone.second} />
      <FigurePlot x={48} y={98} w={width - 62} h={184} xDomain={[-0.5, 8.5]} yDomain={[-190, 310]} xTicks={[0, 2, 4, 6, 8]} yTicks={[-100, 0, 100, 200, 300]} xLabel="Year" yLabel="Running total">{(px, py) => <>{rows.map(({ year, balance }) => <Block key={year} px={px} py={py} at={year} half={half} to={balance} color={balance < 0 ? tone.wrong : tone.today} />)}<path d={`M${px(-0.5)} ${py(0)}H${px(8.5)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="7 4" /></>}</FigurePlot></>; }}</Drawing></PlotStage>
    <ControlGroup title="The move"><Slider name="Cost of moving" min={20} max={150} step={10} value={moveCost} onChange={setMoveCost} /><Slider name="Saving each year" min={10} max={50} step={5} value={saving} onChange={setSaving} /><Slider name="Years with both platforms" min={0} max={3} value={overlapYears} onChange={setOverlapYears} format={yearsText} /><Slider name="Years in the study" min={3} max={8} value={years} onChange={setYears} format={yearsText} /></ControlGroup>
    <Metrics items={[['Net value today', show(value)], ['Paid back in year', back ?? 'Not in this study'], ['Saved each year after the overlap', show(saving, 0)]]} />
  </Lab>;
}
