import React from 'react';
import { c, Cross, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { Turn } from '../../../components/lab/MotionFigure.jsx';
import { field, gridPairs, settleStack, springRun, wallImpulse } from '../labs/bodies.js';
import { integrateMotion } from '../labs/models.js';
import { Bar, Cart, Dot, Floor, Head, Line, Ray, Scale, Shape, Span, Text, tone, Worker } from '../parts.jsx';

function ThinGate() {
  return <>
    <Floor y={92} /><rect x="206" y="36" width="7" height="56" fill={tone.rest} />
    <Cart x={76} ground={92} scale={1.3} /><Cart x={312} ground={92} scale={1.3} />
    <Ray from={[112, 40]} to={[190, 40]} tone={tone.world} dash="5 4" /><Ray from={[222, 40]} to={[300, 40]} tone={tone.world} dash="5 4" />
    <Text x={76} y={116}>this update</Text><Text x={312} y={116}>next update</Text><Text x={210} y={116}>gate</Text>
    <Text x={8} y={146} anchor="start">The cart is never recorded at the gate.</Text>
  </>;
}

function ShapeAndPicture() {
  return <>
    <Floor x1={20} x2={170} y={132} />{[36, 60, 84, 108, 132, 156].map((x, k) => <path key={x} d={`M${x} 132V${56 - 14 * Math.sin(k / 5 * Math.PI)}l-4 -9 4 -8 4 8 -4 9`} fill="none" stroke={tone.view} strokeWidth="2.4" strokeLinejoin="round" />)}
    <path d="M32 104H160M32 74H160M36 104Q48 74 60 104T84 104T108 104T132 104T156 104" fill="none" stroke={tone.view} strokeWidth="2" /><Text x={96} y={156}>picture of the gate</Text>
    <Floor x1={230} x2={380} y={132} /><rect x="242" y="26" width="126" height="106" fill={tone.world} fillOpacity=".16" stroke={tone.world} strokeWidth="2.4" /><Text x={305} y={156}>shape used for contact</Text>
  </>;
}

function Responses() {
  const wall = x => <g><path d={`M${x} 26V124`} stroke={c.axis} strokeWidth="4" />{[0, 1, 2, 3, 4, 5].map(k => <path key={k} d={`M${x + 2} ${32 + k * 17}l7 -7`} stroke={c.axis} strokeWidth="1.2" />)}</g>;
  return <>
    {[['bounce', 110], ['slide', 240], ['stop', 370]].map(([name, x]) => <g key={name}>{wall(x)}<Ray from={[x - 84, 116]} to={[x - 10, 76]} tone={tone.world} />
      {name === 'bounce' && <Ray from={[x - 10, 74]} to={[x - 76, 38]} tone={tone.good} />}{name === 'slide' && <Ray from={[x - 9, 72]} to={[x - 9, 30]} tone={tone.good} />}{name === 'stop' && <Dot x={x - 9} y={74} r={6} tone={tone.good} />}
      <Text x={x - 40} y={148}>{name}</Text></g>)}
    <Text x={8} y={176} anchor="start">Seen from above: blue before the contact, green after it.</Text>
  </>;
}

const plotAt = (ox, oy, s) => ([x, y]) => [ox + x * s, oy - y * s];
function VelocityArrow() {
  const at = plotAt(74, 72, 44);
  return <>
    {Array.from({ length: 6 }, (_, k) => <g key={k}><path d={`M${at([k - 1, 0])[0]} 20V182`} stroke={c.grid} />{k < 4 && <path d={`M20 ${at([0, 1 - k])[1]}H290`} stroke={c.grid} />}</g>)}
    <Ray from={[24, 72]} to={[292, 72]} tone={c.axis} /><Ray from={[74, 180]} to={[74, 18]} tone={c.axis} /><Text x={300} y={77} anchor="start">x, right</Text><Text x={84} y={24} anchor="start">y, up</Text>
    <Line from={at([0, 0])} to={at([3, 0])} tone={tone.world} width={3} dash="5 4" /><Line from={at([3, 0])} to={at([3, -2])} tone={tone.world} width={3} dash="5 4" /><Ray from={at([0, 0])} to={at([3, -2])} tone={tone.view} width={3.4} />
    <Text x={142} y={62} tone={tone.world}>3 m right</Text><Text x={214} y={120} anchor="start" tone={tone.world}>2 m down</Text><Text x={120} y={150} anchor="end" tone={tone.view}>(3, −2)</Text>
    <Text x={8} y={204} anchor="start">The arrow shows how far the cart moves in one second.</Text>
  </>;
}

function AlongNormal() {
  const at = plotAt(86, 128, 40);
  return <>
    <Floor x1={16} x2={330} y={128} />{Array.from({ length: 19 }, (_, k) => <path key={k} d={`M${26 + k * 16} 129l-6 7`} stroke={c.axis} strokeWidth="1.2" />)}
    <Ray from={at([0, 2])} to={at([3, 0])} tone={tone.view} width={3.2} /><Ray from={at([0, 2])} to={at([0, 0.06])} tone={tone.bad} width={3} /><Ray from={at([0, 0])} to={at([2.95, 0])} tone={tone.good} width={3} />
    <Ray from={[270, 128]} to={[270, 88]} tone={c.ink} width={2.6} /><Text x={280} y={104} anchor="start">normal (0, 1)</Text>
    <Text x={78} y={84} anchor="end" tone={tone.bad}>into it: −2</Text><Text x={150} y={156} tone={tone.good}>along it: 3</Text><Text x={152} y={66} anchor="start" tone={tone.view}>velocity (3, −2)</Text>
    <Text x={8} y={184} anchor="start">3 × 0 + (−2) × 1 = −2 m/s along the normal.</Text>
  </>;
}

function NormalSigns() {
  return <>
    {[[68, [-0.7, -0.7], 'below zero', 'comes closer', tone.bad], [200, [1, 0], 'zero', 'stays level', tone.rest], [332, [0.7, 0.7], 'above zero', 'moves away', tone.good]].map(([x, [dx, dy], sign, words, colour]) => <g key={sign}>
      <Floor x1={x - 56} x2={x + 56} y={96} /><Ray from={[x + (dx < 0 ? 52 : dx > 0 && dy === 0 ? -30 : -30), dy < 0 ? 46 : dy > 0 ? 86 : 78]} to={dy < 0 ? [x + 8, 90] : dy > 0 ? [x + 14, 42] : [x + 34, 78]} tone={colour} width={3} />
      <Ray from={[x - 42, 96]} to={[x - 42, 52]} tone={c.ink} width={2} /><Text x={x} y={120} tone={colour}>{sign}</Text><Text x={x} y={138}>{words}</Text></g>)}
    <Text x={8} y={166} anchor="start">Upright: the normal. Coloured: the velocity.</Text>
  </>;
}

function AxisChoice() {
  const panel = (x, down) => <g><Head x={x} y={18}>{down ? 'Down is positive' : 'Up is positive'}</Head><Ray from={[x + 26, down ? 36 : 140]} to={[x + 26, down ? 148 : 30]} tone={c.axis} /><Dot x={x + 72} y={58} r={8} tone={tone.world} /><Ray from={[x + 72, 70]} to={[x + 72, 122]} tone={tone.view} width={3} />
    <Text x={x + 88} y={92} anchor="start" tone={tone.view}>{down ? '+2 m/s²' : '−2 m/s²'}</Text><Text x={x + 88} y={62} anchor="start">falls</Text></g>;
  return <>{panel(14, false)}{panel(214, true)}<Text x={8} y={176} anchor="start">The same fall. Only the sign on paper differs.</Text></>;
}

function EulerAreas() {
  const panel = (x, method, colour, name) => <FigurePlot x={x} y={44} w={92} h={100} xDomain={[0, 1]} yDomain={[0, 2]} xTicks={[0, 0.5, 1]} yTicks={x < 60 ? [0, 1, 2] : []}>
    {(px, py) => <>{method && [0, 1].map(k => { const v = method === 'explicit' ? k : k + 1; return v > 0 && <rect key={k} x={px(k / 2)} y={py(v)} width={px(0.5) - px(0)} height={py(0) - py(v)} fill={colour} fillOpacity=".3" stroke={colour} strokeWidth="1.6" />; })}
      {!method && <path d={`M${px(0)} ${py(0)}L${px(1)} ${py(2)}V${py(0)}Z`} fill={tone.good} fillOpacity=".3" />}<Curve points={[[0, 0], [1, 2]]} px={px} py={py} tone={tone.good} width={2.4} dash={method ? '4 3' : undefined} />
      <Text x={px(0.5)} y={py(2) - 10} tone={colour}>{name}</Text></>}
  </FigurePlot>;
  return <>
    {panel(38, 'explicit', tone.bad, 'old speed')}{panel(162, null, tone.good, 'exact')}{panel(286, 'semi', tone.world, 'new speed')}
    <Text x={84} y={186} tone={tone.bad}>{integrateMotion(2, 'explicit').positions.at(-1)} m</Text><Text x={208} y={186} tone={tone.good}>1 m</Text><Text x={332} y={186} tone={tone.world}>{integrateMotion(2, 'semi').positions.at(-1)} m</Text>
    <Text x={8} y={212} anchor="start">Speed over one second. The area is the distance.</Text>
  </>;
}

function MassAndPush() {
  const x = value => 60 + value * 74;
  return <>
    {[[1, 0, 'mass 1'], [2, 1, 'mass 2']].map(([mass, row, name]) => { const y = 62 + row * 74; return <g key={mass}><Floor x1={20} x2={380} y={y} /><Cart x={x(0)} ground={y} faint /><Cart x={x(4 / mass)} ground={y} />{mass === 2 && <><Bar x={x(0) - 13} y={y - 38} w={26} h={12} tone={tone.rest} /><Bar x={x(2) - 13} y={y - 38} w={26} h={12} tone={tone.world} strong /></>}
      <Ray from={[x(0) + 24, y - 15]} to={[x(0) + 62, y - 15]} tone={tone.ask} width={4} /><Text x={20} y={y - 44} anchor="start">{name}</Text></g>; })}
    <Scale at={x} from={0} to={4} y={146} ticks={[0, 2, 4]} format={value => value + ' m'} /><Text x={8} y={192} anchor="start">The same push for the same time: half as far.</Text>
  </>;
}

const springs = { explicit: springRun('explicit', 0.5, 18), semi: springRun('semi', 0.5, 18) };
function SpringStability() {
  return <FigurePlot x={44} y={36} w={336} h={134} xDomain={[0, 9]} yDomain={[-5, 5]} xTicks={[0, 3, 6, 9]} yTicks={[-5, 0, 5]} yLabel="Position (m)" xLabel="Time (s)">
    {(px, py) => <><Curve points={samples(Math.cos, 0, 9)} px={px} py={py} tone={tone.good} dash="5 4" /><Curve points={springs.explicit} px={px} py={py} tone={tone.bad} /><Curve points={springs.semi} px={px} py={py} tone={tone.world} />
      <Text x={px(0.4)} y={py(3.4)} anchor="start" tone={tone.bad}>old speed: grows</Text><Text x={px(0.4)} y={py(-3.8)} anchor="start" tone={tone.world}>new speed: stays</Text></>}
  </FigurePlot>;
}

function SweptSlab() {
  const x = value => 34 + value * 106;
  return <>
    <rect x={x(2)} y={30} width={x(2.5) - x(2)} height={70} fill={tone.rest} fillOpacity=".25" stroke={tone.rest} strokeWidth="2" /><Text x={x(2.25)} y={22}>slab</Text>
    <Line from={[x(0), 66]} to={[x(3), 66]} tone={tone.view} dash="5 4" width={2.6} /><Dot x={x(0)} y={66} r={7} open /><Dot x={x(3)} y={66} r={7} open /><Dot x={x(2)} y={66} r={6} tone={tone.good} />
    <Text x={x(0)} y={92}>start</Text><Text x={x(3)} y={92}>end</Text><Text x={x(2) - 10} y={52} anchor="end" tone={tone.good}>hit after 0.333 s</Text>
    <Scale at={x} from={0} to={3.2} y={118} ticks={[0, 1, 2, 3]} format={value => value + ' m'} /><Text x={8} y={166} anchor="start">Both ends are clear. The path between them is not.</Text>
  </>;
}

const bodies = field(24, 0.15, 9);
const cell = 10;
const pairs = gridPairs(bodies, cell);
function BroadGrid() {
  const s = 2.05; const at = ([x, y]) => [14 + x * s, 12 + y * s]; const picked = bodies.map((p, k) => [k, Math.floor(p[0] / cell), Math.floor(p[1] / cell)]).filter(([k]) => k === 4)[0];
  return <>
    {Array.from({ length: 64 }, (_, k) => { const [cx, cy] = [k % 8, Math.floor(k / 8)]; const near = Math.abs(cx - picked[1]) <= 1 && Math.abs(cy - picked[2]) <= 1; return <rect key={k} x={at([cx * cell, 0])[0]} y={at([0, cy * cell])[1]} width={cell * s} height={cell * s} fill={near ? tone.good : c.plot} fillOpacity={near ? 0.18 : 1} stroke={c.axis} strokeWidth="1" />; })}
    {bodies.map((p, k) => { const near = Math.abs(Math.floor(p[0] / cell) - picked[1]) <= 1 && Math.abs(Math.floor(p[1] / cell) - picked[2]) <= 1; return <Dot key={k} x={at(p)[0]} y={at(p)[1]} r={k === 4 ? 6.5 : 4} tone={k === 4 ? tone.view : near ? tone.good : tone.rest} />; })}
    <Text x={196} y={36} anchor="start" tone={tone.view}>orange cart: which are near?</Text><Text x={196} y={60} anchor="start" tone={tone.good}>only its own square and</Text><Text x={196} y={77} anchor="start" tone={tone.good}>the squares around it</Text>
    <Text x={196} y={112} anchor="start">all pairs: {pairs.all}</Text><Text x={196} y={132} anchor="start" tone={tone.good}>pairs left to check: {pairs.candidates}</Text>
  </>;
}

function CircleGap() {
  const s = 92; const y = 74;
  return <>
    {[106, 106 + s].map(x => <g key={x}><rect x={x - 0.4 * s} y={y - 0.4 * s} width={0.8 * s} height={0.8 * s} fill="none" stroke={tone.rest} strokeDasharray="4 3" /><circle cx={x} cy={y} r={0.4 * s} fill={tone.world} fillOpacity=".18" stroke={tone.world} strokeWidth="2.2" /><Dot x={x} y={y} r={3} /></g>)}
    <Line from={[106, y]} to={[106 + 0.4 * s, y]} tone={tone.world} /><Line from={[106 + s, y]} to={[106 + 0.6 * s, y]} tone={tone.world} /><Text x={124} y={y - 8}>0.4</Text><Text x={180} y={y - 8}>0.4</Text>
    <Span x1={106} x2={106 + s} y={132} label="1 m between the centres" below /><Text x={270} y={66} anchor="start">0.4 + 0.4 = 0.8 m</Text><Text x={270} y={88} anchor="start" tone={tone.good}>less than 1 m:</Text><Text x={270} y={105} anchor="start" tone={tone.good}>no contact</Text>
  </>;
}

function BoxesNotShapes() {
  const tri = [[34, 130], [34, 34], [128, 130]]; const other = [[84, 24], [178, 24], [178, 112]];
  return <>
    <rect x="34" y="34" width="94" height="96" fill={tone.rest} fillOpacity=".08" stroke={tone.rest} strokeDasharray="5 4" strokeWidth="1.8" /><rect x="84" y="24" width="94" height="88" fill={tone.rest} fillOpacity=".08" stroke={tone.rest} strokeDasharray="5 4" strokeWidth="1.8" />
    <Shape points={tri} tone={tone.world} opacity={0.3} /><Shape points={other} tone={tone.ask} opacity={0.25} />
    <Text x={204} y={48} anchor="start">Boxes overlap,</Text><Text x={204} y={65} anchor="start">so the pair is kept.</Text><Text x={204} y={98} anchor="start" tone={tone.good}>The shapes do not touch,</Text><Text x={204} y={115} anchor="start" tone={tone.good}>so the exact test drops it.</Text>
  </>;
}

function Rebounds() {
  const mass = 2; const s = 24; const mid = 236;
  return <>
    <Head y={18}>2 kg cart, 3 m/s into the wall</Head><path d="M44 26V178" stroke={c.axis} strokeWidth="5" /><Line from={[mid, 34]} to={[mid, 176]} tone={c.grid} />
    {[0, 0.5, 1].map((e, k) => { const y = 54 + k * 48; const J = wallImpulse({ mass, normalSpeed: -3, restitution: e }); const out = -3 + J / mass; return <g key={e}><Ray from={[mid, y]} to={[mid - 3 * s, y]} tone={tone.world} width={3} />{out > 0 ? <Ray from={[mid, y + 14]} to={[mid + out * s, y + 14]} tone={tone.good} width={3} /> : <Dot x={mid} y={y + 14} r={5} tone={tone.good} />}<Text x={56} y={y + 5} anchor="start">bounce {e}</Text><Text x={mid + 84} y={y + 18} anchor="start" tone={tone.good}>{out.toFixed(1)} m/s</Text><Text x={mid + 14} y={y + 1} anchor="start" tone={tone.ask}>push {J} N·s</Text></g>; })}
  </>;
}

const settled = settleStack(4, 12);
function StackPasses() {
  return <>
    {Array.from({ length: 4 }, (_, k) => <rect key={k} x="24" y={144 - k * 30} width="42" height="28" rx="2" fill={tone.world} fillOpacity=".2" stroke={tone.world} strokeWidth="2" />)}<Floor x1={10} x2={82} y={174} />
    <FigurePlot x={134} y={36} w={246} h={134} xDomain={[0, 12]} yDomain={[0, 1]} xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 0.5, 1]} yLabel="Speed still closing (m/s)" xLabel="Passes over all contacts">
      {(px, py) => <><Curve points={settled.map((value, k) => [k, value])} px={px} py={py} tone={tone.world} />{settled.map((value, k) => <Dot key={k} x={px(k)} y={py(value)} r={4} />)}</>}
    </FigurePlot>
  </>;
}

function SlideWall() {
  const s = 32; const [x, y] = [92, 112];
  return <>
    <path d={`M${x - 14} 24V158`} stroke={c.axis} strokeWidth="5" /><Dot x={x} y={y} r={11} />
    <Ray from={[x + 2 * s, y]} to={[x + 12, y]} tone={tone.bad} dash="5 4" width={2.6} /><Ray from={[x, y - 10]} to={[x, y - 10 - 2.6 * s]} tone={tone.good} width={3.4} /><Ray from={[x + 2 * s + 72, y + 26]} to={[x + 72, y + 26 - 3 * s]} tone={tone.ask} width={3} />
    <Text x={x + 16} y={y + 24} anchor="start" tone={tone.bad}>2 into the wall:</Text><Text x={x + 16} y={y + 41} anchor="start" tone={tone.bad}>removed</Text><Text x={x + 10} y={42} anchor="start" tone={tone.good}>3 along it</Text><Text x={244} y={82} anchor="start" tone={tone.ask}>asked for (−2, 3) m/s</Text><Text x={244} y={116} anchor="start" tone={tone.good}>gets (0, 3) m/s</Text>
  </>;
}

function TwoOwners() {
  const wall = 60; const input = Array.from({ length: 13 }, (_, k) => [k, 20 + k * 8]);
  const fight = input.flatMap(([k, value]) => value > wall ? [[k, value > wall ? wall + 14 : value], [k + 0.5, wall]] : [[k, value]]);
  return <FigurePlot x={52} y={36} w={326} h={130} xDomain={[0, 13]} yDomain={[0, 90]} xTicks={[0, 4, 8, 12]} yTicks={[0, 30, 60, 90]} yLabel="Drawn position (cm)" xLabel="Tick">
    {(px, py) => <><path d={`M${px(0)} ${py(60)}L${px(13)} ${py(60)}`} stroke={c.axis} strokeWidth="3" /><Curve points={fight} px={px} py={py} tone={tone.bad} /><Curve points={input.map(([k, value]) => [k, Math.min(wall, value)])} px={px} py={py} tone={tone.good} width={3} />
      <Text x={px(0.3)} y={py(66)} anchor="start">wall</Text><Text x={px(12.8)} y={py(80)} anchor="end" tone={tone.bad}>input and physics both write</Text><Text x={px(12.8)} y={py(42)} anchor="end" tone={tone.good}>only physics writes</Text></>}
  </FigurePlot>;
}

export default {
  'why-things-bump': [156, ThinGate],
  'shape-and-picture': [166, ShapeAndPicture],
  'bump-responses': [186, Responses],
  'vectors-for-motion': [214, VelocityArrow],
  'along-the-normal': [194, AlongNormal],
  'normal-signs': [176, NormalSigns],
  'axis-choice': [186, AxisChoice],
  'motion-in-ticks': [222, EulerAreas],
  'mass-and-push': [202, MassAndPush],
  'spring-stability': [216, SpringStability],
  'collision-pipeline': [176, SweptSlab],
  'broad-grid': [186, BroadGrid],
  'circle-gap': [160, CircleGap],
  'boxes-not-shapes': [142, BoxesNotShapes],
  'contact-and-control': [186, Rebounds],
  'stack-passes': [216, StackPasses],
  'slide-wall': [170, SlideWall],
  'two-owners': [212, TwoOwners],
};
