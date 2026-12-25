import React from 'react';
import { Arrow, c, Cross, Device, Label } from '../../../components/lab/SystemFigure.jsx';
import {
  Cell, Head, KeyShape, Lines, Note, Padlock, Page, Person, Rule, tone, Verdict,
} from '../../../components/lab/SecurityFigure.jsx';

function VisitPass() {
  return <>
    <Person x={34} y={42} label="Riley" /><Arrow x1={56} y1={42} x2={106} y2={42} color={tone.key} /><Note x={82} y={32}>sign in</Note><KeyShape x={80} y={62} s={0.8} />
    <Page x={112} y={16} w={118} h={64} tone={tone.key} title="session" lines={['Riley, until 18:00']} />
    <path d="M250 48H386" stroke={c.axis} strokeWidth="2" />{[264, 296, 328].map(x => <circle key={x} cx={x} cy="48" r="6" fill={tone.good} />)}<circle cx="376" cy="48" r="6" fill={tone.bad} />
    <path d="M352 28V68" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="5 3" /><Note x={352} y={22} tone={tone.limit}>18:00</Note><Note x={296} y={82}>requests</Note><Note x={374} y={82} tone={tone.bad}>too late</Note>
    <Note x={200} y={118}>One careful check, then a pass that recognises later requests.</Note>
  </>;
}

function ThreeQuestions() {
  return <>
    <Person x={32} y={52} label="Jules" />
    {[[118, 'who is it?', 'Jules, signed in', true], [224, 'which record?', 'South alert 07', true], [330, 'may Jules?', 'Jules is North', false]].map(([x, question, answer, ok], index) => <g key={question}>
      <Arrow x1={index ? x - 88 : 56} y1={52} x2={x - 18} y2={52} color={tone.open} /><Verdict x={x} y={52} r={14} ok={ok} /><Note x={x} y={26} tone={c.ink}>{question}</Note><Note x={x} y={86} tone={ok ? c.muted : tone.bad}>{answer}</Note></g>)}
    <Note x={200} y={116}>A good login answers only the first question.</Note>
  </>;
}

function Factors() {
  return <>
    {[[70, 'you know', 'password'], [200, 'you have', 'security key'], [330, 'you are', 'fingerprint']].map(([x, name, example]) => <g key={name}><Head x={x} y={18} anchor="middle">{name}</Head><Note x={x} y={86}>{example}</Note></g>)}
    <Cell x={30} y={34} w={80} h={30} tone={tone.key} mono>•••••</Cell><KeyShape x={198} y={48} s={1.5} />
    <g fill="none" stroke={tone.key} strokeWidth="1.8">{[6, 11, 16].map(r => <path key={r} d={`M${330 - r} ${54 + r / 3}a${r} ${r} 0 0 1 ${2 * r} 0v5`} />)}</g>
    <Rule y={100} /><Note x={8} y={122} anchor="start" tone={c.ink}>password + security key</Note><Note x={330} y={122} anchor="end" tone={tone.good}>two kinds</Note><Verdict x={376} y={117} r={9} ok />
    <Note x={8} y={148} anchor="start" tone={c.ink}>password + mother’s name</Note><Note x={330} y={148} anchor="end" tone={tone.bad}>one kind, twice</Note><Verdict x={376} y={143} r={9} ok={false} />
  </>;
}

function RecoveryDoor() {
  const door = (x, name, detail, colour) => <g><rect x={x} y="36" width="52" height="74" rx="3" fill={colour} fillOpacity=".16" stroke={colour} strokeWidth="2.4" /><circle cx={x + 42} cy="74" r="3" fill={colour} /><Note x={x + 26} y={26} tone={c.ink}>{name}</Note><Lines x={x + 26} y={130} lines={detail} tone={colour} /></g>;
  return <>
    {door(64, 'login', ['password and', 'security key'], tone.good)}{door(284, 'forgotten password', ['only an old', 'phone number'], tone.bad)}
    <rect x="150" y="50" width="100" height="46" rx="6" fill={tone.sealed} fillOpacity=".12" stroke={tone.sealed} strokeWidth="2" /><Label x={200} y={78} size={13} halo="none">one account</Label>
    <Arrow x1={118} y1={73} x2={148} y2={73} color={tone.good} /><Arrow x1={282} y1={73} x2={252} y2={73} color={tone.bad} />
    <Note x={200} y={170}>The account is only as safe as its weaker door.</Note>
  </>;
}

function SessionLife() {
  const x = hour => 14 + (hour - 12) * 53;
  const active = [12, 12.4, 12.9, 13.6, 14.2, 14.8, 15.1];
  return <>
    <path d={`M${x(12)} 66H${x(19)}`} stroke={c.axis} strokeWidth="2" /><rect x={x(12)} y="56" width={x(16.1) - x(12)} height="20" fill={tone.good} fillOpacity=".25" stroke={tone.good} />
    {active.map(hour => <path key={hour} d={`M${x(hour)} 50v32`} stroke={tone.good} strokeWidth="3" />)}
    <path d={`M${x(15.1)} 92v6H${x(16.1)}v-6`} fill="none" stroke={tone.limit} strokeWidth="1.8" /><Lines x={x(15.6)} y={116} lines={['1 hour without', 'activity: over']} tone={tone.limit} />
    <path d={`M${x(18)} 34V88`} stroke={tone.bad} strokeWidth="2.4" strokeDasharray="5 3" /><Lines x={x(18)} y={14} lines={['6 hours after login:', 'over in any case']} tone={tone.bad} />
    <Note x={x(12)} y={42} anchor="start">login 12:00</Note>{[12, 14, 16, 18].map(hour => <Note key={hour} x={hour === 12 ? x(hour) + 14 : x(hour)} y={156} mono>{hour}:00</Note>)}
    <Note x={x(13.1)} y={116}>each line: a request</Note>
  </>;
}

function RoleMatrix() {
  const rows = [['viewer', 1, 0, 0], ['operator', 1, 1, 0], ['approver', 1, 0, 1]];
  return <>
    {['view', 'acknowledge', 'approve'].map((name, index) => <Note key={name} x={146 + index * 86} y={22} tone={c.ink}>{name}</Note>)}
    {rows.map(([role, ...grants], row) => <g key={role}><Person x={22} y={46 + row * 40} /><Note x={41} y={52 + row * 40} anchor="start" tone={c.ink}>{role}</Note>
      {grants.map((ok, index) => <g key={index}><rect x={110 + index * 86} y={32 + row * 40} width="72" height="32" rx="4" fill={ok ? tone.good : tone.idle} fillOpacity={ok ? 0.22 : 0.05} stroke={ok ? tone.good : tone.idle} strokeDasharray={ok ? undefined : '4 4'} />{ok ? <Verdict x={146 + index * 86} y={48 + row * 40} r={9} ok /> : null}</g>)}</g>)}
    <path d="M318 146v10h-40" stroke={tone.limit} strokeWidth="1.8" fill="none" /><Lines x={272} y={161} anchor="end" lines={['but not your own request,', 'and only in your own tenant']} tone={tone.limit} />
  </>;
}

function ServerLooksUp() {
  return <>
    <Page x={8} y={34} w={112} h={60} tone={tone.open} title="request" lines={['alert 07', '“I am South”']} /><Arrow x1={124} y1={62} x2={156} y2={62} color={tone.open} /><path d="M20 81H104" stroke={tone.bad} strokeWidth="2.4" />
    <Device kind="server" x={186} y={62} label="service" size={13} />
    <Arrow x1={214} y1={50} x2={254} y2={34} /><Arrow x1={214} y1={74} x2={254} y2={92} />
    <Page x={258} y={8} w={134} h={50} title="members" lines={['Jules: North, active']} /><Page x={258} y={74} w={134} h={50} title="alerts" lines={['07: owned by South']} />
    <Note x={200} y={148}>The number is used. The claim beside it is not.</Note>
  </>;
}

function CacheKey() {
  const row = (y, key, ok) => <g><Person x={26} y={y + 14} label="South" /><Arrow x1={48} y1={y + 14} x2={88} y2={y + 14} color={tone.open} />
    <Cell x={94} y={y} w={120} h={30} tone={ok ? tone.sealed : tone.bad} mono>{key}</Cell><Arrow x1={218} y1={y + 14} x2={252} y2={y + 14} color={ok ? tone.idle : tone.bad} /><Cell x={258} y={y} w={96} h={30} tone={ok ? tone.idle : tone.bad} strong={!ok} dash={ok ? '4 3' : undefined}>{ok ? 'not stored' : 'North 5.1 m'}</Cell><Verdict x={378} y={y + 14} r={10} ok={ok} /></g>;
  return <><Note x={154} y={18}>name of the stored answer</Note>{row(28, 'latest', false)}<Rule y={84} />{row(100, 'South/latest', true)}</>;
}

function ThreeCredentials() {
  const row = (y, holder, name, target, note) => <g><Device kind={holder} x={34} y={y} scale={0.85} /><Cell x={62} y={y - 16} w={132} h={32} tone={tone.key} strong>{name}</Cell><Arrow x1={198} y1={y} x2={232} y2={y} color={tone.key} /><Device kind="server" x={256} y={y} scale={0.85} tone={tone.good} /><Lines x={282} y={y - 3} anchor="start" lines={[target, note]} tone={c.ink} /></g>;
  return <>
    {row(32, 'cloud', 'ID token', 'dashboard', 'who signed in')}<Rule y={62} />{row(92, 'laptop', 'access token', 'readings API', 'what it may do')}<Rule y={122} />{row(152, 'server', 'worker credential', 'queue', 'which program')}
  </>;
}

function TokenChecks() {
  const fields = [['signature', 'made by a trusted key', true], ['issuer', 'login.example', true], ['for whom', 'dashboard', false], ['valid until', '14:30', true]];
  return <>
    <Head y={18}>At the readings API, a genuine token</Head>
    {fields.map(([name, value, ok], index) => <g key={name}><Cell x={8} y={28 + index * 34} w={96} h={28} tone={tone.key}>{name}</Cell><Cell x={108} y={28 + index * 34} w={172} h={28} tone={ok ? tone.sealed : tone.bad} strong={!ok}>{value}</Cell><Verdict x={302} y={42 + index * 34} r={10} ok={ok} /></g>)}
    <Lines x={318} y={104} anchor="start" lines={['meant for', 'someone', 'else']} tone={tone.bad} />
  </>;
}

function WorkerIdentity() {
  return <>
    <Page x={6} y={18} w={128} h={70} title="job 31" lines={['approved by Riley', 'tenant North']} /><Arrow x1={138} y1={52} x2={168} y2={52} />
    <Device kind="server" x={196} y={52} label="worker" size={13} /><KeyShape x={196} y={108} tone={tone.key} /><Note x={222} y={113} anchor="start">its own key, valid for an hour</Note>
    <Arrow x1={226} y1={42} x2={318} y2={30} color={tone.good} /><Note x={268} y={26} tone={tone.good}>send</Note><Device kind="server" x={350} y={30} tone={tone.good} scale={0.8} /><Note x={350} y={62}>archive</Note>
    <KeyShape x={34} y={118} tone={tone.idle} /><Cross x={34} y={118} size={10} /><Note x={58} y={123} anchor="start">Riley’s login</Note>
  </>;
}

function ManyInputs() {
  return <>
    {[[20, 'your source code', tone.sealed], [62, '3 packages you chose', tone.open], [104, '41 packages they need', tone.open], [146, 'compiler and tools', tone.open]].map(([y, name, colour]) => <g key={name}><Cell x={8} y={y - 14} w={166} h={30} tone={colour}>{name}</Cell><path d={`M176 ${y + 1}C206 ${y + 1} 204 84 234 84`} fill="none" stroke={colour} strokeWidth="2" /></g>)}
    <Cell x={238} y={62} w={68} h={44} strong>build</Cell><Arrow x1={310} y1={84} x2={334} y2={84} /><Page x={338} y={58} w={54} h={52} tone={tone.good} lines={['R42']} />
    <Note x={320} y={150}>Numbers are an example.</Note>
  </>;
}

function SameBuildTwoPlaces() {
  const place = (x, name, links, colour) => <g><rect x={x} y="8" width="186" height="118" rx="8" fill={colour} fillOpacity=".06" stroke={colour} strokeWidth="1.8" /><Head x={x + 10} y={26}>{name}</Head><Page x={x + 12} y={48} w={52} h={48} tone={tone.good} lines={['R42']} />
    {links.map(([label, y]) => <g key={label}><Arrow x1={x + 68} y1={72} x2={x + 98} y2={y} color={colour} /><Note x={x + 104} y={y + 5} anchor="start" tone={c.ink}>{label}</Note></g>)}</g>;
  return <>{place(6, 'Test', [['test data', 72]], tone.sealed)}{place(208, 'Production', [['real data', 48], ['archive', 76], ['login', 104]], tone.limit)}<Note x={200} y={148}>The same package. What it can reach is different.</Note></>;
}

function ConfigCheck() {
  const rows = [['debug pages', 'off', 'off'], ['allowed sites', 'dashboard', 'any'], ['access policy', 'version 7', 'version 7']];
  return <>
    <Head x={190} y={18} anchor="middle">reviewed</Head><Head x={304} y={18} anchor="middle">running</Head>
    {rows.map(([name, wanted, found], index) => <g key={name}><Note x={8} y={46 + index * 36} anchor="start" tone={c.ink}>{name}</Note><Cell x={136} y={28 + index * 36} w={108} h={28}>{wanted}</Cell><Cell x={250} y={28 + index * 36} w={108} h={28} tone={wanted === found ? tone.good : tone.bad} strong={wanted !== found}>{found}</Cell><Verdict x={380} y={42 + index * 36} r={9} ok={wanted === found} /></g>)}
    <Note x={200} y={154}>Someone changed a running setting after the review.</Note>
  </>;
}

function SeparateReach() {
  const service = (y, name, own, blocked) => <g><Device kind="server" x={36} y={y} scale={0.9} /><Note x={36} y={y + 34} tone={c.ink}>{name}</Note><KeyShape x={82} y={y} s={0.85} />
    {own.map(([target, ty]) => <g key={target}><Arrow x1={104} y1={y} x2={222} y2={ty} color={tone.good} /></g>)}<path d={`M104 ${y}L168 ${blocked}`} stroke={tone.bad} strokeWidth="1.8" strokeDasharray="4 4" /><Cross x={174} y={blocked} size={5} /></g>;
  return <>
    {service(40, 'API', [['readings', 28], ['login', 62]], 100)}{service(130, 'worker', [['queue', 106], ['archive', 140]], 70)}
    {[['readings', 28], ['login service', 62], ['queue', 106], ['archive', 140]].map(([name, y]) => <Cell key={name} x={228} y={y - 14} w={150} h={28}>{name}</Cell>)}
    <Note x={200} y={186}>Two keys, two short lists. Neither opens the other’s side.</Note>
  </>;
}

function ContainerWalls() {
  return <>
    <rect x="8" y="10" width="384" height="120" rx="8" fill={tone.idle} fillOpacity=".07" stroke={tone.idle} strokeWidth="1.8" /><Note x={18} y={122} anchor="start" tone={c.ink}>host with one shared kernel</Note>
    {[[20, 'API'], [210, 'export worker']].map(([x, name]) => <g key={name}><rect x={x} y="22" width="170" height="76" rx="6" fill={c.plot} stroke={tone.sealed} strokeWidth="2.4" /><Head x={x + 10} y={40}>{name}</Head><Padlock x={x + 22} y={66} s={0.8} /><Note x={x + 38} y={72} anchor="start">files fixed</Note></g>)}
    <Cell x={318} y={64} w={54} h={26} tone={tone.limit} dash="4 3">/tmp</Cell>
    <Note x={200} y={152}>Only the marked box can be written. A kernel fault affects both.</Note>
  </>;
}

export default {
  'visit-pass': [130, VisitPass],
  'three-questions': [128, ThreeQuestions],
  factors: [160, Factors],
  'recovery-door': [180, RecoveryDoor],
  'people-and-sessions': [164, SessionLife],
  'object-authorisation': [188, RoleMatrix],
  'server-looks-up': [160, ServerLooksUp],
  'cache-key': [154, CacheKey],
  'delegation-and-service-identity': [186, ThreeCredentials],
  'token-checks': [172, TokenChecks],
  'worker-identity': [136, WorkerIdentity],
  'many-inputs': [174, ManyInputs],
  'same-build-two-places': [160, SameBuildTwoPlaces],
  'config-check': [164, ConfigCheck],
  'runtime-boundaries': [198, SeparateReach],
  'container-walls': [162, ContainerWalls],
};
