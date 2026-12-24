import React, { useMemo, useState } from 'react';
import { byteEntropy, filterRows, unfilterRows } from './codec-models.js';
import { compressImage, imageNames, imageSize, makeImage, pointSourceAperture, pointSourceRegion, quantisationSteps } from './image-model.js';
import {
  asOptions, c, ControlGroup, Curve, DataTables, Drawing, FigurePlot, fitCells, Lab, Legend, Mark, Metrics, num, Picture, PlotStage, rowsOf, Segmented, Select, Slider, StagePair, tone,
} from './LabParts.jsx';

const modes = ['Cosine blocks', 'Haar blocks'];
const psnr = value => value === null ? 'Exact' : `${value.toFixed(2)} dB`;
const rowValues = (pixels, row) => pixels.slice(row * imageSize, (row + 1) * imageSize);
const errorScale = 48;

export default function ImageLab({ initialImage = 'Fine detail', initialStep = 12 }) {
  const [image, setImage] = useState(initialImage);
  const [stepIndex, setStepIndex] = useState(quantisationSteps.indexOf(initialStep));
  const [mode, setMode] = useState(modes[0]);
  const [row, setRow] = useState(16);
  const original = useMemo(() => makeImage(image), [image]);
  const curves = useMemo(() => modes.map(transform => quantisationSteps.map(step => compressImage(original, step, transform))), [original]);
  const result = curves[modes.indexOf(mode)][stepIndex];
  const reference = image === 'Faint point source' ? pointSourceAperture(original) : null;
  const shift = reference === null ? null : 100 * (pointSourceAperture(result.pixels) / reference - 1);
  const top = shift === null ? 255 : 80;
  const pictures = [['original', original, top], ['decoded', result.pixels, top], ['size of the error', result.errors.map(Math.abs), errorScale]];
  const layout = width => { const cols = width < 560 ? 2 : 3; const cell = Math.min(6.6, (width - 24 - 12 * (cols - 1)) / cols / imageSize); const size = cell * imageSize; return { cols, cell, size, left: (width - cols * size - 12 * (cols - 1)) / 2 }; };
  return <Lab caption="The error picture has a fixed scale. Black means no change and white means 48 levels or more. Each 8 by 8 block is transformed and rounded on its own, so look at the block edges as well as the edges in the scene. The curves hold for these pictures and this small encoder only.">
    <PlotStage formula={mode.toLowerCase()} status={`step ${quantisationSteps[stepIndex]}`}><Drawing height={width => { const { cols, size } = layout(width); return cols === 3 ? size + 38 : 2 * size + 70; }} label={`${image}, the decoded copy and the size of the error. The largest error is ${result.maxError} levels.`}>{width => { const { cols, cell, size, left } = layout(width); return pictures.map(([name, values, max], k) => { const x = left + (k % cols) * (size + 12); const y = 26 + Math.floor(k / cols) * (size + 34); return <g key={name}><Mark x={x} y={y - 8} anchor="start">{name}</Mark><Picture x={x} y={y} cell={cell} rows={rowsOf(values)} max={max} />
      <path d={`M${x} ${y + (row + 0.5) * cell}h${size}`} stroke={tone.limit} strokeWidth="1.8" strokeDasharray="5 4" />{shift !== null && <circle cx={x + (pointSourceRegion.column + 0.5) * cell} cy={y + (pointSourceRegion.row + 0.5) * cell} r={pointSourceRegion.radius * cell + 1} fill="none" stroke={tone.exact} strokeWidth="2.4" />}</g>; }); }}</Drawing></PlotStage>
    <StagePair>
      <PlotStage formula={`grey levels along row ${row}`}><Drawing height={246} maxWidth={440} label={`Scanline at row ${row}, original and reconstructed pixel levels.`}>{width => <FigurePlot x={42} y={32} w={width - 56} h={164} xDomain={[0, 31]} yDomain={[0, top + 5]} xTicks={[0, 8, 16, 24, 31]} yTicks={shift === null ? [0, 128, 255] : [0, 40, 80]} xLabel="Pixel column" yLabel="Grey level">{(px, py) => <><Curve points={rowValues(original, row).map((value, k) => [k, value])} px={px} py={py} tone={tone.original} /><Curve points={rowValues(result.pixels, row).map((value, k) => [k, value])} px={px} py={py} tone={tone.decoded} dash="5 4" /></>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="size against error"><Drawing height={246} maxWidth={440} label={`Rate and root mean square error for each tested step. This setting uses ${result.bpp.toFixed(2)} bits per pixel with an error of ${Math.sqrt(result.mse).toFixed(2)} levels.`}>{width => <FigurePlot x={36} y={32} w={width - 50} h={164} xDomain={[0, 10]} yDomain={[-0.3, 13]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 4, 8, 12]} xLabel="Stored bits per pixel" yLabel="Typical error (RMSE, levels)">{(px, py) => <>{curves.map((points, i) => <g key={modes[i]}><Curve points={points.map(point => [point.bpp, Math.sqrt(point.mse)])} px={px} py={py} tone={i ? tone.exact : tone.model} dash={i ? '6 4' : undefined} width={2} />{points.map((point, k) => <circle key={k} cx={px(point.bpp)} cy={py(Math.sqrt(point.mse))} r="3.4" fill={i ? tone.exact : tone.model} />)}</g>)}<circle cx={px(result.bpp)} cy={py(Math.sqrt(result.mse))} r="7.5" fill="none" stroke={c.ink} strokeWidth="2.4" /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Original', tone.original], ['Decoded', tone.decoded, 'dashed'], ['Cosine blocks', tone.model], ['Haar blocks', tone.exact, 'dashed'], ['Row shown', tone.limit, 'dashed'], ...(shift === null ? [] : [['Measured circle', tone.exact]])]} />
    <ControlGroup title="Picture and encoder"><Select name="Synthetic image" value={image} options={asOptions(imageNames)} onChange={setImage} /><Select name="Block transform" value={mode} options={asOptions(modes)} onChange={setMode} />
      <Slider name="Quantisation step" value={stepIndex} min={0} max={quantisationSteps.length - 1} format={index => `${quantisationSteps[index]} coefficient levels`} onChange={setStepIndex} /><Slider name="Scanline row" value={row} min={0} max={imageSize - 1} format={index => `Row ${index}`} onChange={setRow} /></ControlGroup>
    <Metrics items={[['Stored size', `${result.bytes.length} bytes`], ['Rate', `${result.bpp.toFixed(2)} bits/pixel`], ['Peak signal-to-noise ratio', psnr(result.psnr)], ['Maximum pixel error', `${result.maxError} levels`],
      ...(shift === null ? [] : [['Point-source aperture change', `${num(shift, 1)}%`]])]} />
    {shift !== null && <p className="lab-caption">This dark picture is shown brighter, so that level 80 is white. The aperture is the circle around the lamp, {pointSourceRegion.radius} pixels in radius. Its light is the sum of the levels above the known background. The change compares the decoded sum with the original one.</p>}
    <DataTables summary="Inspect the row and rate–distortion data" label="Scanline values and rate–distortion tables" tables={[
      [`Row ${row}, grey levels`, ['Column', 'Original', 'Decoded', 'Error'], rowValues(original, row).map((value, k) => [k, value, rowValues(result.pixels, row)[k], num(rowValues(result.errors, row)[k])])],
      ...curves.map((points, i) => [`${modes[i]}, tested steps`, ['Step', 'Bytes', 'Bits/pixel', 'Max error (levels)', 'RMSE (levels)', 'Peak SNR'], points.map((point, k) => [quantisationSteps[k], point.bytes.length, point.bpp.toFixed(2), point.maxError, Math.sqrt(point.mse).toFixed(2), psnr(point.psnr)])]),
    ]} />
  </Lab>;
}

const predictions = [['none', 'Nothing'], ['left', 'Left'], ['above', 'Above'], ['average', 'Mean of both'], ['paeth', 'Nearest of three']];
/** Counts of byte values in 32 groups of 8, with differences below zero put on the left. */
const spread = rows => rows.flat().reduce((counts, value) => { counts[Math.floor((value + 128) % 256 / 8)]++; return counts; }, Array(32).fill(0));

export function RowFilterLab() {
  const [image, setImage] = useState(imageNames[0]);
  const [filter, setFilter] = useState('left');
  const rows = rowsOf(makeImage(image));
  const filtered = filterRows(rows, filter);
  const signedValue = value => value > 127 ? value - 256 : value;
  const [before, after] = [byteEntropy(rows), byteEntropy(filtered)];
  const wrong = unfilterRows(filtered, filter).flat().filter((value, k) => value !== rows.flat()[k]).length;
  const picture = (values, label) => <Drawing height={width => 32 * fitCells(width, 32, 9).cell + 12} maxWidth={440} label={label}>{width => { const { cell, left } = fitCells(width, 32, 9); return <Picture x={left} y={6} cell={cell} rows={values} />; }}</Drawing>;
  const counts = spread(filter === 'none' ? rows.map(row => row.map(value => (value + 128) % 256)) : filtered);
  const plain = filter === 'none';
  return <Lab caption="With a prediction, mid-grey means the guess was right. Lighter and darker pixels show how far off it was, drawn three times stronger than it is. When most values are near zero, a prefix code can give them short codes. Adding the guesses back returns every pixel.">
    <StagePair><PlotStage formula="pixels">{picture(rows, `The picture ${image}.`)}</PlotStage><PlotStage formula={plain ? 'stored as it is' : 'what the guess missed'}>{picture(plain ? rows : filtered.map(row => row.map(value => 128 + 3 * signedValue(value))), plain ? 'The same picture, because nothing is predicted.' : 'Differences between each pixel and its prediction.')}</PlotStage></StagePair>
    <PlotStage formula="how often each value is stored"><Drawing height={210} label={`Coded one byte at a time, the values need ${num(after)} bits per pixel.`}>{width => <FigurePlot x={48} y={32} w={width - 64} h={128} xDomain={plain ? [0, 256] : [-128, 128]} yDomain={[0, 1050]} xTicks={plain ? [0, 128, 255] : [-128, 0, 127]} yTicks={[0, 500, 1000]} xLabel={plain ? 'Grey level' : 'Pixel minus prediction'} yLabel="Pixels">{(px, py) => counts.map((count, k) => count > 0 && <rect key={k} x={px((plain ? 0 : -128) + 8 * k) + 0.5} width={px(8) - px(0) - 1} y={py(count)} height={py(0) - py(count)} fill={plain ? tone.original : tone.model} fillOpacity=".55" stroke={plain ? tone.original : tone.model} />)}</FigurePlot>}</Drawing></PlotStage>
    <ControlGroup title="Picture and prediction"><Select name="Picture" value={image} options={asOptions(imageNames)} onChange={setImage} /><Segmented label="Predict from" value={filter} options={predictions} onChange={setFilter} /></ControlGroup>
    <Metrics items={[['Entropy of the pixels', `${num(before)} bits/pixel`], ['Entropy of what is stored', `${num(after)} bits/pixel`], ['Pixels rebuilt exactly', `${rows.flat().length - wrong} of ${rows.flat().length}`]]} />
  </Lab>;
}
