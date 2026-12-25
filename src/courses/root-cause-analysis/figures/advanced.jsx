import React from 'react';
import { baseline, effectiveness, failureRate, followUps, queueRun } from '../labs/models.js';
import { Arrow, Bar, c, Cell, Clock, Cross, Curve, Dots, FigurePlot, Guide, Lines, Mark, Note, Page, Passage, Person, Report, Rule, samples, Sentence, Shelf, Span, station, Status, tone } from './parts.jsx';

function SameShapeThreeSystems() {
  const row = (y, name, expected, seen) => <g><Mark x={12} y={y + 5} anchor="start">{name}</Mark><Cell x={130} y={y - 17} w={100} h={34} color={tone.proof}>{expected}</Cell><Mark x={249} y={y + 6}>≠</Mark><Cell x={268} y={y - 17} w={118} h={34} color={tone.fault}>{seen}</Cell></g>;
  return <><Note x={180} y={18}>expected</Note><Note x={327} y={18}>seen</Note>{row(46, 'water report', '31', '23')}{row(92, 'simulation', '0.10 m', '100 m')}{row(138, 'job queue', '40 done', '0 done')}</>;
}

function TenMillimetresASecond() {
  const x = mm => 40 + mm * 15;
  return <><path d={`M${x(0)} 74H${x(22)}`} stroke={c.axis} strokeWidth="2" />{Array.from({ length: 23 }, (_, mm) => <path key={mm} d={`M${x(mm)} 74V${mm % 10 === 0 ? 90 : mm % 5 === 0 ? 85 : 80}`} stroke={c.axis} strokeWidth="1.6" />)}{[[0, '0 mm'], [10, '10 mm'], [20, '20 mm']].map(([mm, text]) => <Note key={mm} x={x(mm)} y={107}>{text}</Note>)}<Arrow x1={x(0)} y1={48} x2={x(10)} y2={48} color={tone.work} width={3} /><Arrow x1={x(10) + 4} y1={48} x2={x(20)} y2={48} color={tone.work} width={3} /><Mark x={x(5)} y={38}>1st second</Mark><Mark x={x(15)} y={38}>2nd second</Mark><Mark x={200} y={136} mono>0.010 m/s × 2 s = 0.020 m</Mark></>;
}

function OneAndThree() {
  return <FigurePlot x={48} y={26} w={330} h={126} xDomain={[0.4, 4.6]} yDomain={[0, 36]} xTicks={[[1, 'light job'], [2, 'heavy'], [3, 'heavy'], [4, 'heavy']]} yTicks={[0, 10, 20, 30]} yLabel="time for each job, ms">{(px, py) => <>
    {[10, 30, 30, 30].map((value, index) => <Bar key={index} x={px(index + 1)} base={py(0)} h={py(0) - py(value)} w={44} color={index ? tone.limit : tone.work} />)}<Guide d={`M${px(0.4)} ${py(25)}H${px(4.6)}`} color={tone.fault} width={2.4} /><Mark x={px(1)} y={py(25) - 7} color={tone.fault}>average 25</Mark>
  </>}</FigurePlot>;
}

function ThreeThingsToCompare() {
  return <><Cell x={140} y={12} w={120} h={42} strong>simulation</Cell><Cell x={14} y={124} w={130} h={42} color={tone.proof}>hand calculation</Cell><Cell x={256} y={124} w={130} h={42} color={tone.need}>real experiment</Cell><Arrow x1={168} y1={56} x2={102} y2={120} doubleEnded /><Arrow x1={232} y1={56} x2={298} y2={120} doubleEnded /><Mark x={116} y={84} anchor="end">is it coded</Mark><Mark x={106} y={102} anchor="end">correctly?</Mark><Mark x={284} y={84} anchor="start">is it a good</Mark><Mark x={294} y={102} anchor="start">model?</Mark></>;
}

function UnitLostAtTheDoor() {
  return <><Page x={12} y={24} w={104} h={52} color={tone.proof} title="input" lines={['25 mm/s']} mono /><Arrow x1={120} y1={50} x2={152} y2={50} /><rect x="156" y="16" width="16" height="68" rx="2" fill={tone.fault} fillOpacity=".3" stroke={tone.fault} strokeWidth="2" /><Mark x={164} y={104} color={tone.fault}>unit dropped</Mark><Arrow x1={176} y1={50} x2={208} y2={50} /><Page x={212} y={24} w={72} h={52} color={tone.fault} title="solver" lines={['25 m/s']} mono /><Arrow x1={288} y1={50} x2={312} y2={50} /><Mark x={320} y={46} anchor="start" mono color={tone.fault}>100 m</Mark><Note x={320} y={64} anchor="start">in 4 s</Note><Rule y={122} /><Mark x={12} y={146} anchor="start" color={tone.proof}>With the conversion:</Mark><Mark x={176} y={146} anchor="start" mono>0.025 × 4 = 0.10 m</Mark></>;
}

function FinerStillWrong() {
  return <FigurePlot x={62} y={26} w={316} h={132} xDomain={[0, 3]} yDomain={[-1.5, 2.6]} xTicks={[[0.5, '0.25 s'], [1.5, '0.125 s'], [2.5, 'finer']]} yTicks={[[-1, '0.1 m'], [0, '1 m'], [1, '10 m'], [2, '100 m']]} xLabel="time step" yLabel="distance after 4 s">{(px, py) => <>
    <Guide d={`M${px(0)} ${py(-1)}H${px(3)}`} color={tone.proof} width={2.6} /><Mark x={px(2.95)} y={py(-1) - 8} anchor="end" color={tone.proof}>right answer</Mark><path d={`M${px(0.5)} ${py(2)}H${px(2.5)}`} stroke={tone.fault} strokeWidth="2.4" /><Dots points={[0.5, 1.5, 2.5].map(at => [px(at), py(2)])} color={tone.fault} r={6} /><Mark x={px(1.5)} y={py(2) + 24} color={tone.fault}>settled, and 1000 times too far</Mark>
  </>}</FigurePlot>;
}

function MixMovesTheMean() {
  const x = value => 96 + value * 3.1;
  const build = (y, name, fast, slow, share, mean) => { const y2 = y + 26; return <g><Mark x={12} y={y + 18} anchor="start" weight={700}>{name}</Mark><Note x={12} y={y + 36} anchor="start">{`mean ${mean}`}</Note>{Array.from({ length: 10 }, (_, index) => { const isFast = index < share; const value = isFast ? fast : slow; return <circle key={index} cx={x(value) + (isFast ? index % 2 : (index - share) % 2) * 15 - 7} cy={y + 2 + Math.floor((isFast ? index : index - share) / 2) * 14} r="5.5" fill={isFast ? tone.proof : tone.limit} fillOpacity=".6" stroke={isFast ? tone.proof : tone.limit} strokeWidth="1.6" />; })}<path d={`M${x(mean)} ${y - 8}V${y2 + 40}`} stroke={tone.fault} strokeWidth="3" /></g>; };
  return <>{build(24, 'old', 40, 80, 2, 72)}<Rule y={98} />{build(120, 'new', 44, 84, 8, 52)}<path d={`M${x(0)} 196H${x(95)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 40, 80].map(at => <Note key={at} x={x(at)} y={214} mono>{at + ' ms'}</Note>)}<Note x={12} y={238} anchor="start">Teal: fast group. Amber: slow group. Line: mean.</Note></>;
}

function SameMixForBoth() {
  const x = value => 76 + value * 3.3;
  const row = (y, name, fast, slow, color) => <g><Mark x={12} y={y + 5} anchor="start">{name}</Mark><path d={`M${x(fast)} ${y}H${x(slow)}`} stroke={color} strokeWidth="2" /><Dots points={[[x(fast), y], [x(slow), y]]} color={color} r={6} /><circle cx={x((fast + slow) / 2)} cy={y} r="8" fill={c.plot} stroke={color} strokeWidth="3" /><Mark x={x((fast + slow) / 2)} y={y - 15}>{(fast + slow) / 2}</Mark><Note x={x(fast)} y={y - 13} mono>{fast}</Note><Note x={x(slow)} y={y - 13} mono>{slow}</Note></g>;
  return <>{row(40, 'old', 40, 80, tone.work)}{row(98, 'new', 44, 84, tone.fault)}<path d={`M${x(30)} 122H${x(95)}`} stroke={c.axis} strokeWidth="1.8" /><Note x={x(62)} y={142}>milliseconds, half of each group</Note><Mark x={200} y={168}>Every group is 4 ms slower, and so is the mean.</Mark></>;
}

function WhichStageGrew() {
  const x = value => 78 + value * 6;
  const row = (y, name, parts) => { let at = 0; return <g><Mark x={12} y={y + 20} anchor="start">{name}</Mark>{parts.map(([text, value, color], index) => { const from = at; at += value; return <g key={text}><rect x={x(from)} y={y} width={value * 6} height="30" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" /><Mark x={x(from + value / 2)} y={y + 20} halo="none" mono>{value}</Mark>{y < 40 && <Note x={x(from + value / 2)} y={y - 8}>{text}</Note>}</g>; })}<Mark x={x(at) + 8} y={y + 20} anchor="start" mono>{at + ' ms'}</Mark></g>; };
  return <>{row(28, 'old', [['waiting', 10, c.axis], ['reading', 14, tone.work], ['writing', 16, tone.limit]])}{row(76, 'new', [['waiting', 10, c.axis], ['reading', 18, tone.fault], ['writing', 16, tone.limit]])}<Mark x={x(17)} y={126} color={tone.fault}>4 ms more, all here</Mark></>;
}

function QueueAsTank() {
  const scale = 1.9;
  const tank = (x, level, name) => <g><rect x={x} y={136 - level * scale} width="70" height={level * scale} fill={tone.limit} fillOpacity=".34" /><path d={`M${x} 34V136H${x + 70}V34`} fill="none" stroke={c.axis} strokeWidth="2.6" /><Mark x={x + 35} y={130 - Math.max(level * scale, 14)} mono>{level}</Mark><Note x={x + 35} y={155}>{name}</Note></g>;
  return <>{tank(24, 5, 'at the start')}<Arrow x1={150} y1={56} x2={224} y2={56} color={tone.work} width={3} /><Mark x={187} y={46}>40 arrive</Mark><Arrow x1={150} y1={112} x2={224} y2={112} color={c.axis} dashed="4 4" /><Mark x={187} y={102} color={tone.fault}>0 finish</Mark>{tank(282, queueRun({}).ending, 'ten minutes later')}<Mark x={200} y={182} mono>5 + 40 − 0 = 45</Mark></>;
}

function HealthyAndIdle() {
  return <><circle cx="60" cy="54" r="26" fill={tone.proof} fillOpacity=".24" stroke={tone.proof} strokeWidth="2.6" /><Mark x={60} y={59} halo="none">OK</Mark><Mark x={60} y={104}>“I am here”</Mark><path d="M120 10V116" stroke={c.line} /><path d="M160 96H380M160 96V20" fill="none" stroke={c.axis} strokeWidth="1.8" /><path d="M160 88L380 26" stroke={tone.limit} strokeWidth="2.8" /><path d="M160 96H380" stroke={tone.fault} strokeWidth="4" /><Mark x={250} y={40} anchor="end" color={tone.limit}>jobs waiting</Mark><Mark x={378} y={88} anchor="end" color={tone.fault}>jobs finished: none</Mark><Note x={270} y={116}>ten minutes</Note></>;
}

function CapTwoCapZero() {
  const lines = [2, 0, 2].map(workers => queueRun({ start: 0, arrivals: 4, workers }).completed);
  return <FigurePlot x={48} y={26} w={330} h={126} xDomain={[0, 3]} yDomain={[0, 50]} xTicks={[[0.5, 'limit 2'], [1.5, 'limit 0'], [2.5, 'limit 2']]} yTicks={[0, 20, 40]} yLabel="jobs finished out of 40">{(px, py) => <>
    {lines.map((done, index) => <g key={index}><Bar x={px(index + 0.5)} base={py(0)} h={py(0) - py(done)} w={56} color={done ? tone.proof : tone.fault} text={done} /></g>)}<path d={`M${px(1.5) - 28} ${py(0)}H${px(1.5) + 28}`} stroke={tone.fault} strokeWidth="5" />
  </>}</FigurePlot>;
}

function RestartFadesAway() {
  const x = hour => 40 + hour * 32;
  return <><path d={`M${x(0)} 92H${x(10.5)}`} stroke={c.axis} strokeWidth="1.8" />{[[0, 'no'], [1.5, 'no'], [4, 'yes'], [5.5, 'yes'], [8, 'no'], [9.5, 'no']].map(([hour, is]) => <Status key={hour} x={x(hour)} y={92} is={is} />)}<Guide d={`M${x(2.8)} 34V114`} color={tone.change} width={2.4} /><Mark x={x(2.8)} y={26} color={tone.change}>restart</Mark><Guide d={`M${x(6.8)} 34V114`} color={tone.fault} width={2.4} /><Mark x={x(6.8)} y={26} color={tone.fault}>two stations again</Mark><Note x={x(4.8)} y={134}>looks fixed</Note><Note x={x(8.8)} y={134}>same fault</Note></>;
}

function PreventCatchLimit() {
  return <><Arrow x1={16} y1={64} x2={384} y2={64} color={tone.fault} width={3} />{[[86, 'prevent', 'it cannot start'], [204, 'catch', 'it is seen in time'], [322, 'limit', 'it does less harm']].map(([x, name, text]) => <g key={name}><rect x={x - 7} y="34" width="14" height="60" rx="2" fill={c.plot} /><rect x={x - 7} y="34" width="14" height="60" rx="2" fill={tone.proof} fillOpacity=".36" stroke={tone.proof} strokeWidth="2" /><Mark x={x} y={24} weight={700} color={tone.proof}>{name}</Mark><Mark x={x} y={114}>{text}</Mark></g>)}</>;
}

function ActionsOnTheRoute() {
  return <><Passage y={50} />{[[284, 'prevent'], [368, 'catch']].map(([x, name]) => <g key={name}><circle cx={x} cy="50" r="23" fill="none" stroke={tone.proof} strokeWidth="2.6" /></g>)}<Arrow x1={284} y1={122} x2={284} y2={94} color={tone.proof} /><Mark x={284} y={138} color={tone.proof}>prevent</Mark><Arrow x1={368} y1={122} x2={368} y2={94} color={tone.proof} /><Mark x={368} y={138} color={tone.proof}>catch</Mark><Page x={16} y={106} w={176} h={52} color={tone.limit} title="limit" lines={['go back to version 3']} /><Note x={16} y={180} anchor="start">Version 3 keeps the station in the label.</Note></>;
}

function EveryFixHasAPrice() {
  const bars = (x, name, values, wrong) => <g><Mark x={x} y={20} weight={700}>{name}</Mark>{values.map((value, index) => <g key={index}><rect x={x - 32 + index * 34} y={116 - value} width="28" height={value} fill={index ? tone.work : tone.limit} fillOpacity=".34" stroke={index ? tone.work : tone.limit} strokeWidth="1.8" /></g>)}<path d={`M${x - 42} 116H${x + 42}`} stroke={c.axis} strokeWidth="1.8" /><Status x={x} y={140} is={wrong ? 'no' : 'yes'} /></g>;
  return <>{bars(70, 'date only', [26, 18], true)}{bars(200, 'no shelf', [80, 3])}{bars(330, 'date, station', [28, 34])}<rect x="24" y="166" width="13" height="13" fill={tone.limit} fillOpacity=".34" stroke={tone.limit} /><Mark x={44} y={177} anchor="start">report time</Mark><rect x="150" y="166" width="13" height="13" fill={tone.work} fillOpacity=".34" stroke={tone.work} /><Mark x={170} y={177} anchor="start">storage</Mark><Note x={250} y={177} anchor="start">not to scale</Note></>;
}

function InstalledIsNotEffective() {
  const x = [44, 164, 344];
  return <><path d="M24 54H380" stroke={c.axis} strokeWidth="2" />{[['installed', 'Mon', tone.work], ['two-order test', 'Mon', tone.work], ['1,200 runs seen', 'six weeks on', tone.proof]].map(([name, when, color], index) => <g key={name}><circle cx={x[index]} cy="54" r="8" fill={color} /><Mark x={x[index]} y={34}>{name}</Mark><Note x={x[index]} y={78}>{when}</Note></g>)}<path d="M36 92V100H200V92M210 92V100H376V92" fill="none" stroke={c.muted} strokeWidth="1.8" /><Mark x={118} y={120}>the change is in place</Mark><Mark x={292} y={120} color={tone.proof}>the change works</Mark></>;
}

const rates = [[baseline, 'before'], [followUps.matched, 'after']];
function BeforeAndAfter() {
  return <FigurePlot x={48} y={26} w={330} h={134} xDomain={[0, 2]} yDomain={[0, 2.6]} xTicks={[[0.5, 'before'], [1.5, 'after']]} yTicks={[[0, '0'], [1, '1%'], [2, '2%']]} yLabel="share of runs with a wrong row">{(px, py) => <>
    {rates.map(([sample, name], index) => <g key={name}><Bar x={px(index + 0.5)} base={py(0)} h={py(0) - py(failureRate(sample))} w={70} color={index ? tone.proof : tone.fault} /><Mark x={px(index + 0.5)} y={py(failureRate(sample)) - 8} mono>{`${sample.failures} of 1,200`}</Mark></g>)}<Guide d={`M${px(0)} ${py(1)}H${px(2)}`} color={tone.limit} width={2.4} /><Mark x={px(1)} y={py(1) - 7} color={tone.limit}>limit 1%</Mark>
  </>}</FigurePlot>;
}

function EnoughRunsLowEnoughRate() {
  return <FigurePlot x={48} y={26} w={330} h={150} xDomain={[0, 1400]} yDomain={[0, 1.6]} xTicks={[[0, '0'], [400, '400'], [800, '800'], [1200, '1,200']]} yTicks={[[0, '0'], [0.5, '0.5%'], [1, '1%'], [1.5, '1.5%']]} xLabel="runs followed" yLabel="share of runs with a wrong row">{(px, py) => <>
    <rect x={px(1200) - 13} y={py(1)} width={px(1400) - px(1200) + 13} height={py(0) - py(1)} fill={tone.proof} fillOpacity=".16" stroke={tone.proof} strokeWidth="1.8" /><Mark x={px(1130)} y={py(0.85)} anchor="end" color={tone.proof}>may close in here</Mark>
    {Object.values(followUps).map(sample => { const ok = effectiveness(sample, 1).passes; const [x, y] = [px(sample.runs), py(failureRate(sample))]; return <g key={sample.id}><circle cx={x} cy={y} r="6.5" fill={ok ? tone.proof : c.plot} stroke={ok ? tone.proof : tone.fault} strokeWidth="2.4" /><Mark x={x + (sample.runs < 500 ? -13 : -20)} y={y + (sample.runs < 500 ? -9 : 5)} anchor={sample.runs < 500 ? 'start' : 'end'}>{{ F1: 'F1', F2: 'F2: too few', F3: 'F3: other work', F4: 'F4: too many' }[sample.id]}</Mark></g>; })}
  </>}</FigurePlot>;
}

function ZeroIsNotNever() {
  return <FigurePlot x={52} y={26} w={326} h={140} xDomain={[0, 1200]} yDomain={[0, 100]} xTicks={[[0, '0'], [180, '180'], [600, '600'], [1200, '1,200']]} yTicks={[[0, '0'], [50, '50%'], [100, '100%']]} xLabel="runs followed" yLabel="chance of seeing no fault at all">{(px, py) => <>
    <Curve points={samples(runs => 100 * 0.995 ** runs, 0, 1200, 60)} px={px} py={py} tone={tone.fault} width={3} /><Guide d={`M${px(180)} ${py(0)}V${py(100 * 0.995 ** 180)}`} /><Dots points={[[px(180), py(100 * 0.995 ** 180)]]} color={tone.fault} r={6} /><Mark x={px(225)} y={py(100 * 0.995 ** 180) - 4} anchor="start">41% at 180 runs</Mark><Note x={px(1180)} y={py(84)} anchor="end">if 1 run in 200 still fails</Note>
  </>}</FigurePlot>;
}

function FindingInParts() {
  return <><Sentence y={26} parts={[['With two stations on one day', tone.limit], ', the worker']} /><Sentence y={48} parts={[['gives B the value saved for A', tone.fault], '.']} /><Sentence y={70} parts={[['Adding the station to the label', tone.proof], ' brings']} /><Sentence y={92} parts={[['back 23 and 31', tone.proof], '.']} /><Rule y={110} />{[[tone.limit, 'when it happens'], [tone.fault, 'what goes wrong'], [tone.proof, 'the test that showed it']].map(([color, name], index) => <g key={name}><circle cx="20" cy={131 + index * 24} r="6" fill={color} /><Mark x={36} y={136 + index * 24} anchor="start">{name}</Mark></g>)}<Note x={230} y={136} anchor="start">Tested: version 4,</Note><Note x={230} y={154} anchor="start">one pair of samples.</Note></>;
}

function StoryWithGaps() {
  const x = minute => 30 + minute * 3.3;
  return <><path d={`M${x(0)} 70H${x(104)}`} stroke={c.axis} strokeWidth="2" /><Dots points={[[x(6), 70], [x(24), 70], [x(92), 70]]} color={tone.work} r={7} /><rect x={x(44)} y="56" width={x(66) - x(44)} height="28" fill={tone.limit} fillOpacity=".24" stroke={tone.limit} strokeDasharray="4 3" /><Mark x={x(6)} y={44} anchor="middle">09:00</Mark><Note x={x(6)} y={102} anchor="middle">report</Note><Mark x={x(24)} y={44}>09:20</Mark><Note x={x(24)} y={102}>on hold</Note><Mark x={x(55)} y={44} color={tone.limit}>restart</Mark><Note x={x(55)} y={102}>no copy of shelf</Note><Mark x={x(92)} y={44}>10:40</Mark><Note x={x(92)} y={102}>replay</Note><Mark x={200} y={132}>Say where the record has a hole.</Mark></>;
}

function WhatReopensIt() {
  return <><Page x={146} y={48} w={108} h={64} color={tone.proof} strong title="closed" lines={['F1 passed']} />{[[14, 12, 'the fault comes back', 146, 58, 120, 34], [262, 12, 'a third station', 254, 58, 290, 34], [14, 136, 'a new test disagrees', 146, 100, 120, 128], [262, 136, 'another use', 254, 100, 290, 128]].map(([x, y, text, x2, y2, x1, y1]) => <g key={text}><Mark x={x} y={y + 13} anchor="start">{text}</Mark><Arrow x1={x1} y1={y1} x2={x2 + (x2 < 200 ? -4 : 4)} y2={y2} color={tone.fault} /></g>)}</>;
}

export default {
  'reuse-the-method': [166, SameShapeThreeSystems],
  'ten-millimetres-a-second': [148, TenMillimetresASecond],
  'one-and-three': [180, OneAndThree],
  'trace-a-simulation-discrepancy': [176, ThreeThingsToCompare],
  'unit-lost-at-the-door': [160, UnitLostAtTheDoor],
  'finer-still-wrong': [204, FinerStillWrong],
  'compare-performance-cohorts': [248, MixMovesTheMean],
  'same-mix-for-both': [178, SameMixForBoth],
  'which-stage-grew': [138, WhichStageGrew],
  'healthy-and-idle': [128, HealthyAndIdle],
  'diagnose-a-stalled-service': [194, QueueAsTank],
  'cap-two-cap-zero': [180, CapTwoCapZero],
  'the-fix-is-a-new-hypothesis': [146, RestartFadesAway],
  'prevent-catch-limit': [126, PreventCatchLimit],
  'choose-a-corrective-action': [190, ActionsOnTheRoute],
  'every-fix-has-a-price': [188, EveryFixHasAPrice],
  'installed-is-not-effective': [132, InstalledIsNotEffective],
  'test-action-effectiveness': [188, BeforeAndAfter],
  'enough-runs-low-enough-rate': [222, EnoughRunsLowEnoughRate],
  'zero-is-not-never': [212, ZeroIsNotNever],
  'story-with-gaps': [142, StoryWithGaps],
  'write-the-investigation-record': [196, FindingInParts],
  'what-reopens-it': [160, WhatReopensIt],
};
