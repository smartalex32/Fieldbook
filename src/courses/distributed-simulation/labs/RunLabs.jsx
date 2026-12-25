import React, { useState } from 'react';
import { c, ChipToggle, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, samples, Segmented, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
import { Block, Curve, Dots, Guide, inUnit, Key, Line, Mark, scientific, show, upToLimit } from '../../../components/lab/ModelParts.jsx';
import { assessTwoTanks, exactGapMetres, runTwoTanks, tankHorizonSeconds, tankStepsSeconds } from '../examples/two-tanks.mjs';
import { Tank, tone } from '../figures/parts.jsx';
import { basinAlarm, basinRun, feeder, solveFeeder, tickTime } from './models.js';

export function LoopLab() {
  const [power, setPower] = useState(20);
  const [method, setMethod] = useState('jacobi');
  const { sweeps, converged } = solveFeeder(power, method);
  const clock = usePlayhead({ duration: sweeps.length - 1, rate: 1.5, step: 1, initial: 1 });
  const now = sweeps[Math.min(sweeps.length - 1, Math.floor(clock.time + 1e-9))];
  const jacobi = method === 'jacobi';
  const last = sweeps.at(-1);
  const status = converged ? `settles in ${sweeps.length - 1} ${sweeps.length === 2 ? 'sweep' : 'sweeps'}` : 'does not settle';
  const amps = value => Number.isFinite(value) && value < 9999 ? `${show(value, 1)} A` : 'over 9999 A';
  return <Lab caption="The cable model needs the current to find the voltage. The charger model needs the voltage to find the current. They pass their answers round until nothing changes by more than 0.1 V. If the charger asks for more than the cable can carry, there is no pair of answers that fits, and the loop must report that it failed.">
    <StagePair>
      <PlotStage formula={`Sweep ${now.sweep}`} status={now.sweep === 0 ? 'starting guess' : `still ${Number.isFinite(now.mismatch) ? show(now.mismatch, 2, 'V') : 'far'} apart`}><Drawing height={236} maxWidth={440} label={`After sweep ${now.sweep}: ${show(now.voltage, 1)} volts and ${amps(now.current)}.`}>{width => { const [a, b] = [70, width - 70]; const box = (x, title, value, color) => <g><Block x={x - 56} y={76} w={112} h={62} color={color} opacity={0.14} rx={8} /><Mark x={x} y={101}>{title}</Mark><Mark x={x} y={124} mono>{value}</Mark></g>; return <>
        {box(a, 'cable', `${show(now.voltage, 1)} V`, tone.signal)}{box(b, 'charger', amps(now.current), tone.tram)}<path d={`M${a} 74Q${width / 2} 8 ${b} 70`} fill="none" stroke={tone.signal} strokeWidth="2.4" /><path d={`M${b - 9} 60L${b} 72L${b - 13} 72Z`} fill={tone.signal} /><Mark x={width / 2} y={28} color={tone.signal}>voltage</Mark><path d={`M${b} 140Q${width / 2} 206 ${a} 144`} fill="none" stroke={tone.tram} strokeWidth="2.4" /><path d={`M${a + 9} 154L${a} 142L${a + 13} 142Z`} fill={tone.tram} /><Mark x={width / 2} y={194} color={tone.tram}>current</Mark><Mark x={width / 2} y={224}>{jacobi ? 'Each uses the other’s old answer' : 'The cable uses the new current at once'}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Voltage after each sweep" status={status} tone={converged ? 'primary' : 'danger'}><Drawing height={236} maxWidth={440} label={converged ? `The voltage settles at ${show(last.voltage, 1)} volts.` : 'The voltage does not settle.'}>{width => <FigurePlot x={48} y={34} w={width - 66} h={146} xDomain={[0, feeder.limit + 0.5]} yDomain={[0, 260]} xTicks={[0, 10, 20, 30]} yTicks={[0, 120, 240]} xLabel="Sweep" yLabel="Voltage (V)">{(px, py) => <><Curve points={sweeps.map(({ sweep, voltage }) => [sweep, voltage])} px={px} py={py} tone={tone.signal} width={1.8} /><Dots points={sweeps.map(({ sweep, voltage }) => [px(sweep), py(voltage)])} color={tone.signal} r={3.5} /><Dots points={[[px(now.sweep), py(now.voltage)]]} open color={c.ink} r={7} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Next sweep" readout={`sweep ${now.sweep} of ${sweeps.length - 1}`} />
    <ControlGroup title="Load and update order"><Slider name="Charger power" min={5} max={80} step={5} value={power} onChange={setPower} format={inUnit('kW')} /><Segmented label="Which answers to use" value={method} onChange={setMethod} options={[['jacobi', 'Old answers'], ['ordered', 'Newest answer']]} /></ControlGroup>
    <Metrics items={[['Sweeps used', converged ? `${sweeps.length - 1}` : `stopped after ${sweeps.length - 1}`], ['Voltage', converged ? show(last.voltage, 1, 'V') : 'no agreed value'], ['Current', converged ? amps(last.current) : 'no agreed value']]} />
  </Lab>;
}

export function StepLab() {
  const [stepIndex, setStepIndex] = useState(2);
  const step = tankStepsSeconds[stepIndex];
  const trace = runTwoTanks(step);
  const assessment = assessTwoTanks(trace);
  const clock = usePlayhead({ duration: tankHorizonSeconds, rate: 3, step, initial: step });
  const now = trace[Math.min(trace.length - 1, Math.floor(clock.time / step + 1e-9))];
  const last = trace.at(-1);
  const outside = trace.some(row => Math.abs(row.gap) > 4);
  const drift = assessment.maximumVolumeDrift;
  const negative = assessment.firstNegativeDepthTime;
  const inside = value => Math.max(0, Math.min(4.6, value));
  return <Lab caption="Both tanks use the flow worked out at the last exchange until the next one. Short steps let the flow fall as the gap closes, as it does in the exact curve. Long steps go on pouring at the first rate and overshoot.">
    <StagePair>
      <PlotStage formula={`Tanks at ${show(now.timeSeconds, 2)} s`} status={now.depthA < 0 || now.depthB < 0 ? 'impossible: negative depth' : `gap ${show(now.gap, 2)} m`} tone={now.depthA < 0 || now.depthB < 0 ? 'danger' : 'primary'}><Drawing height={246} maxWidth={440} label={`Tank A ${show(now.depthA, 2)} metres and tank B ${show(now.depthB, 2)} metres.`}>{width => { const w = Math.min(94, width / 2 - 52); const [a, b] = [22, width - 22 - w]; const forward = now.heldFlow >= 0; return <>
        {[[a, 'A', now.depthA, tone.tram], [b, 'B', now.depthB, tone.signal]].map(([x, name, depth, color]) => <g key={name}><Mark x={x + w / 2} y={20} color={color}>{`Tank ${name}`}</Mark><Tank x={x} y={166} w={w} h={130} level={depth < 0 ? depth : inside(depth)} full={4.6} color={color} /><Mark x={x + w / 2} y={212} mono>{Math.abs(depth) < 1000 ? show(depth, 2, 'm') : `${scientific(depth)} m`}</Mark></g>)}
        {now.heldFlow !== null && Math.abs(now.heldFlow) > 0.002 && <path d={forward ? `M${a + w + 6} 156H${b - 8}m-9 -6l9 6l-9 6` : `M${b - 6} 156H${a + w + 8}m9 -6l-9 6l9 6`} fill="none" stroke={c.ink} strokeWidth={1.8 + Math.min(4, Math.abs(now.heldFlow) * 5)} />}<Mark x={width / 2} y={136}>{now.heldFlow === null ? 'end' : Math.abs(now.heldFlow) < 100 ? show(Math.abs(now.heldFlow), 2) : scientific(Math.abs(now.heldFlow))}</Mark><Mark x={width / 2} y={236} color={c.muted}>{`Flow in m³/s, held for ${step} s`}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Gap between the depths" status={outside ? 'runs off the chart' : `largest error ${show(assessment.maximumGapError, 2, 'm')}`} tone={outside ? 'danger' : 'primary'}><Drawing height={246} maxWidth={440} label={`The gap at 24 seconds is ${Math.abs(last.gap) < 1000 ? show(last.gap, 3) : scientific(last.gap)} metres.`}>{width => <FigurePlot x={44} y={34} w={width - 62} h={156} xDomain={[0, 24.6]} yDomain={[-4, 4]} xTicks={[0, 8, 16, 24]} yTicks={[-4, -2, 0, 2, 4]} xLabel="Simulation time (s)" yLabel="Gap, A minus B (m)">{(px, py) => <><Curve points={samples(exactGapMetres, 0, tankHorizonSeconds)} px={px} py={py} tone={tone.truth} dash="7 4" width={2.8} /><Curve points={upToLimit(trace.map(row => [row.timeSeconds, row.gap]), [-4, 4])} px={px} py={py} tone={tone.tram} width={1.8} /><Dots points={trace.filter(row => Math.abs(row.gap) <= 4).map(row => [px(row.timeSeconds), py(row.gap)])} color={tone.tram} r={2.8} /><Guide d={`M${px(now.timeSeconds)} ${py(4)}V${py(-4)}`} color={c.ink} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Next exchange" readout={`exchange ${trace.indexOf(now)} of ${trace.length - 1}`} />
    <Key><Legend items={[['two-tank run', tone.tram, 'dot'], ['exact gap, dashed', tone.truth, 'dashed'], ['below the floor, dashed', tone.fault, 'dashed']]} /></Key>
    <ControlGroup title="Exchange"><Slider name="Communication step" value={stepIndex} min={0} max={tankStepsSeconds.length - 1} format={index => tankStepsSeconds[index] + ' s'} onChange={setStepIndex} /></ControlGroup>
    <Metrics items={[['Largest gap error', show(assessment.maximumGapError, 3, 'm')], ['Change in total volume', drift < 1e-9 ? 'none' : `${scientific(drift)} m³`], ['First negative depth', negative === null ? 'None' : `${negative} s`]]} />
  </Lab>;
}

const originalRun = basinRun({ sameOrder: true, sameStart: true });
export function ReplayLab() {
  const [sameOrder, setOrder] = useState(true);
  const [sameStart, setStart] = useState(false);
  const { rows, alarm } = basinRun({ sameOrder, sameStart });
  const clock = usePlayhead({ duration: 12, rate: 2, step: 1, startAtEnd: true });
  const step = Math.floor(clock.time + 1e-9);
  const largest = Math.max(...rows.map((row, k) => Math.abs(row.level - originalRun.rows[k].level)));
  const matches = largest < 1e-12;
  const row = rows[step];
  const at = value => value === null ? 'not in 12 steps' : `step ${value}`;
  return <Lab caption="Both runs use the same seed, so the list of random numbers is the same. The replay matches only when the starting level was recorded and the numbers are handed out in the same order.">
    <PlotStage formula="Random numbers handed out" status={step ? row.swapped ? 'demand asked first' : 'rain asked first' : 'before the first step'} tone={row.swapped ? 'warning' : 'primary'}><Drawing height={126} maxWidth={620} label={step ? `Step ${step}: rain used ${show(row.rain, 2)} and demand used ${show(row.demand, 2)}.` : 'No numbers used yet.'}>{width => <>{step ? [['first request', row.swapped ? 'demand' : 'rain', row.swapped ? row.demand : row.rain], ['second request', row.swapped ? 'rain' : 'demand', row.swapped ? row.rain : row.demand]].map(([title, name, value], k) => { const x = width * (k ? 0.74 : 0.26); const color = name === 'rain' ? tone.tram : tone.signal; return <g key={title}><Mark x={x} y={24}>{title}</Mark><rect x={x - 30} y="36" width="60" height="38" rx="6" fill={c.plot} stroke={color} strokeWidth="2.2" /><Mark x={x} y={60} mono>{show(value, 2)}</Mark><Mark x={x} y={98} color={color}>{name === 'rain' ? 'goes to rain' : 'goes to demand'}</Mark></g>; }) : <Mark x={width / 2} y={60}>Press Play or step forward</Mark>}</>}</Drawing></PlotStage>
    <PlotStage formula="Basin level" status={matches ? 'replay matches' : 'replay differs'} tone={matches ? 'primary' : 'danger'}><Drawing height={250} maxWidth={620} label={`Original alarm at step 11. Replay alarm: ${at(alarm)}.`}>{width => <FigurePlot x={44} y={34} w={width - 62} h={160} xDomain={[0, 12.3]} yDomain={[0, 2.8]} xTicks={[0, 4, 8, 12]} yTicks={[0, 1, 2]} xLabel="Step" yLabel="Level (m)">{(px, py) => <><Guide d={`M${px(0)} ${py(basinAlarm)}H${px(12.3)}`} color={tone.late} width={2} /><Mark x={px(0.2)} y={py(basinAlarm) - 8} anchor="start" color={tone.late}>alarm level 1.8 m</Mark><Curve points={originalRun.rows.map(({ step: k, level }) => [k, level])} px={px} py={py} tone={tone.truth} width={5} />{step > 0 && <Curve points={rows.slice(0, step + 1).map(({ step: k, level }) => [k, level])} px={px} py={py} tone={tone.tram} dash="6 4" width={2.2} />}<Dots points={[[px(step), py(row.level)]]} color={tone.tram} /></>}</FigurePlot>}</Drawing></PlotStage>
    <Playback clock={clock} stepLabel="Next step" readout={`step ${step}`} />
    <Key><Legend items={[['original run, thick', tone.truth], ['replay, dashed', tone.tram, 'dashed']]} /></Key>
    <ControlGroup title="What the replay kept"><ChipToggle label="Recorded starting level" checked={sameStart} onChange={setStart} /><ChipToggle label="Recorded request order" checked={sameOrder} onChange={setOrder} /></ControlGroup>
    <Metrics items={[['Alarm in the original', 'step 11'], ['Alarm in the replay', at(alarm)], ['Largest difference in level', show(largest, 2, 'm')]]} />
  </Lab>;
}

const teams = [1, 2, 4, 8, 16];
export function ScaleLab() {
  const [teamIndex, setTeam] = useState(3);
  const [pattern, setPattern] = useState('all');
  const count = teams[teamIndex];
  const now = tickTime(count, pattern);
  const rows = teams.map(team => ({ team, ...tickTime(team, pattern) }));
  const best = rows.reduce((a, b) => b.speedup > a.speedup ? b : a);
  const ms = inUnit('ms', 1);
  return <Lab caption="The work shrinks as more computers share it. The time spent on messages does not. When every program writes to every other, the messages grow until they cost more than the shared work saves.">
    <StagePair>
      <PlotStage formula="Who writes to whom" status={`${now.deliveries} deliveries a tick`}><Drawing height={246} maxWidth={440} label={`${count} programs and ${now.deliveries} deliveries in each tick.`}>{width => { const at = k => [width / 2 + 88 * Math.sin(2 * Math.PI * k / count), 122 - 88 * Math.cos(2 * Math.PI * k / count)]; const links = []; for (let a = 0; a < count; a++) for (let b = a + 1; b < count; b++) if (pattern === 'all' || b - a === 1 || b - a === count - 1) links.push([a, b]); return <>
        {links.map(([a, b]) => <Line key={a + '-' + b} d={`M${at(a)}L${at(b)}`} color={tone.tram} width={pattern === 'all' && count > 4 ? 1 : 2} />)}{Array.from({ length: count }, (_, k) => <circle key={k} cx={at(k)[0]} cy={at(k)[1]} r="11" fill={c.plot} stroke={tone.hub} strokeWidth="2.4" />)}<Mark x={width / 2} y={238}>Each line: one message each way</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Speed-up" status={`${show(now.speedup, 2)} times one computer`}><Drawing height={246} maxWidth={440} label={rows.map(row => `${row.team}: ${show(row.speedup, 2)}`).join(', ')}>{width => <FigurePlot x={44} y={34} w={width - 62} h={156} xDomain={[0, 16.6]} yDomain={[0, 10.6]} xTicks={[1, 4, 8, 16]} yTicks={[0, 5, 10]} xLabel="Computers" yLabel="Speed-up (times)">{(px, py) => <><Curve points={[[0, 0], [10.6, 10.6]]} px={px} py={py} tone={tone.truth} dash="6 4" /><Curve points={rows.map(row => [row.team, row.speedup])} px={px} py={py} tone={tone.tram} /><Dots points={rows.map(row => [px(row.team), py(row.speedup)])} color={tone.tram} /><Dots points={[[px(count), py(now.speedup)]]} open color={c.ink} r={8} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <PlotStage formula="One tick on one computer" status={ms(now.total)}><Drawing height={94} maxWidth={620} label={`${ms(now.work)} of work and ${ms(now.messages)} of messages.`}>{width => { const x = time => 14 + time * (width - 28) / 33; return <><Block x={x(0)} y={16} w={x(now.work) - x(0)} h={26} color={tone.signal} /><Block x={x(now.work)} y={16} w={x(now.messages) - x(0)} h={26} color={tone.late} dash="4 3" /><Line d={`M${x(0)} 48H${x(33)}`} width={1.5} />{[0, 10, 20, 30].map(time => <Mark key={time} x={x(time)} y={65} color={c.muted} mono>{time}</Mark>)}<Mark x={width / 2} y={85} color={c.muted}>Wall time (ms)</Mark></>; }}</Drawing></PlotStage>
    <Key><Legend items={[['model work', tone.signal, 'square'], ['messages, dashed', tone.late, 'dashed'], ['perfect sharing, dashed', tone.truth, 'dashed']]} /></Key>
    <ControlGroup title="Partition"><Slider name="Computers" min={0} max={4} value={teamIndex} onChange={setTeam} format={index => `${teams[index]}`} /><Segmented label="Who needs messages" value={pattern} onChange={setPattern} options={[['all', 'Everyone'], ['near', 'Two neighbours']]} /></ControlGroup>
    <Metrics items={[['Work', ms(now.work)], ['Messages', ms(now.messages)], ['Best of these sizes', `${best.team} computers, ${show(best.speedup, 2)} times`]]} />
  </Lab>;
}
