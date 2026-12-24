import React, { useState } from 'react';
import { chunkSchedule, occupancy, pathTimes, scanPoints, scanWidth } from './codec-models.js';
import { blockLength, blockStart, measurementAudit, motionEstimate, reference } from './signal-model.js';
import {
  Arrow, c, CellMark, ChipToggle, ControlGroup, Curve, DataTables, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, num, Pixels, PlotStage, Slider, StagePair, tone,
} from './LabParts.jsx';

const shiftText = value => value === 0 ? '0 pixels' : `${num(Math.abs(value))} ${Math.abs(value) === 1 ? 'pixel' : 'pixels'} ${value > 0 ? 'right' : 'left'}`;

const rowCell = width => Math.min(40, (width - 12) / reference.length);

export function MotionLab() {
  const [scene, setScene] = useState(2);
  const [candidate, setCandidate] = useState(0);
  const [occluded, setOccluded] = useState(false);
  const model = motionEstimate(scene, candidate, occluded);
  const from = blockStart - candidate;
  return <Lab caption="The upper row is one line of the last decoded frame. The block to send is in the middle of the next frame. A candidate shift says how far the scene may have moved, so the decoder looks the same distance back in the old frame and copies five pixels. The bars show what the copy got wrong.">
    <PlotStage formula="copy five pixels from the last frame" status={model.candidateScore === 0 ? 'perfect copy' : undefined} tone="success">
      <Drawing height={width => 206 + 3 * rowCell(width)} label={`The candidate shift is ${shiftText(candidate)} and leaves differences ${model.residuals.map(value => num(value)).join(', ')}.`}>{width => { const cell = rowCell(width); const left = (width - cell * reference.length) / 2; const x = k => left + k * cell; const base = 152 + 3 * cell; return <>
        <Mark x={left} y={18} anchor="start">last frame</Mark><Pixels x={left} y={26} cell={cell} rows={[reference]} max={120} /><CellMark x={left} y={26} cell={cell} row={0} col={from} cols={blockLength} tone={tone.model} />
        <Arrow x1={x(from + blockLength / 2)} y1={30 + cell} x2={x(blockStart + blockLength / 2)} y2={78 + cell} color={tone.model} width={3} />
        <Mark x={x(blockStart) - 8} y={98 + cell} anchor="end" color={tone.model}>copy</Mark><Pixels x={x(blockStart)} y={82 + cell} cell={cell} rows={[model.candidate]} max={120} /><CellMark x={x(blockStart)} y={82 + cell} cell={cell} row={0} col={0} cols={blockLength} tone={tone.model} width={2} />
        <Mark x={x(blockStart) - 8} y={106 + 2 * cell} anchor="end" color={tone.original}>wanted</Mark><Pixels x={x(blockStart)} y={90 + 2 * cell} cell={cell} rows={[model.target]} max={120} /><CellMark x={x(blockStart)} y={90 + 2 * cell} cell={cell} row={0} col={0} cols={blockLength} tone={tone.original} width={2} />
        <Mark x={x(blockStart) - 8} y={base + 4} anchor="end" color={tone.error}>still wrong</Mark><path d={`M${x(blockStart)} ${base}h${blockLength * cell}`} stroke={c.axis} strokeWidth="1.6" />{model.residuals.map((value, k) => value !== 0 && <rect key={k} x={x(blockStart + k) + 2} width={cell - 4} y={value > 0 ? base - 0.46 * value : base} height={0.46 * Math.abs(value)} fill={tone.error} fillOpacity=".6" stroke={tone.error} />)}</>; }}</Drawing></PlotStage>
    <PlotStage formula="score of every shift"><Drawing height={220} label={`The best shift is ${shiftText(model.best.shift)} with a score of ${model.best.score}.`}>{width => <FigurePlot x={46} y={32} w={width - 62} h={138} xDomain={[-4.6, 4.6]} yDomain={[0, 420]} xTicks={[-4, -2, 0, 2, 4]} yTicks={[0, 200, 400]} xLabel="Candidate shift (pixels)" yLabel="Sum of absolute differences">{(px, py) => model.scores.map(({ shift, score }) => { const on = shift === candidate; return <rect key={shift} x={px(shift) - 11} width="22" y={py(Math.max(score, 5))} height={py(0) - py(Math.max(score, 5))} fill={score === model.best.score ? tone.exact : tone.model} fillOpacity={on ? 0.85 : 0.3} stroke={on ? c.ink : score === model.best.score ? tone.exact : tone.model} strokeWidth={on ? 2.6 : 1.4} />; })}</FigurePlot>}</Drawing></PlotStage>
    <Legend items={[['Copied from the last frame', tone.model], ['Block to send', tone.original], ['Still wrong', tone.error], ['Best score', tone.exact]]} />
    <ControlGroup title="Scene and search"><Slider name="Scene shift" value={scene} min={-4} max={4} format={shiftText} onChange={setScene} /><Slider name="Candidate shift" value={candidate} min={-4} max={4} format={shiftText} onChange={setCandidate} /><ChipToggle label="Occlude the middle sample" checked={occluded} onChange={setOccluded} /></ControlGroup>
    <Metrics items={[['Score of this candidate', `${model.candidateScore} levels`], ['Best shift', shiftText(model.best.shift)], ['Best score', `${model.best.score} levels`]]} />
    <DataTables summary="Inspect the residual and all candidate scores" label="Motion search data tables" tables={[
      ['Block sample levels', ['Index', 'Wanted', 'Copy', 'Residual'], model.target.map((value, k) => [k, value, model.candidate[k], num(model.residuals[k])])],
      ['Search results', ['Shift (pixels)', 'Score (levels)'], model.scores.map(({ shift, score }) => [num(shift), score])],
    ]} />
  </Lab>;
}

const temperature = tenths => `${(tenths / 10).toFixed(1)} °C`;
export function MeasurementLab() {
  const [step, setStep] = useState(1);
  const [threshold, setThreshold] = useState(216);
  const model = measurementAudit(step, threshold);
  const same = model.reconstructed.every((value, k) => value === model.original[k]);
  return <Lab caption="The two rows of squares show when each record would ring the alarm. A reading at or above the line rings it. The average error can stay small while a reading near the line lands on the other side.">
    <PlotStage formula="readings and alarm" status={model.changedFlags ? `${model.changedFlags} ${model.changedFlags === 1 ? 'decision' : 'decisions'} changed` : 'same decisions'} tone={model.changedFlags ? 'danger' : 'success'}>
      <Drawing height={336} label={`Temperature history. ${model.changedFlags} alarm decisions change at a step of ${temperature(step)} and an alarm of ${temperature(threshold)}.`}>{width => { const w = width - 66; const s = w / 11.6; const at = k => 48 + (k + 0.3) * s; const flags = (y, name, values, color, other) => <g><Mark x={48} y={y - 8} anchor="start">{name}</Mark>{values.map((on, k) => <rect key={k} x={at(k) - 7} y={y} width="14" height="14" rx="2" fill={on ? color : c.plot} fillOpacity={on ? 0.75 : 1} stroke={other && other[k] !== on ? tone.error : color} strokeWidth={other && other[k] !== on ? 3.6 : 1.6} />)}</g>; return <>
        <FigurePlot x={48} y={32} w={w} h={156} xDomain={[-0.3, 11.3]} yDomain={[20.3, 22.3]} xTicks={[0, 3, 6, 9, 11]} yTicks={[20.5, 21, 21.5, 22]} xLabel="Time (s)" yLabel="Temperature (°C)">{(px, py) => <><path d={`M${px(-0.3)} ${py(model.threshold)}H${px(11.3)}`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" /><Curve points={model.original.map((value, k) => [k, value])} px={px} py={py} tone={tone.original} />{model.original.map((value, k) => <circle key={k} cx={px(k)} cy={py(value)} r="4" fill={tone.original} />)}<Curve points={model.reconstructed.map((value, k) => [k, value])} px={px} py={py} tone={tone.decoded} dash="5 4" />{!same && model.reconstructed.map((value, k) => <circle key={k} cx={px(k)} cy={py(value)} r="3.4" fill={tone.decoded} />)}</>}</FigurePlot>
        {flags(262, 'alarm from the recorded readings', model.actualFlags, tone.original)}{flags(308, 'alarm from the decoded readings', model.decodedFlags, tone.decoded, model.actualFlags)}</>; }}</Drawing></PlotStage>
    <Legend items={[['Recorded', tone.original], ['Decoded', tone.decoded, 'dashed'], ['Alarm level', tone.limit, 'dashed'], ['Changed decision', tone.error]]} />
    <ControlGroup title="Rounding and rule"><Slider name="Temperature rounding step" value={step} min={1} max={10} format={temperature} onChange={setStep} /><Slider name="Alarm threshold" value={threshold} min={208} max={220} format={temperature} onChange={setThreshold} /></ControlGroup>
    <Metrics items={[['Changed alarm decisions', String(model.changedFlags)], ['Root mean square error', `${model.rmse.toFixed(3)} °C`], ['Maximum temperature error', `${model.maxError.toFixed(2)} °C`], ['Maximum slope change', `${model.maxSlopeChange.toFixed(2)} °C/s`]]} />
    <DataTables summary="Inspect recorded values and alarm decisions" label="Measurement audit table" tables={[
      ['One sample per second. An alarm is active at or above the threshold.', ['Time (s)', 'Original (°C)', 'Decoded (°C)', 'Original alarm', 'Decoded alarm'], model.original.map((value, k) => [k, value.toFixed(1), model.reconstructed[k].toFixed(1), model.actualFlags[k] ? 'Yes' : 'No', model.decodedFlags[k] ? 'Yes' : 'No'])],
    ]} />
  </Lab>;
}

const kindTone = { ground: c.muted, post: tone.decoded, wire: tone.original };
export function PointGridLab() {
  const [splits, setSplits] = useState(3);
  const [recorded, setRecorded] = useState(true);
  const { cell, levels, snapped, merged, mixed, maxShift, treeBits } = occupancy(scanPoints, splits);
  const groups = [...Map.groupBy(snapped, point => point.x + ',' + point.y).values()];
  const metres = value => `${num(value, 3)} m`;
  return <Lab caption="Every point moves to the centre of its cell, and points in the same cell become one. Red dots hold points from two kinds of object. Empty squares are never split, so finer grids mention a smaller share of their cells.">
    <StagePair>
      <PlotStage formula={`cells of ${metres(cell)}`} status={mixed ? `${mixed} mixed ${mixed === 1 ? 'cell' : 'cells'}` : 'kinds kept apart'} tone={mixed ? 'danger' : 'success'}>
        <Drawing height={width => Math.min(width, 440) - 4} maxWidth={440} label={`Side view of a scan with ${scanPoints.length} points snapped to cells of ${metres(cell)}. ${merged} points merged with another.`}>{width => { const size = width - 16; const px = value => 8 + size * value / scanWidth; const py = value => 6 + size - size * value / scanWidth; const s = size / 2 ** splits; return <>
          {levels.at(-1).cells.map(([col, row]) => <rect key={col + ',' + row} x={8 + col * s} y={6 + size - (row + 1) * s} width={s} height={s} fill={tone.model} fillOpacity=".2" stroke={tone.model} strokeWidth="1.2" />)}<rect x="8" y="6" width={size} height={size} fill="none" stroke={c.axis} strokeWidth="1.4" />
          {recorded && scanPoints.map((point, k) => <g key={k}><path d={`M${px(point.x)} ${py(point.y)}L${px(snapped[k].x)} ${py(snapped[k].y)}`} stroke={c.muted} strokeWidth="1.2" /><circle cx={px(point.x)} cy={py(point.y)} r="2.6" fill={c.plot} stroke={kindTone[point.kind]} strokeWidth="1.6" /></g>)}
          {groups.map((group, k) => { const both = new Set(group.map(point => point.kind)).size > 1; return <circle key={k} cx={px(group[0].x)} cy={py(group[0].y)} r={both ? 6.5 : 4.4} fill={both ? tone.error : kindTone[group[0].kind]} />; })}</>; }}</Drawing></PlotStage>
      <PlotStage formula="share of cells that are filled"><Drawing height={34 * splits + 26} maxWidth={440} label={levels.slice(1).map(({ size, cells }, k) => `${metres(size)}: ${cells.length} of ${4 ** (k + 1)}`).join(', ')}>{width => { const w = width - 170; return levels.slice(1).map(({ size, cells }, k) => <g key={size}><Mark x={62} y={32 + 34 * k} anchor="end">{metres(size)}</Mark><rect x="70" y={18 + 34 * k} width={w} height="20" fill={c.plot} stroke={c.axis} strokeWidth="1.4" /><rect x="70" y={18 + 34 * k} width={w * cells.length / 4 ** (k + 1)} height="20" fill={tone.model} fillOpacity=".55" stroke={tone.model} strokeWidth="1.4" /><Mark x={78 + w} y={32 + 34 * k} anchor="start">{`${cells.length} of ${4 ** (k + 1)}`}</Mark></g>); }}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Ground', kindTone.ground, 'marker'], ['Post', kindTone.post, 'marker'], ['Wire', kindTone.wire, 'marker'], ['Mixed', tone.error, 'marker'], ['Filled cell', tone.model, 'band']]} />
    <ControlGroup title="Grid"><Slider name="Splits" value={splits} min={1} max={6} format={value => `${value}, cells of ${metres(scanWidth / 2 ** value)}`} onChange={setSplits} /><ChipToggle label="Show the recorded points" checked={recorded} onChange={setRecorded} /></ControlGroup>
    <Metrics items={[['Largest shift', metres(maxShift)], ['Half a cell on each axis', metres(cell / 2)], ['Points left', `${groups.length} of ${scanPoints.length}`], ['Cells with two kinds', String(mixed)], ['Bits for the tree', String(treeBits)]]} />
  </Lab>;
}

const names = ['Encode', 'Send', 'Decode'];
const chunks = 8;
export function TransferLab() {
  const [link, setLink] = useState(60);
  const [ratio, setRatio] = useState(4);
  const [encode, setEncode] = useState(150);
  const [decode, setDecode] = useState(300);
  const [overlap, setOverlap] = useState(false);
  const size = 120;
  const { raw, stages, serial, rates, slowest } = pathTimes({ size, link, ratio, encode, decode });
  const schedule = chunkSchedule(stages, overlap ? chunks : 1);
  const total = overlap ? schedule.at(-1).at(-1).end : serial;
  const seconds = value => `${value.toFixed(2)} s`;
  const speed = value => `${num(value, 0)} MB/s`;
  const span = Math.max(raw, total);
  const tick = [0.1, 0.2, 0.5, 1, 2, 5].find(step => span / step <= 5) ?? 5;
  const ticks = Array.from({ length: Math.floor(span / tick + 1e-9) + 1 }, (_, k) => Number((k * tick).toFixed(1)));
  const even = Math.abs(raw - total) < 0.005;
  return <Lab caption="The top bar sends the 120 MB array as it is. The rows below it encode, send and decode a smaller copy. With overlap, each stage passes a chunk on as soon as it is done, and the slowest stage sets the pace for the rest.">
    <PlotStage formula="time from start to finish" status={even ? 'no difference' : total < raw ? 'compressed is faster' : 'raw is faster'} tone={even ? 'primary' : total < raw ? 'success' : 'danger'}>
      <Drawing height={244} label={`Raw transfer takes ${seconds(raw)}. The compressed path takes ${seconds(total)}.`}>{width => <FigurePlot x={62} y={14} w={width - 80} h={178} xDomain={[0, span * 1.02]} yDomain={[0, 4]} xTicks={ticks} xLabel="Time (s)">{(px) => <>
        <Mark x={56} y={42} anchor="end">Raw</Mark><rect x={px(0)} y="24" width={px(raw) - px(0)} height="26" fill={tone.original} fillOpacity=".4" stroke={tone.original} strokeWidth="1.8" />
        {names.map((name, stage) => <g key={name}><Mark x={56} y={86 + 42 * stage} anchor="end">{name}</Mark>{schedule.map((chunk, k) => <rect key={k} x={px(chunk[stage].start)} y={68 + 42 * stage} width={Math.max(0.5, px(chunk[stage].end) - px(chunk[stage].start))} height="26" fill={stage === 1 ? tone.original : tone.model} fillOpacity={k % 2 ? 0.2 : 0.5} stroke={stage === 1 ? tone.original : tone.model} strokeWidth="1.2" />)}</g>)}
        <path d={`M${px(total)} 60V192`} stroke={total < raw ? tone.exact : tone.error} strokeWidth="2.4" strokeDasharray="5 4" /></>}</FigurePlot>}</Drawing></PlotStage>
    <Legend items={[['On the link', tone.original], ['Work by a processor', tone.model], ['Compressed copy ready', total < raw ? tone.exact : tone.error, 'dashed']]} />
    <ControlGroup title="Link and codec"><Slider name="Link speed" value={link} min={20} max={400} step={20} format={speed} onChange={setLink} /><Slider name="Compression ratio" value={ratio} min={1} max={10} step={0.5} format={value => `${num(value, 1)} to 1`} onChange={setRatio} /><Slider name="Encoding speed" value={encode} min={50} max={600} step={50} format={speed} onChange={setEncode} /><Slider name="Decoding speed" value={decode} min={50} max={1000} step={50} format={speed} onChange={setDecode} /><ChipToggle label="Overlap the stages" checked={overlap} onChange={setOverlap} /></ControlGroup>
    <Metrics items={[['Raw transfer', seconds(raw)], ['Compressed path', seconds(total)], ['Slowest stage', `${names[slowest]}, ${speed(rates[slowest])}`]]} />
  </Lab>;
}
