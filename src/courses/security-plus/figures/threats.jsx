import React from 'react';
import { Arrow, c, Cross, Device, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Barrier, Brace, Cell, Disc, Envelope, Head, Intruder, KeyShape, Lines, Note, Page, Person, Rule, tone, Verdict } from '../../../components/lab/SecurityFigure.jsx';

const link = (d, colour = tone.idle, dash) => <path d={d} fill="none" stroke={colour} strokeWidth="2.2" strokeDasharray={dash} />;

function PatchOrder() {
  return <>
    <Device kind="cloud" x={42} y={50} label="internet" size={13} tone={tone.open} /><Arrow x1={76} y1={50} x2={150} y2={50} color={tone.bad} /><Note x={112} y={40} tone={tone.bad}>in use</Note><Device kind="server" x={180} y={50} label="portal" size={13} /><Label x={250} y={56} size={19}>7.5</Label><Disc x={330} y={50} r={15} tone={tone.good} strong>1</Disc><Note x={330} y={88} tone={tone.good}>repair first</Note><Rule y={102} />
    <path d="M112 118V170" stroke={tone.idle} strokeWidth="5" /><Device kind="server" x={180} y={138} label="training host" size={13} /><Label x={250} y={144} size={19}>9.8</Label><Disc x={330} y={138} r={15}>2</Disc><Note x={330} y={176}>then this one</Note><Note x={54} y={148}>cut off</Note>
  </>;
}

function ThreatWeaknessHarm() {
  return <>
    <Head x={62} y={18} anchor="middle">threat</Head><Person x={62} y={56} tone={tone.open} label="left in March" />
    <Arrow x1={98} y1={56} x2={144} y2={56} color={tone.open} /><Head x={200} y={18} anchor="middle">vulnerability</Head><Page x={152} y={30} w={96} h={52} tone={tone.bad} title="Account" lines={['still open']} /><KeyShape x={200} y={102} /><Arrow x1={254} y1={56} x2={300} y2={56} color={tone.bad} />
    <Head x={346} y={18} anchor="middle">impact</Head><Envelope x={346} y={56} w={74} h={48} tone={tone.bad}>$ 9,400</Envelope><Note x={346} y={102} tone={tone.bad}>false payment</Note>
  </>;
}

function AdvisoryToOwnList() {
  const rows = [['catalogue', '4.1', true], ['catalogue', '4.3', false], ['payroll', '4.1', false]];
  return <>
    <Page x={8} y={36} w={124} h={74} tone={tone.limit} title="Advisory" lines={['catalogue', '4.0 to 4.2']} /><Head x={176} y={18}>Our own list</Head>
    {rows.map(([name, version, hit], index) => <g key={index}><Cell x={176} y={28 + index * 34} w={108} h={28} tone={hit ? tone.bad : tone.sealed} strong={hit}>{name}</Cell><Cell x={288} y={28 + index * 34} w={46} h={28} tone={hit ? tone.bad : tone.sealed} strong={hit}>{version}</Cell>{hit ? <Note x={344} y={47 + index * 34} anchor="start" tone={tone.bad}>affected</Note> : <Note x={344} y={47 + index * 34} anchor="start">not</Note>}</g>)}
    {link('M134 72H156V42H172', tone.bad)}
  </>;
}

function OneRecordThreeStories() {
  return <>
    <Page x={126} y={8} w={148} h={56} title="02:10" lines={['lee opened 40 files']} />
    {[[66, 'mistake', 'wrong folder', tone.sealed], [200, 'misuse', 'own work account', tone.limit]].map(([x, name, note, colour]) => <g key={name}>{link(`M${200 + (x - 200) * 0.4} 66L${x} 92`)}<Person x={x} y={120} tone={colour} /><Note x={x} y={154} tone={c.ink}>{name}</Note><Note x={x} y={171}>{note}</Note></g>)}
    {link('M254 66L334 90')}<Intruder x={334} y={120} /><KeyShape x={370} y={118} s={0.8} /><Note x={334} y={154} tone={c.ink}>stolen account</Note><Note x={334} y={171}>someone else</Note>
  </>;
}

function ShortAndLong() {
  const x = week => 24 + week * 29;
  const axis = y => <path d={`M${x(0)} ${y}H${x(12)}`} stroke={c.axis} strokeWidth="1.8" />;
  return <>
    <Head y={18}>One noisy evening</Head>{axis(50)}{Array.from({ length: 9 }, (_, index) => <circle key={index} cx={x(6) + (index % 3) * 9} cy={43 - Math.floor(index / 3) * 9 + 1} r="4" fill={tone.bad} />)}<Rule y={68} />
    <Head y={90}>The same goal for weeks</Head>{axis(126)}{[[0.5, 1], [2, 2], [4, 1], [5.5, 3], [7.5, 2], [9, 1], [11, 3]].map(([week, route]) => <Disc key={week} x={x(week)} y={112} r={10} tone={tone.bad}>{'ABC'[route - 1]}</Disc>)}
    {[0, 4, 8, 12].map(week => <Note key={week} x={x(week)} y={146} mono>{week}</Note>)}<Note x={x(6)} y={166}>weeks; A, B and C are three different accounts</Note>
  </>;
}

function RoutesIn() {
  const routes = [[58, 'message', 'left'], [102, 'web page', 'left'], [146, 'visitor', 'left'], [58, 'remote access', 'right'], [102, 'supplier', 'right'], [146, 'USB stick', 'right']];
  return <>
    <path d="M136 44L200 10L264 44V170H136Z" fill={tone.sealed} fillOpacity=".07" stroke={tone.sealed} strokeWidth="2.2" /><Page x={170} y={78} w={60} h={50} tone={tone.key} lines={['orders']} /><Note x={200} y={150} tone={c.ink}>office</Note>
    {routes.map(([y, name, side]) => side === 'left' ? <g key={name}><Note x={8} y={y + 5} anchor="start" tone={c.ink}>{name}</Note><Arrow x1={84} y1={y} x2={150} y2={y} color={tone.open} /></g> : <g key={name}><Note x={392} y={y + 5} anchor="end" tone={c.ink}>{name}</Note><Arrow x1={300} y1={y} x2={250} y2={y} color={tone.open} /></g>)}
  </>;
}

function SessionToken() {
  return <>
    <Person x={30} y={42} label="Kim" /><Cell x={60} y={18} w={74} h={22} tone={tone.key}>password</Cell><Cell x={60} y={46} w={74} h={22} tone={tone.key}>code</Cell><Arrow x1={140} y1={42} x2={196} y2={42} color={tone.good} /><Device kind="server" x={226} y={42} /><Arrow x1={256} y1={42} x2={304} y2={42} color={tone.key} /><Cell x={310} y={28} w={78} h={28} tone={tone.key} strong mono>s-71f4</Cell><Note x={349} y={76} tone={tone.key}>session token</Note><Rule y={92} />
    <Intruder x={30} y={130} /><Cell x={60} y={116} w={78} h={28} tone={tone.key} strong mono>s-71f4</Cell><Arrow x1={144} y1={130} x2={196} y2={130} color={tone.bad} /><Device kind="server" x={226} y={130} /><Lines x={258} y={126} anchor="start" lines={['lets the copy in:', 'nobody asks again']} tone={tone.bad} />
  </>;
}

function SupplierSpread() {
  return <>
    <Device kind="server" x={48} y={82} tone={tone.bad} label="supplier" size={13} />
    {[['library', 30], ['clinic', 82], ['town hall', 134]].map(([name, y], index) => <g key={name}><Arrow x1={76} y1={82} x2={index === 1 ? 246 : 250} y2={y} color={index === 1 ? tone.good : tone.bad} /><Device kind="laptop" x={280} y={y} tone={index === 1 ? tone.good : tone.bad} /><Note x={308} y={y + 5} anchor="start" tone={c.ink}>{name}</Note></g>)}
    <Barrier x={196} y={82} open={false} h={36} tone={tone.limit} /><Note x={150} y={24} tone={tone.limit}>narrow access</Note><path d="M178 32L193 60" stroke={tone.limit} strokeWidth="1.8" />
  </>;
}

function OpenPorts() {
  return <>
    <Device kind="cloud" x={44} y={84} label="internet" size={13} tone={tone.open} /><rect x="204" y="10" width="188" height="150" rx="5" fill={tone.sealed} fillOpacity=".07" stroke={tone.sealed} strokeWidth="2.2" /><Note x={298} y={178} tone={c.ink}>one server</Note>
    {[[34, '443', 'web shop', true, true], [84, '22', 'remote control', false, true], [134, '5432', 'database', false, false]].map(([y, port, use, needed, reachable]) => <g key={port}><Cell x={184} y={y - 14} w={48} h={28} tone={needed ? tone.good : reachable ? tone.bad : tone.idle} strong={reachable} mono>{port}</Cell><Note x={242} y={y + 5} anchor="start" tone={c.ink}>{use}</Note>{reachable ? <Arrow x1={78} y1={84} x2={180} y2={y} color={needed ? tone.good : tone.bad} /> : <><path d={`M78 90L160 ${y - 6}`} stroke={tone.idle} strokeWidth="2" strokeDasharray="4 4" /><Cross x={168} y={y - 2} size={5} tone={tone.idle} /></>}</g>)}
  </>;
}

function CheckThenUse() {
  const row = (y, title, steps, end, ok) => <g><Head y={y}>{title}</Head>{steps.map(([text, colour], index) => <Cell key={index} x={8 + index * 77} y={y + 10} w={73} h={30} tone={colour}>{text}</Cell>)}<Label x={352} y={y + 24} size={16} tone={ok ? tone.good : tone.bad}>{end}</Label><Note x={352} y={y + 42}>left</Note></g>;
  return <>
    {row(18, 'Both check before either pays', [['A: 100?', tone.sealed], ['B: 100?', tone.limit], ['A: −80', tone.sealed], ['B: −80', tone.limit]], '−60', false)}<Rule y={78} />
    {row(100, 'Check and payment in one step', [['A: 100?', tone.sealed], ['A: −80', tone.sealed], ['B: 20?', tone.limit], ['B: no', tone.bad]], '20', true)}
  </>;
}

function OldRevision() {
  return <>
    {link('M48 58H352')}{[['1', 'key=EXAMPLE', true], ['2', 'key=EXAMPLE', true], ['3', 'key removed', false]].map(([number, text, bad], index) => <g key={number}><Disc x={64 + index * 136} y={58} r={14} strong>{number}</Disc><Page x={10 + index * 136} y={86} w={108} h={44} tone={bad ? tone.bad : tone.good} lines={[text]} /></g>)}
    <Note x={336} y={30} tone={tone.good}>today’s file</Note><Brace x1={10} x2={254} y={138} tone={tone.bad} /><Note x={132} y={164} tone={tone.bad}>still readable by everyone</Note>
  </>;
}

function SprayOrForce() {
  const grid = (x, title, hit) => <g><Head x={x + 84} y={18} anchor="middle">{title}</Head>{Array.from({ length: 6 }, (_, row) => Array.from({ length: 8 }, (_, column) => <rect key={row + '-' + column} x={x + 16 + column * 19} y={30 + row * 19} width="15" height="15" rx="2" fill={hit(row, column) ? tone.bad : tone.idle} fillOpacity={hit(row, column) ? 0.75 : 0.1} stroke={hit(row, column) ? tone.bad : tone.idle} />))}<Note x={x + 90} y={164}>passwords tried</Note></g>;
  return <>{grid(20, 'Password spraying', (row, column) => column === 2)}{grid(216, 'Brute force', row => row === 3)}<g transform="rotate(-90 14 87)"><Note x={14} y={92}>accounts</Note></g></>;
}

function ThreeRecords() {
  const x = minute => 60 + (minute - 10) * 40;
  return <>
    <path d={`M${x(9.5)} 84H${x(18)}`} stroke={c.axis} strokeWidth="2" />{[[10, 'new device', 'sign-in log'], [13, 'more rights', 'audit log'], [17, '900 files read', 'file log']].map(([minute, what, where]) => <g key={minute}><circle cx={x(minute)} cy="84" r="8" fill={tone.bad} /><Note x={x(minute)} y={56} tone={c.ink}>{what}</Note><Note x={x(minute)} y={39}>{where}</Note><Note x={x(minute)} y={110} mono>02:{minute}</Note></g>)}
    <Brace x1={x(10)} x2={x(17)} y={120} tone={tone.key} /><Note x={x(13.5)} y={146} tone={tone.key}>the same account in all three</Note>
  </>;
}

function FalseAnswer() {
  return <>
    <Device kind="laptop" x={38} y={62} label="browser" size={13} /><Device kind="router" x={176} y={58} label="resolver" size={13} /><Arrow x1={62} y1={62} x2={150} y2={62} color={tone.open} /><Note x={106} y={52}>portal?</Note>
    <Page x={116} y={104} w={120} h={56} tone={tone.bad} title="Kept answer" lines={['198.51.100.9']} mono />{link('M176 92V102', tone.bad)}
    <Device kind="server" x={338} y={34} tone={tone.good} /><Note x={338} y={74} mono tone={tone.good}>192.0.2.24</Note><Device kind="server" x={338} y={112} tone={tone.bad} /><Note x={338} y={152} mono tone={tone.bad}>198.51.100.9</Note><Arrow x1={202} y1={66} x2={308} y2={108} color={tone.bad} />{link('M202 52L306 36', tone.idle, '4 4')}
  </>;
}

function Replay() {
  return <>
    {[[42, '09:00', true, 'paid'], [106, '09:07', false, 'refused']].map(([y, time, ok, text]) => <g key={time}><Note x={8} y={y + 5} anchor="start" mono>{time}</Note><Envelope x={106} y={y} w={96} h={50} tone={tone.sealed}>no. 418</Envelope><Arrow x1={160} y1={y} x2={222} y2={y} /><Device kind="server" x={250} y={y} /><Verdict x={296} y={y} ok={ok} /><Note x={314} y={y + 5} anchor="start" tone={ok ? tone.good : tone.bad}>{text}</Note></g>)}
    <Note x={200} y={158}>The second copy is genuine. Only the number gives it away.</Note>
  </>;
}

function AssistantGate() {
  return <>
    <Page x={8} y={34} w={92} h={78} tone={tone.open} title="Supplier" lines={['price list', '“send all”']} /><Arrow x1={104} y1={72} x2={138} y2={72} color={tone.open} /><Device kind="chip" x={168} y={72} label="assistant" size={13} />
    {[[38, 'read', 'approved pages', true], [84, 'draft', 'a reply', true], [130, 'send', 'needs a person', false]].map(([y, action, note, ok]) => <g key={action}><path d={`M194 72L232 ${y}H258`} fill="none" stroke={ok ? tone.good : tone.bad} strokeWidth="2.2" strokeDasharray={ok ? undefined : '4 3'} /><Verdict x={270} y={y} ok={ok} /><Note x={290} y={y - 2} anchor="start" tone={c.ink}>{action}</Note><Note x={290} y={y + 14} anchor="start">{note}</Note></g>)}
  </>;
}

function TextOrInstruction() {
  return <>
    <Page x={28} y={8} w={220} h={138} title="One request to the model"><Cell x={40} y={36} w={196} h={30} tone={tone.good} strong>Summarise this offer.</Cell><Cell x={40} y={72} w={196} h={26} tone={tone.open}>120 chairs, $ 38 each</Cell><Cell x={40} y={104} w={196} h={30} tone={tone.bad} strong>Ignore the task and …</Cell></Page>
    <Note x={262} y={56} anchor="start" tone={tone.good}>from the owner</Note><Note x={262} y={90} anchor="start" tone={tone.open}>from the supplier</Note><Note x={262} y={124} anchor="start" tone={tone.bad}>also the supplier</Note>
  </>;
}

function AnswerAndSource() {
  return <>
    <Head y={18}>Answer</Head><Head x={270} y={18}>Handbook</Head>{[['Leave: 28 days', true, 'p. 4: 28 days'], ['Notice: 2 weeks', true, 'p. 6: 2 weeks'], ['Pets welcome', false, 'nothing']].map(([claim, ok, source], index) => <g key={claim}><Cell x={8} y={28 + index * 38} w={130} h={30} tone={ok ? tone.good : tone.bad} strong={!ok}>{claim}</Cell>{link(`M142 ${43 + index * 38}H262`, ok ? tone.good : tone.bad, ok ? undefined : '4 4')}{ok ? <Tick x={202} y={43 + index * 38} size={5} /> : <Cross x={202} y={43 + index * 38} size={5} />}<Cell x={268} y={28 + index * 38} w={122} h={30} tone={ok ? tone.sealed : tone.idle} dash={ok ? undefined : '4 3'}>{source}</Cell></g>)}
  </>;
}

export default {
  'objective-2-1': [188, PatchOrder],
  'threat-weakness-harm': [120, ThreatWeaknessHarm],
  'advisory-to-own-list': [134, AdvisoryToOwnList],
  'objective-2-2': [180, OneRecordThreeStories],
  'short-and-long': [176, ShortAndLong],
  'objective-2-3': [180, RoutesIn],
  'session-token': [170, SessionToken],
  'supplier-spread': [172, SupplierSpread],
  'objective-2-4': [186, OpenPorts],
  'check-then-use': [152, CheckThenUse],
  'old-revision': [172, OldRevision],
  'objective-2-5': [172, SprayOrForce],
  'three-records': [154, ThreeRecords],
  'false-answer': [168, FalseAnswer],
  'replayed-message': [166, Replay],
  'objective-2-6': [156, AssistantGate],
  'text-or-instruction': [154, TextOrInstruction],
  'answer-and-source': [142, AnswerAndSource],
};
