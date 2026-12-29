import React from 'react';
import { c, Cross, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { generateTerrain } from '../examples/hex-world.js';
import { blendPose, cullReeds, detailLevels, idlePose, solveLeg, switches, walkPose } from '../labs/bodies.js';
import { Bar, Dot, Eye, Floor, ground, Head, HexTiles, Lantern, Line, Pawn, hexCentre, Ray, Reeds, Scale, Screen, Shape, Stick, Text, tone, Worker } from '../parts.jsx';

const habitat = generateTerrain(7);
function TwoCameras() {
  const map = { x: 26, y: 30, r: 11 };
  const depth = [[8, 0.42], [5, 0.62], [3, 1]];
  return <>
    <defs><clipPath id="gse-over"><rect x="2" y="2" width="180" height="128" rx="5" /></clipPath><clipPath id="gse-across"><rect x="2" y="2" width="180" height="128" rx="5" /></clipPath></defs>
    <Screen x={8} y={20} w={184} h={132}><g clipPath="url(#gse-over)"><HexTiles terrain={habitat} {...{ ...map, x: -2, y: 12, r: 13 }} />{[[25, 0], [23, 1], [16, 2]].map(([cell, id]) => <Pawn key={id} x={hexCentre(cell, { x: -2, y: 12, r: 13 })[0]} y={hexCentre(cell, { x: -2, y: 12, r: 13 })[1]} id={id} r={7.5} />)}</g></Screen>
    <Screen x={208} y={20} w={184} h={132}><g clipPath="url(#gse-across)"><rect x="2" y="2" width="180" height="46" fill={ground.water} fillOpacity=".45" /><rect x="2" y="46" width="180" height="84" fill={ground.land} fillOpacity=".7" />
      {depth.map(([d, s], k) => <Worker key={d} x={[52, 92, 142][k]} ground={48 + 62 * s} scale={1.45 * s} />)}<Reeds x={20} ground={96} count={4} height={36} tone={tone.good} /></g></Screen>
    <Text x={100} y={174}>from above</Text><Text x={300} y={174}>across the marsh</Text><Text x={200} y={200}>The three workers are the same size in the world.</Text>
  </>;
}

function Layers() {
  const sheet = (x, y, colour, fill, children) => <g transform={`translate(${x} ${y})`}><path d="M0 40L60 0H190L130 40Z" fill={colour} fillOpacity={fill} stroke={colour} strokeWidth="2" strokeLinejoin="round" />{children}</g>;
  return <>
    {sheet(20, 132, ground.land, 0.65, <path d="M40 30L70 10H110L80 30Z" fill={ground.water} />)}<Text x={222} y={160} anchor="start">1. ground and water</Text>
    {sheet(20, 78, tone.world, 0.08, <><Worker x={70} ground={28} scale={0.75} /><Worker x={118} ground={22} scale={0.75} loaded /></>)}<Text x={222} y={106} anchor="start">2. workers and reeds</Text>
    {sheet(20, 24, tone.view, 0.1, <><rect x="62" y="8" width="44" height="17" rx="3" fill={c.plot} stroke={tone.view} strokeWidth="1.8" /><Text x={84} y={21.5}>12</Text></>)}<Text x={222} y={52} anchor="start">3. counters and menus</Text>
    <Ray from={[212, 172]} to={[212, 30]} tone={c.axis} /><Text x={222} y={24} anchor="start" tone={c.muted}>drawn later, lies on top</Text>
  </>;
}

function Spaces() {
  // The camera at (10, 8) m sees 32 × 18 m. World and picture use the same 7 units for one metre, which is 20 pixels.
  const s = 7; const at = ([x, y]) => [150 + (x + 6) * s, 28 + (17 - y) * s]; const pixel = ([x, y]) => [x / 20 * s, y / 20 * s];
  const [worker, lantern, camera] = [at([13, 10]), at([13, 11]), at([10, 8])]; const [seenWorker, seenLantern] = [pixel([380, 140]), pixel([380, 120])];
  const small = ([x, y]) => <Dot x={x} y={y} r={2.6} tone={tone.stock} />;
  return <>
    <Head y={18}>From the worker</Head><Ray from={[20, 122]} to={[104, 122]} tone={c.axis} /><Ray from={[40, 140]} to={[40, 34]} tone={c.axis} /><Dot x={40} y={122} r={7} /><Lantern x={40} y={69} />
    <Text x={54} y={66} anchor="start" tone={tone.stock}>lantern</Text><Text x={54} y={83} anchor="start" tone={tone.stock}>(0, 1) m</Text><Text x={54} y={142} anchor="start" tone={tone.world}>worker</Text>
    <Head x={150} y={18}>In the world (m)</Head><Ray from={[142, at([0, 0])[1]]} to={[388, at([0, 0])[1]]} tone={c.axis} /><Ray from={[at([0, 0])[0], 160]} to={[at([0, 0])[0], 22]} tone={c.axis} />
    <rect x={150} y={28} width={32 * s} height={18 * s} fill={tone.view} fillOpacity=".1" stroke={tone.view} strokeWidth="1.8" /><Dot x={camera[0]} y={camera[1]} r={3} tone={tone.view} /><Text x={camera[0]} y={camera[1] + 20} tone={tone.view}>camera (10, 8)</Text>
    <Dot x={worker[0]} y={worker[1]} r={4} />{small(lantern)}<Text x={worker[0] + 10} y={worker[1] + 12} anchor="start" tone={tone.world}>(13, 10)</Text><Text x={worker[0] + 10} y={worker[1] - 6} anchor="start" tone={tone.stock}>(13, 11)</Text>
    <Ray from={[118, 90]} to={[146, 90]} tone={c.axis} /><Ray from={[262, 158]} to={[262, 192]} tone={c.axis} />
    <Head x={8} y={210} tone={tone.view}>In the picture</Head><Text x={8} y={228} anchor="start">(pixels)</Text><Text x={8} y={262} anchor="start">20 pixels for</Text><Text x={8} y={279} anchor="start">each metre</Text>
    <Screen x={150} y={196} w={32 * s} h={18 * s}><path d={`M${16 * s} 3V${18 * s - 3}M3 ${9 * s}H${32 * s - 3}`} stroke={c.grid} strokeWidth="1.6" /><Text x={7} y={18} anchor="start" tone={c.muted}>(0, 0)</Text><Text x={16 * s} y={9 * s + 20} tone={c.muted}>(320, 180)</Text>
      <Dot x={seenWorker[0]} y={seenWorker[1]} r={4} />{small(seenLantern)}<Text x={seenWorker[0] + 10} y={seenWorker[1] + 12} anchor="start" tone={tone.world}>(380, 140)</Text><Text x={seenWorker[0] + 10} y={seenWorker[1] - 6} anchor="start" tone={tone.stock}>(380, 120)</Text></Screen>
    <Text x={8} y={346} anchor="start" tone={tone.world}>Worker: 320 + 20 × 3 = 380 and 180 − 20 × 2 = 140.</Text><Text x={8} y={364} anchor="start" tone={tone.stock}>Lantern: 1 m higher, so 180 − 20 × 3 = 120.</Text>
  </>;
}

function MapOrPerspective() {
  const row = (y, name, parallel) => <g><Head y={y - 34}>{name}</Head><Eye x={40} y={y} /><path d={`M120 ${y - 28}V${y + 28}`} stroke={tone.view} strokeWidth="3.4" />
    {[[200, tone.world], [344, tone.ask]].map(([x, colour]) => <g key={x}><path d={`M${x} ${y - 20}V${y + 20}`} stroke={colour} strokeWidth="5" />{[-20, 20].map(d => <Line key={d} from={parallel ? [120, y + d] : [48, y]} to={[x, y + d]} tone={colour} dash="4 4" width={1.6} />)}<path d={`M${120 + (colour === tone.ask ? 6 : 0)} ${y - (parallel ? 20 : 20 * 72 / (x - 48))}V${y + (parallel ? 20 : 20 * 72 / (x - 48))}`} stroke={colour} strokeWidth="5" /></g>)}</g>;
  return <>{row(54, 'Map view: parallel lines', true)}{row(140, 'Perspective: lines meet at the camera', false)}<Text x={8} y={192} anchor="start">The far reed bed is as tall as the near one.</Text></>;
}

function NearestSample() {
  return <>
    <Eye x={32} y={76} /><path d="M92 30V122" stroke={tone.view} strokeWidth="3" /><rect x="86" y="69" width="12" height="14" fill={tone.view} fillOpacity=".5" stroke={tone.view} />
    <Line from={[40, 76]} to={[190, 76]} tone={tone.view} /><Line from={[190, 76]} to={[300, 76]} tone={tone.view} dash="4 4" />
    <rect x="190" y="42" width="16" height="66" fill={tone.good} fillOpacity=".35" stroke={tone.good} strokeWidth="2" /><rect x="300" y="26" width="16" height="96" fill={tone.rest} fillOpacity=".25" stroke={tone.rest} strokeWidth="2" /><Dot x={190} y={76} tone={tone.good} /><Dot x={300} y={76} tone={tone.rest} open />
    <Text x={198} y={128} tone={tone.good}>8 m: kept</Text><Text x={308} y={142} tone={c.muted}>14 m: hidden</Text><Text x={92} y={142} tone={tone.view}>one pixel</Text>
    <Text x={8} y={172} anchor="start">The smaller distance wins, whichever was drawn first.</Text>
  </>;
}

function PassOrder() {
  const x = value => 104 + value * 90;
  return <>
    <Bar x={x(0)} y={16} w={x(1) - x(0) - 6} h={28} tone={tone.view} strong>ground</Bar><Bar x={x(1)} y={16} w={x(1) - x(0) - 6} h={28} tone={tone.view} strong>water</Bar><Bar x={x(2)} y={16} w={x(1) - x(0) - 6} h={28} tone={tone.view} strong>menus</Bar><Text x={96} y={35} anchor="end">passes</Text>
    {[['depth', x(0) + 40, x(2) - 48, x(0) + 52], ['colour', x(0) + 10, x(3) - 48, x(0) + 22]].map(([name, from, to, first], row) => { const y = 74 + row * 44; return <g key={name}><Text x={96} y={y + 16} anchor="end">{name}</Text><rect x={from} y={y} width={to - from} height="22" rx="11" fill={tone.stock} fillOpacity=".25" stroke={tone.stock} strokeWidth="1.8" />
      <Ray from={[first, 46]} to={[first, y - 1]} tone={tone.good} />{row === 0 ? <Ray from={[x(1) + 32, y - 1]} to={[x(1) + 32, 47]} tone={tone.ask} /> : <><Ray from={[x(1) + 52, 46]} to={[x(1) + 52, y - 1]} tone={tone.good} /><Ray from={[x(2) + 32, y - 1]} to={[x(2) + 32, 47]} tone={tone.ask} /></>}</g>; })}
    <Text x={x(2) + 42} y={90} anchor="start" tone={tone.stock}>free again</Text><Text x={8} y={176} anchor="start" tone={tone.good}>down: written by the pass</Text><Text x={214} y={176} anchor="start" tone={tone.ask}>up: read by the pass</Text>
  </>;
}

const inTriangle = (p, [a, b, d]) => { const side = (u, v) => (v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0]); const s = [side(a, b), side(b, d), side(d, a)]; return s.every(v => v >= 0) || s.every(v => v <= 0); };
const leaves = [[[1, 13], [7, 1], [9, 13]], [[4, 13], [11, 3], [12, 13]]];
const drawnTimes = Array.from({ length: 14 }, (_, row) => Array.from({ length: 14 }, (_, column) => leaves.filter(leaf => inTriangle([column + 0.5, row + 0.5], leaf)).length));
export const shaded = drawnTimes.flat().reduce((sum, value) => sum + value, 0);
export const covered = drawnTimes.flat().filter(Boolean).length;
function ShaderJobs() {
  const s = 9; const at = x0 => ([x, y]) => [x0 + x * s, 28 + y * s];
  return <>
    <Head x={14} y={18}>Vertex: 6 corners</Head>{leaves.map((leaf, k) => <g key={k}><Shape points={leaf.map(at(14))} tone={k ? tone.ask : tone.world} opacity={0} dash="4 3" />{leaf.map((p, j) => <Dot key={j} x={at(14)(p)[0]} y={at(14)(p)[1]} r={4.5} tone={k ? tone.ask : tone.world} />)}</g>)}
    <Head x={186} y={18}>Fragment: {shaded} colours</Head>{drawnTimes.flatMap((row, r) => row.map((value, k) => <rect key={r + '-' + k} x={186 + k * s} y={28 + r * s} width={s} height={s} fill={value === 2 ? tone.bad : tone.good} fillOpacity={value ? value * 0.35 : 0} stroke={c.grid} strokeWidth=".8" />))}
    <Text x={322} y={76} anchor="start" tone={tone.good}>once</Text><Text x={322} y={100} anchor="start" tone={tone.bad}>twice</Text><Text x={8} y={178} anchor="start">Only {covered} pixels show. The work for {shaded - covered} is wasted.</Text>
  </>;
}

const strip = cullReeds({ camera: 12, group: 40 });
function ReedCull() {
  const x = value => 14 + value * 15.5;
  return <>
    <path d={`M${x(12)} 150L${x(3)} 70H${x(21)}Z`} fill={tone.view} fillOpacity=".1" stroke={tone.view} strokeWidth="1.8" /><path d={`M${x(3)} 70V22M${x(21)} 70V22`} stroke={tone.view} strokeWidth="2" strokeDasharray="5 4" /><Eye x={x(12)} y={158} deg={90} />
    {strip.all.map((at, k) => k % 3 === 0 && <path key={k} d={`M${x(at)} 62V${40 + k * 7 % 5}`} stroke={Math.abs(at - 12) <= 9 ? tone.good : tone.rest} strokeWidth="1.8" />)}
    {strip.groups.map(group => <rect key={group.from} x={x(group.from) + 1} y="32" width={x(group.to) - x(group.from) - 2} height="38" fill="none" stroke={c.axis} strokeWidth="1.6" />)}
    <Text x={x(1.5)} y={90} tone={c.muted}>30 out</Text><Text x={x(12)} y={90} tone={tone.good}>180 of 240 in view</Text><Text x={x(22.5)} y={90} tone={c.muted}>30 out</Text>
    <Text x={8} y={194} anchor="start">Six groups of 40. Each group touches the view, so none</Text><Text x={8} y={211} anchor="start">can be left out: 6 calls draw all 240.</Text>
  </>;
}

// The camera shakes near the limit for a while and then really moves away.
const walk = Array.from({ length: 49 }, (_, k) => 20 + 1.5 * Math.sin(k * 1.3 - 0.6) + 0.5 * Math.sin(k * 2.9) + 0.6 * Math.max(0, k - 34));
const single = detailLevels(walk, { nearer: 20, farther: 20 }); const band = detailLevels(walk, { nearer: 17.5, farther: 22.5 });
const changes = levels => `${switches(levels)} ${switches(levels) === 1 ? 'change' : 'changes'}`;
function DetailBand() {
  const strip2 = (px, y, levels) => <g>{levels.map((level, k) => <rect key={k} x={px(k)} y={y} width={px(1) - px(0) + 0.3} height="16" fill={level ? tone.rest : tone.good} fillOpacity={level ? 0.35 : 0.6} />)}</g>;
  return <FigurePlot x={52} y={36} w={324} h={92} xDomain={[0, 49]} yDomain={[10, 30]} xTicks={[]} yTicks={[10, 20, 30]} yLabel="Distance to the camera (m)">
    {(px, py) => <><rect x={px(0)} y={py(22.5)} width={px(49) - px(0)} height={py(17.5) - py(22.5)} fill={tone.stock} fillOpacity=".25" /><Curve points={walk.map((value, k) => [k, value])} px={px} py={py} tone={tone.view} />
      {strip2(px, 158, single)}{strip2(px, 200, band)}<Text x={52} y={151} anchor="start" tone={tone.bad}>one limit at 20 m: {changes(single)}</Text><Text x={52} y={193} anchor="start" tone={tone.good}>limits at 17.5 and 22.5 m: {changes(band)}</Text><Text x={8} y={236} anchor="start">Green: full plant. Grey: simple plant.</Text></>}
  </FigurePlot>;
}

const rad = degrees => degrees * Math.PI / 180;
const step = walkPose(0.25);
function BlendWalk() {
  return <>
    <Floor y={118} />{[[70, idlePose, 'idle', tone.rest], [200, blendPose(idlePose, step, 0.25), '25% walk', tone.world], [330, step, 'walk', tone.rest]].map(([x, pose, name, colour]) => <g key={name}><Stick x={x} y={78} pose={pose} tone={colour} /><Text x={x} y={140}>{name}</Text></g>)}
    <Ray from={[108, 70]} to={[158, 70]} tone={c.axis} /><Ray from={[292, 70]} to={[242, 70]} tone={c.axis} /><Text x={133} y={60}>75%</Text><Text x={267} y={60}>25%</Text>
    <Text x={8} y={168} anchor="start">Every joint goes a quarter of the way to the walk.</Text>
  </>;
}

function SkinWeights() {
  const bend = 70; const points = Array.from({ length: 13 }, (_, k) => k * 10);
  const place = (s, off, smooth) => { const weight = smooth ? Math.min(1, Math.max(0, (s - 45) / 30)) : Number(s >= 60); const straight = [s - 60, off]; const a = rad(-bend); const turned = [straight[0] * Math.cos(a) - straight[1] * Math.sin(a), straight[0] * Math.sin(a) + straight[1] * Math.cos(a)]; return straight.map((value, axis) => (1 - weight) * value + weight * turned[axis]); };
  const arm = (x, smooth) => <g transform={`translate(${x} 106)`}>{[-13, 13].map(off => <path key={off} d={'M' + points.map(s => place(s, off, smooth).map(value => value.toFixed(1)).join(' ')).join('L')} fill="none" stroke={smooth ? tone.good : tone.bad} strokeWidth="2.6" strokeLinejoin="round" />)}{points.map(s => <g key={s}>{[-13, 13].map(off => <circle key={off} cx={place(s, off, smooth)[0]} cy={place(s, off, smooth)[1]} r="2.6" fill={smooth ? tone.good : tone.bad} />)}</g>)}
    <path d={`M-60 0H0L${60 * Math.cos(rad(bend))} ${-60 * Math.sin(rad(bend))}`} fill="none" stroke={c.axis} strokeWidth="4" strokeLinecap="round" strokeOpacity=".6" /><circle r="5" fill={c.plot} stroke={c.axis} strokeWidth="2.4" /></g>;
  return <>{arm(92, false)}{arm(286, true)}<Text x={100} y={150} tone={tone.bad}>each point follows one bone</Text><Text x={300} y={150} tone={tone.good}>shared near the elbow</Text><Text x={8} y={178} anchor="start">Grey: bones and joint. The arm bends by 70°.</Text></>;
}

function FootOnBank() {
  const hip = [0, 0]; const leg = (x, target, colour, wanted = target) => { const { knee, foot, miss } = solveLeg(hip, target, 40, 40); return <g transform={`translate(${x} 44)`}><path d={`M0 0L${knee.map(v => v.toFixed(1)).join(' ')}L${foot.map(v => v.toFixed(1)).join(' ')}`} fill="none" stroke={colour} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />{[hip, knee, foot].map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r="5" fill={c.plot} stroke={colour} strokeWidth="2.4" />)}<path d={`M${wanted[0] - 6} ${wanted[1]}h12M${wanted[0]} ${wanted[1] - 6}v12`} stroke={tone.ask} strokeWidth="2.4" />{miss > 1 && <Line from={foot} to={target} tone={tone.bad} dash="3 3" />}</g>; };
  const bank = (x, h) => <path d={`M${x - 46} 126H${x - 6}L${x + 14} ${126 - h}H${x + 46}`} fill="none" stroke={c.axis} strokeWidth="2.4" strokeLinejoin="round" />;
  return <>
    {bank(66, 22)}{leg(66, [16, 78], tone.rest, [16, 60])}<Text x={66} y={150} tone={tone.bad}>goes into the bank</Text>{bank(200, 22)}{leg(200, [16, 60], tone.good)}<Text x={200} y={150} tone={tone.good}>knee bends</Text><path d="M278 104H340V128H390" fill="none" stroke={c.axis} strokeWidth="2.4" strokeLinejoin="round" />{leg(322, [34, 84], tone.stock)}<Text x={334} y={150} tone={tone.stock}>too far: stops short</Text>
    <Text x={8} y={180} anchor="start">Cross: where the foot should land.</Text>
  </>;
}

function ParticleCap() {
  const born = [0, 30, 60, 20, 45, 0, 0, 40, 0, 0, 0, 0]; const life = 4;
  const count = cap => { const live = []; return born.map((add, t) => { while (live.length && live[0] <= t - life) live.shift(); for (let k = 0; k < add; k += 1) { if (live.length >= cap) live.shift(); live.push(t); } return live.length; }); };
  const [open, capped] = [count(1e9), count(80)];
  return <FigurePlot x={48} y={36} w={330} h={124} xDomain={[0, 12]} yDomain={[0, 160]} xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 80, 160]} yLabel="Bits of fluff in the air" xLabel="Time (s)">
    {(px, py) => <>{open.map((value, t) => <rect key={t} x={px(t) + 2} y={py(value)} width={px(1) - px(0) - 4} height={py(0) - py(value)} fill={tone.bad} fillOpacity=".18" stroke={tone.bad} strokeDasharray="4 3" />)}{capped.map((value, t) => <rect key={t} x={px(t) + 2} y={py(value)} width={px(1) - px(0) - 4} height={py(0) - py(value)} fill={tone.good} fillOpacity=".45" />)}
      <path d={`M${px(0)} ${py(80)}L${px(12)} ${py(80)}`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="5 4" /><Text x={px(7.4)} y={py(140)} anchor="start" tone={tone.bad}>without a limit</Text><Text x={px(8.3)} y={py(90)} anchor="start">limit of 80</Text></>}
  </FigurePlot>;
}

export default {
  'from-world-to-pixel': [210, TwoCameras],
  'layers-in-order': [186, Layers],
  'world-views': [374, Spaces],
  'map-or-perspective': [202, MapOrPerspective],
  'nearest-sample': [182, NearestSample],
  'passes-and-visibility': [186, PassOrder],
  'shader-jobs': [188, ShaderJobs],
  'reed-cull': [220, ReedCull],
  'detail-band': [246, DetailBand],
  'poses-and-particles': [178, BlendWalk],
  'skin-weights': [188, SkinWeights],
  'foot-on-bank': [190, FootOnBank],
  'particle-cap': [208, ParticleCap],
};
