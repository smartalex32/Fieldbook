import React, { useState } from 'react';
import { c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Metrics, PlotStage, samples, Slider, StagePair } from '../../../components/lab/LabParts.jsx';
import { Block, Dots, Guide, inUnit, Key, Line, Mark, show, signed, Span } from '../../../components/lab/ModelParts.jsx';
import { Interval, Rig, tone } from '../figures/parts.jsx';
import { agreement, agreementMargin, calibrationRun, cooling, endpointGap, factorialComparison, holdoutRun, pairedComparison, propagateRanges } from './models.js';

const kelvins = inUnit('K', 2);

export function FactorialLab({ initialOpening = 1 }) {
  const [opening, setOpening] = useState(initialOpening);
  const [interaction, setInteraction] = useState(2);
  const { shut, open, shutEffect, openEffect, contrast } = factorialComparison(opening, interaction);
  return <Lab caption="Each bar is the excess left after 600 s, so a shorter bar means better cooling. The arrows show how much the high fan saves. If the two lines on the right are parallel, the saving does not depend on the vent.">
    <StagePair>
      <PlotStage formula="Four runs" status={contrast < 0.005 ? 'fan saves the same' : `fan saves ${show(contrast, 2)} K more`}><Drawing height={278} maxWidth={440} label={`Vent shut: low fan ${show(shut[0], 2)}, high fan ${show(shut[1], 2)} kelvins. Selected opening: low fan ${show(open[0], 2)}, high fan ${show(open[1], 2)}.`}>{width => { const half = width / 2; const y = value => 176 - value * 23; return <>
        {[[0, shut, 'vent shut', 0, shutEffect], [half, open, `vent ${show(opening, 2)}`, opening, openEffect]].map(([x0, values, name, vent, effect]) => <g key={x0}>{values.map((value, fan) => { const x = x0 + 14 + fan * 54; return <g key={fan}><Block x={x} y={y(value)} w={42} h={value * 23} color={fan ? tone.high : tone.low} dash={fan ? '5 3' : undefined} /><Mark x={x + 21} y={value > 0.9 ? y(value) + 17 : y(value) - 6} mono>{show(value, 2)}</Mark><Mark x={x + 21} y={193}>{fan ? 'high' : 'low'}</Mark></g>; })}
          {effect > 0.7 && <Span x1={x0 + 118} y1={y(values[0])} x2={x0 + 118} y2={y(values[1])} />}<Guide d={`M${x0 + 56} ${y(values[0])}H${x0 + 122}`} color={tone.low} /><Rig x={x0 + 44} y={246} w={44} h={38} opening={vent} fan={false} heater={false} /><Mark x={x0 + 66} y={266}>{name}</Mark></g>)}<Line d={`M8 176H${width - 8}`} width={1.6} /><Mark x={10} y={20} anchor="start">Excess at 600 s (K)</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Excess against vent opening" status="synthetic values"><Drawing height={278} maxWidth={440} label={`Opening the vent fully lowers the excess by 1 kelvin at the low fan and ${show(1 + interaction, 2)} at the high fan.`}>{width => <FigurePlot x={40} y={34} w={width - 58} h={186} xDomain={[-0.03, 1.03]} yDomain={[-0.2, 6.4]} xTicks={[0, 0.5, 1]} yTicks={[0, 2, 4, 6]} xLabel="Vent opening (fraction of full)" yLabel="Excess at 600 s (K)">{(px, py) => <>
        <Curve points={[[0, 6], [1, 5]]} px={px} py={py} tone={tone.low} width={2.8} /><Curve points={[[0, 4], [1, 3 - interaction]]} px={px} py={py} tone={tone.high} dash="7 4" width={2.8} />
        {[[0, shut], [opening, open]].map(([at, values], k) => <g key={k}><Guide d={`M${px(at)} ${py(values[0])}V${py(values[1])}`} color={c.ink} />{values.map((value, fan) => <Dots key={fan} points={[[px(at), py(value)]]} color={fan ? tone.high : tone.low} r={5} />)}</g>)}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['low fan', tone.low], ['high fan, dashed', tone.high, 'dashed']]} /></Key>
    <ControlGroup title="Settings"><Slider name="Vent opening" value={opening} min={0} max={1} step={0.05} onChange={setOpening} format={inUnit('of full travel', 2)} /><Slider name="Interaction strength" value={interaction} min={0} max={3} step={0.25} onChange={setInteraction} format={kelvins} /></ControlGroup>
    <Metrics items={[['Fan reduction, vent shut', kelvins(shutEffect)], ['Fan reduction, selected opening', kelvins(openEffect)], ['Difference between reductions', kelvins(contrast)]]} />
  </Lab>;
}

const drawCounts = [25, 50, 100, 200, 400, 800];
const bin = 0.25;
export function PropagateLab() {
  const [startHalf, setStart] = useState(0);
  const [rateStep, setRate] = useState(25);
  const [countIndex, setCount] = useState(0);
  const draws = drawCounts[countIndex];
  const { runs, ends, mean, standardError, lowest, highest } = propagateRanges({ startHalf, rateHalf: rateStep * 1e-5, draws });
  const bars = Array.from({ length: 22 }, (_, k) => ends.filter(end => end >= 1 + k * bin && end < 1 + (k + 1) * bin).length / draws);
  const single = highest - lowest < 0.005;
  const clipped = value => Math.min(highest, Math.max(lowest, value));
  return <Lab caption="Every line is one run with a start and a rate drawn evenly from their ranges. The bars show where the runs end. More draws make the mean steadier. They do not make the band narrower, because the inputs are just as uncertain as before.">
    <StagePair>
      <PlotStage formula="Runs" status={`${Math.min(draws, 60)} of ${draws} drawn`}><Drawing height={270} maxWidth={440} label={`${draws} runs end between ${show(ends[0], 2)} and ${show(ends.at(-1), 2)} kelvins.`}>{width => <FigurePlot x={40} y={34} w={width - 58} h={178} xDomain={[0, 610]} yDomain={[0, 12.4]} xTicks={[0, 300, 600]} yTicks={[0, 4, 8, 12]} xLabel="Time since heater shutoff (s)" yLabel="Excess (K)">{(px, py) => runs.slice(0, 60).map((run, k) => <path key={k} d={'M' + samples(time => cooling(time, run), 0, 600, 16).map(([time, value]) => `${px(time).toFixed(1)} ${py(value).toFixed(1)}`).join('L')} fill="none" stroke={tone.model} strokeWidth="1" strokeOpacity=".7" />)}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="Where the runs end" status={`mean ${show(mean, 2)} K`}><Drawing height={270} maxWidth={440} label={`Lowest possible ${show(lowest, 2)} and highest possible ${show(highest, 2)} kelvins.`}>{width => <FigurePlot x={48} y={34} w={width - 66} h={178} xDomain={[1, 6.5]} yDomain={[0, 1]} xTicks={[2, 3, 4, 5, 6]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="Excess at 600 s (K)" yLabel="Share of runs">{(px, py) => <>
        {bars.map((share, k) => share > 0 && <Block key={k} x={px(clipped(1 + k * bin)) - (single ? 2 : 0)} y={py(share)} w={Math.max(4, px(clipped(1 + (k + 1) * bin)) - px(clipped(1 + k * bin)))} h={py(0) - py(share)} color={tone.model} rx={0} />)}<Guide d={`M${px(lowest)} ${py(0.82)}V${py(0)}M${px(highest)} ${py(0.92)}V${py(0)}`} color={tone.limit} width={2} dash="6 4" /><Mark x={px(lowest)} y={py(0.84)} color={tone.limit}>{single ? 'one value' : 'lowest'}</Mark>{!single && <Mark x={px(highest)} y={py(0.94)} color={tone.limit}>highest</Mark>}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Ranges and draws"><Slider name="Cooling rate range" min={0} max={50} step={5} value={rateStep} onChange={setRate} format={value => `${((175 - value) * 1e-5).toFixed(5)} to ${((175 + value) * 1e-5).toFixed(5)} s⁻¹`} /><Slider name="Starting excess range" min={0} max={2} step={0.5} value={startHalf} onChange={setStart} format={value => value ? `${10 - value} to ${10 + value} K` : '10 K exactly'} /><Slider name="Number of draws" min={0} max={5} value={countIndex} onChange={setCount} format={index => `${drawCounts[index]} runs`} /></ControlGroup>
    <Metrics items={[['Lowest to highest possible', `${show(lowest, 2)} to ${show(highest, 2)} K`], ['Mean of the draws', show(mean, 2, 'K')], ['Standard error of that mean', show(standardError, 3, 'K')]]} />
  </Lab>;
}

export function HoldoutLab() {
  const [rateStep, setRateStep] = useState(125);
  const [opened, setOpened] = useState(false);
  const [seen, setSeen] = useState(false);
  const [spent, setSpent] = useState(false);
  const rate = rateStep * 1e-5;
  const gaps = [calibrationRun, holdoutRun].map(run => endpointGap(run, rate));
  const change = value => { setRateStep(value); if (seen) setSpent(true); };
  const open = value => { setOpened(value); if (value) setSeen(true); };
  const role = spent ? 'spent: rate changed after opening' : opened ? 'opened' : seen ? 'opened once' : 'closed';
  return <Lab caption="Both runs are synthetic, and each gives one reading at 600 s. The rate can be set to match the first reading exactly. The second reading only counts as an independent test if the rate stops moving before you open it.">
    <StagePair>{[[calibrationRun, 'Run for fitting', 'start 10 K'], [holdoutRun, 'Run kept back', 'start 12 K']].map(([run, name, note], k) => { const visible = k === 0 || opened; return <PlotStage key={name} formula={name} status={k ? role : `gap ${signed(gaps[0], 2)} K`} tone={k && spent ? 'warning' : 'primary'}><Drawing height={246} maxWidth={440} label={visible ? `${name}: predicted ${show(run.end + gaps[k], 2)}, observed ${run.end} kelvins.` : `${name}: the reading is hidden. Predicted ${show(run.end + gaps[k], 2)} kelvins.`}>{width => <FigurePlot x={40} y={34} w={width - 72} h={154} xDomain={[0, 620]} yDomain={[0, 12.6]} xTicks={[0, 300, 600]} yTicks={[0, 4, 8, 12]} xLabel="Time since heater shutoff (s)" yLabel="Excess (K)">{(px, py) => <>
      <Curve points={samples(time => cooling(time, { start: run.start, rate }), 0, 600)} px={px} py={py} tone={tone.model} dash="7 4" /><Dots points={[[px(600), py(run.end + gaps[k])]]} color={tone.model} r={4} />{visible ? <><Dots points={[[px(600), py(run.end)]]} open color={tone.bench} r={7} /><Mark x={px(585)} y={py(run.end) + 30} anchor="end" color={tone.bench}>{`read ${run.end.toFixed(1)} K`}</Mark></> : <Mark x={px(585)} y={py(1.6)} anchor="end" color={tone.bench}>{seen ? 'reading hidden again' : 'reading not opened'}</Mark>}<Mark x={px(300)} y={py(10.6)} anchor="start">{note}</Mark></>}</FigurePlot>}</Drawing></PlotStage>; })}</StagePair>
    <Key><Legend items={[['model, dashed', tone.model, 'dashed'], ['reading, ring', tone.bench, 'dot']]} /></Key>
    <ControlGroup title="Fit, freeze, open"><Slider name="Cooling rate" min={120} max={180} value={rateStep} onChange={change} format={value => `${(value * 1e-5).toFixed(5)} s⁻¹`} /><ChipToggle label="Open the kept-back run" checked={opened} onChange={open} /></ControlGroup>
    <Metrics items={[['Fitting run: model minus reading', signed(gaps[0], 2, 'K')], ['Kept-back run: model minus reading', opened ? signed(gaps[1], 2, 'K') : seen ? 'hidden again' : 'not opened'], ['Independent test?', spent ? 'no, needs a fresh run' : opened ? 'yes' : seen ? 'yes, if the rate stays put' : 'still available']]} />
  </Lab>;
}

const verdictTone = { [agreement.supported]: tone.bench, [agreement.inconclusive]: tone.gap, [agreement.outside]: tone.limit };
export function PairedLab() {
  const [shift, setShift] = useState(0.2);
  const [scale, setScale] = useState(1);
  const { differences, mean, deviation, lower, upper, status } = pairedComparison(shift, scale);
  return <Lab caption="Each dot is one run’s prediction minus its observation. The bar below is the 95% interval for their mean. Move the dots and watch the bar follow. The claim is supported only when the whole bar lies in the shaded range.">
    <PlotStage formula="Ten runs and the interval for their mean" status={status} tone={status === agreement.supported ? 'primary' : 'warning'}><Drawing height={330} maxWidth={620} label={`Ten residuals with mean ${show(mean, 2)} kelvins. The interval runs from ${show(lower, 3)} to ${show(upper, 3)}. ${status}.`}>{width => { const x = value => width / 2 + value * (width / 2 - 14) / 1.9; return <>
      <rect x={x(-agreementMargin)} y="30" width={x(agreementMargin) - x(-agreementMargin)} height="208" fill={tone.bench} fillOpacity=".1" /><Guide d={`M${x(-agreementMargin)} 30V238M${x(agreementMargin)} 30V238`} color={tone.limit} width={2} dash="6 4" /><Mark x={x(0)} y={20}>allowed: ±0.50 K</Mark><Guide d={`M${x(0)} 30V238`} color={c.axis} dash="2 4" />
      {differences.map((difference, k) => <Dots key={k} points={[[x(difference), 46 + 15 * k]]} color={tone.bench} r={4.5} />)}<Line d={`M12 270H${width - 12}`} width={1.6} /><Interval x1={x(lower)} x2={x(upper)} y={226} mid={x(mean)} color={verdictTone[status]} width={4} /><Mark x={Math.max(70, Math.min(width - 70, x(mean)))} y={253}>{`mean ${signed(mean, 2)} K`}</Mark>
      {(width > 420 ? [-1.5, -1, -0.5, 0, 0.5, 1, 1.5] : [-1, 0, 1]).map(value => <Mark key={value} x={x(value)} y={289} color={c.muted} mono>{show(value, 1)}</Mark>)}<Mark x={width / 2} y={315} color={c.muted}>Prediction minus observation (K)</Mark></>; }}</Drawing></PlotStage>
    <Key><Legend items={[['one run', tone.bench, 'dot'], ['limits, dashed', tone.limit, 'dashed']]} /></Key>
    <ControlGroup title="Synthetic residuals"><Slider name="Mean difference" value={shift} min={-1} max={1} step={0.05} onChange={setShift} format={value => signed(value, 2, 'K')} /><Slider name="Scatter scale" value={scale} min={0.25} max={2} step={0.25} onChange={setScale} format={value => value.toFixed(2) + '×'} /></ControlGroup>
    <Metrics items={[['Sample mean', show(mean, 3, 'K')], ['Sample standard deviation', show(deviation, 3, 'K')], ['95% interval for the mean', `${show(lower, 3)} to ${show(upper, 3)} K`], ['Mean-bias criterion', status]]} />
  </Lab>;
}
