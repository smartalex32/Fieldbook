import React from 'react';
import { Area, Box, c, Cloud, Column, Cross, Curve, Dimension, FigurePlot, Flow, House, Mark, Note, samples, Sun, Tank, tone, Tree, Wire } from './parts.jsx';

const bell = (mean, sd) => x => Math.exp(-(((x - mean) / sd) ** 2) / 2) / sd;

function ClaimAndTests() {
  const flow = (peak, at) => t => 0.4 + (peak - 0.4) * Math.exp(-(((t - at) / (t < at ? 2 : 4)) ** 2)); const gauge = [[1, 0.6], [3, 2.6], [4.5, 4.7], [6, 4.4], [8, 2.9], [11, 1.2], [14, 0.5]];
  return <><Mark x={200} y={20}>The claim: the new basin lowers the peak enough.</Mark><Mark x={104} y={48}>another storm</Mark><FigurePlot x={30} y={62} w={148} h={82} xDomain={[0, 16]} yDomain={[0, 6]} xTicks={[]} yTicks={[]}>{(px, py) => <><Wire d={`M${px(0)} ${py(3.8)}H${px(16)}`} tone={tone.load} dash="5 4" /><Curve points={samples(flow(3, 6), 0, 16, 80)} px={px} py={py} tone={tone.water} width={3} />{gauge.map(([hour, q]) => <circle key={hour} cx={px(hour)} cy={py(q)} r="4" fill={c.ink} />)}<Mark x={px(8.4)} y={py(4.5)} anchor="start">limit</Mark></>}</FigurePlot><Note x={104} y={173}>dots: gauge readings</Note><Note x={104} y={190}>They go over the limit.</Note>
    <Mark x={300} y={48}>a survey of the basin</Mark><path d="M208 78H226L246 144H354L374 78H392V158H208Z" fill={tone.land} fillOpacity=".25" stroke={tone.land} strokeWidth="1.8" /><path d="M236 111Q270 98 300 106T364 111L354 144H246Z" fill={tone.land} fillOpacity=".7" /><path d="M230 90H370L364 111Q330 114 300 106T236 111Z" fill={tone.water} fillOpacity=".45" /><Wire d="M226 78L246 144H354L374 78" tone={c.ink} width={2.2} dash="6 4" /><Mark x={300} y={133}>mud</Mark><Note x={300} y={173}>dashed: as drawn</Note><Note x={300} y={190}>It holds less than planned.</Note></>;
}

function ThreeJobs() {
  const peaks = [30, 46, 24, 52, 36, 42, 48, 28, 56, 38, 50]; const at = k => 34 + k * 28 + (k > 5 ? 14 : 0) + (k > 8 ? 14 : 0);
  const color = k => k < 6 ? tone.water : k < 9 ? tone.store : tone.life;
  const job = (from, to, name, note, k) => <g><path d={`M${at(from) - 12} 100V106H${at(to) + 14}V100`} fill="none" stroke={color(k)} strokeWidth="2" /><Mark x={(at(from) + at(to)) / 2 + 1} y={124}>{name}</Mark><Note x={(at(from) + at(to)) / 2 + 1} y={141}>{note}</Note></g>;
  return <><Mark x={14} y={20} anchor="start">Eleven storms, in the order they came</Mark><Wire d="M14 92H390" />{peaks.map((h, k) => <path key={k} d={`M${at(k) - 11} 92Q${at(k) - 5} 92 ${at(k) - 2} ${92 - h}Q${at(k) + 3} 92 ${at(k) + 13} 92Z`} fill={color(k)} fillOpacity=".4" stroke={color(k)} strokeWidth="1.8" />)}<Wire d={`M${at(5) + 21} 32V146`} tone={tone.load} width={2.4} dash="5 4" />{job(0, 5, 'fit', 'set the model', 0)}{job(6, 8, 'test', 'check it', 6)}{job(9, 10, 'operate', 'use it', 9)}<Note x={200} y={166}>Nothing right of the dashed line may help the fit.</Note></>;
}

function ReadingChain() {
  const item = (k, title, value, risk) => <g key={k}><Box x={10 + k * 98} y={34} w={84} h={50} lines={[title, value]} tone={k === 3 ? tone.life : tone.water} size={13} />{k < 3 && <Flow x1={95 + k * 98} y1={59} x2={106 + k * 98} y2={59} color={c.ink} width={2.4} />}<Mark x={52 + k * 98} y={112} color={tone.load}>{risk[0]}</Mark><Mark x={52 + k * 98} y={129} color={tone.load}>{risk[1]}</Mark></g>;
  return <>{item(0, 'pressure', '8.3 kPa', ['sensor', 'drifts'])}{item(1, 'depth', '0.85 m', ['air pressure', 'changes'])}{item(2, 'stage', '1.05 m', ['staff gauge', 'moved'])}{item(3, 'flow', '4.5 m³/s', ['bed has', 'changed'])}<Mark x={10} y={20} anchor="start">One reading, four links</Mark><Note x={200} y={156}>Red: what can go wrong at each link</Note></>;
}

function SatelliteView() {
  return <><Sun x={56} y={34} r={13} /><path d="M196 24H232V46H196ZM168 28H190V42H168ZM238 28H260V42H238Z" fill={tone.store} fillOpacity=".3" stroke={tone.store} strokeWidth="2" /><Flow x1={78} y1={50} x2={186} y2={142} color={c.warning} width={3} /><Flow x1={200} y1={142} x2={212} y2={54} color={c.warning} width={2.2} /><Mark x={222} y={100} anchor="start">a share is reflected</Mark><path d="M100 176L144 144H292L262 176Z" fill={tone.life} fillOpacity=".35" stroke={c.ink} strokeWidth="2" /><path d="M100 176L144 144H214L178 176Z" fill={tone.water} fillOpacity=".5" /><Mark x={152} y={166}>water</Mark><Mark x={236} y={166}>reeds</Mark><Note x={196} y={196}>one pixel, two covers, one number</Note></>;
}

function CloudGap() {
  const cell = (x, v) => <g><rect x={x} y="40" width="78" height="70" fill={v ? tone.life : c.plot} fillOpacity={v ? v * 1.4 : 1} stroke={tone.life} strokeWidth="1.8" strokeDasharray={v ? undefined : '5 4'} />{v ? <Mark x={x + 39} y={80}>{v.toFixed(2)}</Mark> : <Cloud x={x + 39} y={80} scale={0.8} />}</g>;
  return <>{cell(16, 0.2)}{cell(98, 0.3)}{cell(180, null)}<Mark x={274} y={58} anchor="start">mean 0.25</Mark><Mark x={274} y={76} anchor="start">from 2 of 3 cells</Mark><Cross x={284} y={102} size={7} /><Note x={298} y={107} anchor="start">not 0.17</Note><Note x={200} y={136}>A cloud is a missing value. It is not a zero.</Note></>;
}

function FitThenTest() {
  const pairs = [['storm 1', 40, 38], ['storm 2', 60, 62], ['storm 3', 90, 70]];
  return <FigurePlot x={48} y={32} w={322} h={124} xDomain={[0, 3]} yDomain={[0, 122]} xTicks={[[0.5, 'storm 1'], [1.5, 'storm 2'], [2.5, 'storm 3']]} yTicks={[0, 50, 100]} yLabel="Runoff (thousand m³)">{(px, py) => <>{pairs.map(([name, seen, model], k) => <g key={name}><Column x={px(k + 0.5) - 19} base={py(0)} w={34} h={py(0) - py(seen)} color={tone.water} /><Column x={px(k + 0.5) + 19} base={py(0)} w={34} h={py(0) - py(model)} color={tone.store} dash="5 3" /><Mark x={px(k + 0.5) - 19} y={py(seen / 2) + 5}>{seen}</Mark><Mark x={px(k + 0.5) + 19} y={py(model / 2) + 5}>{model}</Mark></g>)}<Wire d={`M${px(2)} ${py(0)}V${py(122)}`} dash="5 4" tone={c.ink} /><Mark x={px(1)} y={py(107)}>used for the fit</Mark><Mark x={px(2.52)} y={py(107)}>kept back</Mark></>}</FigurePlot>;
}

function SameCurveTwoWays() {
  const row = (y, a, b, color) => <g><Mark x={14} y={y} anchor="start">{a}</Mark><Mark x={14} y={y + 17} anchor="start">{b}</Mark><Flow x1={150} y1={y + 3} x2={186} y2={y + 3} color={color} width={3} /></g>;
  const q = (t, k) => 5 * (t / 5) ** 1.6 * Math.exp(1.6 * (1 - t / 5)) + k * 0.16 * Math.sin(t);
  return <>{row(56, 'little soaks in,', 'slow release', tone.water)}{row(116, 'more soaks in,', 'groundwater helps', tone.store)}<FigurePlot x={226} y={34} w={150} h={112} xDomain={[0, 20]} yDomain={[0, 6]} xTicks={[0, 10, 20]} yTicks={[0, 3, 6]} xLabel="Hours" yLabel="Outlet flow (m³/s)">{(px, py) => <><Curve points={samples(t => q(t, 1), 0, 20)} px={px} py={py} tone={tone.water} width={3} /><Curve points={samples(t => q(t, -1), 0, 20)} px={px} py={py} tone={tone.store} width={3} dash="6 4" /></>}</FigurePlot><Note x={14} y={204} anchor="start">The outlet alone cannot tell them apart.</Note></>;
}

function ManyRuns() {
  // In this model equally likely rain gives nearly equally likely runoff.
  const hist = [0, 21, 24, 20, 23, 22, 24, 21, 0];
  return <><FigurePlot x={30} y={44} w={96} h={80} xDomain={[20, 60]} yDomain={[0, 1.2]} xTicks={[30, 50]} xLabel="Rain (mm)">{(px, py) => <Area points={[[30, 1], [50, 1]]} px={px} py={py} tone={tone.water} opacity={0.4} />}</FigurePlot><Mark x={78} y={26}>pick a rain</Mark><Flow x1={134} y1={84} x2={156} y2={84} color={c.ink} /><Box x={160} y={62} w={74} h={44} lines={['model']} tone={tone.store} size={13} /><Mark x={197} y={26}>run it</Mark><Flow x1={238} y1={84} x2={258} y2={84} color={c.ink} />
    <FigurePlot x={266} y={44} w={118} h={80} xDomain={[0, 9]} yDomain={[0, 26]} xLabel="Runoff">{(px, py) => <>{hist.map((v, k) => <Column key={k} x={px(k + 0.5)} base={py(0)} w={10} h={py(0) - py(v)} color={k > 5 ? tone.load : tone.life} />)}<Wire d={`M${px(6)} ${py(0)}V${py(26)}`} tone={tone.load} dash="4 3" /></>}</FigurePlot><Mark x={325} y={26}>count the results</Mark><path d="M325 170V186H78V170" fill="none" stroke={c.muted} strokeWidth="2" strokeDasharray="5 4" /><Note x={200} y={180}>repeat 100 times</Note></>;
}

function PairedWeather() {
  const rain = [24, 52, 38, 45]; const run = loss => rain.map(mm => Math.max(0, mm - loss));
  return <><Mark x={16} y={24} anchor="start">the same four storms for both designs</Mark>{rain.map((mm, k) => <g key={k}><Column x={62 + k * 92} base={150} w={24} h={run(12)[k] * 2.6} color={tone.water} dash="5 3" /><Column x={90 + k * 92} base={150} w={24} h={run(20)[k] * 2.6} color={tone.life} /><Mark x={76 + k * 92} y={168}>{`${mm} mm`}</Mark></g>)}<Wire d="M30 150H390" /><Mark x={40} y={52} anchor="start" color={tone.water}>dashed: today</Mark><Mark x={264} y={52} anchor="start" color={tone.life}>solid: restored</Mark><Note x={200} y={190}>Any difference comes from the design and not from luck.</Note></>;
}

function LevelToStorage() {
  return <><FigurePlot x={52} y={32} w={210} h={130} xDomain={[0, 1]} yDomain={[0, 1600]} xTicks={[0, 0.5, 1]} yTicks={[0, 600, 1200]} xLabel="Level (m)" yLabel="Storage (m³)">{(px, py) => <><Curve points={samples(h => 1875 * h ** 2, 0, 0.92)} px={px} py={py} tone={tone.water} width={3} /><Wire d={`M${px(0.8)} ${py(0)}V${py(1200)}H${px(0)}`} tone={tone.store} dash="6 4" width={2.4} /><circle cx={px(0.8)} cy={py(1200)} r="5" fill={tone.store} /></>}</FigurePlot><Mark x={276} y={70} anchor="start">The sensor reads</Mark><Mark x={276} y={87} anchor="start">0.8 m of level.</Mark><Mark x={276} y={118} anchor="start">The model speaks</Mark><Mark x={276} y={135} anchor="start">in m³: 1,200.</Mark></>;
}

function TwoBells() {
  return <FigurePlot x={30} y={34} w={344} h={120} xDomain={[700, 1400]} yDomain={[0, 0.0245]} xTicks={[800, 1000, 1200, [1400, '1400']]} xLabel="Storage (m³)">{(px, py) => <>{[[1000, 100, tone.water, '7 4'], [1200, 50, tone.store, '3 4'], [1160, Math.sqrt(2000), tone.life]].map(([m, s, color, dash]) => <g key={m}><Area points={samples(bell(m, s), 700, 1400, 140)} px={px} py={py} tone={color} opacity={0.14} /><Curve points={samples(bell(m, s), 700, 1400, 140)} px={px} py={py} tone={color} width={3} dash={dash} /></g>)}<Mark x={px(940)} y={py(0.0118)} color={tone.water}>forecast 1,000</Mark><Mark x={px(1262)} y={py(0.0145)} anchor="start" color={tone.store}>measured</Mark><Mark x={px(1262)} y={py(0.0145) + 17} anchor="start" color={tone.store}>1,200</Mark><Mark x={px(1120)} y={py(0.0218)} anchor="end" color={tone.life}>combined 1,160</Mark></>}</FigurePlot>;
}

function IncrementLedger() {
  const y = v => 148 - v * 0.1;
  const bar = (x, from, to, name, text, color, dash) => <g><rect x={x - 34} y={y(to)} width="68" height={y(from) - y(to)} fill={color} fillOpacity=".32" stroke={color} strokeWidth="1.8" strokeDasharray={dash} /><Mark x={x} y={y(to) - 7}>{text}</Mark><Mark x={x} y={167}>{name}</Mark></g>;
  return <><Wire d="M10 148H390" /><Wire d={`M94 ${y(940)}H120M188 ${y(1000)}H214M282 ${y(1160)}H308`} tone={c.muted} dash="3 3" />{bar(60, 0, 940, 'yesterday', '940', tone.water)}{bar(154, 940, 1000, 'real flows', '+60', tone.life)}{bar(248, 1000, 1160, 'correction', '+160', tone.load, '5 4')}{bar(342, 0, 1160, 'now', '1,160', tone.water)}<Note x={200} y={190}>No water moved in the dashed step. Keep it in its own column.</Note></>;
}

function KnownAnswers() {
  const well = (x, y) => <g><rect x={x - 6} y="46" width="12" height="76" fill={c.plot} stroke={c.ink} strokeWidth="1.8" /><rect x={x - 4} y={y} width="8" height={121 - y} fill={tone.water} fillOpacity=".7" /></g>;
  const reach = (y, cells) => cells.map((share, k) => <rect key={k} x={274 + k * 23} y={y} width="23" height="26" fill={tone.load} fillOpacity={share} stroke={tone.water} strokeWidth="1.6" />);
  return <><Mark x={66} y={20}>nothing in or out</Mark><Tank x={34} y={112} w={46} h={66} level={0.6} color={tone.water} /><Tank x={98} y={112} w={46} h={66} level={0.6} color={tone.water} /><Wire d="M6 73H126" tone={c.ink} dash="5 4" width={2} /><Note x={34} y={130}>start</Note><Note x={98} y={130}>later</Note><Mark x={66} y={156}>level stays</Mark>
    <Mark x={200} y={20}>equal heads</Mark><rect x="144" y="62" width="112" height="60" fill={tone.land} fillOpacity=".24" stroke={tone.land} strokeWidth="1.6" />{well(162, 78)}{well(238, 78)}<Wire d="M162 78H238" tone={tone.water} dash="6 4" width={2} /><Mark x={200} y={108}>no flow</Mark><Mark x={200} y={156}>water stays put</Mark>
    <Mark x={332} y={20}>a closed river</Mark>{reach(38, [0.04, 0.9, 0.04, 0.04, 0.04])}<Mark x={332} y={80}>1 kg of dye</Mark>{reach(90, [0.12, 0.3, 0.3, 0.2, 0.12])}<Mark x={332} y={132}>still 1 kg</Mark><Mark x={332} y={156}>total stays</Mark><Note x={200} y={182}>None of these needs a visit to the creek.</Note></>;
}

function PeakAndTiming() {
  const q = (peak, at) => t => 0.6 + (peak - 0.6) * Math.exp(-(((t - at) / (t < at ? 1.7 : 3)) ** 2));
  return <FigurePlot x={46} y={32} w={328} h={130} xDomain={[0, 16]} yDomain={[0, 6.4]} xTicks={[0, 4, 8, 12, 16]} yTicks={[0, 2, 4, 6]} xLabel="Hours" yLabel="Flow (m³/s)">{(px, py) => <><Curve points={samples(q(5.1, 5), 0, 16, 120)} px={px} py={py} tone={tone.water} width={3} /><Curve points={samples(q(4.6, 7), 0, 16, 120)} px={px} py={py} tone={tone.store} width={3} dash="7 4" /><Mark x={px(3.3)} y={py(5.1)} anchor="end" color={tone.water}>gauge 5.1</Mark><Mark x={px(9)} y={py(4.6)} anchor="start" color={tone.store}>model 4.6: close enough</Mark><Dimension x1={px(5)} y1={py(5.7)} x2={px(7)} y2={py(5.7)} /><Mark x={px(7.4)} y={py(5.6)} anchor="start">2 h late: not good enough</Mark></>}</FigurePlot>;
}

function WhereItFailed() {
  const at = k => 42 + k * 79;
  const causes = [['units', 'fix the', 'code'], ['step size', 'use shorter', 'steps'], ['gauge', 'check the', 'reading'], ['process', 'change the', 'model'], ['land use', 'narrow the', 'claim']];
  return <><Mark x={10} y={18} anchor="start">look here first</Mark><Flow x1={118} y1={13} x2={388} y2={13} color={c.ink} width={2.4} />{causes.map(([name, a, b], k) => <g key={name}><rect x={at(k) - 35} y="30" width="70" height="66" rx="6" fill={tone.water} fillOpacity=".07" stroke={c.axis} strokeWidth="1.6" /><Mark x={at(k)} y={114}>{name}</Mark><Note x={at(k)} y={140}>{a}</Note><Note x={at(k)} y={157}>{b}</Note></g>)}
    <Mark x={at(0)} y={56}>5 mm</Mark><Wire d={`M${at(0) - 22} 64H${at(0) + 22}`} tone={tone.load} width={2.2} /><Mark x={at(0)} y={84}>5 m</Mark>
    <path d={'M' + samples(t => 88 - 48 * Math.exp(-t * 2.4), 0, 1, 30).map(([t, y]) => `${at(1) - 26 + t * 52} ${y}`).join('L')} fill="none" stroke={tone.life} strokeWidth="2.6" /><path d={`M${at(1) - 26} 40L${at(1)} 90L${at(1) + 26} 84`} fill="none" stroke={tone.load} strokeWidth="2.4" strokeDasharray="5 3" />
    <rect x={at(2) - 33} y="74" width="66" height="20" fill={tone.water} fillOpacity=".4" /><g transform={`rotate(18 ${at(2)} 92)`}><rect x={at(2) - 6} y="38" width="12" height="54" fill={c.plot} stroke={c.ink} strokeWidth="1.8" /><path d={`M${at(2) - 6} 48h6M${at(2) - 6} 58h6M${at(2) - 6} 68h6M${at(2) - 6} 78h6`} stroke={c.ink} strokeWidth="1.6" /></g>
    <path d={`M${at(3) - 33} 58H${at(3) - 6}L${at(3) + 6} 76H${at(3) + 33}V94H${at(3) - 33}Z`} fill={tone.land} fillOpacity=".3" /><rect x={at(3) + 4} y="68" width="29" height="8" fill={tone.water} fillOpacity=".55" /><Flow x1={at(3) - 26} y1={82} x2={at(3) + 6} y2={82} color={tone.water} dash="4 3" width={2.4} /><Mark x={at(3) + 20} y={58}>?</Mark>
    <Tree x={at(4) - 20} y={88} h={34} /><House x={at(4) + 14} y={88} w={26} /><Wire d={`M${at(4) - 32} 88H${at(4) + 32}`} tone={tone.land} width={2.4} /></>;
}


export default {
  'claim-and-tests': [200, ClaimAndTests], 'three-jobs': [176, ThreeJobs], 'reading-chain': [166, ReadingChain], 'satellite-view': [206, SatelliteView], 'cloud-gap': [148, CloudGap],
  'fit-then-test': [186, FitThenTest], 'same-curve-two-ways': [214, SameCurveTwoWays], 'many-runs': [194, ManyRuns], 'paired-weather': [200, PairedWeather],
  'level-to-storage': [208, LevelToStorage], 'two-bells': [200, TwoBells], 'increment-ledger': [200, IncrementLedger],
  'known-answers': [192, KnownAnswers], 'peak-and-timing': [208, PeakAndTiming], 'where-it-failed': [168, WhereItFailed],
};
