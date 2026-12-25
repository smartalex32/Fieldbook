import React, { useState } from 'react';
import { Arrow, Block, c, ControlGroup, Drawing, FigurePlot, Guide, Key, Lab, Label, Ledger, Legend, Mark, Metrics, PlotStage, show, Slider, StagePair, Strip, tone, wholePercent, yearsText } from './LabParts.jsx';
import { bookSchedule, taxYear } from './models.js';

export function BookValueLab() {
  const [life, setLife] = useState(10);
  const [residual, setResidual] = useState(10);
  const [fraction, setFraction] = useState(20);
  const [year, setYear] = useState(2);
  const inputs = { cost: 100, residual, life };
  const straight = bookSchedule({ ...inputs, method: 'straight' });
  const declining = bookSchedule({ ...inputs, method: 'declining', fraction: fraction / 100 });
  const at = Math.min(year, life);
  const short = declining.at(-1).amount > residual + 0.005;
  return <Lab caption={`The equipment cost 100 and was paid for in year 0. The bars show how each method shares out that cost. No money moves when a bar gets shorter.${short ? ' In this setting the percentage method still has more than the residual left at the end of the life.' : ''}`}>
    <PlotStage formula="Amount left in the accounts" status={`after ${yearsText(at)}`}><Drawing height={300} label={`After ${yearsText(at)} the equal method leaves ${show(straight[at].amount)} and the percentage method leaves ${show(declining[at].amount)}.`}>{width => <FigurePlot x={48} y={32} w={width - 62} h={208} xDomain={[-0.7, 10.7]} yDomain={[0, 108]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 50, 100]} xLabel="Years since purchase" yLabel="Amount left">{(px, py) => { const half = Math.min(14, (width - 62) / 46 - 0.8); return <>
      <rect x={px(at) - 2 * half - 2} y={py(108)} width={4 * half + 4} height={py(0) - py(108)} fill={tone.today} fillOpacity=".12" />
      {straight.map(({ amount }, k) => <g key={k}><rect x={px(k) - 2 * half} y={py(amount)} width={2 * half} height={py(0) - py(amount)} fill={tone.first} fillOpacity=".28" stroke={tone.first} strokeWidth="1.3" /><rect x={px(k)} y={py(declining[k].amount)} width={2 * half} height={py(0) - py(declining[k].amount)} fill={tone.second} fillOpacity=".4" stroke={tone.second} strokeWidth="1.3" /></g>)}
      <Guide d={`M${px(-0.7)} ${py(residual)}H${px(10.7)}`} tone={tone.limit} width={2.2} dash="7 4" /></>; }}</FigurePlot>}</Drawing><Key><Legend items={[['equal amounts', tone.first], ['share of what is left', tone.second], ['residual, dashed', tone.limit]]} /></Key></PlotStage>
    <ControlGroup title="Method"><Slider name="Life in the accounts" min={3} max={10} value={life} onChange={setLife} format={yearsText} /><Slider name="Residual amount" min={0} max={40} step={5} value={residual} onChange={setResidual} /><Slider name="Share taken each year" min={10} max={50} step={5} value={fraction} onChange={setFraction} format={wholePercent} /><Slider name="Year to read" min={0} max={life} value={at} onChange={setYear} /></ControlGroup>
    <Metrics items={[['Equal amounts, left', show(straight[at].amount)], ['Equal amounts, this year', show(straight[at].allocation)], ['Share method, left', show(declining[at].amount)], ['Share method, this year', show(declining[at].allocation)]]} />
  </Lab>;
}

export function TaxYearLab() {
  const [savings, setSavings] = useState(80);
  const [deduction, setDeduction] = useState(30);
  const [rate, setRate] = useState(25);
  const result = taxYear({ savings, deduction, rate: rate / 100 });
  const plain = taxYear({ savings, deduction: 0, rate: rate / 100 });
  return <Lab caption="The top strip splits the savings into the part covered by the deduction and the part that is taxed. The strips below show the cash kept with the deduction and without it. The tax rule is invented for this lesson.">
    <PlotStage formula="From savings to cash kept" status={result.unused > 0 ? `${result.unused} of the deduction has no effect` : `the deduction is worth ${show(result.relief)}`} tone={result.unused > 0 ? 'warning' : 'primary'}><Drawing height={272} label={`Savings ${savings}, deduction used ${result.used}, tax ${show(result.tax)}, kept ${show(result.kept)}. Without the deduction ${show(plain.kept)} is kept.`}>{width => { const k = (width - 28) / 120; const x = 14; const part = (y, from, value, color, props = {}) => value > 0 && <Strip x={x + from * k} y={y} w={value * k} h={34} tone={color} {...props} />; return <>
      <Mark x={x} y={24} anchor="start">Savings before tax</Mark>{part(34, 0, result.used, tone.limit)}{part(34, result.used, result.taxable, tone.first, { opacity: 0.18 })}{part(34, savings, result.unused, tone.wrong, { dash: '4 3' })}
      <Mark x={x} y={104} anchor="start">After tax, with the deduction</Mark>{part(114, 0, result.kept, tone.in)}{part(114, result.kept, result.tax, tone.out)}
      <Mark x={x} y={184} anchor="start">After tax, without it</Mark>{part(194, 0, plain.kept, tone.in, { dash: '5 3' })}{part(194, plain.kept, plain.tax, tone.out)}
      {result.relief > 0 && <rect x={x + plain.kept * k} y="152" width={result.relief * k} height="8" fill={tone.today} fillOpacity=".7" />}<path d={`M${x} 240H${x + 120 * k}`} stroke={c.axis} strokeWidth="1.6" />{[0, 50, 100].map(v => <g key={v}><path d={`M${x + v * k} 236v8`} stroke={c.axis} strokeWidth="1.6" /><Label x={x + v * k} y={260} anchor={v ? 'middle' : 'start'} size={13} mono weight={500} tone={c.muted}>{v}</Label></g>)}</>; }}</Drawing><Key><Legend items={[['covered by the deduction', tone.limit], ['taxed', tone.first], ['kept', tone.in], ['tax paid', tone.out], ['gain from the deduction', tone.today]]} /></Key></PlotStage>
    <ControlGroup title="One tax year"><Slider name="Savings before tax" min={10} max={100} step={5} value={savings} onChange={setSavings} /><Slider name="Deduction" min={0} max={60} step={5} value={deduction} onChange={setDeduction} /><Slider name="Tax rate" min={0} max={50} step={5} value={rate} onChange={setRate} format={wholePercent} /></ControlGroup>
    <Metrics items={[['Taxed amount', show(result.taxable)], ['Tax paid', show(result.tax)], ['Cash kept', show(result.kept)], ['Gain from the deduction', show(result.relief)]]} />
  </Lab>;
}
