import React, { useState } from 'react';
import { clickSignal, clickStart, codeGreyBlock, imageBlock, quantise, windowCoding } from './codec-models.js';
import { zigzag } from './image-model.js';
import { sampleSignals, signalTransform } from './representations.js';
import {
  asOptions, c, ChipToggle, ControlGroup, Curve, DataTables, Drawing, FigurePlot, fitCells, inEights, Lab, Label, Legend, Mark, Metrics, num, Pixels, PlotStage, scanPath, Segmented, Select, Slider, StagePair, Stems, tone,
} from './LabParts.jsx';

const positions = [0, 1, 2, 3, 4, 5, 6, 7];
const kinds = ['Cosine transform', 'Haar wavelet'];

export function TransformLab() {
  const [signal, setSignal] = useState('Edge');
  const [kind, setKind] = useState(kinds[0]);
  const [retained, setRetained] = useState(2);
  const input = sampleSignals[signal];
  const { coefficients, reconstructed, energyShare, rmse } = signalTransform(input, kind, retained);
  const energy = kinds.map(name => positions.map(k => 100 * signalTransform(input, name, k + 1).energyShare));
  return <Lab caption="The purple bars are the amounts that are kept and the hollow ones are set to zero. The dashed line is what the decoder can rebuild from the purple bars. Energy is the sum of the squared values. Whatever energy is dropped comes back as the squared error of the rebuilt samples.">
    <StagePair>
      <PlotStage formula="amount of each pattern"><Drawing height={246} maxWidth={440} label={`${kind} of ${signal}. Coefficients ${coefficients.map(value => num(value, 1)).join(', ')}. The first ${retained} are kept.`}>{width => <FigurePlot x={44} y={32} w={width - 58} h={164} xDomain={[-0.6, 7.6]} yDomain={[-120, 130]} xTicks={positions} yTicks={[-100, 0, 100]} xLabel={kind === kinds[0] ? 'Pattern, slow to fast' : 'Pattern, coarse to fine'} yLabel="Coefficient">{(px, py) => <><path d={`M${px(-0.6)} ${py(0)}H${px(7.6)}`} stroke={c.axis} strokeWidth="1.4" />{coefficients.map((value, k) => <rect key={k} x={px(k) - 9} width="18" y={Math.min(py(value), py(0))} height={Math.max(1.5, Math.abs(py(value) - py(0)))} fill={k < retained ? tone.model : c.plot} fillOpacity={k < retained ? 0.55 : 1} stroke={k < retained ? tone.model : c.muted} strokeWidth="1.8" strokeDasharray={k < retained ? undefined : '3 3'} />)}</>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="samples and rebuilt samples"><Drawing height={246} maxWidth={440} label={`Input and reconstructed samples using ${kind} with ${retained} of 8 coefficients.`}>{width => <FigurePlot x={38} y={32} w={width - 52} h={164} xDomain={[-0.2, 7.2]} yDomain={[-10, 90]} xTicks={positions} yTicks={[0, 40, 80]} xLabel="Sample" yLabel="Level">{(px, py) => <><Stems points={input.map((value, k) => [k, value])} px={px} py={py} tone={tone.original} /><Curve points={reconstructed.map((value, k) => [k, value])} px={px} py={py} tone={tone.decoded} dash="6 4" />{reconstructed.map((value, k) => <circle key={k} cx={px(k)} cy={py(value)} r="3.4" fill={tone.decoded} />)}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <PlotStage formula="energy kept as patterns are added"><Drawing height={220} label={`With ${retained} coefficients the cosine transform keeps ${num(energy[0][retained - 1])}% of the energy and the Haar wavelet ${num(energy[1][retained - 1])}%.`}>{width => <FigurePlot x={44} y={32} w={width - 60} h={138} xDomain={[0.8, 8.2]} yDomain={[40, 104]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[50, 75, 100]} xLabel="Coefficients kept" yLabel="Energy (%)">{(px, py) => <><path d={`M${px(retained)} ${py(40)}V${py(104)}`} stroke={c.muted} strokeWidth="1.6" strokeDasharray="4 4" />{energy.map((values, i) => <g key={i}><Curve points={values.map((value, k) => [k + 1, value])} px={px} py={py} tone={i ? tone.exact : tone.model} dash={i ? '6 4' : undefined} />{values.map((value, k) => <circle key={k} cx={px(k + 1)} cy={py(value)} r="3.6" fill={i ? tone.exact : tone.model} />)}</g>)}</>}</FigurePlot>}</Drawing></PlotStage>
    <Legend items={[['Input', tone.original, 'marker'], ['Rebuilt', tone.decoded, 'dashed'], ['Cosine energy', tone.model], ['Haar energy', tone.exact, 'dashed']]} />
    <ControlGroup title="Signal and transform"><Select name="Synthetic signal" value={signal} options={asOptions(Object.keys(sampleSignals))} onChange={setSignal} /><Select name="Transform for reconstruction" value={kind} options={asOptions(kinds)} onChange={setKind} /><Slider name="Retained coefficients" value={retained} min={1} max={8} format={count => `${count} of 8 coefficients`} onChange={setRetained} /></ControlGroup>
    <Metrics items={[['Energy retained', `${(energyShare * 100).toFixed(2)}%`], ['Root mean square error', `${rmse.toFixed(3)} levels`]]} />
    <DataTables summary="Inspect coefficients and samples" label="Transform samples and retained energy tables" tables={[
      ['Selected transform and its inverse', ['Index', 'Input', 'Coefficient', 'Decoded'], positions.map(k => [k, input[k], num(coefficients[k]), num(reconstructed[k])])],
      ['Energy retained (%)', ['Count', 'Cosine', 'Haar'], positions.map(k => [k + 1, energy[0][k].toFixed(2), energy[1][k].toFixed(2)])],
    ]} />
  </Lab>;
}

export function QuantiserLab() {
  const [input, setInput] = useState(-11);
  const [step, setStep] = useState(6);
  const [limited, setLimited] = useState(false);
  const limit = limited ? 40 : Infinity;
  const { index, decoded, error, saturated } = quantise(input, step, limit);
  const levels = Array.from({ length: 121 }, (_, k) => k - 60).filter(k => Math.abs(k * step) <= Math.min(60, limit));
  const curve = Array.from({ length: 1201 }, (_, k) => { const value = (k - 600) / 10; return [value, quantise(value, step, limit).error]; });
  return <Lab caption="The purple marks are the only values the decoder can produce. Between two marks the error runs from half a step one way to half a step the other way. An input past the last mark is held there, and its error has no such bound.">
    <PlotStage formula="round to the nearest mark" status={saturated ? 'beyond the last level' : undefined} tone="danger">
      <Drawing height={130} label={`Input ${num(input)} is sent as index ${num(index)} and decoded as ${num(decoded)}.`}>{width => { const x = value => 20 + (width - 40) * (value + 60) / 120; const [a, b] = [Math.min(60, Math.max(-60, decoded)), input].map(x); const side = value => value < -30 ? 'start' : value > 30 ? 'end' : 'middle'; return <>
        <path d={`M10 66H${width - 10}`} stroke={c.axis} strokeWidth="1.8" />{levels.map(k => <path key={k} d={`M${x(k * step)} 55v22`} stroke={tone.model} strokeWidth="2.2" />)}
        {error !== 0 && <path d={`M${b} 46V34H${a}V46`} fill="none" stroke={tone.error} strokeWidth="2" />}<circle cx={b} cy="66" r="6" fill={tone.original} /><rect x={a - 5} y="61" width="10" height="10" fill={tone.decoded} />
        <Mark x={x(input)} y={22} anchor={side(input)} color={tone.original}>{`input ${num(input)}`}</Mark><Mark x={x(decoded)} y={98} anchor={side(decoded)} color={tone.decoded}>{`decoded ${num(decoded)}`}</Mark><Mark x={width / 2} y={122} color={tone.model}>{`index sent: ${num(index)}`}</Mark></>; }}</Drawing></PlotStage>
    <PlotStage formula="error for every input"><Drawing height={230} label={`The error is ${num(error)}. Half a step is ${num(step / 2)}.`}>{width => <FigurePlot x={42} y={32} w={width - 58} h={148} xDomain={[-60, 60]} yDomain={[-34, 34]} xTicks={[-60, -30, 0, 30, 60]} yTicks={[-30, 0, 30]} xLabel="Input" yLabel="Decoded minus input">{(px, py) => <><rect x={px(-60)} y={py(step / 2)} width={px(60) - px(-60)} height={py(-step / 2) - py(step / 2)} fill={tone.exact} fillOpacity=".16" /><Curve points={curve} px={px} py={py} tone={tone.error} width={1.8} /><circle cx={px(input)} cy={py(error)} r="5.6" fill={tone.original} /></>}</FigurePlot>}</Drawing></PlotStage>
    <Legend items={[['Input', tone.original, 'marker'], ['Decoded', tone.decoded, 'marker'], ['Level the decoder can produce', tone.model], ['Error', tone.error], ['Within half a step', tone.exact, 'band']]} />
    <ControlGroup title="Quantiser"><Slider name="Input value" value={input} min={-60} max={60} format={value => num(value)} onChange={setInput} /><Slider name="Step" value={step} min={2} max={20} onChange={setStep} /><ChipToggle label="Stop the levels at ±40" checked={limited} onChange={setLimited} /></ControlGroup>
    <Metrics items={[['Index sent', num(index)], ['Decoded value', num(decoded)], ['Decoded minus input', num(error)], ['Half a step', num(step / 2)]]} />
  </Lab>;
}

const blocks = {
  edge: ['Edge', imageBlock('Edge across blocks', 8, 8)], flat: ['Flat 140', Array(64).fill(140)], smooth: ['Smooth slope', imageBlock('Smooth gradient', 8, 8)], detail: ['Fine detail', imageBlock('Fine detail', 8, 8)],
};
const tint = (value, strength) => value ? `color-mix(in srgb, ${tone.model} ${Math.round(Math.min(80, 14 + strength * Math.sqrt(Math.abs(value))))}%, var(--plot))` : c.plot;

export function BlockLab() {
  const [block, setBlock] = useState('edge');
  const [step, setStep] = useState(20);
  const samples = blocks[block][1];
  const { coefficients, steps, indices, decoded, scan, last, kept, maxError } = codeGreyBlock(samples, step);
  const grid = (label, draw) => <Drawing height={width => 8 * fitCells(width, 8, 40).cell + 12} maxWidth={440} label={label}>{width => { const { cell, left } = fitCells(width, 8, 40); return draw(left, 6, cell); }}</Drawing>;
  return <Lab caption="Follow the block through stages 1 to 4. The transform only rewrites it, so stage 2 still holds everything. Rounding in stage 3 is where information goes. The line in stage 3 is the order in which the indices are stored.">
    <StagePair>
      <PlotStage formula="1. pixels">{grid('Grey levels of the block.', (x, y, cell) => <Pixels x={x} y={y} cell={cell} rows={inEights(samples)} numbers />)}</PlotStage>
      <PlotStage formula="2. amount of each pattern">{grid(`Coefficients. The constant term is ${num(coefficients[0], 1)}.`, (x, y, cell) => <Pixels x={x} y={y} cell={cell} rows={inEights(coefficients)} fill={value => tint(Math.abs(value) < 0.05 ? 0 : value, 6)} />)}</PlotStage>
    </StagePair>
    <StagePair>
      <PlotStage formula="3. rounded, then stored" status={`${kept} of 64 not zero`}>{grid(`Indices in zigzag order: ${scan.slice(0, last + 1).map(value => num(value)).join(', ')}, then zeros.`, (x, y, cell) => <><Pixels x={x} y={y} cell={cell} rows={inEights(indices)} fill={value => tint(value, 14)} /><path d={scanPath(zigzag, x, y, cell)} fill="none" stroke={c.muted} strokeOpacity=".7" strokeWidth="1.4" />{indices.map((value, k) => value ? <Label key={k} x={x + (k % 8 + 0.5) * cell} y={y + (Math.floor(k / 8) + 0.5) * cell + 4.8} size={13} mono>{num(value)}</Label> : null)}</>)}</PlotStage>
      <PlotStage formula="4. decoded pixels" status={maxError ? `off by up to ${maxError}` : 'exact'} tone={maxError ? 'danger' : 'success'}>{grid('Decoded grey levels.', (x, y, cell) => <Pixels x={x} y={y} cell={cell} rows={inEights(decoded)} numbers />)}</PlotStage>
    </StagePair>
    <ControlGroup title="Block and rounding"><Segmented label="Block" value={block} options={Object.entries(blocks).map(([id, [name]]) => [id, name])} onChange={setBlock} /><Slider name="Step for the constant term" value={step} min={8} max={48} step={4} format={value => `${value} levels`} onChange={setStep} /></ControlGroup>
    <Metrics items={[['Constant coefficient', num(coefficients[0], 1)], ['Its index', num(indices[0])], ['Its decoded value', num(indices[0] * steps[0])], ['Step for the finest pattern', `${num(steps[63], 1)} levels`], ['Zeros after the last index', String(63 - last)]]} />
  </Lab>;
}

const quiet = 32;
export function AudioWindowLab() {
  const [size, setSize] = useState(64);
  const [step, setStep] = useState(20);
  const { decoded, errors, kept, windowStart, early } = windowCoding(clickSignal, size, step);
  const edges = Array.from({ length: 64 / size - 1 }, (_, k) => (k + 1) * size);
  const ticks = [0, 16, 32, 48, 63];
  const plot = (range, yTicks, yLabel, draw) => width => <FigurePlot x={42} y={32} w={width - 58} h={132} xDomain={[0, 63]} yDomain={range} xTicks={ticks} yTicks={yTicks} xLabel="Sample" yLabel={yLabel}>{(px, py) => <><rect x={px(windowStart)} y={py(range[1])} width={px(clickStart) - px(windowStart)} height={132} fill={tone.error} fillOpacity=".12" />{edges.map(edge => <path key={edge} d={`M${px(edge - 0.5)} ${py(range[0])}V${py(range[1])}`} stroke={c.muted} strokeWidth="1.6" strokeDasharray="4 4" />)}{draw(px, py)}</>}</FigurePlot>;
  return <Lab caption="The recording is a quiet hum with one click at sample 44. Every window is described by waves that run through the whole of it, so an error made for the click reaches back to the start of its window. That stretch is shaded.">
    <PlotStage formula="recorded and decoded"><Drawing height={214} label={`Windows of ${size} samples with a step of ${step} keep ${kept} numbers.`}>{plot([-90, 110], [-50, 0, 50, 100], 'Amplitude', (px, py) => <><Curve points={decoded.map((value, k) => [k, value])} px={px} py={py} tone={tone.decoded} width={2.8} /><Curve points={clickSignal.map((value, k) => [k, value])} px={px} py={py} tone={tone.original} width={1.6} dash="4 3" /></>)}</Drawing></PlotStage>
    <PlotStage formula="decoded minus recorded"><Drawing height={214} label={`The largest error in the first ${quiet} samples is ${num(early, 1)}.`}>{plot([-50, 50], [-40, 0, 40], 'Error', (px, py) => <Stems points={errors.map((value, k) => [k, value])} px={px} py={py} tone={tone.error} r={2} width={2.4} />)}</Drawing></PlotStage>
    <Legend items={[['Recorded', tone.original, 'dashed'], ['Decoded', tone.decoded], ['Error', tone.error], ['Reach of the click', tone.error, 'band'], ['Window edge', c.muted, 'dashed']]} />
    <ControlGroup title="Encoder"><Segmented label="Window" value={size} options={[8, 16, 32, 64].map(count => [count, `${count} samples`])} onChange={setSize} /><Slider name="Rounding step" value={step} min={4} max={40} step={4} onChange={setStep} /></ControlGroup>
    <Metrics items={[['Numbers kept', `${kept} of 64`], ['Click error starts up to', `${clickStart - windowStart} samples early`], [`Largest error in samples 0 to ${quiet - 1}`, num(early, 1)]]} />
  </Lab>;
}
