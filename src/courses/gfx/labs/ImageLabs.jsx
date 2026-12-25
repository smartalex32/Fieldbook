import React, { useState } from 'react';
import { decodeSrgb, edge, encodeSrgb, mix, steps } from './scene.js';
import { apparentFrequency, contrastLeft, coverPixels, edgeValues, inkLines, sampledStripes, samplePlaces, stripeAt, stripeVerdict } from './sampling.js';
import { Dot, PixelGrid, Render, Shape, Text, tone } from '../parts.jsx';
import { Bench, c, ControlGroup, Curve, Drawing, FigurePlot, Legend, Playback, PlotStage, samples, Segmented, Slider, usePlayhead } from './bench.jsx';

const pixels = 24;
export function StripeLab() {
  const [frequency, setFrequency] = useState(0.9);
  const [count, setCount] = useState(1);
  const clock = usePlayhead({ duration: 2, rate: 0.25, step: 0.125 });
  const row = sampledStripes({ frequency, count, shift: clock.time, pixels });
  const shown = apparentFrequency(frequency);
  const left = contrastLeft(frequency, count);
  const { kind, contrast, text } = stripeVerdict({ frequency, count, shift: clock.time, pixels });
  const wrong = kind === 'false' || kind === 'even';
  const percent = value => `${Math.round(100 * value)}%`;
  const grey = value => [value, value, value];
  return <Bench live={clock.playing ? 'off' : 'polite'} caption="The stripes change smoothly from black to white, and brightness is mixed as light. The samples are spread evenly inside each pixel. Real renderers use other patterns and may weight the samples."
    items={[['Real stripes', `${frequency.toFixed(2)} per pixel`], ['Stripes in the picture', kind === 'even' ? 'none' : `${shown.toFixed(2)} per pixel`], ['Contrast kept by averaging', percent(left)], ['Contrast of these pixels', percent(contrast)]]}
    result={text}>
    <PlotStage formula="Real stripes, and the pixels below" status={{ real: 'faithful', limit: 'at the limit', false: 'false stripes', even: 'stripes gone', averaged: 'averaged' }[kind]} tone={wrong ? 'danger' : kind === 'limit' ? 'signal' : 'success'}>
      <Drawing height={300} label={`Stripes at ${frequency.toFixed(2)} per pixel, sampled ${count === 1 ? 'once' : `${count} times`} in each of ${pixels} pixels. The picture shows ${kind === 'even' ? 'no stripes' : `${shown.toFixed(2)} stripes per pixel`} with ${percent(contrast)} contrast.`}>
        {width => {
          const cell = (width - 24) / pixels;
          const zoom = (width - 24) / 6;
          const fine = 12 * pixels;
          return <>
            <Text x={12} y={18} anchor="start">real stripes</Text>
            <g transform={`translate(0 26) scale(1 ${(36 / (cell / 12)).toFixed(3)}) translate(0 -26)`}><Render x={12} y={26} cell={cell / 12} frame={null} rows={[Array.from({ length: fine }, (_, k) => grey(Math.round(stripeAt(frequency, (k + 0.5) / 12 + clock.time) * 24) / 24))]} /></g>
            <Text x={12} y={86} anchor="start">what the pixels store</Text>
            {row.map((value, k) => <rect key={k} x={12 + k * cell} y="94" width={cell + 0.4} height="36" fill={`rgb(${Array(3).fill(Math.round(255 * encodeSrgb(value))).join(' ')})`} />)}
            <rect x="12" y="94" width={width - 24} height="36" fill="none" stroke={c.axis} />
            <Text x={12} y={160} anchor="start">the first six pixels, with their samples</Text>
            {Array.from({ length: 7 }, (_, k) => <path key={k} d={`M${12 + k * zoom} 176V280`} stroke={c.grid} strokeWidth="1.4" />)}
            <path d={'M' + samples(x => stripeAt(frequency, x + clock.time), 0, 6, 360).map(([x, value]) => `${(12 + x * zoom).toFixed(1)} ${(272 - value * 86).toFixed(1)}`).join('L')} fill="none" stroke={tone.rest} strokeWidth="2" />
            {Array.from({ length: 6 * count }, (_, k) => { const x = (k + 0.5) / count; return <Dot key={k} x={12 + x * zoom} y={272 - stripeAt(frequency, x + clock.time) * 86} r={count > 4 ? 3 : 4.5} />; })}
            {row.slice(0, 6).map((value, k) => <path key={k} d={`M${16 + k * zoom} ${272 - value * 86}h${zoom - 8}`} stroke={wrong ? tone.bad : tone.good} strokeWidth="4" />)}
          </>;
        }}
      </Drawing>
      <Playback clock={clock} stepLabel="Move the stripes" readout={`moved by ${clock.time.toFixed(2)} pixels`} />
    </PlotStage>
    <Legend items={[['Real brightness', tone.rest], ['Sample', tone.shape, 'dot'], ['Stored in the pixel', wrong ? tone.bad : tone.good]]} />
    <ControlGroup title="Stripes and samples">
      <Slider name="Stripes per pixel" min={0.05} max={1.5} step={0.05} value={frequency} format={value => value.toFixed(2)} onChange={setFrequency} />
      <Segmented label="Samples in each pixel" value={count} onChange={setCount} options={[1, 2, 4, 8].map(value => [value, String(value)])} />
    </ControlGroup>
  </Bench>;
}

const swatch = rgb => `rgb(${rgb.map(value => Math.round(255 * encodeSrgb(value))).join(' ')})`;
const papers = { black: [0, 0, 0], red: [0.9, 0.05, 0.03], blue: [0.03, 0.09, 0.65] };
const inks = { white: [1, 1, 1], green: [0.05, 0.6, 0.12], yellow: [0.9, 0.68, 0.04] };
export function BlendLab() {
  const [cover, setCover] = useState(50);
  const [ink, setInk] = useState('white');
  const [paper, setPaper] = useState('black');
  const share = cover / 100;
  const right = mix(papers[paper], inks[ink], share);
  const wrong = mix(papers[paper].map(encodeSrgb), inks[ink].map(encodeSrgb), share).map(decodeSrgb);
  const light = rgb => 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  const gap = Math.round(100 * (1 - light(wrong) / light(right) || 0));
  const channel = [0, 1, 2].reduce((best, k) => Math.abs(right[k] - wrong[k]) > Math.abs(right[best] - wrong[best]) ? k : best, 1);
  const names = ['red', 'green', 'blue'];
  return <Bench caption="All colours are sRGB colours. The pattern in the middle is made of thin lines, each a whole number of screen pixels high. The two colours have the chosen shares, so the average light is the correct answer. From far enough away the lines melt together."
    items={[['Correct light', right[channel].toFixed(3)], ['After mixing stored numbers', wrong[channel].toFixed(3)], ['Channel compared', names[channel]], ['Light missing', `${Math.max(0, gap)}%`]]}
    result={cover === 0 || cover === 100 ? 'Only one of the colours is present, so there is nothing to mix and both ways agree.' : `Mixing the stored numbers gives ${gap}% less light than the two colours really send out.`}>
    <PlotStage formula="Two colours in one pixel" status={cover === 0 || cover === 100 ? 'no mixing' : `${gap}% too dark`} tone={gap > 3 ? 'danger' : 'success'}>
      <Drawing height={318} label={`${cover}% ${ink} over ${paper}. The ${names[channel]} channel holds ${right[channel].toFixed(3)} when light is mixed and ${wrong[channel].toFixed(3)} when stored numbers are mixed.`}>
        {width => {
          const w = Math.min(560, width) - 24;
          const third = w / 3;
          // Lines of whole device pixels. The browser would mix a partly covered pixel in stored numbers, which is the error shown here.
          const density = globalThis.devicePixelRatio || 1;
          const line = Math.max(1, Math.round(density)) / density;
          const count = 20 * Math.max(1, Math.round(4 / line));
          const tall = count * line;
          return <>
            <g shapeRendering="crispEdges"><rect x={12 + third} y="24" width={third} height={tall} fill={swatch(papers[paper])} />{inkLines(share, count).map(k => <rect key={k} x={12 + third} y={24 + k * line} width={third} height={line} fill={swatch(inks[ink])} />)}</g>
            <rect x="12" y="24" width={third} height={tall} fill={swatch(right)} /><rect x={12 + 2 * third} y="24" width={third} height={tall} fill={swatch(wrong)} />
            <Text x={12 + third / 2} y={16} tone={tone.good}>light mixed</Text><Text x={12 + 1.5 * third} y={24 + tall + 18}>real mixture</Text><Text x={12 + 2.5 * third} y={16} tone={tone.bad}>numbers mixed</Text>
            <FigurePlot x={48} y={168} w={w - 44} h={102} xDomain={[0, 100]} yDomain={[0, 1]} xTicks={[[0, '0%'], [50, '50%'], [100, '100%']]} yTicks={[0, 0.5, 1]} xLabel={`Covered by ${ink}`} yLabel={`Light in the ${names[channel]} channel`}>{(px, py) => { const line = stored => steps(50).map(t => [100 * t, stored ? decodeSrgb(encodeSrgb(papers[paper][channel]) * (1 - t) + encodeSrgb(inks[ink][channel]) * t) : papers[paper][channel] * (1 - t) + inks[ink][channel] * t]); return <>
              <Curve points={line(false)} px={px} py={py} tone={tone.good} width={3} /><Curve points={line(true)} px={px} py={py} tone={tone.bad} width={3} dash="6 5" />
              <path d={`M${px(cover)} ${py(right[channel])}V${py(wrong[channel])}`} stroke={c.axis} strokeWidth="2" /><Dot x={px(cover)} y={py(right[channel])} r={6} tone={tone.good} /><Dot x={px(cover)} y={py(wrong[channel])} r={6} tone={tone.bad} open /></>; }}</FigurePlot>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Mixed as light', tone.good], ['Mixed as stored numbers', tone.bad, 'dashed']]} />
    <ControlGroup title="The two colours">
      <Slider name="Covered by the upper colour" min={0} max={100} step={5} value={cover} format={value => value + '%'} onChange={setCover} />
      <Segmented label="Upper colour" value={ink} onChange={setInk} options={[['white', 'White'], ['green', 'Green'], ['yellow', 'Yellow']]} />
      <Segmented label="Lower colour" value={paper} onChange={setPaper} options={[['black', 'Black'], ['red', 'Red'], ['blue', 'Blue']]} />
    </ControlGroup>
  </Bench>;
}

const [columns, rows] = [14, 10];
export function EdgeLab() {
  const [x, setX] = useState(6);
  const [y, setY] = useState(1);
  const [column, setColumn] = useState(6);
  const [row, setRow] = useState(5);
  const [count, setCount] = useState(1);
  const triangle = [[1.3, 8.8], [12.6, 7.2], [x, y]];
  const flat = Math.abs(edge(...triangle)) < 1e-9;
  const cover = coverPixels({ triangle, columns, rows, count });
  const p = [column + 0.5, row + 0.5];
  const values = edgeValues(triangle, p);
  const inside = !flat && values.every(value => value >= 0);
  const filled = cover.flat().reduce((sum, value) => sum + value, 0);
  const signed = value => (value < 0 ? '−' : '+') + Math.abs(value).toFixed(1);
  const names = ['AB', 'BC', 'CA'];
  const outside = names.filter((_, k) => values[k] < 0);
  return <Bench caption="Each number is twice the area of the triangle between one edge and the centre of the chosen pixel, in square pixels. Its sign tells the side. Samples exactly on an edge count as inside here, while real hardware gives a shared edge to one triangle."
    items={[['Edges AB, BC, CA', values.map(signed).join(', ')], ['Filled area', `${filled.toFixed(filled % 1 ? 2 : 0)} ${filled === 1 ? 'pixel' : 'pixels'}`], ['True area', `${(Math.abs(edge(...triangle)) / 2).toFixed(1)} pixels`]]}
    result={flat ? 'The three corners lie on one line. A triangle without area covers no samples.' : inside ? 'All three numbers are positive or zero, so the centre of this pixel is inside.' : `The number for ${outside.join(' and ')} is negative, so the centre of this pixel lies outside.`}>
    <PlotStage formula="Three edge tests for each pixel" status={inside ? 'inside' : 'outside'} tone={inside ? 'success' : 'signal'}>
      <Drawing height={width => Math.min(40, (width - 24) / columns) * rows + 24} maxWidth={600} label={`Triangle over a grid of ${columns} by ${rows} pixels. The centre of the pixel in column ${column + 1}, row ${row + 1} is ${inside ? 'inside' : 'outside'}.`}>
        {width => {
          const cell = Math.min(40, (width - 24) / columns);
          const left = (width - columns * cell) / 2;
          const at = ([a, b]) => [left + a * cell, 12 + b * cell];
          const nearest = triangle.map((from, k) => { const to = triangle[(k + 1) % 3]; const t = Math.min(1, Math.max(0, ((p[0] - from[0]) * (to[0] - from[0]) + (p[1] - from[1]) * (to[1] - from[1])) / ((to[0] - from[0]) ** 2 + (to[1] - from[1]) ** 2))); return [from[0] + t * (to[0] - from[0]), from[1] + t * (to[1] - from[1])]; });
          return <>
            {cover.flatMap((line, r) => line.map((value, k) => value > 0 && <rect key={r + '-' + k} x={at([k, 0])[0]} y={at([0, r])[1]} width={cell} height={cell} fill={tone.good} fillOpacity={0.5 * value} />))}
            <PixelGrid x={left} y={12} cell={cell} columns={columns} rows={rows} /><Shape points={triangle.map(at)} opacity={0} width={2.6} />
            {cover.flatMap((line, r) => line.flatMap((_, k) => samplePlaces(count).map(([a, b]) => { const hit = !flat && edgeValues(triangle, [k + a, r + b]).every(value => value >= 0); return <circle key={r + '-' + k + '-' + a} cx={at([k + a, 0])[0]} cy={at([0, r + b])[1]} r={count === 1 ? 2 : 1.6} fill={hit ? c.ink : tone.rest} fillOpacity={hit ? 1 : 0.6} />; })))}
            <rect x={at([column, 0])[0]} y={at([0, row])[1]} width={cell} height={cell} fill="none" stroke={tone.view} strokeWidth="3" />
            {nearest.map((q, k) => <path key={k} d={`M${at(p).join(' ')}L${at(q).join(' ')}`} stroke={values[k] >= 0 ? tone.good : tone.bad} strokeWidth="2.4" strokeDasharray={values[k] >= 0 ? undefined : '4 3'} />)}
            {triangle.map((q, k) => <g key={k}><Dot x={at(q)[0]} y={at(q)[1]} r={5} /><Text x={at(q)[0] + [0, 0, y > 5 ? 0 : 14][k]} y={at(q)[1] + [18, 18, y > 5 ? -11 : 5][k]} tone={tone.shape} size={14}>{'ABC'[k]}</Text></g>)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Filled', tone.good, 'band'], ['Chosen pixel', tone.view], ['To an edge it is inside of', tone.good], ['To an edge it is outside of', tone.bad, 'dashed']]} />
    <ControlGroup title="Triangle">
      <Slider name="Corner C across" min={0.5} max={13.5} step={0.5} value={x} format={value => value.toFixed(1)} onChange={setX} />
      <Slider name="Corner C down" min={0.5} max={9.5} step={0.5} value={y} format={value => value.toFixed(1)} onChange={setY} />
      <Segmented label="Samples in each pixel" value={count} onChange={setCount} options={[[1, '1, in the centre'], [4, '4']]} />
    </ControlGroup>
    <ControlGroup title="Chosen pixel">
      <Slider name="Column" min={0} max={columns - 1} value={column} format={value => String(value + 1)} onChange={setColumn} />
      <Slider name="Row" min={0} max={rows - 1} value={row} format={value => String(value + 1)} onChange={setRow} />
    </ControlGroup>
  </Bench>;
}
