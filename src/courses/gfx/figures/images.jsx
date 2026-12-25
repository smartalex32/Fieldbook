import React from 'react';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
import { coverage, createCamera, decodeSrgb, encodeSrgb, mix, renderPicture, steps } from '../labs/scene.js';
import { Dot, Head, Line, PixelGrid, Render, Text, tone } from '../parts.jsx';

const controls = [[1, 8.5], [5, 9.5], [6.5, 0.5], [12.5, 2]];
const bezier = t => [0, 1].map(axis => (1 - t) ** 3 * controls[0][axis] + 3 * (1 - t) ** 2 * t * controls[1][axis] + 3 * (1 - t) * t ** 2 * controls[2][axis] + t ** 3 * controls[3][axis]);
const trail = steps(120).map(bezier);
const covered = coverage({ width: 14, height: 11, inside: (x, y) => trail.some(([a, b]) => Math.hypot(a - x, b - y) < 0.6) });
function PathAndPixels() {
  const at = ([x, y]) => [12 + x * 12.5, 30 + y * 12.5];
  return <>
    <Head x={12} y={18}>Path</Head><Head x={216} y={18}>Pixels</Head>
    <rect x="12" y="30" width="175" height="137.5" fill="none" stroke={c.axis} strokeWidth="1.4" />
    <Line from={at(controls[0])} to={at(controls[1])} tone={tone.rest} dash="4 4" width={1.6} /><Line from={at(controls[2])} to={at(controls[3])} tone={tone.rest} dash="4 4" width={1.6} />
    <path d={linePath(trail, x => at([x, 0])[0], y => at([0, y])[1])} fill="none" stroke={tone.shape} strokeWidth="15" strokeOpacity=".9" />
    {controls.map((p, index) => <Dot key={index} x={at(p)[0]} y={at(p)[1]} tone={tone.view} open={index === 1 || index === 2} />)}
    {covered.flatMap((row, r) => row.map((value, k) => value > 0 && <rect key={r + '-' + k} x={216 + k * 12.5} y={30 + r * 12.5} width="12.5" height="12.5" fill={tone.shape} fillOpacity={0.9 * value} />))}
    <PixelGrid x={216} y={30} cell={12.5} columns={14} rows={11} tone={c.axis} width={0.5} />
    <Text x={12} y={188} anchor="start">four points, any size</Text><Text x={216} y={188} anchor="start">14 × 11 values, fixed</Text>
  </>;
}

function AliasWave() {
  return <FigurePlot x={34} y={26} w={350} h={112} xDomain={[0, 8]} yDomain={[-1.2, 1.2]} xTicks={[0, 1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[]} xLabel="Pixels" yLabel="Brightness of the stripes">{(px, py) => <>
    <Curve points={samples(x => Math.cos(2 * Math.PI * 0.75 * x), 0, 8, 320)} px={px} py={py} tone={tone.rest} width={1.8} />
    <Curve points={samples(x => Math.cos(2 * Math.PI * 0.25 * x), 0, 8, 160)} px={px} py={py} tone={tone.bad} width={3} dash="7 5" />
    {Array.from({ length: 9 }, (_, x) => <Dot key={x} x={px(x)} y={py(Math.cos(2 * Math.PI * 0.75 * x))} r={5.5} />)}
  </>}</FigurePlot>;
}

const gable = createCamera({ fov: 11, target: [-0.1, 1.72, 1.3], aspect: 22 / 17 });
function EdgeCoverage() {
  return <>{[[1, 'one sample in each pixel', 12], [4, '16 samples, averaged', 208]].map(([grid, name, x]) => <g key={grid}>
    <Render x={x} y={10} cell={8} rows={renderPicture({ width: 22, height: 17, camera: gable, grid })} /><Text x={x} y={168} anchor="start">{name}</Text></g>)}</>;
}

export const targetMiB = ({ width, height, bytes, samples: count = 1 }) => width * height * bytes * count / 2 ** 20;
const targets = [['Full HD', '4 bytes', { width: 1920, height: 1080, bytes: 4 }], ['4K', '4 bytes', { width: 3840, height: 2160, bytes: 4 }], ['4K', '8 bytes', { width: 3840, height: 2160, bytes: 8 }], ['4K', '8 bytes, 4 samples', { width: 3840, height: 2160, bytes: 8, samples: 4 }]];
function FrameBytes() {
  return <>{targets.map(([name, detail, target], index) => { const size = targetMiB(target); const y = 10 + index * 44; return <g key={index}>
    <rect x="12" y={y} width={size * 1.2} height="18" rx="2" fill={tone.shape} fillOpacity=".4" stroke={tone.shape} strokeWidth="1.6" /><Text x={12 + size * 1.2 + 8} y={y + 14} anchor="start">{size.toFixed(1)} MiB</Text>
    <Text x={12} y={y + 34} anchor="start" tone={c.muted}>{name}, {detail}</Text></g>; })}</>;
}

function TransferCurve() {
  return <FigurePlot x={52} y={28} w={210} h={150} xDomain={[0, 1]} yDomain={[0, 1]} xTicks={[0, 0.5, 1]} yTicks={[0, 0.5, 1]} xLabel="Light" yLabel="Stored number">{(px, py) => <>
    <Line from={[px(0), py(0)]} to={[px(1), py(1)]} tone={tone.rest} dash="4 4" width={1.4} />
    <path d={`M${px(0.5)} ${py(0)}V${py(encodeSrgb(0.5))}H${px(0)}`} fill="none" stroke={tone.light} strokeWidth="1.8" strokeDasharray="5 3" />
    <Curve points={samples(encodeSrgb, 0, 1, 160)} px={px} py={py} tone={tone.shape} width={3} /><Dot x={px(0.5)} y={py(encodeSrgb(0.5))} r={6} />
    <Text x={px(1) + 10} y={py(0.735) + 5} anchor="start">half the light</Text><Text x={px(1) + 10} y={py(0.735) + 23} anchor="start">is stored as 0.735</Text>
    <g><rect x={px(1) + 10} y={py(0.735) + 34} width="52" height="34" fill={`rgb(${[0, 0, 0].map(() => 255 * encodeSrgb(0.5)).map(Math.round).join(' ')})`} stroke={c.axis} /></g>
  </>}</FigurePlot>;
}

function StripesMatch() {
  const grey = value => `rgb(${value} ${value} ${value})`;
  return <>
    <rect x="12" y="10" width="116" height="104" fill="rgb(0 0 0)" /><path d={Array.from({ length: 26 }, (_, index) => `M12 ${10 + index * 4}h116v2h-116z`).join('')} fill="rgb(255 255 255)" shapeRendering="crispEdges" />
    <rect x="142" y="10" width="116" height="104" fill={grey(188)} /><rect x="272" y="10" width="116" height="104" fill={grey(128)} />
    {[12, 142, 272].map(x => <rect key={x} x={x} y="10" width="116" height="104" fill="none" stroke={c.axis} strokeWidth="1.2" />)}
    <Text x={70} y={136}>black and white</Text><Text x={70} y={154} tone={c.muted}>half the light</Text>
    <Text x={200} y={136} tone={tone.good}>stored 188</Text><Text x={200} y={154} tone={c.muted}>half the light</Text>
    <Text x={330} y={136} tone={tone.bad}>stored 128</Text><Text x={330} y={154} tone={c.muted}>a fifth of it</Text>
  </>;
}

const red = [0.9, 0.05, 0.03];
const green = [0.05, 0.6, 0.12];
function BlendStrips() {
  const linear = steps(23).map(t => mix(red, green, t));
  const stored = steps(23).map(t => mix(red.map(encodeSrgb), green.map(encodeSrgb), t).map(decodeSrgb));
  return <>
    <Head x={8} y={18}>Mixed as light</Head><Render x={8} y={26} cell={16} rows={[linear, linear, linear]} />
    <Head x={8} y={102}>Mixed as stored numbers</Head><Render x={8} y={110} cell={16} rows={[stored, stored, stored]} />
    <Text x={200} y={178} tone={tone.bad}>too dark in the middle</Text>
  </>;
}

function CoverageMix() {
  const swatch = value => `rgb(${Array(3).fill(Math.round(255 * encodeSrgb(value))).join(' ')})`;
  const parts = [[14, 1, 'cloud', '1.0'], [152, 0.2, 'behind it', '0.2'], [290, 0.4, 'result', '0.4']];
  return <>
    {parts.map(([x, value, name, text]) => <g key={name}><rect x={x} y="30" width="84" height="64" fill={swatch(value)} stroke={c.axis} strokeWidth="1.4" /><Text x={x + 42} y={20}>{name}</Text><Text x={x + 42} y={114}>light {text}</Text></g>)}
    <Text x={125} y={67} size={18}>+</Text><Text x={263} y={67} size={18}>=</Text>
    <Text x={56} y={134} tone={tone.good}>covers 25%</Text><Text x={194} y={134} tone={tone.good}>shows 75%</Text>
    <Text x={200} y={164}>0.25 × 1.0 + 0.75 × 0.2 = 0.4</Text>
  </>;
}

export default {
  'gfx-raster-vector-sampling': [200, PathAndPixels],
  'alias-wave': [184, AliasWave],
  'edge-coverage': [180, EdgeCoverage],
  'frame-bytes': [190, FrameBytes],
  'gfx-color-spaces-linear': [224, TransferCurve],
  'stripes-match': [166, StripesMatch],
  'blend-strips': [190, BlendStrips],
  'coverage-mix': [176, CoverageMix],
};
