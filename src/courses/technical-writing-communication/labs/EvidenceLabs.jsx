import React, { useState } from 'react';
import { deadline, expectedIds, observationEnd, runs, timingBound } from '../content/parkline.js';
import { c, ControlGroup, Curve, Drawing, FigurePlot, Barrier, Key, Lab, Label, Legend, Mark, Metrics, PlotStage, Reading, Segmented, Slider, secs, Span, tone, within } from './LabParts.jsx';
import { lowestPlausible, pilotGate, shareDown, treatMissing, verdictFor } from './models.js';
import { timingClass } from './revision-model.js';

const ways = [['drop', 'Leave it out'], ['zero', 'Write 0'], ['end', 'Write 30'], ['show', 'Show the gap']];
export function MissingLab() {
  const [way, setWay] = useState('drop');
  const [busyId, setBusyId] = useState(20);
  const times = runs.busy.elapsed.map((time, k) => k === 2 ? busyId : time);
  const { average } = treatMissing(times, way);
  const says = { drop: 'looks like a full run', zero: 'looks instant', end: 'looks like a late arrival', show: 'says what the log says' }[way];
  return <Lab caption="Run Q2 has no entry for ID 44 when the log ends at 30 s. Each choice draws the same record in another way. Only one of them tells the reader that a reading is missing.">
    <PlotStage formula="Run Q2, drawn your way" status={says} tone={way === 'show' ? 'primary' : 'warning'}><Drawing height={232} maxWidth={620} label={`ID 41 at 12 s, ID 42 at 17 s, ID 43 at ${busyId} s. ID 44 ${{ drop: 'is not drawn', zero: 'is drawn at 0 s', end: 'is drawn at 30 s', show: 'is marked as no entry by 30 s' }[way]}.`}>{width => { const x = s => 58 + s * (width - 84) / 30; return <>
      {expectedIds.map((id, k) => { const y = 32 + k * 34; const missing = times[k] === null; if (missing && way === 'drop') return null; const at = missing ? way === 'zero' ? 0 : observationEnd : times[k]; return <g key={id}><Reading x={28} y={y} id={id} lost={missing && way === 'show'} /><path d={`M${x(0)} ${y}H${x(30)}`} stroke={c.grid} strokeWidth="1.6" />{missing && way === 'show' ? <g><path d={`M${x(0)} ${y}H${x(30)}`} stroke={tone.bad} strokeWidth="1.8" strokeDasharray="3 5" /><circle cx={x(30)} cy={y} r="7.5" fill={c.plot} stroke={tone.bad} strokeWidth="2.2" strokeDasharray="4 2.5" /><Mark x={x(29) - 8} y={y - 8} anchor="end" color={tone.bad}>no entry by 30 s</Mark></g> : <g><path d={`M${x(0)} ${y}H${x(at)}`} stroke={missing ? tone.gap : tone.gateway} strokeWidth="4" /><circle cx={x(at)} cy={y} r="6.5" fill={missing ? tone.gap : tone.gateway} /></g>}</g>; })}
      {average !== null && <g><path d={`M${x(average)} 16V166`} stroke={tone.record} strokeWidth="2.6" /><Mark x={x(average)} y={182}>{'average ' + average.toFixed(1) + ' s'}</Mark></g>}
      {[0, 10, 20, 30].map(s => <Label key={s} x={x(s)} y={204} size={13} mono weight={500} tone={c.muted}>{s}</Label>)}<Mark x={width / 2} y={226}>Elapsed time (s)</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="What to do with ID 44"><Segmented label="The missing time" value={way} options={ways} onChange={setWay} /><Slider name="Time of ID 43" min={10} max={29} value={busyId} onChange={setBusyId} format={secs} /></ControlGroup>
    <Metrics items={[['Average on the chart', average === null ? 'None given' : average.toFixed(1) + ' s'], ['Readings with a real time', '3 of 4']]} />
  </Lab>;
}

const verdicts = { timely: ['confirmed in time', tone.good, 'primary'], unresolved: ['cannot tell', tone.gap, 'warning'], late: ['definitely late', tone.bad, 'danger'], none: ['no result yet', tone.gap, 'warning'] };
export function DeadlineLab() {
  const [time, setTime] = useState(19.5);
  const [bound, setBound] = useState(1);
  const { low, high, verdict } = verdictFor({ time, bound });
  const [text, color, status] = verdicts[verdict];
  const one = value => Number(value.toFixed(1)) + ' s';
  return <Lab caption="The dot is the recorded time. The bar covers every true time that the clock error allows. An answer is safe only when the whole bar lies on one side of the limit. Exactly 20 s still counts as in time.">
    <PlotStage formula={`Recorded ${one(time)}, give or take ${one(bound)}`} status={text} tone={status}><Drawing height={196} maxWidth={620} label={`The true time is between ${one(low)} and ${one(high)}. Against a limit of 20 seconds: ${text}.`}>{width => { const x = s => 18 + (s - 12) * (width - 36) / 16; return <>
      <rect x={x(12)} y="34" width={x(20) - x(12)} height="102" fill={tone.good} fillOpacity=".1" /><rect x={x(20)} y="34" width={x(28) - x(20)} height="102" fill={tone.bad} fillOpacity=".07" /><path d={`M${x(20)} 28V136`} stroke={tone.reader} strokeWidth="2.8" strokeDasharray="6 4" /><Mark x={x(20)} y={20} color={tone.reader}>20 s limit</Mark><Mark x={x(16)} y={54} color={tone.good}>in time</Mark><Mark x={x(24)} y={54} color={tone.bad}>late</Mark>
      <rect x={x(low)} y="84" width={x(high) - x(low)} height="20" fill={color} fillOpacity=".28" /><Span x={x(time)} low={x(low)} high={x(high)} y={94} color={color} />
      <path d={`M${x(12)} 138H${x(28)}`} stroke={c.axis} strokeWidth="1.8" />{[12, 16, 20, 24, 28].map(s => <Label key={s} x={x(s)} y={158} size={13} mono weight={500} tone={c.muted}>{s}</Label>)}<Mark x={width / 2} y={182}>Elapsed time (s)</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="One reading"><Slider name="Recorded time" min={15} max={25} step={0.5} value={time} onChange={setTime} format={one} /><Slider name="Clock error, either way" min={0} max={3} step={0.5} value={bound} onChange={setBound} format={one} /></ControlGroup>
    <Metrics items={[['Earliest it could be', one(low)], ['Latest it could be', one(high)]]} />
  </Lab>;
}

const looks = { timely: tone.good, unresolved: tone.gap, late: tone.bad };
/** Recorded times of each selected run, with their error bounds, against the deadline. */
export function RunPicture({ runs: selected }) {
  const spoken = selected.map(run => `${run.id}: ${run.elapsed.map((time, k) => `ID ${expectedIds[k]} ${time === null ? 'has no entry' : time + ' s'}`).join(', ')}.`).join(' ');
  return <><Drawing height={64 + selected.length * 92} maxWidth={680} label={`Recorded times with an error of 1 second, against the 20 second limit. ${spoken}`}>{width => { const x = s => 44 + s * (width - 64) / 30; const foot = 26 + selected.length * 92; return <>
    <path d={`M${x(deadline)} 24V${foot}`} stroke={tone.reader} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={x(deadline)} y={16} color={tone.reader}>20 s limit</Mark>
    {selected.map((run, row) => { const top = 36 + row * 92; return <g key={run.id}><Label x={8} y={top + 34} anchor="start" size={15} mono>{run.id}</Label><Mark x={8} y={top + 52} anchor="start" color={c.muted}>{run.load.toLowerCase()}</Mark>{run.elapsed.map((time, k) => { const y = top + 6 + k * 20; return time === null ? <g key={k}><circle cx={x(30)} cy={y} r="7" fill={c.plot} stroke={tone.bad} strokeWidth="2" strokeDasharray="4 2.5" /><Mark x={x(30) - 14} y={y + 5} anchor="end" color={tone.bad}>44 missing</Mark></g> : <Span key={k} x={x(time)} low={x(time - timingBound)} high={x(time + timingBound)} y={y} color={looks[timingClass(time)]} />; })}{row > 0 && <path d={`M8 ${top - 12}H${width - 8}`} stroke={c.grid} strokeWidth="1.6" />}</g>; })}
    <path d={`M${x(0)} ${foot}H${x(30)}`} stroke={c.axis} strokeWidth="1.8" />{[10, 20, 30].map(s => <Label key={s} x={x(s)} y={foot + 18} size={13} mono weight={500} tone={c.muted}>{s}</Label>)}<Mark x={x(15)} y={foot + 34}>Elapsed time (s)</Mark></>; }}</Drawing>
    <Key><Legend items={[['in time', tone.good], ['cannot tell', tone.gap], ['late or missing', tone.bad]]} /></Key></>;
}

const reasonText = { recovery: 'an outage reading', live: 'a new reading', coverage: 'the number of runs' };
export function GateLab() {
  const [slowest, setSlowest] = useState(17);
  const [liveDelay, setLiveDelay] = useState(8);
  const [liveLimit, setLimit] = useState(8);
  const [agreedLimit, setAgreedLimit] = useState(8);
  const [done, setDone] = useState(3);
  // A limit is agreed only while there is no result to look at.
  const setLiveLimit = value => { setLimit(value); if (done === 0) setAgreedLimit(value); };
  const setRuns = value => { setDone(value); if (value === 0) setAgreedLimit(liveLimit); };
  const planned = 3;
  const { recovery, live, reasons, open } = pilotGate({ slowest, liveDelay, liveLimit, agreedLimit, bound: timingBound, done, planned });
  const verdict = open ? 'the gate opens' : done === 0 ? 'no result yet' : reasons.includes('limit') ? 'limit raised after the result: agree it first, then test again' : 'stopped by ' + reasons.map(reason => reasonText[reason]).join(' and ');
  return <Lab caption="The gate follows the rules in proposal P-02. Both bars include the ±1 s clock error. The live limit and the plan of three runs are example values that the sponsor and the test engineer would agree before testing. To agree another limit, go back to 0 runs and test again.">
    <PlotStage formula="Can we review the pilot?" status={verdict} tone={open ? 'primary' : 'danger'}><Drawing height={300} maxWidth={620} label={`${done === 0 ? 'No result yet.' : `Slowest outage reading ${slowest} s, ${verdicts[recovery][0]}. Slowest new reading ${liveDelay} s against ${liveLimit} s, ${verdicts[live][0]}.`} ${done} of ${planned} runs done. The gate is ${open ? 'open' : 'shut'}${reasons.includes('limit') ? ', because the limit was raised after the result' : ''}.`}>{width => { const x = s => 18 + s * (width - 36) / 30; const row = (y, name, time, limit, verdict) => <g><Mark x={18} y={y} anchor="start">{verdict === 'none' ? name.replace('slowest ', '') + ': no result yet' : name}</Mark><path d={`M${x(0)} ${y + 26}H${x(30)}`} stroke={c.grid} strokeWidth="1.8" /><path d={`M${x(limit)} ${y + 10}v32`} stroke={tone.reader} strokeWidth="2.6" strokeDasharray="5 3" />{verdict !== 'none' && <Span x={x(time)} low={x(time - timingBound)} high={x(time + timingBound)} y={y + 26} color={looks[verdict]} />}</g>; return <>
      {row(22, 'slowest outage reading', slowest, deadline, recovery)}{row(86, 'slowest new reading', liveDelay, liveLimit, live)}{[0, 10, 20, 30].map(s => <Label key={s} x={x(s)} y={148} size={13} mono weight={500} tone={c.muted} anchor={s === 0 ? 'start' : s === 30 ? 'end' : 'middle'}>{s}</Label>)}
      <Mark x={18} y={178} anchor="start">runs done</Mark>{Array.from({ length: planned }, (_, k) => <circle key={k} cx={108 + k * 30} cy="174" r="10" fill={k < done ? tone.good : 'none'} fillOpacity=".45" stroke={k < done ? tone.good : tone.gap} strokeWidth="1.9" strokeDasharray={k < done ? undefined : '4 3'} />)}
      <path d={`M18 270H${width - 18}`} stroke={c.axis} strokeWidth="2.4" /><Barrier x={width / 2 - 24} y={270} open={open} color={open ? tone.good : tone.bad} /><Mark x={18} y={290} anchor="start">bench tests</Mark><Mark x={width - 18} y={290} anchor="end" color={open ? tone.good : c.muted}>pilot review</Mark></>; }}</Drawing><Key><Legend items={[['in time', tone.good], ['cannot tell', tone.gap], ['late', tone.bad], ['limit, dashed', tone.reader]]} /></Key></PlotStage>
    <ControlGroup title="Results from the bench"><Slider name="Slowest outage reading" min={10} max={28} value={slowest} onChange={setSlowest} format={secs} /><Slider name="Slowest new reading" min={2} max={20} value={liveDelay} onChange={setLiveDelay} format={secs} /><Slider name="Agreed limit for new readings" min={3} max={20} value={liveLimit} onChange={setLiveLimit} format={secs} /><Slider name="Runs done" min={0} max={3} value={done} onChange={setRuns} /></ControlGroup>
    <Metrics items={[['Outage readings', verdicts[recovery][0]], ['New readings', verdicts[live][0]], ['Runs', `${done} of ${planned}`]]} />
  </Lab>;
}

export function FourOfFourLab() {
  const [trials, setTrials] = useState(4);
  const low = lowestPlausible(trials);
  const points = Array.from({ length: 80 }, (_, k) => [k + 1, lowestPlausible(k + 1) * 100]);
  return <Lab caption="Every trial so far has succeeded. The curve is the lowest true success rate that would still give such a run of luck at least one time in twenty. More successes push it up slowly, and it never reaches 100%.">
    <PlotStage formula={`${trials} of ${trials} succeeded`} status={`could be as low as ${shareDown(low)}`} tone={low >= 0.95 ? 'primary' : 'warning'}><Drawing height={268} maxWidth={620} label={`After ${trials} ${trials === 1 ? 'success' : 'successes in a row'}, a true success rate as low as ${shareDown(low)} is still believable.`}>{width => <FigurePlot x={52} y={38} w={width - 72} h={176} xDomain={[0, 80]} yDomain={[0, 100]} xTicks={[0, 20, 40, 60, 80]} yTicks={[0, 25, 50, 75, 100]} xLabel="Successes in a row" yLabel="Success rate (%)">{(px, py) => <><path d={`M${px(0)} ${py(95)}H${px(80)}`} stroke={tone.reader} strokeWidth="2.4" strokeDasharray="6 4" /><rect x={within(px(trials) - 5, px(0), px(80) - 10)} y={py(100)} width="10" height={py(low * 100) - py(100)} fill={tone.gap} fillOpacity=".35" /><Curve points={points} px={px} py={py} tone={tone.gateway} width={2.8} /><circle cx={px(trials)} cy={py(low * 100)} r="6" fill={tone.gateway} /><Mark x={within(px(trials) + 12, 0, px(80) - 112)} y={Math.min(py(low * 100) + 22, py(0) - 8)} anchor="start">{'as low as ' + shareDown(low)}</Mark></>}</FigurePlot>}</Drawing><Key><Legend items={[['lowest believable rate', tone.gateway], ['still possible', tone.gap], ['the sponsor’s 95%, dashed', tone.reader]]} /></Key></PlotStage>
    <ControlGroup title="Evidence so far"><Slider name="Successes in a row" min={1} max={80} value={trials} onChange={setTrials} /></ControlGroup>
    <Metrics items={[['Lowest believable rate', shareDown(low)], ['Enough to speak of 95%', low >= 0.95 ? 'Yes' : 'No']]} />
  </Lab>;
}
