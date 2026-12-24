import React, { useState } from 'react';
import { corruptedPatch, displayStretch, histogram } from './image-models.js';
import { capture, codeImage, decodeSrgb, mapImage, mixCodes, sampleStripes, toCodes } from './scene-models.js';
import {
  basin, c, CellMark, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, fitCells, GreyStrip, Lab, Legend, Mark, Metrics, num, percent, Picture, PlotStage, samples, Segmented, Slider, StagePair, tone,
} from './LabParts.jsx';

const lpmm = value => `${value} cycles/mm`;

export function SamplingGridLab() {
  const [frequency, setFrequency] = useState(130);
  const [filtered, setFiltered] = useState(false);
  const [bits, setBits] = useState(8);
  const { light, contrast, values, apparent, apparentLight } = sampleStripes({ frequency, filtered, bits });
  const alias = frequency > 100 && contrast > 0.1;
  const end = 20 / 200;
  return <Lab caption="The upper strip is the light on the sensor, and the lower one is what 21 pixels store. Each dot is one pixel. Stripes above 100 cycles/mm have more than one change of direction between dots, so the dots describe wider stripes instead.">
    <PlotStage formula="light and stored pixels" status={alias ? `false stripes at ${apparent}` : contrast < 0.1 ? 'stripes removed first' : undefined} tone={alias ? 'danger' : 'success'}>
      <Drawing height={310} label={`Stripes of ${frequency} cycles per millimetre read 200 times per millimetre appear at ${apparent}. Contrast on the sensor is ${percent(contrast)}.`}>{width => { const [left, w] = [36, width - 50]; return <>
        <Mark x={left} y={18} anchor="start">light on the sensor</Mark><GreyStrip x={left} y={26} w={w} h={34} values={Array.from({ length: 300 }, (_, k) => light((k + 0.5) / 300 * end * 21 / 20))} /><rect x={left} y={26} width={w} height={34} fill="none" stroke={c.axis} />
        <Mark x={left} y={80} anchor="start">stored pixels</Mark><GreyStrip x={left} y={88} w={w} h={34} values={values} /><rect x={left} y={88} width={w} height={34} fill="none" stroke={c.axis} />
        <FigurePlot x={left} y={150} w={w} h={112} xDomain={[-0.0025, 0.1025]} yDomain={[-0.08, 1.08]} xTicks={[0, 0.05, 0.1]} yTicks={[0, 1]} xLabel="Position on the sensor (mm)">{(px, py) => <>
          <Curve points={samples(light, 0, end, 600)} px={px} py={py} tone={tone.signal} width={1.5} />{(alias || frequency <= 100) && <Curve points={samples(apparentLight, 0, end, 300)} px={px} py={py} tone={alias ? tone.unwanted : tone.result} width={2.6} dash="6 4" />}
          {values.map((value, n) => <circle key={n} cx={px(n / 200)} cy={py(value)} r="4.4" fill={c.ink} />)}</>}</FigurePlot></>; }}</Drawing></PlotStage>
    <Legend items={[['Light', tone.signal], ['Stripes seen in the pixels', alias ? tone.unwanted : tone.result, 'dashed'], ['Stored pixel', c.ink, 'marker']]} />
    <ControlGroup title="Scene and sensor">
      <Slider name="Stripes in the scene" value={frequency} min={10} max={190} step={10} format={lpmm} onChange={setFrequency} />
      <Segmented label="Levels" value={bits} options={[[1, '1 bit'], [2, '2 bits'], [8, '8 bits']]} onChange={setBits} />
      <ChipToggle label="Low-pass filter first" checked={filtered} onChange={setFiltered} />
    </ControlGroup>
    <Metrics items={[['Sample rate', '200 samples/mm'], ['Finest stripe that fits', '100 cycles/mm'], ['Stripes in the pixels', contrast < 0.1 ? 'too faint to see' : lpmm(apparent)], ['Contrast on the sensor', percent(contrast)], ['Step between levels', `${num(100 / (2 ** bits - 1), 1)}%`]]} />
  </Lab>;
}

export function MixLightLab() {
  const [first, setFirst] = useState(0);
  const [second, setSecond] = useState(255);
  const mix = mixCodes(first, second);
  const checker = Array.from({ length: 28 }, (_, r) => Array.from({ length: 28 }, (_, k) => (r + k) % 2 ? second : first));
  return <Lab caption="The board alternates the two pixels. From across the room it blurs into one grey, and that grey should match the square made by averaging light. Averaging the codes gives a darker square, and the gap grows as the two pixels move apart. For very similar pixels it is too small to show.">
    <StagePair>
      <PlotStage formula="mix the two pixels"><Drawing height={270} maxWidth={440} label={`Averaging light gives code ${mix.lightCode}. Averaging codes gives code ${mix.code}.`}>{width => { const size = Math.min(112, (width - 40) / 2); const x = [width / 2 - size - 8, width / 2 + 8]; const flat = (left, y, code, name, color) => <g><rect x={left} y={y} width={size} height={66} fill={`rgb(${code} ${code} ${code})`} stroke={color} strokeWidth="3" /><Mark x={left + size / 2} y={y + 84} color={color}>{name}</Mark><Mark x={left + size / 2} y={y + 102}>{`code ${code}`}</Mark></g>; return <><Picture x={width / 2 - 56} y={12} cell={4} rows={checker} /><Mark x={width / 2} y={142}>fine board of both pixels</Mark>{flat(x[0], 156, mix.lightCode, 'mean light', tone.reference)}{flat(x[1], 156, mix.code, 'mean code', tone.unwanted)}</>; }}</Drawing></PlotStage>
      <PlotStage formula="code to light"><Drawing height={270} maxWidth={440} label={`The mean light is ${num(mix.light, 3)}. The mean code shows ${num(mix.codeLight, 3)} of full light.`}>{width => <FigurePlot x={42} y={34} w={width - 60} h={184} xDomain={[0, 255]} yDomain={[0, 1]} xTicks={[0, 128, 255]} yTicks={[0, 0.5, 1]} xLabel="Display code" yLabel="Light">{(px, py) => <>
        <Curve points={samples(code => decodeSrgb(code / 255), 0, 255)} px={px} py={py} tone={tone.signal} width={2.8} /><path d={`M${px(first)} ${py(decodeSrgb(first / 255))}L${px(second)} ${py(decodeSrgb(second / 255))}`} stroke={c.muted} strokeWidth="1.6" strokeDasharray="4 4" />
        {[first, second].map((code, k) => <circle key={k} cx={px(code)} cy={py(decodeSrgb(code / 255))} r="5" fill={tone.signal} />)}<circle cx={px(mix.lightCode)} cy={py(mix.light)} r="6.5" fill={tone.reference} /><circle cx={px((first + second) / 2)} cy={py(mix.codeLight)} r="6.5" fill={tone.unwanted} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['The two pixels', tone.signal, 'marker'], ['Average the light', tone.reference, 'marker'], ['Average the codes', tone.unwanted, 'marker']]} />
    <ControlGroup title="Two sRGB pixels"><Slider name="First pixel" value={first} min={0} max={255} onChange={setFirst} /><Slider name="Second pixel" value={second} min={0} max={255} onChange={setSecond} /></ControlGroup>
    <Metrics items={[['Mean light', num(mix.light, 3)], ['Its display code', String(mix.lightCode)], ['Mean of the codes', String(mix.code)], ['Light that code gives', num(mix.codeLight, 3)]]} />
  </Lab>;
}

const codes = basin.flat();
export function HistogramLab() {
  const [gain, setGain] = useState(1.5);
  const [blackPoint, setBlackPoint] = useState(30);
  const { output, clippedLow, clippedHigh } = displayStretch(codes, gain, blackPoint);
  const picture = mapImage(basin, (_, row, col) => output[row * basin[0].length + col]);
  const [before, after] = [histogram(codes), histogram(output)];
  const bars = (counts, color) => width => <FigurePlot x={40} y={30} w={width - 54} h={104} xDomain={[0, 256]} yDomain={[0, 390]} xTicks={[0, 128, 255]} yTicks={[0, 150, 300]} yLabel="Pixels">{(px, py) => counts.map((count, k) => count > 0 && <rect key={k} x={px(16 * k) + 0.5} width={px(16) - px(0) - 1} y={py(count)} height={py(0) - py(count)} fill={color} fillOpacity=".55" stroke={color} />)}</FigurePlot>;
  const image = rows => width => { const { cell, left } = fitCells(width, 24, 14); return <Picture x={left} y={6} cell={cell} rows={rows} />; };
  return <Lab caption="Every pixel follows the line on its way from the stored code to the display code. Where the line is flat at the top or bottom, different stored codes become the same display code. The stored picture itself never changes.">
    <StagePair>
      <PlotStage formula="stored picture"><Drawing height={width => 16 * fitCells(width, 24, 14).cell + 12} maxWidth={440} label="The stored basin picture.">{image(basin)}</Drawing><Drawing height={164} maxWidth={440} label="Histogram of the stored codes.">{bars(before, tone.signal)}</Drawing></PlotStage>
      <PlotStage formula="stretched copy" status={clippedHigh + clippedLow ? `${clippedHigh + clippedLow} clipped` : undefined} tone="danger"><Drawing height={width => 16 * fitCells(width, 24, 14).cell + 12} maxWidth={440} label="The stretched display copy.">{image(picture)}</Drawing><Drawing height={164} maxWidth={440} label="Histogram of the display codes.">{bars(after, tone.result)}</Drawing></PlotStage>
    </StagePair>
    <PlotStage formula="the stretch"><Drawing height={220} maxWidth={440} label={`Display code is ${num(gain)} times the stored code minus ${blackPoint}, held between 0 and 255.`}>{width => <FigurePlot x={44} y={30} w={width - 58} h={140} xDomain={[0, 255]} yDomain={[-8, 270]} xTicks={[0, 128, 255]} yTicks={[0, 128, 255]} xLabel="Stored code" yLabel="Display code">{(px, py) => <><Curve points={samples(code => displayStretch([code], gain, blackPoint).output[0], 0, 255, 255)} px={px} py={py} tone={tone.result} width={3} />{blackPoint > 0 && gain > 0 && <path d={`M${px(blackPoint)} ${py(-8)}V${py(270)}`} stroke={tone.limit} strokeWidth="1.8" strokeDasharray="5 4" />}</>}</FigurePlot>}</Drawing></PlotStage>
    <Legend items={[['Stored codes', tone.signal], ['Display codes', tone.result], ['Black point', tone.limit, 'dashed']]} />
    <ControlGroup title="Display only"><Slider name="Display gain" value={gain} min={0} max={4} step={0.1} format={value => `× ${num(value, 1)}`} onChange={setGain} /><Slider name="Black point" value={blackPoint} min={0} max={255} onChange={setBlackPoint} /></ControlGroup>
    <Metrics items={[['Pixels in each histogram', String(codes.length)], ['Pushed below 0', String(clippedLow)], ['Pushed above 255', String(clippedHigh)], ['Codes in use', `${new Set(codes).size} stored, ${new Set(output).size} displayed`]]} />
  </Lab>;
}

export function NoiseLab() {
  const [kind, setKind] = useState('gaussian');
  const [strength, setStrength] = useState(16);
  const [frames, setFrames] = useState(1);
  const [stripe, setStripe] = useState(false);
  const shots = Array.from({ length: frames }, (_, k) => corruptedPatch(kind, strength, 142 + k).image);
  const image = mapImage(shots[0], (_, row, col) => shots.reduce((sum, shot) => sum + shot[row][col], 0) / frames + (stripe && col === 10 ? 30 : 0));
  const values = image.flat().sort((a, b) => a - b);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const rms = Math.sqrt(values.reduce((sum, value) => sum + (value - 128) ** 2, 0) / values.length);
  const counts = histogram(values.map(value => Math.min(255, value)));
  return <Lab caption="Without noise every pixel would be 128. Averaging more photographs pulls the random part back towards that value. The fixed column is the same in every photograph, so it stays.">
    <StagePair>
      <PlotStage formula={frames > 1 ? `mean of ${frames} photographs` : 'one photograph'}><Drawing height={width => 12 * fitCells(width, 16, 22).cell + 12} maxWidth={440} label={`Noisy patch of 16 by 12 pixels with mean ${num(mean, 1)}.`}>{width => { const { cell, left } = fitCells(width, 16, 22); return <Picture x={left} y={6} cell={cell} rows={image} />; }}</Drawing></PlotStage>
      <PlotStage formula="how often each code occurs"><Drawing height={270} maxWidth={440} label={`Histogram with median ${num((values[95] + values[96]) / 2, 1)}.`}>{width => <FigurePlot x={44} y={34} w={width - 58} h={184} xDomain={[0, 256]} yDomain={[0, 200]} xTicks={[0, 128, 255]} yTicks={[0, 100, 192]} xLabel="Code" yLabel="Pixels">{(px, py) => <>{counts.map((count, k) => count > 0 && <rect key={k} x={px(16 * k) + 0.5} width={px(16) - px(0) - 1} y={py(count)} height={py(0) - py(count)} fill={tone.signal} fillOpacity=".55" stroke={tone.signal} />)}<path d={`M${px(128)} ${py(0)}V${py(200)}`} stroke={tone.reference} strokeWidth="2.4" strokeDasharray="6 4" /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Pixels', tone.signal], ['True code, 128', tone.reference, 'dashed']]} />
    <ControlGroup title="Noise">
      <Segmented label="Kind" value={kind} options={[['gaussian', 'Gaussian'], ['impulse', 'impulses']]} onChange={setKind} />
      <Slider name={kind === 'gaussian' ? 'Gaussian standard deviation' : 'Impulse probability'} value={strength} min={0} max={50} format={value => kind === 'gaussian' ? `${value} codes` : `${value}%`} onChange={setStrength} />
      <Slider name="Photographs averaged" value={frames} min={1} max={16} onChange={setFrames} />
      <ChipToggle label="One fixed bright column" checked={stripe} onChange={setStripe} />
    </ControlGroup>
    <Metrics items={[['Mean', `${num(mean, 1)} codes`], ['Median', `${num((values[95] + values[96]) / 2, 1)} codes`], ['Root-mean-square error', `${num(rms, 1)} codes`]]} />
  </Lab>;
}

const large = toCodes(capture(48, 32));
const places = { post: [40, 8], plants: [16, 16], water: [0, 8] };
export function BlockCodingLab() {
  const [step, setStep] = useState(20);
  const [place, setPlace] = useState('post');
  const { output, kept } = codeImage(large, step);
  const [left0, top0] = places[place];
  const cut = image => image.slice(top0, top0 + 8).map(row => row.slice(left0, left0 + 8));
  const flips = large.flat().filter((value, k) => (value > 100) !== (output.flat()[k] > 100)).length;
  const worst = Math.max(...large.flat().map((value, k) => Math.abs(value - output.flat()[k])));
  const stage = (image, block, name) => width => { const { cell, left } = fitCells(width, 48, 8); const small = Math.min(15, (width - 40) / 8); const y = 32 * cell + 34; return <><Picture x={left} y={6} cell={cell} rows={image} /><CellMark x={left} y={6} cell={cell} row={top0} col={left0} rows={8} cols={8} tone={tone.result} /><Mark x={width / 2} y={y - 8}>{name}</Mark><Picture x={width / 2 - 4 * small} y={y} cell={small} rows={block} /></>; };
  const height = width => 32 * fitCells(width, 48, 8).cell + 164;
  return <Lab caption="Each 8 × 8 block is stored as a few rounded waves. A larger rounding step leaves fewer numbers to store and a larger error. The outlined block is enlarged below each picture.">
    <StagePair>
      <PlotStage formula="before coding"><Drawing height={height} maxWidth={440} label="Original picture of the basin with one enlarged block.">{stage(large, cut(large), 'original block')}</Drawing></PlotStage>
      <PlotStage formula="after decoding"><Drawing height={height} maxWidth={440} label={`Decoded picture. ${kept} of 1536 numbers are not zero and the largest error is ${worst} codes.`}>{stage(output, cut(output), 'decoded block')}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Enlarged block', tone.result]]} />
    <ControlGroup title="Coding"><Slider name="Rounding step" value={step} min={2} max={80} step={2} format={value => `${value} codes`} onChange={setStep} /><Segmented label="Enlarge" value={place} options={[['post', 'post'], ['plants', 'plants'], ['water', 'water']]} onChange={setPlace} /></ControlGroup>
    <Metrics items={[['Numbers that are not zero', `${kept} of 1,536`], ['Largest pixel error', `${worst} codes`], ['Pixels that cross a cutoff of 100', String(flips)]]} />
  </Lab>;
}
