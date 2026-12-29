import React from 'react';
import { Arrow, Bar, Bolt, c, Cell, Dots, FigurePlot, Guide, Lines, Loop, Mark, Note, Page, Person, Rule, Sentence, Shifts, Span, Status, tone } from './parts.jsx';

function ConditionEventConsequence() {
  return <>
    {[[66, 'condition', tone.limit], [200, 'event', tone.fault], [334, 'consequence', tone.need]].map(([x, name, color]) => <Mark key={name} x={x} y={20} color={color} weight={700}>{name}</Mark>)}
    <path d="M28 128V48M28 128H108" stroke={c.axis} strokeWidth="1.8" fill="none" /><path d="M30 112C50 108 56 100 68 82S92 58 106 56" fill="none" stroke={tone.limit} strokeWidth="3" /><Guide d="M28 76H108" color={c.axis} />
    <Loop x={142} y={36} s={0.82} a={false} b={false} names={false} />
    <rect x="290" y="50" width="88" height="76" rx="5" fill={c.plot} stroke={c.axis} strokeWidth="1.8" /><path d="M290 70H378M334 70V126" stroke={c.axis} /><Status x={312} y={98} is="no" /><Mark x={356} y={103} color={tone.need}>again</Mark><Mark x={312} y={65}>Mon</Mark><Mark x={356} y={65}>Tue</Mark>
    <Arrow x1={114} y1={92} x2={138} y2={92} /><Arrow x1={262} y1={92} x2={286} y2={92} />
    <Mark x={66} y={158}>heavy demand</Mark><Mark x={200} y={158}>water stops moving</Mark><Mark x={334} y={158}>the run is repeated</Mark>
  </>;
}

function ThreeWaysToPrepare() {
  const row = (y, name, hours, detail) => <g><Mark x={12} y={y + 17} anchor="start">{name}</Mark>{hours > 0 && <rect x="132" y={y} width={hours * 7} height="24" fill={tone.limit} fillOpacity=".28" stroke={tone.limit} strokeWidth="1.8" />}{hours === 0 && <path d={`M132 ${y}V${y + 24}`} stroke={tone.limit} strokeWidth="3" />}<Mark x={140 + hours * 7} y={y + 17} anchor="start" mono>{hours + ' h'}</Mark><Note x={132} y={y + 42} anchor="start">{detail}</Note></g>;
  return <><Mark x={132} y={18} anchor="start" color={tone.limit}>staff time before the run</Mark>{row(30, 'run as usual', 0, 'nothing extra is done')}{row(84, 'inspect first', 8, 'then choose, knowing the load')}{row(138, 'reinforce', 18, 'stands up better to heavy load')}
    <Rule y={194} /><Mark x={12} y={217} anchor="start" color={tone.need}>Goal: finish tomorrow’s trial.</Mark></>;
}

function VariesOrUnknown() {
  const demand = [44, 58, 36, 66, 50, 40, 72, 54, 46, 62];
  return <>
    <Mark x={100} y={20} weight={700}>varies by itself</Mark><path d="M20 128V40M20 128H184" stroke={c.axis} strokeWidth="1.8" fill="none" /><Dots points={demand.map((value, index) => [32 + index * 16, 132 - value])} color={tone.limit} /><Note x={102} y={147}>demand, shift by shift</Note><Mark x={102} y={172}>More data will not</Mark><Mark x={102} y={189}>stop it moving.</Mark>
    <path d="M200 10V194" stroke={c.line} /><Mark x={300} y={20} weight={700}>not known yet</Mark><path d="M220 128V40M220 128H384" stroke={c.axis} strokeWidth="1.8" fill="none" /><Dots points={[[232, 114], [244, 112], [258, 108], [270, 107], [284, 102], [294, 99]]} color={tone.work} />
    <rect x="308" y="42" width="74" height="84" fill={tone.need} fillOpacity=".1" stroke={tone.need} strokeDasharray="4 3" /><Mark x={345} y={92} color={tone.need} halo="none">no records</Mark><Note x={302} y={147}>pump trouble against load</Note><Mark x={302} y={172}>Testing at heavy load</Mark><Mark x={302} y={189}>would fill the gap.</Mark>
  </>;
}

function WhatCrossesTheBoundary() {
  return <>
    <rect x="112" y="38" width="176" height="152" rx="8" fill="none" stroke={tone.work} strokeWidth="2.2" strokeDasharray="7 5" /><Mark x={200} y={214} color={tone.work}>the Alder loop</Mark><Loop x={132} y={52} />
    <Mark x={176} y={16} color={tone.fault} weight={700}>one feed, two pumps</Mark><Arrow x1={176} y1={22} x2={176} y2={46} color={tone.fault} width={2.8} />
    <Mark x={12} y={98} anchor="start">test request</Mark><Arrow x1={92} y1={94} x2={126} y2={94} color={tone.need} /><Mark x={12} y={150} anchor="start">fresh water</Mark><Arrow x1={90} y1={146} x2={126} y2={146} />
    <Arrow x1={278} y1={94} x2={312} y2={94} color={tone.need} /><Mark x={318} y={98} anchor="start">results</Mark><Arrow x1={278} y1={146} x2={312} y2={146} color={tone.proof} /><Mark x={318} y={150} anchor="start">status</Mark>
  </>;
}

function OneSentenceFourParts() {
  return <>
    <Sentence y={30} parts={[['If a shared feed trips', tone.fault], ' ', ['while the loop', tone.limit]]} /><Sentence y={52} parts={[['is in service', tone.limit], ', ', ['both pumps may stop', tone.change], ',']} /><Sentence y={74} parts={['causing ', ['a lost bench run', tone.need], '.']} />
    <Rule y={94} />
    {[[tone.limit, 'condition', 'when it matters'], [tone.fault, 'event', 'what goes wrong'], [tone.change, 'effect', 'what it does to the loop'], [tone.need, 'consequence', 'why anyone cares']].map(([color, name, text], index) => <g key={name}><circle cx="20" cy={117 + index * 27} r="6" fill={color} /><Mark x={36} y={122 + index * 27} anchor="start">{name}</Mark><Note x={150} y={122 + index * 27} anchor="start">{text}</Note></g>)}
  </>;
}

function FactCauseUnknown() {
  return <>
    <Page x={12} y={14} w={118} h={84} color={tone.proof} title="seen" lines={['feed tripped', 'at 10:12']} /><Page x={141} y={14} w={118} h={84} color={tone.limit} dash="5 4" title="suspected" lines={['a worn cable,', 'not tested']} /><Page x={270} y={14} w={118} h={84} color={tone.fault} dash="2 4" title="not known" lines={['did the flow', 'stop as well?']} />
    <Rule y={120} /><Person x={34} y={154} /><Mark x={62} y={146} anchor="start">The test lead looks again when</Mark><Note x={62} y={166} anchor="start">the feed trips, or the feed is redesigned.</Note>
  </>;
}

function EightInTwoHundred() {
  const hit = new Set([17, 43, 68, 91, 112, 139, 158, 187]);
  return <>
    {Array.from({ length: 200 }, (_, index) => <rect key={index} x={12 + index % 25 * 15} y={14 + Math.floor(index / 25) * 15} width="11" height="11" rx="2" fill={hit.has(index) ? tone.fault : c.axis} fillOpacity={hit.has(index) ? 0.9 : 0.14} stroke={hit.has(index) ? tone.fault : c.axis} strokeOpacity={hit.has(index) ? 1 : 0.5} />)}
    <rect x="12" y="150" width="11" height="11" rx="2" fill={tone.fault} /><Mark x={30} y={161} anchor="start">interrupted: 8</Mark><rect x="150" y="150" width="11" height="11" rx="2" fill={c.axis} fillOpacity=".14" stroke={c.axis} /><Mark x={168} y={161} anchor="start">completed: 192</Mark>
    <Mark x={12} y={190} anchor="start" mono>8 ÷ 200 = 4% of shifts</Mark>
  </>;
}

function RareAndLarge() {
  const x = hours => 124 + hours * 9.6;
  const row = (y, chance, hours, average, color) => <g><Mark x={12} y={y + 17} anchor="start">{chance + ' chance'}</Mark><rect x={x(0)} y={y} width={hours * 9.6} height="26" fill={color} fillOpacity=".28" stroke={color} strokeWidth="1.8" /><Mark x={x(hours) + (hours > 10 ? -8 : 8)} y={y + 18} anchor={hours > 10 ? 'end' : 'start'} halo="none" mono>{hours + ' h'}</Mark><path d={`M${x(average)} ${y - 5}V${y + 31}`} stroke={c.ink} strokeWidth="3" /></g>;
  return <><Mark x={124} y={18} anchor="start">bench time lost if it happens</Mark>{row(32, '1%', 24, 0.24, tone.fault)}{row(80, '10%', 2, 0.2, tone.limit)}
    <path d={`M${x(0)} 124H${x(26)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 8, 16, 24].map(at => <Note key={at} x={x(at)} y={142} mono>{at + ' h'}</Note>)}
    <path d="M20 156V174" stroke={c.ink} strokeWidth="3" /><Mark x={32} y={170} anchor="start">average for all shifts: 0.24 h and 0.20 h</Mark></>;
}

function ForecastAgainstOutcome() {
  return <FigurePlot x={52} y={26} w={326} h={168} xDomain={[0, 50]} yDomain={[0, 50]} xTicks={[[0, '0'], [10, '10%'], [20, '20%'], [30, '30%'], [40, '40%'], [50, '50%']]} yTicks={[[0, '0'], [10, '10%'], [20, '20%'], [30, '30%'], [40, '40%'], [50, '50%']]} xLabel="chance forecast before the shift" yLabel="share of shifts interrupted">{(px, py) => <>
    <Guide d={`M${px(0)} ${py(0)}L${px(50)} ${py(50)}`} color={tone.proof} width={2.2} /><Mark x={px(40)} y={py(34)} anchor="start" color={tone.proof}>perfect</Mark><path d={`M${px(30)} ${py(31)}V${py(43)}`} stroke={tone.fault} strokeWidth="2" strokeDasharray="3 3" />
    <Dots points={[[px(10), py(8)]]} color={tone.work} r={8} /><Dots points={[[px(30), py(45)]]} color={tone.fault} r={6} /><Mark x={px(12.5)} y={py(5)} anchor="start">4 of 50 shifts</Mark><Mark x={px(28)} y={py(44)} anchor="end" color={tone.fault}>9 of 20 shifts</Mark>
  </>}</FigurePlot>;
}

function MatrixAsRouter() {
  const action = (l, s) => l + s >= 5 ? ['stop and review', tone.fault] : l + s === 4 ? ['owner decides', tone.limit] : ['keep watching', tone.proof];
  return <>
    <Mark x={12} y={18} anchor="start">likelihood</Mark>{['high', 'medium', 'low'].map((name, row) => <Mark key={name} x={74} y={50 + row * 46} anchor="end">{name}</Mark>)}
    {[3, 2, 1].flatMap((l, row) => [1, 2, 3].map(s => { const [, color] = action(l, s); return <rect key={l + '-' + s} x={82 + (s - 1) * 60} y={26 + row * 46} width="56" height="42" rx="3" fill={color} fillOpacity=".2" stroke={color} strokeWidth={l + s >= 5 ? 2.6 : 1.4} strokeDasharray={l + s === 4 ? '5 3' : undefined} />; }))}
    <Status x={230} y={139} is="A" color={tone.fault} r={12} /><Status x={170} y={93} is="B" color={tone.fault} r={12} />{['low', 'medium', 'high'].map((name, index) => <Mark key={name} x={110 + index * 60} y={182}>{name}</Mark>)}<Note x={170} y={201}>severity</Note>
    {[['stop and review', tone.fault, 2.6], ['owner decides', tone.limit, 1.4, '5 3'], ['keep watching', tone.proof, 1.4]].map(([name, color, width, dash], index) => <g key={name}><rect x="280" y={38 + index * 46} width="18" height="18" rx="3" fill={color} fillOpacity=".2" stroke={color} strokeWidth={width} strokeDasharray={dash} /><Lines x={304} y={44 + index * 46} anchor="start" lines={name === 'stop and review' ? ['stop and', 'review'] : name.split(' ').length > 1 ? [name.split(' ')[0], name.split(' ')[1]] : [name]} /></g>)}
  </>;
}

function NewCodesNewWinner() {
  const set = (x, code, a, b) => <g><Mark x={x} y={20} weight={700}>{`severity codes ${code}`}</Mark><Bar x={x - 38} base={150} h={a * 20} color={a > b ? tone.fault : tone.work} text={`1 × ${a}`} name="A" /><Bar x={x + 38} base={150} h={b * 20} color={b > a ? tone.fault : tone.work} text="2 × 2" name="B" /><Mark x={x} y={192} color={tone.fault}>{(a > b ? 'A' : 'B') + ' looks worse'}</Mark></g>;
  return <>{set(100, '1, 2, 3', 3, 4)}<path d="M200 10V196" stroke={c.line} />{set(300, '1, 2, 5', 5, 4)}</>;
}

function OneCellTwoRisks() {
  return <FigurePlot x={52} y={26} w={326} h={150} xDomain={[1, 10]} yDomain={[1, 10]} xTicks={[[1, '1 h'], [4, '4 h'], [7, '7 h'], [10, '10 h']]} yTicks={[[1, '1%'], [4, '4%'], [7, '7%'], [10, '10%']]} xLabel="bench time lost" yLabel="chance in one shift">{(px, py) => <>
    <rect x={px(1)} y={py(10)} width={px(10) - px(1)} height={py(1) - py(10)} fill={tone.limit} fillOpacity=".1" /><Dots points={[[px(2), py(2)]]} color={tone.work} r={6} /><Dots points={[[px(9), py(9)]]} color={tone.fault} r={6} /><Mark x={px(2.4)} y={py(2)} anchor="start">average 0.04 h</Mark><Mark x={px(8.6)} y={py(8.4)} anchor="end" color={tone.fault}>average 0.81 h</Mark><Mark x={px(5.5)} y={py(5)} color={tone.limit}>both are “medium, medium”</Mark>
  </>}</FigurePlot>;
}

export default {
  'three-ways-to-prepare': [230, ThreeWaysToPrepare],
  'frame-a-risk-decision': [176, ConditionEventConsequence],
  'varies-or-unknown': [204, VariesOrUnknown],
  'identify-and-record-risks': [228, WhatCrossesTheBoundary],
  'one-sentence-three-parts': [216, OneSentenceFourParts],
  'fact-cause-unknown': [184, FactCauseUnknown],
  'likelihood-consequence-and-calibration': [204, EightInTwoHundred],
  'rare-and-large': [184, RareAndLarge],
  'forecast-against-outcome': [240, ForecastAgainstOutcome],
  'matrix-as-router': [212, MatrixAsRouter],
  'ordinal-risk-matrices': [204, NewCodesNewWinner],
  'one-cell-two-risks': [222, OneCellTwoRisks],
};
