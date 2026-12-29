import React from 'react';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { contourSegments, fieldGrid, palettes } from '../labs/fields.js';
import { createCamera, decodeSrgb } from '../labs/scene.js';
import { ridge } from '../labs/terrain.js';
import { Dot, Head, Line, Ray, Render, Shape, Text, tone } from '../parts.jsx';

const path = points => 'M' + points.map(p => p.map(value => value.toFixed(1)).join(' ')).join('L');

export function paletteColour(name, share) {
  const table = palettes[name];
  const place = Math.min(1, Math.max(0, share)) * (table.length - 1);
  const k = Math.min(table.length - 2, Math.floor(place));
  return table[k].map((value, channel) => value + (place - k) * (table[k + 1][channel] - value));
}
/** Lightness L* from 0 (black) to 100 (white). */
export function lightness(rgb) {
  const [r, g, b] = rgb.map(value => decodeSrgb(value / 255));
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
}
const css = (name, levels = 24) => share => `rgb(${paletteColour(name, Math.round(share * levels) / levels).map(Math.round).join(' ')})`;

const corners = [19, 23, 22, 18];
const inside = (x, y) => corners[0] * (1 - x) * (1 - y) + corners[1] * x * (1 - y) + corners[2] * x * y + corners[3] * (1 - x) * y;
function CellCrossing() {
  const [x, y, side] = [58, 34, 126];
  const [top, base] = [(21 - 19) / (23 - 19), (21 - 18) / (22 - 18)];
  const rows = Array.from({ length: 14 }, (_, r) => Array.from({ length: 14 }, (_, k) => (inside((k + 0.5) / 14, (r + 0.5) / 14) - 17) / 7));
  return <><Render x={x} y={y} cell={side / 14} rows={rows} css={css('viridis')} />
    <Line from={[x + top * side, y]} to={[x + base * side, y + side]} tone={c.plot} width={7} /><Line from={[x + top * side, y]} to={[x + base * side, y + side]} tone={c.ink} width={3} />
    <Dot x={x + top * side} y={y} r={6} tone={tone.view} /><Dot x={x + base * side} y={y + side} r={6} tone={tone.view} />
    <Text x={x - 24} y={y + 6}>19 °C</Text><Text x={x + side + 24} y={y + 6}>23 °C</Text><Text x={x + side + 24} y={y + side + 4}>22 °C</Text><Text x={x - 24} y={y + side + 4}>18 °C</Text>
    <Text x={x + top * side} y={y - 14} tone={tone.view}>halfway</Text><Text x={x + base * side - 6} y={y + side + 24} tone={tone.view}>three quarters</Text>
    <Text x={244} y={76} anchor="start">The line joins the two</Text><Text x={244} y={94} anchor="start">places where the edge</Text><Text x={244} y={112} anchor="start">passes 21 °C.</Text></>;
}

function GridSpacing() {
  return <>{[[6, 'grid of 6 × 6'], [12, '12 × 12'], [48, '48 × 48']].map(([count, name], index) => { const side = 118; const left = 10 + index * 131; const segments = contourSegments(fieldGrid('temperature', count), 22); return <g key={count}>
    <rect x={left} y="10" width={side} height={side} fill="none" stroke={c.axis} />{count < 20 && Array.from({ length: count * count }, (_, k) => <circle key={k} cx={left + (k % count) * side / (count - 1)} cy={10 + Math.floor(k / count) * side / (count - 1)} r="1.5" fill={tone.rest} />)}
    <path d={segments.map(points => path(points.map(([x, y]) => [left + x * side / (count - 1), 10 + y * side / (count - 1)]))).join('')} fill="none" stroke={tone.shape} strokeWidth="2.6" strokeLinecap="round" /><Text x={left + side / 2} y={150}>{name}</Text></g>; })}</>;
}

function CubeCut() {
  const at = ([x, y, z]) => [46 + x * 92 + z * 44, 146 - y * 92 - z * 32];
  const p = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
  const values = [26, 18, 16, 19, 17, 15, 14, 16];
  const cut = [1, 3, 4].map(k => { const t = (21 - values[0]) / (values[k] - values[0]); return p[0].map((value, axis) => value + t * (p[k][axis] - value)); });
  return <>{[[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].map(([a, b]) => { const back = [a, b].includes(4); return <Line key={a + '-' + b} from={at(p[a])} to={at(p[b])} width={back ? 1.3 : 2} dash={back ? '4 4' : undefined} />; })}
    <Shape points={cut.map(at)} tone={tone.shape} opacity={0.5} />{cut.map((point, k) => <Dot key={k} x={at(point)[0]} y={at(point)[1]} r={4.5} tone={tone.view} />)}
    {p.map((point, k) => <Dot key={k} x={at(point)[0]} y={at(point)[1]} r={6} tone={values[k] >= 21 ? tone.good : tone.rest} open={values[k] < 21} />)}
    <Text x={30} y={166} tone={tone.good}>26 °C</Text><Text x={150} y={166}>18 °C</Text><Text x={24} y={46}>19 °C</Text>
    <Text x={228} y={58} anchor="start" tone={tone.good}>one corner above 21 °C</Text><Text x={228} y={92} anchor="start" tone={tone.view}>three crossings</Text><Text x={228} y={126} anchor="start" tone={tone.shape}>one triangle of surface</Text></>;
}

const swirl = ([x, y]) => [-y, x];
export function trace(start, step, total, method = 'euler') {
  const line = [start];
  for (let k = 0; k < Math.round(total / step); k += 1) {
    const p = line.at(-1);
    const first = swirl(p);
    const v = method === 'euler' ? first : swirl(p.map((value, axis) => value + step / 2 * first[axis]));
    line.push(p.map((value, axis) => value + step * v[axis]));
  }
  return line;
}
function StreamSteps() {
  const drawing = (cx, step, colour, name) => { const at = ([x, y]) => [cx + x * 42, 92 - y * 42]; const line = trace([1, 0], step, 6); return <g key={cx}>
    {[-1.5, -0.5, 0.5, 1.5].flatMap(x => [-1.5, -0.5, 0.5, 1.5].map(y => { const v = swirl([x, y]); const [a, b] = [at([x - v[0] * 0.13, y - v[1] * 0.13]), at([x + v[0] * 0.13, y + v[1] * 0.13])]; return <Ray key={x + ' ' + y} from={a} to={b} tone={tone.rest} width={1.4} />; }))}
    <circle cx={cx} cy="92" r="42" fill="none" stroke={c.axis} strokeWidth="1.4" strokeDasharray="4 4" /><path d={path(line.map(at))} fill="none" stroke={colour} strokeWidth="2.8" />{step > 0.2 && line.map((p, k) => <Dot key={k} x={at(p)[0]} y={at(p)[1]} r={3.4} tone={colour} />)}
    <Text x={cx} y={202} tone={colour}>{name}</Text></g>; };
  return <>{drawing(100, 0.3, tone.bad, 'steps of 0.3 s')}{drawing(300, 0.01, tone.good, 'steps of 0.01 s')}</>;
}

function FogSteps() {
  const left = metres => Math.exp(-0.2 * metres);
  return <FigurePlot x={48} y={28} w={330} h={128} xDomain={[0, 10]} yDomain={[0, 1]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[[0, '0'], [0.5, '50%'], [1, '100%']]} xLabel="Distance through the fog (m)" yLabel="Light still in the beam">{(px, py) => <>
    {[0, 1, 2, 3, 4].map(k => <rect key={k} x={px(2 * k)} y={py(left(2 * k))} width={px(2) - px(0)} height={py(0) - py(left(2 * k))} fill={tone.light} fillOpacity=".25" stroke={tone.light} strokeWidth="1" />)}
    <Curve points={samples(left, 0, 10)} px={px} py={py} tone={tone.shape} width={3} />{[1, 2, 3, 4, 5].map(k => <Dot key={k} x={px(2 * k)} y={py(left(2 * k))} r={5} />)}
    <Text x={px(3)} y={py(0.86)} anchor="start">Every 2 m step keeps {Math.round(100 * left(2))}% of the light</Text><Text x={px(3)} y={py(0.72)} anchor="start">that entered it.</Text></>}</FigurePlot>;
}

const land = (x, z) => 0.2 * ridge(x * 0.62 + 0.8) + 0.3 * Math.cos(z * 0.8 + x * 0.5) + 0.08 * Math.sin(2.8 * x + 1.7 * z);
function TerrainTiles() {
  const camera = createCamera({ eye: [0, 3.8, 7.6], target: [0, -0.2, 0], fov: 38, aspect: 384 / 176, near: 0.1, far: 50 });
  const at = (x, z) => camera.toPixel([x, land(x, z), z], 384, 176).slice(0, 2).map((value, axis) => value + [8, 8][axis]);
  const tiles = [[-9, -5, 1.6, tone.good], [-5, -1, 0.8, tone.shape], [-1, 3, 0.4, tone.view]];
  const wide = 4.8;
  return <><defs><clipPath id="gfx-terrain-tiles"><rect width="400" height="192" /></clipPath></defs><g clipPath="url(#gfx-terrain-tiles)">{tiles.map(([from, to, step, colour]) => <g key={from} fill="none" stroke={colour} strokeWidth="1.2">
    {Array.from({ length: Math.round((to - from) / step) + 1 }, (_, k) => from + k * step).map(z => <path key={'z' + z} d={path(Array.from({ length: Math.round(2 * wide / step) + 1 }, (_, k) => at(-wide + k * step, z)))} />)}
    {Array.from({ length: Math.round(2 * wide / step) + 1 }, (_, k) => -wide + k * step).map(x => <path key={'x' + x} d={path(Array.from({ length: Math.round((to - from) / step) + 1 }, (_, k) => at(x, from + k * step)))} />)}</g>)}</g></>;
}

function FloatSteps() {
  const x = value => 200 + value * 340;
  const points = [-0.32, -0.3, -0.06, 0.04, 0.2, 0.22];
  const nearest = value => Math.round(value * 4) / 4;
  return <><Text x={8} y={20} anchor="start">Six points near easting 4,000,000 m</Text>
    <path d="M14 58H386M14 122H386" stroke={c.axis} strokeWidth="1.6" />{[-0.5, -0.25, 0, 0.25, 0.5].map(value => <g key={value}><path d={`M${x(value)} 114v16`} stroke={tone.bad} strokeWidth="2" /><Text x={x(value)} y={150} tone={c.muted}>{value > 0 ? '+' : ''}{String(value).replace('-', '−')}</Text></g>)}
    {points.map(value => <g key={value}><Ray from={[x(value), 65]} to={[x(nearest(value)), 114]} tone={tone.rest} width={1.4} /><Dot x={x(value)} y={58} r={5} tone={tone.good} /></g>)}{[...new Set(points.map(nearest))].map(value => <Dot key={value} x={x(value)} y={122} r={6} tone={tone.bad} />)}
    <Text x={8} y={44} anchor="start" tone={tone.good}>true places</Text><Text x={8} y={174} anchor="start" tone={tone.bad}>stored in 32 bits: only every 0.25 m is possible</Text></>;
}

function TileCrack() {
  const at = ([x, y]) => [200 + x * 30, 72 - y * 40];
  const wave = z => 0.62 * Math.sin(z * 1.3 + 0.5) + 0.3 * Math.sin(z * 2.9);
  const fine = samples(wave, -6, 6, 24);
  const coarse = samples(wave, -6, 6, 6);
  return <><path d={path(fine.map(at)) + 'L' + [...coarse].reverse().map(p => at(p).map(value => value.toFixed(1)).join(' ')).join('L') + 'Z'} fill={tone.bad} fillOpacity=".4" fillRule="evenodd" stroke="none" />
    <path d={path(fine.map(at))} fill="none" stroke={tone.shape} strokeWidth="2.6" /><path d={path(coarse.map(at))} fill="none" stroke={tone.view} strokeWidth="2.6" strokeDasharray="7 4" />{coarse.map(p => <Dot key={p[0]} x={at(p)[0]} y={at(p)[1]} r={4.5} tone={tone.view} />)}
    <Text x={8} y={142} anchor="start"><tspan fill={tone.shape}>edge of the fine tile</tspan>, <tspan fill={tone.view}>edge of the coarse tile</tspan></Text><Text x={8} y={162} anchor="start" tone={tone.bad}>red: holes that show the background</Text></>;
}

function PaletteLight() {
  const plot = (x, name, title, colour) => <g key={name}><Head x={x} y={18} tone={colour}>{title}</Head><Render x={x} y={28} cell={6.4} rows={Array.from({ length: 3 }, () => Array.from({ length: 27 }, (_, k) => k / 26))} css={css(name, 26)} frame={null} />
    <path d={`M${x} 62V142H${x + 172.8}`} fill="none" stroke={c.axis} strokeWidth="1.4" /><path d={path(samples(share => lightness(paletteColour(name, share)), 0, 1, 80).map(([share, light]) => [x + share * 172.8, 142 - light * 0.76]))} fill="none" stroke={colour} strokeWidth="3" /><Text x={x} y={162} anchor="start" tone={c.muted}>low value</Text><Text x={x + 173} y={162} anchor="end" tone={c.muted}>high value</Text></g>;
  return <>{plot(12, 'viridis', 'Viridis: steadily lighter', tone.good)}{plot(214, 'jet', 'Jet: light in the middle', tone.bad)}</>;
}

function IntervalLimit() {
  const x = value => 88 + value * 6.4;
  return <><path d={`M${x(25)} 14V136`} stroke={tone.view} strokeWidth="2.2" strokeDasharray="6 4" /><Text x={x(25)} y={194} tone={tone.view}>study limit: 25</Text>
    {[['tower A', 14, 8, 19, 'below'], ['tower B', 24, 16, 32, 'not decided'], ['tower C', 33, 28, 38, 'above']].map(([name, value, low, high, answer], k) => { const y = 34 + k * 38; const colour = k === 1 ? tone.bad : tone.good; return <g key={name}><Text x={8} y={y + 5} anchor="start">{name}</Text><path d={`M${x(low)} ${y}H${x(high)}M${x(low)} ${y - 8}v16M${x(high)} ${y - 8}v16`} stroke={colour} strokeWidth="3" /><Dot x={x(value)} y={y} r={6} tone={colour} />{k === 1 ? <Text x={x(33.5)} y={y + 5} anchor="start" tone={colour}>{answer}</Text> : k === 0 ? <Text x={x(26.5)} y={y + 5} anchor="start" tone={colour}>{answer}</Text> : <Text x={x(23)} y={y + 5} anchor="end" tone={colour}>{answer}</Text>}</g>; })}
    <path d={`M${x(0)} 142H${x(40)}`} stroke={c.axis} strokeWidth="1.6" />{[0, 10, 20, 30, 40].map(value => <g key={value}><path d={`M${x(value)} 138v8`} stroke={c.axis} strokeWidth="1.6" /><Text x={x(value)} y={162} tone={c.muted}>{value}</Text></g>)}<Text x={8} y={162} anchor="start" tone={c.muted}>µg/m³</Text></>;
}

function StretchedHills() {
  const hill = (top, times, name, colour) => { const at = ([x, y]) => [12 + x * 47, top - (y + 2) * 9 * times]; return <g><path d={path(samples(ridge, 0, 8, 160).map(at)) + `L388 ${top}L12 ${top}Z`} fill={colour} fillOpacity=".2" stroke={colour} strokeWidth="2.4" /><Text x={8} y={top + 20} anchor="start" tone={colour}>{name}</Text></g>; };
  return <>{hill(46, 1, 'true heights', tone.good)}{hill(172, 3, 'heights drawn three times as tall', tone.bad)}</>;
}

export default {
  'gfx-sciviz-fields-volumes': [194, CellCrossing],
  'grid-spacing': [160, GridSpacing],
  'cube-cut': [176, CubeCut],
  'stream-steps': [210, StreamSteps],
  'fog-steps': [204, FogSteps],
  'gfx-pointclouds-terrain-uncertainty': [192, TerrainTiles],
  'float-steps': [182, FloatSteps],
  'tile-crack': [170, TileCrack],
  'palette-light': [170, PaletteLight],
  'interval-limit': [202, IntervalLimit],
  'stretched-hills': [200, StretchedHills],
};
