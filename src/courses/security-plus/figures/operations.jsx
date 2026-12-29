import React from 'react';
import { Arrow, c, Device, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Disc, Divider, Envelope, Head, Intruder, KeyShape, Lines, Note, Page, Person, Rule, tone, Verdict } from '../../../components/lab/SecurityFigure.jsx';

const link = (d, colour = tone.idle, dash) => <path d={d} fill="none" stroke={colour} strokeWidth="2.2" strokeDasharray={dash} />;

function Segments() {
  return <>
    {[[8, 'cameras', 'sensor'], [146, 'office', 'laptop'], [284, 'payroll', 'database']].map(([x, name, kind], index) => <g key={name}><rect x={x} y="34" width="108" height="84" rx="6" fill={tone.sealed} fillOpacity=".06" stroke={tone.sealed} strokeWidth="1.8" /><Head x={x + 54} y={24} anchor="middle">{name}</Head><Device kind={kind} x={x + (index === 2 ? 54 : 32)} y={76} tone={index ? tone.sealed : tone.bad} />{index < 2 && <Device kind={kind} x={x + 78} y={76} tone={index ? tone.sealed : tone.idle} />}</g>)}
    <path d="M52 100V142H200" fill="none" stroke={tone.bad} strokeWidth="2.2" strokeDasharray="5 4" /><Verdict x={212} y={142} ok={false} r={9} /><Note x={228} y={147} anchor="start" tone={tone.bad}>stays with the cameras</Note><Arrow x1={256} y1={62} x2={282} y2={62} color={tone.good} />
  </>;
}

function RuleList() {
  const rules = [['1', 'office', '443', 'allow'], ['2', 'any', '22', 'deny'], ['3', 'admin', '22', 'allow'], ['4', 'any', 'any', 'deny']];
  return <>
    <Envelope x={52} y={72} w={76} h={46} tone={tone.open}>port 22</Envelope><Note x={52} y={116} tone={c.ink}>from admin</Note><Arrow x1={94} y1={72} x2={122} y2={72} color={tone.open} />
    {rules.map(([number, from, port, action], index) => { const y = 12 + index * 33; const hit = index === 1; return <g key={number}><Note x={138} y={y + 19} mono>{number}</Note><Cell x={150} y={y} w={70} h={27} tone={hit ? tone.bad : tone.sealed} strong={hit}>{from}</Cell><Cell x={224} y={y} w={48} h={27} tone={hit ? tone.bad : tone.sealed} strong={hit}>{port}</Cell><Cell x={276} y={y} w={54} h={27} tone={action === 'allow' ? tone.good : tone.bad} strong={hit}>{action}</Cell>{index === 0 && <Note x={338} y={y + 18} anchor="start">no match</Note>}{hit && <Note x={338} y={y + 18} anchor="start" tone={tone.bad}>fits</Note>}{index === 2 && <Note x={338} y={y + 18} anchor="start">not read</Note>}</g>; })}
  </>;
}

function Decoy() {
  return <>
    {[['kim', 'work'], ['lee', 'work'], ['old-admin', 'nobody']].map(([name, use], index) => <g key={name}><Cell x={8} y={14 + index * 38} w={104} h={30} tone={index === 2 ? tone.limit : tone.sealed} strong={index === 2}>{name}</Cell><Note x={122} y={34 + index * 38} anchor="start">{index === 2 ? 'used by nobody' : 'used for work'}</Note></g>)}
    <Intruder x={262} y={104} /><Arrow x1={244} y1={122} x2={118} y2={120} color={tone.bad} /><path d="M278 96C300 60 310 54 330 50" fill="none" stroke={tone.limit} strokeWidth="2.2" strokeDasharray="5 4" /><Page x={308} y={16} w={84} h={50} tone={tone.bad} title="Alert" lines={['old-admin']} />
  </>;
}

function SenderCheck() {
  const row = (y, from, signed, ok) => <g><Envelope x={62} y={y + 26} w={104} h={58} tone={ok ? tone.sealed : tone.bad} /><Note x={128} y={y + 16} anchor="start">shown</Note><Cell x={176} y={y} w={136} h={24} tone={tone.open}>{from}</Cell><Note x={128} y={y + 46} anchor="start">signed</Note><Cell x={176} y={y + 30} w={136} h={24} tone={tone.key}>{signed}</Cell><Verdict x={354} y={y + 20} ok={ok} /><Note x={354} y={y + 48} tone={ok ? tone.good : tone.bad}>{ok ? 'same' : 'different'}</Note></g>;
  return <>{row(14, 'bank.example', 'bank.example', true)}<Rule y={84} />{row(98, 'bank.example', 'mailer.example', false)}</>;
}

function LaptopLife() {
  const x = year => 40 + year * 80;
  return <>
    <path d={`M${x(0)} 82H${x(4)}`} stroke={tone.sealed} strokeWidth="5" />{[[0, 'bought', 'LT-0417'], [0.5, 'Kim', 'signed for'], [2.4, 'Lee', 'signed for'], [4, 'wiped', 'proof kept']].map(([year, name, note], index) => <g key={name}><Disc x={x(year)} y={82} r={10} tone={index === 3 ? tone.idle : index ? tone.key : tone.good} strong /><Note x={x(year)} y={index === 1 ? 118 : 46} anchor={index === 0 ? 'middle' : 'middle'} tone={c.ink}>{name}</Note><Note x={x(year)} y={index === 1 ? 135 : 62} mono={index === 0}>{note}</Note></g>)}
    {[0, 1, 2, 3, 4].map(year => <Note key={year} x={x(year)} y={year === 0 || year > 1 ? 118 : 166} mono>{year === 1 ? '' : year}</Note>)}<Note x={x(3)} y={136}>years</Note>
  </>;
}

function ListAgainstNetwork() {
  const rows = [['LT-0417', 'LT-0417', 'match', tone.good], ['LT-0982', null, 'not seen', tone.limit], [null, 'cam-?', 'unknown', tone.bad]];
  return <>
    <Head x={62} y={18} anchor="middle">in the list</Head><Head x={210} y={18} anchor="middle">on the network</Head>{rows.map(([left, right, result, colour], index) => { const y = 30 + index * 40; return <g key={result}><Cell x={12} y={y} w={100} h={30} tone={left ? colour : tone.idle} dash={left ? undefined : '4 3'} mono>{left ?? ' '}</Cell>{link(`M116 ${y + 15}H156`, colour, left && right ? undefined : '4 4')}<Cell x={160} y={y} w={100} h={30} tone={right ? colour : tone.idle} dash={right ? undefined : '4 3'} mono>{right ?? ' '}</Cell><Note x={274} y={y + 20} anchor="start" tone={colour}>{result}</Note></g>; })}
  </>;
}

function KeepThenWipe() {
  return <>
    {[['1', 'copy'], ['2', 'read it back'], ['3', 'wipe'], ['4', 'proof']].map(([number, name], index) => <g key={number}><Disc x={50 + index * 100} y={20} r={11} tone={tone.limit}>{number}</Disc><Note x={50 + index * 100} y={116} tone={c.ink}>{name}</Note></g>)}
    <Device kind="database" x={28} y={72} /><Arrow x1={46} y1={72} x2={62} y2={72} color={tone.good} /><Device kind="database" x={80} y={72} tone={tone.good} /><Page x={122} y={48} w={56} h={46} tone={tone.good} lines={['2019']} /><Verdict x={176} y={92} ok r={9} /><Device kind="database" x={250} y={72} tone={tone.idle} /><path d="M232 90L268 54" stroke={tone.bad} strokeWidth="2.6" /><Page x={318} y={48} w={66} h={46} lines={['disk 7']} /><Tick x={370} y={82} size={5} />
  </>;
}

function RepairProof() {
  const row = (y, name, note, before, after, ok) => <g><Device kind="server" x={32} y={y + 18} /><Note x={62} y={y + 23} anchor="start" tone={c.ink}>{name}</Note><Cell x={88} y={y + 4} w={56} h={28} tone={tone.bad}>{before}</Cell><Arrow x1={150} y1={y + 18} x2={224} y2={y + 18} color={ok ? tone.good : tone.bad} dashed={ok ? undefined : '5 4'} /><Note x={186} y={y + 8} tone={ok ? tone.good : tone.bad}>{note}</Note><Cell x={230} y={y + 4} w={56} h={28} tone={ok ? tone.good : tone.bad} strong>{after}</Cell><Verdict x={308} y={y + 18} ok={ok} /></g>;
  return <><Note x={116} y={16}>version</Note><Note x={258} y={16}>read again</Note>{row(26, 'A', 'installed', '4.1', '4.3', true)}{row(76, 'B', 'timed out', '4.1', '4.1', false)}<Page x={332} y={46} w={62} h={54} tone={tone.limit} title="Task" lines={['open']} /></>;
}

function ScanCoverage() {
  return <>{Array.from({ length: 10 }, (_, index) => { const missing = index === 3 || index === 8; const bad = index === 1 || index === 6; const x = 30 + (index % 5) * 80; const y = 34 + Math.floor(index / 5) * 60; return <g key={index}><Device kind="server" x={x} y={y} tone={missing ? tone.idle : bad ? tone.bad : tone.good} />{missing ? <Note x={x + 28} y={y + 5} tone={tone.limit}>?</Note> : <Verdict x={x + 28} y={y} ok={!bad} r={9} />}</g>; })}<Note x={8} y={146} anchor="start" tone={tone.good}>6 without a finding</Note><Note x={218} y={146} tone={tone.bad}>2 findings</Note><Note x={392} y={146} anchor="end" tone={tone.limit}>2 not reached</Note></>;
}

function AlertLine() {
  const x = score => 28 + score * 34;
  const bad = [5.2, 7.2, 8.1, 9.3];
  const fine = [0.6, 1.3, 1.9, 2.6, 3.1, 3.9, 5.6, 6.6, 7.6];
  return <>
    <rect x={x(6)} y="22" width={x(10) - x(6)} height="86" fill={tone.limit} fillOpacity=".1" /><Note x={x(8)} y={16} tone={tone.limit}>raises an alert</Note><path d={`M${x(6)} 22V108`} stroke={tone.limit} strokeWidth="2.6" />
    {bad.map(score => <circle key={score} cx={x(score)} cy="48" r="8" fill={tone.bad} />)}{fine.map(score => <circle key={score} cx={x(score)} cy="86" r="8" fill={tone.good} fillOpacity=".45" stroke={tone.good} strokeWidth="1.6" />)}
    <Note x={x(0) - 8} y={53} anchor="start" tone={tone.bad}>real incidents</Note><Note x={x(5.2)} y={34} tone={tone.bad}>missed</Note><path d={`M${x(0)} 108H${x(10)}`} stroke={c.axis} strokeWidth="1.8" /><Note x={x(3)} y={126}>harmless events: 2 of 9 flagged</Note>
    <Label x={104} y={154} size={14}>precision: 3 ÷ 5</Label><Label x={296} y={154} size={14}>recall: 3 ÷ 4</Label>
  </>;
}

function FlowOrPackets() {
  return <>
    <Device kind="laptop" x={34} y={42} /><Device kind="server" x={366} y={42} /><path d="M58 42H340" stroke={c.axis} strokeWidth="1.8" />{[0, 1, 2, 3, 4].map(index => <Envelope key={index} x={98 + index * 51} y={42} w={38} h={26} />)}<Rule y={78} />
    <Head y={100}>Flow record</Head><Page x={8} y={110} w={176} h={58} lines={['.17 to .8, port 443', '1.2 GB in 5 min']} /><Head x={212} y={100}>Packet capture</Head><Page x={212} y={110} w={180} h={58} tone={tone.key} lines={['every packet, in order', 'contents if not encrypted']} />
  </>;
}

function QuietSource() {
  const x = hour => 88 + hour * 23.8;
  return <>
    {['portal', 'firewall', 'payroll'].map((name, row) => { const y = 24 + row * 36; const gap = row === 1; return <g key={name}><Note x={8} y={y + 5} anchor="start" tone={c.ink}>{name}</Note><path d={`M${x(0)} ${y}H${x(gap ? 5 : 12)}`} stroke={c.axis} strokeWidth="1.4" />{Array.from({ length: 24 }, (_, index) => index / 2 + 0.25).filter(hour => !(gap && hour > 5)).map(hour => <path key={hour} d={`M${x(hour)} ${y - 8}V${y + 8}`} stroke={tone.sealed} strokeWidth="3" />)}{gap && <><rect x={x(5)} y={y - 11} width={x(12) - x(5)} height="22" fill={tone.bad} fillOpacity=".12" stroke={tone.bad} strokeDasharray="5 4" strokeWidth="1.8" /><Note x={x(8.5)} y={y + 5} tone={tone.bad}>no messages at all</Note></>}</g>; })}
    {[0, 6, 12].map(hour => <Note key={hour} x={x(hour)} y={134} mono>{String(hour).padStart(2, '0')}:00</Note>)}
  </>;
}

function RightsPileUp() {
  const steps = [['help desk', ['tickets']], ['accounts', ['tickets', 'invoices']], ['purchasing', ['tickets', 'invoices', 'orders']]];
  return <>{steps.map(([job, rights], index) => { const x = 70 + index * 130; return <g key={job}><Person x={x} y={30} label={job} />{rights.map((name, row) => { const current = row === index; return <Cell key={name} x={x - 44} y={74 + row * 32} w={88} h={27} tone={current ? tone.good : tone.bad} strong={current} dash={current ? undefined : '4 3'}>{name}</Cell>; })}{index < 2 && <Arrow x1={x + 40} y1={30} x2={x + 90} y2={30} />}</g>; })}<Note x={8} y={186} anchor="start" tone={tone.bad}>dashed: no longer needed</Note></>;
}

function PasskeyChallenge() {
  return <>
    <Device kind="laptop" x={52} y={64} /><KeyShape x={52} y={26} /><Note x={52} y={106} tone={tone.key}>key stays here</Note><Device kind="server" x={346} y={64} /><KeyShape x={346} y={24} hollow /><Note x={346} y={106} tone={c.ink}>public key</Note>
    <Arrow x1={316} y1={48} x2={84} y2={48} color={tone.limit} /><Cell x={150} y={35} w={100} h={26} tone={tone.limit}>sign 8c41</Cell><Arrow x1={84} y1={84} x2={316} y2={84} color={tone.good} /><Cell x={150} y={71} w={100} h={26} tone={tone.good} strong>8c41, signed</Cell><Note x={200} y={136}>There is no password that somebody could steal.</Note>
  </>;
}

function OneShift() {
  const x = hour => 96 + (hour - 6) * 20;
  return <>
    {[['always', 6, 20, 14, tone.bad], ['one shift', 8, 16, 8, tone.good]].map(([name, from, to, hours, colour], index) => <g key={name}><Note x={8} y={35 + index * 46} anchor="start" tone={c.ink}>{name}</Note><rect x={x(from)} y={18 + index * 46} width={(to - from) * 20} height="28" rx="3" fill={colour} fillOpacity=".22" stroke={colour} strokeWidth="2" /><rect x={x(10)} y={18 + index * 46} width="40" height="28" fill={tone.sealed} fillOpacity=".6" /></g>)}
    <Note x={x(16) + 6} y={83} anchor="start">then ends</Note><path d={`M${x(6)} 104H${x(20)}`} stroke={c.axis} strokeWidth="1.8" />{[6, 8, 12, 16, 20].map(hour => <Note key={hour} x={x(hour)} y={122} mono>{hour}</Note>)}<Note x={x(11)} y={142} tone={tone.sealed}>really used: 10 to 12</Note>
  </>;
}

function SameRequestTwice() {
  const row = (y, title, tickets, ok) => <g><Head y={y}>{title}</Head>{[0, 1].map(index => <g key={index}><Envelope x={54} y={y + 30 + index * 40} w={78} h={34} tone={tone.open}>{ok ? 'no. 71' : 'account'}</Envelope><Arrow x1={98} y1={y + 30 + index * 40} x2={164} y2={y + 44 + index * 12} color={tone.open} /></g>)}<Device kind="server" x={192} y={y + 50} /><Arrow x1={222} y1={y + 50} x2={270} y2={y + 50} color={ok ? tone.good : tone.bad} />{Array.from({ length: tickets }, (_, index) => <Cell key={index} x={278} y={y + (tickets === 1 ? 36 : 18 + index * 34)} w={104} h={28} tone={ok ? tone.good : tone.bad} strong>{index ? 'account no. 2' : 'account'}</Cell>)}</g>;
  return <>{row(18, 'Sent again, not recognised', 2, false)}<Rule y={114} />{row(136, 'Sent again, with a number', 1, true)}</>;
}

function NewJoiner() {
  return <>
    <Page x={8} y={34} w={76} h={54} title="Roster" lines={['+ Sam']} /><Arrow x1={88} y1={60} x2={122} y2={60} /><Person x={146} y={60} tone={tone.key} label="approves" /><Arrow x1={170} y1={60} x2={204} y2={60} color={tone.good} />{link('M206 60H222V30H238M222 60V92H238', tone.good)}
    <Cell x={242} y={16} w={136} h={28} tone={tone.good}>account for Sam</Cell><Cell x={242} y={78} w={136} h={28} tone={tone.good}>laptop ticket</Cell><Note x={310} y={66}>made by the system</Note><path d="M146 100V132H60V94" fill="none" stroke={tone.bad} strokeWidth="2" strokeDasharray="5 4" /><Note x={164} y={137} anchor="start" tone={tone.bad}>not approved: back to the office</Note>
  </>;
}

function AskFirst() {
  const row = (y, kind, name, person) => <g><Page x={8} y={y - 22} w={72} h={44} tone={tone.bad} lines={['alert']} /><Arrow x1={84} y1={y} x2={person ? 140 : 236} y2={y} />{person && <><Person x={164} y={y} tone={tone.key} /><Note x={164} y={y + 32} tone={tone.key}>decides</Note><Arrow x1={188} y1={y} x2={236} y2={y} color={tone.key} /></>}<Device kind={kind} x={266} y={y} /><Note x={294} y={y - 3} anchor="start" tone={c.ink}>{name}</Note><Note x={294} y={y + 14} anchor="start">{person ? 'after a yes' : 'cut off at once'}</Note></g>;
  return <>{row(34, 'laptop', 'one laptop', false)}<Rule y={72} />{row(108, 'server', 'payment server', true)}</>;
}

function IncidentHours() {
  const x = hour => 20 + hour * 36;
  return <>
    <path d={`M${x(0)} 96C${x(1)} 92 ${x(1.5)} 40 ${x(2)} 34H${x(5)}L${x(9)} 96`} fill={tone.bad} fillOpacity=".12" stroke={tone.bad} strokeWidth="2.4" /><path d={`M${x(0)} 96H${x(10)}`} stroke={c.axis} strokeWidth="1.8" />
    {[[0, 'starts'], [2, 'contained'], [5, 'cause removed'], [9, 'all back']].map(([hour, name], index) => <g key={hour}><path d={`M${x(hour)} ${index === 0 ? 58 : index === 3 ? 82 : 28}V102`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="3 3" /><Note x={x(hour)} y={index === 1 || index === 2 ? 20 : index ? 74 : 52} anchor={index === 0 ? 'start' : 'middle'} tone={c.ink}>{name}</Note><Note x={x(hour)} y={118} mono>{hour}</Note></g>)}
    <Note x={x(3.5)} y={70} tone={tone.bad}>services down</Note><Note x={x(7)} y={118}>hours</Note>
  </>;
}

function Custody() {
  return <>
    {[['Ana', '10:40'], ['Raj', '11:15'], ['lab', '14:02']].map(([name, time], index) => { const x = 60 + index * 140; return <g key={name}><Person x={x} y={34} label={name} /><Cell x={x - 38} y={76} w={76} h={26} tone={tone.good} mono>c41e…</Cell><Note x={x} y={120} mono>{time}</Note>{index < 2 && <><Arrow x1={x + 26} y1={34} x2={x + 112} y2={34} color={tone.key} /><Note x={x + 70} y={24} tone={tone.key}>signed</Note><Note x={x + 70} y={94} tone={tone.good}>=</Note></>}</g>; })}
  </>;
}

function BackInPhases() {
  const x = hour => 112 + hour * 34;
  return <>{[['sign-in', 1, tone.good], ['orders', 3, tone.good], ['reports', 5, tone.good]].map(([name, start], index) => { const y = 16 + index * 36; return <g key={name}><Note x={8} y={y + 18} anchor="start" tone={c.ink}>{name}</Note><rect x={x(0)} y={y} width={start * 34} height="26" fill={tone.idle} fillOpacity=".1" stroke={tone.idle} strokeDasharray="4 4" /><Cell x={x(start)} y={y} w={(8 - start) * 34} h={26} tone={tone.good} strong>{index === 2 ? '' : 'running, watched'}</Cell>{index === 2 && <Note x={x(6.6)} y={y + 18} tone={c.ink} halo="none">watched</Note>}<Verdict x={x(start)} y={y + 13} ok r={8} /></g>; })}<path d={`M${x(0)} 128H${x(8)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 2, 4, 6, 8].map(hour => <Note key={hour} x={x(hour)} y={146} mono>{hour}</Note>)}<Note x={x(1)} y={146}>h</Note></>;
}

function JoinOnRequest() {
  const logs = [['Sign-in', '10:41:58', 'kim', 'session 9d'], ['Portal', '10:42:07', 'session 9d', 'request 512'], ['Files', '10:42:08', 'request 512', 'plan.pdf']];
  return <>{logs.map(([name, time, first, second], index) => { const y = 14 + index * 52; return <g key={name}><Head y={y + 17}>{name}</Head><Note x={72} y={y + 17} anchor="start" mono>{time}</Note><Cell x={148} y={y} w={106} h={28} tone={index === 1 ? tone.key : index === 2 ? tone.limit : tone.sealed} strong={index > 0}>{first}</Cell><Cell x={270} y={y} w={106} h={28} tone={index === 0 ? tone.key : index === 1 ? tone.limit : tone.sealed} strong={index < 2}>{second}</Cell>{index < 2 && link(`M323 ${y + 30}V${y + 40}H201V${y + 50}`, index ? tone.limit : tone.key)}</g>; })}</>;
}

function ThreeWitnesses() {
  return <>
    {[['badge reader', '08:58', ['Kim’s badge', 'opened door 2'], 'chip'], ['camera', '08:58', ['one person,', 'face not clear'], 'sensor'], ['sign-in log', '09:03', ['Kim’s account', 'used here'], 'server']].map(([name, time, sees, kind], index) => { const x = 68 + index * 132; return <g key={name}><Device kind={kind} x={x} y={34} /><Note x={x} y={76} tone={c.ink}>{name}</Note><Note x={x} y={94} mono>{time}</Note><Lines x={x} y={118} lines={sees} /></g>; })}
    <Divider x={134} y2={140} /><Divider x={266} y2={140} /><Note x={200} y={166} tone={tone.limit}>None of them proves alone that it was Kim.</Note>
  </>;
}

function FilesOrWholeDisk() {
  const blocks = ['plan', 'plan', 'old', '', 'notes', 'old', '', 'notes'];
  const row = (y, title, keep) => <g><Head y={y}>{title}</Head>{blocks.map((name, index) => { const got = keep(name); return <Cell key={index} x={8 + index * 48} y={y + 10} w={46} h={30} tone={got ? name === 'old' ? tone.limit : tone.sealed : tone.idle} strong={got && name === 'old'} dash={got ? undefined : '3 4'}>{got ? name : ''}</Cell>; })}</g>;
  return <>{row(18, 'Copy of the files', name => name === 'plan' || name === 'notes')}<Rule y={74} />{row(98, 'Bit-level copy of the disk', () => true)}<Note x={200} y={160} tone={tone.limit}>“old” belongs to a deleted file</Note></>;
}

export default {
  'objective-4-1': [160, Segments],
  'rule-list': [150, RuleList],
  'decoy-account': [146, Decoy],
  'sender-check': [164, SenderCheck],
  'objective-4-2': [146, LaptopLife],
  'list-against-network': [150, ListAgainstNetwork],
  'keep-then-wipe': [126, KeepThenWipe],
  'objective-4-3': [120, RepairProof],
  'scan-coverage': [156, ScanCoverage],
  'objective-4-4': [164, AlertLine],
  'flow-or-packets': [176, FlowOrPackets],
  'quiet-source': [142, QuietSource],
  'objective-4-5': [194, RightsPileUp],
  'passkey-challenge': [146, PasskeyChallenge],
  'one-shift': [152, OneShift],
  'objective-4-6': [230, SameRequestTwice],
  'new-joiner': [148, NewJoiner],
  'ask-first': [150, AskFirst],
  'objective-4-7': [128, IncidentHours],
  'chain-of-custody': [130, Custody],
  'back-in-phases': [154, BackInPhases],
  'objective-4-8': [156, JoinOnRequest],
  'three-witnesses': [176, ThreeWitnesses],
  'files-or-whole-disk': [170, FilesOrWholeDisk],
};
