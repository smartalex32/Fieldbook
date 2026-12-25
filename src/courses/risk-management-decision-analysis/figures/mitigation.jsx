import React from 'react';
import { circulationRisk, mitigationOptions, mitigationTrade, optionValue, riskGate } from '../labs/mitigation-model.js';
import { Arrow, Bar, Bolt, c, Cell, Clock, Curve, Dots, FigurePlot, Gate, Guide, Lines, Loop, Mark, Note, Page, Person, Pump, Rule, samples, Status, tone } from './parts.jsx';

const options = mitigationOptions(0.02);
const [current, pumps, feed] = options;
const percent = (value, digits = 2) => (value * 100).toFixed(digits) + '%';

function FaultToTopEvent() {
  return <>
    <Pump x={62} y={76} on={false} r={22} /><Mark x={62} y={122}>pump A</Mark><Mark x={62} y={140}>will not start</Mark><Mark x={62} y={24} color={tone.limit} weight={700}>failure mode</Mark>
    <Arrow x1={98} y1={76} x2={134} y2={76} /><Loop x={142} y={26} s={0.8} a={false} b={false} names={false} /><Mark x={200} y={140}>no water moves</Mark><Mark x={200} y={20} color={tone.fault} weight={700}>top event</Mark>
    <Arrow x1={260} y1={76} x2={296} y2={76} /><Page x={304} y={48} w={82} h={56} color={tone.need} title="test run" lines={['not valid']} /><Mark x={345} y={140}>the shift is lost</Mark><Note x={98} y={164} anchor="start">only if pump B is out too, or the feed fails</Note>
  </>;
}

function FourStates() {
  const cases = [['both pumps run', {}, 'yes'], ['A is out', { a: false }, 'yes'], ['A and B are out', { a: false, b: false }, 'no'], ['the feed is lost', { feed: false }, 'no']];
  return cases.map(([name, state, is], index) => { const [x, y] = [index % 2 * 200, Math.floor(index / 2) * 136]; return <g key={name}><Loop x={x + 14} y={y + 26} s={0.8} {...state} /><Mark x={x + 14} y={y + 18} anchor="start">{name}</Mark><Status x={x + 150} y={y + 70} is={is} r={12} /><Mark x={x + 150} y={y + 100} color={is === 'yes' ? tone.proof : tone.fault}>{is === 'yes' ? 'flows' : 'stops'}</Mark></g>; });
}

function TwoPlacesToAct() {
  const pair = (x, split) => <><Pump x={x} y={110} r={16} /><Pump x={x + 70} y={110} r={16} />{split ? <><Bolt x={x} y={48} /><Bolt x={x + 70} y={48} /><path d={`M${x} 62V92M${x + 70} 62V92`} stroke={tone.limit} strokeWidth="2.4" /></> : <><Bolt x={x + 35} y={48} /><path d={`M${x + 35} 62V76M${x} 92V76H${x + 70}V92`} fill="none" stroke={tone.limit} strokeWidth="2.4" /></>}</>;
  return <>
    <Mark x={100} y={20} weight={700}>better pumps</Mark>{pair(65, false)}<circle cx="65" cy="110" r="22" fill="none" stroke={tone.change} strokeWidth="2.4" strokeDasharray="5 4" /><circle cx="135" cy="110" r="22" fill="none" stroke={tone.change} strokeWidth="2.4" strokeDasharray="5 4" /><Mark x={100} y={156}>fewer pump failures</Mark><Note x={100} y={174}>still one feed</Note>
    <path d="M200 10V180" stroke={c.line} /><Mark x={300} y={20} weight={700}>split feed</Mark>{pair(265, true)}<circle cx="265" cy="48" r="19" fill="none" stroke={tone.change} strokeWidth="2.4" strokeDasharray="5 4" /><circle cx="335" cy="48" r="19" fill="none" stroke={tone.change} strokeWidth="2.4" strokeDasharray="5 4" /><Mark x={300} y={156}>rarely lose both</Mark><Note x={300} y={174}>pumps are no better</Note>
  </>;
}

function TreeWithNumbers() {
  const pair = 0.98 * 0.1 * 0.1;
  return <>
    <Cell x={104} y={8} w={192} h={32} color={tone.fault} strong>loss of circulation</Cell><Mark x={306} y={29} anchor="start" mono>{percent(circulationRisk(0.02, 0.1))}</Mark>
    <path d="M200 40V56M200 88V100M104 116V100H276V116" fill="none" stroke={c.ink} strokeWidth="2" /><Gate x={200} y={74} kind="or" color={tone.limit} />
    <Cell x={24} y={116} w={160} h={32} color={tone.fault}>the shared feed is lost</Cell><Mark x={104} y={168} mono>2.00%</Mark>
    <Cell x={200} y={116} w={146} h={32} color={tone.fault}>both pumps fail</Cell><Mark x={352} y={137} anchor="start" mono>{percent(pair)}</Mark>
    <path d="M278 148V162M278 194V206M232 218V206H324V218" fill="none" stroke={c.ink} strokeWidth="2" /><Gate x={278} y={180} color={tone.work} /><Cell x={190} y={218} w={84} h={30} color={tone.limit}>A fails</Cell><Cell x={284} y={218} w={84} h={30} color={tone.limit}>B fails</Cell><Mark x={232} y={268} mono>10%</Mark><Mark x={326} y={268} mono>10%</Mark><Note x={24} y={238} anchor="start">counted only when</Note><Note x={24} y={256} anchor="start">the feed is intact</Note>
  </>;
}

function TenThousandShifts() {
  const cell = 15;
  return <>
    {Array.from({ length: 100 }, (_, index) => { const [x, y] = [14 + index % 10 * 17, 16 + Math.floor(index / 10) * 17]; const color = index < 2 ? tone.fault : index === 2 ? tone.limit : c.axis; return <rect key={index} x={x} y={y} width={cell} height={cell} rx="2" fill={color} fillOpacity={index < 3 ? 0.75 : 0.12} stroke={color} strokeOpacity={index < 3 ? 1 : 0.5} />; })}
    <Note x={98} y={204}>each square is 100 shifts</Note>
    <rect x="212" y="34" width={cell} height={cell} rx="2" fill={tone.fault} fillOpacity=".75" /><Mark x={236} y={46} anchor="start">feed lost: 200</Mark><rect x="212" y="66" width={cell} height={cell} rx="2" fill={tone.limit} fillOpacity=".75" /><Mark x={236} y={78} anchor="start">both pumps fail: 98</Mark><Note x={236} y={96} anchor="start">10% of 10% of 9,800</Note>
    <path d="M212 112H384" stroke={c.axis} strokeWidth="1.8" /><Mark x={212} y={136} anchor="start" mono>298 of 10,000</Mark><Mark x={212} y={156} anchor="start" mono>= 2.98%</Mark>
  </>;
}

function WrongProduct() {
  const each = 0.02 + 0.98 * 0.1;
  const x = value => 16 + value * 100 * 110;
  const row = (y, name, value, color, dash) => <g><Mark x={16} y={y - 7} anchor="start">{name}</Mark><rect x={x(0)} y={y} width={x(value) - x(0)} height="26" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" strokeDasharray={dash} /><Mark x={x(value) - 8} y={y + 18} anchor="end" halo="none" mono>{percent(value)}</Mark></g>;
  return <>{row(30, 'feed counted once', circulationRisk(0.02, 0.1), tone.proof)}{row(90, 'each pump alone, then multiplied', each * each, tone.fault, '5 4')}<Guide d={`M${x(0.02)} 78V144`} color={tone.limit} width={2.6} /><Mark x={x(0.02)} y={162} color={tone.limit}>the feed alone already gives 2%</Mark></>;
}

function UpFromTheItem() {
  const column = (x, item, on, local, system, is) => <g><Cell x={x - 74} y={130} w={148} h={34} color={tone.limit}>{item}</Cell><Arrow x1={x} y1={128} x2={x} y2={104} /><Cell x={x - 74} y={70} w={148} h={32} color={tone.work}>{local}</Cell><Arrow x1={x} y1={68} x2={x} y2={44} /><Cell x={x - 74} y={10} w={148} h={32} color={is ? tone.proof : tone.fault} strong>{system}</Cell></g>;
  return <><Mark x={6} y={31} anchor="start">system</Mark><Mark x={6} y={91} anchor="start">item</Mark><Mark x={6} y={152} anchor="start">mode</Mark>{column(142, 'A will not start', false, 'A moves no water', 'B carries on', true)}{column(314, 'feed output stops', false, 'both lose power', 'circulation stops', false)}<Note x={228} y={186}>read upwards: from one fault to the whole loop</Note></>;
}

function AlarmThenFlow() {
  const x = minute => 24 + minute * 23;
  const mark = (minute, name, color, y) => <g><Guide d={`M${x(minute)} ${y + 6}V96`} color={color} /><Mark x={x(minute)} y={y} color={color} anchor={minute < 1 ? 'start' : 'middle'}>{name}</Mark></g>;
  return <><rect x={x(0)} y="78" width={x(11) - x(0)} height="26" fill={tone.fault} fillOpacity=".22" stroke={tone.fault} strokeWidth="1.8" /><rect x={x(11)} y="78" width={x(15) - x(11)} height="26" fill={tone.work} fillOpacity=".24" stroke={tone.work} strokeWidth="1.8" /><Mark x={x(3.6)} y={96} halo="none">no flow</Mark><Mark x={x(13)} y={96} halo="none">flow back</Mark>
    {mark(0, 'alarm in 1 s', tone.proof, 26)}{mark(6, 'someone arrives', tone.work, 48)}{mark(11, 'pump B on', tone.work, 26)}<path d={`M${x(8)} 70V122`} stroke={tone.limit} strokeWidth="3" /><Mark x={x(8)} y={140} color={tone.limit}>run is spoiled after 8 min</Mark>{[0, 4, 12].map(at => <Note key={at} x={x(at)} y={122} mono>{at}</Note>)}<Note x={x(15)} y={122} anchor="end">min</Note><Mark x={200} y={170}>The alarm worked. The run was still lost.</Mark></>;
}

function SameNumberTwoDangers() {
  const row = (y, name, ranks, note) => <g><Mark x={12} y={y} anchor="start" weight={700}>{name}</Mark>{ranks.map(([label, rank], index) => <g key={label}><rect x={12 + index * 92} y={y + 12} width="72" height="14" fill={c.axis} fillOpacity=".12" stroke={c.axis} /><rect x={12 + index * 92} y={y + 12} width={rank * 7.2} height="14" fill={label === 'severity' ? tone.fault : tone.limit} fillOpacity=".5" /><Note x={12 + index * 92} y={y + 43} anchor="start">{`${label} ${rank}`}</Note>{index < 2 && <Mark x={94 + index * 92} y={y + 24}>×</Mark>}</g>)}<Mark x={282} y={y + 25} anchor="start" mono>= 36</Mark><Note x={330} y={y + 25} anchor="start">{note}</Note></g>;
  return <>{row(22, 'loss of the whole test bench', [['severity', 9], ['how often', 2], ['hidden', 2]], 'grave')}<Rule y={82} />{row(108, 'a drip under pump B', [['severity', 2], ['how often', 9], ['hidden', 2]], 'a mop')}</>;
}

function RowMeetsRecord() {
  return <>
    <Mark x={90} y={20} weight={700}>expected beforehand</Mark><Page x={14} y={32} w={152} h={92} color={tone.limit} dash="5 4" title="analysis row" lines={['A will not start', 'cause: worn starter?', 'check: current, flow']} />
    <Mark x={310} y={20} weight={700}>seen on the day</Mark><Page x={234} y={32} w={152} h={92} color={tone.proof} title="log, 10:12" lines={['start sent to A', 'current: none', 'flow: none']} mono />
    <Arrow x1={172} y1={68} x2={228} y2={68} /><Note x={200} y={58}>where</Note><Arrow x1={228} y1={102} x2={172} y2={102} color={tone.change} /><Note x={200} y={122}>learn</Note><Mark x={200} y={154}>The log fits a starter fault. It does not prove one.</Mark>
  </>;
}

function AnchoredScales() {
  const scale = (y, name, best, worst, unit, values) => { const x = value => 30 + (value - best) / (worst - best) * 340; return <g><Mark x={12} y={y} anchor="start" weight={700}>{name}</Mark><path d={`M30 ${y + 46}H370`} stroke={c.axis} strokeWidth="3" />{[[best, '1.00', 'best'], [worst, '0.00', 'worst']].map(([at, value, word]) => <g key={word}><path d={`M${x(at)} ${y + 38}V${y + 54}`} stroke={c.ink} strokeWidth="2.4" /><Note x={x(at)} y={y + 70}>{at + unit}</Note><Note x={x(at)} y={y + 87} mono>{value}</Note></g>)}
    {values.map(([value, score, color]) => <g key={value}><circle cx={x(value)} cy={y + 46} r="7" fill={color} stroke={c.plot} strokeWidth="2" /><Mark x={x(value)} y={y + 30} color={color}>{value + unit}</Mark><Mark x={x(value)} y={y + 87} mono color={color}>{score.toFixed(2)}</Mark></g>)}</g>; };
  return <>{scale(20, 'labour', 20, 60, ' h', [[24, pumps.labourValue, tone.work], [44, feed.labourValue, tone.change]].map(([value, score, color]) => [value, score, color]).filter(([value]) => value !== 24))}<circle cx="64" cy="66" r="7" fill={tone.work} stroke={c.plot} strokeWidth="2" /><Mark x={72} y={50} anchor="start" color={tone.work}>24 h</Mark><Mark x={76} y={107} mono color={tone.work} anchor="start">0.90</Mark><Rule y={120} />{scale(144, 'chance of losing circulation', 0, 5, '%', [[1.5, feed.riskValue, tone.change], [2.2, pumps.riskValue, tone.work]].filter(([value]) => value === 1.5))}<circle cx={30 + 2.245 / 5 * 340} cy="190" r="7" fill={tone.work} stroke={c.plot} strokeWidth="2" /><Mark x={30 + 2.245 / 5 * 340 + 10} y={174} anchor="start" color={tone.work}>2.2%</Mark><Mark x={30 + 2.245 / 5 * 340 + 14} y={231} mono color={tone.work}>{pumps.riskValue.toFixed(2)}</Mark>
    <circle cx="92" cy="256" r="6" fill={tone.work} /><Mark x={104} y={261} anchor="start">better pumps</Mark><circle cx="222" cy="256" r="6" fill={tone.change} /><Mark x={234} y={261} anchor="start">split feed</Mark></>;
}

function StackedScore() {
  const x = value => 112 + value * 340;
  const row = (y, name, option) => { const [risk, labour] = [0.6 * option.riskValue, 0.4 * option.labourValue]; return <g><Mark x={12} y={y + 20} anchor="start">{name}</Mark><rect x={x(0)} y={y} width={x(labour) - x(0)} height="30" fill={tone.limit} fillOpacity=".34" stroke={tone.limit} strokeWidth="1.8" /><rect x={x(labour)} y={y} width={x(labour + risk) - x(labour)} height="30" fill={tone.proof} fillOpacity=".3" stroke={tone.proof} strokeWidth="1.8" /><Mark x={x(labour / 2)} y={y + 20} mono halo="none">{labour.toFixed(2)}</Mark><Mark x={x(labour + risk / 2)} y={y + 20} mono halo="none">{risk.toFixed(2)}</Mark><Mark x={x(labour + risk) + 8} y={y + 20} anchor="start" mono>{(labour + risk).toFixed(2)}</Mark></g>; };
  return <>{row(16, 'better pumps', pumps)}{row(62, 'split feed', feed)}<rect x="112" y="112" width="14" height="14" fill={tone.limit} fillOpacity=".34" stroke={tone.limit} /><Mark x={133} y={124} anchor="start">0.4 × labour value</Mark><rect x="112" y="136" width="14" height="14" fill={tone.proof} fillOpacity=".3" stroke={tone.proof} /><Mark x={133} y={148} anchor="start">0.6 × risk value</Mark></>;
}

function LimitBeforeScore() {
  const x = risk => 122 + risk * 100 * 76;
  return <><rect x={x(riskGate)} y="26" width={392 - x(riskGate)} height="128" fill={tone.fault} fillOpacity=".09" /><path d={`M${x(riskGate)} 26V154`} stroke={tone.fault} strokeWidth="3" /><Mark x={x(riskGate)} y={18} color={tone.fault}>limit 2.5%</Mark>
    {options.map((option, index) => { const y = 52 + index * 40; return <g key={option.id}><Mark x={12} y={y + 5} anchor="start">{option.label.toLowerCase()}</Mark><path d={`M${x(0)} ${y}H${x(option.risk)}`} stroke={option.eligible ? tone.proof : tone.fault} strokeWidth="2.4" /><Status x={x(option.risk)} y={y} is={option.eligible ? 'yes' : 'no'} />{index === 0 && <Mark x={x(option.risk) + 14} y={y - 13} color={tone.fault} anchor="middle">out</Mark>}</g>; })}
    <path d={`M${x(0)} 154H392`} stroke={c.axis} strokeWidth="1.8" />{[0, 1, 2, 3].map(at => <Note key={at} x={x(at / 100)} y={172} mono>{at + '%'}</Note>)}<Note x={12} y={196} anchor="start">chance of losing circulation in one shift</Note></>;
}

function WhatEachChangeRemoves() {
  return <FigurePlot x={48} y={26} w={330} h={150} xDomain={[0, 3]} yDomain={[0, 3.5]} xTicks={[[0.5, 'current'], [1.5, 'better pumps'], [2.5, 'split feed']]} yTicks={[[0, '0'], [1, '1%'], [2, '2%'], [3, '3%']]} yLabel="chance of losing circulation in one shift">{(px, py) => <>
    {options.map((option, index) => { const [shared, total, x] = [option.shared * 100, option.risk * 100, px(index + 0.5) - 27]; return <g key={option.id}><rect x={x} y={py(shared)} width="54" height={py(0) - py(shared)} fill={tone.limit} fillOpacity=".36" stroke={tone.limit} strokeWidth="1.8" /><rect x={x} y={py(total)} width="54" height={py(shared) - py(total)} fill={tone.work} fillOpacity=".3" stroke={tone.work} strokeWidth="1.8" /><Mark x={x + 27} y={py(total > 2 && total < 2.5 ? 2.5 : total) - 7} mono>{total.toFixed(2)}</Mark></g>; })}
    <Guide d={`M${px(0)} ${py(2.5)}H${px(3)}`} color={tone.fault} width={2.4} /><Mark x={px(0.5)} y={py(1) + 5} halo="none">feed</Mark><Mark x={px(0.5)} y={py(2.07)} halo="none">pumps</Mark><Mark x={px(3) - 2} y={py(2.5) + 17} anchor="end" color={tone.fault}>limit</Mark>
  </>}</FigurePlot>;
}

function ScoresCross() {
  const tie = mitigationTrade(0.02, 0.6).switchWeight;
  return <FigurePlot x={48} y={26} w={330} h={160} xDomain={[0, 100]} yDomain={[0.3, 1]} xTicks={[[0, '0'], [25, '25%'], [50, '50%'], [75, '75%'], [100, '100%']]} yTicks={[[0.4, '0.4'], [0.6, '0.6'], [0.8, '0.8'], [1, '1.0']]} xLabel="weight given to risk" yLabel="total score">{(px, py) => <>
    {[[pumps, tone.work], [feed, tone.change]].map(([option, color]) => <Curve key={option.id} points={[[0, optionValue(option, 0)], [100, optionValue(option, 1)]]} px={px} py={py} tone={color} width={3} />)}<Guide d={`M${px(60)} ${py(0.3)}V${py(1)}`} color={c.axis} /><Mark x={px(60)} y={py(0.94)}>now 60%</Mark><circle cx={px(tie * 100)} cy={py(optionValue(pumps, tie))} r="7" fill={c.plot} stroke={c.ink} strokeWidth="2.4" /><Mark x={px(tie * 100)} y={py(0.5)}>tie at 77%</Mark><Mark x={px(8)} y={py(0.94)} anchor="start" color={tone.work}>better pumps</Mark><Mark x={px(8)} y={py(0.36)} anchor="start" color={tone.change}>split feed</Mark>
  </>}</FigurePlot>;
}

function EstimateCrossesLimit() {
  const line = id => samples(shared => mitigationOptions(shared / 100).find(option => option.id === id).risk * 100, 0, 4, 20);
  return <FigurePlot x={48} y={26} w={330} h={160} xDomain={[0, 4]} yDomain={[0, 4.5]} xTicks={[[0, '0'], [1, '1%'], [2, '2%'], [3, '3%'], [4, '4%']]} yTicks={[[0, '0'], [1, '1%'], [2, '2%'], [3, '3%'], [4, '4%']]} xLabel="chance the current shared feed is lost" yLabel="chance of losing circulation">{(px, py) => <>
    <rect x={px(2)} y={py(4.5)} width={px(3) - px(2)} height={py(0) - py(4.5)} fill={tone.limit} fillOpacity=".18" /><Mark x={px(2.5)} y={py(4.05)} color={tone.limit}>plausible</Mark><Guide d={`M0 0M${px(0)} ${py(2.5)}H${px(4)}`} color={tone.fault} width={2.4} /><Mark x={px(0.1)} y={py(2.7)} anchor="start" color={tone.fault}>limit 2.5%</Mark><Curve points={line('pumps')} px={px} py={py} tone={tone.work} width={3} /><Curve points={line('feed')} px={px} py={py} tone={tone.change} width={3} /><Mark x={px(0.62)} y={py(0.35)} anchor="start" color={tone.work}>better pumps</Mark><Mark x={px(3.95)} y={py(1.3)} anchor="end" color={tone.change}>split feed</Mark>
  </>}</FigurePlot>;
}

export default {
  'fault-to-top-event': [174, FaultToTopEvent],
  'prepare-mitigation-analysis': [268, FourStates],
  'two-places-to-act': [186, TwoPlacesToAct],
  'fault-trees-and-common-causes': [278, TreeWithNumbers],
  'ten-thousand-shifts': [214, TenThousandShifts],
  'wrong-product': [174, WrongProduct],
  'failure-modes-and-effects': [196, UpFromTheItem],
  'alarm-then-flow': [182, AlarmThenFlow],
  'same-number-two-dangers': [162, SameNumberTwoDangers],
  'row-meets-record': [166, RowMeetsRecord],
  'weighted-trade-studies': [272, AnchoredScales],
  'stacked-score': [160, StackedScore],
  'limit-before-score': [206, LimitBeforeScore],
  'what-each-change-removes': [208, WhatEachChangeRemoves],
  'mitigation-comparison-and-sensitivity': [232, ScoresCross],
  'estimate-crosses-limit': [232, EstimateCrossesLimit],
};
