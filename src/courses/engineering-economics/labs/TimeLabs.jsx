import React, { useState } from 'react';
import { Block, c, ControlGroup, Curve, Drawing, FigurePlot, Guide, Key, Lab, Label, Ledger, Legend, Mark, Metrics, percent, PlotStage, Rate, samples, Select, show, signed, Slider, StagePair, tone, wholePercent, yearsText } from './LabParts.jsx';
import { annualEquivalent, changingSeries, presentValue, priceBasis, uniformReceipts } from './models.js';

const steps = count => Array.from({ length: count }, (_, k) => k);

export function DiscountLedgerLab() {
  const [rate, setRate] = useState(5);
  const [timing, setTiming] = useState('end');
  const ledger = uniformReceipts(20, 6, timing === 'start');
  const interest = rate / 100;
  const value = presentValue(ledger, interest);
  const today = ledger.map(row => ({ ...row, worth: row.amount / (1 + interest) ** row.year }));
  return <Lab caption="The dashed outline is the receipt on its own date. The filled bar is what that receipt is worth today. Below, the six filled bars are laid end to end against the 120 that is paid out in all.">
    <PlotStage formula="Six receipts of 20" status={`worth ${show(value)} today`}><Drawing height={318} label={`Six receipts of 20 starting in year ${ledger[0].year}. Their value today is ${show(value)}.`}>{width => { const half = Math.min(26, (width - 60) / 7 / 2 - 3); const k = (width - 28) / 120; let left = 14; return <>
      <FigurePlot x={44} y={32} w={width - 58} h={150} xDomain={[-0.5, 6.5]} yDomain={[0, 22]} xTicks={steps(7)} yTicks={[0, 10, 20]} xLabel="Year" yLabel="Amount">{(px, py) => today.map(({ year, amount, worth }) => <g key={year}><Block px={px} py={py} at={year} half={half} to={amount} color={tone.in} dash="4 3" /><Block px={px} py={py} at={year} half={half} to={worth} color={tone.today} /></g>)}</FigurePlot>
      <Mark x={14} y={252} anchor="start">Laid end to end</Mark><rect x="14" y="262" width={120 * k} height="30" fill="none" stroke={tone.in} strokeWidth="1.6" strokeDasharray="4 3" />
      {today.map(({ year, worth }) => { const x = left; left += worth * k; return <rect key={year} x={x} y="262" width={worth * k} height="30" fill={tone.today} fillOpacity=".32" stroke={tone.today} strokeWidth="1.6" />; })}
      <Label x={14 + value * k / 2} y={282} size={14} mono>{show(value)}</Label><Label x={width - 14} y={310} anchor="end" size={13} mono weight={500} tone={c.muted}>120</Label></>; }}</Drawing><Key><Legend items={[['paid on its date, dashed', tone.in], ['worth today', tone.today]]} /></Key></PlotStage>
    <ControlGroup title="Payments and rate"><Rate value={rate} onChange={setRate} /><Select name="Receipt timing" value={timing} options={[['end', 'End of each year'], ['start', 'Beginning of each year']]} onChange={setTiming} /></ControlGroup>
    <Metrics items={[['First receipt', `Year ${ledger[0].year}`], ['Face total', '120.00'], ['Present value', show(value)]]} />
    <Ledger label="Inspect the discount ledger" columns={['Year', 'Receipt', 'Discount factor', 'Value today']} rows={today.map(({ year, amount, worth }) => [year, show(amount), (1 / (1 + interest) ** year).toFixed(4), show(worth)])} />
  </Lab>;
}

const patterns = { same: 'The same every year', add: 'Add a fixed amount', multiply: 'Grow by a percentage' };
export function ChangingSeriesLab() {
  const [pattern, setPattern] = useState('add');
  const [step, setStep] = useState(1);
  const [growth, setGrowth] = useState(25);
  const [rate, setRate] = useState(5);
  const series = changingSeries({ first: 4, count: 8, pattern, step, factor: growth / 100 });
  const present = presentValue(series, rate / 100);
  const level = annualEquivalent(present, rate / 100, 8);
  const total = series.reduce((sum, row) => sum + row.amount, 0);
  return <Lab caption="Each outline is a payment on its own date, and the filled part is its value today. The line across shows the equal yearly payment worth the same as the whole row. The first payment is always 4.">
    <PlotStage formula={patterns[pattern]} status={`${show(present)} today`}><Drawing height={270} label={`Eight payments starting at 4 and ending at ${show(series[7].amount)}. They are worth ${show(present)} today, the same as ${show(level)} every year.`}>{width => { const half = Math.min(26, (width - 60) / 8 / 2 - 2.5); return <FigurePlot x={44} y={32} w={width - 58} h={180} xDomain={[0.5, 8.5]} yDomain={[0, 26]} xTicks={steps(8).map(k => k + 1)} yTicks={[0, 4, 10, 20]} xLabel="Year" yLabel="Payment">{(px, py) => <>
      {series.map(({ year, amount }) => <g key={year}><Block px={px} py={py} at={year} half={half} to={amount} color={tone.out} dash="4 3" /><Block px={px} py={py} at={year} half={half} to={amount / (1 + rate / 100) ** year} color={tone.today} /></g>)}
      <Guide d={`M${px(0.5)} ${py(level)}H${px(8.5)}`} tone={tone.limit} width={2.4} dash="7 4" /></>}</FigurePlot>; }}</Drawing><Key><Legend items={[['payment, dashed', tone.out], ['worth today', tone.today], ['equal yearly payment', tone.limit]]} /></Key></PlotStage>
    <ControlGroup title="Pattern and rate"><Select name="How the payment changes" value={pattern} options={Object.entries(patterns)} onChange={setPattern} />
      {pattern === 'add' && <Slider name="Added each year" min={-0.5} max={2.5} step={0.25} value={step} onChange={setStep} format={value => signed(value)} />}
      {pattern === 'multiply' && <Slider name="Growth each year" min={-20} max={30} step={5} value={growth} onChange={setGrowth} format={wholePercent} />}
      <Rate value={rate} onChange={setRate} /></ControlGroup>
    <Metrics items={[['Added up as paid', show(total)], ['Present value', show(present)], ['Equal yearly payment', show(level)]]} />
    <Ledger label="Inspect the payments" columns={['Year', 'Payment', 'Value today']} rows={series.map(({ year, amount }) => [year, show(amount), show(amount / (1 + rate / 100) ** year)])} />
  </Lab>;
}

export function PriceBasisLab() {
  const [inflation, setInflation] = useState(3);
  const [nominal, setNominal] = useState(8);
  const [years, setYears] = useState(10);
  const { real, future, currentRoute, mixedRoute } = priceBasis({ base: 100, years, inflation: inflation / 100, nominal: nominal / 100 });
  const gap = mixedRoute - currentRoute;
  const same = Math.abs(gap) < 0.005;
  return <Lab caption={`Read each line from its later date back to today. ${inflation ? 'One solid line starts from the higher price that will really be paid, and the other from today’s price. Matched with the correct rate, they reach the same value.' : 'With no price rise, both kinds of money and both rates are the same, so the lines lie on top of each other.'}${same ? '' : ' The dashed line uses today’s price with the rate for the other money, so it ends in the wrong place.'}`}>
    <PlotStage formula="Three ways back to today" status={same ? 'all three agree' : `mixing them is out by ${show(Math.abs(gap))}`} tone={same ? 'primary' : 'danger'}><Drawing height={300} label={`A cost of 100 at today’s prices becomes ${show(future)} in ${yearsText(years)}. Both correct routes give ${show(currentRoute)} today. The mixed route gives ${show(mixedRoute)}.`}>{width => <FigurePlot x={48} y={32} w={width - 66} h={208} xDomain={[0, 10]} yDomain={[0, 185]} xTicks={[0, 5, 10]} yTicks={[0, 50, 100, 150]} xLabel="Years from today" yLabel="Amount">{(px, py) => { const back = (end, r) => samples(t => end / (1 + r) ** (years - t), 0, years); return <>
      <Curve points={back(100, nominal / 100)} px={px} py={py} tone={tone.wrong} dash="6 5" width={2.2} /><Curve points={back(100, real)} px={px} py={py} tone={tone.first} /><Curve points={back(future, nominal / 100)} px={px} py={py} tone={tone.out} />
      <circle cx={px(years)} cy={py(future)} r="5" fill={tone.out} /><circle cx={px(years)} cy={py(100)} r="5" fill={tone.first} />{!same && <circle cx={px(0)} cy={py(mixedRoute)} r="5" fill={c.plot} stroke={tone.wrong} strokeWidth="2.4" />}<circle cx={px(0)} cy={py(currentRoute)} r="6" fill={tone.today} /></>; }}</FigurePlot>}</Drawing><Key><Legend items={[['current money, nominal rate', tone.out], ['today’s prices, real rate', tone.first], ['mixed, dashed', tone.wrong]]} /></Key></PlotStage>
    <ControlGroup title="Prices and rates"><Slider name="Price rise each year" min={0} max={6} step={0.5} value={inflation} onChange={setInflation} format={percent} /><Slider name="Nominal rate" min={0} max={12} step={0.5} value={nominal} onChange={setNominal} format={percent} /><Slider name="Years until the payment" min={1} max={10} value={years} onChange={setYears} format={yearsText} /></ControlGroup>
    <Metrics items={[['Paid in that year', show(future)], ['Matching real rate', show(real * 100) + '%'], ['Value today, correct', show(currentRoute)], ['Value today, mixed', show(mixedRoute)]]} />
  </Lab>;
}
