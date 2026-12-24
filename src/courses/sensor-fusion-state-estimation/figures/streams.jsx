import React from 'react';
import { fuseIndependent, intersect } from '../labs/fusion.js';
import { Arrow, Bell, Box, c, Camera, Cross, Curve, Dots, Ellipse, Label, Rail, RoverSide, RoverTop, Route, samples, Tag, Tick, tone, Wire } from './parts.jsx';

function SamePhotoTwice() {
  return <>
    <Camera x={44} y={98} color={tone.reading} /><Label x={44} y={134} size={13}>one photo</Label>
    <Arrow x1={62} y1={88} x2={236} y2={42} color={tone.reading} width={2.4} /><Label x={120} y={42} size={13} tone={tone.reading}>message 1: photo</Label>
    <Arrow x1={62} y1={104} x2={104} y2={128} color={tone.reading} width={2.4} />
    <Box x={106} y={116} w={92} h={46} lines={['Station', 'estimate']} tone={tone.before} />
    <Arrow x1={198} y1={138} x2={236} y2={116} color={tone.before} width={2.4} /><Label x={176} y={182} size={13} tone={tone.before}>message 2: made from it</Label>
    <Box x={240} y={28} w={148} h={100} lines={['Receiver', 'two messages,', 'one piece of', 'evidence']} tone={tone.after} strong />
  </>;
}

function WhichCart() {
  const at = metre => 40 + metre * 64;
  return <>
    <Rail at={at} marks={[0, 1, 2, 3, 4, 5]} y={142} />
    <RoverSide x={at(1.6)} ground={142} mast={false} scale={0.72} /><RoverSide x={at(3.4)} ground={142} mast={false} scale={0.72} color={tone.before} />
    <Label x={at(1.6)} y={108} size={13} tone={tone.truth}>cart A</Label><Label x={at(3.4)} y={108} size={13} tone={tone.before}>cart B</Label>
    <Dots points={[[at(2.2), 44], [at(3.1), 44]]} color={tone.reading} r={7} />
    <Label x={at(2.2) - 14} y={36} anchor="end" size={13} tone={tone.reading}>reading 1</Label><Label x={at(3.1) + 14} y={36} anchor="start" size={13} tone={tone.reading}>reading 2</Label>
    {[[2.2, 1.6], [2.2, 3.4], [3.1, 1.6], [3.1, 3.4]].map(([a, b], k) => <Wire key={k} d={`M${at(a)} 54L${at(b)} 92`} tone={c.muted} dash="4 4" width={1.8} />)}
    <Label x={200} y={192} size={13} tone={c.muted}>the readings carry no names, so both matches are possible</Label>
  </>;
}

function WhatCrosses() {
  const row = (y, name, picture, has, lost) => <g><g transform={`translate(44 ${y})`}>{picture}</g><Label x={92} y={y - 8} anchor="start" size={14}>{name}</Label><Label x={92} y={y + 11} anchor="start" size={13} tone={tone.reading}>{has}</Label><Label x={92} y={y + 28} anchor="start" size={13} tone={c.muted}>{lost}</Label></g>;
  return <>
    {row(34, 'The whole photo', <><rect x="-26" y="-18" width="52" height="36" rx="3" fill={tone.reading} fillOpacity=".15" stroke={tone.reading} strokeWidth="2" /><path d="M-26 10L-8 -4L4 6L14 -2L26 10" fill="none" stroke={tone.reading} strokeWidth="2" /></>, 'everything the camera saw', 'large, and the receiver must interpret it')}
    <line x1="8" x2="392" y1="74" y2="74" stroke={c.grid} strokeWidth="2" />
    {row(104, 'One marker position', <><path d="M-26 0H26M0 -20V20" stroke={tone.world} strokeWidth="1.6" /><circle cx="6" cy="-6" r="6" fill={tone.reading} /></>, 'a number, a time and a spread', 'small, but the rest of the photo is gone')}
    <line x1="8" x2="392" y1="144" y2="144" stroke={c.grid} strokeWidth="2" />
    {row(174, 'A finished estimate', <Ellipse cx={0} cy={0} covariance={[2.5, 1.5, 2.5]} scale={5.4} color={tone.before} />, 'position, speed and uncertainty', 'nobody can see which readings went in')}
  </>;
}

function Boundary() {
  const cart = (x, y) => <Camera x={x} y={y} color={tone.reading} />;
  return <>
    <Tag y={18}>SEND MEASUREMENTS</Tag>
    {cart(28, 44)}{cart(28, 86)}
    <Arrow x1={48} y1={44} x2={226} y2={58} color={tone.reading} width={2.4} /><Arrow x1={48} y1={86} x2={226} y2={72} color={tone.reading} width={2.4} />
    <Label x={136} y={38} size={13} tone={tone.reading}>z, time, spread</Label>
    <Box x={230} y={42} w={160} h={46} lines={['One estimator', 'sees every reading']} tone={tone.after} strong />
    <line x1="8" x2="392" y1="112" y2="112" stroke={c.grid} strokeWidth="2" />
    <Tag y={134}>SEND ESTIMATES (TRACKS)</Tag>
    {cart(28, 164)}{cart(28, 208)}<Arrow x1={46} y1={164} x2={62} y2={164} color={tone.reading} /><Arrow x1={46} y1={208} x2={62} y2={208} color={tone.reading} />
    <Box x={64} y={148} w={78} h={32} lines={['Filter 1']} size={13} tone={tone.before} /><Box x={64} y={192} w={78} h={32} lines={['Filter 2']} size={13} tone={tone.before} />
    <Arrow x1={142} y1={164} x2={226} y2={178} color={tone.before} width={2.4} /><Arrow x1={142} y1={208} x2={226} y2={194} color={tone.before} width={2.4} /><Label x={150} y={153} anchor="start" size={13} tone={tone.before}>estimate, spread</Label>
    <Box x={230} y={162} w={160} h={46} lines={['Fusion centre', 'sees results only']} tone={tone.after} strong />
  </>;
}

function EvidenceLoop() {
  return <>
    <Box x={14} y={40} w={120} h={50} lines={['Station 1', '± 2.0 m']} tone={tone.before} /><Box x={266} y={40} w={120} h={50} lines={['Station 2', '± 2.0 m']} tone={tone.before} />
    <Arrow x1={134} y1={52} x2={264} y2={52} color={tone.before} width={2.4} /><Label x={200} y={42} size={13}>1. my estimate</Label>
    <Arrow x1={266} y1={78} x2={136} y2={78} color={tone.fault} width={2.4} dashed="6 4" /><Label x={200} y={98} size={13} tone={tone.fault}>2. sent back</Label>
    <Label x={74} y={128} size={13} tone={tone.fault}>now claims ± 1.4 m</Label><Label x={326} y={128} size={13} tone={tone.fault}>then ± 1.2 m</Label>
    <Label x={200} y={164} size={13} tone={c.muted}>no new reading was taken, yet the claims keep shrinking</Label>
  </>;
}

function CopyNotNew() {
  const at = metre => 40 + (metre - 4) * 27;
  const row = (y, variance, color, title, claim) => <g><Tag x={14} y={y - 66}>{title}</Tag><Bell mean={10} variance={4} px={at} base={y} scale={210} color={tone.before} dash="6 4" reach={2.9} /><Bell mean={10} variance={variance} px={at} base={y} scale={210} color={color} width={3} reach={2.9} /><line x1="24" x2="376" y1={y} y2={y} stroke={tone.world} strokeWidth="1.8" /><Label x={388} y={y - 40} anchor="end" size={13} tone={color}>{claim}</Label></g>;
  return <>
    {row(84, 2, tone.fault, 'COUNTED TWICE', 'variance 2 m²')}{row(176, 4, tone.after, 'COVARIANCE INTERSECTION', 'variance 4 m²')}
    {[4, 7, 10, 13, 16].map(v => <Label key={v} x={at(v)} y={196} size={13} weight={500} tone={c.muted} mono>{String(v)}</Label>)}
    <Label x={200} y={220} size={13} tone={c.muted}>dashed: the one report that both stations sent</Label>
  </>;
}

function Intersection() {
  const [a, b] = [{ mean: [0, 0], covariance: [4, 0, 1] }, { mean: [0, 0], covariance: [1, 0, 4] }];
  const e = (covariance, color, dash, width, fill = 0.05) => <Ellipse cx={122} cy={110} covariance={covariance} scale={18} color={color} dash={dash} width={width} fill={fill} />;
  return <>
    {e(a.covariance, tone.before, '6 4', 2)}{e(b.covariance, tone.reading, '2 4', 2.4)}{e(fuseIndependent(a, b).covariance, tone.fault, '4 3', 2.2)}{e(intersect(a, b, 0.5).covariance, tone.after, undefined, 3.2, 0.12)}
    <Label x={230} y={50} anchor="start" size={13} tone={tone.before}>station 1: unsure</Label><Label x={230} y={67} anchor="start" size={13} tone={tone.before}>east to west</Label>
    <Label x={230} y={96} anchor="start" size={13} tone={tone.reading}>station 2: unsure</Label><Label x={230} y={113} anchor="start" size={13} tone={tone.reading}>north to south</Label>
    <Label x={230} y={144} anchor="start" size={13} tone={tone.after}>intersection: covers</Label><Label x={230} y={161} anchor="start" size={13} tone={tone.after}>where the two overlap</Label>
    <Label x={230} y={190} anchor="start" size={13} tone={tone.fault}>if independent</Label>
  </>;
}

function GateBySpread() {
  const at = metre => 74 + metre * 42;
  const row = (y, sigma, ok, text) => <g>
    <rect x={at(3 - 3 * sigma)} y={y - 34} width={at(6 * sigma) - at(0)} height="34" fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeWidth="2" strokeDasharray="5 3" />
    <line x1="24" x2="376" y1={y} y2={y} stroke={tone.world} strokeWidth="2" /><path d={`M${at(3)} ${y - 26}V${y}`} stroke={tone.before} strokeWidth="4" />
    <circle cx={at(5)} cy={y - 14} r="7" fill={tone.reading} />{ok ? <Tick x={at(5) + 20} y={y - 14} /> : <Cross x={at(5) + 20} y={y - 14} />}
    <Label x={24} y={y - 46} anchor="start" size={13}>{text}</Label>
  </g>;
  return <>
    {row(76, 0.2, false, 'spread 0.2 m: a 2 m gap is ten spreads')}{row(164, 1, true, 'spread 1 m: a 2 m gap is two spreads')}
    <Label x={200} y={194} size={13} tone={c.muted}>shaded: the gate, three spreads each side of the prediction</Label>
  </>;
}

function JointAssignment() {
  const at = metre => 50 + metre * 58;
  const row = (y, title, links, note, color) => <g>
    <Tag x={12} y={y - 64}>{title}</Tag>
    <line x1="24" x2="376" y1={y} y2={y} stroke={tone.world} strokeWidth="2" />
    <RoverSide x={at(0)} ground={y} mast={false} scale={0.55} color={tone.before} /><RoverSide x={at(3)} ground={y} mast={false} scale={0.55} color={tone.before} />
    <Label x={at(0)} y={y + 18} size={13}>A, 0 m</Label><Label x={at(3)} y={y + 18} size={13}>B, 3 m</Label>
    <Dots points={[[at(2), y - 40], [at(5), y - 40]]} color={tone.reading} r={6.5} />
    {links.map(([a, z, cost]) => <g key={a}><Wire d={`M${at(a)} ${y - 21}L${at(z) + (z > a ? -6 : 6)} ${y - 37}`} tone={color} width={2.6} /><Label x={(at(a) + at(z)) / 2 + (a > z ? 14 : 0)} y={y - 38} size={13} mono tone={color}>{cost}</Label></g>)}
    <Label x={388} y={y + 18} anchor="end" size={13} tone={color}>{note}</Label>
  </g>;
  return <>
    {row(84, 'EACH TAKES ITS NEAREST', [[0, 2, '4'], [3, 2, '1']], '2 m used twice', tone.fault)}{row(196, 'DECIDED TOGETHER', [[0, 2, '4'], [3, 5, '4']], 'total cost 8', tone.after)}
    <Label x={at(2)} y={232} anchor="middle" size={13} tone={tone.reading}>dots: readings at 2 m and 5 m</Label>
  </>;
}

function CrossingCarts() {
  const px = t => 34 + t * 66;
  const a = t => 40 + t * 26;
  const b = t => 170 - t * 26;
  const points = [0, 1, 2, 3, 4, 5];
  return <>
    <Curve points={points.map(t => [t, a(t)])} px={px} py={v => v} tone={tone.truth} width={2.4} /><Curve points={points.map(t => [t, b(t)])} px={px} py={v => v} tone={tone.before} width={2.4} dash="6 4" />
    <circle cx={px(2.5)} cy="105" r="38" fill={tone.limit} fillOpacity=".16" stroke={tone.limit} strokeWidth="2" strokeDasharray="4 3" />
    <Dots points={points.flatMap(t => [[px(t), a(t) + (t % 2 ? 5 : -4)], [px(t), b(t) + (t % 2 ? -5 : 4)]])} color={tone.reading} r={4.6} hollow />
    <Label x={px(0) - 4} y={24} anchor="start" size={13} tone={tone.truth}>cart A</Label><Label x={px(0) - 4} y={198} anchor="start" size={13} tone={tone.before}>cart B</Label>
    <Label x={px(2.5)} y={44} size={13} tone={tone.limit}>here either reading fits</Label>
    <Label x={px(5) + 14} y={24} anchor="end" size={13}>later: is this B</Label><Label x={px(5) + 14} y={198} anchor="end" size={13}>or have they swapped?</Label>
  </>;
}

function EmptyGate() {
  const at = metre => 40 + metre * 32;
  const line = y => <line x1="24" x2="376" y1={y} y2={y} stroke={tone.world} strokeWidth="2" />;
  const [now, next] = [0.44, 1.2];
  return <>
    <Tag x={12} y={18}>NOTHING INSIDE THE GATE</Tag>
    <rect x={at(3 - 3 * Math.sqrt(now))} y="46" width={6 * Math.sqrt(now) * 32} height="44" fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeWidth="2" strokeDasharray="5 3" />
    {line(90)}<path d={`M${at(3)} 54V90`} stroke={tone.before} strokeWidth="4" />
    <Label x={at(3)} y={40} size={13} tone={tone.before}>predicted: 3 m</Label>
    <circle cx={at(8)} cy="72" r="7" fill={tone.reading} /><Cross x={at(8) + 22} y={72} /><Label x={at(8)} y={52} size={13} tone={tone.reading}>only reading: 8 m</Label>
    <Tag x={12} y={122}>SO THE PREDICTION STAYS</Tag>
    <Bell mean={3} variance={now} px={at} base={196} scale={84} color={tone.after} /><Bell mean={6} variance={next} px={at} base={196} scale={84} color={tone.before} dash="6 4" />
    {line(196)}<Label x={at(3)} y={216} size={13} tone={tone.after}>estimate now</Label><Label x={at(6) + 14} y={216} size={13} tone={tone.before}>next prediction</Label>
    <Label x={at(6) + 14} y={150} size={13} tone={tone.before}>farther on, less sure</Label>
  </>;
}

// Example weights for two readings and a missed one. The gain of 0.8 comes from variances of 1 and 0.25 m².
const cases = [[2.4, 0.5], [4.6, 0.3]];

function BlendedMatches() {
  const at = metre => 40 + (metre - 0.5) * 62;
  const rail = y => <line x1="16" x2="384" y1={y} y2={y} stroke={tone.world} strokeWidth="2" />;
  const moved = reading => 3 + 0.8 * (reading - 3);
  const blend = 3 + cases.reduce((sum, [reading, weight]) => sum + weight * 0.8 * (reading - 3), 0);
  const mark = (x, y, color, dash) => <path d={`M${at(x)} ${y - 28}V${y}`} stroke={color} strokeWidth="4.4" strokeDasharray={dash} />;
  return <>
    <Tag x={12} y={18}>THREE CASES, THREE WEIGHTS</Tag>{rail(92)}
    {cases.map(([reading, weight]) => <g key={reading}><circle cx={at(reading)} cy="72" r={17 * Math.sqrt(weight)} fill={tone.reading} fillOpacity=".7" stroke={tone.reading} strokeWidth="2" /><Label x={at(reading)} y={50} size={13} tone={tone.reading}>{`reading, ${weight}`}</Label></g>)}
    {mark(3, 92, tone.before)}<Label x={at(3)} y={112} size={13} tone={tone.before}>prediction: missed, 0.2</Label>
    <Tag x={12} y={146}>WHERE THE ESTIMATE GOES</Tag>{rail(204)}
    {cases.map(([reading], k) => <g key={reading}>{mark(moved(reading), 204, tone.fault, '5 3')}<Label x={at(moved(reading))} y={224} size={13} tone={tone.fault}>{`choose ${k ? 'right' : 'left'}`}</Label></g>)}
    {mark(blend, 204, tone.after)}<Label x={at(blend)} y={168} size={13} tone={tone.after}>{`blend: ${blend.toFixed(1)} m`}</Label>
  </>;
}

export default {
  'same-photo-twice': [194, SamePhotoTwice],
  'which-cart': [204, WhichCart],
  'what-crosses': [212, WhatCrosses],
  'fusion-architectures': [234, Boundary],
  'evidence-loop': [176, EvidenceLoop],
  'copy-not-new': [232, CopyNotNew],
  'covariance-intersection': [220, Intersection],
  'gate-by-spread': [206, GateBySpread],
  'empty-gate': [226, EmptyGate],
  'measurement-association': [242, JointAssignment],
  'crossing-carts': [210, CrossingCarts],
  'blended-matches': [234, BlendedMatches],
};
