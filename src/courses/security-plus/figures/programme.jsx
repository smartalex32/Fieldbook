import React from 'react';
import { Arrow, c, Cross, Device, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Disc, Envelope, Head, Lines, Note, Page, Person, Rule, tone, Verdict } from '../../../components/lab/SecurityFigure.jsx';

function RuleOnTwoLaptops() {
  return <>
    <Page x={8} y={22} w={130} h={96} tone={tone.limit} title="Standard" lines={['disk: encrypted', 'lock: 5 min', 'updates: 14 days']} />
    {[['A', ['yes', '5', '9'], [true, true, true]], ['B', ['yes', '30', '9'], [true, false, true]]].map(([name, values, ok], index) => { const x = 216 + index * 116; return <g key={name}><Head x={x} y={18} anchor="middle">laptop {name}</Head>{values.map((value, row) => <g key={row}><Cell x={x - 38} y={32 + row * 29} w={46} h={24} tone={ok[row] ? tone.good : tone.bad} strong={!ok[row]}>{value}</Cell><Verdict x={x + 26} y={44 + row * 29} ok={ok[row]} r={9} /></g>)}</g>; })}
    <Note x={200} y={142} tone={tone.bad}>Laptop B is easy to spot, because the rule has a number.</Note>
  </>;
}

function RuleToSteps() {
  return <>{[['Policy', ['A lost device', 'is reported', 'at once.'], tone.key], ['Standard', ['Blocked within', '1 hour of', 'the report.'], tone.limit], ['Procedure', ['1 check caller', '2 block device', '3 note time'], tone.sealed]].map(([name, lines, colour], index) => <g key={name}><Page x={8 + index * 132} y={14} w={118} h={88} tone={colour} title={name} lines={lines} />{index < 2 && <Arrow x1={127 + index * 132} y1={58} x2={139 + index * 132} y2={58} />}<Note x={67 + index * 132} y={124} tone={c.ink}>{['what we want', 'how to check it', 'what to do'][index]}</Note></g>)}</>;
}

function LossBlocks() {
  return <>
    <Head y={18}>What is at stake: $200,000</Head>{[0, 1, 2, 3].map(index => <rect key={index} x={8 + index * 96} y="28" width="92" height="34" rx="3" fill={index ? tone.idle : tone.bad} fillOpacity={index ? 0.1 : 0.45} stroke={index ? tone.idle : tone.bad} strokeWidth="1.8" />)}<Note x={54} y={50} tone={c.ink} halo="none">$50,000</Note><Note x={246} y={50}>not lost</Note><Note x={54} y={80} tone={tone.bad}>25% per event</Note><Rule y={94} />
    <Head y={116}>One event in two years</Head><rect x="8" y="126" width="188" height="34" rx="3" fill={tone.limit} fillOpacity=".12" stroke={tone.limit} strokeWidth="1.8" /><rect x="204" y="126" width="188" height="34" rx="3" fill={tone.limit} fillOpacity=".12" stroke={tone.limit} strokeWidth="1.8" /><rect x="130" y="130" width="50" height="26" rx="3" fill={tone.bad} fillOpacity=".5" /><Note x={60} y={148} tone={c.ink}>year 1</Note><Note x={298} y={148} tone={c.ink}>year 2</Note><Note x={200} y={182} tone={tone.bad}>$50,000 in two years: $25,000 a year on average</Note>
  </>;
}

function RiskGrid() {
  const names = ['low', 'medium', 'high'];
  return <>
    {[3, 2, 1].map((chance, row) => <g key={chance}><Note x={92} y={36 + row * 38} anchor="end" tone={c.ink}>{names[chance - 1]}</Note>{[1, 2, 3].map(harm => { const score = chance * harm; return <Cell key={harm} x={102 + (harm - 1) * 72} y={14 + row * 38} w={66} h={32} tone={score >= 6 ? tone.bad : score >= 3 ? tone.limit : tone.good} strong={score >= 6} size={15}>{score}</Cell>; })}</g>)}
    {names.map((name, index) => <Note key={name} x={135 + index * 72} y={144} tone={c.ink}>{name}</Note>)}<Head x={207} y={164} anchor="middle">impact</Head><Head x={8} y={16}>likelihood</Head>
    <Arrow x1={328} y1={30} x2={328} y2={72} color={tone.good} /><Lines x={338} y={48} anchor="start" lines={['less', 'likely']} /><Arrow x1={392} y1={126} x2={334} y2={126} color={tone.good} /><Note x={362} y={114}>less harm</Note>
  </>;
}

function BeforeAfterCost() {
  const w = thousand => thousand * 11.6;
  return <>
    <Head y={18}>Before</Head><rect x="8" y="26" width={w(25)} height="30" rx="3" fill={tone.bad} fillOpacity=".35" stroke={tone.bad} strokeWidth="1.8" /><Note x={8 + w(12.5)} y={46} tone={c.ink} halo="none">$25,000 expected loss</Note>
    <Head y={82}>After</Head><rect x="8" y="90" width={w(10)} height="30" rx="3" fill={tone.bad} fillOpacity=".35" stroke={tone.bad} strokeWidth="1.8" /><Note x={8 + w(5)} y={110} tone={c.ink} halo="none">$10,000</Note><rect x={8 + w(10)} y="90" width={w(12)} height="30" rx="3" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="1.8" /><Note x={8 + w(16)} y={110} tone={c.ink} halo="none">$12,000 cost</Note><rect x={8 + w(22)} y="90" width={w(3)} height="30" fill={tone.good} fillOpacity=".5" stroke={tone.good} strokeWidth="1.8" />
    <Note x={8 + w(25) + 8} y={110} anchor="start" tone={tone.good}>$3,000 saved</Note>
  </>;
}

function WhoseMinutes() {
  const x = hour => 60 + hour * 13.6;
  return <>
    <Note x={8} y={46} anchor="start" tone={c.ink}>one day</Note><rect x={x(0)} y="28" width={24 * 13.6} height="28" fill={tone.idle} fillOpacity=".08" stroke={tone.idle} /><rect x={x(8)} y="28" width={12 * 13.6} height="28" fill={tone.sealed} fillOpacity=".15" stroke={tone.sealed} strokeWidth="1.8" /><Note x={x(14)} y={20} tone={tone.sealed}>hours that count</Note>
    <rect x={x(2)} y="28" width={3 * 13.6} height="28" fill={tone.bad} fillOpacity=".5" /><rect x={x(18)} y="28" width={13.6} height="28" fill={tone.bad} fillOpacity=".5" />{[0, 8, 20, 24].map(hour => <Note key={hour} x={x(hour)} y={74} mono>{hour}</Note>)}<Rule y={88} />
    <Note x={104} y={112} tone={c.ink}>supplier: 1 h of 12 h</Note><Label x={104} y={134} size={16} tone={tone.limit}>91.7%</Label><Note x={300} y={112} tone={c.ink}>you: 4 h of 24 h</Note><Label x={300} y={134} size={16} tone={tone.bad}>83.3%</Label>
  </>;
}

function ReportScope() {
  const x = month => 98 + month * 24;
  return <>{[['region A', true], ['region B', false]].map(([name, covered], row) => <g key={name}><Note x={8} y={46 + row * 40} anchor="start" tone={c.ink}>{name}</Note><rect x={x(0)} y={28 + row * 40} width="288" height="28" fill={tone.idle} fillOpacity=".08" stroke={tone.idle} />{covered && <Cell x={x(0)} y={28} w={216} h={28} tone={tone.good} strong>examined</Cell>}</g>)}
    <circle cx={x(10)} cy="82" r="9" fill={tone.bad} /><Note x={x(10) - 14} y={87} anchor="end" tone={tone.bad}>your data, November</Note>{['Jan', 'Sep', 'Dec'].map((name, index) => <Note key={name} x={x([0.5, 8.5, 11.5][index])} y={118} mono>{name}</Note>)}</>;
}

function WayOut() {
  const row = (y, form, ok) => <g><Device kind="server" x={34} y={y} label={ok ? undefined : undefined} /><Arrow x1={62} y1={y} x2={118} y2={y} /><Page x={126} y={y - 24} w={96} h={48} tone={ok ? tone.good : tone.bad} title={form} lines={['contacts']} /><Arrow x1={228} y1={y} x2={300} y2={y} color={ok ? tone.good : tone.bad} dashed={ok ? undefined : '5 4'} /><Verdict x={264} y={y} ok={ok} r={9} /><Device kind="server" x={330} y={y} tone={ok ? tone.good : tone.idle} /></g>;
  return <><Note x={8} y={14} anchor="start">old supplier</Note><Note x={330} y={14}>new supplier</Note>{row(50, 'table.csv', true)}{row(112, 'own.x7', false)}<Note x={366} y={117} tone={tone.bad}>?</Note></>;
}

function HoldAndSchedule() {
  const x = year => 104 + (year - 2020) * 44;
  return <>{[['invoice 1', 2020, 2023, 2023], ['invoice 2', 2021, 2024, 2026]].map(([name, from, due, end], row) => <g key={name}><Note x={8} y={44 + row * 42} anchor="start" tone={c.ink}>{name}</Note><Cell x={x(from)} y={26 + row * 42} w={(due - from) * 44} h={28} tone={tone.sealed}>3 years</Cell>{end > due ? <Cell x={x(due)} y={26 + row * 42} w={(end - due) * 44} h={28} tone={tone.key} strong>on hold</Cell> : <Note x={x(2023.5) + 8} y={45 + row * 42} anchor="start">destroyed</Note>}</g>)}
    <path d={`M${x(2023.5)} 18V122`} stroke={tone.key} strokeWidth="2.4" strokeDasharray="5 4" /><Note x={x(2023.5)} y={14} tone={tone.key}>dispute begins</Note>{[2020, 2022, 2024, 2026].map(year => <Note key={year} x={x(year)} y={138} mono>{year}</Note>)}</>;
}

function DecidesAndHolds() {
  return <>
    <Person x={36} y={58} tone={tone.open} label="customer" /><Arrow x1={62} y1={58} x2={112} y2={58} color={tone.open} /><Cell x={118} y={32} w={112} h={52} tone={tone.key} strong>booking firm</Cell><Arrow x1={236} y1={58} x2={274} y2={58} color={tone.key} /><Cell x={280} y={32} w={112} h={52} tone={tone.sealed}>storage firm</Cell>
    <Note x={174} y={106} tone={tone.key}>decides why and how</Note><Note x={336} y={106} tone={tone.sealed}>follows orders</Note><Head x={174} y={22} anchor="middle">controller</Head><Head x={336} y={22} anchor="middle">processor</Head>
  </>;
}

function ClaimAndRecords() {
  return <>
    <Page x={8} y={24} w={112} h={62} tone={tone.key} title="Statement" lines={['4 reviews done']} /><Head x={158} y={18}>What the folder holds</Head>{['Q1', 'Q2', 'Q3', 'Q4'].map((name, index) => <g key={name}><Page x={154 + index * 60} y={30} w={52} h={48} tone={index === 2 ? tone.bad : tone.good} dash={index === 2 ? '4 3' : undefined} lines={['', index === 2 ? '' : 'dated']} /><Note x={180 + index * 60} y={96} tone={c.ink}>{name}</Note></g>)}<Cross x={300} y={54} size={8} /><Note x={300} y={120} tone={tone.bad}>no record</Note>
  </>;
}

function SampleOfUnits() {
  const picked = new Set(['0-1', '0-6', '1-3', '1-8', '2-2', '2-5']);
  return <>{['north', 'south', 'west', 'harbour'].map((name, row) => <g key={name}><Note x={8} y={27 + row * 30} anchor="start" tone={c.ink}>{name}</Note>{Array.from({ length: 10 }, (_, index) => { const looked = picked.has(row + '-' + index); return <rect key={index} x={82 + index * 25} y={12 + row * 30} width="20" height="20" rx="2" fill={looked ? tone.good : tone.idle} fillOpacity={looked ? 0.6 : 0.08} stroke={looked ? tone.good : row === 3 ? tone.bad : tone.idle} strokeWidth="1.6" strokeDasharray={looked ? undefined : '3 3'} />; })}</g>)}<Note x={340} y={57} anchor="start" tone={tone.good}>6 of 40</Note><Lines x={340} y={112} anchor="start" lines={['none', 'here']} tone={tone.bad} /></>;
}

function HowMuchIsKnown() {
  return <>{[['known', 4], ['partly known', 2], ['unknown', 0]].map(([name, rooms], column) => { const x = 12 + column * 132; return <g key={name}><Head x={x + 54} y={18} anchor="middle">{name}</Head><rect x={x} y="28" width="108" height="84" fill="none" stroke={tone.sealed} strokeWidth="2.4" />{['web', 'mail', 'files', 'users'].map((room, index) => { const open = index < rooms; return <g key={room}><rect x={x + (index % 2) * 54} y={28 + Math.floor(index / 2) * 42} width="54" height="42" fill={open ? tone.good : tone.idle} fillOpacity={open ? 0.18 : 0.28} stroke={open ? tone.sealed : 'none'} />{open && <Note x={x + 27 + (index % 2) * 54} y={54 + Math.floor(index / 2) * 42} tone={c.ink}>{room}</Note>}</g>; })}{!rooms && <Label x={x + 54} y={77} size={20} tone={c.muted}>?</Label>}<Note x={x + 54} y={134}>{['full plans', 'some details', 'outside only'][column]}</Note></g>; })}</>;
}

function FortyFiveReports() {
  return <>
    {Array.from({ length: 180 }, (_, index) => { const column = index % 30; const row = Math.floor(index / 30); return <circle key={index} cx={21 + column * 12.3} cy={20 + row * 14} r="4.4" fill={index % 4 === row % 4 ? tone.good : tone.idle} fillOpacity={index % 4 === row % 4 ? 0.85 : 0.18} stroke={index % 4 === row % 4 ? tone.good : tone.idle} strokeWidth="1.2" />; })}
    <Note x={16} y={122} anchor="start" tone={tone.good}>45 reported</Note><Note x={384} y={122} anchor="end">180 received it</Note><Label x={200} y={146} size={16}>45 ÷ 180 = 25%</Label>
  </>;
}

function KnownNumber() {
  return <>
    <Envelope x={62} y={56} w={100} h={62} tone={tone.bad} /><Lines x={62} y={106} lines={['“new account,', 'call 555-0199”']} tone={tone.bad} />
    <path d="M118 44H190" stroke={tone.bad} strokeWidth="2.2" strokeDasharray="5 4" /><Verdict x={204} y={44} ok={false} r={10} /><Note x={222} y={49} anchor="start" tone={tone.bad}>the number in the message</Note><Arrow x1={118} y1={78} x2={186} y2={100} color={tone.good} /><Page x={192} y={76} w={118} h={50} tone={tone.good} title="Contacts" lines={['555-0110']} /><Verdict x={332} y={100} ok r={10} /><Note x={252} y={144} tone={tone.good}>the number you already had</Note>
  </>;
}

function EasyWay() {
  return <>{[['Button hidden', '5 steps', 5, tone.bad, 'few reports'], ['Button in the mail', '1 step', 1, tone.good, 'many reports']].map(([title, steps, count, colour, result], row) => { const y = 18 + row * 78; return <g key={title}><Head y={y}>{title}</Head><Person x={28} y={y + 32} />{Array.from({ length: count }, (_, index) => <Disc key={index} x={72 + index * 34} y={y + 32} r={11} tone={colour}>{index + 1}</Disc>)}<Arrow x1={62 + count * 34 - 8} y1={y + 32} x2={268} y2={y + 32} color={colour} /><Envelope x={300} y={y + 32} w={50} h={34} tone={colour} /><Note x={334} y={y + 30} anchor="start" tone={colour}>{result.split(' ')[0]}</Note><Note x={334} y={y + 46} anchor="start" tone={colour}>reports</Note></g>; })}<Rule y={78} /></>;
}

export default {
  'objective-5-1': [152, RuleOnTwoLaptops],
  'rule-to-steps': [134, RuleToSteps],
  'objective-5-2': [192, LossBlocks],
  'risk-grid': [174, RiskGrid],
  'before-after-cost': [130, BeforeAfterCost],
  'objective-5-3': [146, WhoseMinutes],
  'report-scope': [128, ReportScope],
  'way-out': [144, WayOut],
  'objective-5-4': [148, HoldAndSchedule],
  'decides-and-holds': [116, DecidesAndHolds],
  'claim-and-records': [130, ClaimAndRecords],
  'objective-5-5': [136, SampleOfUnits],
  'how-much-is-known': [144, HowMuchIsKnown],
  'objective-5-6': [156, FortyFiveReports],
  'known-number': [154, KnownNumber],
  'easy-way-to-report': [148, EasyWay],
};
