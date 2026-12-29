import React, { useState } from 'react';
import { Block, c, ControlGroup, Curve, Drawing, FigurePlot, Flow, Guide, Key, Lab, Label, Ledger, Legend, Mark, Metrics, percent, PlotStage, Rate, samples, Select, show, signed, Slider, StagePair, tone } from './LabParts.jsx';
import { annualEquivalent, bracketedReturns, breakEvenQuantity, presentValue, projects, runningBalance, timedAmounts } from './models.js';

export function NpvBuildLab() {
  const [rate, setRate] = useState(5);
  const [receipt, setReceipt] = useState(60);
  const rows = runningBalance([-100, receipt, receipt], rate / 100);
  const npv = rows[2].balance;
  const annual = annualEquivalent(npv, rate / 100, 2);
  const level = Math.abs(npv) < 0.005;
  return <Lab caption="The first picture climbs from the payment of 100 by the value today of each receipt. The second turns the result into two equal yearly amounts. It has its own scale, shown beside it, because the yearly amount is much smaller.">
    <StagePair>
      <PlotStage formula="Running total, valued today" status={level ? 'exactly level' : npv > 0 ? 'ends above zero' : 'ends below zero'} tone={level ? 'warning' : npv > 0 ? 'primary' : 'danger'}><Drawing height={270} maxWidth={460} label={`Pay 100 now and receive ${receipt} in each of two years. The running total ends at ${show(npv)}.`}>{width => { const half = (width - 62) / 8 - 3; const names = ['pay', 'year 1', 'year 2', 'NPV']; const moves = [[0, -100, tone.out], [-100, rows[1].balance, tone.today], [rows[1].balance, npv, tone.today], [0, npv, tone.today]]; return <FigurePlot x={48} y={32} w={width - 62} h={190} xDomain={[-0.5, 3.5]} yDomain={[-105, 65]} xTicks={names.map((name, k) => [k, name])} yTicks={[-100, -50, 0, 50]} yLabel="Running total">{(px, py) => <>
        {moves.map(([from, to, color], k) => <Block key={k} px={px} py={py} at={k} half={half} from={from} to={to} color={k === 3 && npv < 0 ? tone.wrong : color} opacity={k === 3 ? 0.65 : 0.32} />)}
        {[-100, rows[1].balance, npv].map((v, k) => <Guide key={k} d={`M${px(k) + half} ${py(v)}H${px(k + 1) - half}`} />)}<path d={`M${px(-0.5)} ${py(0)}H${px(3.5)}`} stroke={c.axis} strokeWidth="1.8" /></>}</FigurePlot>; }}</Drawing></PlotStage>
      <PlotStage formula="The same worth, made even" status={`${signed(annual)} a year`}><Drawing height={270} maxWidth={460} label={`Two equal yearly amounts of ${show(annual)} have the same value today.`}>{width => { const at = year => 50 + year * (width - 90) / 2; return <>
        <Mark x={14} y={28} anchor="start">At the end of each year</Mark><path d={`M20 132H${width - 14}`} stroke={c.axis} strokeWidth="2" />{[0, 1, 2].map(k => <Label key={k} x={at(k)} y={250} size={13} mono weight={500} tone={c.muted}>{k ? k : 'year 0'}</Label>)}
        {Math.abs(annual) > 0.005 ? [1, 2].map(k => <Flow key={k} x={at(k)} y={132} amount={annual} scale={2.6} text={signed(annual)} color={annual < 0 ? tone.wrong : tone.today} />) : <Mark x={at(1)} y={120}>nothing either way</Mark>}<path d={`M${at(0)} 132v-52`} stroke={c.muted} strokeWidth="2" /><path d={`M${at(0) - 5} 80h10`} stroke={c.muted} strokeWidth="2" /><Label x={at(0) + 8} y={110} anchor="start" size={13} mono tone={c.muted}>20</Label></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Project and rate"><Slider name="Receipt in each year" min={40} max={80} step={5} value={receipt} onChange={setReceipt} /><Rate value={rate} onChange={setRate} max={25} /></ControlGroup>
    <Metrics items={[['Year 1 receipt, today', show(rows[1].value)], ['Year 2 receipt, today', show(rows[2].value)], ['Net present value', show(npv)], ['Equivalent yearly value', show(annual)]]} />
  </Lab>;
}

const profileTicks = { conventional: [-30, 0, 30, 60], obligation: [-4, -3, -2, -1, 0, 1] };
export function ReturnProfileLab() {
  const [project, setProject] = useState('obligation');
  const [rate, setRate] = useState(15);
  const ledger = timedAmounts(projects[project].amounts);
  const valueAt = candidate => presentValue(ledger, candidate / 100);
  const value = valueAt(rate);
  const roots = bracketedReturns(ledger, 0, 0.4).map(root => root * 100);
  const ticks = profileTicks[project];
  const level = Math.abs(value) < 0.005;
  return <Lab caption="In the first picture each outline is the amount on its date and the filled part is its value today at the rate you chose. Add the filled parts, with payments as minus, and you get the height of the dot in the second picture. The scale of that picture changes with the case.">
    <StagePair>
      <PlotStage formula="Payments and receipts"><Drawing height={270} maxWidth={460} label={ledger.map(row => `year ${row.year}: ${show(row.amount, 0)}, worth ${show(row.amount / (1 + rate / 100) ** row.year)} today`).join('; ')}>{width => { const last = ledger.length - 1; const half = Math.min(28, (width - 66) / ledger.length / 2 - 5); return <FigurePlot x={52} y={32} w={width - 66} h={180} xDomain={[-0.5, last + 0.5]} yDomain={[-140, 240]} xTicks={ledger.map(row => row.year)} yTicks={[-100, 0, 100, 200]} xLabel="Year" yLabel="Amount">{(px, py) => <>
        {ledger.map(({ year, amount }) => <g key={year}><Block px={px} py={py} at={year} half={half} to={amount} color={amount < 0 ? tone.out : tone.in} dash="4 3" /><Block px={px} py={py} at={year} half={half} to={amount / (1 + rate / 100) ** year} color={amount < 0 ? tone.out : tone.in} /></g>)}<path d={`M${px(-0.5)} ${py(0)}H${px(last + 0.5)}`} stroke={c.axis} strokeWidth="1.8" /></>}</FigurePlot>; }}</Drawing></PlotStage>
      <PlotStage formula="Net present value at every rate" status={level ? 'zero here' : value > 0 ? 'above zero here' : 'below zero here'} tone={level ? 'warning' : value > 0 ? 'primary' : 'danger'}><Drawing height={270} maxWidth={460} label={`Net present value is ${show(value)} at ${rate}%. It is zero at ${roots.map(percent).join(' and ')}.`}>{width => <FigurePlot x={48} y={32} w={width - 66} h={180} xDomain={[0, 40]} yDomain={[ticks[0], ticks.at(-1)]} xTicks={[0, 10, 20, 30, 40]} yTicks={ticks} xLabel="Discount rate (%)" yLabel="NPV">{(px, py) => <>
        <path d={`M${px(0)} ${py(0)}H${px(40)}`} stroke={c.axis} strokeWidth="1.8" /><Guide d={`M${px(rate)} ${py(ticks[0])}V${py(ticks.at(-1))}`} /><Curve points={samples(valueAt, 0, 40)} px={px} py={py} tone={tone.today} />
        {roots.map(root => <circle key={root} cx={px(root)} cy={py(0)} r="6" fill={c.plot} stroke={tone.limit} strokeWidth="2.6" />)}<circle cx={px(rate)} cy={py(value)} r="4.5" fill={tone.today} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['net present value', tone.today], ['crosses zero', tone.limit]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Project and rate"><Select name="Cash-flow case" value={project} options={Object.entries(projects).map(([key, data]) => [key, data.label])} onChange={setProject} /><Rate value={rate} onChange={setRate} max={40} /></ControlGroup>
    <Metrics items={[['NPV at chosen rate', show(value)], ['IRR in 0% to 40%', roots.length ? roots.map(percent).join(' and ') : 'None bracketed']]} />
    <Ledger label="Inspect cash flows and present values" columns={['Year', 'Cash flow', 'Value at chosen rate']} rows={ledger.map(entry => [entry.year, show(entry.amount), show(presentValue([entry], rate / 100))])} />
  </Lab>;
}

export function BreakEvenLab() {
  const [fixed, setFixed] = useState(50);
  const [price, setPrice] = useState(9);
  const [variable, setVariable] = useState(4);
  const [units, setUnits] = useState(14);
  const even = breakEvenQuantity({ fixed, price, variable });
  const margin = (price - variable) * units - fixed;
  const level = Math.abs(margin) < 1e-9;
  const each = price - variable;
  const status = even === null ? 'no volume covers the fixed cost' : level ? 'costs just covered' : margin > 0 ? `gains ${show(margin, 0)}` : `loses ${show(-margin, 0)}`;
  return <Lab caption={`The gap between the two lines at your sales is the gain or the loss. ${even === null ? 'Each unit brings in no more than it costs to make, so the lines never meet as sales grow.' : even > 20 ? 'The lines meet beyond the edge of this chart.' : 'The ring marks the sales at which the lines meet.'}`}>
    <PlotStage formula="Revenue and cost in one period" status={status} tone={level ? 'warning' : margin > 0 ? 'primary' : 'danger'}><Drawing height={290} label={`At ${units} units revenue is ${price * units} and cost is ${fixed + variable * units}. ${even === null ? 'There is no break-even volume.' : `They are equal at ${show(even, 1)} units.`}`}>{width => <FigurePlot x={48} y={32} w={width - 64} h={196} xDomain={[0, 20]} yDomain={[0, 300]} xTicks={[0, 5, 10, 15, 20]} yTicks={[0, 100, 200, 300]} xLabel="Units sold" yLabel="Money">{(px, py) => { const [revenue, cost] = [q => price * q, q => fixed + variable * q]; return <>
      <Curve points={[[0, 0], [20, revenue(20)]]} px={px} py={py} tone={tone.in} /><Curve points={[[0, fixed], [20, cost(20)]]} px={px} py={py} tone={tone.out} dash="7 4" /><Guide d={`M${px(0)} ${py(fixed)}H${px(20)}`} tone={tone.first} />
      <path d={`M${px(units)} ${py(revenue(units))}V${py(cost(units))}`} stroke={margin < 0 ? tone.wrong : tone.today} strokeWidth="7" strokeOpacity=".7" /><circle cx={px(units)} cy={py(revenue(units))} r="4.5" fill={tone.in} /><circle cx={px(units)} cy={py(cost(units))} r="4.5" fill={tone.out} />
      {even !== null && even <= 20 && <circle cx={px(even)} cy={py(price * even)} r="7" fill="none" stroke={tone.limit} strokeWidth="2.6" />}</>; }}</FigurePlot>}</Drawing><Key><Legend items={[['revenue', tone.in], ['total cost, dashed', tone.out], ['fixed cost, dotted', tone.first]]} /></Key></PlotStage>
    <ControlGroup title="Costs and sales"><Slider name="Fixed cost for the period" min={0} max={100} step={5} value={fixed} onChange={setFixed} /><Slider name="Sale price of a unit" min={1} max={12} step={0.5} value={price} onChange={setPrice} /><Slider name="Cost to make a unit" min={0} max={10} step={0.5} value={variable} onChange={setVariable} /><Slider name="Units sold" min={0} max={20} value={units} onChange={setUnits} /></ControlGroup>
    <Metrics items={[['Each unit adds', show(each, 1)], ['Break-even volume', even === null ? 'None' : show(even, 1)], ['Revenue minus cost', show(margin, 1)]]} />
  </Lab>;
}
