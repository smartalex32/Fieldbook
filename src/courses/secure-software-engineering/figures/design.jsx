import React from 'react';
import { Arrow, c, Cross, Device, Label } from '../../../components/lab/SystemFigure.jsx';
import {
  Barrier, Cell, Disc, Divider, Eye, Head, Intruder, Lines, Note, Page, Person, Rule, tone, Verdict,
} from '../../../components/lab/SecurityFigure.jsx';

/** River gauge with a painted scale. The level is in metres. */
function Gauge({ x, y, level, colour = tone.sealed, name }) {
  const top = value => y + 78 - value * 13;
  return <g>
    <path d={`M${x - 26} ${top(level)}q6.5 -5 13 0t13 0t13 0t13 0V${y + 88}H${x - 26}Z`} fill={colour} fillOpacity=".25" stroke={colour} strokeWidth="1.6" />
    <rect x={x - 5} y={y} width="10" height="88" fill={c.plot} stroke={c.axis} strokeWidth="1.6" />
    {[0, 1, 2, 3, 4, 5].map(value => <path key={value} d={`M${x - 5} ${top(value)}h6`} stroke={c.muted} strokeWidth="1.6" />)}
    <path d={`M${x + 5} ${top(level)}h16`} stroke={colour} strokeWidth="2.4" /><Label x={x + 26} y={top(level) - 5} anchor="start" size={13} mono>{level} m</Label>
    {name && <Note x={x} y={y + 106}>{name}</Note>}
  </g>;
}

function WrongLevel() {
  return <>
    <Head x={90} y={18} anchor="middle">At the river</Head><Head x={300} y={18} anchor="middle">On the dashboard</Head>
    <Gauge x={50} y={34} level={5} name="North" /><Gauge x={134} y={34} level={2} name="South" />
    <Arrow x1={184} y1={86} x2={222} y2={86} color={tone.bad} />
    <Cell x={232} y={44} w={150} h={34} tone={tone.bad} strong>North 2 m</Cell><Cell x={232} y={92} w={150} h={34} tone={tone.open}>South 2 m</Cell>
    <Note x={307} y={148} tone={tone.bad}>nobody drives to North</Note>
    <Note x={200} y={174}>The number was changed. The harm is at the river.</Note>
  </>;
}

function WhoKnowsWhat() {
  return <>
    {[[66, 'laptop', 'Browser', tone.open, ['what the', 'user typed']], [200, 'server', 'Application', tone.sealed, ['who is signed in,', 'the rules']], [334, 'database', 'Storage', tone.sealed, ['who owns', 'each reading']]].map(([x, kind, name, colour, knows]) => <g key={name}><Device kind={kind} x={x} y={36} tone={colour} label={name} size={13} /><Lines x={x} y={96} lines={knows} tone={c.ink} /></g>)}
    <Arrow x1={96} y1={36} x2={168} y2={36} color={tone.open} /><Arrow x1={232} y1={36} x2={304} y2={36} />
    {[133, 267].map(x => <path key={x} d={`M${x} 10V126`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 5" />)}
    <Note x={200} y={148} tone={tone.limit}>At each dashed line, trust changes.</Note>
  </>;
}

function ThreeLosses() {
  return <>
    {[[70, 'Confidentiality'], [200, 'Integrity'], [330, 'Availability']].map(([x, name]) => <Head key={name} x={x} y={18} anchor="middle">{name}</Head>)}
    <Divider x={134} y2={150} /><Divider x={266} y2={150} />
    <Cell x={14} y={40} w={64} h={30} mono>5.1 m</Cell><Eye x={106} y={55} tone={tone.bad} /><Lines x={70} y={106} lines={['South reads', 'North’s value']} />
    <Cell x={148} y={40} w={46} h={30} mono>5.1</Cell><Arrow x1={196} y1={55} x2={212} y2={55} color={tone.bad} /><Cell x={214} y={40} w={46} h={30} mono tone={tone.bad} strong>2.1</Cell><Lines x={200} y={106} lines={['someone changes', 'the value']} />
    <Cell x={286} y={40} w={88} h={30} tone={tone.idle} dash="4 3">no answer</Cell><Lines x={330} y={106} lines={['the value is there,', 'but out of reach']} />
  </>;
}

function VisibleCases() {
  const row = (y, station, ok) => <g>
    <Person x={28} y={y + 18} label="viewer" /><Cell x={56} y={y + 4} w={112} h={28} tone={tone.open}>{station} reading?</Cell><Arrow x1={170} y1={y + 18} x2={202} y2={y + 18} color={tone.open} />
    <Barrier x={216} y={y + 18} open={ok} h={38} /><Arrow x1={230} y1={y + 18} x2={262} y2={y + 18} color={ok ? tone.good : tone.idle} dashed={ok ? undefined : '4 3'} />
    <Cell x={268} y={y + 4} w={84} h={28} tone={ok ? tone.good : tone.idle} dash={ok ? undefined : '4 3'} mono={ok}>{ok ? '5.1 m' : 'nothing'}</Cell><Verdict x={376} y={y + 18} r={11} ok />
  </g>;
  return <>
    {row(14, 'North', true)}<Rule y={76} />{row(90, 'South', false)}
    <Note x={200} y={158}>Both are correct. The second gives nothing away.</Note>
  </>;
}

function BehaviourAndOwner() {
  return <>
    <Page x={8} y={10} w={210} h={104} tone={tone.good} title="Test of 7 December" lines={['North reads North: 5.1 m', 'North reads South: nothing', 'rules offline: nothing']} />
    {[0, 1, 2].map(row => <Verdict key={row} x={200} y={42 + row * 17} r={7} ok />)}
    <Page x={240} y={10} w={152} h={104} tone={tone.sealed} title="Rule CW-01" lines={['owner: API team', 'version: R42', 'next look: March']} />
    <Note x={113} y={136}>how it behaves</Note><Note x={316} y={136}>who looks after it</Note>
  </>;
}

function DataFlow() {
  return <>
    {[[64, 'you control little here', 'browser zone'], [200, '', 'application zone'], [340, '', 'data zone']].map(([x, , name]) => <Note key={name} x={x} y={18}>{name}</Note>)}
    <path d="M132 26V146M272 26V146" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 5" />
    <Person x={48} y={76} tone={tone.open} label="viewer" />
    <circle cx="202" cy="80" r="33" fill={tone.sealed} fillOpacity=".12" stroke={tone.sealed} strokeWidth="2" /><Label x={202} y={78} size={13} halo="none">readings</Label><Label x={202} y={93} size={13} halo="none">service</Label>
    <path d="M304 62H384M304 100H384" stroke={tone.sealed} strokeWidth="2.4" /><Label x={344} y={86} size={13}>readings</Label>
    <Arrow x1={78} y1={66} x2={168} y2={66} color={tone.open} /><Arrow x1={168} y1={94} x2={78} y2={94} color={tone.good} />
    <Arrow x1={237} y1={72} x2={300} y2={72} /><Arrow x1={300} y1={90} x2={237} y2={90} />
    <Note x={102} y={58} tone={tone.open}>ID 14?</Note><Note x={112} y={112} tone={tone.good}>5.1 m</Note>
    <Note x={200} y={172}>Circle: decides. Two lines: store. Dashed: trust boundary.</Note>
  </>;
}

function EntryPoints() {
  const doors = [[70, 34, 'browser requests'], [330, 34, 'uploaded files'], [60, 84, 'queued jobs'], [340, 84, 'management tools'], [70, 134, 'stored text, read again'], [330, 134, 'packages in the build']];
  return <>
    <rect x="156" y="14" width="88" height="134" rx="6" fill={tone.sealed} fillOpacity=".12" stroke={tone.sealed} strokeWidth="2.2" /><Lines x={200} y={78} lines={['Cedar', 'Watch']} tone={c.ink} />
    {doors.map(([, y, name], index) => { const left = index % 2 === 0; return <g key={name}><Note x={left ? 6 : 394} y={y - 8} anchor={left ? 'start' : 'end'} tone={c.ink}>{name}</Note><Arrow x1={left ? 8 : 392} y1={y} x2={left ? 152 : 248} y2={y} color={tone.open} /><path d={`M${left ? 156 : 244} ${y - 9}v18`} stroke={c.plot} strokeWidth="5" /></g>; })}
    <Note x={200} y={172}>Six ways in. Only the first is on the screen.</Note>
  </>;
}

function OneArrow() {
  return <>
    <Device kind="database" x={34} y={64} label="Queue" size={13} /><Device kind="server" x={366} y={64} label="Worker" size={13} />
    <Arrow x1={64} y1={62} x2={332} y2={62} color={tone.open} width={3} /><Cell x={138} y={46} w={124} h={32} tone={tone.open} strong>export job 31</Cell>
    <Lines x={96} y={14} lines={['sent by?', 'the queue’s identity']} tone={c.ink} /><Lines x={300} y={14} lines={['claims?', 'North, approved']} tone={c.ink} />
    <Lines x={126} y={104} lines={['really allowed?', 'look up the job']} tone={tone.good} /><Lines x={278} y={104} lines={['cannot tell?', 'do nothing yet']} tone={tone.bad} />
  </>;
}

function StrideFlow() {
  const marks = [[50, 'S', 'false', 'user'], [118, 'T', 'changed', 'data'], [186, 'R', 'no', 'record'], [252, 'I', 'seen by', 'others'], [316, 'D', 'no', 'service'], [372, 'E', 'extra', 'rights']];
  return <>
    <Person x={50} y={34} tone={tone.open} /><Device kind="server" x={330} y={34} /><Arrow x1={76} y1={34} x2={302} y2={34} color={tone.open} /><Note x={190} y={26}>request</Note>
    {marks.map(([x, letter, ...lines]) => <g key={letter}><path d={`M${x} 60V74`} stroke={tone.bad} strokeWidth="1.6" /><Disc x={x} y={88} r={14} tone={tone.bad} strong>{letter}</Disc><Lines x={x} y={120} lines={lines} tone={c.ink} /></g>)}
    <Note x={200} y={164}>Six questions for one arrow. Repeat them for the next.</Note>
  </>;
}

function AttackTree() {
  const node = (x, y, w, text, colour, dash) => <Cell x={x - w / 2} y={y} w={w} h={30} tone={colour} dash={dash}>{text}</Cell>;
  return <>
    {node(200, 8, 170, 'private reading gets out', tone.bad)}
    <path d="M200 38V50M88 74V62H296V74" stroke={c.axis} strokeWidth="1.8" fill="none" /><Disc x={200} y={60} r={15} tone={tone.limit} strong>OR</Disc>
    {node(88, 76, 140, 'in the answer', tone.bad)}{node(296, 76, 140, 'through the log', tone.bad)}
    <path d="M296 106V118M222 142V130H352V142" stroke={c.axis} strokeWidth="1.8" fill="none" /><Disc x={296} y={128} r={17} tone={tone.limit} strong>AND</Disc>
    {node(222, 146, 122, 'value is written', tone.open)}{node(344, 146, 104, 'many can read', tone.open)}
    <Note x={8} y={140} anchor="start">one is enough at OR,</Note><Note x={8} y={157} anchor="start">all are needed at AND</Note>
  </>;
}

function TwoPeople() {
  const row = (y, second, ok) => <g><Person x={40} y={y} label="Morgan" /><Arrow x1={62} y1={y} x2={126} y2={y} color={tone.open} /><Note x={94} y={y - 9}>asks</Note><Page x={132} y={y - 22} w={84} h={44} tone={tone.sealed} lines={['North', 'export']} />
    <Arrow x1={302} y1={y} x2={222} y2={y} color={ok ? tone.good : tone.bad} /><Note x={262} y={y - 9}>approves</Note><Person x={326} y={y} label={second} tone={ok ? tone.sealed : tone.bad} /><Verdict x={372} y={y} ok={ok} /></g>;
  return <>{row(36, 'Riley', true)}<Rule y={78} />{row(114, 'Morgan', false)}</>;
}

function FailClosed() {
  const row = (y, name, open) => <g><Head y={y - 26}>{name}</Head><Person x={28} y={y + 6} tone={tone.open} /><Barrier x={150} y={y + 6} open={open} h={46} tone={open ? tone.bad : tone.good} /><Arrow x1={50} y1={y + 6} x2={open ? 206 : 132} y2={y + 6} color={open ? tone.bad : tone.open} />
    <Cell x={212} y={y - 9} w={72} h={30} tone={open ? tone.bad : tone.good} strong={open} mono>5.1 m</Cell><Device kind="server" x={350} y={y + 2} tone={tone.idle} muted scale={0.8} /><Cross x={350} y={y + 2} size={10} /><Note x={350} y={y + 40}>rules</Note><Note x={200} y={y + 46} tone={open ? tone.bad : tone.good}>{open ? 'private data goes to anyone' : 'nothing goes out until they are back'}</Note></g>;
  return <>{row(44, 'The rules are offline, and the door opens', true)}<Rule y={104} />{row(148, 'The rules are offline, and the door stays shut', false)}</>;
}

function InsideNotEnough() {
  return <>
    <rect x="8" y="10" width="384" height="116" rx="10" fill={tone.idle} fillOpacity=".06" stroke={tone.idle} strokeWidth="1.8" strokeDasharray="6 4" /><Note x={18} y={28} anchor="start">inside the company network</Note>
    <Device kind="server" x={44} y={74} label="Worker" size={13} /><Device kind="database" x={350} y={74} label="Exports" size={13} />
    <Arrow x1={72} y1={72} x2={316} y2={72} color={tone.open} />
    {[[122, 'who?'], [196, 'approved?'], [272, 'North?']].map(([x, name]) => <g key={name}><Barrier x={x} y={72} h={38} /><Note x={x} y={112} tone={c.ink}>{name}</Note></g>)}
    <Intruder x={360} y={160} /><Lines x={334} y={156} anchor="end" lines={['Someone else can be inside too,', 'so being inside answers nothing.']} />
  </>;
}

export default {
  'wrong-level': [186, WrongLevel],
  'who-knows-what': [160, WhoKnowsWhat],
  'three-losses': [160, ThreeLosses],
  'security-requirements': [170, VisibleCases],
  'behaviour-and-owner': [148, BehaviourAndOwner],
  'data-flow-boundaries': [184, DataFlow],
  'entry-points': [184, EntryPoints],
  'one-arrow': [132, OneArrow],
  'threats-and-design': [176, StrideFlow],
  'attack-tree': [186, AttackTree],
  'two-people': [152, TwoPeople],
  'fail-closed': [204, FailClosed],
  'inside-is-not-enough': [184, InsideNotEnough],
};
