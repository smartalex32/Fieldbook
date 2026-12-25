import React from 'react';
import { fibreLink, harmonicBuildup, ringSpacingGHz, ringThrough } from '../labs/models.js';
import { Area, Arrow, bump, c, Curve, Detector, Dot, FigurePlot, Glass, Guide, Label, Lens, Line, linePath, Mark, Mirror, Note, Ray, samples, Screen, Span, Strip, tone, Unit, Wave } from './parts.jsx';

function BenchOnChip() {
  const guide = 'M232 98H252C268 98 268 74 284 74H330C346 74 346 98 362 98H376M252 98C268 98 268 122 284 122H330C346 122 346 98 362 98';
  return <><Mark x={92} y={20}>bench, about 1 m</Mark><Ray points={[[10, 98], [48, 98]]} /><Ray points={[[48, 98], [48, 48], [130, 48], [130, 98]]} /><Ray points={[[48, 98], [130, 98]]} color={tone.second} dash="6 4" /><Line d="M38 108L58 88M120 88L140 108" color={tone.glass} width={4} /><Mirror x={48} y={48} h={26} turn={-135} /><Mirror x={130} y={48} h={26} turn={-45} /><Line d="M130 98H158" color={tone.total} width={2.4} /><Detector x={160} y={98} h={28} />
    <Line d="M200 12V166" color={c.grid} width={1.4} /><Mark x={304} y={20}>chip, a few mm</Mark><rect x="222" y="44" width="164" height="106" rx="6" fill={tone.frame} fillOpacity=".14" stroke={tone.frame} strokeWidth="2" /><Line d={guide} color={tone.glass} width={7} /><Line d={guide} color={tone.light} width={1.8} /><rect x="370" y="86" width="12" height="24" rx="2" fill={tone.reading} fillOpacity=".4" stroke={tone.reading} strokeWidth="1.8" /><Mark x={92} y={150}>mirrors set the paths</Mark><Mark x={304} y={172}>guides set the paths</Mark></>;
}

function ChipPackage() {
  return <><rect x="66" y="34" width="268" height="122" rx="8" fill="none" stroke={tone.frame} strokeWidth="3" /><rect x="148" y="76" width="104" height="44" rx="3" fill={tone.frame} fillOpacity=".2" stroke={tone.frame} strokeWidth="2" /><Mark x={200} y={103}>chip</Mark><path d="M8 91H132V105H8ZM392 91H268V105H392Z" fill={tone.glass} fillOpacity=".3" stroke={tone.glass} strokeWidth="1.6" /><Arrow x1={20} y1={98} x2={126} y2={98} color={tone.light} width={2.4} /><Arrow x1={274} y1={98} x2={382} y2={98} color={tone.light} width={2.4} /><path d="M132 90L148 95V101L132 106ZM268 90L252 95V101L268 106Z" fill={tone.light} fillOpacity=".4" /><rect x="148" y="122" width="104" height="14" fill={tone.fault} fillOpacity=".3" stroke={tone.fault} strokeWidth="1.6" /><Mark x={200} y={52}>readout wires</Mark><Line d="M172 76V60M200 76V60M228 76V60" color={tone.reading} />
    <Mark x={28} y={82}>fibre</Mark><Mark x={370} y={82}>fibre</Mark><Mark x={110} y={78}>joint</Mark><Mark x={290} y={78}>joint</Mark><Mark x={200} y={176}>temperature control</Mark><Guide d="M200 162V138" /></>;
}

function GuideCoupler() {
  const share = t => Math.sin(Math.PI * t) ** 2;
  return <><Line d="M14 32H92C112 32 112 52 132 52H268C288 52 288 32 308 32H386M14 92H92C112 92 112 72 132 72H268C288 72 288 92 308 92H386" color={tone.glass} width={9} /><Arrow x1={20} y1={32} x2={84} y2={32} color={tone.light} width={3} /><Guide d="M132 62H268" color={tone.limit} /><Mark x={200} y={34}>edge fields overlap</Mark><Mark x={14} y={116} anchor="start">second guide, dashed below</Mark>
    <FigurePlot x={132} y={140} w={136} h={62} xDomain={[0, 1]} yDomain={[0, 1]} xTicks={[[0, '0'], [0.5, '½'], [1, '1']]} yTicks={[[0, '0'], [1, 'all']]} xLabel="Distance along the overlap">{(px, py) => <><Curve points={samples(t => 1 - share(t), 0, 1)} px={px} py={py} tone={tone.light} /><Curve points={samples(share, 0, 1)} px={px} py={py} tone={tone.second} dash="6 4" /></>}</FigurePlot></>;
}

const spacing = ringSpacingGHz(100, 4);
function RingFilter() {
  return <><Line d="M14 104H226" color={tone.glass} width={7} /><circle cx="120" cy="64" r="32" fill="none" stroke={tone.glass} strokeWidth="7" /><Arrow x1={16} y1={104} x2={64} y2={104} color={tone.light} width={2.4} /><Arrow x1={176} y1={104} x2={226} y2={104} color={tone.light} width={2.4} /><path d="M100 82A27 27 0 1 1 140 82" fill="none" stroke={tone.light} strokeWidth="2.4" /><Arrow x1={102} y1={43} x2={96} y2={51} color={tone.light} width={0.1} head={9} /><Mark x={120} y={68}>ring</Mark><Mark x={14} y={128} anchor="start">straight guide</Mark><Note x={250} y={48} anchor="start">loop 100 µm</Note><Note x={250} y={68} anchor="start">group index 4.0</Note>
    <FigurePlot x={48} y={172} w={326} h={82} xDomain={[-1.25, 1.25]} yDomain={[0, 1.02]} xTicks={[[-1, '−749'], [0, '0'], [1, '749']]} yTicks={[0, 1]} yLabel="Share left in the straight guide" xLabel="Distance from a resonance (GHz)">{(px, py) => <><Curve points={samples(d => ringThrough(d, 0.9, 0.93), -1.25, 1.25, 400)} px={px} py={py} tone={tone.light} /><Span x1={px(0)} x2={px(1)} y1={py(0.3)} y2={py(0.3)} color={tone.limit} /><Mark x={px(0.5)} y={py(0.42)} color={tone.limit}>{`${spacing.toFixed(0)} GHz`}</Mark></>}</FigurePlot></>;
}

function InterfaceLosses() {
  const steps = [['joint in', 1.5, tone.fault], ['chip', 2, tone.glass], ['joint out', 1.5, tone.fault]];
  let at = 0;
  return <>{steps.map(([name, db, color], k) => { const x = 24 + at * 70; at += db; return <g key={name}><rect x={x} y="52" width={db * 70} height="42" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" /><Mark x={x + db * 35} y={70}>{name}</Mark><Mark x={x + db * 35} y={87}>{db + ' dB'}</Mark></g>; })}<Span x1={24} x2={374} y1={36} y2={36} /><Mark x={199} y={24}>total 5 dB, about a third of the light gets through</Mark><Line d="M24 106H374" width={1.4} /><Note x={199} y={128}>a reading of the total cannot say which part grew</Note></>;
}

function SquaredResponse() {
  const row = (y, name, value, color, cycles) => <g key={name}><Mark x={14} y={y - 28} anchor="start" color={color}>{name}</Mark><Guide d={`M20 ${y}H380`} dash="2 5" width={1.2} /><path d={'M' + samples(value, 0, cycles, 240).map(([t, v]) => `${(20 + 360 * t / cycles).toFixed(1)} ${(y - 18 * v).toFixed(1)}`).join('L')} fill="none" stroke={color} strokeWidth="2.4" /></g>;
  const wave = t => Math.sin(2 * Math.PI * t);
  return <>{row(56, 'light field: 1064 nm', wave, tone.light, 3)}{row(126, 'part of the response that follows its square', t => wave(t) ** 2, tone.glass, 3)}{row(188, 'the changing part: twice the frequency, 532 nm', t => 2 * wave(t) ** 2 - 1, tone.second, 3)}</>;
}

function InStepBuildup() {
  const chain = (x, y, slip, size) => { const { points } = harmonicBuildup(8, slip); const at = points.map(([a, b]) => [x + size * a, y - size * b]); return <g>{at.slice(1).map((p, k) => <Arrow key={k} x1={at[k][0]} y1={at[k][1]} x2={p[0]} y2={p[1]} color={tone.light} width={2.2} head={7} />)}{slip === 0 ? <Arrow x1={x} y1={y + 14} x2={x + size} y2={y + 14} color={tone.total} width={3.4} head={10} /> : <Dot x={x} y={y} r={4.500} color={tone.total} />}</g>; };
  return <><Mark x={14} y={22} anchor="start">matched: 8 slices all add</Mark>{chain(24, 48, 0, 330)}<Mark x={356} y={90} anchor="end" color={tone.total}>strong total</Mark><Mark x={14} y={118} anchor="start">slipping one full cycle: they curl up</Mark>{chain(150, 224, 1, 280)}<Mark x={262} y={182} anchor="start" color={tone.total}>total: zero</Mark></>;
}

function SelfPhase() {
  const pulse = t => bump(t, 0, 1);
  const slope = t => 8 * Math.LN2 * t * pulse(t);
  return <><FigurePlot x={24} y={34} w={352} h={64} xDomain={[-1.6, 1.6]} yDomain={[0, 1.05]}>{(px, py) => <><Area points={samples(pulse, -1.6, 1.6, 100)} px={px} py={py} tone={tone.light} /><Curve points={samples(pulse, -1.6, 1.6, 100)} px={px} py={py} tone={tone.light} /></>}</FigurePlot><Mark x={24} y={22} anchor="start">pulse brightness</Mark><Mark x={24} y={126} anchor="start" color={tone.second}>shift in frequency</Mark>
    <FigurePlot x={24} y={138} w={352} h={80} xDomain={[-1.6, 1.6]} yDomain={[-2.6, 2.6]}>{(px, py) => <><Guide d={`M${px(-1.6)} ${py(0)}H${px(1.6)}`} /><Curve points={samples(slope, -1.6, 1.6, 120)} px={px} py={py} tone={tone.second} /><Mark x={px(-0.98)} y={py(-2)} anchor="middle">front: lower</Mark><Mark x={px(1.02)} y={py(1.500)} anchor="middle">tail: higher</Mark></>}</FigurePlot><Mark x={200} y={240}>time: the front passes first</Mark></>;
}

function WholeInstrument() {
  return <><rect x="8" y="34" width="176" height="128" rx="8" fill={tone.frame} fillOpacity=".08" stroke={tone.frame} strokeWidth="2.4" /><Mark x={96} y={24}>sealed bench</Mark><Unit x={44} y={96} w={52} h={30}>laser</Unit><Ray points={[[70, 96], [132, 96]]} /><Line d="M95 106L115 86" color={tone.glass} width={4} /><Line d="M105 96V62" color={tone.light} width={2.4} /><Mirror x={105} y={60} h={28} turn={-90} /><Mirror x={136} y={96} h={30} /><Mark x={136} y={128}>stage</Mark><Mark x={14} y={54} anchor="start">632.8 nm</Mark>
    <Line d="M105 96V136" color={tone.total} width={2.4} /><rect x="87" y="136" width="36" height="14" rx="3" fill={tone.reading} fillOpacity=".3" stroke={tone.reading} strokeWidth="2" /><Line d="M87 136H123" color={tone.reading} width={4} /><Mark x={80} y={149} anchor="end">detector</Mark><Line d="M123 144H197V86H210" color={tone.reading} /><Unit x={234} y={86} w={46}>send</Unit><Line d="M258 86H318" color={tone.glass} width={6} /><Line d="M258 86H318" color={tone.second} width={2} dash="6 4" /><Mark x={288} y={70} color={tone.second}>1550 nm</Mark><Mark x={288} y={108}>20 km</Mark><Screen x={352} y={112} w={56} /><Mark x={352} y={132}>workstation</Mark><Note x={200} y={188}>solid light measures, dashed light carries the result</Note></>;
}

function FringeAndReference() {
  const x = nm => 40 + (nm - 610) * 5.6;
  return <><Line d="M20 100H384" width={1.6} />{[610, 620, 630, 640, 650, 660, 670].map(nm => <g key={nm}><Line d={`M${x(nm)} 95v10`} width={1.6} />{nm % 20 === 0 && <Label x={x(nm)} y={124} size={13} mono weight={500} tone={c.muted}>{nm}</Label>}</g>)}<Line d={`M${x(625)} 62H${x(655)}M${x(625)} 54v16M${x(655)} 54v16`} color={tone.reading} width={2.6} /><Dot x={x(640)} y={62} r={6} color={tone.reading} /><Mark x={x(640)} y={36} color={tone.reading}>reference stage 640 ± 15</Mark><Dot x={x(632.8)} y={100} r={6} color={tone.light} /><Guide d={`M${x(632.8)} 96V70`} color={tone.light} /><Mark x={x(632.8) - 8} y={88} anchor="end">fringes 632.8</Mark><Span x1={x(632.8)} x2={x(640)} y1={80} y2={80} color={tone.total} width={1.6} head={5} /><Mark x={x(643)} y={86} anchor="start" color={tone.total}>7.2 nm</Mark><Mark x={200} y={148}>displacement (nm)</Mark></>;
}

function ThreeDecisions() {
  const spread = fibreLink(20, 0.4).spreadPs;
  const gauge = (y, name, value, limit, top, text, limitText, good) => { const at = v => 24 + 340 * v / top; return <g><Mark x={24} y={y - 10} anchor="start">{name}</Mark><rect x="24" y={y} width="340" height="20" fill="none" stroke={tone.frame} strokeWidth="1.4" /><rect x="24" y={y} width={at(value) - 24} height="20" fill={good ? tone.reading : tone.fault} fillOpacity=".35" stroke={good ? tone.reading : tone.fault} strokeWidth="1.8" /><Line d={`M${at(limit)} ${y - 5}V${y + 25}`} color={tone.limit} width={3} /><Mark x={at(limit) + (good ? 6 : 6)} y={y + 40} anchor="middle" color={tone.limit}>{limitText}</Mark><Mark x={364} y={y - 10} anchor="end" color={good ? tone.reading : tone.fault}>{text}</Mark></g>; };
  return <>{gauge(34, 'power above sensitivity', 4, 3, 8, '4 dB: passes', 'at least 3 dB', true)}{gauge(112, 'pulse spread', spread, 100, 200, '136 ps: fails', 'at most 100 ps', false)}<Mark x={24} y={188} anchor="start">access controls</Mark><rect x="24" y="198" width="340" height="24" fill="none" stroke={tone.limit} strokeWidth="1.8" strokeDasharray="6 4" /><Mark x={194} y={215}>awaiting the approved records</Mark></>;
}

export default {
  'integration-overview': [184, BenchOnChip],
  'chip-package': [188, ChipPackage],
  'guide-coupler': [250, GuideCoupler],
  'photonic-integrated-circuits': [300, RingFilter],
  'interface-losses': [138, InterfaceLosses],
  'nonlinear-light': [214, SquaredResponse],
  'phase-matching': [244, InStepBuildup],
  'self-phase': [248, SelfPhase],
  'bench-to-fibre-review': [198, WholeInstrument],
  'fringe-and-reference': [158, FringeAndReference],
  'three-decisions': [232, ThreeDecisions],
};
