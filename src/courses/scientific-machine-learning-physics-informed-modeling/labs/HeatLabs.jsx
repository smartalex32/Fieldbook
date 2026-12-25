import React, { useMemo, useState } from 'react';
import { c, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, PlotStage, Segmented, Select, Slider, StagePair } from '../../../components/lab/LabParts.jsx';
import { Arrow, Block, Dots, Guide, inUnit, Key, Line, Mark, show, signed } from '../../../components/lab/ModelParts.jsx';
import { tone } from '../figures/parts.jsx';
import { exactTemperature, finiteDifference, rmsError } from './heat-model.js';
import { decimal, ExactTable, kelvin, places, Profiles } from './LabParts.jsx';
import { neighbourRate, splitRuns, splitStudy } from './study-models.js';

export function NeighbourLab() {
  const [left, setLeft] = useState(0.8);
  const [centre, setCentre] = useState(1);
  const [right, setRight] = useState(0.8);
  const { curvature, rate, next, average } = neighbourRate([left, centre, right]);
  const still = Math.abs(rate) < 1e-9;
  return <Lab caption="The centre moves towards the average of its two neighbours. The further it is from that average, the faster it changes. How warm the centre is by itself does not matter.">
    <PlotStage formula="Three places, 0.1 m apart" status={still ? 'no change' : rate < 0 ? 'centre cools' : 'centre warms'}><Drawing height={258} maxWidth={620} label={`Left ${left} K, centre ${centre} K, right ${right} K. The centre changes at ${show(rate, 1)} kelvins per second.`}>{width => { const gap = Math.min(150, (width - 130) / 2); const x0 = width / 2 + 10; const y = value => 196 - value * 130; return <>{[0, 0.4, 0.8, 1.2].map(value => <g key={value}><Line d={`M${x0 - gap - 34} ${y(value)}H${x0 + gap + 34}`} color={c.grid} width={1.2} /><Mark x={x0 - gap - 40} y={y(value) + 5} anchor="end" color={c.muted} mono>{value}</Mark></g>)}{[left, centre, right].map((value, k) => <g key={k}><Block x={x0 + (k - 1) * gap - 20} y={y(value)} w={40} h={196 - y(value)} color={k === 1 ? tone.start : tone.solver} /><Mark x={x0 + (k - 1) * gap} y={216}>{['left', 'centre', 'right'][k]}</Mark></g>)}<Guide d={`M${x0 - gap} ${y(left)}L${x0 + gap} ${y(right)}`} color={tone.exact} width={2.2} /><Dots points={[[x0, y(average)]]} color={tone.exact} r={5} />{Math.abs(centre - average) > 0.045 && <Arrow x1={x0 + 32} y1={y(centre)} x2={x0 + 32} y2={y(average)} color={tone.fault} width={2.6} />}<Mark x={width / 2} y={246} color={c.muted}>Excess temperature (K)</Mark></>; }}</Drawing></PlotStage>
    <Key><Legend items={[['average of the neighbours', tone.exact, 'dot'], ['way the centre moves', tone.fault]]} /></Key>
    <ControlGroup title="Readings"><Slider name="Left" min={0} max={1.2} step={0.1} value={left} onChange={setLeft} format={inUnit('K', 1)} /><Slider name="Centre" min={0} max={1.2} step={0.1} value={centre} onChange={setCentre} format={inUnit('K', 1)} /><Slider name="Right" min={0} max={1.2} step={0.1} value={right} onChange={setRight} format={inUnit('K', 1)} /></ControlGroup>
    <Metrics items={[['Average of the neighbours', show(average, 2, 'K')], ['Curvature', show(curvature, 0, 'K/m²')], ['Rate of change', signed(rate, 1, 'K/s')], ['Centre a moment later', show(next, 3, 'K')]]} />
  </Lab>;
}

export function HeatLab() {
  const [time, setTime] = useState(0.5);
  const [alpha, setAlpha] = useState(0.1);
  const [intervals, setIntervals] = useState('10');
  const grid = Number(intervals);
  const result = finiteDifference(time, alpha, grid);
  const reference = result.x.map(x => exactTemperature(x, time, alpha));
  const start = result.x.map(x => exactTemperature(x, 0, alpha));
  const centre = grid / 2;
  const misses = result.values.map((value, k) => 1000 * Math.abs(value - reference[k]));
  const top = [0.5, 1, 2, 5].find(limit => Math.max(...misses) <= limit) ?? 10;
  return <Lab caption="Both methods answer the same question. The two curves lie almost on top of each other, so the second panel shows only the difference, in thousandths of a kelvin. Its scale changes with the size of the error.">
    <StagePair>
      <PlotStage formula={`Excess temperature after ${show(time, 2)} s`} status={`middle ${kelvin(reference[centre])}`}><Drawing height={250} maxWidth={440} label={`Exact middle ${kelvin(reference[centre])}. Grid ${kelvin(result.values[centre])}.`}>{width => <Profiles width={width} height={164} x={result.x} yDomain={[0, 1.08]} yTicks={[0, 0.5, 1]} series={[['start', start], ['exact', reference], ['solver', result.values]]} />}</Drawing></PlotStage>
      <PlotStage formula="Size of the grid’s error" status={`largest ${show(Math.max(...misses), 2)} mK`}><Drawing height={250} maxWidth={440} label={`The largest error is ${show(Math.max(...misses), 3)} millikelvins.`}>{width => <FigurePlot x={52} y={34} w={width - 68} h={164} xDomain={[0, 1]} yDomain={[0, top * 1.08]} xTicks={places} yTicks={[0, top / 2, top]} xLabel="Position (m)" yLabel="Error (mK)">{(px, py) => <>{result.x.map((x, k) => <Line key={k} d={`M${px(x)} ${py(0)}V${py(misses[k])}`} color={tone.fault} width={grid > 20 ? 2 : 4} />)}<Dots points={result.x.map((x, k) => [px(x), py(misses[k])])} color={tone.fault} r={grid > 20 ? 2 : 3.4} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['at the start', tone.start, 'dashed'], ['exact', tone.exact], ['grid', tone.solver, 'dashed'], ['error', tone.fault, 'dot']]} /></Key>
    <ControlGroup title="Case and grid"><Slider name="Elapsed time" min={0} max={1} step={0.05} value={time} onChange={setTime} format={inUnit('s', 2)} /><Slider name="Thermal diffusivity" min={0.05} max={0.2} step={0.05} value={alpha} onChange={setAlpha} format={inUnit('m²/s', 2)} /><Select name="Grid intervals" value={intervals} onChange={setIntervals} options={[['10', '10'], ['20', '20'], ['40', '40']]} /></ControlGroup>
    <Metrics items={[['Exact midpoint', decimal(reference[centre]) + ' K'], ['Numerical midpoint', decimal(result.values[centre]) + ' K'], ['Absolute midpoint error', decimal(Math.abs(result.values[centre] - reference[centre])) + ' K'], ['Error over the whole profile', decimal(rmsError(result.values, reference)) + ' K'], ['Time steps', String(result.steps)], ['Interior updates', String(result.updates)], ['Diffusion number', decimal(result.diffusionNumber, 3)]]} />
    <ExactTable caption="Exact and grid temperatures at every position" columns={['Position (m)', 'Exact (K)', 'Grid (K)', 'Error (K)']} rows={result.x.map((x, k) => [decimal(x, 3), decimal(reference[k]), decimal(result.values[k]), decimal(misses[k] / 1000)])} />
  </Lab>;
}

export function SplitLab() {
  const [method, setMethod] = useState('points');
  const [run, setRun] = useState(9);
  const whole = method === 'runs';
  const heldRun = whole ? run - 1 : null;
  const study = useMemo(() => splitStudy(method, heldRun), [method, heldRun]);
  const { samples, held, tested, error } = study;
  return <Lab caption="Ten cooling runs start with different shapes. A simple predictor averages the four most similar training samples. If single points are held back, each one has close neighbours from its own run, so the test is easy. A whole run that was held back has none.">
    <PlotStage formula="Every sample of ten runs" status={`${tested.length} held back`}><Drawing height={292} maxWidth={620} label={`${tested.length} of ${samples.length} samples are held back for the test.`}>{width => { const across = (width - 20) / 5; const w = Math.min(5, (across - 12) / 19); return <>{study.lopsided.map((_, k) => { const [x0, y0] = [10 + (k % 5) * across, 28 + Math.floor(k / 5) * 116]; return <g key={k}><Mark x={x0 + across / 2 - 6} y={y0 - 8}>{width > 420 ? `run ${k + 1}` : k + 1}</Mark>{samples.filter(sample => sample.run === k).map(sample => { const test = held(sample); return <rect key={sample.row + '-' + sample.column} x={x0 + sample.column * w} y={y0 + sample.row * 10} width={w - 0.6} height="9" fill={test ? tone.fault : tone.solver} fillOpacity={test ? 0.95 : 0.28} />; })}</g>; })}<Mark x={width / 2} y={252}>Across: position. Down: time.</Mark><Mark x={width / 2} y={274} color={c.muted}>Solid samples are the test</Mark></>; }}</Drawing></PlotStage>
    <PlotStage formula="Prediction against the true value" status={`test error ${show(error, 3, 'K')}`} tone={error > 0.08 ? 'warning' : 'primary'}><Drawing height={270} maxWidth={620} label={`Root mean square test error ${show(error, 3)} kelvins.`}>{width => { const side = Math.min(188, width - 90); return <FigurePlot x={(width - side) / 2 + 12} y={34} w={side} h={188} xDomain={[-0.6, 1.7]} yDomain={[-0.6, 1.7]} xTicks={[0, 0.5, 1, 1.5]} yTicks={[0, 0.5, 1, 1.5]} xLabel="True (K)" yLabel="Predicted (K)">{(px, py) => <><Line d={`M${px(-0.6)} ${py(-0.6)}L${px(1.7)} ${py(1.7)}`} color={tone.exact} width={2.4} /><Dots points={tested.map(({ value, copied }) => [px(value), py(copied)])} color={tone.fault} r={1.8} /></>}</FigurePlot>; }}</Drawing></PlotStage>
    <Key><Legend items={[['training sample', tone.solver, 'square'], ['test sample', tone.fault, 'dot'], ['perfect prediction', tone.exact]]} /></Key>
    <ControlGroup title="What to hold back"><Segmented label="Hold back" value={method} onChange={setMethod} options={[['points', 'Single points'], ['runs', 'One whole run']]} />{whole && <Slider name="Run held back" min={1} max={splitRuns} value={run} onChange={setRun} />}</ControlGroup>
    <Metrics items={[['Root mean square test error', show(error, 3, 'K')], ['Tests whose nearest sample is from the same run', show(100 * study.sameRun, 0, '%')], ['Samples in the test', `${tested.length} of ${samples.length}`]]} />
  </Lab>;
}
