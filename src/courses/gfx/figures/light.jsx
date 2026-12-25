import React from 'react';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { lightDirection, shadeSphere } from '../labs/lighting.js';
import { createCamera, dot, hutTriangles, mix, renderPicture, sun, toCss, weightsAt } from '../labs/scene.js';
import { Dot, Eye, Head, Lamp, Line, PixelGrid, Ray, Render, Shape, Text, tone } from '../parts.jsx';

const radians = degrees => degrees * Math.PI / 180;
const low = [0.05, 0.21, 0.13];
const high = [0.57, 0.45, 0.17];
const hill = [[1.5, 20.5, 95], [30, 18.5, 105], [17, 1.5, 150]];
function bandPicture(perPixel) {
  return Array.from({ length: 22 }, (_, row) => Array.from({ length: 31 }, (_, column) => {
    const weights = weightsAt(hill, [column + 0.5, row + 0.5]);
    if (!weights) return null;
    const colour = height => height >= 120 ? high : low;
    if (perPixel) return colour(dot(weights, hill.map(p => p[2])));
    return hill.map(p => colour(p[2])).reduce((sum, value, index) => sum.map((part, axis) => part + weights[index] * value[axis]), [0, 0, 0]);
  }));
}
const clear = colour => colour ? toCss(colour) : 'none';
function BandPlace() {
  return <>{[[false, 'colour chosen at corners', 8, tone.bad], [true, 'colour chosen in each pixel', 212, tone.good]].map(([perPixel, name, x, colour]) => <g key={name}>
    <Render x={x} y={14} cell={5.8} rows={bandPicture(perPixel)} css={clear} frame={null} />{hill.map(([px, py, height], index) => <Text key={height} x={x + px * 5.8 + [2, -4, 0][index]} y={14 + py * 5.8 + [17, 25, -8][index]} tone={c.muted}>{height} m</Text>)}
    <Text x={x + 90} y={182} tone={colour}>{name}</Text></g>)}</>;
}

const triangle = [[1, 8.4], [11, 7], [5, 0.8]];
function ShaderStages() {
  const cell = 9.6;
  const cells = Array.from({ length: 120 }, (_, index) => [index % 12, Math.floor(index / 12)]);
  const weights = ([x, y]) => weightsAt(triangle, [x + 0.5, y + 0.5]);
  return <>{['1. place corners', '2. find pixels', '3. colour pixels'].map((name, stage) => { const left = 8 + stage * 131; return <g key={name}>
    <Head x={left} y={18}>{name}</Head>
    {stage > 0 && cells.filter(weights).map(p => <rect key={p.join()} x={left + p[0] * cell} y={30 + p[1] * cell} width={cell} height={cell} fill={stage === 1 ? tone.good : toCss(mix(low, high, dot(weights(p), [0, 0.35, 1])))} fillOpacity={stage === 1 ? 0.35 : 1} />)}
    <PixelGrid x={left} y={30} cell={cell} columns={12} rows={10} />{stage < 2 && <Shape points={triangle.map(([x, y]) => [left + x * cell, 30 + y * cell])} opacity={0} width={1.4} dash={stage ? undefined : '4 3'} />}
    {stage === 0 && triangle.map(([x, y]) => <Dot key={x} x={left + x * cell} y={30 + y * cell} r={5.5} />)}</g>; })}
    <Text x={8} y={150} anchor="start" tone={c.muted}>vertex shader</Text><Text x={139} y={150} anchor="start" tone={c.muted}>fixed hardware</Text><Text x={270} y={150} anchor="start" tone={c.muted}>fragment shader</Text></>;
}

function SoftBand() {
  const smooth = t => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
  const row = (shift, soft) => Array.from({ length: 16 }, (_, column) => { const d = column + 0.5 - 7.2 - shift; return mix(low, high, soft ? smooth(d + 0.5) : d >= 0 ? 1 : 0); });
  return <>{[[false, 'hard step', 8], [true, 'soft step, one pixel wide', 208]].map(([soft, name, x]) => <g key={name}><Head x={x} y={18}>{name}</Head>
    {[0, 0.25, 0.5, 0.75].map((shift, index) => <Render key={shift} x={x} y={28 + index * 24} cell={11.5} rows={[row(shift, soft)]} />)}</g>)}
    <Text x={8} y={144} anchor="start" tone={c.muted}>Four pictures, moved by a quarter of a pixel each time.</Text></>;
}

function CosineTilt() {
  const beam = [0, 1, 2, 3, 4];
  return <>{[[0, 80, 'straight on', 'all of it'], [60, 270, 'tilted by 60°', 'half as bright']].map(([tilt, x, name, share], index) => { const a = radians(tilt); const y = 106; const half = 32 / Math.cos(a); return <g key={tilt}>
    {beam.map(k => { const dx = (k - 2) * 16; const hit = [x + dx, y + dx * Math.tan(a)]; return <Ray key={k} from={[x + dx, 14]} to={hit} />; })}
    <Line from={[x - half * Math.cos(a) * 1.2, y - half * Math.sin(a) * 1.2]} to={[x + half * Math.cos(a) * 1.2, y + half * Math.sin(a) * 1.2]} tone={tone.rest} width={3} /><Line from={[x - half * Math.cos(a), y - half * Math.sin(a)]} to={[x + half * Math.cos(a), y + half * Math.sin(a)]} tone={tone.light} width={7} />
    <Text x={index ? 392 : 80} y={index ? 40 : 154} anchor={index ? 'end' : 'middle'}>{name}</Text><Text x={index ? 392 : 80} y={index ? 58 : 172} anchor={index ? 'end' : 'middle'} tone={tone.light}>{share}</Text></g>; })}</>;
}

function SolidAngle() {
  const row = (y, distance) => { const x = 60 + distance; const spread = 24; return <g key={distance}>
    <Shape points={[[60, y], [x, y - spread], [x, y + spread]]} tone={tone.light} opacity={0.18} width={1.4} /><circle cx={x} cy={y} r={spread} fill={tone.light} fillOpacity=".4" stroke={tone.light} strokeWidth="2" /><Dot x={60} y={y} r={5} /></g>; };
  return <>{row(38, 110)}{row(112, 220)}<Text x={204} y={36} anchor="start">near: a large part of the view</Text><Text x={8} y={158} anchor="start">Twice as far away: a quarter of the area in your view.</Text></>;
}

function FourDirections() {
  const [x, y, r] = [150, 156, 118];
  const at = (deg, length = r) => [x + length * Math.sin(radians(deg)), y - length * Math.cos(radians(deg))];
  return <>
    <Line from={[24, y]} to={[290, y]} tone={tone.shape} width={5} />
    <Ray from={[x, y]} to={at(0)} tone={tone.normal} width={2.8} /><Ray from={[x, y]} to={at(-40)} width={2.8} /><Ray from={[x, y]} to={at(40)} tone={tone.light} dash="6 4" /><Ray from={[x, y]} to={at(64)} tone={tone.view} width={2.8} /><Ray from={[x, y]} to={at(12)} tone={tone.good} width={2.8} />
    <Lamp x={at(-40)[0] - 12} y={at(-40)[1] - 10} /><Eye x={at(64)[0] + 16} y={at(64)[1] - 8} deg={206} />
    <Text x={at(-40)[0] + 6} y={at(-40)[1] - 12} anchor="start" tone={tone.light}>L</Text><Text x={at(0)[0] - 10} y={at(0)[1] + 8} tone={tone.normal}>N</Text><Text x={at(12)[0] + 10} y={at(12)[1] + 4} tone={tone.good}>H</Text><Text x={at(40)[0] + 12} y={at(40)[1] + 4} tone={tone.light}>R</Text><Text x={at(64)[0] - 2} y={at(64)[1] - 12} tone={tone.view}>V</Text>
    <Text x={300} y={40} anchor="start" tone={tone.light}>R: mirror</Text><Text x={300} y={58} anchor="start" tone={tone.light}>direction</Text><Text x={300} y={138} anchor="start" tone={tone.good}>H: halfway</Text><Text x={300} y={156} anchor="start" tone={tone.good}>from L to V</Text>
  </>;
}

function LobeWidths() {
  return <FigurePlot x={48} y={28} w={220} h={128} xDomain={[-60, 60]} yDomain={[0, 1]} xTicks={[[-60, '−60°'], [0, '0°'], [60, '60°']]} yTicks={[0, 0.5, 1]} xLabel="Eye, away from the mirror direction" yLabel="Highlight">{(px, py) => <>
    <Curve points={samples(a => Math.cos(radians(a)) ** 16, -60, 60)} px={px} py={py} tone={tone.light} width={3} /><Curve points={samples(a => Math.cos(radians(a / 2)) ** 16, -60, 60)} px={px} py={py} tone={tone.good} width={3} dash="7 5" />
    <Text x={280} y={56} anchor="start" tone={tone.good}>Blinn–Phong</Text><Text x={280} y={74} anchor="start" tone={tone.good}>(dashed)</Text><Text x={280} y={112} anchor="start" tone={tone.light}>Phong</Text><Text x={280} y={140} anchor="start" tone={c.muted}>exponent 16</Text>
  </>}</FigurePlot>;
}

const view = createCamera({ fov: 27, target: [0.1, 0.85, 0] });
function LitHut() {
  const size = { width: 60, height: 45, camera: view, triangles: hutTriangles, shadows: false };
  const cosine = name => Math.max(0, dot(hutTriangles.find(t => t.name === name).normal, sun)).toFixed(2);
  const label = (point, text) => { const [x, y] = view.toPixel(point, 186, 139.5); return <Text key={text + point[0]} x={206 + x} y={8 + y + 5}>{text}</Text>; };
  return <><Render x={8} y={8} cell={3.1} rows={renderPicture({ ...size, lit: false })} /><Render x={206} y={8} cell={3.1} rows={renderPicture(size)} />
    {label([0, 0.75, 1.3], cosine('front'))}{label([1, 0.6, 0], cosine('right wall'))}{label([0.5, 1.6, 0], cosine('right roof'))}
    <Text x={101} y={168}>paint only</Text><Text x={299} y={168}>with N · L</Text></>;
}

function EqualDirections() {
  const [x, y] = [150, 130];
  return <>
    <Line from={[30, y]} to={[290, y]} tone={tone.shape} width={6} /><Ray from={[62, 26]} to={[x - 4, y - 5]} width={5} /><Text x={24} y={16} anchor="start" tone={tone.light}>2 W arrive on 1 m²</Text>
    {[-75, -50, -25, 0, 25, 50, 75].map(a => <Ray key={a} from={[x, y]} to={[x + 74 * Math.sin(radians(a)), y - 74 * Math.cos(radians(a))]} tone={tone.good} width={1.8} />)}
    <path d={`M${x - 74} ${y}A74 74 0 0 1 ${x + 74} ${y}`} fill="none" stroke={tone.good} strokeWidth="1.2" strokeDasharray="4 4" />
    <Text x={240} y={48} anchor="start" tone={tone.good}>1 W leaves, equally</Text><Text x={240} y={66} anchor="start" tone={tone.good}>bright from all sides</Text><Text x={x} y={154}>1 W stays and warms the paint</Text>
  </>;
}

function Microfacets() {
  const surface = (y, slopes, name) => { const step = 46; const points = [[24, y]]; slopes.forEach((slope, index) => points.push([24 + (index + 1) * step, points[index][1] + slope])); return <g key={name}>
    <path d={'M' + points.map(p => p.join(' ')).join('L')} fill="none" stroke={tone.shape} strokeWidth="3" />
    {slopes.map((slope, index) => { const [mx, my] = [24 + (index + 0.5) * step, (points[index][1] + points[index + 1][1]) / 2]; const tilt = Math.atan2(slope, step); const incoming = radians(35); const out = Math.PI - incoming + 0; const angle = -(out) + 2 * tilt; return <g key={index}>
      <Line from={[mx - 34 * Math.sin(incoming), my - 34 * Math.cos(incoming)]} to={[mx, my]} tone={tone.light} width={1.6} /><Ray from={[mx, my]} to={[mx - 36 * Math.sin(angle), my + 36 * Math.cos(angle)]} tone={tone.good} width={1.8} /></g>; })}
    <Text x={312} y={y - 10} anchor="start">{name}</Text></g>; };
  return <>{surface(58, [0, 0, 0, 0, 0, 0], 'smooth')}{surface(134, [9, -14, 12, 5, -16, 8], 'rough')}<Text x={8} y={174} anchor="start"><tspan fill={tone.light}>light arrives</tspan>, <tspan fill={tone.good}>light leaves</tspan></Text></>;
}

export const fresnel = (base, degrees) => base + (1 - base) * (1 - Math.cos(radians(degrees))) ** 5;
function GrazingAngle() {
  return <FigurePlot x={48} y={28} w={226} h={130} xDomain={[0, 90]} yDomain={[0, 1]} xTicks={[[0, '0°'], [30, '30°'], [60, '60°'], [90, '90°']]} yTicks={[[0, '0'], [0.5, '50%'], [1, '100%']]} xLabel="Angle from straight on" yLabel="Light reflected at the surface">{(px, py) => <>
    <Curve points={samples(a => fresnel(0.95, a), 0, 90)} px={px} py={py} tone={tone.normal} width={3} /><Curve points={samples(a => fresnel(0.04, a), 0, 90)} px={px} py={py} tone={tone.shape} width={3} dash="7 5" />
    <Text x={286} y={py(0.93)} anchor="start" tone={tone.normal}>copper, red part</Text><Text x={286} y={py(0.1)} anchor="start" tone={tone.shape}>paint (dashed)</Text>
  </>}</FigurePlot>;
}

const lamp = lightDirection(-40, 50);
export const ball = (settings, size = 26) => Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => {
  const [x, y] = [(column + 0.5) * 2 / size - 1, 1 - (row + 0.5) * 2 / size];
  const z = 1 - x * x - y * y;
  return z <= 0 ? null : shadeSphere([x, y, Math.sqrt(z)], lamp, { model: 'pbr', encodedError: false, bands: false, ...settings });
}));
const bytes = rgb => rgb ? `rgb(${rgb.map(value => Math.round(value / 4) * 4).join(' ')})` : 'none';
function ThreeBalls() {
  return <>{[[{ roughness: 0.3, metalness: 0 }, 'smooth paint'], [{ roughness: 0.3, metalness: 1 }, 'smooth metal'], [{ roughness: 0.75, metalness: 1 }, 'rough metal']].map(([settings, name], index) => <g key={name}>
    <Render x={14 + index * 130} y={8} cell={4.3} rows={ball(settings)} css={bytes} frame={null} /><Text x={70 + index * 130} y={144}>{name}</Text></g>)}</>;
}

export default {
  'gfx-shaders-vertex-fragment': [190, BandPlace],
  'shader-stages': [158, ShaderStages],
  'soft-band': [152, SoftBand],
  'gfx-lighting-phong-blinn': [180, CosineTilt],
  'solid-angle': [166, SolidAngle],
  'four-directions': [168, FourDirections],
  'lobe-widths': [204, LobeWidths],
  'lit-hut': [178, LitHut],
  'gfx-pbr-materials': [162, EqualDirections],
  microfacets: [184, Microfacets],
  'grazing-angle': [206, GrazingAngle],
  'three-balls': [154, ThreeBalls],
};
