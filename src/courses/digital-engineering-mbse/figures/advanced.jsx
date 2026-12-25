import React from 'react';
import { Arrow, Cell, Clock, Curve, Device, Dots, FigurePlot, Guide, Link, Mark, Note, Page, Person, Route, Rule, Span, Status, StreamStation, tone, c } from './parts.jsx';

function ThreadToStation() {
  const row = (y, name, value, color) => <g key={name}><Page x={24} y={y} w={150} h={42} color={color} title={name} lines={[value]} /></g>;
  return <>
    {row(12, 'approved', 'R-17: 35 s', tone.need)}{row(76, 'designed', 'P-03: 30 s', tone.work)}{row(140, 'built', 'firmware FW-17.0', tone.work)}{[[56, 74], [120, 138], [184, 202]].map(([y1, y2]) => <Link key={y1} x1={99} y1={y1} x2={99} y2={y2} />)}
    <StreamStation x={46} y={206} s={0.8} /><Mark x={136} y={246} anchor="start">installed at the</Mark><Mark x={136} y={263} anchor="start">stream: CTRL-01</Mark><Link x1={178} y1={161} x2={228} y2={161} /><Page x={232} y={140} w={156} h={42} color={tone.proof} title="tested" lines={['RUN-17A: 33 s']} />
    <Mark x={196} y={34} anchor="start" color={tone.proof}>Start from a slow station</Mark><Mark x={196} y={52} anchor="start" color={tone.proof}>and walk back up to</Mark><Mark x={196} y={70} anchor="start" color={tone.proof}>the reason for its setting.</Mark>
  </>;
}

function WhoOwnsWhich() {
  return <>
    <Mark x={100} y={20} color={tone.work}>what should run</Mark><Page x={30} y={32} w={140} h={62} color={tone.work} title="design model" lines={['P-03: 15 s', 'planned change']} /><Mark x={300} y={20} color={tone.proof}>what does run</Mark><Page x={230} y={32} w={140} h={62} color={tone.proof} title="install record" lines={['P-03: 30 s', 'in use today']} />
    <path d="M178 54H222M178 70H222M206 42L194 82" stroke={tone.fault} strokeWidth="3" strokeLinecap="round" /><Mark x={200} y={118} color={tone.fault}>different, and both may be right</Mark><Rule y={132} />
    <Mark x={12} y={156} anchor="start">Ask the record that owns the question:</Mark><Note x={12} y={178} anchor="start">What should it become? The design model.</Note><Note x={12} y={198} anchor="start">What is on site today? The install record.</Note>
  </>;
}

function TwinAndSimulation() {
  return <>
    <Mark x={12} y={20} anchor="start" weight={700}>twin: follows one real station</Mark><StreamStation x={18} y={30} s={0.82} /><Arrow x1={112} y1={66} x2={194} y2={66} color={tone.proof} width={2.6} /><Mark x={153} y={56} color={tone.proof}>level, time</Mark><Note x={155} y={86}>regularly</Note><rect x="202" y="28" width="104" height="84" rx="8" fill="none" stroke={c.axis} strokeWidth="2" /><StreamStation x={218} y={34} s={0.7} color={tone.change} quiet /><Mark x={316} y={60} anchor="start">as of</Mark><Mark x={316} y={78} anchor="start" mono>10:00</Mark>
    <Rule y={126} /><Mark x={12} y={148} anchor="start" weight={700}>simulation: runs the rules by itself</Mark><rect x="202" y="158" width="104" height="66" rx="8" fill="none" stroke={c.axis} strokeWidth="2" strokeDasharray="6 4" /><path d="M214 210H238L262 178L282 210H294" fill="none" stroke={tone.change} strokeWidth="2.6" /><Mark x={12} y={188} anchor="start">an invented outage</Mark><Arrow x1={136} y1={184} x2={194} y2={184} color={tone.change} /><Note x={316} y={184} anchor="start">no real</Note><Note x={316} y={201} anchor="start">station</Note>
  </>;
}

function OutAndBack() {
  return <>
    <Page x={12} y={20} w={128} h={66} strong title="model" lines={['P-03, rev B', '15 s']} mono /><Arrow x1={144} y1={40} x2={252} y2={40} color={tone.need} /><Mark x={198} y={30} color={tone.need}>× 1000</Mark><Page x={258} y={20} w={130} h={66} color={tone.need} strong title="firmware" lines={['P-03, rev B', '15000 ms']} mono /><Arrow x1={252} y1={72} x2={144} y2={72} color={tone.proof} /><Mark x={198} y={92} color={tone.proof}>÷ 1000</Mark>
    <Rule y={108} /><Mark x={12} y={132} anchor="start">Compare what came back:</Mark>{[['same name', 'P-03'], ['same version', 'rev B'], ['same length of time', '15 s']].map(([name, value], index) => <g key={name}><Status x={22} y={152 + index * 26} r={9} /><Mark x={40} y={157 + index * 26} anchor="start">{name}</Mark><Mark x={200} y={157 + index * 26} anchor="start" mono>{value}</Mark></g>)}
  </>;
}

function SameElementTwoVersions() {
  const x = [70, 200, 330];
  return <>
    <path d={`M${x[0]} 60H${x[2]}`} stroke={c.axis} strokeWidth="2.4" />{[['commit 41', '30 s', tone.work], ['commit 42', '15 s', tone.proof], ['commit 43', '12 s', tone.limit]].map(([commit, value, color], index) => <g key={commit}><circle cx={x[index]} cy="60" r="8" fill={color} /><Note x={x[index]} y={40}>{commit}</Note><Page x={x[index] - 44} y={80} w={88} h={44} color={color} title="P-03" lines={[value]} mono /></g>)}
    <Arrow x1={200} y1={162} x2={200} y2={130} color={tone.proof} /><Mark x={200} y={180} color={tone.proof}>release built from this</Mark><Arrow x1={330} y1={162} x2={330} y2={130} color={tone.limit} dashed="4 3" /><Mark x={388} y={198} anchor="end" color={tone.limit}>“latest” moved on</Mark>
  </>;
}

function FifteenOfWhat() {
  return <>
    <Page x={12} y={34} w={96} h={44} color={tone.fault} title="P-03" lines={['15']} mono /><Mark x={60} y={98} color={tone.fault}>no unit</Mark><Arrow x1={114} y1={48} x2={160} y2={34} /><Arrow x1={114} y1={64} x2={160} y2={98} />
    <Mark x={168} y={20} anchor="start">read as seconds</Mark><path d="M168 48H388" stroke={c.axis} strokeWidth="1.8" />{[176, 246, 316, 386].map(x => <path key={x} d={`M${x} 30V48`} stroke={tone.proof} strokeWidth="3" />)}<Note x={278} y={66}>one sample each 15 s</Note>
    <Mark x={168} y={90} anchor="start" color={tone.fault}>read as milliseconds</Mark><rect x="168" y="98" width="220" height="20" fill={tone.fault} fillOpacity=".6" /><Note x={278} y={136}>1000 samples each 15 s</Note><Rule y={150} /><Mark x={12} y={174} anchor="start" color={tone.proof}>A safe importer stops and asks for the unit.</Mark>
  </>;
}

function SwappedEnds() {
  const pair = (left, title, swapped, is) => <g><Mark x={left + 88} y={20} weight={700}>{title}</Mark><Cell x={left} y={34} w={72} h={30} color={tone.proof} mono>VC-17</Cell><Cell x={left + 104} y={34} w={72} h={30} color={tone.need} mono>R-17</Cell><Cell x={left} y={104} w={72} h={30} color={tone.proof} mono>VC-18</Cell><Cell x={left + 104} y={104} w={72} h={30} color={tone.need} mono>R-18</Cell>{swapped ? <><path d={`M${left + 74} 50L${left + 102} 118M${left + 74} 118L${left + 102} 50`} stroke={tone.fault} strokeWidth="2.6" /></> : <path d={`M${left + 74} 49H${left + 102}M${left + 74} 119H${left + 102}`} stroke={tone.proof} strokeWidth="2.6" />}<Status x={left + 88} y={156} is={is} /></g>;
  return <>{pair(12, 'exported', false, 'yes')}{pair(212, 'imported', true, 'no')}<path d="M200 12V166" stroke={c.line} /><Note x={200} y={190}>two links on both sides, but each now checks the wrong rule</Note></>;
}

function TwoQuestionsOfStation() {
  return <>
    <Mark x={100} y={20} color={tone.work} weight={700}>verification</Mark><StreamStation x={14} y={34} s={0.8} /><Clock x={140} y={76} r={26} turn={0.35} color={tone.work} /><Mark x={140} y={122} mono>19 s</Mark><Mark x={100} y={150}>Receipt within 20 s?</Mark><Status x={100} y={172} /><path d="M200 10V200" stroke={c.line} />
    <Mark x={300} y={20} color={tone.need} weight={700}>validation</Mark><rect x="222" y="38" width="96" height="60" rx="6" fill="none" stroke={tone.work} strokeWidth="2" /><Mark x={270} y={62} halo="none">stream high</Mark><Note x={270} y={82} halo="none" mono>10:04:19</Note><Person x={350} y={72} s={1.2} /><Mark x={350} y={114} color={tone.need}>“So what</Mark><Mark x={350} y={131} color={tone.need}>do I do?”</Mark><Mark x={278} y={150}>Can they act in time?</Mark><Status x={300} y={172} is="open" /><Note x={200} y={214}>A fast receipt answers only the first question.</Note>
  </>;
}

function ModelAgainstStation() {
  const runs = [4.1, 4.4, 3.8, 4.7, 4.2, 5.4, 4.5, 4.0];
  return <FigurePlot x={48} y={26} w={330} h={132} xDomain={[0, 9]} yDomain={[0, 7]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[0, 2, 4, 6]} xLabel="measured run" yLabel="time after the sample, s">{(px, py) => <>
    <Guide d={`M${px(0)} ${py(5)}H${px(9)}`} color={tone.limit} width={2.4} /><Mark x={px(0.1)} y={py(5) - 7} anchor="start" color={tone.limit}>the model assumes 5 s at most</Mark>{runs.map((value, index) => <circle key={index} cx={px(index + 1)} cy={py(value)} r="6" fill={value > 5 ? c.plot : tone.proof} stroke={value > 5 ? tone.fault : tone.proof} strokeWidth="2.6" />)}<Mark x={px(6) + 12} y={py(5.4) - 8} anchor="start" color={tone.fault}>5.4 s</Mark>
  </>}</FigurePlot>;
}

function ResultBelongsToBuild() {
  const row = (y, result, tag, config, own, ok) => <g key={result + config}><Page x={12} y={y} w={116} h={44} color={tone.proof} title={result} lines={['tested on ' + tag]} /><Link x1={132} y1={y + 22} x2={262} y2={y + 22} broken={!ok} /><Page x={266} y={y} w={122} h={44} color={tone.work} title={config} lines={[own]} /></g>;
  return <>{row(14, 'RUN-17A', 'A', 'baseline A', '30 s, FW-17.0', true)}{row(74, 'RUN-17A', 'A', 'candidate B-15', '15 s, FW-17.1', false)}{row(134, 'RUN-17B', 'B-15', 'candidate B-10', '10 s, FW-17.1', false)}<Note x={200} y={200}>Passing its own limit does not make a result fit.</Note></>;
}

function ProposalAgainstBaseline() {
  const meter = (y, name, a, b, limitA, limitB, max, unit, digits) => { const x = value => 128 + value / max * 200; const bad = b > limitB; return <g><Mark x={12} y={y + 4} anchor="start" weight={700}>{name}</Mark>{[['A', a, limitA, tone.work], ['proposal', b, limitB, tone.change]].map(([label, value, limit, color], index) => { const top = y - 10 + index * 32 + 20; const over = value > limit + 1e-9; return <g key={label}><Note x={118} y={top + 16} anchor="end">{label}</Note><rect x={x(0)} y={top} width={x(value) - x(0)} height="22" fill={over ? tone.fault : color} fillOpacity=".3" stroke={over ? tone.fault : color} strokeWidth="1.8" /><path d={`M${x(limit)} ${top - 4}V${top + 26}`} stroke={tone.limit} strokeWidth="3" /><Mark x={Math.max(x(value), x(limit)) + 8} y={top + 16} anchor="start" mono color={over ? tone.fault : c.ink}>{value.toFixed(digits) + ' ' + unit}</Mark></g>; })}</g>; };
  return <>{meter(20, 'longest time to a receipt', 35, 20, 35, 20, 40, 's', 0)}{meter(116, 'average power', 1, 1.2, 1.15, 1.15, 1.3, 'W', 2)}<path d="M14 208V222" stroke={tone.limit} strokeWidth="3" /><Mark x={24} y={220} anchor="start" color={tone.limit}>limit</Mark><Mark x={388} y={220} anchor="end" color={tone.fault}>faster, but over the power budget</Mark></>;
}

function MissingLink() {
  return <>
    <Cell x={12} y={70} w={96} h={36} color={tone.change} strong mono>P-03</Cell><Mark x={60} y={56} color={tone.change}>changed</Mark><Arrow x1={110} y1={80} x2={186} y2={42} color={tone.limit} /><Cell x={190} y={22} w={96} h={34} color={tone.limit} strong mono>TIME-17</Cell><Status x={308} y={39} /><Mark x={324} y={44} anchor="start">reviewed</Mark>
    <path d="M110 98L186 136" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="5 5" /><Cell x={190} y={120} w={96} h={34} color={tone.fault} mono dash="4 3">POWER-01</Cell><Status x={308} y={137} is="no" /><Mark x={324} y={142} anchor="start" color={tone.fault}>missed</Mark><Mark x={126} y={138} anchor="middle" color={tone.fault}>no link</Mark><Note x={200} y={184}>The power sum still uses P-03, whether or not a link says so.</Note>
  </>;
}

export default {
  'digital-thread-and-twins': [294, ThreadToStation],
  'who-owns-which': [208, WhoOwnsWhich],
  'twin-and-simulation': [234, TwinAndSimulation],
  'model-exchange': [222, OutAndBack],
  'same-element-two-versions': [208, SameElementTwoVersions],
  'fifteen-of-what': [184, FifteenOfWhat],
  'swapped-ends': [200, SwappedEnds],
  'verification-and-validation': [224, TwoQuestionsOfStation],
  'model-against-station': [208, ModelAgainstStation],
  'result-belongs-to-build': [210, ResultBelongsToBuild],
  'adoption-and-change': [232, ProposalAgainstBaseline],
  'missing-link': [194, MissingLink],
};
