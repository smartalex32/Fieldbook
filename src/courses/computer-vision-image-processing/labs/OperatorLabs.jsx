import React, { useState } from 'react';
import { applyKernel, componentAreas, edgeFixture, filterImage, kernelFixture, morphology, morphologyFixture, segmentationImage, segmentationTruth, maskOverlap, sobelMagnitude, thresholdImage } from './image-models.js';
import { deblurLine, inverseGain, magnitudes, mapImage, spectrum2, stripes, thinEdges, toCodes } from './scene-models.js';
import {
  c, CellMark, Cells, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, fitCells, GridLines, Lab, Label, Legend, Mark, Metrics, num, percent, Picture, PlotStage, reading, Segmented, Slider, StagePair, tone,
} from './LabParts.jsx';

const filters = { difference: [[-1, 0, 1]], gaussian: [[1, 2, 1], [2, 4, 2], [1, 2, 1]] };
const chosenRow = 4;
export function KernelLab({ initialFilter = 'difference' }) {
  const [kind, setKind] = useState(initialFilter);
  const [border, setBorder] = useState('replicate');
  const [convolution, setConvolution] = useState(false);
  const [col, setCol] = useState(initialFilter === 'difference' ? 6 : 3);
  const output = filterImage(kernelFixture, kind, { border, convolution })[chosenRow];
  const at = (r, k) => border === 'zero' ? kernelFixture[r]?.[k] ?? 0 : kernelFixture[Math.max(0, Math.min(8, r))][Math.max(0, Math.min(11, k))];
  const reach = kind === 'difference' ? 0 : 1;
  const window = Array.from({ length: 2 * reach + 1 }, (_, r) => [-1, 0, 1].map(k => ({ value: at(chosenRow + r - reach, col + k), outside: kernelFixture[chosenRow + r - reach]?.[col + k] === undefined })));
  const weights = kind === 'median' ? null : kind === 'difference' ? (convolution ? [[1, 0, -1]] : filters.difference) : filters.gaussian;
  const middle = kind === 'median' ? [...window.flat()].sort((a, b) => a.value - b.value)[4].value : null;
  const blurred = 2 * kernelFixture[chosenRow][col] - output[col];
  const rule = kind === 'difference' ? 'weights times pixels, then add' : kind === 'median' ? 'sort the nine, take the middle one' : kind === 'gaussian' ? 'weights ÷ 16 times pixels, then add' : 'twice the pixel minus the blur';
  return <Lab caption="The violet window on the picture is enlarged in the next drawing. Large numbers are pixels and small violet ones are weights. The lower plot repeats the calculation at every column of the same row.">
    <StagePair>
      <PlotStage formula="picture and window"><Drawing height={width => 9 * fitCells(width, 14, 28).cell + 12} maxWidth={440} label={`Picture of 12 by 9 pixels. The window is centred on row 4, column ${col}.`}>{width => { const { cell, left } = fitCells(width, 14, 28); return <><Picture x={left + cell} y={6} cell={cell} rows={kernelFixture} /><CellMark x={left + cell} y={6} cell={cell} row={chosenRow - reach} col={col - 1} rows={2 * reach + 1} cols={3} tone={tone.weights} /></>; }}</Drawing></PlotStage>
      <PlotStage formula={rule}><Drawing height={250} maxWidth={440} label={kind === 'sharpen' ? `Blur ${num(blurred)} and response ${num(output[col])} at column ${col}.` : `Response ${num(output[col])} at column ${col}.`}>{width => { const cell = 58; const x = width / 2 - 1.5 * cell; const y = reach ? 8 : 60; return <>{window.map((row, r) => row.map(({ value, outside }, k) => <g key={r + '-' + k}><rect x={x + k * cell} y={y + r * cell} width={cell - 3} height={cell - 3} rx="3" fill={outside ? tone.unwanted : kind === 'median' && value === middle ? tone.result : tone.signal} fillOpacity={outside ? 0.14 : 0.16} stroke={outside ? tone.unwanted : tone.weights} strokeWidth="1.8" strokeDasharray={outside ? '4 3' : undefined} /><Label x={x + (k + 0.5) * cell - 1.5} y={y + r * cell + (weights ? 25 : 34)} size={15} mono halo="none">{value}</Label>{weights && <Label x={x + (k + 0.5) * cell - 1.5} y={y + r * cell + 45} size={13} tone={tone.weights} mono halo="none">{`× ${num(weights[r][k])}`}</Label>}</g>))}{kind === 'sharpen' && <Mark x={width / 2} y={y + 3 * cell + 20} color={tone.weights}>{`weights ÷ 16 give the blur, ${num(blurred)}`}</Mark>}<Mark x={width / 2} y={y + (2 * reach + 1) * cell + (kind === 'sharpen' ? 42 : 20)} color={tone.result}>{kind === 'sharpen' ? `2 × ${kernelFixture[chosenRow][col]} − ${num(blurred)} = ${num(output[col])}` : `response ${num(output[col])}`}</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <PlotStage formula="row 4, before and after"><Drawing height={250} label={`The filtered row runs from ${num(Math.min(...output))} to ${num(Math.max(...output))} codes.`}>{width => <FigurePlot x={52} y={30} w={width - 66} h={168} xDomain={[-0.5, 11.5]} yDomain={[-240, 480]} xTicks={[0, 3, 6, 9, 11]} yTicks={[-200, 0, 200, 400]} xLabel="Column" yLabel="Codes">{(px, py) => <><rect x={px(col - 0.5)} width={px(1) - px(0)} y={py(480)} height={py(-240) - py(480)} fill={tone.weights} fillOpacity=".14" /><path d={`M${px(-0.5)} ${py(0)}H${px(11.5)}`} stroke={c.axis} strokeWidth="1.4" /><Curve points={kernelFixture[chosenRow].map((v, k) => [k, v])} px={px} py={py} tone={tone.signal} width={2} dash="6 4" /><Curve points={output.map((v, k) => [k, v])} px={px} py={py} tone={tone.result} width={2.6} />{output.map((v, k) => <circle key={k} cx={px(k)} cy={py(v)} r={k === col ? 6.5 : 3.6} fill={tone.result} />)}</>}</FigurePlot>}</Drawing></PlotStage>
    <Legend items={[['Input row', tone.signal, 'dashed'], ['Filtered row', tone.result], ['Window and weights', tone.weights], ['Supplied by the border rule', tone.unwanted, 'dashed']]} />
    <ControlGroup title="Filter">
      <Segmented label="Rule" value={kind} options={[['difference', 'difference'], ['gaussian', 'Gaussian'], ['median', 'median'], ['sharpen', 'sharpen']]} onChange={setKind} />
      {kind === 'difference' && <ChipToggle label="Convolution (weights reversed)" checked={convolution} onChange={setConvolution} />}
      <Segmented label="Outside the picture" value={border} options={[['replicate', 'copy the edge'], ['zero', 'zeros']]} onChange={setBorder} />
      <Slider name="Column on row 4" value={col} min={0} max={11} onChange={setCol} />
    </ControlGroup>
    <Metrics items={[['Input here', `${kernelFixture[chosenRow][col]} codes`], ['Response here', `${num(output[col])} codes`], ['Neighbours outside the picture', String(window.flat().filter(item => item.outside).length)]]} />
  </Lab>;
}

const { strength: edgeStrength, thin: edgeThin } = thinEdges(edgeFixture);
function SobelLab() {
  const [cutoff, setCutoff] = useState(320);
  const [thin, setThin] = useState(false);
  const mask = thresholdImage(thin ? edgeThin : edgeStrength, cutoff);
  const kept = mask.flat().filter(Boolean).length;
  const stage = draw => <Drawing height={width => 10 * fitCells(width, 15, 24).cell + 12} maxWidth={440} label={`${kept} pixels exceed a magnitude of ${cutoff}.`}>{width => { const { cell, left } = fitCells(width, 15, 24); return draw(left, cell); }}</Drawing>;
  return <Lab caption="The picture is one step from 40 to 170 codes. The three-pixel Sobel window meets the step from two columns, so two columns of pixels respond with 520. Thinning keeps one of them.">
    <StagePair>
      <PlotStage formula="picture">{stage((x, cell) => <Picture x={x} y={6} cell={cell} rows={edgeFixture} />)}</PlotStage>
      <PlotStage formula={`kept: above ${cutoff}`} status={kept ? undefined : 'no edge left'} tone="danger">{stage((x, cell) => <><GridLines x={x} y={6} cell={cell} cols={15} rows={10} /><Cells x={x} y={6} cell={cell} mask={mask} /></>)}</PlotStage>
    </StagePair>
    <PlotStage formula="size of the change along one row"><Drawing height={230} label="Sobel magnitude is 520 at columns 6 and 7 and zero elsewhere.">{width => <FigurePlot x={46} y={30} w={width - 60} h={148} xDomain={[-0.5, 14.5]} yDomain={[0, 640]} xTicks={[0, 6, 7, 14]} yTicks={[0, 260, 520]} xLabel="Column" yLabel="Magnitude">{(px, py) => <>{sobelMagnitude(edgeFixture)[5].map((v, k) => v > 0 && <rect key={k} x={px(k - 0.4)} width={px(0.8) - px(0)} y={py(v)} height={py(0) - py(v)} fill={edgeThin[5][k] || !thin ? tone.result : c.axis} fillOpacity={edgeThin[5][k] || !thin ? 0.6 : 0.2} stroke={edgeThin[5][k] || !thin ? tone.result : c.axis} strokeWidth="1.8" />)}<path d={`M${px(-0.5)} ${py(cutoff)}H${px(14.5)}`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="7 4" /></>}</FigurePlot>}</Drawing></PlotStage>
    <Legend items={[['Response and kept pixels', tone.result], ['Cutoff', tone.limit, 'dashed']]} />
    <ControlGroup title="Edge rule"><Slider name="Sobel magnitude cutoff" value={cutoff} min={0} max={600} step={10} onChange={setCutoff} /><ChipToggle label="Thin the edge first" checked={thin} onChange={setThin} /></ControlGroup>
    <Metrics items={[['Largest magnitude', '520'], ['Pixels kept', String(kept)]]} />
  </Lab>;
}

const groupTones = [tone.result, tone.reference, tone.weights, tone.limit, tone.signal];
/** One mask per connected group, in the order the scan meets them. */
function groupsOf(mask, connectivity) {
  const left = mask.map(row => [...row]);
  const groups = [];
  const steps = [[0, 1], [0, -1], [1, 0], [-1, 0], ...(connectivity === 8 ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [])];
  mask.forEach((row, r) => row.forEach((_, k) => {
    if (!left[r][k]) return;
    const group = mapImage(mask, () => 0);
    const queue = [[r, k]];
    left[r][k] = 0;
    for (const [a, b] of queue) { group[a][b] = 1; for (const [i, j] of steps) if (left[a + i]?.[b + j]) { left[a + i][b + j] = 0; queue.push([a + i, b + j]); } }
    groups.push(group);
  }));
  return groups;
}

function MorphologyLab({ initialMode }) {
  const [mode, setMode] = useState(initialMode);
  const [connectivity, setConnectivity] = useState(4);
  const mask = morphology(morphologyFixture, mode);
  const areas = componentAreas(mask, connectivity);
  const change = sign => mapImage(mask, (on, r, k) => Number(sign * (on - morphologyFixture[r][k]) > 0));
  const count = image => image.flat().reduce((sum, value) => sum + value, 0);
  const stage = (label, draw) => <Drawing height={width => 10 * fitCells(width, 15, 24).cell + 12} maxWidth={440} label={label}>{width => { const { cell, left } = fitCells(width, 15, 24); return <><GridLines x={left} y={6} cell={cell} cols={15} rows={10} />{draw(left, cell)}</>; }}</Drawing>;
  return <Lab caption="The first mask is where you start. In the second, each connected group has its own colour, dashed squares were removed and thick outlines were added. The element is a 3 × 3 square, and everything outside the picture counts as background.">
    <StagePair>
      <PlotStage formula="original mask">{stage('Original mask with one hole and two lone pixels.', (x, cell) => <Cells x={x} y={6} cell={cell} mask={morphologyFixture} color={tone.signal} />)}</PlotStage>
      <PlotStage formula="after the operation" status={`${areas.length} ${areas.length === 1 ? 'group' : 'groups'}`}>{stage(`${areas.length} connected ${areas.length === 1 ? 'group' : 'groups'} after the operation.`, (x, cell) => <>{groupsOf(mask, connectivity).map((group, k) => <Cells key={k} x={x} y={6} cell={cell} mask={group} color={groupTones[k % 5]} />)}<Cells x={x} y={6} cell={cell} mask={change(-1)} color={tone.unwanted} outline />{change(1).flat().some(Boolean) && <path d={change(1).flatMap((row, r) => row.map((on, k) => on ? `M${x + k * cell + 2} ${8 + r * cell}h${cell - 4}v${cell - 4}h${4 - cell}z` : '')).join('')} fill="none" stroke={c.ink} strokeWidth="2.6" />}</>)}</PlotStage>
    </StagePair>
    <Legend items={[['Original', tone.signal], ['Removed', tone.unwanted, 'dashed'], ['Added', c.ink]]} />
    <ControlGroup title="Mask rule">
      <Segmented label="Operation" value={mode} options={[['none', 'none'], ['erosion', 'erosion'], ['dilation', 'dilation'], ['opening', 'opening'], ['closing', 'closing']]} onChange={setMode} />
      <Segmented label="Neighbours that connect" value={connectivity} options={[[4, '4, sides only'], [8, '8, corners too']]} onChange={setConnectivity} />
    </ControlGroup>
    <Metrics items={[['Pixels', `${count(morphologyFixture)} before, ${count(mask)} after`], ['Removed', String(count(change(-1)))], ['Added', String(count(change(1)))], ['Group sizes', areas.length ? areas.join(', ') : 'no groups']]} />
  </Lab>;
}

export const EdgeMorphLab = ({ initialMode = 'sobel' }) => initialMode === 'sobel' ? <SobelLab /> : <MorphologyLab initialMode={initialMode} />;

export function SegmentationLab({ initialMethod = 'global', initialOffset = 6 }) {
  const [method, setMethod] = useState(initialMethod);
  const [threshold, setThreshold] = useState(126);
  const [offset, setOffset] = useState(initialOffset);
  const global = method === 'global';
  const prediction = thresholdImage(segmentationImage, threshold, method, offset);
  const overlap = maskOverlap(prediction, segmentationTruth);
  const local = applyKernel(segmentationImage, Array.from({ length: 5 }, () => Array(5).fill(1 / 25)))[5];
  const pick = rule => mapImage(prediction, (on, r, k) => Number(rule(on, segmentationTruth[r][k])));
  const stage = (label, draw) => <Drawing height={width => 12 * fitCells(width, 18, 22).cell + 12} maxWidth={440} label={label}>{width => { const { cell, left } = fitCells(width, 18, 22); return draw(left, cell); }}</Drawing>;
  return <Lab caption="Two equal targets sit in light that grows from left to right. The plot follows the dashed row of the picture. A pixel is kept when its code is above the cutoff line. The local cutoff is the mean of the 5 × 5 pixels around it plus an offset.">
    <StagePair>
      <PlotStage formula="picture and one row">{stage('Two bright targets on a background that brightens to the right.', (x, cell) => <><Picture x={x} y={6} cell={cell} rows={segmentationImage} /><path d={`M${x} ${6 + 5.5 * cell}h${18 * cell}`} stroke={tone.result} strokeWidth="2" strokeDasharray="5 4" /></>)}</PlotStage>
      <PlotStage formula="compared with the true mask" status={`IoU ${reading(overlap.iou, num)}`} tone={overlap.iou > 0.7 ? 'success' : 'danger'}>{stage(`${overlap.intersection} right, ${overlap.falsePositive} extra and ${overlap.falseNegative} missed pixels.`, (x, cell) => <><GridLines x={x} y={6} cell={cell} cols={18} rows={12} /><Cells x={x} y={6} cell={cell} mask={pick((on, real) => on && real)} /><Cells x={x} y={6} cell={cell} mask={pick((on, real) => on && !real)} color={tone.limit} /><Cells x={x} y={6} cell={cell} mask={pick((on, real) => !on && real)} color={tone.unwanted} outline /></>)}</PlotStage>
    </StagePair>
    <PlotStage formula="codes along the dashed row"><Drawing height={250} label={global ? `Fixed cutoff at ${threshold}.` : `Local cutoff ${offset} above the local mean.`}>{width => <FigurePlot x={44} y={30} w={width - 58} h={168} xDomain={[-0.5, 17.5]} yDomain={[0, 260]} xTicks={[0, 5, 10, 15]} yTicks={[0, 100, 200]} xLabel="Column" yLabel="Code">{(px, py) => <>{[1.5, 11.5].map(from => <rect key={from} x={px(from)} width={px(3) - px(0)} y={py(260)} height={py(0) - py(260)} fill={tone.reference} fillOpacity=".14" />)}<Curve points={segmentationImage[5].flatMap((v, k) => [[k - 0.5, v], [k + 0.5, v]])} px={px} py={py} tone={tone.signal} width={2.6} />{global ? <path d={`M${px(-0.5)} ${py(threshold)}H${px(17.5)}`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="7 4" /> : <Curve points={local.map((v, k) => [k, v + offset])} px={px} py={py} tone={tone.limit} width={2.6} dash="7 4" />}</>}</FigurePlot>}</Drawing></PlotStage>
    <Legend items={[['Right', tone.result], ['Extra', tone.limit], ['Missed', tone.unwanted, 'dashed'], ['Codes', tone.signal], ['True target', tone.reference, 'band']]} />
    <ControlGroup title="Cutoff">
      <Segmented label="Method" value={method} options={[['global', 'one global cutoff'], ['adaptive', 'local mean']]} onChange={setMethod} />
      {global ? <Slider name="Global cutoff" value={threshold} min={0} max={255} onChange={setThreshold} /> : <Slider name="Local mean offset" value={offset} min={-20} max={40} format={value => `${num(value)} codes`} onChange={setOffset} />}
    </ControlGroup>
    <Metrics items={[['Intersection', String(overlap.intersection)], ['Union', String(overlap.union)], ['Extra pixels', String(overlap.falsePositive)], ['Missed pixels', String(overlap.falseNegative)], ['IoU', reading(overlap.iou, value => num(value, 3))]]} />
  </Lab>;
}

export function StripeSpectrumLab() {
  const [across, setAcross] = useState(4);
  const [down, setDown] = useState(0);
  const [radius, setRadius] = useState(12);
  const distance = Math.hypot(across, down);
  const kept = distance <= radius;
  const image = kept ? stripes(16, across, down) : mapImage(stripes(16, 0, 0), () => stripes(16, across, down).flat().reduce((sum, value) => sum + value, 0) / 256);
  const spectrum = magnitudes(spectrum2(stripes(16, across, down)));
  const square = draw => <Drawing height={width => 16 * fitCells(width, 16, 16).cell + 12} maxWidth={440} label={`Stripes with ${across} cycles across and ${down} down, ${kept ? 'kept' : 'removed'} by the filter.`}>{width => { const { cell, left } = fitCells(width, 16, 16); return draw(left, cell); }}</Drawing>;
  return <Lab caption="The spectrum has zero frequency at the crossing of the dashed lines. That centre dot is the average brightness. The pair of dots shows the direction and the fineness of the stripes. The low-pass filter keeps only what lies inside the circle.">
    <StagePair>
      <PlotStage formula="picture after the filter" status={kept ? undefined : 'stripes removed'} tone="danger">{square((x, cell) => <Picture x={x} y={6} cell={cell} rows={toCodes(image)} />)}</PlotStage>
      <PlotStage formula="spectrum before the filter">{square((x, cell) => { const [cx, cy, r] = [x + 8.5 * cell, 6 + 8.5 * cell, radius * cell]; return <><Picture x={x} y={6} cell={cell} rows={mapImage(spectrum, v => 2.6 * v)} /><path d={`M${x} ${cy}h${16 * cell}M${cx} 6v${16 * cell}`} stroke={tone.weights} strokeWidth="1.4" strokeDasharray="3 4" /><clipPath id="cv-spectrum"><rect x={x} y="6" width={16 * cell} height={16 * cell} /></clipPath><circle cx={cx} cy={cy} r={r} clipPath="url(#cv-spectrum)" fill="none" stroke={tone.limit} strokeWidth="2.6" strokeDasharray="7 4" /></>; })}</PlotStage>
    </StagePair>
    <Legend items={[['Filter limit', tone.limit, 'dashed'], ['Zero-frequency row and column', tone.weights, 'dotted']]} />
    <ControlGroup title="Stripes and filter">
      <Slider name="Cycles across" value={across} min={0} max={7} onChange={setAcross} /><Slider name="Cycles down" value={down} min={0} max={7} onChange={setDown} />
      <Slider name="Filter limit" value={radius} min={1} max={12} format={value => `${value} bins`} onChange={setRadius} />
    </ControlGroup>
    <Metrics items={[['Across', `${num(across / 16, 4)} cycles/pixel`], ['Down', `${num(down / 16, 4)} cycles/pixel`], ['Distance from the centre', `${num(distance)} bins`]]} />
  </Lab>;
}

const lambdas = [0, 0.0001, 0.001, 0.01, 0.1, 1];
export function DeblurLab() {
  const [sigma, setSigma] = useState(1.5);
  const [noise, setNoise] = useState(0.01);
  const [level, setLevel] = useState(3);
  const lambda = lambdas[level];
  const { truth, observed, restored, observedError, restoredError, transfer } = deblurLine({ sigma, noise, lambda });
  const off = restored.some(value => value > 1.6 || value < -0.6);
  const gain = k => Math.min(12, inverseGain(transfer[k], lambda));
  const text = value => value > 10 ? 'over 10' : num(value, 3);
  const better = restoredError < observedError;
  return <Lab caption="The upper plot is one row of light. The lower plot shows how much each frequency survives the blur and how much the restoration multiplies it. Noise at a multiplied frequency grows by the same factor.">
    <PlotStage formula="true, recorded and restored row" status={off ? noise ? 'noise takes over' : 'rounding errors take over' : better ? 'closer to the truth' : 'worse than the recording'} tone={off || !better ? 'danger' : 'success'}><Drawing height={250} label={`Recorded error ${text(observedError)} and restored error ${text(restoredError)}.`}>{width => <FigurePlot x={42} y={30} w={width - 56} h={168} xDomain={[0, 63]} yDomain={[-0.6, 1.6]} xTicks={[0, 16, 32, 48, 63]} yTicks={[0, 0.5, 1]} xLabel="Column" yLabel="Light">{(px, py) => <><Curve points={truth.flatMap((v, k) => [[Math.max(0, k - 0.5), v], [Math.min(63, k + 0.5), v]])} px={px} py={py} tone={tone.reference} width={2} dash="5 4" /><Curve points={observed.map((v, k) => [k, v])} px={px} py={py} tone={tone.signal} width={2.2} /><clipPath id="cv-deblur"><rect x={px(0)} y={py(1.6)} width={px(63) - px(0)} height={py(-0.6) - py(1.6)} /></clipPath><g clipPath="url(#cv-deblur)"><Curve points={restored.map((v, k) => [k, Math.max(-9, Math.min(9, v))])} px={px} py={py} tone={off ? tone.unwanted : tone.result} width={2.4} /></g></>}</FigurePlot>}</Drawing></PlotStage>
    <PlotStage formula="gain at each frequency"><Drawing height={230} label={`At the finest detail the blur keeps ${num(transfer.at(-1), 4)}.`}>{width => <FigurePlot x={42} y={30} w={width - 56} h={148} xDomain={[0, 32]} yDomain={[0, 12]} xTicks={[0, 8, 16, 24, 32]} yTicks={[0, 4, 8, 12]} xLabel="Cycles in the row" yLabel="Gain">{(px, py) => <><Curve points={transfer.map((v, k) => [k, v])} px={px} py={py} tone={tone.signal} width={2.4} /><Curve points={transfer.map((_, k) => [k, gain(k)])} px={px} py={py} tone={tone.weights} width={2.8} /></>}</FigurePlot>}</Drawing></PlotStage>
    <Legend items={[['True row', tone.reference, 'dashed'], ['Recorded, and what survives', tone.signal], ['Restored', off ? tone.unwanted : tone.result], ['Restoration gain, cut off at 12', tone.weights]]} />
    <ControlGroup title="Blur and restoration">
      <Slider name="Blur width σ" value={sigma} min={0.5} max={3} step={0.25} format={value => `${num(value)} px`} onChange={setSigma} /><Slider name="Noise" value={noise} min={0} max={0.04} step={0.005} format={value => num(value, 3)} onChange={setNoise} />
      <Slider name="Holding back λ" value={level} min={0} max={5} format={value => String(lambdas[value])} onChange={setLevel} />
    </ControlGroup>
    <Metrics items={[['Error of the recording', text(observedError)], ['Error after restoration', text(restoredError)], ['Finest detail that survives', percent(transfer.at(-1))]]} />
  </Lab>;
}

