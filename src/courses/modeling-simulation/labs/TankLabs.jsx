import React, { useState } from 'react';
import { ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, samples, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
import { Dots, Guide, inUnit, Key, Line, Mark, show, signed, Span } from '../../../components/lab/ModelParts.jsx';
import { TankSide, tone } from '../figures/parts.jsx';
import { simulateTank, tankBenchmark, tankReadings, tankVolume, tankWithInflow, worstGap } from './models.js';

const { rate, horizon } = tankBenchmark;
const seconds = inUnit('s');
const times = [0, 50, 100, 150, 200];

export function TankBalanceLab() {
  const [inflow, setInflow] = useState(0);
  const [initialVolume, setInitial] = useState(100);
  const [time, setTime] = useState(50);
  const settings = { initialVolume, rate, inflow };
  const volume = tankWithInflow(time, settings);
  const outflow = rate * volume;
  const net = inflow - outflow;
  const settled = inflow / rate;
  return <Lab caption="The outlet lets out 0.01 of the stored volume each second. The slope of the curve at any moment is the inflow minus that outflow. When the two match, the level holds still.">
    <StagePair>
      <PlotStage formula={`Tank at ${time} s`} status={Math.abs(net) < 0.005 ? 'steady' : net > 0 ? 'filling' : 'draining'}><Drawing height={232} maxWidth={440} label={`The tank holds ${show(volume, 1)} cubic metres. Inflow ${show(inflow, 2)} and outflow ${show(outflow, 2)} cubic metres a second.`}>{width => { const x = width / 2 - 52; const depth = 136 * volume / 150; return <>
        {inflow > 0 && <path d={`M${x - 44} 34H${x + 14}V52`} fill="none" stroke={tone.input} strokeWidth={2 + 7 * inflow} />}<TankSide x={x} y={196} w={92} h={136} volume={volume} full={150} flow={outflow} />
        <Mark x={x + 46} y={depth < 24 ? 188 - depth : 186} mono>{show(volume, 1, 'm³')}</Mark><Mark x={10} y={20} anchor="start" color={tone.input}>{`in ${show(inflow, 2)} m³/s`}</Mark><Mark x={width - 10} y={222} anchor="end" color={tone.water}>{`out ${show(outflow, 2)} m³/s`}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Volume over time" status={`net ${signed(net, 2)} m³/s`}><Drawing height={232} maxWidth={440} label={`The volume moves from ${initialVolume} towards ${show(settled, 0)} cubic metres.`}>{width => <FigurePlot x={44} y={34} w={width - 62} h={140} xDomain={[0, 200]} yDomain={[0, 150]} xTicks={times} yTicks={[0, 50, 100, 150]} xLabel="Time (s)" yLabel="Volume (m³)">{(px, py) => <>
        <Guide d={`M${px(0)} ${py(settled)}H${px(200)}`} color={tone.input} dash="3 4" width={2} /><Curve points={samples(at => tankWithInflow(at, settings), 0, 200)} px={px} py={py} tone={tone.water} width={2.8} />
        <Line d={`M${px(Math.max(0, time - 30))} ${py(volume - net * Math.min(30, time))}L${px(Math.min(200, time + 30))} ${py(volume + net * Math.min(30, 200 - time))}`} color={tone.estimate} dash="6 4" /><Dots points={[[px(time), py(volume)]]} color={tone.water} r={5} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['volume', tone.water], ['slope now, dashed', tone.estimate, 'dashed'], ['level where in = out', tone.input, 'dotted']]} /></Key>
    <ControlGroup title="Tank"><Slider name="Time" min={0} max={200} step={10} value={time} onChange={setTime} format={seconds} /><Slider name="Inflow" min={0} max={1.5} step={0.05} value={inflow} onChange={setInflow} format={inUnit('m³/s', 2)} /><Slider name="Starting volume" min={0} max={150} step={10} value={initialVolume} onChange={setInitial} format={inUnit('m³')} /></ControlGroup>
    <Metrics items={[['Outflow now', show(outflow, 2, 'm³/s')], ['Rate of change now', signed(net, 2, 'm³/s')], ['Settles at', show(settled, 0, 'm³')]]} />
  </Lab>;
}

const stepCounts = [1, 2, 4, 8, 16, 32, 64];
const runs = stepCounts.map(count => simulateTank(count));
export function StepSizeLab() {
  const [selection, setSelection] = useState(2);
  const { stepSize, points, estimate, exact, error } = runs[selection];
  const clock = usePlayhead({ duration: horizon, rate: 40, step: stepSize, startAtEnd: true });
  const reached = points.filter(point => point.time <= clock.time + 1e-9).map(({ time, volume }) => [time, volume]);
  const next = points[reached.length];
  return <Lab caption="Each straight piece holds the outflow found at its left end. Shorter pieces update that outflow more often, so they stay closer to the exact curve. The shaded part of the chart is below an empty tank, which no real tank can reach.">
    <StagePair>
      <PlotStage formula="Steps against the exact curve" status={estimate < 0 ? 'below empty' : `h = ${show(stepSize, Number.isInteger(stepSize) ? 0 : 1)} s`} tone={estimate < 0 ? 'warning' : 'primary'}><Drawing height={278} maxWidth={440} label={`${stepCounts[selection]} Euler steps end at ${show(estimate, 2)} cubic metres. The exact volume is ${show(exact, 2)}.`}>{width => <FigurePlot x={48} y={34} w={width - 66} h={186} xDomain={[0, 200]} yDomain={[-100, 100]} xTicks={times} yTicks={[-100, -50, 0, 50, 100]} xLabel="Time (s)" yLabel="Volume (m³)">{(px, py) => <>
        <rect x={px(0)} y={py(0)} width={px(200) - px(0)} height={py(-100) - py(0)} fill={tone.limit} fillOpacity=".08" /><Curve points={samples(time => tankVolume(time), 0, horizon)} px={px} py={py} tone={tone.water} width={2.8} />
        {reached.length > 1 && <Curve points={reached} px={px} py={py} tone={tone.estimate} dash="7 4" />}{next && <Guide d={`M${px(reached.at(-1)[0])} ${py(reached.at(-1)[1])}L${px(next.time)} ${py(next.volume)}`} color={tone.estimate} dash="1 5" />}<Dots points={reached.map(([time, volume]) => [px(time), py(volume)])} color={tone.estimate} r={selection > 4 ? 1.6 : 3.4} /></>}</FigurePlot>}</Drawing><Playback clock={clock} stepLabel="One step" readout={`${show(clock.time, Number.isInteger(clock.time) ? 0 : 1)} s`} /></PlotStage>
      <PlotStage formula="Error at 200 s" status={show(error, 2, 'm³')}><Drawing height={278} maxWidth={440} label={`Endpoint errors in cubic metres: ${runs.map((run, k) => `${stepCounts[k]} steps ${show(run.error, 2)}`).join(', ')}.`}>{width => <FigurePlot x={48} y={34} w={width - 72} h={186} xDomain={[Math.log2(3.125) - 0.3, Math.log2(200) + 0.3]} yDomain={[-1, 2.3]} xTicks={[[Math.log2(3.125), '3.1'], [Math.log2(12.5), '12.5'], [Math.log2(50), '50'], [Math.log2(200), '200']]} yTicks={[[-1, '0.1'], [0, '1'], [1, '10'], [2, '100']]} xLabel="Step h (s), doubling scale" yLabel="Error (m³), ×10 scale">{(px, py) => { const at = run => [px(Math.log2(run.stepSize)), py(Math.log10(run.error))]; return <>
        <Line d={'M' + runs.map(at).map(p => p.join(' ')).join('L')} color={tone.estimate} width={1.6} /><Dots points={runs.map(at)} open color={tone.estimate} /><Dots points={[at(runs[selection])]} color={tone.estimate} r={6.5} />
        <Guide d={`M${px(Math.log2(3.125) - 0.3)} ${py(Math.log10(2))}H${px(Math.log2(200) + 0.3)}`} color={tone.limit} width={2} dash="7 4" /><Mark x={px(Math.log2(200) + 0.2)} y={py(Math.log10(2)) + 18} anchor="end" color={tone.limit}>allowed 2 m³</Mark></>; }}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['Euler steps, dashed', tone.estimate, 'dashed'], ['exact volume', tone.water], ['chosen step', tone.estimate, 'dot']]} /></Key>
    <ControlGroup title="Time step"><Slider name="Number of equal steps" value={selection} min={0} max={stepCounts.length - 1} format={index => stepCounts[index] + (index ? ' steps' : ' step')} onChange={setSelection} /></ControlGroup>
    <Metrics items={[['Euler at 200 s', show(estimate, 3, 'm³')], ['Exact at 200 s', show(exact, 3, 'm³')], ['Endpoint error', show(error, 3, 'm³')]]} />
  </Lab>;
}

const readingTimes = [0, 25, 50, 75, 100, 125, 150, 175, 200];
const [fitted, fresh] = [100, 40].map(volume => ({ volume, readings: tankReadings(volume, readingTimes) }));
const tolerance = 8;
export function OutletCheckLab() {
  const [coefficient, setCoefficient] = useState(0.01);
  const gaps = [fitted, fresh].map(({ volume, readings }) => worstGap(readings, { initialVolume: volume, rate: coefficient }));
  const [opened, setOpened] = useState(false);
  const passes = gaps.map(gap => gap <= tolerance);
  return <Lab caption="The readings are synthetic. They follow a different outlet rule, with outflow set by the square root of the volume, plus a small scatter. The model still assumes outflow proportional to volume. Tuning its coefficient cannot repair a rule of the wrong shape. If you tune again after opening the fresh run, it is no longer a fair test.">
    <StagePair>{[[fitted, 'Run used for tuning'], [fresh, 'Fresh run, kept back']].map(([{ volume, readings }, name], k) => { const visible = k === 0 || opened; return <PlotStage key={name} formula={name} status={!visible ? 'not opened' : passes[k] ? 'within 8 m³' : 'misses by more'} tone={passes[k] || !visible ? 'primary' : 'warning'}><Drawing height={246} maxWidth={440} label={visible ? `${name}. Worst gap ${show(gaps[k], 1)} cubic metres.` : `${name}. The readings are hidden.`}>{width => <FigurePlot x={44} y={34} w={width - 62} h={154} xDomain={[0, 206]} yDomain={[0, 104]} xTicks={times} yTicks={[0, 50, 100]} xLabel="Time (s)" yLabel="Volume (m³)">{(px, py) => { const [time, value] = readings.reduce((a, b) => Math.abs(b[1] - tankVolume(b[0], { initialVolume: volume, rate: coefficient })) > Math.abs(a[1] - tankVolume(a[0], { initialVolume: volume, rate: coefficient })) ? b : a); const model = tankVolume(time, { initialVolume: volume, rate: coefficient }); return <>
      <Curve points={samples(at => tankVolume(at, { initialVolume: volume, rate: coefficient }), 0, 200)} px={px} py={py} tone={tone.estimate} dash="7 4" />{visible ? <Dots points={readings.map(([at, reading]) => [px(at), py(reading)])} color={tone.water} /> : <Mark x={px(200)} y={py(80)} anchor="end" color={tone.water}>readings not opened</Mark>}
      {visible && Math.abs(py(value) - py(model)) > 13 && <Span x1={px(time)} y1={py(value)} x2={px(time)} y2={py(model)} color={tone.limit} />}</>; }}</FigurePlot>}</Drawing></PlotStage>; })}</StagePair>
    <Key><Legend items={[['model, dashed', tone.estimate, 'dashed'], ['reading', tone.water, 'dot'], ['worst gap', tone.limit]]} /></Key>
    <ControlGroup title="Model"><Slider name="Loss coefficient k" min={0.005} max={0.02} step={0.001} value={coefficient} onChange={setCoefficient} format={value => `${value.toFixed(3)} per second`} /><ChipToggle label="Open the fresh run" checked={opened} onChange={setOpened} /></ControlGroup>
    <Metrics items={[['Worst gap, tuning run', show(gaps[0], 1, 'm³')], ['Worst gap, fresh run', opened ? show(gaps[1], 1, 'm³') : 'not opened'], ['Both within 8 m³', !opened ? 'not known yet' : passes.every(Boolean) ? 'yes' : 'no']]} />
  </Lab>;
}
