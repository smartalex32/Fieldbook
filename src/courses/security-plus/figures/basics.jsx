import React from 'react';
import { Arrow, c, Cross, Device, Label } from '../../../components/lab/SystemFigure.jsx';
import { Brace, Cell, Divider, Envelope, Eye, Head, KeyShape, Lines, Note, Padlock, Page, Person, Rule, tone, Verdict } from '../../../components/lab/SecurityFigure.jsx';

const link = (d, colour = tone.idle, dash) => <path d={d} fill="none" stroke={colour} strokeWidth="2.2" strokeDasharray={dash} />;

const domains = [['General concepts', 16], ['Threats', 24], ['Architecture', 19], ['Operations', 27], ['Programme', 14]];

function HundredPoints() {
  const owner = domains.flatMap(([, weight], index) => Array(weight).fill(index));
  return <>
    {owner.map((domain, index) => <rect key={index} x={8 + Math.floor(index / 5) * 19.3} y={10 + (index % 5) * 19} width="16" height="16" rx="2" fill={domain % 2 ? tone.limit : tone.sealed} fillOpacity={domain === 3 ? 0.75 : 0.28} stroke={domain % 2 ? tone.limit : tone.sealed} />)}
    {domains.map(([name, weight], index) => <g key={name}><Label x={[8, 86, 156, 242, 322][index]} y={130} anchor="start" size={15}>{weight}%</Label><Lines x={[8, 86, 156, 242, 322][index]} y={148} anchor="start" lines={name.split(' ')} /></g>)}
  </>;
}

function TwoLogs() {
  return <>
    <Head y={18}>As written</Head><path d="M20 56H140M152 56H380M137 63L143 49M149 63L155 49" stroke={c.axis} strokeWidth="1.8" fill="none" /><circle cx="68" cy="56" r="7" fill={tone.open} /><Note x={68} y={42} mono tone={c.ink}>B 04:58:20-05:00</Note><circle cx="224" cy="56" r="7" fill={tone.sealed} /><Note x={224} y={42} mono tone={c.ink}>A 09:58:12Z</Note><Note x={146} y={82}>about 5 hours</Note>
    <path d="M68 65V96H340V126" fill="none" stroke={tone.open} strokeWidth="2.2" /><Arrow x1={340} y1={124} x2={340} y2={140} color={tone.open} /><Note x={250} y={88} tone={tone.open}>+5 h</Note>
    <Head y={124}>Both in UTC</Head><path d="M20 150H380" stroke={c.axis} strokeWidth="1.8" /><circle cx="224" cy="150" r="7" fill={tone.sealed} /><Note x={224} y={178} mono tone={c.ink}>A 09:58:12</Note><circle cx="340" cy="150" r="7" fill={tone.open} /><Note x={340} y={178} mono tone={c.ink}>B 09:58:20</Note><Note x={282} y={140} tone={tone.good}>8 seconds</Note>
  </>;
}

function RequestPath() {
  return <>
    <Device kind="laptop" x={36} y={104} label="browser" size={13} /><Device kind="server" x={92} y={28} tone={tone.limit} /><Note x={116} y={33} anchor="start" tone={c.ink}>DNS: 192.0.2.24</Note>
    <Arrow x1={48} y1={82} x2={76} y2={48} color={tone.limit} /><Device kind="router" x={132} y={104} label="router" size={13} /><Device kind="firewall" x={224} y={104} label="firewall" size={13} /><Device kind="server" x={344} y={104} label="portal" size={13} />
    <Arrow x1={62} y1={104} x2={110} y2={104} color={tone.open} /><Arrow x1={154} y1={104} x2={202} y2={104} color={tone.open} /><Arrow x1={246} y1={104} x2={322} y2={104} color={tone.good} /><Note x={284} y={94}>port 443</Note>
    <Note x={200} y={168}>The name lookup comes first. Then the portal.</Note>
  </>;
}

function SignInSteps() {
  const steps = [['name lookup', 0, 30, 'resolver'], ['connection', 30, 80, 'firewall'], ['certificate', 80, 200, 'proxy'], ['request', 200, 300, 'web server']];
  const x = ms => 104 + ms * 0.72;
  return <>
    {steps.map(([name, from, to, log], index) => <g key={name}><Note x={8} y={27 + index * 30} anchor="start" tone={c.ink}>{name}</Note><rect x={x(from)} y={12 + index * 30} width={(to - from) * 0.72} height="22" rx="3" fill={tone.sealed} fillOpacity=".3" stroke={tone.sealed} strokeWidth="1.8" /><Note x={x(to) + 8} y={27 + index * 30} anchor="start">{log}</Note></g>)}
    <path d="M104 136H392" stroke={c.axis} strokeWidth="1.8" />{[0, 100, 200, 300].map(ms => <g key={ms}><path d={`M${x(ms)} 131v10`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(ms)} y={157} mono>{ms}</Note></g>)}<Note x={390} y={157} anchor="end">ms</Note>
    <Note x={8} y={182} anchor="start" tone={c.ink}>login</Note><Note x={104} y={182} anchor="start">4.3 s later, after typing: identity log</Note>
  </>;
}

function DataPlaces() {
  return <>{[[66, 'at rest', 'on a disk'], [200, 'in transit', 'on the way'], [334, 'in use', 'on the screen']].map(([x, name, where], index) => <g key={name}><Head x={x} y={18} anchor="middle">{name}</Head>{index === 0 ? <Device kind="database" x={x} y={56} /> : index === 1 ? <><path d={`M${x - 52} 56H${x + 52}`} stroke={tone.idle} strokeWidth="2" strokeDasharray="4 4" /><Envelope x={x} y={56} w={52} h={34} /></> : <><Page x={x - 40} y={34} w={80} h={44} tone={tone.open} lines={['12:40 Lee']} /></>}<Note x={x} y={104} tone={c.ink}>{where}</Note>{index < 2 && <Divider x={x + 67} y2={110} />}</g>)}</>;
}

function LeaseRecord() {
  const x = hour => 84 + (hour - 8) * 36;
  return <>
    <Head y={18}>Who had 10.20.4.17?</Head><Cell x={x(8)} y={32} w={108} h={32} tone={tone.sealed} strong /><Note x={x(8) + 7} y={53} anchor="start" tone={c.ink} halo="none">LT-0417</Note><Cell x={x(11)} y={32} w={180} h={32} tone={tone.limit}>LT-0982</Cell>
    <path d={`M${x(8)} 76H${x(16)}`} stroke={c.axis} strokeWidth="1.8" />{[8, 11, 16].map(hour => <g key={hour}><path d={`M${x(hour)} 71v10`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(hour)} y={97} mono>{hour}:00</Note></g>)}
    <path d={`M${x(10)} 24V112`} stroke={c.ink} strokeWidth="2.4" /><Note x={x(10)} y={130} tone={c.ink}>alert at 10:00</Note><path d={`M${x(14)} 66V112`} stroke={tone.bad} strokeWidth="2" strokeDasharray="4 3" /><Note x={x(14)} y={130} tone={tone.bad}>looked up at 14:00</Note>
  </>;
}

function ThreeGoals() {
  return <>{[['Confidentiality', 'a stranger reads it'], ['Integrity', 'the time is changed'], ['Availability', 'it cannot be opened']].map(([name, loss], index) => { const x = 68 + index * 132; return <g key={name}><Head x={x} y={18} anchor="middle">{name}</Head><Page x={x - 44} y={28} w={88} h={60} tone={index === 2 ? tone.idle : tone.sealed} dash={index === 2 ? '5 4' : undefined} title={index === 2 ? undefined : 'Tuesday'} lines={index === 2 ? [] : [index === 1 ? '' : '10:30 Lee']}>{index === 1 && <Note x={x - 36} y={64} anchor="start" tone={tone.bad} halo="none">16:30 Lee</Note>}</Page>{index === 0 ? <Eye x={x + 38} y={86} tone={tone.bad} /> : <Verdict x={x + 40} y={86} ok={false} />}<Note x={x} y={122} tone={tone.bad}>{loss}</Note></g>; })}</>;
}

function AaaDoor() {
  return <>
    <Person x={36} y={52} tone={tone.open} label="Kim" /><Page x={96} y={28} w={72} h={48} tone={tone.key} title="Badge" lines={['Kim R.']} /><Arrow x1={58} y1={52} x2={90} y2={52} color={tone.open} /><Verdict x={132} y={96} ok />
    <Arrow x1={174} y1={52} x2={202} y2={52} /><Cell x={206} y={26} w={84} h={24} tone={tone.good} strong>view</Cell><Cell x={206} y={56} w={84} h={24} tone={tone.bad} dash="4 3">export</Cell><Arrow x1={296} y1={52} x2={318} y2={52} /><Page x={322} y={22} w={72} h={64} title="Log" lines={['10:31', 'Kim, view']} />
    <Note x={132} y={128} tone={c.ink}>who are you?</Note><Note x={248} y={112} tone={c.ink}>what may</Note><Note x={248} y={129} tone={c.ink}>you do?</Note><Note x={358} y={112} tone={c.ink}>what</Note><Note x={358} y={129} tone={c.ink}>was done?</Note>
  </>;
}

function BadgeFourWays() {
  return <>{[['managerial', 'the rule'], ['operational', 'the daily work'], ['physical', 'the door'], ['technical', 'the reader']].map(([name, what], index) => { const x = 52 + index * 99; return <g key={name}><Head x={x} y={18} anchor="middle">{name}</Head>
    {index === 0 && <Page x={x - 34} y={32} w={68} h={56} lines={['badges', 'for staff']} />}{index === 1 && <><Person x={x - 14} y={62} /><Cell x={x + 6} y={52} w={28} h={18} tone={tone.key} /></>}{index === 2 && <><rect x={x - 18} y="32" width="36" height="58" fill={tone.sealed} fillOpacity=".2" stroke={tone.sealed} strokeWidth="2" /><circle cx={x + 11} cy="62" r="3" fill={tone.sealed} /></>}{index === 3 && <><Device kind="chip" x={x} y={60} /></>}
    <Note x={x} y={114} tone={c.ink}>{what}</Note></g>; })}</>;
}

function AroundTheEvent() {
  return <>
    <path d="M12 74H388" stroke={c.axis} strokeWidth="2.4" /><path d="M200 34V112" stroke={tone.bad} strokeWidth="3" /><Note x={200} y={24} tone={tone.bad}>break-in</Note>
    {[[52, 'deter', 'notice'], [138, 'prevent', 'lock'], [252, 'detect', 'alarm'], [342, 'correct', 'new badge']].map(([x, name, example]) => <g key={name}><circle cx={x} cy="74" r="9" fill={c.plot} stroke={tone.sealed} strokeWidth="3" /><Note x={x} y={56} tone={c.ink}>{name}</Note><Note x={x} y={104}>{example}</Note></g>)}
    <Note x={96} y={136}>before</Note><Note x={300} y={136}>afterwards</Note>
  </>;
}

function ChangeWindow() {
  const x = minute => 20 + minute * 3;
  return <>
    <Note x={x(60)} y={18} tone={c.ink}>agreed window: 120 minutes</Note><rect x={x(0)} y="28" width="360" height="34" fill={tone.sealed} fillOpacity=".08" stroke={tone.sealed} strokeWidth="1.8" />
    <Cell x={x(0)} y={28} w={180} h={34} tone={tone.sealed} strong>new version</Cell><Cell x={x(80)} y={28} w={120} h={34} tone={tone.limit} strong>way back: 40</Cell>
    <path d={`M${x(80)} 22V96`} stroke={tone.bad} strokeWidth="2.6" /><Note x={x(80)} y={114} tone={tone.bad}>decide by minute 80</Note><path d={`M${x(0)} 76H${x(120)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 60, 120].map(minute => <g key={minute}><path d={`M${x(minute)} 71v10`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(minute)} y={97} mono>{minute}</Note></g>)}
  </>;
}

function WhatDepends() {
  return <>
    <Cell x={150} y={54} w={100} h={40} tone={tone.limit} strong>new version</Cell>
    {[[8, 10, 'search page', true], [8, 104, 'staff editor', true], [280, 10, 'login service', true], [280, 104, 'label printer', false]].map(([x, y, name, ok]) => <g key={name}><Cell x={x} y={y} w={112} h={32} tone={ok ? tone.good : tone.bad} strong={!ok}>{name}</Cell>{link(`M${x < 100 ? 122 : 278} ${y + 16}L${x < 100 ? 148 : 252} ${y < 50 ? 62 : 86}`, ok ? tone.good : tone.bad, ok ? undefined : '4 3')}</g>)}
    <Note x={336} y={156} tone={tone.bad}>needs old driver</Note>
  </>;
}

function AllowAndDeny() {
  const visitors = ['library', 'print', 'games', 'new.exe'];
  const list = (x, title, names, passes) => <g><Page x={x} y={8} w={84} h={62} title={title} lines={names} />{visitors.map((name, index) => <g key={name}><Note x={x + 100} y={24 + index * 26} anchor="start" tone={c.ink}>{name}</Note><Verdict x={x + 172} y={19 + index * 26} r={9} ok={passes.includes(name)} /></g>)}</g>;
  return <>{list(8, 'Allowed', ['library', 'print'], ['library', 'print'])}<Divider x={200} y2={120} />{list(210, 'Denied', ['games'], ['library', 'print', 'new.exe'])}<Note x={200} y={144}>Only the left list stops a program that nobody knows yet.</Note></>;
}

function CertificateChain() {
  const cards = [['Root', 'in your browser', tone.good], ['Issuer', 'signed by Root', tone.sealed], ['portal', 'signed by Issuer', tone.sealed]];
  return <>
    {cards.map(([name, how, colour], index) => <g key={name}><Page x={8 + index * 134} y={18} w={116} h={66} tone={colour} strong={index === 0} title={name} lines={[how]} /><KeyShape x={34 + index * 134} y={72} s={0.75} hollow />{index < 2 && <Arrow x1={126 + index * 134} y1={50} x2={140 + index * 134} y2={50} color={tone.key} />}</g>)}
    <Note x={8} y={106} anchor="start" tone={tone.good}>already trusted</Note><path d="M334 96V112H190" fill="none" stroke={tone.idle} strokeWidth="2" /><Arrow x1={200} y1={112} x2={150} y2={112} color={tone.idle} /><Note x={262} y={132}>the browser checks in this direction</Note>
  </>;
}

function LayersOfStorage() {
  return <>
    <Head y={18}>Laptop, switched off</Head><rect x="8" y="28" width="172" height="90" rx="6" fill={tone.sealed} fillOpacity=".25" stroke={tone.sealed} strokeWidth="2.4" /><Page x={26} y={46} w={60} h={54} lines={['plan']} /><Page x={100} y={46} w={62} h={54} lines={['notes']} /><Padlock x={180} y={28} />
    <Note x={94} y={140} tone={tone.sealed}>the whole disk is locked</Note><Divider x={206} y2={150} />
    <Head x={220} y={18}>Copied to a stick</Head><Page x={228} y={40} w={68} h={62} tone={tone.bad} title="plan" lines={['readable']} /><Page x={318} y={40} w={68} h={62} tone={tone.sealed} strong title="notes" lines={['a8f1…']} /><Padlock x={384} y={42} s={0.9} />
    <Note x={262} y={124} tone={tone.bad}>disk lock only</Note><Note x={352} y={140} tone={tone.sealed}>file lock too</Note>
  </>;
}

function WhereTlsEnds() {
  return <>
    <Device kind="laptop" x={34} y={50} label="browser" size={13} /><Device kind="gateway" x={196} y={48} label="gateway" size={13} /><Device kind="server" x={362} y={50} label="application" size={13} />
    <path d="M60 50H172" stroke={tone.sealed} strokeWidth="10" strokeOpacity=".3" /><path d="M60 50H172" stroke={tone.sealed} strokeWidth="2.4" /><Padlock x={116} y={46} /><path d="M218 50H340" stroke={tone.bad} strokeWidth="2.4" strokeDasharray="5 4" /><Note x={278} y={40} tone={tone.bad}>level=2.4</Note>
    <Note x={116} y={112} tone={tone.sealed}>nobody can read along</Note><Note x={282} y={112} tone={tone.bad}>readable again</Note>
  </>;
}

function Salted() {
  const row = (y, title, salts, stored, bad) => <g><Head y={y}>{title}</Head>{['Kim', 'Lee'].map((name, index) => <g key={name}><Note x={8} y={y + 26 + index * 28} anchor="start" tone={c.ink}>{name}</Note><Cell x={42} y={y + 10 + index * 28} w={80} h={24} tone={tone.key} mono>blue-42</Cell>{salts && <><Note x={132} y={y + 26 + index * 28}>+</Note><Cell x={142} y={y + 10 + index * 28} w={58} h={24} tone={tone.limit} mono>{salts[index]}</Cell></>}<Arrow x1={salts ? 204 : 128} y1={y + 22 + index * 28} x2={258} y2={y + 22 + index * 28} /><Cell x={264} y={y + 10 + index * 28} w={92} h={24} tone={bad ? tone.bad : tone.good} mono strong>{stored[index]}</Cell></g>)}</g>;
  return <>{row(18, 'Without a salt', null, ['e31c…', 'e31c…'], true)}<Note x={378} y={58} tone={tone.bad}>same</Note><Rule y={96} />{row(118, 'With a salt for each person', ['7qd', 'x0p'], ['90bf…', '2ac7…'], false)}</>;
}

function CaseTimeline() {
  const x = second => 26 + second * 4.6;
  return <>
    <path d={`M${x(0)} 64H${x(76)}`} stroke={c.axis} strokeWidth="2" />{[[0, 'failure', '02:14:07', 38], [23, 'firewall', '02:14:30', 100], [63, 'data flow', '02:15:10', 38]].map(([second, name, time, y]) => <g key={name}><circle cx={x(second)} cy="64" r="8" fill={tone.sealed} /><Note x={x(second)} y={y < 64 ? 26 : 94} anchor={second ? 'middle' : 'start'} tone={c.ink}>{name}</Note><Note x={x(second)} y={y < 64 ? 44 : 112} anchor={second ? 'middle' : 'start'} mono>{time}</Note></g>)}
    <path d={`M${x(1)} 72C${x(12)} 154 ${x(50)} 154 ${x(62)} 74`} fill="none" stroke={tone.limit} strokeWidth="2.2" strokeDasharray="5 4" /><Note x={x(40)} y={156} tone={tone.limit}>one cause? not proven yet</Note>
  </>;
}

function IsolateOrShutdown() {
  const net = (left, off, title, good) => <g><Head x={left + 88} y={18} anchor="middle">{title}</Head>{[0, 1, 2].map(index => <g key={index}><path d={`M${left + 88} 62L${left + 28 + index * 60} 112`} stroke={off.includes(index) ? tone.bad : tone.good} strokeWidth="2" strokeDasharray={off.includes(index) ? '4 4' : undefined} /><Device kind="laptop" x={left + 28 + index * 60} y={122} tone={index === 1 ? tone.bad : off.includes(index) ? tone.idle : tone.good} /></g>)}<Device kind="switch" x={left + 88} y={52} />{off.map(index => <Cross key={index} x={left + 88 + (index - 1) * 32} y={index === 1 ? 88 : 90} size={5} />)}<Note x={left + 88} y={160} tone={good ? tone.good : tone.bad}>{good ? 'two can still work' : 'nobody can work'}</Note></g>;
  return <>{net(8, [1], 'Isolate one', true)}<Divider x={200} y2={166} />{net(216, [0, 1, 2], 'Switch everything off', false)}</>;
}

function MockForm() {
  const counts = [8, 12, 9, 14, 7];
  const missed = new Set([3, 11, 14, 17, 18, 24, 33, 40]);
  let number = -1;
  return <>{counts.map((count, row) => <g key={row}><Note x={8} y={24 + row * 26} anchor="start" tone={c.ink}>{domains[row][0]}</Note>{Array.from({ length: count }, (_, index) => { number += 1; const bad = missed.has(number); return <rect key={index} x={124 + index * 19} y={11 + row * 26} width="15" height="17" rx="2" fill={bad ? tone.bad : tone.good} fillOpacity={bad ? 0.75 : 0.22} stroke={bad ? tone.bad : tone.good} />; })}</g>)}<path d="M116 34H354V60H116Z" fill="none" stroke={c.ink} strokeWidth="2.2" /><Note x={200} y={162} tone={c.ink}>4 of 12 missed: study this domain first</Note></>;
}

export default {
  'exam-orientation': [174, HundredPoints],
  'two-logs': [190, TwoLogs],
  'network-and-system-primer': [178, RequestPath],
  'sign-in-steps': [192, SignInSteps],
  'data-places': [114, DataPlaces],
  'lease-record': [140, LeaseRecord],
  'objective-1-1': [132, ThreeGoals],
  'aaa-door': [138, AaaDoor],
  'badge-four-ways': [124, BadgeFourWays],
  'around-the-event': [146, AroundTheEvent],
  'objective-1-2': [124, ChangeWindow],
  'what-depends': [166, WhatDepends],
  'allow-and-deny': [154, AllowAndDeny],
  'objective-1-3': [142, CertificateChain],
  'layers-of-storage': [156, LayersOfStorage],
  'where-tls-ends': [122, WhereTlsEnds],
  'salted-passwords': [190, Salted],
  'defensive-casework': [166, CaseTimeline],
  'isolate-or-shutdown': [170, IsolateOrShutdown],
  'practice-exam': [172, MockForm],
};
