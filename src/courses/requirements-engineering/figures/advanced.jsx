import React from 'react';
import { Arrow, Cell, Clock, Device, Glass, Guide, Lines, Link, Mark, Mast, Note, Page, Person, Route, Rule, Screen, Status, Tag, tone, c } from './parts.jsx';

function EightOfForty() {
  const kind = index => index < 4 ? 'modified' : index === 4 ? 'deleted' : 'same';
  return <>
    <Mark x={12} y={20} anchor="start" weight={700}>the 40 requirements at the start</Mark>
    {Array.from({ length: 40 }, (_, index) => { const [x, y] = [22 + (index % 10) * 25, 42 + Math.floor(index / 10) * 25]; const is = kind(index); return is === 'deleted' ? <path key={index} d={`M${x - 6} ${y - 6}l12 12M${x + 6} ${y - 6}l-12 12`} stroke={tone.fault} strokeWidth="3" /> : <rect key={index} x={x - 8} y={y - 8} width="16" height="16" rx="3" fill={is === 'modified' ? tone.change : tone.frame} fillOpacity={is === 'modified' ? 0.6 : 0.15} stroke={is === 'modified' ? tone.change : tone.frame} strokeWidth="1.6" />; })}
    <Mark x={294} y={20} anchor="start" weight={700}>new ones</Mark>{[0, 1, 2].map(index => <circle key={index} cx={304 + index * 26} cy="42" r="9" fill={tone.proof} fillOpacity=".5" stroke={tone.proof} strokeWidth="2" />)}
    <Mark x={294} y={72} anchor="start" color={tone.proof}>3 added</Mark><Mark x={294} y={92} anchor="start" color={tone.change}>4 modified</Mark><Mark x={294} y={112} anchor="start" color={tone.fault}>1 deleted</Mark>
    <Rule y={138} /><Mark x={12} y={164} anchor="start">changed IDs ÷ starting count</Mark><Mark x={236} y={164} anchor="start" mono>8 ÷ 40 = 20%</Mark>
  </>;
}

function PlannedAndPassed() {
  const results = ['yes', 'yes', 'yes', 'yes', 'yes', 'yes', 'yes', 'no', 'open', 'open'];
  return <>
    <Mark x={12} y={20} anchor="start" weight={700}>ten requirements that apply to this build</Mark>
    <Note x={12} y={52} anchor="start">planned</Note><Note x={12} y={92} anchor="start">result</Note>
    {results.map((is, index) => <g key={index}><rect x={76 + index * 31} y={36} width="22" height="24" rx="3" fill={tone.work} fillOpacity=".2" stroke={tone.work} strokeWidth="1.8" /><Status x={87 + index * 31} y={87} is={is} r={10} /></g>)}
    <Rule y={112} /><Mark x={12} y={138} anchor="start" color={tone.work}>10 of 10 have a planned check</Mark><Mark x={12} y={160} anchor="start" color={tone.proof}>7 of 10 have passing evidence</Mark><Note x={246} y={138} anchor="start">✗ failed: 1</Note><Note x={246} y={160} anchor="start">? not run: 2</Note>
  </>;
}

function SharedCause() {
  return <>
    <Mark x={12} y={20} anchor="start" color={tone.fault} weight={700}>two symptoms</Mark><Mark x={214} y={20} anchor="start" color={tone.change} weight={700}>one cause</Mark>
    <Page x={12} y={32} w={150} h={46} color={tone.fault} lines={['screen says Stale', 'age 121 s']} /><Page x={12} y={90} w={150} h={46} color={tone.fault} lines={['report says Current', 'age 119 s']} />
    <path d="M166 55H186V113H166" fill="none" stroke={c.ink} strokeWidth="2" /><Arrow x1={186} y1={84} x2={210} y2={84} /><Page x={216} y={50} w={172} h={68} color={tone.change} strong title="“age” defined twice" lines={['from time taken', 'from time received']} />
    <Rule y={152} /><Mark x={12} y={176} anchor="start" color={tone.proof}>1 agree one definition</Mark><Mark x={12} y={197} anchor="start" color={tone.proof}>2 rerun 119, 120 and 121 s in both places</Mark><Mark x={12} y={218} anchor="start" color={tone.proof}>3 review new uses of “age”</Mark>
  </>;
}

function WhenToCommit() {
  const block = (x, w, y, color, text) => <g><rect x={x} y={y} width={w} height="28" fill={color} fillOpacity=".22" stroke={color} strokeWidth="1.7" />{text && <Mark x={x + w / 2} y={y + 19} halo="none">{text}</Mark>}</g>;
  return <>
    <Mark x={12} y={20} anchor="start" weight={700}>mostly agreed first</Mark>{block(12, 140, 30, tone.need, 'agree')}{block(152, 142, 30, tone.work, 'build')}{block(294, 90, 30, tone.proof, 'check')}
    <Mark x={12} y={92} anchor="start" weight={700}>learned in short rounds</Mark>{[0, 1, 2, 3].map(round => <g key={round}>{block(12 + round * 93, 26, 102, tone.need)}{block(38 + round * 93, 40, 102, tone.work)}{block(78 + round * 93, 27, 102, tone.proof)}</g>)}
    <path d="M12 146H384" stroke={c.axis} strokeWidth="1.8" /><Note x={384} y={166} anchor="end">time</Note><Guide d="M152 24V66M152 98V150" color={tone.limit} width={2.4} /><Mark x={152} y={166} color={tone.limit}>supplier needs the interface fixed</Mark>
  </>;
}

function NoteAndApproved() {
  return <>
    <Mark x={12} y={20} anchor="start" color={tone.limit} weight={700}>backlog: order can change</Mark>{[['show Unknown', true], ['faster search', false], ['dark theme', false]].map(([name, strong], index) => <Cell key={name} x={12 + index * 6} y={32 + index * 38} w={122} h={30} color={tone.limit} strong={strong}>{name}</Cell>)}
    <Mark x={226} y={20} anchor="start" color={tone.change} weight={700}>baseline: approved</Mark><Page x={226} y={32} w={162} h={64} color={tone.change} strong title="SW-01b, revision 1" lines={['No usable time:', 'report Unknown']} />
    <Link x1={140} y1={48} x2={220} y2={48} color={tone.change} /><Note x={180} y={70}>points to</Note><Page x={226} y={114} w={162} h={32} color={tone.proof} lines={['T-01: missing time']} /><Link x1={306} y1={98} x2={306} y2={112} /><Note x={12} y={172} anchor="start">The note never holds its own copy of the rule.</Note>
  </>;
}

function PrototypeAndGate() {
  return <>
    <rect x="8" y="26" width="178" height="118" rx="10" fill={tone.limit} fillOpacity=".06" stroke={tone.limit} strokeWidth="1.8" strokeDasharray="6 4" /><Mark x={97} y={18} color={tone.limit}>trying ideas</Mark><Screen x={20} y={42} w={70} h={56} station="v1" value={null} color={tone.limit} /><Arrow x1={94} y1={70} x2={106} y2={70} color={tone.limit} /><Screen x={110} y={42} w={70} h={56} station="v2" value={null} color={tone.limit} /><Note x={97} y={124}>no approval needed</Note>
    <path d="M214 40V124M244 40V124M214 82H244" stroke={tone.change} strokeWidth="4" /><Mark x={229} y={144} color={tone.change}>approve</Mark><Arrow x1={190} y1={70} x2={210} y2={70} color={tone.change} /><Arrow x1={248} y1={70} x2={272} y2={70} color={tone.change} />
    <Mark x={332} y={18} color={tone.proof}>product</Mark><Screen x={278} y={34} w={108} h={78} value={null} state="Unknown" color={tone.proof} /><Note x={332} y={132}>others depend</Note><Note x={332} y={149}>on it</Note>
  </>;
}

function ThreeReaches() {
  return <>
    <Mast x={36} y={62} /><Arrow x1={70} y1={56} x2={104} y2={56} color={tone.need} /><Page x={108} y={36} w={72} h={42} color={tone.need} lines={['reading']} /><Arrow x1={184} y1={56} x2={206} y2={56} /><Cell x={210} y={38} w={74} h={36} strong>classifier</Cell><Arrow x1={286} y1={56} x2={304} y2={56} /><Screen x={308} y={24} w={84} h={64} value={null} state="Stale" />
    {[[210, 284, 116, 'unit: one rule', tone.work], [16, 184, 152, 'contract: what both sides agreed', tone.need], [16, 392, 188, 'integrated replay: the whole path as time passes', tone.proof]].map(([from, to, y, text, color]) => <g key={text}><path d={`M${from} ${y - 6}V${y}H${to}V${y - 6}`} fill="none" stroke={color} strokeWidth="2.6" /><Mark x={y === 188 ? 204 : from} y={y + 18} anchor={y === 188 ? 'middle' : 'start'} color={color}>{text}</Mark></g>)}
  </>;
}

function SameCandidate() {
  const step = (x, name, value, color, strong) => <g><Cell x={x} y={34} w={78} h={34} color={color} strong={strong} mono>{value}</Cell><Note x={x + 39} y={88}>{name}</Note></g>;
  return <>
    {step(8, 'source', 'rev 17', tone.work)}{step(110, 'candidate', 'C17', tone.work, true)}{step(212, 'T-01 result', 'for C17', tone.proof)}{step(314, 'decision', 'C17', tone.change)}<Mark x={12} y={20} anchor="start" color={tone.proof}>every record names the same build</Mark>
    {[86, 188, 290].map(x => <Link key={x} x1={x + 4} y1={51} x2={x + 20} y2={51} />)}
    <Rule y={104} /><Mark x={12} y={128} anchor="start" color={tone.fault}>a green result from another build</Mark><Cell x={110} y={140} w={78} h={34} strong mono>C17</Cell><Cell x={248} y={140} w={78} h={34} color={tone.fault} mono>for C16</Cell><Link x1={192} y1={157} x2={244} y2={157} broken /><Note x={200} y={196}>It says nothing about C17.</Note>
  </>;
}

function ExactlyOneTwenty() {
  const x = age => 40 + (age - 118) * 80;
  const row = (y, name, last, color) => <g><Mark x={12} y={y - 24} anchor="start" color={color}>{name}</Mark>{[118, 119, 120, 121, 122].map(age => <Tag key={age} x={x(age)} y={y} w={70} is={age <= last ? 'Current' : 'Stale'} />)}</g>;
  return <>
    {row(50, 'expected', 120, tone.proof)}{row(116, 'observed on C17', 119, tone.fault)}<rect x={x(120) - 39} y="98" width="78" height="36" rx="8" fill="none" stroke={tone.fault} strokeWidth="2.6" /><path d={`M${x(118)} 146H${x(122)}`} stroke={c.axis} strokeWidth="1.8" />{[118, 119, 120, 121, 122].map(age => <Note key={age} x={x(age)} y={166} mono>{age + ' s'}</Note>)}
    <Mark x={x(120)} y={190} color={tone.fault}>one wrong label: hold C17</Mark>
  </>;
}

function GreenByMistake() {
  const light = (x, y, color) => <g><rect x={x - 13} y={y - 20} width="26" height="40" rx="6" fill={c.plot} stroke={c.axis} strokeWidth="2" /><circle cx={x} cy={y} r="8" fill={color} /></g>;
  const row = (y, exit, green) => <><Page x={12} y={y} w={104} h={48} color={tone.fault} title="report" lines={['1 failed']} /><Arrow x1={120} y1={y + 24} x2={154} y2={y + 24} /><Cell x={158} y={y + 7} w={110} h={34} mono color={green ? tone.fault : tone.proof}>{'exit ' + exit}</Cell><Arrow x1={272} y1={y + 24} x2={304} y2={y + 24} />{light(326, y + 24, green ? tone.proof : tone.fault)}<Mark x={348} y={y + 20} anchor="start">{green ? 'goes' : 'stops'}</Mark><Mark x={348} y={y + 37} anchor="start">{green ? 'on' : 'here'}</Mark></>;
  return <><Mark x={12} y={20} anchor="start" color={tone.fault} weight={700}>the script hides the failure</Mark>{row(30, 0, true)}<Rule y={96} /><Mark x={12} y={120} anchor="start" color={tone.proof} weight={700}>the script passes the failure on</Mark>{row(130, 1, false)}</>;
}

function NamedLinks() {
  return <>
    <Cell x={128} y={20} w={144} h={36} color={tone.change} strong mono>SYS-01</Cell><Cell x={128} y={96} w={144} h={36} color={tone.change} strong mono>SW-01</Cell><Cell x={12} y={176} w={116} h={36} color={tone.work}>classifier</Cell><Cell x={272} y={176} w={116} h={36} color={tone.proof}>test case</Cell>
    <Arrow x1={200} y1={94} x2={200} y2={60} dashed="6 4" color={tone.change} /><Mark x={212} y={82} anchor="start" color={tone.change}>«deriveReqt»</Mark><Route points={[[70, 174], [70, 114], [124, 114]]} dash="6 4" color={tone.work} /><Mark x={80} y={152} anchor="start" color={tone.work}>«satisfy»</Mark><Route points={[[330, 174], [330, 114], [276, 114]]} dash="6 4" color={tone.proof} /><Mark x={320} y={152} anchor="end" color={tone.proof}>«verify»</Mark>
    <Note x={200} y={236}>Each arrow points at the requirement it is about.</Note>
  </>;
}

function RuleInModel() {
  const x = age => 90 + age * 1.5;
  return <>
    <Mark x={12} y={20} anchor="start">subject: the classifier is what we judge</Mark><Cell x={12} y={32} w={96} h={34} strong>classifier</Cell><Arrow x1={112} y1={49} x2={142} y2={49} /><Mark x={150} y={54} anchor="start" mono>current = true or false</Mark>
    <rect x="12" y="104" width={x(0) - 12} height="34" fill={tone.frame} fillOpacity=".12" stroke={tone.frame} strokeDasharray="4 3" /><rect x={x(0)} y="104" width={x(120) - x(0)} height="34" fill={tone.proof} fillOpacity=".25" stroke={tone.proof} strokeWidth="1.8" /><rect x={x(120)} y="104" width={388 - x(120)} height="34" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="1.8" />
    <Mark x={(12 + x(0)) / 2} y={126} halo="none">outside</Mark><Mark x={x(60)} y={126} halo="none">must say true</Mark><Mark x={(x(120) + 388) / 2} y={126} halo="none">must say false</Mark>
    <Mark x={x(0)} y={94} anchor="start" color={tone.work}>assume: age is 0 or more →</Mark>{[0, 60, 120, 180].map(age => <Note key={age} x={x(age)} y={158} mono>{age}</Note>)}<Mark x={x(100)} y={180} color={tone.change}>require: true exactly up to 120 s</Mark>
  </>;
}

function ThreadAcrossTools() {
  return <>
    {[[12, 'requirements', 'SW-01 rev 3', tone.change], [142, 'source', 'rev 17', tone.work], [272, 'results', 'T-01 on C17', tone.proof]].map(([x, tool, value, color]) => <g key={tool}><rect x={x} y="30" width="116" height="76" rx="9" fill="none" stroke={c.muted} strokeDasharray="5 4" strokeWidth="1.6" /><Note x={x + 58} y={20}>{tool}</Note><Page x={x + 6} y={48} w={104} h={36} color={color} lines={[value]} /></g>)}
    <Link x1={124} y1={66} x2={146} y2={66} /><Link x1={254} y1={66} x2={276} y2={66} /><Mark x={200} y={130} color={tone.proof}>links name an ID and a version</Mark>
    <Rule y={144} /><Cell x={18} y={160} w={104} h={34} color={tone.change} strong>rev 4</Cell><Cell x={278} y={160} w={104} h={34} color={tone.fault}>says rev 3</Cell><Link x1={126} y1={177} x2={274} y2={177} broken /><Mark x={200} y={216} color={tone.fault}>changed in one tool only</Mark>
  </>;
}

export default {
  'req-quality-metrics-reviews': [176, EightOfForty],
  'planned-and-passed': [172, PlannedAndPassed],
  'shared-cause': [228, SharedCause],
  'req-agile-regulated-workflows': [176, WhenToCommit],
  'note-and-approved': [182, NoteAndApproved],
  'prototype-and-gate': [158, PrototypeAndGate],
  'three-reaches': [216, ThreeReaches],
  'req-testing-ci-cd-evidence': [206, SameCandidate],
  'exactly-one-twenty': [200, ExactlyOneTwenty],
  'green-by-mistake': [190, GreenByMistake],
  'named-links': [246, NamedLinks],
  'req-mbse-sysmlv2-integration': [190, RuleInModel],
  'thread-across-tools': [226, ThreadAcrossTools],
};
