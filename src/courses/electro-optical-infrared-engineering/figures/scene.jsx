import React from 'react';
import { blackbodyBand, buildingBand, buildingPatches, directTransmission } from '../labs/models.js';
import { Area, Arrow, Camera, Curve, Dot, FigurePlot, Flow, Glass, Guide, Label, Line, Mark, Ray, samples, Slab, tone } from './parts.jsx';

function EmitAndReflect() {
  const [hit, bend] = [66, 0.3];
  return <><Slab x={112} y={92} h={128} color={tone.light} /><Mark x={104} y={176}>warm plate</Mark><g transform="rotate(-62 262 24)"><rect x={240} y={24} width={44} height={14} fill={tone.second} fillOpacity=".4" stroke={tone.second} strokeWidth="2" /></g><Mark x={296} y={30} anchor="start" color={tone.second}>hot wall</Mark><Ray points={[[262, hit - 147 * bend], [115, hit], [326, hit + 211 * bend]]} color={tone.second} dash="7 4" width={2.8} /><Mark x={160} y={32} color={tone.second}>reflected</Mark><Flow x1={116} y1={116} x2={318} y2={136} size={14} color={tone.light} /><Mark x={214} y={158} color={tone.light}>emitted by the plate</Mark><Camera x={330} y={134} /><Mark x={352} y={176}>camera</Mark></>;
}

function PathContributions() {
  const y = 96;
  return <><Slab x={36} y={y} h={110} color={tone.light} /><Glass x={62} y={28} w={246} h={136} color={tone.glass} opacity={0.1} /><Mark x={185} y={22} color={tone.glass}>air on the path</Mark><Flow x1={40} y1={70} x2={318} y2={84} size={14} color={tone.light} />{[[196, 73], [236, 76], [276, 79]].map(([x, h]) => <Arrow key={x} x1={x} y1={h - 9} x2={x + 14} y2={h - 28} color={tone.fault} width={2} head={7} dashed="3 2" />)}<Mark x={74} y={46} anchor="start" color={tone.fault}>some is absorbed</Mark><Flow x1={196} y1={128} x2={318} y2={104} size={7} color={tone.glass} /><Mark x={74} y={148} anchor="start" color={tone.glass}>the air adds its own light</Mark><Camera x={326} y={94} /><Mark x={26} y={184} anchor="start">wall</Mark><Mark x={350} y={140}>camera</Mark></>;
}

function SameReading() {
  const row = (y, name, parts) => { let x = 128; return <g><Mark x={12} y={y + 5} anchor="start">{name}</Mark>{parts.map(([size, color, text]) => { const from = x; x += size * 20; return <g key={text}><rect x={from} y={y - 14} width={size * 20} height={28} fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.8" /><Label x={from + size * 10} y={y + 5} size={13} mono>{text}</Label></g>; })}</g>; };
  return <>{row(52, 'cooler, dark', [[9, tone.light, '9'], [1, tone.second, '1']])}{row(104, 'warmer, shiny', [[4, tone.light, '4'], [6, tone.second, '6']])}<Guide d="M328 28V124" color={tone.total} width={2} /><Mark x={328} y={20} color={tone.total}>both read 10</Mark><Mark x={128} y={150} anchor="start" color={tone.light}>first block: emitted by the surface</Mark><Mark x={128} y={170} anchor="start" color={tone.second}>second block: reflected</Mark></>;
}

function PathTransmission() {
  return <FigurePlot x={44} y={36} w={340} h={142} xDomain={[0, 60]} yDomain={[0, 1]} xTicks={[0, 10, 20, 40, 60]} yTicks={[0, 0.5, 1]} xLabel="Path length (m)" yLabel="Share that gets through">{(px, py) => <><Curve points={samples(d => directTransmission(0.02, d), 0, 60, 80)} px={px} py={py} tone={tone.light} />{[[10, '0.819'], [20, '0.670']].map(([d, text]) => <g key={d}><Guide d={`M${px(d)} ${py(0)}V${py(directTransmission(0.02, d))}`} color={tone.total} /><Dot x={px(d)} y={py(directTransmission(0.02, d))} color={tone.total} /><Mark x={px(d) + 10} y={py(directTransmission(0.02, d)) - 4} anchor="start" color={tone.total}>{text}</Mark></g>)}<Mark x={px(59)} y={py(0.84)} anchor="end">each extra 10 m passes 82%</Mark></>}</FigurePlot>;
}

const smooth = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const windowShape = v => Math.max(0.92 * (1 - smooth(v, 2.3, 2.6)) * (1 - 0.8 * Math.exp(-(((v - 1.88) / 0.09) ** 2)) - 0.7 * Math.exp(-(((v - 1.4) / 0.06) ** 2))), 0.85 * smooth(v, 3, 3.5) * (1 - smooth(v, 4.8, 5.4)) * (1 - 0.9 * Math.exp(-(((v - 4.3) / 0.12) ** 2))), 0.88 * smooth(v, 7.6, 8.6) * (1 - smooth(v, 13, 15)));
function AirWindows() {
  return <FigurePlot x={44} y={36} w={340} h={126} xDomain={[1, 16]} yDomain={[0, 1]} xTicks={[1, 3, 5, 8, 11, 14]} yTicks={[[0, 'none'], [1, 'all']].map(([v, t]) => [v, t])} xLabel="Wavelength (µm)" yLabel="">{(px, py) => { const curve = samples(windowShape, 1, 16, 300); return <><Area points={curve} px={px} py={py} tone={tone.glass} opacity={0.28} /><Curve points={curve} px={px} py={py} tone={tone.glass} /><Mark x={px(11)} y={py(0.4)}>window</Mark><Mark x={px(4.05)} y={py(0.91)}>window</Mark><Mark x={px(6.55)} y={py(0.24)}>blocked</Mark></>; }}</FigurePlot>;
}

function PathRadiance() {
  const at = d => { const t = directTransmission(0.02, d); return [12 * t, 8 * (1 - t)]; };
  return <FigurePlot x={42} y={36} w={342} h={158} xDomain={[0, 160]} yDomain={[0, 14]} xTicks={[0, 10, 40, 80, 120, 160]} yTicks={[0, 4, 8, 12]} xLabel="Path length (m)" yLabel="Received spectral radiance, W/(m²·sr·µm)">{(px, py) => { const wall = samples(d => at(d)[0], 0, 160, 80); const total = samples(d => at(d)[0] + at(d)[1], 0, 160, 80); return <><Area points={wall} px={px} py={py} tone={tone.light} opacity={0.28} /><path d={'M' + [...total, ...wall.toReversed()].map(([d, v]) => `${px(d).toFixed(1)} ${py(v).toFixed(1)}`).join('L') + 'Z'} fill={tone.glass} fillOpacity=".28" /><Curve points={wall} px={px} py={py} tone={tone.light} /><Curve points={total} px={px} py={py} tone={tone.total} width={3} /><Guide d={`M${px(0)} ${py(8)}H${px(160)}`} color={tone.glass} width={2} /><Dot x={px(10)} y={py(11.28)} color={tone.total} /><Mark x={px(15)} y={py(11.8)} anchor="start" color={tone.total}>10 m: 11.3</Mark><Mark x={px(6)} y={py(2)} anchor="start">from the wall</Mark><Mark x={px(158)} y={py(4)} anchor="end">from the air</Mark></>; }}</FigurePlot>;
}

const [clearSignal, clearNoise, passed] = [100, 5, 0.2];
function UndoThePath() {
  const column = (x, signal, noise, name, more) => { const y = value => 158 - 1.05 * value; return <g><rect x={x - 26} y={y(signal)} width={52} height={y(0) - y(signal)} fill={tone.light} fillOpacity=".35" stroke={tone.light} strokeWidth="1.8" /><path d={`M${x} ${y(signal + noise)}V${y(signal - noise)}M${x - 12} ${y(signal + noise)}h24M${x - 12} ${y(signal - noise)}h24`} stroke={tone.fault} strokeWidth="3" /><Mark x={x} y={178}>{name}</Mark><Mark x={x} y={196}>{more}</Mark></g>; };
  return <>{column(66, clearSignal, clearNoise, 'no air', 'in the way')}{column(196, clearSignal * passed, clearNoise, 'as received', '20% arrives')}{column(334, clearSignal, clearNoise / passed, 'worked back', 'divided by 0.20')}<Line d="M20 158H384" width={1.6} /><Arrow x1={232} y1={118} x2={296} y2={118} color={tone.total} width={2.8} /><Mark x={262} y={106} color={tone.total}>both × 5</Mark><Mark x={116} y={20} color={tone.light}>bar: signal</Mark><Mark x={222} y={20} color={tone.fault}>line: noise</Mark></>;
}

function TwoSurfaces() {
  const column = (x, emitted, reflected, total) => { const k = 9.5; return <g><rect x={x - 26} y={174 - emitted * k} width={52} height={emitted * k} fill={tone.light} fillOpacity=".4" stroke={tone.light} strokeWidth="1.8" /><rect x={x - 26} y={174 - (emitted + reflected) * k} width={52} height={reflected * k} fill={tone.second} fillOpacity=".4" stroke={tone.second} strokeWidth="1.8" strokeDasharray="4 3" /><Label x={x} y={164 - (emitted + reflected) * k} size={14} mono>{total}</Label></g>; };
  return <><Mark x={104} y={20}>cool surroundings</Mark><Mark x={296} y={20}>warm surroundings</Mark>{column(62, 11.4, 0.4, '11.8')}{column(146, 3.6, 5.6, '9.2')}{column(254, 11.4, 0.65, '12.05')}{column(338, 3.6, 9.1, '12.7')}<Line d="M16 174H192M208 174H384" />{[62, 254].map(x => <Mark key={x} x={x} y={194}>wall</Mark>)}{[146, 338].map(x => <Mark key={x} x={x} y={194}>frame</Mark>)}<Mark x={12} y={220} anchor="start" color={tone.light}>solid: emitted</Mark><Mark x={388} y={220} anchor="end" color={tone.second}>dashed: reflected</Mark></>;
}

function BrightnessTemperature() {
  const { frame } = buildingPatches({ surfaceK: 310, surroundingsK: 293, airK: 295, frameEmissivity: 0.35, distanceM: 0, extinctionPerM: 0 });
  const kelvin = Math.round(frame.apparentK);
  return <FigurePlot x={46} y={36} w={338} h={156} xDomain={[270, 330]} yDomain={[20, 90]} xTicks={[270, [kelvin, String(kelvin)], 310, 330]} yTicks={[20, [frame.received, '54'], 90]} xLabel="Temperature of an ideal emitter (K)" yLabel="Light in the 8–14 µm band, W/(m²·sr)">{(px, py) => <><Curve points={samples(t => blackbodyBand(...buildingBand, t), 270, 330, 40)} px={px} py={py} tone={tone.light} /><path d={`M${px(270)} ${py(frame.received)}H${px(frame.apparentK)}V${py(20)}`} fill="none" stroke={tone.reading} strokeWidth="2.4" strokeDasharray="7 4" /><Dot x={px(frame.apparentK)} y={py(frame.received)} color={tone.reading} /><Mark x={px(271)} y={py(frame.received) - 9} anchor="start" color={tone.reading}>reading</Mark><Mark x={px(frame.apparentK) + 8} y={py(27)} anchor="start" color={tone.reading}>brightness temperature</Mark><Guide d={`M${px(310)} ${py(40)}V${py(80)}`} color={tone.limit} width={2} /><Mark x={px(309)} y={py(82)} anchor="end" color={tone.limit}>true: 310 K</Mark></>}</FigurePlot>;
}

function MovingReflection() {
  const y = 44;
  const lamp = [200, 128];
  const view = (x, color, dash) => { const hit = lamp[0] + (x - lamp[0]) * (lamp[1] - y) / (lamp[1] - y + 176 - y); return <g><Ray points={[lamp, [hit, y], [x, 172]]} color={color} dash={dash} /><circle cx={hit} cy={y - 7} r={6} fill={color} /><g transform={`rotate(90 ${x} 176)`}><Camera x={x} y={176} s={0.7} /></g></g>; };
  return <><rect x={40} y={y - 14} width={320} height={14} fill={tone.frame} fillOpacity=".3" stroke={tone.frame} strokeWidth="2" /><Mark x={200} y={20}>shiny panel, seen from above</Mark><circle cx={lamp[0]} cy={lamp[1]} r={10} fill={tone.limit} fillOpacity=".4" stroke={tone.limit} strokeWidth="2" /><Mark x={200} y={158} color={tone.limit}>warm lamp</Mark>{view(70, tone.light)}{view(330, tone.second, '6 4')}<Mark x={98} y={224} color={tone.light}>first view</Mark><Mark x={302} y={224} color={tone.second}>second view</Mark></>;
}

export default {
  'emit-and-reflect': [188, EmitAndReflect],
  'what-reaches-an-infrared-camera': [192, PathContributions],
  'same-reading': [180, SameReading],
  'path-transmission': [226, PathTransmission],
  'air-windows': [210, AirWindows],
  'atmospheric-paths': [242, PathRadiance],
  'undo-the-path': [208, UndoThePath],
  'thermal-interpretation': [230, TwoSurfaces],
  'brightness-temperature': [240, BrightnessTemperature],
  'moving-reflection': [234, MovingReflection],
};
