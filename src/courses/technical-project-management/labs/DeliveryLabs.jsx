import React, { useState } from 'react';
import { baselineFinish } from '../content/case.js';
import { Activity, c, ChipToggle, ControlGroup, Cross, Curve, DayAxis, Drawing, FigurePlot, Fixture, Guide, Key, Lab, Label, Legend, Logger, Mark, Metrics, onDay, PlotStage, Segmented, shortDays, Slider, StagePair, thousands, Tick, tone, Unknown } from './LabParts.jsx';
import { feedbackCost, gateState, recoveryPlan } from './models.js';

const LENGTH = 20;
export function FeedbackRoundsLab() {
  const [every, setEvery] = useState(20);
  const [showing, setShowing] = useState(0.5);
  const [wrongGuesses, setWrongGuesses] = useState(2);
  const at = value => feedbackCost({ length: LENGTH, every: value, showing, wrongGuesses });
  const { shows, showCost, rework, total } = at(every);
  const choices = Array.from({ length: LENGTH }, (_, k) => k + 1);
  const best = choices.reduce((low, value) => at(value).total < at(low).total - 1e-9 ? value : low, 1);
  const top = 45;
  return <Lab caption="A wrong guess is found at the next showing. On average that is half a round later, and the work since then is done again. The numbers are examples. The shape is what carries over: both ends are dear when some guesses are wrong.">
    <PlotStage formula="Twenty days of export work" status={`${Number(total.toFixed(1))} extra days`} tone={total > at(best).total * 1.5 ? 'warning' : 'primary'}><Drawing height={336} maxWidth={620} label={`Showing the work every ${every} days needs ${shows} showings. They take ${showCost} days and wrong guesses cost ${rework} days. The best interval is ${best} days.`}>{width => { const x = d => 20 + d * (width - 40) / LENGTH; return <>
      <Mark x={14} y={22} anchor="start">The work, and each showing</Mark>{Array.from({ length: shows }, (_, k) => { const [from, to] = [k * every, Math.min(LENGTH, (k + 1) * every)]; return <g key={k}><rect x={x(from) + 1} y="34" width={x(to) - x(from) - 2} height="24" rx="2" fill={tone.firmware} fillOpacity=".28" stroke={tone.firmware} strokeWidth="1.4" /><path d={`M${x(to)} 28V64`} stroke={tone.good} strokeWidth="3" /></g>; })}
      <FigurePlot x={48} y={98} w={width - 68} h={180} xDomain={[0, LENGTH]} yDomain={[0, top]} xTicks={[1, 5, 10, 15, 20]} yTicks={[0, 10, 20, 30, 40]} xLabel="Days between showings" yLabel="Extra days of work">{(px, py) => <><Curve points={choices.map(v => [v, at(v).showCost])} px={px} py={py} tone={tone.good} /><Curve points={choices.map(v => [v, at(v).rework])} px={px} py={py} tone={tone.late} dash="7 4" /><Curve points={choices.map(v => [v, at(v).total])} px={px} py={py} tone={tone.start} width={3.2} /><circle cx={px(every)} cy={py(total)} r="7" fill={tone.trial} stroke={c.plot} strokeWidth="2" /></>}</FigurePlot></>; }}</Drawing><Key><Legend items={[['showing the work', tone.good], ['doing it again, dashed', tone.late], ['both together', tone.start], ['your choice', tone.trial]]} /></Key></PlotStage>
    <ControlGroup title="How often to show it"><Slider name="Show every" min={1} max={20} value={every} onChange={setEvery} format={shortDays} /><Slider name="Each showing takes" min={0.25} max={2} step={0.25} value={showing} onChange={setShowing} format={shortDays} /><Slider name="Wrong guesses" min={0} max={4} value={wrongGuesses} onChange={setWrongGuesses} /></ControlGroup>
    <Metrics items={[['Time spent showing', shortDays(showCost)], ['Work done again', shortDays(rework)], ['Fewest extra days at', `every ${shortDays(best)}`]]} />
  </Lab>;
}

export function GateLab() {
  const [firmware, setFirmware] = useState('v1');
  const [fixture, setFixture] = useState('v2');
  const [station, setStation] = useState(true);
  const [witness, setWitness] = useState(false);
  const { items, open, missing } = gateState({ firmware, fixture, station, witness });
  return <Lab caption="The bench records cover firmware v1 and fixture v1. Putting another version on site does not make that version bad. It means that nobody has shown it is good.">
    <PlotStage formula="May the trial begin?" status={open ? 'yes, the gate is open' : `not yet: ${missing.length} of 4 not ready`} tone={open ? 'primary' : 'danger'}><Drawing height={302} maxWidth={620} label={`${items.map(({ name }) => name).join('. ')}. The gate is ${open ? 'open' : 'shut'}.`}>{width => { const gate = width - 96; return <>
      {items.map(({ name, lines, ok, owner }, k) => { const y = 42 + k * 68; const color = ok ? tone.good : tone.late; return <g key={name}><path d={`M22 ${y + 8}H${gate - (ok ? 30 : 34)}`} stroke={color} strokeWidth="4" strokeDasharray={ok ? undefined : '7 5'} /><circle cx="22" cy={y + 8} r="9" fill={c.plot} stroke={color} strokeWidth="2.4" />{ok ? <Tick x={gate - 16} y={y + 8} size={7} /> : <Cross x={gate - 18} y={y + 8} size={7} />}{lines.map((line, n) => <Mark key={line} x={38} y={y - 2 - (lines.length - 1 - n) * 16} anchor="start">{line}</Mark>)}{!ok && <Mark x={38} y={y + 27} anchor="start" color={c.muted}>{'ask: ' + owner.toLowerCase()}</Mark>}</g>; })}
      <path d={`M${gate + 8} 20V290`} stroke={tone.limit} strokeWidth="5" />{open ? <path d={`M${gate + 8} 154L${gate + 44} 110`} stroke={tone.good} strokeWidth="7" /> : <path d={`M${gate + 8} 74V236`} stroke={tone.late} strokeWidth="10" />}<Logger x={gate + 62} y={144} s={0.8} color={open ? tone.trial : tone.plan} /><Mark x={gate + 58} y={198}>trial</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="On site today"><Segmented label="Firmware on site" value={firmware} options={[['v1', 'v1'], ['v2', 'v2']]} onChange={setFirmware} /><Segmented label="Fixture on site" value={fixture} options={[['v1', 'v1'], ['v2', 'v2']]} onChange={setFixture} /><ChipToggle label="Station booking is in writing" checked={station} onChange={setStation} /><ChipToggle label="Witness has confirmed" checked={witness} onChange={setWitness} /></ControlGroup>
    <Metrics items={[['Gate', open ? 'Open' : 'Shut'], ['Still to fix', missing.length ? missing.map(({ name }) => name).join(', ') : 'Nothing']]} />
  </Lab>;
}

export function RecoveryLab() {
  const [station, setStation] = useState(false);
  const [stationCost, setStationCost] = useState(2);
  const [overtime, setOvertime] = useState(true);
  const plan = recoveryPlan({ station, stationCost, overtime });
  const { finish, cost, onTime, affordable } = plan;
  const text = onTime && affordable ? 'on time and within the ceiling' : onTime ? 'on time, over the ceiling' : affordable ? 'late, within the ceiling' : 'late and over the ceiling';
  const [d, e] = [overtime ? 7 : 8, station ? 8 : 9];
  return <Lab caption="Overtime is priced at €1k here as an example. Everything rests on a second station that is free from day 7, a prequalified operator, and a trial booking that can start on the day shown.">
    <StagePair>
      <PlotStage formula="From day 6 to sign-off" status={onDay(finish)} tone={onTime ? 'primary' : 'danger'}><Drawing height={234} maxWidth={460} label={`Firmware is ready on day ${d} and the fixture on day ${e}. The pilot finishes on day ${finish}.`}>{width => { const x = v => 20 + (v - 6) * (width - 40) / 8; const trial = finish - 4; return <><Activity id="D" x={x} y={34} from={6} to={d} h={28} /><Activity id="C" x={x} y={82} from={6} to={7} h={28} /><Activity id="E" x={x} y={station ? 74 : 82} from={7} to={e} h={station ? 20 : 28} />{station && <Activity id="E" x={x} y={98} from={7} to={e} h={20} />}{d < trial && <path d={`M${x(d) + 2} 48H${x(trial) - 2}`} stroke={tone.good} strokeWidth="3" strokeDasharray="4 4" />}<Activity id="F" x={x} y={134} from={trial} to={finish - 1} h={28} /><Activity id="G" x={x} y={134} from={finish - 1} to={finish} h={28} /><path d={`M${x(trial)} 26V134`} stroke={tone.trial} strokeWidth="2.4" /><path d={`M${x(baselineFinish)} 26V176`} stroke={tone.limit} strokeWidth="3" strokeDasharray="7 4" /><Mark x={x(baselineFinish)} y={18} color={tone.limit}>promised</Mark><DayAxis x={x} y={180} days={[6, 8, 10, 12, 14]} title="Working day" /></>; }}</Drawing></PlotStage>
      <PlotStage formula="Cost and day together" status={text} tone={onTime && affordable ? 'primary' : 'danger'}><Drawing height={234} maxWidth={460} label={`Expected cost ${cost} thousand euros, finish day ${finish}. The ceiling is 54 and the required day 12.`}>{width => <FigurePlot x={48} y={34} w={width - 66} h={142} xDomain={[11, 14]} yDomain={[50, 59]} xTicks={[11, 12, 13, 14]} yTicks={[50, 52, 54, 56, 58]} xLabel="Finish day" yLabel="Expected cost, €k">{(px, py) => <><rect x={px(11)} y={py(54)} width={px(12) - px(11)} height={py(50) - py(54)} fill={tone.good} fillOpacity=".14" /><Guide d={`M${px(11)} ${py(54)}H${px(14)}M${px(12)} ${py(59)}V${py(50)}`} tone={tone.limit} dash="7 4" width={2.4} />{[[false, false], [false, true], [true, false], [true, true]].map(([s, o]) => { const other = recoveryPlan({ station: s, stationCost, overtime: o }); const on = s === station && o === overtime; return <circle key={`${s}${o}`} cx={px(other.finish)} cy={py(other.cost)} r={on ? 8 : 5} fill={on ? (onTime && affordable ? tone.good : tone.late) : 'none'} stroke={on ? c.plot : tone.plan} strokeWidth="2" />; })}</>}</FigurePlot>}</Drawing><Key><Legend items={[['ceiling and required day', tone.limit], ['other choices, rings', tone.plan]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Recovery on day 6"><ChipToggle label="Firmware overtime: D in one day" checked={overtime} onChange={setOvertime} /><ChipToggle label="Second station: E in one day" checked={station} onChange={setStation} /><Slider name="Second station costs" min={1} max={6} step={0.5} value={stationCost} onChange={setStationCost} format={thousands} /></ControlGroup>
    <Metrics items={[['Finish', onDay(finish)], ['Expected cost', thousands(cost)], ['Against the ceiling', cost === 54 ? 'exactly at it' : cost < 54 ? thousands(54 - cost) + ' under' : thousands(cost - 54) + ' over']]} />
  </Lab>;
}
