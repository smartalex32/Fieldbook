import React from 'react';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { signOnWall, storedDepth } from '../labs/depth.js';
import { average, createCamera, dot, hutTriangles, mix, rasterise, renderPicture, toCss, weightsAt } from '../labs/scene.js';
import { floorPicture, floorPoint, tiltedTiles } from '../labs/texture.js';
import { Dot, Eye, Head, Line, PixelGrid, Ray, Render, Shape, Text, tone } from '../parts.jsx';

function CornerWeights() {
  const at = ([x, y]) => [44 + x * 38, 178 - y * 38];
  const [a, b, d, p] = [[0, 0], [4, 0], [0, 4], [1, 1]].map(at);
  return <>
    <Shape points={[p, b, d]} tone={tone.shape} opacity={0.3} width={1.4} /><Shape points={[p, d, a]} tone={tone.normal} opacity={0.3} width={1.4} /><Shape points={[p, a, b]} tone={tone.good} opacity={0.3} width={1.4} />
    <Dot x={p[0]} y={p[1]} r={5.5} tone={c.ink} /><Text x={a[0] - 14} y={a[1] + 5}>A</Text><Text x={b[0] + 15} y={b[1] + 5}>B</Text><Text x={d[0] - 14} y={d[1] + 5}>C</Text>
    <Text x={228} y={52} anchor="start" tone={tone.shape}>opposite A: half the area</Text><Text x={228} y={76} anchor="start" tone={tone.normal}>opposite B: a quarter</Text><Text x={228} y={100} anchor="start" tone={tone.good}>opposite C: a quarter</Text>
    <Text x={228} y={134} anchor="start">Values 10, 30 and 50 give</Text><Text x={228} y={152} anchor="start">5 + 7.5 + 12.5 = 25.</Text>
  </>;
}

function NearClip() {
  const at = ([z, x]) => [36 + z * 52, 84 - x * 40];
  const near = 1.4;
  const corners = [[0.5, 0.2], [4.6, 1.5], [3.9, -1.2]];
  const cut = (p, q) => { const t = (near - p[0]) / (q[0] - p[0]); return p.map((value, index) => value + t * (q[index] - value)); };
  const [first, second] = [cut(corners[0], corners[1]), cut(corners[0], corners[2])];
  return <>
    <Eye x={at([0, 0])[0]} y={at([0, 0])[1]} />
    <Shape points={[corners[0], first, second].map(at)} tone={tone.bad} dash="4 3" opacity={0.1} /><Shape points={[first, corners[1], corners[2], second].map(at)} tone={tone.good} opacity={0.22} />
    <Line from={at([1.4, 1.8])} to={at([1.4, -1.7])} tone={tone.view} width={2.4} /><Text x={at([1.4, 0])[0]} y={170} tone={tone.view}>near plane</Text>
    {corners.map((p, index) => <Dot key={index} x={at(p)[0]} y={at(p)[1]} tone={index ? tone.good : tone.bad} />)}{[first, second].map((p, index) => <Dot key={index} x={at(p)[0]} y={at(p)[1]} tone={tone.view} r={6} open />)}
    <Text x={at(corners[1])[0] + 12} y={62} anchor="start">kept as</Text><Text x={at(corners[1])[0] + 12} y={80} anchor="start">4 corners</Text><Text x={150} y={34} tone={tone.view} anchor="end">new</Text>
  </>;
}

const camera = createCamera();
function BackFaces() {
  const at = ([x, z]) => [104 + x * 38, 74 + z * 26];
  const walls = [['right', [1, 0], [1, -1.3], [1, 1.3]], ['front', [0, 1], [-1, 1.3], [1, 1.3]], ['left', [-1, 0], [-1, -1.3], [-1, 1.3]], ['back', [0, -1], [-1, -1.3], [1, -1.3]]];
  const shown = hutTriangles.filter(({ normal, points }) => dot(normal, camera.eye.map((value, axis) => value - points[0][axis])) > 0).length;
  const eye = at([camera.eye[0] * 0.62, camera.eye[2] * 0.46]);
  return <>
    {walls.map(([name, [nx, nz], from, to]) => { const middle = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]; const seen = nx * (camera.eye[0] - middle[0]) + nz * (camera.eye[2] - middle[1]) > 0; const p = at(middle); return <g key={name}>
      <Line from={at(from)} to={at(to)} tone={seen ? tone.good : tone.rest} width={seen ? 6 : 3} dash={seen ? undefined : '5 6'} /><Ray from={p} to={[p[0] + nx * 34, p[1] + nz * 30]} tone={seen ? tone.normal : tone.rest} /></g>; })}
    <Eye x={eye[0]} y={eye[1]} deg={135} /><Text x={at([0, 0])[0]} y={at([0, 0])[1] + 5}>hut</Text><Text x={258} y={20} anchor="start">seen from above</Text>
    <Text x={258} y={48} anchor="start" tone={tone.good}>front and right wall:</Text><Text x={258} y={66} anchor="start" tone={tone.good}>facing the camera</Text><Text x={258} y={100} anchor="start" tone={tone.rest}>dashed walls: skipped</Text>
    <Text x={8} y={186} anchor="start">Of the hut’s 14 triangles, {shown} are drawn.</Text>
  </>;
}

const corners = [[1.3, 9.2], [13.6, 7.3], [6.2, 0.8]];
function SampleCover() {
  const cell = 15;
  const at = ([x, y]) => [12 + x * cell, 12 + y * cell];
  const cells = Array.from({ length: 150 }, (_, index) => [index % 15, Math.floor(index / 15)]);
  const inside = cells.filter(([x, y]) => weightsAt(corners, [x + 0.5, y + 0.5]));
  return <>
    {inside.map(([x, y]) => <rect key={x + '-' + y} x={at([x, y])[0]} y={at([x, y])[1]} width={cell} height={cell} fill={tone.good} fillOpacity=".4" />)}
    <PixelGrid x={12} y={12} cell={cell} columns={15} rows={10} /><Shape points={corners.map(at)} opacity={0} width={2.4} />
    {cells.map(([x, y]) => <circle key={x + '-' + y} cx={at([x + 0.5, y])[0]} cy={at([x, y + 0.5])[1]} r="1.8" fill={weightsAt(corners, [x + 0.5, y + 0.5]) ? c.ink : tone.rest} />)}
    <Text x={252} y={48} anchor="start">dot: the place</Text><Text x={252} y={66} anchor="start">that is tested</Text><Text x={252} y={104} anchor="start" tone={tone.good}>{inside.length} pixels filled</Text>
  </>;
}

const asCss = colour => colour ? toCss(colour) : 'none';
function TextureDepth() {
  return <>{[[false, 'mixed on the screen', 10, tone.bad], [true, 'with distance included', 206, tone.good]].map(([corrected, name, x, colour]) => <g key={name}>
    <Render x={x} y={6} cell={3} rows={tiltedTiles({ width: 61, height: 46, corrected })} css={asCss} /><Text x={x + 91} y={164} tone={colour}>{name}</Text></g>)}</>;
}

function DepthCurve() {
  const depth = d => storedDepth(d, 1, 30);
  return <FigurePlot x={48} y={28} w={330} h={130} xDomain={[0, 30]} yDomain={[0, 1]} xTicks={[1, 10, 20, 30]} yTicks={[0, 0.5, 1]} xLabel="Distance (m)" yLabel="Stored depth">{(px, py) => <>
    {[[2, 3, tone.good], [20, 21, tone.bad]].map(([from, to, colour]) => <g key={from}><rect x={px(from)} y={py(depth(to))} width={px(to) - px(from)} height={py(0) - py(depth(to))} fill={colour} fillOpacity=".25" /><path d={`M${px(0)} ${py(depth(from))}H${px(from)}M${px(0)} ${py(depth(to))}H${px(from)}`} stroke={colour} strokeWidth="1.6" strokeDasharray="4 3" /></g>)}
    <Curve points={samples(depth, 1, 30, 160)} px={px} py={py} tone={tone.shape} width={3} />
    <Text x={px(3) + 8} y={py(0.3)} anchor="start" tone={tone.good}>2 to 3 m: {(depth(3) - depth(2)).toFixed(3)} apart</Text><Text x={px(20.5)} y={py(0.55)} tone={tone.bad}>20 to 21 m: {(depth(21) - depth(20)).toFixed(4)} apart</Text>
  </>}</FigurePlot>;
}

const frame = { width: 60, height: 45 };
const hits = rasterise({ ...frame, camera });
const [closest, furthest] = [5, 15];
function DepthPicture() {
  const grey = hit => { const value = hit ? 1 - Math.min(1, Math.max(0, (hit.distance - closest) / (furthest - closest))) : 0; return `rgb(${Array(3).fill(Math.round(value * 255 / 12) * 12).join(' ')})`; };
  const rows = Array.from({ length: frame.height }, (_, row) => hits.slice(row * frame.width, (row + 1) * frame.width));
  return <><Render x={8} y={8} cell={3.1} rows={renderPicture(frame)} /><Render x={206} y={8} cell={3.1} rows={rows} css={grey} />
    <Text x={101} y={168}>colour</Text><Text x={299} y={168}>distance: near is light</Text></>;
}

function SignFlicker() {
  const css = sign => sign ? toCss([0.62, 0.1, 0.06]) : toCss([0.55, 0.42, 0.28]);
  return <>{[[0.01, 'near plane at 1 cm', tone.bad], [1, 'near plane at 1 m', tone.good]].map(([near, name, colour], index) => <g key={near}>
    <Render x={8} y={26 + index * 88} cell={8} rows={signOnWall({ near, gap: 0.3, columns: 48, rows: 6 }).map(row => row.map(({ sign }) => sign))} css={css} /><Head x={8} y={18 + index * 88} tone={colour}>{name}</Head></g>)}
    <Text x={8} y={184} anchor="start" tone={c.muted}>5 m away</Text><Text x={392} y={184} anchor="end" tone={c.muted}>100 m away</Text></>;
}

const over = (top, alpha, below) => mix(below, top, alpha);
const layers = { back: [0.42, 0.58, 0.76], tower: [0.1, 0.1, 0.13], far: [0.75, 0.16, 0.08], near: [0.95, 0.72, 0.12] };
function CloudOrder() {
  const picture = (x, keep) => {
    const tower = toCss(layers.tower);
    const area = (key, base) => { const far = keep ? over(layers.far, 0.5, base) : base; return key === 'both' ? over(layers.near, 0.5, far) : key === 'far' ? over(layers.far, 0.5, base) : base; };
    return <g>
      <rect x={x} y="96" width="170" height="84" fill={toCss(layers.back)} stroke={c.axis} /><rect x={x + 70} y="106" width="26" height="74" fill={tower} />
      {[['far', 88, 60], ['both', 42, 46]].map(([key, dx, w]) => <g key={key}><rect x={x + dx} y="120" width={w} height="40" fill={toCss(area(key, layers.back))} />{key === 'both' && <rect x={x + 70} y="120" width="18" height="40" fill={toCss(area(key, layers.tower))} />}{key === 'far' && <rect x={x + 88} y="120" width="8" height="40" fill={toCss(area(key, layers.tower))} />}</g>)}
      <rect x={x + 22} y="120" width="20" height="40" fill={toCss(over(layers.near, 0.5, layers.back))} />
    </g>;
  };
  return <>
    <Eye x={34} y={40} /><Text x={118} y={16}>yellow cloud</Text><Text x={226} y={16}>red cloud</Text><Text x={330} y={16}>tower</Text>
    <rect x="110" y="24" width="14" height="36" fill={toCss(layers.near)} fillOpacity=".6" stroke={c.axis} /><rect x="219" y="24" width="14" height="36" fill={toCss(layers.far)} fillOpacity=".6" stroke={c.axis} /><rect x="322" y="22" width="16" height="40" fill={toCss(layers.tower)} stroke={c.axis} />
    <path d="M48 40H104M130 40H213M239 40H316" stroke={tone.rest} strokeWidth="1.4" strokeDasharray="4 4" />
    <g>{picture(12, true)}{picture(218, false)}</g><Text x={97} y={198} tone={tone.good}>red drawn first</Text><Text x={303} y={198} tone={tone.bad}>yellow first, depth kept</Text>
  </>;
}

const brick = Array.from({ length: 16 }, (_, row) => Array.from({ length: 16 }, (_, column) => row % 4 === 3 || (column + (row % 8 < 4 ? 0 : 4)) % 8 === 7 ? [0.72, 0.68, 0.6] : [0.5 + 0.12 * ((column >> 3) + (row >> 2) & 1), 0.14, 0.07]));
const half = rows => Array.from({ length: rows.length / 2 }, (_, r) => Array.from({ length: rows.length / 2 }, (_, k) => average([rows[2 * r][2 * k], rows[2 * r][2 * k + 1], rows[2 * r + 1][2 * k], rows[2 * r + 1][2 * k + 1]])));
export const mipLevels = [brick]; while (mipLevels.at(-1).length > 1) mipLevels.push(half(mipLevels.at(-1)));
function MipLevels() {
  const size = [128, 88, 60, 40, 26];
  const left = [8, 150, 252, 324, 372];
  return <>{mipLevels.slice(0, 4).map((rows, index) => <g key={index}><Render x={left[index]} y={14 + 128 - size[index]} cell={size[index] / rows.length} rows={rows} /><Text x={left[index] + size[index] / 2} y={162}>{rows.length} × {rows.length}</Text></g>)}
    <Text x={8} y={186} anchor="start">Each pixel is the average of four from the level before.</Text></>;
}

function PixelFootprints() {
  const view = { width: 40, height: 30, pitch: 18 };
  const at = ([x, z]) => [36 + z * 27, 72 - x * 27];
  const quad = (column, row) => [[0, 1], [1, 1], [1, 0], [0, 0]].map(([dx, dy]) => floorPoint(column + dx, row + dy, view)).map(at);
  return <>
    {Array.from({ length: 65 }, (_, index) => [Math.floor(index / 5), index % 5]).map(([z, x]) => (z + x) % 2 === 0 && <rect key={z + '-' + x} x={36 + z * 27} y={18 + x * 21.6} width="27" height="21.6" fill={tone.rest} fillOpacity=".22" />)}
    <rect x="36" y="18" width="351" height="108" fill="none" stroke={c.axis} strokeWidth="1.2" />
    <Eye x={26} y={72} />{[[20, 26, tone.good], [20, 12, tone.shape], [20, 9, tone.bad]].map(([column, row, colour]) => <Shape key={row} points={quad(column, row)} tone={colour} opacity={0.6} width={1.6} />)}
    <Text x={78} y={52} tone={tone.good}>near</Text><Text x={250} y={104} tone={tone.bad}>far: long and narrow</Text><Text x={36} y={150} anchor="start">Floor from above. Each shape is what one pixel sees.</Text>
  </>;
}

function FloorFilters() {
  return <>{[['point', 'one sample', 8, tone.bad], ['mip', 'square average', 137, tone.shape], ['aniso', 'along the patch', 266, tone.good]].map(([filter, name, x, colour]) => <g key={filter}>
    <Render x={x} y={8} cell={1.94} rows={floorPicture({ width: 64, height: 60, filter, pitch: 14 })} /><Text x={x + 62} y={148} tone={colour}>{name}</Text></g>)}</>;
}

const spots = [[0.375, 0.125], [0.875, 0.375], [0.125, 0.625], [0.625, 0.875]];
function FourSamples() {
  const cell = 60;
  const inside = (x, y) => y > 2.15 - 0.62 * x;
  return <>
    {Array.from({ length: 12 }, (_, index) => [index % 4, Math.floor(index / 4)]).map(([column, row]) => { const count = spots.filter(([x, y]) => inside(column + x, row + y)).length; return <g key={column + '-' + row}>
      <rect x={12 + column * cell} y={8 + row * cell} width={cell} height={cell} fill={tone.shape} fillOpacity={count * 0.2} stroke={c.axis} strokeWidth="1" />
      {spots.map(([x, y]) => <Dot key={x} x={12 + (column + x) * cell} y={8 + (row + y) * cell} r={3.6} tone={inside(column + x, row + y) ? tone.good : tone.rest} open={!inside(column + x, row + y)} />)}</g>; })}
    <Line from={[12, 8 + 2.15 * cell]} to={[12 + 2.1 / 0.62 * cell * 1.024, 8]} tone={tone.shape} width={2.6} />
    <Text x={266} y={42} anchor="start">4 places</Text><Text x={266} y={60} anchor="start">in each pixel</Text><Text x={266} y={98} anchor="start">colour worked</Text><Text x={266} y={116} anchor="start">out once</Text><Text x={266} y={154} anchor="start" tone={tone.good}>1 of 4 inside:</Text><Text x={266} y={172} anchor="start" tone={tone.good}>a quarter of it</Text>
  </>;
}

export default {
  'gfx-clipping-culling-rasterization': [196, CornerWeights],
  'near-clip': [178, NearClip],
  'back-faces': [194, BackFaces],
  'sample-cover': [174, SampleCover],
  'texture-depth': [172, TextureDepth],
  'gfx-depth-buffers-transparency': [204, DepthCurve],
  'depth-picture': [178, DepthPicture],
  'sign-flicker': [192, SignFlicker],
  'cloud-order': [206, CloudOrder],
  'gfx-textures-filtering-aa': [194, MipLevels],
  'pixel-footprints': [158, PixelFootprints],
  'floor-filters': [156, FloorFilters],
  'four-samples': [196, FourSamples],
};
