import React, { useState } from 'react';
import { operatingPoint, predictionBoxes, rankDetections, referenceBoxes } from './evaluation-model.js';
import { grid } from './image-models.js';
import { basinCases, capture, mapImage, patchAttention, replayCase, runFrames, smallNetwork, toCodes } from './scene-models.js';
import {
  c, CellMark, Cells, ControlGroup, Cross, Curve, Drawing, FigurePlot, fitCells, GridLines, Lab, Legend, Mark, Metrics, MissingCells, num, percent, Picture, PlotStage, reading, Segmented, Select, Slider, StagePair, tone,
} from './LabParts.jsx';

const shapes = {
  upright: at => col => Number(col >= at && col < at + 2),
  level: at => (col, row) => Number(row >= at && row < at + 2),
  cross: at => (col, row) => Number((col >= at && col < at + 2) || (row >= at && row < at + 2)),
};
export function SmallNetworkLab() {
  const [shape, setShape] = useState('upright');
  const [at, setAt] = useState(3);
  const image = grid(8, 8, shapes[shape](at));
  const { maps, pooled, logits, probabilities } = smallNetwork(image);
  const names = ['upright', 'level'];
  const tie = Math.abs(logits[0]) < 1e-9;
  return <Lab caption="Two fixed 3 × 3 filters look for a dark-to-light change, one from left to right and one from top to bottom. Each response grid is averaged to one number. That average forgets where the response was, so the label does not say where the bar is.">
    <StagePair>
      <PlotStage formula="8 × 8 picture"><Drawing height={250} maxWidth={440} label={`Picture with ${shape === 'cross' ? 'a cross' : `an ${shape} bar`} at position ${at}.`}>{width => <Picture x={width / 2 - 104} y={20} cell={26} rows={toCodes(mapImage(image, v => 0.15 + 0.75 * v))} />}</Drawing></PlotStage>
      <PlotStage formula="response of each filter, 6 × 6"><Drawing height={250} maxWidth={440} label={`Mean responses ${num(pooled[0])} and ${num(pooled[1])}.`}>{width => { const cell = Math.min(24, (width - 40) / 12); return maps.map((map, k) => { const x = k ? width / 2 + 8 : width / 2 - 8 - 6 * cell; return <g key={k}><Mark x={x + 3 * cell} y={30}>{names[k]}</Mark><GridLines x={x} y={42} cell={cell} cols={6} rows={6} />{map.map((row, r) => row.map((v, i) => v > 0 && <rect key={r + '-' + i} x={x + i * cell} y={42 + r * cell} width={cell} height={cell} fill={tone.weights} fillOpacity={0.2 + 0.25 * v} />))}<Mark x={x + 3 * cell} y={66 + 6 * cell} color={tone.weights}>{`mean ${num(pooled[k])}`}</Mark></g>; }); }}</Drawing></PlotStage>
    </StagePair>
    <PlotStage formula="answer for the whole picture" status={tie ? 'cannot decide' : `label: ${names[Number(logits[1] > logits[0])]} bar`} tone={tie ? 'danger' : 'success'}><Drawing height={104} label={`Upright ${percent(probabilities[0])}, level ${percent(probabilities[1])}.`}>{width => names.map((name, k) => { const span = width - 140; return <g key={name}><Mark x={66} y={34 + 40 * k} anchor="end">{name}</Mark><rect x="76" y={16 + 40 * k} width={span} height="26" fill="none" stroke={c.axis} strokeDasharray="3 3" /><rect x="76" y={16 + 40 * k} width={span * probabilities[k]} height="26" fill={tone.result} fillOpacity=".45" stroke={tone.result} /><Mark x={84 + span} y={34 + 40 * k} anchor="start">{percent(probabilities[k])}</Mark></g>; })}</Drawing></PlotStage>
    <Legend items={[['Filter response', tone.weights, 'band'], ['Share after softmax', tone.result, 'band']]} />
    <ControlGroup title="Picture"><Segmented label="Shape" value={shape} options={[['upright', 'upright bar'], ['level', 'level bar'], ['cross', 'cross']]} onChange={setShape} /><Slider name="Position" value={at} min={1} max={5} onChange={setAt} /></ControlGroup>
    <Metrics items={[['Upright score', num(logits[0])], ['Level score', num(logits[1])], ['Values the label is based on', '2 averages']]} />
  </Lab>;
}

export function EvaluationLab({ initialConfidence = 0.7, initialIou = 0.5 }) {
  const [confidence, setConfidence] = useState(initialConfidence);
  const [iou, setIou] = useState(initialIou);
  const { points, ap } = rankDetections(predictionBoxes, referenceBoxes, iou);
  const result = operatingPoint(points, referenceBoxes.length, confidence);
  const reported = point => point.score >= confidence;
  const colour = point => !reported(point) ? c.muted : point.match === null ? tone.unwanted : tone.result;
  return <Lab caption="Boxes at or above the confidence cutoff are drawn in colour. A box is right when it overlaps a free object by at least the chosen IoU. The plot uses every ranked box, so moving the confidence cutoff only moves the ring along it.">
    <StagePair>
      <PlotStage formula="boxes on one picture"><Drawing height={290} maxWidth={440} label={`${result.truePositive} right, ${result.falsePositive} false and ${result.falseNegative} missed.`}>{width => { const s = Math.min(27, (width - 30) / 11); const [x, y] = [(width - 10 * s) / 2, 30]; const box = ([l, t, r, b], inset = 0) => ({ x: x + l * s + inset, y: y + t * s + inset, width: (r - l) * s - 2 * inset, height: (b - t) * s - 2 * inset }); return <><rect x={x - 10} y={y - 10} width={10 * s + 20} height={8 * s + 20} fill={c.plot} stroke={c.axis} />{referenceBoxes.map((b, k) => <rect key={k} {...box(b)} fill={tone.reference} fillOpacity=".22" />)}{points.map((point, k) => <g key={k}><rect {...box(point.box, k === 1 ? 5 : 0)} fill="none" stroke={colour(point)} strokeWidth={reported(point) ? 3 : 1.6} strokeDasharray={!reported(point) ? '3 4' : point.match === null ? '7 4' : undefined} /><Mark x={x + point.box[0] * s + 10} y={y + (k === 1 ? point.box[3] * s - 13 : point.box[1] * s + 21)} anchor="start" color={colour(point)}>{point.score.toFixed(2)}</Mark></g>)}</>; }}</Drawing></PlotStage>
      <PlotStage formula="precision and recall down the ranking"><Drawing height={290} maxWidth={440} label={`Average precision ${reading(ap, num)}.`}>{width => <FigurePlot x={44} y={34} w={width - 62} h={204} xDomain={[0, 1.05]} yDomain={[0, 1.08]} xTicks={[0, 0.5, 1]} yTicks={[0, 0.5, 1]} xLabel="Recall" yLabel="Precision">{(px, py) => <>{points.filter(point => point.match !== null).map(point => <rect key={point.score} x={px(point.recall - 0.5)} y={py(point.precision)} width={px(0.5) - px(0)} height={py(0) - py(point.precision)} fill={tone.result} fillOpacity=".2" stroke={tone.result} strokeOpacity=".6" />)}<Curve points={points.map(point => [point.recall, point.precision])} px={px} py={py} tone={tone.signal} width={2} />{points.map(point => <circle key={point.score} cx={px(point.recall)} cy={py(point.precision)} r="5" fill={point.match === null ? tone.unwanted : tone.result} />)}{result.precision !== null && <circle cx={px(result.recall)} cy={py(result.precision)} r="10" fill="none" stroke={tone.limit} strokeWidth="3" />}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['True object', tone.reference, 'band'], ['Right', tone.result], ['False', tone.unwanted, 'dashed'], ['Below the cutoff', c.muted, 'dotted'], ['Chosen cutoff', tone.limit]]} />
    <ControlGroup title="Two cutoffs"><Slider name="Confidence cutoff" value={confidence} min={0} max={1} step={0.01} format={value => value.toFixed(2)} onChange={setConfidence} /><Slider name="Minimum box IoU" value={iou} min={0.1} max={1} step={0.05} format={value => value.toFixed(2)} onChange={setIou} /></ControlGroup>
    <Metrics items={[['Right, false, missed', `${result.truePositive}, ${result.falsePositive}, ${result.falseNegative}`], ['Precision', reading(result.precision, num)], ['Recall', reading(result.recall, num)], ['Average precision', reading(ap, value => num(value, 3))]]} />
  </Lab>;
}

const view = capture(28, 28, { samples: 2 });
export function PatchLab() {
  const [size, setSize] = useState(4);
  const [place, setPlace] = useState(0.62);
  const across = 28 / size;
  const chosen = Math.min(across ** 2 - 1, Math.floor(place * across) * across + Math.floor(0.36 * across));
  const { tokens, pairs, weights } = patchAttention(view, size, chosen);
  const top = Math.max(...weights);
  const strong = weights.map(weight => weight / top);
  return <Lab caption="The picture stands for 224 × 224 pixels. The outlined patch is compared with every patch, itself included. The more solid the violet, the stronger the link. This demonstration links patches of similar brightness, while a trained model learns its own rule.">
    <StagePair>
      <PlotStage formula={`patches of ${8 * size} × ${8 * size} pixels`}><Drawing height={width => Math.min(320, width - 12) + 12} maxWidth={440} label={`${tokens} patches.`}>{width => { const cell = Math.min(320, width - 12) / 28; const x = (width - 28 * cell) / 2; return <><Picture x={x} y={6} cell={cell} rows={toCodes(view)} /><path d={Array.from({ length: across - 1 }, (_, k) => `M${x + (k + 1) * size * cell} 6v${28 * cell}M${x} ${6 + (k + 1) * size * cell}h${28 * cell}`).join('')} stroke={tone.weights} strokeWidth={size > 1 ? 1.4 : 0.6} /></>; }}</Drawing></PlotStage>
      <PlotStage formula="links from one patch"><Drawing height={width => Math.min(320, width - 12) + 12} maxWidth={440} label={`The chosen patch is compared with ${tokens} patches.`}>{width => { const cell = Math.min(320, width - 12) / across; const x = (width - across * cell) / 2; const levels = [0.2, 0.4, 0.6, 0.8, 1]; return <><rect x={x} y={6} width={across * cell} height={across * cell} fill={c.plot} stroke={c.axis} />{levels.map((level, i) => strong.some(v => Math.ceil(v * 5) === i + 1) && <path key={level} d={strong.map((v, k) => Math.ceil(v * 5) === i + 1 ? `M${x + k % across * cell} ${6 + Math.floor(k / across) * cell}h${cell}v${cell}h${-cell}z` : '').join('')} fill={tone.weights} fillOpacity={0.06 + 0.17 * i} />)}<CellMark x={x} y={6} cell={cell} row={Math.floor(chosen / across)} col={chosen % across} tone={tone.result} /></>; }}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Patch borders and links', tone.weights], ['Chosen patch', tone.result]]} />
    <ControlGroup title="Patches"><Segmented label="Patch width" value={size} options={[[4, '32 px'], [2, '16 px'], [1, '8 px']]} onChange={setSize} /><Slider name="Height of the chosen patch" value={place} min={0} max={0.98} step={0.07} format={value => `${Math.round(224 * value)} px down`} onChange={setPlace} /></ControlGroup>
    <Metrics items={[['Patches, one token each', String(tokens)], ['Pairs compared', pairs.toLocaleString('en-GB')], ['Compared with 16 px patches', `× ${num(pairs / 196 ** 2, 3)}`]]} />
  </Lab>;
}

export function FrameQueueLab() {
  const [model, setModel] = useState(25);
  const [fresh, setFresh] = useState(false);
  const service = 30 + model;
  const { done, dropped } = runFrames({ service, count: 40, fresh });
  const oldest = Math.max(...done.map(frame => frame.age));
  const top = Math.max(200, 200 * Math.ceil(oldest / 200));
  const early = done.filter(frame => frame.start < 400);
  return <Lab caption="A camera sends a frame every 50 ms. Reading, preparing and sending take 30 ms together, and the model takes the time you choose. One worker does all the steps in order. The thin part of each bar is waiting time and the thick part is work.">
    <PlotStage formula="the first 400 ms" status={service > 50 ? 'slower than the camera' : 'keeps up'} tone={service > 50 ? 'danger' : 'success'}><Drawing height={224} label={`Each frame needs ${service} milliseconds of work.`}>{width => { const px = t => 12 + (width - 24) * t / 400; return <><clipPath id="cv-queue"><rect x={px(0)} y="0" width={px(400) - px(0)} height="200" /></clipPath><g clipPath="url(#cv-queue)">{early.map(frame => { const y = 10 + 21 * frame.id; return <g key={frame.id}><path d={`M${px(frame.arrival)} ${y + 8}H${px(frame.start)}`} stroke={tone.limit} strokeWidth="3" /><rect x={px(frame.start)} y={y} width={px(service) - px(0)} height="16" rx="2" fill={tone.result} fillOpacity=".4" stroke={tone.result} /></g>; })}{dropped.filter(frame => frame.arrival < 400).map(frame => <Cross key={frame.id} x={px(frame.arrival) + 6} y={18 + 21 * frame.id} size={5} />)}</g>{[0, 100, 200, 300, 400].map(t => <g key={t}><path d={`M${px(t)} 6V186`} stroke={c.grid} strokeWidth="1.2" /><Mark x={t === 400 ? px(t) + 6 : px(t) + (t ? 0 : -4)} y={204} anchor={t === 400 ? 'end' : t ? 'middle' : 'start'} color={c.muted}>{t}</Mark></g>)}<Mark x={width / 2} y={220}>Time (ms)</Mark></>; }}</Drawing></PlotStage>
    <PlotStage formula="age of each result"><Drawing height={230} label={`The oldest result is ${oldest} milliseconds old. ${dropped.length} frames are dropped.`}>{width => <FigurePlot x={54} y={30} w={width - 70} h={148} xDomain={[0.5, 40.5]} yDomain={[0, top]} xTicks={[1, 10, 20, 30, 40]} yTicks={[0, top / 2, top]} yLabel="Age (ms)" xLabel="Frame number">{(px, py) => <><path d={`M${px(0.5)} ${py(100)}H${px(40.5)}`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="7 4" />{done.map(frame => <circle key={frame.id} cx={px(frame.id + 1)} cy={py(frame.age)} r="3.8" fill={frame.age > 100 ? tone.unwanted : tone.result} />)}{dropped.map(frame => <Cross key={frame.id} x={px(frame.id + 1)} y={py(0) - 7} size={3} tone={c.muted} />)}</>}</FigurePlot>}</Drawing></PlotStage>
    <Legend items={[['Work and results in time', tone.result], ['Waiting, and the 100 ms limit', tone.limit], ['Older than 100 ms, or dropped', tone.unwanted]]} />
    <ControlGroup title="Worker"><Slider name="Model time" value={model} min={5} max={80} step={5} format={value => `${value} ms`} onChange={setModel} /><Segmented label="When frames wait" value={fresh} options={[[false, 'keep every frame'], [true, 'newest first, drop the rest']]} onChange={setFresh} /></ControlGroup>
    <Metrics items={[['Work per frame', `${service} ms`], ['Oldest result', `${oldest} ms`], ['Results within 100 ms', `${done.filter(frame => frame.age <= 100).length} of 40 frames`], ['Frames dropped', String(dropped.length)]]} />
  </Lab>;
}

const caseNames = { normal: 'normal light', shadow: 'shadow, matching reference', stale_reference: 'shadow, old reference', glare: 'glare', occlusion: 'blocked view', cropped: 'cropped frame' };
export function BasinReplayLab() {
  const [name, setName] = useState('shadow');
  const [glare, setGlare] = useState(45);
  const result = replayCase(name, glare);
  const error = result.area === null ? null : Math.abs(result.area - 2);
  const pass = error !== null && error <= 0.25;
  const verdict = result.publish ? pass ? 'published and right' : 'published but wrong' : 'withheld';
  const mask = (prediction, label, count) => <Drawing height={width => 6 * fitCells(width, 6, 30).cell + 42} maxWidth={440} label={`${label}: ${count} pixels.`}>{width => { const { cell, left } = fitCells(width, 6, 30); return <><GridLines x={left} y={10} cell={cell} cols={6} rows={6} /><Cells x={left} y={10} cell={cell} mask={mapImage(prediction, (on, r, k) => on && result.truth[r][k])} /><Cells x={left} y={10} cell={cell} mask={mapImage(prediction, (on, r, k) => on && !result.truth[r][k])} color={tone.unwanted} /><Cells x={left} y={10} cell={cell} mask={result.truth} color={tone.reference} outline /><MissingCells x={left} y={10} cell={cell} valid={result.usable} color={c.muted} /><Mark x={width / 2} y={30 + 6 * cell}>{`${count} pixels`}</Mark></>; }}</Drawing>;
  const codes = rows => width => { const { cell, left } = fitCells(width, 8, 24); return <><Picture x={left} y={8} cell={cell} rows={mapImage(rows, v => Math.min(255, v * 1.7))} />{rows === result.aligned && <><MissingCells x={left} y={8} cell={cell} valid={result.valid} color={tone.unwanted} /><CellMark x={left} y={8} cell={cell} row={1} col={1} rows={6} cols={6} tone={tone.reference} /></>}</>; };
  const height = width => 8 * fitCells(width, 8, 24).cell + 16;
  return <Lab caption="Each frame is moved back into place, then both rules look at the region inside the green outline. Dashed cells are the true plant pixels that can be seen. Hatched cells have no data. The estimate is published only when at least 80% of the region is usable and the reference matches the light.">
    <StagePair>
      <PlotStage formula={`frame, ${result.shift} px too far right`}><Drawing height={height} maxWidth={440} label="The frame as it arrived.">{codes(result.moving)}</Drawing></PlotStage>
      <PlotStage formula="aligned, with the region" status={`${percent(result.coverage)} usable`} tone={result.coverage >= 0.8 ? 'success' : 'danger'}><Drawing height={height} maxWidth={440} label="The aligned frame.">{codes(result.aligned)}</Drawing></PlotStage>
      <PlotStage formula="fixed rule: above 90">{mask(result.baseline, 'Fixed rule', result.baselinePixels)}</PlotStage>
      <PlotStage formula={`reference rule: above ${result.reference} + 30`} status={verdict} tone={result.publish && pass ? 'success' : 'danger'}>{mask(result.prediction, 'Reference rule', result.predictedPixels)}</PlotStage>
    </StagePair>
    <Legend items={[['Found and true', tone.result], ['Found but false', tone.unwanted], ['True plants', tone.reference, 'dashed']]} />
    <ControlGroup title="Replay"><Select name="Scene" value={name} options={basinCases.map(key => [key, caseNames[key]])} onChange={setName} />{name === 'glare' && <Slider name="Glare strength" value={glare} min={0} max={60} format={value => `${value} codes`} onChange={setGlare} />}</ControlGroup>
    <Metrics items={[['Reference matches the light', result.lightingMatches ? 'yes' : 'no'], ['Overlap where usable', reading(result.iou, num)], ['Area to publish', reading(result.area, value => `${value.toFixed(2)} m²`, 'withheld')], ['Error against 2.00 m²', reading(error, value => `${value.toFixed(2)} m²`, 'not published')]]} />
  </Lab>;
}

