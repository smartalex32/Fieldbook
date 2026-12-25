import React from 'react';
import { cascade, linkBudget, thermalNoiseDbm, twoPaths } from '../labs/models.js';
import { routes, twoTones } from './geometry.js';
import { Amplifier, Area, Arrow, ArrowSum, Bar, Box, c, Cross, Curve, Dipole, Dot, Filter, FigurePlot, Fronts, Ground, Guide, Label, Line, Mark, Mast, Mixer, Note, Resistor, samples, show, Span, tone, Wave } from './parts.jsx';

const turn = 2 * Math.PI;

/* Civil radio links */

function LinkScene() {
  return <><Ground y={150} depth={12} /><Box x={14} y={106} w={86} h={44} lines={['transmitter']} tone={tone.sent} size={13} /><Mast x={112} y={66} base={150} /><Box x={302} y={106} w={84} h={44} lines={['receiver']} tone={tone.back} size={13} /><Mast x={288} y={66} base={150} /><path d="M100 128H112M302 128H288" stroke={tone.frame} strokeWidth="2.6" /><Fronts x={112} y={66} radii={[26, 54, 82, 110, 138]} from={-14} to={26} width={1.8} />{[26, 54, 82].map((r, k) => <Fronts key={r} x={112} y={66} radii={[r]} from={-14} to={26} width={4 - k} />)}<Mark x={200} y={18}>the channel: the space between</Mark><Mark x={112} y={44}>sends</Mark><Mark x={304} y={44}>catches a little</Mark><Note x={200} y={184}>energy spreads over a wider area as it goes</Note></>;
}

function TwoArrivals() {
  return <>{[[104, 'in step', 0, 'they reinforce'], [296, 'opposed', Math.PI, 'they partly cancel']].map(([x, name, phase, result]) => <g key={name}><Mark x={x} y={20}>{name}</Mark><Wave x1={x - 76} x2={x + 76} y={52} a={18} cycles={2} color={tone.sent} /><Wave x1={x - 76} x2={x + 76} y={94} a={12} cycles={2} phase={phase} color={tone.back} dash="6 4" /><path d={`M${x - 76} 116H${x + 76}`} stroke={tone.frame} strokeWidth="1.6" /><Wave x1={x - 76} x2={x + 76} y={154} a={phase ? 6 : 30} cycles={2} color={tone.total} width={3} /><Mark x={x} y={204} color={tone.total}>{result}</Mark></g>)}<Note x={200} y={40}>direct</Note><Note x={200} y={82}>echo</Note><Note x={200} y={142}>sum</Note></>;
}

function LevelAndMargin() {
  const y = dbm => 30 + (dbm + 60) * -2.6;
  return <><path d="M66 24V166" stroke={tone.frame} strokeWidth="2" /><rect x="66" y={y(-71)} width="120" height={y(-96) - y(-71)} fill={tone.back} fillOpacity=".16" /><path d={`M66 ${y(-71)}H186`} stroke={tone.back} strokeWidth="3.4" /><path d={`M66 ${y(-96)}H186`} stroke={tone.limit} strokeWidth="3" strokeDasharray="7 4" /><Label x={58} y={y(-71) + 5} size={13} anchor="end" mono>−71</Label><Label x={58} y={y(-96) + 5} size={13} anchor="end" mono>−96</Label><Mark x={196} y={y(-71) + 5} anchor="start" color={tone.back}>power that arrives</Mark><Mark x={196} y={y(-96) + 5} anchor="start" color={tone.limit}>least the receiver needs</Mark><Span x1={126} y1={y(-71) + 3} x2={126} y2={y(-96) - 3} color={tone.total} /><Mark x={140} y={y(-83)} anchor="start" color={tone.total}>margin 25 dB</Mark><Note x={12} y={18} anchor="start">dBm</Note></>;
}

function WaysToArrive() {
  return <><Ground y={164} depth={10} /><Mast x={36} y={62} base={164} /><Mast x={364} y={92} base={164} /><rect x="170" y="86" width="62" height="78" fill={tone.frame} fillOpacity=".3" stroke={tone.frame} strokeWidth="2" /><path d="M36 62L364 92" stroke={tone.sent} strokeWidth="2.6" /><path d={'M' + routes.ground.map(p => p.join(' ')).join('L')} fill="none" stroke={tone.back} strokeWidth="2" strokeDasharray="6 4" /><Cross x={170} y={99} /><path d={'M' + routes.roof.map(p => p.join(' ')).join('L')} fill="none" stroke={tone.back} strokeWidth="2.2" strokeDasharray="6 4" /><path d="M106 20H208" stroke={tone.frame} strokeWidth="4" /><Mark x={128} y={90} color={tone.sent}>direct</Mark><Mark x={312} y={46} color={tone.back}>reflected</Mark><Mark x={157} y={13}>metal roof</Mark><Mark x={201} y={136}>wall</Mark><Mark x={118} y={113}>absorbed</Mark><Note x={200} y={192}>each surviving path brings its own copy</Note></>;
}

function ArrowsCancel() {
  return <><Mark x={110} y={20}>two routes</Mark><Dipole x={24} y={64} h={34} /><Dipole x={196} y={64} h={34} /><path d="M24 64H196" stroke={tone.sent} strokeWidth="2.4" /><path d="M24 64L110 124L196 64" fill="none" stroke={tone.back} strokeWidth="2.4" strokeDasharray="7 4" /><Ground x1={16} x2={204} y={124} /><Mark x={110} y={56} color={tone.sent}>direct</Mark><Mark x={110} y={148} color={tone.back}>half a wavelength longer</Mark>
    <Mark x={304} y={20}>as arrows</Mark><Arrow x1={244} y1={64} x2={364} y2={64} color={tone.sent} width={3} /><Mark x={304} y={54} color={tone.sent}>1</Mark><Arrow x1={364} y1={84} x2={280} y2={84} color={tone.back} width={3} /><Mark x={322} y={104} color={tone.back}>0.7, opposite</Mark><Arrow x1={244} y1={124} x2={280} y2={124} color={tone.total} width={4} head={10} /><Mark x={290} y={129} anchor="start" color={tone.total}>0.3 is left</Mark><Note x={304} y={152}>0.3² = 0.09 of the power</Note></>;
}

function NarrowAndWide() {
  const wavelength = 3e8 / 2.4e9; const at = mhz => 10 * Math.log10(twoPaths({ excessM: 30.5 * wavelength, wavelengthM: 3e8 / (2.4e9 + mhz * 1e6), amplitude: 0.7 }).power);
  return <FigurePlot x={50} y={34} w={330} h={124} xDomain={[-100, 100]} yDomain={[-15, 9]} xTicks={[-100, -50, 0, 50, 100]} yTicks={[-10, 0]} xLabel="Frequency from 2.4 GHz (MHz)" yLabel="Path gain (dB)">{(px, py) => <>
    <rect x={px(-4)} y={py(6.5)} width={px(4) - px(-4)} height={py(-15) - py(6.5)} fill={tone.fault} fillOpacity=".3" /><rect x={px(-60)} y={py(6.5)} width={px(60) - px(-60)} height={py(-15) - py(6.5)} fill={tone.sent} fillOpacity=".1" stroke={tone.sent} strokeDasharray="5 4" /><Curve points={samples(at, -100, 100, 200)} px={px} py={py} tone={tone.total} width={2.8} /><Mark x={px(-18)} y={py(-12.6)} anchor="end">wide signal</Mark><Mark x={px(8)} y={py(-12.6)} anchor="start">narrow signal</Mark></>}</FigurePlot>;
}

function SpreadThenCapture() {
  return <><Dipole x={40} y={122} h={40} /><path d="M46 122L330 66M46 122L330 178" stroke={tone.sent} strokeWidth="1.8" strokeDasharray="6 4" /><Fronts x={40} y={122} radii={[110, 190, 270]} from={-11} to={11} /><rect x="322" y="108" width="28" height="28" fill={tone.back} fillOpacity=".4" stroke={tone.back} strokeWidth="2.4" /><Mark x={40} y={164}>Pₜ</Mark><Mark x={8} y={181} anchor="start">with gain Gₜ</Mark><Mark x={8} y={20} anchor="start">1. power spreads over the distance d</Mark><Mark x={390} y={46} anchor="end" color={tone.back}>2. gain Gᵣ sets the area caught</Mark><Guide d="M336 54V104" color={tone.back} /><Mark x={358} y={127} anchor="start" color={tone.back}>Pᵣ</Mark>
    <Guide d="M336 140V210M40 188V210" dash="3 3" width={1.2} /><Span x1={40} y1={204} x2={336} y2={204} /><Mark x={188} y={222}>d</Mark></>;
}

function PowerScale() {
  const x = dbm => 40 + (dbm + 100) * 2.72;
  return <><path d={`M${x(-100)} 80H${x(20)}`} stroke={tone.frame} strokeWidth="2" />{[[-90, '1 pW'], [-60, '1 nW'], [-30, '1 µW'], [0, '1 mW']].map(([dbm, watts]) => <g key={dbm}><path d={`M${x(dbm)} 72v16`} stroke={tone.frame} strokeWidth="2" /><Label x={x(dbm)} y={108} size={13} mono>{String(dbm).replace('-', '−')}</Label><Label x={x(dbm)} y={62} size={13} mono tone={tone.total}>{watts}</Label></g>)}<path d={`M${x(20)} 72v16`} stroke={tone.sent} strokeWidth="3" /><Label x={x(20)} y={108} size={13} mono tone={tone.sent}>20</Label><Label x={x(20) + 2} y={62} size={13} mono tone={tone.sent}>100 mW</Label><Mark x={30} y={34} anchor="start">power</Mark><Mark x={30} y={134} anchor="start">level in dBm</Mark><Arrow x1={x(-60)} y1={140} x2={x(-30)} y2={140} color={tone.total} /><Mark x={128} y={162} anchor="end" color={tone.total}>+30 dB</Mark><Note x={136} y={162} anchor="start">is a thousand times the power</Note></>;
}

function LevelDiagram() {
  const r = linkBudget({ frequencyHz: 2.4e9, distanceM: 1000, bandwidthHz: 1e6, extraLossDb: 3 });
  const stops = [['output', 20], ['+6 dBi', 26], ['path', 26 - r.pathLossDb], ['+6 dBi', 32 - r.pathLossDb], ['−3 dB', r.receiveDbm]]; const y = dbm => 40 + (30 - dbm) * 1.12; const x = k => 72 + 66 * k;
  return <>{stops.map(([name, level], k) => <g key={k}><path d={`M${x(k) - 26} ${y(level)}H${x(k) + 26}`} stroke={k < 2 ? tone.sent : tone.back} strokeWidth="3.4" />{k > 0 && <path d={`M${x(k) - 33} ${y(stops[k - 1][1])}V${y(level)}`} stroke={c.muted} strokeWidth="1.4" strokeDasharray="3 3" />}<Mark x={x(k)} y={202}>{name}</Mark></g>)}
    <Label x={x(0)} y={y(20) - 9} size={13} mono>20</Label><Label x={x(1)} y={y(26) - 9} size={13} mono>26</Label><Label x={x(2) - 2} y={y(stops[2][1]) - 9} size={13} mono anchor="start">{show(stops[2][1], 0)}</Label><Label x={x(3)} y={y(stops[3][1]) - 9} size={13} mono>{show(stops[3][1], 0)}</Label><Label x={x(4)} y={y(r.receiveDbm) - 13} size={13} mono>{show(r.receiveDbm, 0)}</Label><Mark x={x(2) + 6} y={96} anchor="start">free space takes 100 dB</Mark><path d={`M46 ${y(-96)}H362`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="7 4" /><Mark x={52} y={y(-96) - 9} anchor="start" color={tone.limit}>needs −96</Mark><Span x1={x(4) + 16} y1={y(r.receiveDbm) + 2} x2={x(4) + 16} y2={y(-96) - 1} color={tone.total} width={1.8} head={6} /><Mark x={x(4) + 8} y={y(-86)} anchor="end" color={tone.total}>25 spare</Mark><Note x={10} y={18} anchor="start">level (dBm)</Note></>;
}

/* Receivers and instruments */

const hump = (at, width, height) => f => height * Math.exp(-(((f - at) / width) ** 2));

function ThroughTheFilter() {
  const signals = [[20, 34], [50, 46], [82, 52]];
  return <>{[[96, 'at the connector'], [186, 'after the filter']].map(([y, name], k) => <g key={name}><path d={`M20 ${y}H380`} stroke={tone.frame} strokeWidth="1.8" /><Mark x={20} y={y - 62} anchor="start">{name}</Mark>{signals.map(([at, h], n) => (k === 0 || n === 1) && <path key={at} d={'M' + samples(hump(at, 3.4, h), at - 10, at + 10, 40).map(([f, v]) => `${(20 + 3.6 * f).toFixed(1)} ${(y - v).toFixed(1)}`).join('L')} fill={n === 1 ? tone.back : tone.fault} fillOpacity=".3" stroke={n === 1 ? tone.back : tone.fault} strokeWidth="2.2" strokeDasharray={n === 1 ? undefined : '5 3'} />)}</g>)}
    <path d="M158 104V32H242V104" fill="none" stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" /><Mark x={200} y={22} color={tone.limit}>pass band</Mark><Mark x={236} y={152} anchor="start" color={tone.back}>the wanted signal</Mark><Mark x={200} y={208}>frequency</Mark></>;
}

const rough = t => 0.5 * Math.sin(turn * 7.3 * t + 1) + 0.35 * Math.sin(turn * 13.7 * t) + 0.3 * Math.sin(turn * 21.1 * t + 2);

function GainRaisesBoth() {
  const line = (x, y, w, scale) => 'M' + Array.from({ length: 101 }, (_, k) => { const t = k / 100; return `${(x + w * t).toFixed(1)} ${(y - scale * (Math.sin(turn * 2 * t) * 1.6 + rough(t))).toFixed(1)}`; }).join('L');
  return <><path d={line(14, 86, 112, 9)} fill="none" stroke={tone.back} strokeWidth="2" /><Amplifier x={172} y={86} s={1.25} /><path d={line(222, 86, 164, 24)} fill="none" stroke={tone.back} strokeWidth="2" /><Mark x={12} y={24} anchor="start">small signal, small noise</Mark><Mark x={304} y={24}>both are larger</Mark><Mark x={172} y={126}>gain</Mark><Arrow x1={128} y1={86} x2={150} y2={86} color={c.ink} width={1.8} head={6} /><Arrow x1={196} y1={86} x2={218} y2={86} color={c.ink} width={1.8} head={6} /><Note x={200} y={166}>making it larger does not make it cleaner</Note></>;
}

function PlaneMatters() {
  const y = 82;
  return <><Dipole x={26} y={y} h={46} /><path d={`M30 ${y}H386`} stroke={tone.frame} strokeWidth="2.4" /><Box x={84} y={y - 20} w={76} h={40} lines={['cable']} tone={tone.frame} size={13} /><Amplifier x={236} y={y} s={1.2} /><Box x={312} y={y - 20} w={74} h={40} lines={['display']} tone={tone.back} size={13} />{[[58, 'A', '−71 dBm'], [186, 'B', '−74 dBm'], [286, 'C', '−54 dBm']].map(([x, name, level]) => <g key={name}><Guide d={`M${x} 40V122`} color={tone.limit} width={2.2} /><Mark x={x} y={32}>{name}</Mark><Mark x={x} y={142} mono>{level}</Mark></g>)}<Mark x={122} y={122} color={tone.fault}>−3 dB</Mark><Mark x={236} y={122} color={tone.sent}>+20 dB</Mark><Note x={200} y={170}>one signal, three correct readings: name the place</Note></>;
}

function ReceiverChain() {
  const y = 60; const xs = [42, 118, 194, 270, 346];
  return <><path d={`M8 ${y}H392`} stroke={tone.frame} strokeWidth="2.2" /><Filter x={xs[0]} y={y} /><Amplifier x={xs[1]} y={y} /><Mixer x={xs[2]} y={y} /><Filter x={xs[3]} y={y} /><Box x={xs[4] - 25} y={y - 17} w={50} h={34} lines={['ADC']} tone={c.ink} size={13} />{['RF filter', 'LNA', 'mixer', 'IF filter', 'sampler'].map((n, k) => <Mark key={n} x={xs[k]} y={k === 2 ? 30 : 98}>{n}</Mark>)}<Arrow x1={xs[2]} y1={104} x2={xs[2]} y2={77} color={tone.sent} /><Mark x={xs[2]} y={120}>local oscillator</Mark>
    {[[14, 118, 0.72, 'high radio band'], [278, 382, 0.24, 'lower band']].map(([x1, x2, at, name]) => <g key={name}><path d={`M${x1} 172H${x2}`} stroke={tone.frame} strokeWidth="1.6" /><path d={'M' + samples(hump(at, 0.07, 26), at - 0.2, at + 0.2, 30).map(([f, v]) => `${(x1 + (x2 - x1) * f).toFixed(1)} ${(172 - v).toFixed(1)}`).join('L')} fill={tone.back} fillOpacity=".3" stroke={tone.back} strokeWidth="2.2" /><Note x={(x1 + x2) / 2} y={192}>{name}</Note></g>)}<Arrow x1={140} y1={160} x2={256} y2={160} color={tone.total} dashed="6 4" /><Mark x={198} y={182} color={tone.total}>shifted down</Mark></>;
}

function NoiseByBandwidth() {
  return <><FigurePlot x={60} y={34} w={318} h={116} xDomain={[0, 4]} yDomain={[-130, -97]} xTicks={[]} yTicks={[-130, -120, -110, -100]} yLabel="Noise power (dBm)">{(px, py) => <>{[[0.8, 1e5, '100 kHz', 24], [2, 1e6, '1 MHz', 52], [3.2, 1e7, '10 MHz', 84]].map(([at, hz, name, w]) => <g key={name}><Bar x={px(at)} base={py(-130)} w={w} h={py(-130) - py(thermalNoiseDbm(hz))} color={tone.fault} text={show(thermalNoiseDbm(hz), 0)} /><Mark x={px(at)} y={170}>{name}</Mark></g>)}</>}</FigurePlot><Mark x={219} y={190}>noise bandwidth</Mark><Note x={219} y={210}>ten times the width admits 10 dB more</Note></>;
}

function DbToRatio() {
  const x = db => 44 + 15.6 * db;
  return <><path d={`M${x(0)} 82H${x(20)}`} stroke={tone.frame} strokeWidth="2" />{[[0, '1'], [3, '2'], [6, '4'], [10, '10'], [20, '100']].map(([db, ratio]) => <g key={db}><path d={`M${x(db)} 74v16`} stroke={tone.frame} strokeWidth="2" /><Label x={x(db)} y={62} size={14} mono>{ratio}</Label><Label x={x(db)} y={110} size={14} mono tone={tone.total}>{db}</Label></g>)}<Mark x={200} y={32}>power ratio: multiply along the chain</Mark><Mark x={200} y={136} color={tone.total}>decibels: add along the chain</Mark><Arrow x1={x(3)} y1={156} x2={x(6)} y2={156} color={tone.total} head={6} /><Note x={x(6) + 10} y={160} anchor="start">+3 dB is about twice the power</Note></>;
}

function CascadeShare() {
  const { parts } = cascade([{ gainDb: 20, noiseDb: 3.0103 }, { gainDb: 0, noiseDb: 6.0206 }]);
  return <><Amplifier x={92} y={58} s={1.3} /><Amplifier x={232} y={58} s={1.3} /><path d="M20 58H72M115 58H212M255 58H380" stroke={tone.frame} strokeWidth="2.4" /><Mark x={92} y={22}>first stage</Mark><Mark x={232} y={22}>second stage</Mark><Mark x={92} y={98}>factor 2, gain 100</Mark><Mark x={232} y={98}>factor 4</Mark><rect x="60" y="122" width={120 * parts[0]} height="26" fill={tone.fault} fillOpacity=".35" stroke={tone.fault} strokeWidth="1.8" /><rect x={60 + 120 * parts[0]} y="122" width={120 * parts[1]} height="26" fill={tone.total} stroke={tone.total} strokeWidth="1.8" /><Mark x={180} y={140}>2 from the first stage</Mark><Mark x={312} y={140} anchor="start" color={tone.total}>0.03 more</Mark><Note x={200} y={174}>the second stage counts 3 ÷ 100, so the total is 2.03</Note></>;
}

function AnalyserWaves() {
  return <><Box x={148} y={50} w={104} h={60} lines={['device']} tone={tone.frame} />{[[20, 148], [252, 380]].map(([x1, x2]) => <Line key={x1} x1={x1} x2={x2} y={80} gap={44} />)}<Arrow x1={30} y1={70} x2={138} y2={70} color={tone.sent} width={3} /><Arrow x1={138} y1={92} x2={54} y2={92} color={tone.back} width={2.4} /><Arrow x1={262} y1={80} x2={366} y2={80} color={tone.total} width={2.8} /><Mark x={84} y={46} color={tone.sent}>sent in</Mark><Mark x={84} y={124} color={tone.back}>S₁₁ comes back</Mark><Mark x={316} y={124} color={tone.total}>S₂₁ goes through</Mark><Mark x={34} y={22} anchor="start">port 1</Mark><Mark x={366} y={22} anchor="end">port 2</Mark><Note x={200} y={154}>each is a size and a phase, compared with the wave sent in</Note></>;
}

function CalibrationPlane() {
  return <><Box x={14} y={52} w={82} h={56} lines={['analyser']} tone={tone.frame} size={13} /><path d="M96 80C140 80 150 118 190 118S232 80 266 80" fill="none" stroke={tone.frame} strokeWidth="6" /><Guide d="M266 24V160" color={tone.limit} width={2.4} /><Mark x={256} y={20} color={tone.limit}>calibration plane</Mark><Mark x={176} y={146}>test lead</Mark>
    {[[50, 'open'], [84, 'short'], [118, 'load']].map(([y, name], k) => <g key={name}><path d={`M288 ${y - 9}h22M288 ${y + 9}h22` + (k === 1 ? `v-18` : '')} stroke={c.ink} strokeWidth="2.4" fill="none" />{k === 2 && <Resistor x={312} y1={y - 9} y2={y + 9} width={1.8} />}<Mark x={332} y={y + 5} anchor="start">{name}</Mark></g>)}<Note x={310} y={150} anchor="start">known parts</Note><Note x={160} y={178}>everything left of the line is corrected for</Note></>;
}

function TwoFilterWidths() {
  return <FigurePlot x={50} y={34} w={330} h={150} xDomain={[-100, 100]} yDomain={[-90, -10]} xTicks={[-100, -50, 0, 50, 100]} yTicks={[-80, -50, -20]} xLabel="Frequency from centre (kHz)" yLabel="Level (dBm)">{(px, py) => <><Curve points={samples(twoTones(30), -100, 100, 200)} px={px} py={py} tone={tone.limit} width={2.4} dash="7 4" /><Curve points={samples(twoTones(3), -100, 100, 400)} px={px} py={py} tone={tone.back} width={2.4} />
    <Span x1={px(-93)} y1={py(-60) + 1.5} x2={px(-93)} y2={py(-70) - 1.5} width={1.8} head={5.5} /><Mark x={px(-97)} y={py(-80)} anchor="start">10 dB lower</Mark><Mark x={px(-96)} y={py(-27)} anchor="start" color={tone.limit}>30 kHz filter</Mark><Mark x={px(97)} y={py(-80)} anchor="end" color={tone.back}>3 kHz filter</Mark></>}</FigurePlot>;
}

export default {
  'radio-link-scene': [194, LinkScene],
  'two-arrivals': [214, TwoArrivals],
  'level-and-margin': [176, LevelAndMargin],
  'ways-to-arrive': [202, WaysToArrive],
  'propagation-paths': [166, ArrowsCancel],
  'narrow-and-wide-signals': [206, NarrowAndWide],
  'link-budgets': [230, SpreadThenCapture],
  'power-scale': [174, PowerScale],
  'level-diagram': [212, LevelDiagram],
  'through-the-filter': [218, ThroughTheFilter],
  'gain-raises-both': [176, GainRaisesBoth],
  'plane-matters': [180, PlaneMatters],
  'receivers-and-noise': [202, ReceiverChain],
  'noise-by-bandwidth': [220, NoiseByBandwidth],
  'decibels-to-ratios': [172, DbToRatio],
  'cascade-share': [184, CascadeShare],
  'rf-measurement': [164, AnalyserWaves],
  'calibration-plane': [188, CalibrationPlane],
  'two-filter-widths': [232, TwoFilterWidths],
};
