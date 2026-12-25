import React from 'react';
import { Arrow, c, Cross, Device, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Barrier, Cell, Divider, Head, Lines, Note, Padlock, Page, Person, Rule, tone, Verdict } from '../../../components/lab/SecurityFigure.jsx';

const link = (d, colour = tone.idle, dash) => <path d={d} fill="none" stroke={colour} strokeWidth="2.2" strokeDasharray={dash} />;

function WhoRunsWhat() {
  const columns = [['own site', 4], ['rented machine', 3], ['serverless', 2], ['ready app', 1]];
  const rows = ['data, access', 'application', 'system', 'hardware'];
  return <>
    {columns.map(([name, own], column) => <g key={name}><Lines x={129 + column * 76} y={18} lines={name.split(' ')} tone={c.ink} />{rows.map((_, row) => <Cell key={row} x={96 + column * 76} y={44 + row * 32} w={67} h={27} tone={row < own ? tone.key : tone.sealed} strong={row < own}>{row < own ? 'you' : 'they'}</Cell>)}</g>)}
    {rows.map((name, row) => <Note key={name} x={8} y={62 + row * 32} anchor="start" tone={c.ink}>{name}</Note>)}
    <Note x={200} y={190}>In every column, data and access stay with you.</Note>
  </>;
}

function SharedSignIn() {
  return <>
    <Person x={34} y={76} label="user" /><Arrow x1={56} y1={76} x2={128} y2={76} color={tone.bad} dashed="5 4" /><Device kind="server" x={158} y={76} tone={tone.bad} label="sign-in" size={13} /><Verdict x={186} y={54} ok={false} r={9} />
    {[[36, 'provider 1'], [118, 'provider 2']].map(([y, name]) => <g key={name}><path d={`M188 76L282 ${y}`} stroke={tone.idle} strokeWidth="2" strokeDasharray="4 4" /><Device kind="cloud" x={320} y={y} label={name} size={13} tone={tone.good} /></g>)}
    <Note x={200} y={178}>Both providers are running, and nobody gets in.</Note>
  </>;
}

function LostSite() {
  const y = load => 142 - load;
  return <>
    <Head x={100} y={18} anchor="middle">Both sites</Head><rect x="62" y={y(60)} width="76" height="60" fill={tone.sealed} fillOpacity=".3" stroke={tone.sealed} strokeWidth="2" /><rect x="62" y={y(120)} width="76" height="60" fill={tone.sealed} fillOpacity=".3" stroke={tone.sealed} strokeWidth="2" /><Note x={100} y={y(25)} tone={c.ink} halo="none">site A: 60</Note><Note x={100} y={y(80)} tone={c.ink} halo="none">site B: 60</Note>
    <Head x={280} y={18} anchor="middle">Site B is lost</Head><rect x="242" y={y(60)} width="76" height="60" fill={tone.sealed} fillOpacity=".3" stroke={tone.sealed} strokeWidth="2" /><rect x="242" y={y(100)} width="76" height="40" fill="none" stroke={tone.bad} strokeWidth="2" strokeDasharray="5 4" /><Note x={280} y={y(25)} tone={c.ink} halo="none">site A: 60</Note><Note x={280} y={y(75)} tone={tone.bad} halo="none">40 short</Note>
    <path d={`M20 ${y(100)}H380`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Note x={190} y={y(100) - 6} tone={tone.limit}>peak: 100</Note><path d="M20 142H380" stroke={c.axis} strokeWidth="1.8" />
  </>;
}

function Zones() {
  return <>
    <Device kind="cloud" x={38} y={56} label="internet" size={13} tone={tone.open} />{[[140, 'gateway', 'gateway'], [246, 'server', 'application'], [350, 'database', 'data']].map(([x, kind, name]) => <g key={name}><rect x={x - 42} y="18" width="84" height="82" rx="6" fill={tone.sealed} fillOpacity=".06" stroke={tone.sealed} strokeDasharray="6 4" strokeWidth="1.6" /><Device kind={kind} x={x} y={52} label={name} size={13} /></g>)}
    <Arrow x1={70} y1={52} x2={112} y2={52} color={tone.open} /><Arrow x1={168} y1={52} x2={218} y2={52} color={tone.good} /><Arrow x1={276} y1={52} x2={322} y2={52} color={tone.good} />
    <Person x={140} y={146} tone={tone.key} /><Note x={118} y={151} anchor="end" tone={c.ink}>administrator</Note><path d="M160 146H246V104M246 146H350V104" fill="none" stroke={tone.key} strokeWidth="2.2" /><Note x={268} y={166} tone={tone.key}>separate way in</Note>
  </>;
}

function TwoLaptops() {
  const row = (y, name, checks, ok, target) => <g><Device kind="laptop" x={38} y={y + 20} /><Note x={38} y={y + 56} tone={c.ink}>{name}</Note>{checks.map(([text, good], index) => <g key={text}>{good === null ? <Note x={92} y={y + 13 + index * 20}>?</Note> : good ? <Tick x={92} y={y + 8 + index * 20} size={5} /> : <Cross x={92} y={y + 8 + index * 20} size={5} />}<Note x={106} y={y + 13 + index * 20} anchor="start" tone={c.ink}>{text}</Note></g>)}<Arrow x1={220} y1={y + 26} x2={256} y2={y + 26} color={ok ? tone.good : tone.limit} /><Cell x={262} y={y + 8} w={128} h={36} tone={ok ? tone.good : tone.limit} strong>{target}</Cell></g>;
  return <>{row(12, 'work laptop', [['Kim', true], ['known device', true], ['up to date', true]], true, 'payroll')}<Rule y={82} />{row(98, 'own laptop', [['Kim', true], ['known device', false], ['updates: unknown', null]], false, 'register device')}</>;
}

function WholeNetOrOneApp() {
  const net = (left, all, title) => <g><Head x={left + 88} y={18} anchor="middle">{title}</Head><Device kind="laptop" x={left + 22} y={76} />{['payroll', 'printer', 'backup'].map((name, index) => { const y = 40 + index * 36; const open = all || index === 0; return <g key={name}><path d={`M${left + 44} 76L${left + 98} ${y}`} stroke={open ? all && index ? tone.bad : tone.good : tone.idle} strokeWidth="2.2" strokeDasharray={open ? undefined : '3 5'} /><Cell x={left + 102} y={y - 13} w={70} h={26} tone={open ? all && index ? tone.bad : tone.good : tone.idle} dash={open ? undefined : '4 3'}>{name}</Cell></g>; })}</g>;
  return <>{net(8, true, 'Into the whole network')}<Divider x={200} y2={138} />{net(216, false, 'To one application')}</>;
}

function FailOpenClosed() {
  const row = (y, title, passes, note) => <g><Head y={y}>{title}</Head><Person x={34} y={y + 34} /><path d={`M56 ${y + 34}H${passes ? 296 : 150}`} stroke={passes ? tone.bad : tone.good} strokeWidth="2.4" strokeDasharray={passes ? '5 4' : undefined} /><Barrier x={166} y={y + 34} h={44} open={passes} tone={tone.idle} /><Cross x={166} y={y + 34} size={6} /><Page x={304} y={y + 10} w={84} h={48} lines={['patients']} /><Note x={238} y={y + 24} tone={passes ? tone.bad : tone.good}>{note}</Note></g>;
  return <>{row(18, 'Fails open', true, 'unchecked')}<Rule y={90} />{row(112, 'Fails closed', false, 'nobody enters')}<Note x={166} y={186}>the check is broken</Note></>;
}

function FiveForms() {
  const rows = [['original', '4929 1180 0342', tone.open], ['masked', '•••• •••• 0342', tone.good], ['token', 'tok-58c1', tone.good], ['encrypted', '9f 03 e1 7c', tone.sealed], ['hash', '6b1d…e209', tone.sealed]];
  const uses = ['read by anyone', 'help desk', 'matched by the vault', 'read with the key', 'compared only'];
  return <>{rows.map(([name, value, colour], index) => <g key={name}><Note x={8} y={28 + index * 34} anchor="start" tone={c.ink}>{name}</Note><Cell x={84} y={10 + index * 34} w={144} h={27} tone={colour} mono strong={index === 0}>{value}</Cell><Note x={240} y={28 + index * 34} anchor="start">{uses[index]}</Note></g>)}</>;
}

function WhereCopiesGo() {
  return <>
    <Page x={156} y={62} w={88} h={54} tone={tone.key} strong title="Record" lines={['class: B']} />
    {[[58, 28, 'laptop', 'laptop', true], [342, 28, 'cloud', 'analysis', true], [58, 132, 'database', 'backup', true], [342, 132, 'server', 'old test', false]].map(([x, y, kind, name, known]) => <g key={name}>{link(`M${x < 200 ? 154 : 246} ${y < 80 ? 78 : 102}L${x < 200 ? 88 : 312} ${y}`, known ? tone.sealed : tone.bad, known ? undefined : '4 4')}<Device kind={kind} x={x} y={y} tone={known ? tone.sealed : tone.bad} /><Note x={x} y={y + 38} tone={known ? c.ink : tone.bad}>{name}</Note></g>)}
    <Note x={200} y={178} tone={tone.bad}>forgotten</Note>
  </>;
}

function WhoDecides() {
  return <>
    {[['owner', 'may it be used?', tone.key], ['steward', 'is it correct?', tone.sealed], ['custodian', 'is it safe?', tone.sealed], ['operator', 'does the work', tone.sealed]].map(([name, asks, colour], index) => <g key={name}><Person x={52 + index * 99} y={34} tone={colour} label={name} /><Note x={52 + index * 99} y={84}>{asks}</Note></g>)}
    <path d="M52 94V108H349V94" fill="none" stroke={tone.idle} strokeWidth="1.8" /><Page x={150} y={118} w={100} h={46} title="Patients" lines={['12,400 rows']} /><path d="M200 108V116" stroke={tone.idle} strokeWidth="1.8" />
  </>;
}

function RecoveryClocks() {
  const x = hour => 30 + (hour - 8) * 86;
  return <>
    <rect x={x(8)} y="54" width="86" height="28" fill={tone.bad} fillOpacity=".3" stroke={tone.bad} strokeWidth="2" /><rect x={x(9)} y="54" width="258" height="28" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="2" /><Note x={x(8.5)} y={73} tone={c.ink} halo="none">1 h lost</Note><Note x={x(10.5)} y={73} tone={c.ink} halo="none">3 h without service</Note>
    <path d={`M${x(8)} 96H${x(12)}`} stroke={c.axis} strokeWidth="1.8" />{[[8, 'backup'], [9, 'failure'], [12, 'back again']].map(([hour, name]) => <g key={hour}><path d={`M${x(hour)} 40V102`} stroke={c.ink} strokeWidth="2.2" /><Note x={x(hour)} y={30} anchor={hour === 8 ? 'start' : hour === 12 ? 'end' : 'middle'} tone={c.ink}>{name}</Note><Note x={x(hour)} y={119} mono>{String(hour).padStart(2, '0')}:00</Note></g>)}
    <Note x={x(8.5)} y={146} tone={tone.bad}>compare: RPO</Note><Note x={x(10.5)} y={146} tone={tone.limit}>compare: RTO</Note>
  </>;
}

function ReplicaAndBackup() {
  const file = (x, y, bad, label, time) => <g><Page x={x} y={y} w={78} h={46} tone={bad ? tone.bad : tone.good} lines={[bad ? '§§§§' : 'orders']} /><Note x={x + 39} y={y + 62} tone={c.ink}>{label}</Note>{time && <Note x={x + 39} y={y - 7} mono>{time}</Note>}</g>;
  return <>
    {file(14, 40, true, 'live copy', '10:00')}<Arrow x1={98} y1={62} x2={156} y2={62} color={tone.bad} /><Note x={127} y={50} tone={tone.bad}>at once</Note>{file(162, 40, true, 'replica', '10:00')}<Divider x={266} y2={118} />{file(294, 40, false, 'backup', '09:00')}<Padlock x={374} y={48} s={1.1} tone={tone.good} />
    <Note x={333} y={122} tone={tone.good}>cannot be changed</Note>
  </>;
}

function ReadySites() {
  return <>{[['cold site', []], ['warm site', ['server']], ['hot site', ['server', 'database', 'person']]].map(([name, has], index) => { const x = 68 + index * 132; return <g key={name}><Head x={x} y={18} anchor="middle">{name}</Head><path d={`M${x - 54} 50L${x} 28L${x + 54} 50V116H${x - 54}Z`} fill={tone.sealed} fillOpacity=".06" stroke={tone.sealed} strokeWidth="2" />{has.includes('server') && <Device kind="server" x={x - 30} y={86} />}{has.includes('database') && <Device kind="database" x={x + 4} y={86} />}{has.includes('person') && <Person x={x + 36} y={88} tone={tone.good} />}<Lines x={x} y={134} lines={[['empty rooms', 'with power'], ['machines,', 'no data yet'], ['machines,', 'data, people']][index]} /></g>; })}</>;
}

function OneCircuit() {
  const row = (y, title, one) => <g><Head y={y}>{title}</Head>{one ? <><Cell x={16} y={y + 24} w={74} h={28} tone={tone.bad} strong>circuit 1</Cell>{link(`M90 ${y + 38}H120V${y + 26}H150M120 ${y + 38}V${y + 52}H150`, tone.bad, '4 3')}</> : <><Cell x={16} y={y + 10} w={74} h={26} tone={tone.bad} strong>circuit 1</Cell><Cell x={16} y={y + 42} w={74} h={26} tone={tone.good} strong>circuit 2</Cell>{link(`M90 ${y + 24}H150`, tone.bad, '4 3')}{link(`M90 ${y + 54}H150`, tone.good)}</>}
    {[0, 1].map(index => <Cell key={index} x={154} y={y + (one ? 14 : 12) + index * 28} w={78} h={24} tone={!one && index ? tone.good : tone.bad}>supply {index + 1}</Cell>)}{link(`M234 ${y + 26}H262V${y + 38}H288M234 ${y + 53}H262V${y + 38}`, one ? tone.bad : tone.good)}<Device kind="server" x={312} y={y + 38} tone={one ? tone.bad : tone.good} /><Note x={340} y={y + 43} anchor="start" tone={one ? tone.bad : tone.good}>{one ? 'off' : 'runs'}</Note></g>;
  return <>{row(18, 'Two supplies on one circuit', true)}<Rule y={98} />{row(120, 'Two supplies on two circuits', false)}</>;
}

function UpAndDown() {
  return <>
    {Array.from({ length: 100 }, (_, index) => <rect key={index} x={20 + (index % 25) * 14.4} y={12 + Math.floor(index / 25) * 18} width="11.5" height="15" rx="2" fill={index === 99 ? tone.bad : tone.good} fillOpacity={index === 99 ? 0.8 : 0.3} stroke={index === 99 ? tone.bad : tone.good} />)}
    <Note x={20} y={104} anchor="start" tone={tone.good}>99 hours working</Note><Note x={380} y={104} anchor="end" tone={tone.bad}>1 hour of repair</Note><Label x={200} y={132} size={16}>99 ÷ 100 = 0.99</Label>
  </>;
}

export default {
  'objective-3-1': [200, WhoRunsWhat],
  'shared-sign-in': [188, SharedSignIn],
  'lost-site': [152, LostSite],
  'objective-3-2': [176, Zones],
  'two-laptops': [164, TwoLaptops],
  'whole-net-or-one-app': [146, WholeNetOrOneApp],
  'fail-open-closed': [196, FailOpenClosed],
  'objective-3-3': [184, FiveForms],
  'who-decides': [174, WhoDecides],
  'where-copies-go': [186, WhereCopiesGo],
  'objective-3-4': [156, RecoveryClocks],
  'ready-sites': [160, ReadySites],
  'one-circuit': [196, OneCircuit],
  'replica-and-backup': [132, ReplicaAndBackup],
  'up-and-down': [142, UpAndDown],
};
