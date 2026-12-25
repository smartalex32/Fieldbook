import React from 'react';
import { normalList } from '../labs/applications/evidence-models.js';
import { Arrow, Bar, c, Card, Cross, Curve, Dial, Dish, Dots, FigurePlot, Guide, Label, Line, Mark, Note, samples, Tick, tone } from './parts-b.jsx';

const Panel = ({ x, y, w, h, color = tone.frame, dash }) => <rect x={x} y={y} width={w} height={h} rx="6" fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.8" strokeDasharray={dash} />;

function KnownScene() {
  return <><Panel x={12} y={36} w={146} h={104} color={tone.truth} dash="6 4" /><Mark x={85} y={24} color={tone.truth}>chosen by the author</Mark><Dish x={36} y={126} s={0.9} /><Dots points={[[132, 94]]} color={tone.truth} r={6} /><Line d="M48 94H122" color={tone.truth} dash="4 4" /><Mark x={86} y={82}>3 km</Mark>
    <Arrow x1={164} y1={88} x2={226} y2={88} color={tone.frame} width={2.6} /><Mark x={195} y={76}>model</Mark>
    <Mark x={312} y={24}>predicted signal</Mark><Line d="M236 128H388" width={1.6} /><Line d="M240 128V62H252V128" color={tone.sent} /><Line d="M332 128Q340 74 348 128" color={tone.echo} width={2.6} /><Guide d="M246 142H340" /><Mark x={293} y={160}>20 µs</Mark><Note x={264} y={56}>pulse</Note><Note x={340} y={90}>echo</Note></>;
}

function TwoChecks() {
  const box = (x, a, b, color) => <g><Panel x={x} y={58} w={108} h={56} color={color} /><Mark x={x + 54} y={82}>{a}</Mark><Note x={x + 54} y={101}>{b}</Note></g>;
  return <>{box(8, 'program', 'gives 3.000 km', tone.echo)}{box(146, 'rules', 'delay × c ÷ 2', tone.truth)}{box(284, 'real radar', 'reads 3.009 km', tone.frame)}
    <Line d="M62 52V34H186V52" color={tone.echo} /><Mark x={124} y={24}>verification</Mark><Tick x={124} y={48} size={7} /><Line d="M214 52V34H338V52" color={tone.fault} /><Mark x={276} y={24}>validation</Mark><Cross x={276} y={48} size={6} />
    <Note x={124} y={138}>the rules are followed</Note><Note x={296} y={138}>the rules miss a delay</Note></>;
}

function SharedOmission() {
  const runs = normalList(26, 3).map(z => 3000 + 1.6 * z); const x = m => 30 + (m - 2994) * 17.5;
  return <><Mark x={x(3000)} y={26}>26 simulated runs</Mark>{runs.map((m, k) => <circle key={k} cx={x(m)} cy={44 + (k % 6) * 11} r="4" fill={tone.echo} fillOpacity=".75" />)}<Line d="M20 120H384" width={1.6} />{[2995, 3000, 3005, 3010].map(m => <g key={m}><Line d={`M${x(m)} 116V124`} width={1.4} /><Mark x={x(m)} y={142}>{m}</Mark></g>)}<Mark x={200} y={164}>Range (m)</Mark>
    <path d={`M${x(3009)} 60l9 14l-9 14l-9 -14Z`} fill={tone.truth} /><Mark x={x(3009)} y={50}>measured</Mark><Guide d={`M${x(3009)} 90V118`} color={tone.truth} /></>;
}

const wave = (x, w, y, h, shift, cycles = 3) => 'M' + samples(t => y - h * Math.sin(2 * Math.PI * cycles * t + shift), 0, 1, 70).map(([t, v]) => `${(x + t * w).toFixed(1)} ${v.toFixed(1)}`).join('L');
function TwoEchoes() {
  const row = (x, shift, deg, title, sum) => <g><Mark x={x + 82} y={20}>{title}</Mark><Line d={wave(x, 126, 50, 13, 0)} color={tone.echo} /><Line d={wave(x, 126, 90, 13, shift)} color={tone.echo} dash="6 3" /><Dial x={x + 154} y={70} r={18} deg={deg} /><Line d={`M${x} 118H${x + 172}`} width={1.3} />{sum ? <Line d={wave(x, 126, 150, 26, 0)} color={c.ink} width={3} /> : <Line d={`M${x} 150H${x + 126}`} color={c.ink} width={3} />}<Note x={x + 76} y={196}>{sum ? 'sum: twice as high' : 'sum: nothing'}</Note></g>;
  return <>{row(16, 0, 0, '15.0 mm apart', true)}{row(212, Math.PI, 180, '7.5 mm apart', false)}</>;
}

function AnswerKey() {
  const box = (x, y, w, name, color) => <g><Panel x={x} y={y} w={w} h={40} color={color} /><Mark x={x + w / 2} y={y + 25}>{name}</Mark></g>;
  return <>{box(10, 74, 92, 'simulator', tone.frame)}{box(152, 112, 96, 'detector', tone.echo)}{box(300, 74, 90, 'scoring', tone.truth)}
    <Arrow x1={76} y1={114} x2={148} y2={132} color={tone.echo} width={2.6} /><Arrow x1={250} y1={132} x2={318} y2={117} color={tone.echo} width={2.6} /><Mark x={76} y={150}>readings only</Mark><Mark x={320} y={150}>answers</Mark>
    <Line d="M56 72V40H345" color={tone.truth} dash="7 4" /><Arrow x1={345} y1={40} x2={345} y2={71} color={tone.truth} width={2.4} /><Mark x={200} y={30} color={tone.truth}>truth, kept from the detector</Mark><Guide d="M200 46V104" color={tone.fault} /><Cross x={200} y={76} size={8} /></>;
}

function RuleOfThree() {
  return <FigurePlot x={62} y={34} w={314} h={164} xDomain={[4, 8]} yDomain={[-8, -4]} xTicks={[[4, '10⁴'], [5, '10⁵'], [6, '10⁶'], [7, '10⁷'], [8, '10⁸']]} yTicks={[[-4, '10⁻⁴'], [-6, '10⁻⁶'], [-8, '10⁻⁸']]} xLabel="Trials with no event" yLabel="Rate that is still possible">{(px, py) => <>
    <path d={`M${px(4)} ${py(Math.log10(3e-4) > -4 ? -4 : 0)}L${px(4.477)} ${py(-4)}L${px(8)} ${py(-7.523)}V${py(-8)}H${px(4)}Z`} fill={tone.echo} fillOpacity=".12" /><Curve points={[[4.477, -4], [8, -7.523]]} px={px} py={py} tone={tone.echo} width={2.8} /><Mark x={px(5.4)} y={py(-7)}>still possible</Mark>
    <Guide d={`M${px(6.301)} ${py(-8)}V${py(-5.824)}H${px(4)}`} /><Dots points={[[px(6.301), py(-5.824)]]} r={5.5} /><Mark x={px(6.301) + 12} y={py(-5.65)} anchor="start">2 million: 1.5 × 10⁻⁶</Mark></>}</FigurePlot>;
}

function PooledRate() {
  const base = 176; const h = v => v * 1.3;
  return <><Bar x={78} base={base} w={66} h={h(99.8)} color={tone.echo} text="99.8%" /><Bar x={200} base={base} w={66} h={h(36)} color={tone.fault} text="36%" /><Bar x={322} base={base} w={66} h={h(96.6)} color={tone.frame} text="96.6%" /><Guide d={`M30 ${base - h(90)}H376`} color={tone.truth} width={2.2} /><Mark x={200} y={base - h(90) - 7} color={tone.truth}>needs 90%</Mark><Line d={`M24 ${base}H376`} width={1.6} />
    {[[78, 'cargo ships', '950 trials'], [200, 'kayaks', '50 trials'], [322, 'all together', '1,000 trials']].map(([x, a, b]) => <g key={a}><Mark x={x} y={196}>{a}</Mark><Note x={x} y={213}>{b}</Note></g>)}</>;
}

function ThreeKinds() {
  const draws = normalList(14, 5); const centred = list => list.map(v => v - list.reduce((sum, w) => sum + w, 0) / list.length); const pts = [...centred(draws.slice(0, 7)), ...centred(draws.slice(7))];
  const target = (x, shift, width) => <g><circle cx={x} cy={84} r="42" fill="none" stroke={c.grid} strokeWidth="1.6" /><circle cx={x} cy={84} r="21" fill="none" stroke={c.grid} strokeWidth="1.6" /><path d={`M${x - 6} 84H${x + 6}M${x} 78V90`} stroke={tone.truth} strokeWidth="2.4" />{pts.slice(0, 7).map((v, k) => <circle key={k} cx={x + shift + v * width} cy={84 + pts[k + 7] * width - shift * 0.4} r="3.6" fill={tone.echo} fillOpacity=".8" />)}</g>;
  return <>{target(70, 0, 15)}{target(200, 19, 5)}<g><path d="M302 58q28 -26 56 0v52q-28 22 -56 0Z" fill={tone.frame} fillOpacity=".12" stroke={tone.frame} strokeWidth="1.8" strokeDasharray="5 4" /><Label x={330} y={94} size={26} tone={tone.fault}>?</Label></g>
    {[[70, 'varies', 'repeat more'], [200, 'poorly known', 'measure the input'], [330, 'left out', 'compare with reality']].map(([x, a, b]) => <g key={a}><Mark x={x} y={24}>{a}</Mark><Note x={x} y={152}>{b}</Note></g>)}</>;
}

function WhatMatters() {
  const rows = [['reflector size ±50%', -15.9, 10.7], ['antenna gain ±1 dB', -10.9, 12.2], ['receiver noise ±1 dB', -5.6, 5.9], ['transmit power ±5%', -1.3, 1.2]]; const x = v => 276 + v * 6;
  return <>{rows.map(([name, low, high], k) => { const y = 34 + k * 36; return <g key={name}><Mark x={10} y={y + 17} anchor="start">{name}</Mark><rect x={x(low)} y={y} width={x(high) - x(low)} height="24" fill={tone.echo} fillOpacity=".4" stroke={tone.echo} strokeWidth="1.8" /></g>; })}<Line d={`M${x(0)} 24V178`} color={c.ink} width={1.8} />{[-15, 0, 15].map(v => <Mark key={v} x={x(v)} y={196}>{v ? `${v > 0 ? '+' : '−'}15%` : '0'}</Mark>)}<Mark x={x(0)} y={216}>Change in greatest range</Mark></>;
}

function TestLayers() {
  const columns = ['real echoes', 'real receiver', 'reacts', 'real site']; const rows = [['replay', [1, 0, 0, 0]], ['bench cable', [0, 1, 0, 0]], ['hardware in loop', [0, 1, 1, 0]], ['outdoors', [1, 1, 1, 1]]]; const x = k => 160 + k * 66;
  return <>{columns.map((name, k) => { const [a, b] = name.split(' '); return <g key={name}><Note x={x(k)} y={b ? 20 : 29}>{a}</Note>{b && <Note x={x(k)} y={36}>{b}</Note>}</g>; })}{rows.map(([name, has], j) => <g key={name}><Line d={`M10 ${48 + j * 34}H392`} width={1} color={c.grid} /><Mark x={10} y={70 + j * 34} anchor="start">{name}</Mark>{has.map((yes, k) => yes ? <Tick key={k} x={x(k)} y={65 + j * 34} size={7} tone={tone.echo} /> : <Line key={k} d={`M${x(k) - 5} ${65 + j * 34}h10`} width={1.8} />)}</g>)}</>;
}

function TwoReadings() {
  const base = 184; const h = v => v * 1.45;
  return <><Bar x={78} base={base} w={64} h={h(70)} color={tone.frame} text="70%" /><Bar x={200} base={base} w={64} h={h(85)} color={tone.echo} text="85%" /><Bar x={322} base={base} w={64} h={h(80.5)} color={tone.echo} text="80.5%" dash="5 4" opacity={0.2} /><Guide d={`M24 ${base - h(70)}H376`} /><Line d={`M24 ${base}H376`} width={1.6} />
    {[[78, 'old method', ''], [200, '15 points more', '70 + 15'], [322, '15% of 70 more', '70 × 1.15']].map(([x, a, b]) => <g key={a}><Mark x={x} y={204}>{a}</Mark><Note x={x} y={222}>{b}</Note></g>)}</>;
}

function KindsOfWork() {
  const items = [['derivation', 'follows from', 'the assumptions'], ['simulation', 'holds in', 'the programmed scene'], ['experiment', 'was seen at', 'this site, these days']];
  return <>{items.map(([name, a, b], k) => { const y = 14 + k * 58; return <g key={name}><Panel x={12} y={y} w={122} h={44} color={[tone.truth, tone.echo, tone.sent][k]} /><Mark x={73} y={y + 27}>{name}</Mark><Arrow x1={138} y1={y + 22} x2={180} y2={y + 22} color={tone.frame} /><Note x={190} y={y + 18} anchor="start">{a}</Note><Mark x={190} y={y + 36} anchor="start">{b}</Mark></g>; })}</>;
}

const swerling = db => 100 * 1e-4 ** (1 / (1 + 10 ** (db / 10)));
function BaselineFirst() {
  return <FigurePlot x={52} y={34} w={326} h={164} xDomain={[0, 30]} yDomain={[0, 100]} xTicks={[0, 10, 20, 30]} yTicks={[0, 50, 100]} xLabel="Echo against noise (dB)" yLabel="Echoes found (%)">{(px, py) => <>
    <Curve points={samples(swerling, 0, 30)} px={px} py={py} tone={tone.truth} width={2.6} /><Curve points={samples(db => swerling(db - 1.76), 0, 30)} px={px} py={py} tone={tone.fault} dash="6 4" width={2.2} /><Dots points={[4, 8, 12, 16, 20, 24, 28].map(db => [px(db), py(swerling(db))])} r={4.5} /><Mark x={px(9)} y={py(64)}>textbook</Mark><Mark x={px(18.5)} y={py(40)} anchor="start" color={tone.fault}>with a window</Mark></>}</FigurePlot>;
}

const scenes = [[62, 70], [88, 91], [45, 56], [78, 83], [70, 68], [92, 95], [54, 63], [81, 88]];
function PairedScenes() {
  return <FigurePlot x={52} y={34} w={326} h={158} xDomain={[0.4, 8.6]} yDomain={[40, 100]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[40, 60, 80, 100]} xLabel="Scene" yLabel="Echoes found (%)">{(px, py) => scenes.map(([a, b], k) => <g key={k}><Line d={`M${px(k + 1)} ${py(a)}V${py(b)}`} color={b > a ? tone.echo : tone.fault} width={3} /><Dots points={[[px(k + 1), py(a)]]} open color={tone.frame} /><Dots points={[[px(k + 1), py(b)]]} color={b > a ? tone.echo : tone.fault} /></g>)}</FigurePlot>;
}

function OneChange() {
  const parts = ['filter', 'detector', 'tracker']; const rows = [['old', [0, 0, 0], '71%'], ['all new', [1, 1, 1], '80%'], ['filter only', [1, 0, 0], '73%']];
  return <>{parts.map((name, k) => <Note key={name} x={138 + k * 76} y={24}>{name}</Note>)}<Note x={360} y={24}>result</Note>{rows.map(([name, changed, value], j) => { const y = 36 + j * 46; return <g key={name}><Mark x={10} y={y + 21} anchor="start">{name}</Mark>{changed.map((yes, k) => <g key={k}><rect x={104 + k * 76} y={y} width="68" height="32" rx="4" fill={yes ? tone.echo : tone.frame} fillOpacity={yes ? 0.4 : 0.1} stroke={yes ? tone.echo : tone.frame} strokeWidth="1.8" /><Mark x={138 + k * 76} y={y + 21}>{yes ? 'new' : 'old'}</Mark></g>)}<Mark x={360} y={y + 21}>{value}</Mark></g>; })}</>;
}

function EmptyGuess() {
  const objects = [388];
  return <>{Array.from({ length: 500 }, (_, k) => <rect key={k} x={14 + (k % 25) * 8.6} y={16 + Math.floor(k / 25) * 8.6} width="7.4" height="7.4" fill={objects.includes(k) ? tone.fault : tone.frame} fillOpacity={objects.includes(k) ? 1 : 0.22} />)}{objects.map(k => <circle key={k} cx={17.7 + (k % 25) * 8.6} cy={19.7 + Math.floor(k / 25) * 8.6} r="10" fill="none" stroke={tone.fault} strokeWidth="2" />)}
    <Mark x={250} y={44} anchor="start">always says “empty”</Mark><Mark x={250} y={82} anchor="start">cells right</Mark><Mark x={390} y={82} anchor="end">499 of 500</Mark><Mark x={250} y={108} anchor="start">accuracy</Mark><Mark x={390} y={108} anchor="end">99.8%</Mark><Line d="M250 122H390" width={1.3} /><Mark x={250} y={146} anchor="start" color={tone.fault}>objects found</Mark><Mark x={390} y={146} anchor="end" color={tone.fault}>0 of 1</Mark></>;
}

function HonestCaption() {
  return <><Card x={10} y={34} w={158} title="Says little" color={tone.fault} rows={[['“Our method', ''], ['performs best.”', '']]} /><Card x={184} y={34} w={206} title="Can be judged" color={tone.truth} row={21} rows={[['shows', 'echoes found, %'], ['with', '95% intervals'], ['data', 'simulated sea'], ['trials', '2,000 per point'], ['compared with', 'old detector'], ['false alarms', '1 in 10,000 cells']]} /></>;
}

export default {
  'model-known-scene': [172, KnownScene],
  'model-two-checks': [150, TwoChecks],
  'model-shared-omission': [174, SharedOmission],
  'synthesis-two-echoes': [206, TwoEchoes],
  'synthesis-answer-key': [166, AnswerKey],
  'synthesis-rule-of-three': [246, RuleOfThree],
  'synthesis-pooled-rate': [224, PooledRate],
  'uncertainty-three-kinds': [164, ThreeKinds],
  'uncertainty-what-matters': [228, WhatMatters],
  'uncertainty-test-layers': [190, TestLayers],
  'claims-two-readings': [234, TwoReadings],
  'claims-three-kinds': [182, KindsOfWork],
  'claims-baseline-first': [246, BaselineFirst],
  'ablation-paired-scenes': [240, PairedScenes],
  'ablation-one-change': [180, OneChange],
  'ablation-empty-guess': [200, EmptyGuess],
  'ablation-honest-caption': [182, HonestCaption],
};
