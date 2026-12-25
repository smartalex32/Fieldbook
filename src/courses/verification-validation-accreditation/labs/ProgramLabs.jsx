import React, { useState } from 'react';
import { c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, samples, Segmented, Select, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
import { Block, Cross, Dots, Guide, inUnit, Key, Line, Mark, show, Span, Tick } from '../../../components/lab/ModelParts.jsx';
import { Probe, Rig, tone } from '../figures/parts.jsx';
import { convergenceStudy, cooling, eulerPath, faults, loggedExcess, loggerShutoff, numericalBudget, probeAllowance, runWithFault, twoZoneCooling } from './models.js';

export function WellMixedLab() {
  const [opening, setOpening] = useState(0.1);
  const clock = usePlayhead({ duration: 600, rate: 90, step: 60, startAtEnd: true });
  const points = twoZoneCooling(opening);
  const now = points[Math.round(clock.time / 5)];
  const gap = points.at(-1).corner - points.at(-1).centre;
  const fits = gap <= probeAllowance;
  return <Lab caption="The fan cools the centre directly. The corner has to wait for air to mix. A wider vent moves more air through the rig. The two temperatures stay closer together, and more heat leaves with the air.">
    <StagePair>
      <PlotStage formula={`Rig at ${show(clock.time, 0)} s`} status={`gap ${show(now.corner - now.centre, 1)} K`} tone={now.corner - now.centre > probeAllowance ? 'warning' : 'primary'}><Drawing height={250} maxWidth={440} label={`Centre probe ${show(now.centre, 1)} kelvins and corner probe ${show(now.corner, 1)} kelvins above the outside air.`}>{width => { const [x, w] = [36, width - 86]; return <>
        <Rig x={x} y={210} w={w} h={170} opening={opening} heat={0.02} heater={false} /><rect x={x + 3} y="43" width={w - 6} height="112" fill={c.warning} fillOpacity={now.centre * 0.045} /><rect x={x + 3} y="155" width={w - 6} height="52" fill={c.warning} fillOpacity={now.corner * 0.045} />
        {[60, 100, 140].map(y => <Guide key={y} d={`M${x + 24} ${y}Q${x + w / 2} ${y - 8} ${x + w - 16} ${125 + (y - 100) * 0.2 * opening}`} width={1 + 3 * opening} dash="8 6" />)}<Probe x={x + w / 2} y={98} top={52} /><Probe x={x + w - 34} y={186} top={24} />
        <Mark x={x + w / 2 - 10} y={84} anchor="end">{`centre ${show(now.centre, 1)} K`}</Mark><Mark x={x + w - 46} y={190} anchor="end">{`corner ${show(now.corner, 1)} K`}</Mark><Mark x={x} y={24} anchor="start">Excess over the outside air</Mark><Mark x={x + w / 2} y={234}>{`vent ${show(opening, 1)} of full`}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Both probes over time" status={fits ? 'one temperature will do' : 'needs two temperatures'} tone={fits ? 'primary' : 'warning'}><Drawing height={250} maxWidth={440} label={`After 600 seconds the probes differ by ${show(gap, 2)} kelvins.`}>{width => <FigurePlot x={44} y={34} w={width - 62} h={158} xDomain={[0, 610]} yDomain={[0, 10.4]} xTicks={[0, 300, 600]} yTicks={[0, 5, 10]} xLabel="Time since heater shutoff (s)" yLabel="Excess (K)">{(px, py) => <>
        <Curve points={points.map(({ time, corner }) => [time, corner])} px={px} py={py} tone={tone.bench} dash="8 4" /><Curve points={points.map(({ time, centre }) => [time, centre])} px={px} py={py} tone={tone.bench} />
        <Guide d={`M${px(clock.time)} ${py(10.4)}V${py(0)}`} color={c.ink} /><Dots points={[[px(clock.time), py(now.centre)]]} color={tone.bench} /><Dots points={[[px(clock.time), py(now.corner)]]} open color={tone.bench} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Forward 60 s" readout={`${show(clock.time, 0)} s`} />
    <Key><Legend items={[['corner probe, dashed', tone.bench, 'dashed'], ['centre probe', tone.bench]]} /></Key>
    <ControlGroup title="Rig"><Slider name="Vent opening" min={0.1} max={1} step={0.1} value={opening} onChange={setOpening} format={inUnit('of full', 1)} /></ControlGroup>
    <Metrics items={[['Centre at 600 s', show(points.at(-1).centre, 2, 'K')], ['Corner at 600 s', show(points.at(-1).corner, 2, 'K')], ['Gap at 600 s, 0.50 K allowed', show(gap, 2, 'K')]]} />
  </Lab>;
}

const range = 24;
export function FaultLab() {
  const [fault, setFault] = useState('early');
  const [testCase, setTestCase] = useState('cooling');
  const [oldSave, setOldSave] = useState(true);
  const { records, reported, expected, knownAnswer, property } = runWithFault(fault, testCase);
  const saved = runWithFault(oldSave ? fault : 'none', testCase).reported;
  const regression = Math.abs(saved - reported) < 1e-9;
  const checks = [['Known answer', knownAnswer, `${show(expected[2], 1)} K by hand`], ['Rule: never rises, never below 0', property, 'every record'], ['Same as the saved run', regression, `${show(saved, 1)} K saved`]];
  const missed = fault !== 'none' && checks.every(([, passed]) => passed);
  return <Lab caption="The program takes two 300 s steps from 10 K and reports the excess at 600 s. Each check asks something different, so each can miss faults that another one catches.">
    <StagePair>
      <PlotStage formula="What the program did" status={`reported ${show(reported, 1)} K`}><Drawing height={258} maxWidth={440} label={`Program records ${records.map(value => show(value, 1)).join(', ')} kelvins. Reported ${show(reported, 1)}. Expected ${expected[2]}.`}>{width => <FigurePlot x={44} y={34} w={width - 66} h={166} xDomain={[-30, 640]} yDomain={[0, range]} xTicks={[0, 300, 600]} yTicks={[0, 5, 10, 15, 20]} xLabel="Time (s)" yLabel="Excess (K)">{(px, py) => <>
        <Dots points={expected.map((value, k) => [px(300 * k), py(value)])} open color={tone.exact} r={8} /><Curve points={records.map((value, k) => [300 * k, value])} px={px} py={py} tone={tone.model} dash="6 4" /><Dots points={records.map((value, k) => [px(300 * k), py(value)])} color={tone.model} r={3.6} />
        <path d={`M${px(fault === 'early' ? 300 : 600)} ${py(reported) - 12}l-6 -10h12Z`} fill={c.ink} /></>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="Three checks" status={fault === 'none' ? 'nothing to find' : missed ? 'fault missed' : 'fault found'} tone={missed ? 'warning' : 'primary'}><Drawing height={258} maxWidth={440} label={checks.map(([name, passed]) => `${name}: ${passed ? 'passes' : 'fails'}`).join('. ')}>{width => <>
        {checks.map(([name, passed, note], k) => <g key={name}><Block x={10} y={14 + 80 * k} w={width - 20} h={68} color={passed ? tone.bench : tone.limit} dash={passed ? undefined : '6 4'} open />{passed ? <Tick x={32} y={48 + 80 * k} size={8} /> : <Cross x={32} y={48 + 80 * k} size={8} />}<Mark x={54} y={43 + 80 * k} anchor="start">{name}</Mark><Mark x={54} y={63 + 80 * k} anchor="start" color={passed ? tone.bench : tone.limit}>{`${passed ? 'passes' : 'fails'}, ${note}`}</Mark></g>)}</>}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['worked by hand, ring', tone.exact, 'dot'], ['program, dashed', tone.model, 'dashed'], ['reported value', c.ink, 'triangle']]} /></Key>
    <ControlGroup title="Program and test"><Select name="Fault in the program" value={fault} onChange={setFault} options={Object.entries(faults)} /><Segmented label="Test case" value={testCase} onChange={setTestCase} options={[['cooling', '10, 5, 2.5 K'], ['constant', '10, 10, 10 K']]} /><ChipToggle label="Fault was already in the saved run" checked={oldSave} onChange={setOldSave} /></ControlGroup>
    <Metrics items={[['Reported at 600 s', show(reported, 2, 'K')], ['Expected at 600 s', show(expected[2], 2, 'K')], ['Checks that fail', String(checks.filter(([, passed]) => !passed).length)]]} />
  </Lab>;
}

const dashes = ['3 4', '8 4', undefined];
const allRuns = Array.from({ length: 6 }, (_, k) => convergenceStudy(2 ** (k + 1)).runs[0]);
export function ConvergenceLab() {
  const [coarseSteps, setCoarseSteps] = useState(4);
  const { exact, runs, orders } = convergenceStudy(coarseSteps);
  const finest = runs[2];
  const meets = finest.error <= numericalBudget;
  return <Lab caption="Three runs take the same start to the same 600 s endpoint. Each has twice as many steps as the one before. On the right, a run must sit below the dashed line to stay within the budget.">
    <StagePair>
      <PlotStage formula="The same cooldown, three step sizes"><Drawing height={258} maxWidth={440} label={`Runs with ${runs.map(run => run.steps).join(', ')} steps end at ${runs.map(run => show(run.excess, 3)).join(', ')} kelvins. The exact value is ${show(exact, 3)}.`}>{width => <FigurePlot x={44} y={34} w={width - 62} h={166} xDomain={[0, 610]} yDomain={[0, 10.4]} xTicks={[0, 300, 600]} yTicks={[0, 5, 10]} xLabel="Time (s)" yLabel="Excess (K)">{(px, py) => <>
        <Curve points={samples(time => cooling(time), 0, 600)} px={px} py={py} tone={tone.exact} width={3} />{runs.map((run, k) => <Curve key={k} points={eulerPath(run.steps)} px={px} py={py} tone={tone.model} dash={dashes[k]} width={1.8} />)}
        <Dots points={eulerPath(coarseSteps).map(([time, value]) => [px(time), py(value)])} color={tone.model} r={3} /></>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="Error at 600 s" status={meets ? 'finest within 0.10 K' : 'finest over 0.10 K'} tone={meets ? 'primary' : 'warning'}><Drawing height={258} maxWidth={440} label={`Errors ${runs.map(run => `${run.steps} steps ${show(run.error, 4)} kelvins`).join(', ')}. The budget is 0.10 kelvins.`}>{width => <FigurePlot x={52} y={34} w={width - 72} h={166} xDomain={[0.7, 6.3]} yDomain={[-1.8, 0.3]} xTicks={[1, 2, 3, 4, 5, 6].map(k => [k, String(2 ** k)])} yTicks={[[-1.699, '0.02'], [-1, '0.1'], [0, '1']]} xLabel="Number of steps, doubling scale" yLabel="Error (K), ×10 scale">{(px, py) => { const at = run => [px(Math.log2(run.steps)), py(Math.log10(run.error))]; return <>
        <path d={'M' + allRuns.map(at).map(p => p.join(' ')).join('L')} fill="none" stroke={tone.model} strokeWidth="1.2" /><Guide d={`M${px(0.7)} ${py(-1)}H${px(6.3)}`} color={tone.limit} width={2.2} dash="7 4" /><Mark x={px(0.8)} y={py(-1) + 18} anchor="start" color={tone.limit}>{width < 420 ? 'budget' : 'budget 0.10 K'}</Mark>
        {runs.map((run, k) => <g key={k}><Dots points={[at(run)]} color={tone.model} open={k < 2} r={k === 2 ? 6 : 5} />{run.error > numericalBudget ? <Mark x={Math.min(at(run)[0] + 9, px(6.3) - 34)} y={at(run)[1] - 10} anchor="start" mono>{show(run.error, 2)}</Mark> : <Mark x={at(run)[0] - 8} y={at(run)[1] + 17} anchor="end" mono>{show(run.error, 2)}</Mark>}</g>)}</>; }}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['exact', tone.exact], ['coarse, dotted', tone.model, 'dotted'], ['middle, dashed', tone.model, 'dashed'], ['finest', tone.model]]} /></Key>
    <ControlGroup title="Steps"><Slider name="Coarse step count" value={coarseSteps} min={2} max={16} onChange={setCoarseSteps} format={value => `${value}, then ${2 * value} and ${4 * value}`} /></ControlGroup>
    <Metrics items={[['Finest run', `${finest.steps} steps of ${show(finest.step, 2)} s`], ['Finest result', show(finest.excess, 4, 'K')], ['Finest error', show(finest.error, 4, 'K')], ['Observed order', orders.map(order => show(order, 2)).join(', then ')]]} />
  </Lab>;
}

export function ClockLab() {
  const [marker, setMarker] = useState(0);
  const reading = loggedExcess(marker + 600);
  const predicted = cooling(600);
  const residual = predicted - reading;
  const right = marker === loggerShutoff;
  return <Lab caption="Sliding the assumed shutoff time moves the whole model curve and the moment at which the log is read. The log itself never changes. The event marker, not the best-looking match, tells you the right time.">
    <StagePair>
      <PlotStage formula="The log and the model" status={right ? 'clocks agree' : `${show(Math.abs(marker - loggerShutoff), 0)} s out`} tone={right ? 'primary' : 'warning'}><Drawing height={258} maxWidth={440} label={`The model starts at ${marker} seconds on the logger clock. The log is read at ${marker + 600} seconds.`}>{width => <FigurePlot x={44} y={34} w={width - 62} h={166} xDomain={[0, 700]} yDomain={[0, 11.5]} xTicks={[0, 200, 400, 600]} yTicks={[0, 5, 10]} xLabel="Logger clock (s)" yLabel="Excess (K)">{(px, py) => <>
        <Curve points={samples(loggedExcess, 0, 700)} px={px} py={py} tone={tone.bench} width={2.8} /><Curve points={samples(time => time < marker ? 10 : cooling(time - marker), marker, 700)} px={px} py={py} tone={tone.model} dash="7 4" />
        <Guide d={`M${px(marker + 600)} ${py(9)}V${py(0)}`} color={c.ink} /><Dots points={[[px(marker + 600), py(reading)]]} color={tone.bench} r={5} /><path d={`M${px(loggerShutoff)} ${py(10) - 4}l-5 -9h10Z`} fill={c.ink} /></>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="The end, enlarged" status={`residual ${show(residual, 2)} K`}><Drawing height={258} maxWidth={440} label={`Prediction ${show(predicted, 2)} kelvins and reading ${show(reading, 2)} kelvins.`}>{width => { const x = value => 24 + (value - 3.4) * (width - 48) / 0.8; return <>
        <Line d={`M12 130H${width - 12}`} />{[3.5, 3.7, 3.9, 4.1].map(value => <Mark key={value} x={x(value)} y={152} color={c.muted} mono>{value.toFixed(1)}</Mark>)}<Dots points={[[x(predicted), 130]]} color={tone.model} r={6} /><Dots points={[[x(reading), 130]]} color={tone.bench} r={6} />
        <Mark x={x(predicted)} y={186} color={tone.model}>{`model ${show(predicted, 2)}`}</Mark><Guide d={`M${x(predicted)} 138V172`} color={tone.model} /><Mark x={Math.min(x(reading), width - 60)} y={78} color={tone.bench}>{`reading ${show(reading, 2)}`}</Mark><Guide d={`M${x(reading)} 84V122`} color={tone.bench} />{x(reading) - x(predicted) > 24 && <Span x1={x(predicted) + 6} y1={106} x2={x(reading) - 6} y2={106} color={tone.limit} />}<Mark x={width / 2} y={222} color={c.muted}>Excess (K), axis from 3.4</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['logged excess', tone.bench], ['model, dashed', tone.model, 'dashed'], ['heater-off marker', c.ink, 'triangle']]} /></Key>
    <ControlGroup title="Conversion"><Slider name="Assumed shutoff on the logger clock" min={0} max={90} step={5} value={marker} onChange={setMarker} format={inUnit('s')} /></ControlGroup>
    <Metrics items={[['Sample used', show(marker + 600, 0, 's')], ['Reading', show(reading, 2, 'K')], ['Model minus reading', show(residual, 2, 'K')]]} />
  </Lab>;
}
