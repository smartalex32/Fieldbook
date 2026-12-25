import React from 'react';
import { cavityProfile, cavityTransmission, modeSumPower, qSwitchedPulse } from '../labs/models.js';
import { Area, Arrow, bump, c, Cross, Curve, Detector, Dot, Dots, FigurePlot, Glass, Guide, Label, Line, linePath, Mark, Mirror, Note, Photon, Ray, samples, Span, spread, tone, Unit, Wave } from './parts.jsx';

function LedAndLaser() {
  return <><Mark x={96} y={20}>light-emitting diode</Mark><Glass x={76} y={88} w={40} h={26} />{[-160, -128, -96, -60, -28, 8, 172].map((turn, k) => { const a = turn * Math.PI / 180; return <Photon key={turn} x={96 + 26 * Math.cos(a)} y={101 + 22 * Math.sin(a)} turn={turn} length={44} cycles={[3, 2.5, 3, 2.5, 3, 2.5, 3][k]} />; })}<Mark x={96} y={176}>many directions, out of step</Mark>
    <Line d="M200 12V184" color={c.grid} width={1.4} /><Mark x={300} y={20}>laser</Mark><Glass x={214} y={76} w={44} h={50} />{[84, 101, 118].map(y => <Wave key={y} x1={264} x2={372} y={y} a={6} cycles={4} />)}<Arrow x1={370} y1={101} x2={390} y2={101} color={tone.light} width={2.6} /><Mark x={300} y={176}>one direction, in step</Mark></>;
}

function CavityParts() {
  return <><Mirror x={62} y={92} h={86} flip /><Mirror x={296} y={92} h={86} /><Glass x={120} y={64} w={118} h={56} /><Mark x={179} y={150}>gain material</Mark>{[150, 179, 208].map(x => <Arrow key={x} x1={x} y1={28} x2={x} y2={60} color={tone.reading} width={2.4} />)}<Mark x={179} y={20} color={tone.reading}>energy supply</Mark>
    <Ray points={[[68, 82], [290, 82]]} width={2} /><Ray points={[[290, 102], [68, 102]]} width={3.4} /><Ray points={[[304, 92], [390, 92]]} color={tone.total} width={3} /><Mark x={346} y={78} color={tone.total}>output</Mark><Mark x={62} y={172}>full mirror</Mark><Mark x={296} y={172}>partial mirror</Mark></>;
}

const levels = (x, w = 92) => <Line d={`M${x - w / 2} 42H${x + w / 2}M${x - w / 2} 112H${x + w / 2}`} width={3} />;
function ThreeExchanges() {
  return <>{levels(66)}{levels(200)}{levels(334)}<Photon x={14} y={77} length={42} /><Arrow x1={70} y1={106} x2={70} y2={52} color={c.ink} width={1.8} dashed="4 3" /><Dot x={70} y={112} r={6} color={tone.second} open /><Dot x={70} y={42} r={6} color={tone.second} /><Mark x={66} y={136}>absorption</Mark><Note x={66} y={156}>takes a photon</Note>
    <Arrow x1={176} y1={48} x2={176} y2={102} color={c.ink} width={1.8} dashed="4 3" /><Dot x={176} y={42} r={6} color={tone.second} open /><Dot x={176} y={112} r={6} color={tone.second} /><Photon x={190} y={78} length={48} turn={-24} /><Mark x={200} y={136}>spontaneous</Mark><Note x={200} y={156}>any direction</Note>
    <Photon x={274} y={77} length={36} cycles={2.5} /><Arrow x1={322} y1={48} x2={322} y2={102} color={c.ink} width={1.8} dashed="4 3" /><Dot x={322} y={42} r={6} color={tone.second} open /><Dot x={322} y={112} r={6} color={tone.second} /><Photon x={336} y={68} length={48} /><Photon x={336} y={86} length={48} /><Mark x={334} y={136}>stimulated</Mark><Note x={334} y={156}>two, in step</Note><Note x={12} y={24} anchor="start">upper level</Note><Label x={12} y={102} anchor="start" size={13} weight={550} tone={c.muted}>lower</Label></>;
}

function Inversion() {
  const half = (x, up, name, out) => { const down = 10 - up; const row = (n, y) => Array.from({ length: n }, (_, k) => [x + (k - (n - 1) / 2) * 15, y]); return <g key={name}><Mark x={x} y={20}>{name}</Mark><Line d={`M${x - 66} 52H${x + 66}M${x - 66} 104H${x + 66}`} width={3} /><Dots points={row(up, 45)} r={5} color={tone.second} /><Dots points={row(down, 97)} r={5} color={tone.second} />
    <path d={`M${x - 82} 134H${x - 10}V154H${x - 82}Z`} fill={tone.light} fillOpacity=".4" stroke={tone.light} strokeWidth="1.4" /><path d={`M${x + 10} ${144 - out / 2}H${x + 66}V${144 - out / 2 - 5}L${x + 84} 144L${x + 66} ${144 + out / 2 + 5}V${144 + out / 2}H${x + 10}Z`} fill={tone.light} fillOpacity=".4" stroke={tone.light} strokeWidth="1.4" /><Mark x={x - 46} y={186}>light in</Mark><Mark x={x + 42} y={186}>light out</Mark></g>; };
  return <>{half(102, 3, '3 up, 7 down: absorbs', 11)}{half(300, 7, '7 up, 3 down: amplifies', 32)}<Line d="M201 30V176" color={c.grid} width={1.4} /></>;
}

function TripByTrip() {
  return <FigurePlot x={40} y={34} w={244} h={132} xDomain={[0, 12]} yDomain={[0, 2]} xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 1, 2]} xLabel="Round trips" yLabel="Power, compared with the start">{(px, py) => <>{[[1.05, tone.light, '1.05: grows'], [1, tone.limit, '1.00: threshold'], [0.9375, tone.fault, '0.94: dies away']].map(([product, color, text]) => <g key={text}><Curve points={samples(n => product ** n, 0, 12, 48)} px={px} py={py} tone={color} dash={product === 1 ? '6 4' : undefined} /><Dots points={[3, 6, 9, 12].map(n => [px(n), py(product ** n)])} r={3} color={color} /><Mark x={px(12) + 10} y={py(product ** 12) + 5} anchor="start" color={color}>{text}</Mark></g>)}</>}</FigurePlot>;
}

function WavesThatFit() {
  const row = (y, halves, fits) => <g key={halves}><Mirror x={92} y={y} h={34} flip /><Mirror x={314} y={y} h={34} /><Guide d={`M92 ${y}H314`} dash="2 5" width={1.2} />{fits ? <><Wave x1={92} x2={314} y={y} a={13} cycles={halves / 2} /><Wave x1={92} x2={314} y={y} a={-13} cycles={halves / 2} dash="5 4" width={1.8} /></> : <><Wave x1={92} x2={314} y={y} a={13} cycles={halves / 2} color={tone.fault} /><Wave x1={92} x2={314} y={y} a={13} cycles={halves / 2} phase={-Math.PI * halves} color={tone.fault} dash="5 4" width={1.8} /></>}<Mark x={70} y={y + 5} anchor="end">{fits ? halves + ' halves' : '3½ halves'}</Mark><Mark x={336} y={y + 5} anchor="start" color={fits ? tone.light : tone.fault}>{fits ? 'fits' : 'cancels'}</Mark></g>;
  return <>{row(30, 3, true)}{row(78, 4, true)}{row(126, 5, true)}{row(178, 3.5, false)}<Note x={203} y={222}>dashed: the wave coming back</Note></>;
}

const spacing = cavityProfile(0.15, 0.9).spacingHz / 1e6;
function ResonanceComb() {
  return <FigurePlot x={40} y={50} w={340} h={112} xDomain={[-1.25, 1.25]} yDomain={[0, 1]} xTicks={[[-1, '−999'], [0, '0'], [1, '999']]} yTicks={[0, 0.5, 1]} xLabel="Distance from one resonance (MHz)" yLabel="">{(px, py) => <><Curve points={samples(d => cavityTransmission(d, 0.9), -1.25, 1.25, 500)} px={px} py={py} tone={tone.light} width={2} /><Span x1={px(0)} x2={px(1)} y1={34} y2={34} color={tone.limit} /><Mark x={px(0.5)} y={24} color={tone.limit}>{`${spacing.toFixed(1)} MHz`}</Mark><Mark x={40} y={24} anchor="start">Share passed</Mark></>}</FigurePlot>;
}

function MirrorSharpness() {
  return <><FigurePlot x={40} y={56} w={340} h={112} xDomain={[-0.5, 1.5]} yDomain={[0, 1]} xTicks={[0, 0.5, 1]} yTicks={[0, 0.5, 1]} xLabel="Distance from one resonance (spacings)">{(px, py) => <><Curve points={samples(d => cavityTransmission(d, 0.9), -0.5, 1.5, 400)} px={px} py={py} tone={tone.light} width={2.2} /><Curve points={samples(d => cavityTransmission(d, 0.6), -0.5, 1.5, 200)} px={px} py={py} tone={tone.second} dash="7 4" /></>}</FigurePlot><Mark x={20} y={20} anchor="start">90% mirrors, solid: sharp peaks, deep valleys</Mark><Mark x={20} y={39} anchor="start" color={tone.second}>60% mirrors, dashed: broad peaks</Mark></>;
}

function HalfPowerWidth() {
  const half = cavityProfile(0.15, 0.9).linewidthHz / 2e6;
  return <FigurePlot x={40} y={50} w={340} h={122} xDomain={[-60, 60]} yDomain={[0, 1]} xTicks={[-50, [-half, '−16.8'], [half, '16.8'], 50]} yTicks={[0, 0.5, 1]} xLabel="Distance from the peak (MHz)">{(px, py) => <><Curve points={samples(mhz => cavityTransmission(mhz / spacing, 0.9), -60, 60, 160)} px={px} py={py} tone={tone.light} /><Guide d={`M${px(-60)} ${py(0.5)}H${px(60)}`} color={tone.limit} /><Dot x={px(-half)} y={py(0.5)} color={tone.limit} /><Dot x={px(half)} y={py(0.5)} color={tone.limit} /><Guide d={`M${px(-half)} ${py(0.5)}V${py(0)}M${px(half)} ${py(0.5)}V${py(0)}`} color={tone.limit} /><Span x1={px(-half)} x2={px(half)} y1={py(0.2)} y2={py(0.2)} color={tone.limit} /><Mark x={px(20)} y={py(0.6)} anchor="start" color={tone.limit}>half power</Mark><Mark x={40} y={24} anchor="start">Share passed</Mark><Mark x={380} y={24} anchor="end" color={tone.limit}>full width 33.55 MHz</Mark></>}</FigurePlot>;
}

function PulseTrain() {
  const x = us => 40 + 330 * us / 640;
  return <><Mark x={20} y={20} anchor="start">5,000 pulses a second</Mark><Line d={`M${x(0)} 88H${x(640) + 6}`} width={1.8} />{[20, 220, 420, 620].map(t => <Line key={t} d={`M${x(t)} 88V40`} color={tone.light} width={3} />)}<Span x1={x(420)} x2={x(620)} y1={104} y2={104} /><Mark x={x(520)} y={124}>200 µs apart</Mark>
    <Guide d={`M${x(20) - 4} 92L112 154M${x(20) + 4} 92L250 154`} width={1.2} /><rect x="132" y="162" width="96" height="66" fill={tone.light} fillOpacity=".25" stroke={tone.light} strokeWidth="2.2" /><Line d="M40 228H372" width={1.8} /><Mark x={180} y={190}>energy</Mark><Mark x={180} y={209}>2 nJ</Mark><Span x1={132} x2={228} y1={244} y2={244} /><Mark x={180} y={264}>20 ns long</Mark><Span x1={250} x2={250} y1={162} y2={228} /><Mark x={260} y={200} anchor="start">peak 0.10 W</Mark><Mark x={118} y={200} anchor="end">one pulse</Mark></>;
}

const scatter = spread(5, 3);
function ModeLocking() {
  return <><FigurePlot x={40} y={56} w={340} h={118} xDomain={[0, 3]} yDomain={[0, 25]} xTicks={[0, 1, 2, 3]} yTicks={[0, 5, 25]} xLabel="Time (round trips)">{(px, py) => <><Curve points={samples(t => modeSumPower(5, t), 0, 3, 240)} px={px} py={py} tone={tone.light} /><Curve points={samples(t => modeSumPower(5, t, scatter), 0, 3, 240)} px={px} py={py} tone={tone.second} dash="6 4" width={2} /></>}</FigurePlot><Mark x={20} y={20} anchor="start">5 modes in step, solid: one pulse each trip</Mark><Mark x={20} y={39} anchor="start" color={tone.second}>5 modes out of step, dashed: an uneven glow</Mark></>;
}

const gate = qSwitchedPulse();
const gatePeak = Math.max(...gate.map(row => row[3]));
function QSwitch() {
  const x = t => 116 + 26.5 * t;
  const row = (y, name, column, top, color) => <g key={name}><Mark x={104} y={y - 14} anchor="end" color={color}>{name}</Mark><Line d={`M${x(0)} ${y}H${x(10)}`} width={1.4} /><path d={linePath(gate.map(point => [point[0], point[column] / top]), x, v => y - 38 * v)} fill="none" stroke={color} strokeWidth="2.4" strokeLinejoin="round" /></g>;
  return <>{row(56, 'cavity loss', 1, 6, tone.fault)}{row(112, 'stored energy', 2, 3.2, tone.glass)}{row(168, 'light out', 3, gatePeak, tone.light)}<Guide d={`M${x(6)} 12V172`} color={tone.limit} /><Mark x={x(6) - 6} y={190} anchor="end" color={tone.limit}>loss drops here</Mark><Mark x={x(10)} y={190} anchor="end">time</Mark></>;
}

function GainBand() {
  const gain = f => 1.6 * bump(f, 0, 6);
  return <><FigurePlot x={20} y={48} w={360} h={112} xDomain={[-6.5, 6.5]} yDomain={[0, 1.8]} xTicks={[]} yTicks={[]} xLabel="">{(px, py) => <><Area points={samples(gain, -6.5, 6.5, 100)} px={px} py={py} tone={tone.glass} opacity={0.16} /><Curve points={samples(gain, -6.5, 6.5, 100)} px={px} py={py} tone={tone.glass} /><Guide d={`M${px(-6.5)} ${py(1)}H${px(6.5)}`} color={tone.limit} width={2} dash="7 4" />{Array.from({ length: 13 }, (_, k) => k - 6).map(f => { const on = gain(f) > 1; return <Line key={f} d={`M${px(f)} ${py(0)}V${py(Math.max(0.12, gain(f)))}`} color={on ? tone.light : tone.frame} width={on ? 4 : 2} dash={on ? undefined : '3 3'} />; })}</>}</FigurePlot><Mark x={20} y={22} anchor="start" color={tone.glass}>gain of the material</Mark><Mark x={380} y={88} anchor="end" color={tone.limit}>loss level</Mark><Mark x={200} y={182}>cavity frequencies</Mark><Note x={200} y={204}>solid lines have more gain than loss and can grow</Note></>;
}

function Interlock() {
  const box = (x, open) => <g><path d={`M${x} 60V152H${x + 168}V60`} fill="none" stroke={tone.frame} strokeWidth="5" />{open ? <path d={`M${x} 60L${x + 134} 14`} stroke={tone.frame} strokeWidth="5" /> : <path d={`M${x} 60H${x + 168}`} stroke={tone.frame} strokeWidth="5" />}<Unit x={x + 36} y={112} w={50} h={32}>laser</Unit>
    <rect x={x + 68} y={open ? 98 : 124} width="7" height="28" fill={open ? tone.limit : tone.frame} />{open ? null : <Ray points={[[x + 62, 112], [x + 136, 112]]} width={3} />}<Glass x={x + 138} y={94} w={10} h={36} /><rect x={x + 154} y="62" width="10" height="12" fill={open ? tone.fault : tone.reading} /></g>;
  return <>{box(12, false)}{box(220, true)}<Mark x={96} y={176}>lid shut: beam enclosed</Mark><Mark x={304} y={176}>lid open: shutter closes</Mark><Note x={200} y={200}>small square: the interlock switch. bar: the shutter</Note></>;
}

function Reflections() {
  return <><Mirror x={100} y={128} h={150} turn={90} /><Ray points={[[24, 30], [100, 124], [176, 30]]} width={4} /><Mark x={100} y={164}>mirror-like: still a beam</Mark><Line d="M200 14V170" color={c.grid} width={1.4} /><path d={'M222 128' + Array.from({ length: 16 }, (_, k) => `l5 ${k % 2 ? 5 : -5}l5 ${k % 2 ? -5 : 5}`).join('') + 'V138H222Z'} fill={tone.frame} fillOpacity=".5" stroke={tone.frame} strokeWidth="1.6" /><Ray points={[[226, 30], [302, 122]]} width={4} />{[-70, -57, -14, 12, 40, 66].map(a => { const r = a * Math.PI / 180; const l = 84 * Math.cos(r) ** 0.5; return <Arrow key={a} x1={302 + 8 * Math.sin(r)} y1={122 - 8 * Math.cos(r)} x2={302 + l * Math.sin(r)} y2={122 - l * Math.cos(r)} color={tone.light} width={1.8} />; })}<Mark x={302} y={164}>rough: spread out</Mark></>;
}

function OpenPort() {
  const half = (y, open) => <g><Unit x={48} y={y} w={70}>source</Unit><rect x="84" y={y - 5} width={open ? 116 : 226} height="10" fill={tone.glass} fillOpacity=".3" stroke={tone.glass} strokeWidth="1.6" /><Line d={`M86 ${y}H${open ? 198 : 308}`} color={tone.light} width={3} />{open ? <><path d={`M202 ${y - 4}L262 ${y - 26}V${y + 26}L202 ${y + 4}Z`} fill={tone.light} fillOpacity=".25" /><Mark x={272} y={y + 5} anchor="start" color={tone.fault}>light can reach out</Mark></> : <Detector x={312} y={y} h={34} />}</g>;
  return <><Mark x={12} y={20} anchor="start">connected: light stays in the glass</Mark>{half(50, false)}<Mark x={12} y={108} anchor="start">unplugged or broken</Mark>{half(142, true)}<Note x={200} y={190}>infrared light would not be seen</Note></>;
}

export default {
  'led-and-laser': [186, LedAndLaser],
  'source-overview': [182, CavityParts],
  'gain-and-inversion': [166, ThreeExchanges],
  'population-inversion': [198, Inversion],
  'trip-by-trip': [216, TripByTrip],
  'optical-resonators': [232, WavesThatFit],
  'resonance-comb': [212, ResonanceComb],
  'mirror-sharpness': [218, MirrorSharpness],
  'half-power-width': [222, HalfPowerWidth],
  'laser-families-and-pulses': [274, PulseTrain],
  'mode-locking': [224, ModeLocking],
  'q-switch': [200, QSwitch],
  'gain-band': [214, GainBand],
  'laser-safety': [210, Interlock],
  'mirror-and-rough': [174, Reflections],
  'open-port': [200, OpenPort],
};
