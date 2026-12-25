import React, { useState } from 'react';
import { c, ControlGroup, Drawing, Lab, Legend, Metrics, PlotStage, Select, Slider, StagePair } from '../../../components/lab/LabParts.jsx';
import { Block, Cross, Dots, Guide, inUnit, Key, Line, Mark, show, Tick } from '../../../components/lab/ModelParts.jsx';
import { Interval, Person, Rig, tone } from '../figures/parts.jsx';
import { affectedEvidence, agreement, agreementMargin, changes, convergenceStudy, evidenceItems, evidenceRecommendation, numericalBudget, numericalEvidence, pairedComparison, screenWeek, weeklyChecks } from './models.js';

const errors = { [numericalEvidence.supported]: convergenceStudy(8).runs[2].error, [numericalEvidence.exceeded]: convergenceStudy(4).runs[2].error };
const intervals = { [agreement.supported]: pairedComparison(0.2, 1), [agreement.inconclusive]: pairedComparison(0.2, 2), [agreement.outside]: pairedComparison(0.8, 1) };
const own = values => Object.values(values).map(value => [value, value]);

export function EvidenceLab() {
  const [use, setUse] = useState('bench');
  const [numerical, setNumerical] = useState(numericalEvidence.supported);
  const [comparison, setComparison] = useState(agreement.supported);
  const { status, reasons } = evidenceRecommendation({ inScope: use === 'bench', numerical, comparison });
  const gates = [use === 'bench' ? 'open' : 'shut', numerical === numericalEvidence.supported ? 'open' : numerical === numericalEvidence.missing ? 'waiting' : 'shut', comparison === agreement.supported ? 'open' : comparison === agreement.inconclusive ? 'waiting' : 'shut'];
  const stop = gates.findIndex(gate => gate !== 'open');
  const color = { open: tone.bench, waiting: tone.gap, shut: tone.limit };
  const error = errors[numerical];
  const interval = intervals[comparison];
  return <Lab caption="A request has to pass every gate. A shut gate is a reason to decline and a waiting gate needs more evidence. Even with every gate open, the result is a recommendation. The supervisor still decides.">
    <StagePair>
      <PlotStage formula="What the evidence says"><Drawing height={286} maxWidth={440} label={`Requested use: ${use === 'bench' ? 'bench screening' : 'production control'}. Time-step error: ${numerical}. Mean agreement: ${comparison}.`}>{width => { const w = width - 40; const x = value => width / 2 + value * w / 2.2; return <>
        <Mark x={12} y={20} anchor="start">Requested use</Mark>{use === 'bench' ? <><Rig x={40} y={82} w={74} h={48} high heater={false} /><Mark x={136} y={64} anchor="start">rank two settings</Mark></> : <><path d="M34 82V54L76 36L118 54V82Z" fill={c.plot} stroke={tone.frame} strokeWidth="2.6" strokeLinejoin="round" /><Mark x={136} y={64} anchor="start">run a greenhouse</Mark></>}<Line d={`M20 83H${width - 20}`} width={1.4} />
        <Mark x={12} y={112} anchor="start">Time-step error</Mark><Line d="M20 120V152" width={1.6} />{error === undefined ? <><Block x={20} y={126} w={w} h={20} color={tone.gap} dash="5 4" open /><Mark x={width / 2} y={141}>no study</Mark></> : <Block x={20} y={126} w={error / 0.13 * w} h={20} color={tone.model} />}{error !== undefined && <Mark x={28} y={141} anchor="start" mono>{show(error, 3, 'K')}</Mark>}<Guide d={`M${20 + numericalBudget / 0.13 * w} 118V154`} color={tone.limit} width={2.2} dash="6 4" /><Mark x={20 + numericalBudget / 0.13 * w} y={171} color={tone.limit}>0.10 K</Mark>
        <Mark x={12} y={202} anchor="start">Mean residual, 95% interval</Mark><rect x={x(-agreementMargin)} y="210" width={x(agreementMargin) - x(-agreementMargin)} height="40" fill={tone.bench} fillOpacity=".1" /><Guide d={`M${x(-agreementMargin)} 210v40M${x(agreementMargin)} 210v40`} color={tone.limit} width={2.2} dash="6 4" /><Interval x1={x(interval.lower)} x2={x(interval.upper)} y={230} mid={x(interval.mean)} color={color[gates[2]]} width={3.4} /><Mark x={x(-agreementMargin)} y={268} color={tone.limit}>−0.50 K</Mark><Mark x={x(agreementMargin)} y={268} color={tone.limit}>+0.50 K</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Three gates" status={status} tone={stop < 0 ? 'primary' : 'warning'}><Drawing height={286} maxWidth={440} label={`Use gate ${gates[0]}, calculation gate ${gates[1]}, agreement gate ${gates[2]}. ${status}.`}>{width => { const at = k => 58 + k * 58; const post = width / 2 - 6; return <>
        {['use in scope', 'calculation', 'agreement'].map((name, k) => { const y = at(k); const gate = gates[k]; return <g key={name}><Mark x={post - 40} y={y + 5} anchor="end">{name}</Mark><Line d={`M${post - 28} ${y}H${post - 14}M${post + 42} ${y}H${post + 56}`} color={c.ink} width={5} />{gate === 'open' ? <Line d={`M${post - 14} ${y}l10 -24`} color={color.open} width={4} /> : <path d={`M${post - 14} ${y}H${post + 42}`} stroke={color[gate]} strokeWidth="4.5" strokeDasharray={gate === 'waiting' ? '6 5' : undefined} />}<Mark x={post + 64} y={y + 5} anchor="start" color={color[gate]}>{gate}</Mark></g>; })}
        {(() => { const end = stop < 0 ? 206 : at(stop) - 10; return <><Guide d={`M${post + 18} 16V${end}`} color={tone.model} width={3} dash="8 5" /><path d={`M${post + 18} ${end + 4}l-7 -11h14Z`} fill={tone.model} /></>; })()}<Person x={post + 18} y={262} color={stop < 0 ? tone.bench : c.muted} name="bench supervisor" /></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="The request and its evidence"><Select name="Requested use" value={use} onChange={setUse} options={[['bench', 'Bench screening'], ['production', 'Production control']]} /><Select name="Numerical evidence" value={numerical} onChange={setNumerical} options={own(numericalEvidence)} /><Select name="Observed mean agreement" value={comparison} onChange={setComparison} options={own(agreement)} /></ControlGroup>
    <div aria-live="polite"><Metrics items={[['Recommendation', status]]} /><ul className="lab-caption">{reasons.map(reason => <li key={reason}>{reason}</li>)}</ul></div>
  </Lab>;
}

const parts = [['solver', 'time step', tone.model], ['parser', 'log reader', tone.bench], ['air', 'vent and air path', c.ink]];
export function ChangeLab() {
  const [change, setChange] = useState('parser');
  const { part } = changes[change];
  const stale = affectedEvidence(change);
  const kept = evidenceItems.filter(item => !stale.includes(item.id)).map(item => item.id);
  return <Lab caption="A line joins each part to the evidence made with it. Follow the lines from the changed part to see what needs another look. Evidence that never used the part can stand, once someone has recorded why.">
    <PlotStage formula={changes[change].label} status={stale.length ? `${stale.length} to check again` : 'all evidence stands'} tone={stale.length ? 'warning' : 'primary'}><Drawing height={300} maxWidth={560} label={`${changes[change].label}. Check again: ${stale.join(', ') || 'none'}. Still stands: ${kept.join(', ') || 'none'}.`}>{width => { const left = 10; const w = Math.min(150, width * 0.32); const right = width - 10 - Math.min(190, width * 0.47); const rw = width - 10 - right; const y = k => 44 + 86 * k; return <>
      <Mark x={left} y={22} anchor="start">Made with</Mark><Mark x={right} y={22} anchor="start">Evidence</Mark>
      {evidenceItems.flatMap((item, k) => item.uses.map(use => { const from = parts.findIndex(([id]) => id === use); const active = use === part; return <path key={item.id + use} d={`M${left + w} ${y(from) + 32}L${right} ${y(k) + 32}`} fill="none" stroke={active ? tone.limit : c.axis} strokeWidth={active ? 3.4 : 1.6} strokeDasharray={active ? '8 4' : undefined} />; }))}
      {parts.map(([id, name, color], k) => <g key={id}><Block x={left} y={y(k)} w={w} h={64} color={id === part ? tone.limit : color} dash={id === part ? '6 4' : undefined} open={id !== part} />{name.length > 12 ? <><Mark x={left + w / 2} y={y(k) + 28}>vent and</Mark><Mark x={left + w / 2} y={y(k) + 46}>air path</Mark></> : <Mark x={left + w / 2} y={y(k) + (id === part ? 28 : 37)}>{name}</Mark>}{id === part && name.length <= 12 && <Mark x={left + w / 2} y={y(k) + 47} color={tone.limit}>changed</Mark>}</g>)}
      {evidenceItems.map((item, k) => { const hit = stale.includes(item.id); return <g key={item.id}><Block x={right} y={y(k)} w={rw} h={64} color={hit ? tone.limit : tone.bench} dash={hit ? '6 4' : undefined} open />{hit ? <Cross x={right + 18} y={y(k) + 20} /> : <Tick x={right + 18} y={y(k) + 20} />}<Mark x={right + 34} y={y(k) + 25} anchor="start" mono>{item.id}</Mark><Mark x={right + rw / 2} y={y(k) + 51}>{item.name}</Mark></g>; })}</>; }}</Drawing></PlotStage>
    <ControlGroup title="Change"><Select name="What changed" value={change} onChange={setChange} options={Object.entries(changes).map(([id, { label }]) => [id, label])} /></ControlGroup>
    <Metrics items={[['Check again', stale.join(', ') || 'nothing'], ['Still stands', kept.join(', ') || 'nothing']]} />
  </Lab>;
}

export function WeeklyCheckLab() {
  const [shift, setShift] = useState(0.8);
  const [needed, setNeeded] = useState(2);
  const { weeks, review } = weeklyChecks(shift, needed);
  const early = review !== null && review < screenWeek;
  const verdict = review === null ? 'no review' : early ? 'false alarm' : `review in week ${review}`;
  return <Lab caption="These residuals are synthetic. A new vent screen goes on in week 13 and shifts every residual after that by the amount you choose. Even before the change, an ordinary residual sometimes falls outside the limits. A rule that waits for several misses in a row ignores those, but it can also react late.">
    <PlotStage formula="Weekly check against a reference run" status={verdict} tone={review === null ? 'primary' : 'warning'}><Drawing height={300} maxWidth={620} label={`${weeks.filter(week => week.miss).length} of 30 weekly residuals fall outside the limits. ${verdict}.`}>{width => { const x = week => 40 + (week - 0.5) * (width - 54) / 30; const y = value => 142 - value * 58; return <>
      <rect x={40} y={y(agreementMargin)} width={width - 54} height={y(-agreementMargin) - y(agreementMargin)} fill={tone.bench} fillOpacity=".1" /><Guide d={`M40 ${y(agreementMargin)}H${width - 14}M40 ${y(-agreementMargin)}H${width - 14}`} color={tone.limit} width={2} dash="6 4" />{[-1, 0, 1].map(value => <Mark key={value} x={32} y={y(value) + 5} anchor="end" color={c.muted} mono>{show(value, 0)}</Mark>)}<Mark x={12} y={20} anchor="start">Residual (K)</Mark>
      <Line d={`M${x(screenWeek - 0.5)} 30V246`} color={c.ink} /><Mark x={x(screenWeek - 0.5) + 8} y={26} anchor="start">new screen</Mark>{weeks.map(({ week, residual, miss }) => miss ? <Cross key={week} x={x(week)} y={y(Math.min(1.9, residual))} size={4.6} /> : <Dots key={week} points={[[x(week), y(residual)]]} color={tone.bench} r={3.8} />)}
      {review !== null && <path d={`M${x(review)} 232l-7 13h14Z`} fill={tone.limit} />}{[1, 10, 20, 30].map(week => <Mark key={week} x={x(week)} y={266} color={c.muted} mono>{week}</Mark>)}<Mark x={width / 2} y={288} color={c.muted}>Week</Mark></>; }}</Drawing></PlotStage>
    <Key><Legend items={[['within ±0.50 K', tone.bench, 'dot'], ['outside', tone.limit, 'cross'], ['review opens', tone.limit, 'triangle']]} /></Key>
    <ControlGroup title="Change and rule"><Slider name="Shift caused by the new screen" min={0} max={1} step={0.1} value={shift} onChange={setShift} format={inUnit('K', 1)} /><Slider name="Misses in a row before a review" min={1} max={4} value={needed} onChange={setNeeded} format={value => `${value} in a row`} /></ControlGroup>
    <Metrics items={[['Misses before the change', String(weeks.filter(week => week.miss && week.week < screenWeek).length)], ['Review opens', review === null ? 'never in 30 weeks' : `week ${review}`], ['Weeks after the change', review === null || early ? 'not detected by this review' : String(review - screenWeek)]]} />
  </Lab>;
}
