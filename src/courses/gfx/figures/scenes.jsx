import React from 'react';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { boxEntry, circles, closestHit, rayTree } from '../labs/rays.js';
import { curvePoint, linePoint, measurePath } from '../labs/paths.js';
import { average, createCamera, rasterise, renderPicture, shade, sun, unit } from '../labs/scene.js';
import { ridge, screenError, simplify } from '../labs/terrain.js';
import { Dot, Eye, Head, Lamp, Line, PixelGrid, Ray, Render, Shape, Text, tone } from '../parts.jsx';

const radians = degrees => degrees * Math.PI / 180;
const path = points => 'M' + points.map(p => p.map(value => value.toFixed(1)).join(' ')).join('L');

function SphereHits() {
  const x = metres => 34 + metres * 50;
  const y = 74;
  return <>
    <circle cx={x(5)} cy={y} r="50" fill={tone.shape} fillOpacity=".16" stroke={tone.shape} strokeWidth="2.4" />
    <Line from={[x(0), y]} to={[x(4), y]} tone={tone.view} width={2.8} /><Ray from={[x(4), y]} to={[x(6.8), y]} tone={tone.rest} dash="5 4" />
    <Eye x={x(0) - 8} y={y} /><Lamp x={x(3)} y={y - 34} /><path d={`M${x(3)} ${y - 18}V${y - 4}`} stroke={tone.light} strokeWidth="2" strokeDasharray="3 3" />
    <Dot x={x(4)} y={y} r={6} tone={tone.good} /><Dot x={x(6)} y={y} r={6} open tone={tone.rest} />
    <path d={`M${x(0)} 146H${x(6.8)}`} stroke={c.axis} strokeWidth="1.6" />{[0, 3, 4, 6].map(m => <g key={m}><path d={`M${x(m)} 142v8`} stroke={c.axis} strokeWidth="1.6" /><Text x={x(m)} y={166} tone={m === 4 ? tone.good : c.muted}>{m} m</Text></g>)}
    <Text x={x(4) - 8} y={y + 24} anchor="end" tone={tone.good}>way in</Text><Text x={x(6) + 8} y={y + 24} anchor="start">way out</Text>
  </>;
}

const close = createCamera({ fov: 30 });
const size = { width: 60, height: 45, camera: close };
function ShadowRays() {
  return <><Render x={8} y={8} cell={3.1} rows={renderPicture({ ...size, shadows: false })} /><Render x={206} y={8} cell={3.1} rows={renderPicture(size)} />
    <Text x={101} y={168}>no shadow rays</Text><Text x={299} y={168}>one shadow ray per pixel</Text></>;
}

export const bend = (degrees, from, to) => { const sine = from / to * Math.sin(radians(degrees)); return sine > 1 ? null : Math.asin(sine) * 180 / Math.PI; };
function BendingRays() {
  const y = 86;
  const place = (x, deg, up, length = 74) => [x + length * Math.sin(radians(deg)), y + (up ? -1 : 1) * length * Math.cos(radians(deg))];
  const into = bend(30, 1, 1.5);
  return <>
    <rect x="8" y={y} width="384" height="88" fill={tone.shape} fillOpacity=".14" /><Line from={[8, y]} to={[392, y]} tone={tone.shape} width={2.4} />
    {[108, 278].map(x => <path key={x} d={`M${x} 14V166`} stroke={tone.normal} strokeWidth="1.6" strokeDasharray="4 4" />)}
    <Ray from={place(108, -30, true)} to={[108, y]} /><Ray from={[108, y]} to={place(108, into, false)} tone={tone.good} />
    <Ray from={place(278, -50, false)} to={[278, y]} /><Ray from={[278, y]} to={place(278, 50, false)} tone={tone.bad} />
    <Text x={52} y={38} tone={tone.light}>30°</Text><Text x={152} y={148} anchor="start" tone={tone.good}>{into.toFixed(0)}°</Text><Text x={206} y={148} tone={tone.light}>50°</Text><Text x={350} y={148} tone={tone.bad}>50°</Text>
    <Text x={14} y={y - 8} anchor="start">air</Text><Text x={14} y={y + 18} anchor="start">glass</Text><Text x={286} y={48} anchor="start" tone={tone.bad}>no light gets out</Text>
  </>;
}

// Repeatable numbers from 0 to 1 for the light samples.
const chance = seed => { const value = Math.sin(seed * 12.9898) * 43758.5453; return value - Math.floor(value); };
const cornerView = { width: 40, height: 40, camera: createCamera({ aspect: 1, fov: 17, target: [1.3, 0.25, 0.5] }) };
const cornerHits = rasterise(cornerView);
export function softLight(count) {
  return Array.from({ length: 40 }, (_, row) => Array.from({ length: 40 }, (_, column) => {
    const index = row * 40 + column;
    return average(Array.from({ length: count }, (_, k) => {
      const [a, b] = [chance(index * 64 + k * 2 + 1), chance(index * 64 + k * 2 + 2)];
      return shade(cornerHits[index], { light: unit([sun[0] + 0.7 * (a - 0.5), sun[1], sun[2] + 0.7 * (b - 0.5)]) });
    }));
  }));
}
function SampleNoise() {
  return <>{[1, 4, 32].map((count, index) => <g key={count}><Render x={8 + index * 131} y={8} cell={3.05} rows={softLight(count)} /><Text x={69 + index * 131} y={150}>{count === 1 ? '1 light ray' : count + ' light rays'}</Text></g>)}</>;
}

function TowerParts() {
  const mast = (x, turn, ghost) => {
    const [y, reach] = [142, 62];
    const elbow = [x, y - 84];
    const tip = [x + reach * Math.cos(radians(turn)), elbow[1] - reach * Math.sin(radians(turn))];
    const head = [tip[0] + 20 * Math.cos(radians(turn - 50)), tip[1] - 20 * Math.sin(radians(turn - 50))];
    return <g key={x} opacity={ghost ? 0.5 : 1}><Line from={[x - 22, y]} to={[x + 22, y]} tone={tone.rest} width={7} /><Line from={[x, y]} to={elbow} tone={tone.shape} width={6} /><Line from={elbow} to={tip} tone={tone.view} width={5} /><Line from={tip} to={head} tone={tone.good} width={7} /><Dot x={elbow[0]} y={elbow[1]} r={5} tone={tone.view} open /><Dot x={tip[0]} y={tip[1]} r={5} tone={tone.good} open /></g>;
  };
  return <>{mast(52, 0)}{mast(176, 40)}
    <Text x={52} y={170}>arm level</Text><Text x={176} y={170}>arm up by 40°</Text>
    <Dot x={284} y={36} r={7} /><Dot x={308} y={82} r={7} tone={tone.view} /><Dot x={332} y={128} r={7} tone={tone.good} /><path d="M284 45V82H299M308 91V128H323" fill="none" stroke={c.axis} strokeWidth="2" />
    <Text x={298} y={41} anchor="start" tone={tone.shape}>mast</Text><Text x={322} y={87} anchor="start" tone={tone.view}>arm</Text><Text x={346} y={133} anchor="start" tone={tone.good}>sensor</Text></>;
}

const scale = 14.6;
const mapX = value => 118 + value * scale;
const mapY = value => 100 - value * scale;
function GroupBoxes() {
  const [from, direction] = [[-7, -4], unit([1, 0.42])];
  const tested = [];
  const { hit, primitives, boxes } = closestHit(from, direction, { tree: rayTree, log: tested });
  const all = [];
  const walk = (node, level) => { all.push({ ...node, level, crossed: boxEntry(from, direction, node.box) !== null }); node.children?.forEach(child => walk(child, level + 1)); };
  walk(rayTree, 0);
  const end = [from[0] + hit.distance * direction[0], from[1] + hit.distance * direction[1]];
  return <>
    {all.filter(({ level }) => level > 0 && level < 3).map(({ box, crossed, level }, index) => { const pad = 3 - level; return <rect key={index} x={mapX(box.min[0]) - pad} y={mapY(box.max[1]) - pad} width={(box.max[0] - box.min[0]) * scale + 2 * pad} height={(box.max[1] - box.min[1]) * scale + 2 * pad} fill="none" stroke={crossed ? tone.view : tone.rest} strokeWidth={crossed ? 2.2 : 1.4} strokeDasharray={crossed ? undefined : '5 4'} />; })}
    {circles.map(({ id, center, radius }) => <circle key={id} cx={mapX(center[0])} cy={mapY(center[1])} r={radius * scale} fill={tested.includes(id) ? tone.shape : tone.rest} fillOpacity={tested.includes(id) ? 0.5 : 0.1} stroke={tested.includes(id) ? tone.shape : tone.rest} strokeWidth="1.6" />)}
    <Ray from={from.map((v, i) => i ? mapY(v) : mapX(v))} to={[mapX(end[0]), mapY(end[1])]} width={3} />
    <Text x={8} y={212} anchor="start">{primitives} of 16 circles tested, after {boxes} quick box tests.</Text>
  </>;
}

export function slabs(origin, direction, box) {
  return [0, 1].map(axis => [(box.min[axis] - origin[axis]) / direction[axis], (box.max[axis] - origin[axis]) / direction[axis]].sort((a, b) => a - b));
}
function SlabTimes() {
  const box = { min: [3, 1], max: [6, 3] };
  const [origin, direction] = [[0, 0.2], unit([1, 0.42])];
  const [across, upward] = slabs(origin, direction, box);
  const [enter, leave] = [Math.max(across[0], upward[0]), Math.min(across[1], upward[1])];
  const at = ([x, y]) => [30 + x * 27, 132 - y * 32];
  const point = t => at([origin[0] + t * direction[0], origin[1] + t * direction[1]]);
  const bar = t => 262 + t * 15;
  return <>
    <rect x={at([3, 3])[0]} y="16" width="81" height="124" fill={tone.shape} fillOpacity=".12" /><rect x="22" y={at([0, 3])[1]} width="206" height="64" fill={tone.normal} fillOpacity=".12" />
    <rect x={at([3, 3])[0]} y={at([3, 3])[1]} width="81" height="64" fill="none" stroke={c.ink} strokeWidth="2.4" />
    <Ray from={at(origin)} to={point(7.6)} /><Dot x={point(enter)[0]} y={point(enter)[1]} tone={tone.good} r={5.5} /><Dot x={point(leave)[0]} y={point(leave)[1]} tone={tone.good} r={5.5} open />
    {[[across, tone.shape, 'between the sides', 46], [upward, tone.normal, 'between top and base', 92], [[enter, leave], tone.good, 'in both: a hit', 138]].map(([[a, b], colour, name, y]) => <g key={name}><path d={`M${bar(0)} ${y}H${bar(8.4)}`} stroke={c.grid} strokeWidth="2" /><path d={`M${bar(a)} ${y}H${bar(b)}`} stroke={colour} strokeWidth="8" /><Text x={252} y={y - 12} anchor="start" tone={colour}>{name}</Text></g>)}
    <Text x={252} y={164} anchor="start" tone={c.muted}>distance along the ray</Text>
  </>;
}

const cloud = Array.from({ length: 46 }, (_, k) => k < 30 ? [0.16 + 0.17 * chance(k * 3 + 1) + 0.08 * chance(k + 77), 0.62 + 0.26 * chance(k * 5 + 2)] : [chance(k * 7 + 3), chance(k * 11 + 4)]);
export function split(points, [x, y, side], most = 4) {
  if (points.length <= most || side < 0.05) return [{ x, y, side, count: points.length }];
  const half = side / 2;
  return [[x, y], [x + half, y], [x, y + half], [x + half, y + half]].flatMap(([a, b]) => split(points.filter(([px, py]) => px >= a && px < a + half && py >= b && py < b + half), [a, b, half], most));
}
function QuarterSquares() {
  const cells = split(cloud, [0, 0, 1]);
  const [left, top, w] = [14, 10, 176];
  return <>{cells.map(({ x, y, side }) => <rect key={x + '-' + y} x={left + x * w} y={top + y * w} width={side * w} height={side * w} fill={tone.view} fillOpacity={side < 0.2 ? 0.16 : 0.03} stroke={tone.view} strokeWidth="1.3" />)}
    {cloud.map(([x, y]) => <circle key={x} cx={left + x * w} cy={top + y * w} r="2.6" fill={tone.shape} />)}
    <Text x={212} y={46} anchor="start">{cloud.length} points</Text><Text x={212} y={64} anchor="start" tone={tone.view}>{cells.length} squares</Text><Text x={212} y={104} anchor="start">A square with more than</Text><Text x={212} y={122} anchor="start">4 points is cut in four.</Text></>;
}

export const waypoints = [[0, 0.2], [2, 2.9], [4.2, 2.7], [8, 0.3]];
const route = ([x, y], left = 0) => [28 + left + x * 43, 138 - y * 34];
function TwoRoutes() {
  const drawn = make => path(samples(u => u, 0, 1, 120).map(([u]) => route(make(waypoints, u))));
  return <><path d={drawn(linePoint)} fill="none" stroke={tone.rest} strokeWidth="2.4" strokeDasharray="6 5" /><path d={drawn(curvePoint)} fill="none" stroke={tone.shape} strokeWidth="3.2" />
    {waypoints.map((p, index) => <g key={p[0]}><Dot x={route(p)[0]} y={route(p)[1]} r={6.5} tone={tone.view} /><Text x={route(p)[0] + [-14, -16, 14, 14][index]} y={route(p)[1] + [5, -4, -8, 18][index]} tone={tone.view}>{index + 1}</Text></g>)}
    <Text x={232} y={36} anchor="start" tone={tone.shape}>curve: no sudden turn</Text><Text x={8} y={170} anchor="start" tone={tone.rest}>dashed: straight parts with sharp corners</Text></>;
}

function EqualTimes() {
  const measured = measurePath(waypoints);
  const line = path(samples(u => u, 0, 1, 120).map(([u]) => curvePoint(waypoints, u)).map(p => [18 + p[0] * 21, 98 - p[1] * 21]));
  return <>{[[0, 'equal steps in u', u => curvePoint(waypoints, u), tone.bad], [202, 'equal distances', u => measured.pointAt(u), tone.good]].map(([left, name, at, colour]) => <g key={name} transform={`translate(${left} 0)`}>
    <path d={line} fill="none" stroke={tone.rest} strokeWidth="2" />{Array.from({ length: 13 }, (_, k) => { const p = at(k / 12); return <Dot key={k} x={18 + p[0] * 21} y={98 - p[1] * 21} r={3.6} tone={colour} />; })}<Text x={98} y={130} tone={colour}>{name}</Text></g>)}</>;
}

function HalfAngles() {
  const r = 74;
  const dial = (cx, end, name) => { const at = (deg, length = r) => [cx + length * Math.cos(radians(deg)), 116 - length * Math.sin(radians(deg))]; return <g key={name}>
    <path d={`M${cx} 116m${r} 0A${r} ${r} 0 0 0 ${cx} ${116 - r}`} fill="none" stroke={c.axis} strokeWidth="1.6" />
    {[[0, tone.rest], [end / 2, tone.good], [end, tone.shape]].map(([deg, colour]) => <g key={deg}><Ray from={[cx, 116]} to={at(deg)} tone={colour} width={2.8} /><Text x={at(deg, r + 21)[0]} y={at(deg, r + 16)[1] + 4} tone={colour}>{deg}°</Text></g>)}
    <Text x={cx + 32} y={152}>{name}</Text></g>; };
  return <>{dial(40, 90, 'turn of the camera')}{dial(236, 45, 'angle between quaternions')}</>;
}

function ShortWay() {
  const [x, y, r] = [104, 96, 62];
  const at = (heading, length = r) => [x + length * Math.sin(radians(heading)), y - length * Math.cos(radians(heading))];
  const arc = (from, to, length) => path(samples(h => h, from, to, 80).map(([h]) => at(h, length)));
  return <><circle cx={x} cy={y} r={r} fill="none" stroke={c.axis} strokeWidth="1.4" /><path d={arc(-10, 10, r + 9)} fill="none" stroke={tone.good} strokeWidth="6" /><path d={arc(10, 350, r - 10)} fill="none" stroke={tone.bad} strokeWidth="3" strokeDasharray="6 5" />
    <Ray from={[x, y]} to={at(-10)} tone={tone.view} /><Ray from={[x, y]} to={at(10)} tone={tone.shape} /><Dot x={at(180, r - 10)[0]} y={at(180, r - 10)[1]} tone={tone.bad} r={5.5} />
    <Text x={68} y={20} tone={tone.view}>350°</Text><Text x={138} y={20} tone={tone.shape}>10°</Text><Text x={x} y={180} tone={tone.bad}>180°</Text>
    <Text x={198} y={48} anchor="start" tone={tone.good}>short way: 20° through north</Text><Text x={198} y={106} anchor="start" tone={tone.bad}>plain average of 350 and 10:</Text><Text x={198} y={124} anchor="start" tone={tone.bad}>180°, the wrong side</Text></>;
}

const eye = [0.4, 3.1];
const wedge = 23;
export function chunkGrid(columns = 8, rows = 6) {
  const inWedge = ([x, y]) => Math.abs(Math.atan2(y - eye[1], x - eye[0])) <= radians(wedge) && x < 7.1;
  return Array.from({ length: columns * rows }, (_, index) => { const [x, y] = [index % columns, Math.floor(index / columns)]; let seen = false; for (let i = 0; i <= 12; i += 1) for (let j = 0; j <= 12; j += 1) if (inWedge([x + i / 12, y + j / 12])) seen = true; return { x, y, seen }; });
}
function ChunkCulling() {
  const cell = 30;
  const at = ([x, y]) => [12 + x * cell, 10 + y * cell];
  const chunks = chunkGrid();
  const kept = chunks.filter(({ seen }) => seen).length;
  const reach = 6.7;
  return <>
    {chunks.map(({ x, y, seen }) => <g key={x + '-' + y}><rect x={at([x, y])[0] + 1} y={at([x, y])[1] + 1} width={cell - 2} height={cell - 2} fill={seen ? tone.good : tone.rest} fillOpacity={seen ? 0.2 : 0.05} stroke={seen ? tone.good : c.grid} strokeWidth="1.2" />
      {[[8, 9], [20, 7], [13, 20], [23, 22]].map(([dx, dy]) => <circle key={dx} cx={at([x, y])[0] + dx} cy={at([x, y])[1] + dy} r="2" fill={seen ? tone.shape : tone.rest} />)}</g>)}
    <Shape points={[at(eye), at([eye[0] + reach, eye[1] - reach * Math.tan(radians(wedge))]), at([eye[0] + reach, eye[1] + reach * Math.tan(radians(wedge))])]} tone={tone.view} opacity={0.08} /><Eye x={at(eye)[0]} y={at(eye)[1]} />
    <Text x={266} y={42} anchor="start" tone={tone.good}>{kept} groups sent</Text><Text x={266} y={66} anchor="start" tone={tone.rest}>{chunks.length - kept} left out</Text><Text x={266} y={108} anchor="start">4 markers</Text><Text x={266} y={126} anchor="start">in each group</Text>
  </>;
}

function FrameTimes() {
  const x = ms => 58 + ms * 13;
  const track = (y, name, processor, graphics, wait) => <g key={name}><Head x={8} y={y}>{name}</Head>
    <Text x={48} y={y + 27} anchor="end">CPU</Text><Text x={48} y={y + 53} anchor="end">GPU</Text>
    <rect x={x(0)} y={y + 12} width={processor * 13} height="20" fill={tone.shape} fillOpacity=".45" stroke={tone.shape} /><rect x={x(wait)} y={y + 38} width={graphics * 13} height="20" fill={tone.view} fillOpacity=".45" stroke={tone.view} /></g>;
  return <>{track(18, 'too many draw calls', 21, 6, 15)}{track(92, 'too many shaded pixels', 5, 20, 2)}
    <path d={`M${x(16.67)} 8V158`} stroke={tone.bad} strokeWidth="2" strokeDasharray="5 4" /><Text x={x(16.67)} y={176} tone={tone.bad}>next picture due: 16.7 ms</Text><Text x={x(0)} y={176} tone={c.muted}>0</Text></>;
}

function DrawCalls() {
  const lane = (y, name, marks, colour) => <g key={name}><Head x={8} y={y} tone={colour}>{name}</Head>
    {marks.map(({ at, w, setup }, index) => <rect key={index} x={at} y={y + 12} width={w} height="26" fill={setup ? tone.rest : tone.shape} fillOpacity={setup ? 0.25 : 0.7} stroke={setup ? tone.rest : tone.shape} strokeWidth="1" />)}</g>;
  const single = Array.from({ length: 8 }, (_, k) => [{ at: 10 + k * 47, w: 33, setup: true }, { at: 44 + k * 47, w: 11 }]).flat();
  const batch = [{ at: 10, w: 33, setup: true }, ...Array.from({ length: 8 }, (_, k) => ({ at: 44 + k * 12, w: 11 }))];
  return <>{lane(18, '8 towers, 8 draw calls', single, tone.bad)}{lane(82, '8 towers, 1 instanced draw call', batch, tone.good)}
    <Text x={158} y={114} anchor="start">finished</Text><Text x={8} y={150} anchor="start"><tspan fill={tone.rest}>grey: setting up a call</tspan>, <tspan fill={tone.shape}>blue: drawing one tower</tspan></Text></>;
}

function CoarseHill() {
  const at = ([x, y]) => [14 + x * 46, 82 - y * 32];
  const { points, worst, gap, line } = simplify(8);
  const x = at([worst, 0])[0];
  return <><path d={path(samples(ridge, 0, 8, 160).map(at))} fill="none" stroke={tone.shape} strokeWidth="3" /><path d={path(points.map(at))} fill="none" stroke={tone.view} strokeWidth="2.4" strokeDasharray="7 4" />{points.map(p => <Dot key={p[0]} x={at(p)[0]} y={at(p)[1]} r={4} tone={tone.view} />)}
    <path d={`M${x} ${at([0, ridge(worst)])[1]}V${at([0, line(worst)])[1]}`} stroke={tone.bad} strokeWidth="5" />
    <Text x={8} y={164} anchor="start"><tspan fill={tone.shape}>full detail</tspan>, <tspan fill={tone.view}>9 corners</tspan>, <tspan fill={tone.bad}>largest gap: {gap.toFixed(2)} m</tspan></Text></>;
}

function ErrorDistance() {
  return <FigurePlot x={48} y={28} w={330} h={126} xDomain={[0, 500]} yDomain={[0, 8]} xTicks={[0, 100, 200, 300, 400, 500]} yTicks={[0, 2, 4, 6, 8]} xLabel="Distance (m)" yLabel="Error on the screen (pixels)">{(px, py) => { const limit = 1080 * 0.5 / (2 * Math.tan(radians(30))); return <>
    <rect x={px(limit)} y={py(8)} width={px(500) - px(limit)} height={py(0) - py(8)} fill={tone.good} fillOpacity=".12" />
    <path d={`M${px(0)} ${py(1)}H${px(500)}`} stroke={tone.bad} strokeWidth="1.8" strokeDasharray="6 4" /><Curve points={samples(d => screenError(0.5, d), screenError(0.5, 8), 500, 160)} px={px} py={py} tone={tone.shape} width={3} /><Dot x={px(limit)} y={py(1)} r={6} tone={tone.good} />
    <Text x={px(140)} y={py(5.6)} anchor="start" tone={tone.shape}>gap of 0.5 m</Text><Text x={px(262)} y={py(3)} anchor="start" tone={tone.good}>from {limit.toFixed(0)} m: under 1 pixel</Text></>; }}</FigurePlot>;
}

function RecordSubmit() {
  const mark = (x, y, w, colour, key) => <rect key={key} x={x} y={y} width={w} height="20" fill={colour} fillOpacity=".5" stroke={colour} strokeWidth="1" />;
  return <>
    <Head x={8} y={18}>WebGL2: settings change call by call</Head><Text x={46} y={45} anchor="end">CPU</Text><Text x={46} y={71} anchor="end">GPU</Text>
    {[0, 1, 2, 3].flatMap(k => [mark(56 + k * 80, 30, 34, tone.rest, 's' + k), mark(92 + k * 80, 30, 14, tone.shape, 'd' + k), mark(110 + k * 80, 56, 38, tone.view, 'g' + k)])}
    <Head x={8} y={106}>WebGPU: record a list, then submit it</Head><Text x={46} y={133} anchor="end">CPU</Text><Text x={46} y={159} anchor="end">GPU</Text>
    {mark(56, 118, 48, tone.rest, 'p')}{[0, 1, 2, 3].map(k => mark(112 + k * 18, 118, 14, tone.shape, 'r' + k))}<Ray from={[186, 128]} to={[208, 150]} tone={c.ink} />{[0, 1, 2, 3].map(k => mark(212 + k * 42, 144, 38, tone.view, 'e' + k))}
    <Text x={218} y={133} anchor="start">submit</Text>
    <Text x={8} y={188} anchor="start"><tspan fill={tone.rest}>grey: settings</tspan>, <tspan fill={tone.shape}>blue: draw commands</tspan>, <tspan fill={tone.view}>orange: work</tspan></Text></>;
}

function WorkGroups() {
  const cell = 7.4;
  const [columns, rows] = [20, 18];
  return <>{Array.from({ length: 9 }, (_, k) => [k % 3, Math.floor(k / 3)]).map(([x, y]) => <rect key={x + '-' + y} x={12 + x * 8 * cell} y={10 + y * 8 * cell} width={8 * cell} height={8 * cell} fill={tone.bad} fillOpacity=".12" />)}
    <rect x="12" y="10" width={columns * cell} height={rows * cell} fill={tone.good} fillOpacity=".35" /><PixelGrid x={12} y={10} cell={cell} columns={24} rows={24} /><PixelGrid x={12} y={10} cell={cell * 8} columns={3} rows={3} tone={c.ink} width={1.8} />
    <Text x={212} y={42} anchor="start" tone={tone.good}>20 × 18 = 360 cells</Text><Text x={212} y={76} anchor="start">9 groups of 8 × 8</Text><Text x={212} y={94} anchor="start">make 576 runs</Text><Text x={212} y={128} anchor="start" tone={tone.bad}>216 runs lie outside</Text><Text x={212} y={146} anchor="start" tone={tone.bad}>and must do nothing</Text></>;
}

export function smooth(values, inPlace) {
  const source = [...values];
  const target = inPlace ? source : [...values];
  for (let k = 1; k < values.length - 1; k += 1) target[k] = (source[k - 1] + source[k] + source[k + 1]) / 3;
  return target;
}
function TwoBuffers() {
  const start = [0, 0, 0, 9, 0, 0, 0, 0];
  return <>{[['before', start, tone.rest], ['same buffer', smooth(start, true), tone.bad], ['second buffer', smooth(start, false), tone.good]].map(([name, values, colour], index) => { const x = 10 + index * 131; return <g key={name}><path d={`M${x} 118h118`} stroke={c.axis} strokeWidth="1.6" />{values.map((value, k) => <rect key={k} x={x + 2 + k * 14.5} y={118 - value * 11} width="12" height={value * 11} fill={colour} fillOpacity=".6" />)}<Text x={x + 59} y={140} tone={colour}>{name}</Text></g>; })}</>;
}

export default {
  'gfx-ray-tracing-fundamentals': [178, SphereHits],
  'shadow-rays': [178, ShadowRays],
  'bending-rays': [178, BendingRays],
  'sample-noise': [160, SampleNoise],
  'gfx-scene-graphs-bvh': [180, TowerParts],
  'group-boxes': [220, GroupBoxes],
  'slab-times': [174, SlabTimes],
  'quarter-squares': [196, QuarterSquares],
  'gfx-animation-interpolation': [180, TwoRoutes],
  'equal-times': [140, EqualTimes],
  'half-angles': [162, HalfAngles],
  'short-way': [190, ShortWay],
  'gfx-gpu-architecture-perf': [200, ChunkCulling],
  'frame-times': [186, FrameTimes],
  'draw-calls': [160, DrawCalls],
  'coarse-hill': [174, CoarseHill],
  'error-distance': [202, ErrorDistance],
  'gfx-webgl-webgpu-apis': [198, RecordSubmit],
  'work-groups': [198, WorkGroups],
  'two-buffers': [150, TwoBuffers],
};
