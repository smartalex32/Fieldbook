import React from 'react';
import { c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Arrow, Bubble, Button, Cell, Cursor, Heading, Lines, Person, Screen, Store, tone } from '../parts.jsx';

const parts = ['quotes', 'loans', 'notices', 'report'];

function ThreeFrames() {
  return <>{[['before', []], ['next step', [0]], ['later', [0, 2]]].map(([name, moved], frame) => { const x = 8 + frame * 139; return <g key={name}>
    <Label x={x + 53} y={20} size={13} weight={700}>{name}</Label><rect x={x} y="30" width="106" height="152" rx="8" fill={c.surface} stroke={c.axis} />
    {parts.map((part, index) => <Cell key={part} x={x + 9} y={39 + index * 35} w={88} h={28} tone={moved.includes(index) ? tone.next : tone.old} strong={moved.includes(index)}>{part}</Cell>)}
    {frame < 2 && <Arrow x1={x + 110} y1={106} x2={x + 134} y2={106} />}
  </g>; })}<Label x={200} y={206} size={13} weight={500}>the desk can work at every step</Label></>;
}

function TwoSeams() {
  return <>
    <Heading y={20}>Choose at the door</Heading><Person x={30} y={70} /><Arrow x1={48} y1={68} x2={72} y2={68} /><Cell x={76} y={50} w={76} h={36} tone={tone.limit} strong>router</Cell>
    <Arrow x1={154} y1={62} x2={206} y2={48} color={tone.old} /><Arrow x1={154} y1={74} x2={206} y2={92} color={tone.next} /><Cell x={210} y={32} w={182} h={34} tone={tone.old}>earlier application</Cell><Cell x={210} y={76} w={182} h={34} tone={tone.next}>new application</Cell>
    <path d="M8 128H392" stroke={c.line} /><Heading y={152}>Choose inside the program</Heading><Person x={30} y={208} /><Arrow x1={48} y1={206} x2={72} y2={206} />
    <rect x="76" y="164" width="316" height="86" rx="8" fill={tone.old} fillOpacity=".08" stroke={tone.old} strokeWidth="1.8" /><Label x={122} y={211} size={13} weight={500}>booking</Label><Arrow x1={152} y1={206} x2={172} y2={206} /><Cell x={176} y={190} w={62} h={34} tone={tone.limit} strong>fee?</Cell>
    <Arrow x1={240} y1={200} x2={264} y2={190} color={tone.old} /><Arrow x1={240} y1={214} x2={264} y2={226} color={tone.next} /><Cell x={268} y={172} w={116} h={32} tone={tone.old}>old function</Cell><Cell x={268} y={212} w={116} h={32} tone={tone.next}>new function</Cell>
  </>;
}

function SliceOrLayer() {
  const grid = (x, title, picked, colour, verdict) => <g><Heading x={x} y={20}>{title}</Heading>
    {['quotes', 'loans', 'notices'].map((name, col) => <Label key={name} x={x + 30 + col * 62} y={42} size={13} weight={500}>{name}</Label>)}
    {['screen', 'rules', 'data'].map((name, row) => [0, 1, 2].map(col => <Cell key={name + col} x={x + 1 + col * 62} y={50 + row * 34} w={58} h={30} tone={picked(col, row) ? tone.next : tone.old} strong={picked(col, row)}>{name}</Cell>))}
    <Label x={x + 92} y={174} size={13} tone={colour}>{verdict}</Label></g>;
  return <>{grid(8, 'One capability', col => col === 0, tone.good, 'only quoting changes')}{grid(208, 'One layer', (_, row) => row === 2, tone.stop, 'all three tasks change')}</>;
}

function OverlapCost() {
  const x = month => 70 + month * 38;
  return <>
    <rect x={x(2)} y="26" width={x(5) - x(2)} height="104" fill={tone.limit} fillOpacity=".13" /><Label x={x(3.5)} y={18} size={13} tone={tone.limit}>paying for both</Label>
    <Label x={8} y={57} anchor="start" size={13}>earlier</Label><Cell x={x(0)} y={36} w={x(5) - x(0)} h={32} tone={tone.old} /><Label x={8} y={107} anchor="start" size={13}>new</Label><Cell x={x(2)} y={86} w={x(8) - x(2)} h={32} tone={tone.next} />
    <path d={`M${x(5)} 26V142`} stroke={tone.good} strokeWidth="2.4" /><Label x={x(5) + 8} y={140} anchor="start" size={13} tone={tone.good}>agreed end date</Label>
    <path d={`M${x(0)} 154H${x(8)}`} stroke={c.axis} />{[0, 2, 5, 8].map(month => <Label key={month} x={x(month)} y={174} size={13} mono weight={500}>{month}</Label>)}<Label x={x(4)} y={194} size={13} weight={500}>months</Label>
  </>;
}

function QuoteFirst() {
  const row = (y, name, colour, effect, lines) => <g><Cell x={8} y={y} w={94} h={44} tone={tone.person}>{name}</Cell><Arrow x1={104} y1={y + 22} x2={130} y2={y + 22} /><Cell x={134} y={y} w={104} h={44} tone={colour} strong>{colour === tone.next ? 'new version' : 'earlier'}</Cell>{effect}<Lines x={392} y={y + 66} anchor="end" weight={500} lines={lines} /></g>;
  return <>
    {row(20, 'show a fee', tone.next, <g><Arrow x1={240} y1={42} x2={266} y2={42} /><Bubble x={270} y={26} w={122} tail={292}>“12.35”</Bubble></g>, ['nothing is stored, so switching back is easy'])}
    {row(118, 'accept a loan', tone.old, <g><Arrow x1={240} y1={140} x2={266} y2={140} /><Cell x={270} y={118} w={122} h={44} tone={tone.old} strong>loan ledger</Cell></g>, ['a lasting record: keep one writer for now'])}
  </>;
}

function RouteOneCapability() {
  return <>
    <Person x={46} y={48} /><Label x={46} y={82} size={13}>training desk</Label><Person x={46} y={168} /><Label x={46} y={202} size={13}>main desk</Label>
    <Cell x={132} y={86} w={76} h={48} tone={tone.limit} strong>router</Cell><Cell x={288} y={22} w={104} h={42} tone={tone.next} strong>new quotes</Cell><Cell x={288} y={132} w={104} h={42} tone={tone.old} strong>earlier app</Cell><Cell x={288} y={206} w={104} h={36} tone={tone.old}>loan ledger</Cell>
    <Arrow x1={66} y1={48} x2={134} y2={82} color={tone.person} /><Arrow x1={66} y1={164} x2={134} y2={138} color={tone.person} /><Arrow x1={210} y1={98} x2={284} y2={50} color={tone.next} /><Arrow x1={210} y1={122} x2={284} y2={150} color={tone.old} /><Arrow x1={340} y1={176} x2={340} y2={202} color={tone.old} />
    <Label x={224} y={56} anchor="end" size={13} tone={tone.next}>its quotes</Label><Label x={270} y={176} anchor="end" size={13}>everything else</Label><Label x={330} y={194} anchor="end" size={13} weight={500}>all saves</Label>
  </>;
}

function ShadowOrLive() {
  const panel = (x, title, live) => <g><Heading x={x} y={20}>{title}</Heading><Person x={x + 14} y={96} /><Arrow x1={x + 30} y1={94} x2={x + 42} y2={94} color={tone.person} /><Cell x={x + 45} y={79} w={50} h={30} tone={tone.limit} strong>router</Cell>
    <Cell x={x + 112} y={36} w={72} h={36} tone={tone.old}>earlier</Cell><Cell x={x + 112} y={118} w={72} h={36} tone={tone.next} strong={live}>new</Cell>
    <Arrow x1={x + 74} y1={76} x2={x + 108} y2={56} color={tone.old} />{live ? <Arrow x1={x + 74} y1={112} x2={x + 108} y2={134} color={tone.next} />
      : <><Wire d={`M${x + 74} 112L${x + 100} 129`} tone={tone.next} dash="4 3" /><Arrow x1={x + 99} y1={128} x2={x + 108} y2={134} color={tone.next} /><Label x={x + 74} y={138} anchor="end" size={13} tone={tone.next}>copy</Label></>}</g>;
  return <>
    {panel(8, 'Shadow: a copy', false)}<Label x={156} y={90} size={13} tone={tone.old}>answers</Label><Label x={148} y={174} size={13} weight={500}>only compared</Label>
    {panel(208, 'Live: a small group', true)}<Label x={384} y={90} anchor="end" size={13} tone={tone.old}>most staff</Label><Label x={384} y={174} anchor="end" size={13} tone={tone.next}>a few staff</Label>
  </>;
}

function AroundTheRouter() {
  return <>
    <Person x={30} y={48} /><Arrow x1={48} y1={46} x2={82} y2={46} /><Cell x={86} y={28} w={76} h={36} tone={tone.limit} strong>router</Cell><Arrow x1={164} y1={46} x2={246} y2={46} color={tone.next} /><Cell x={250} y={28} w={142} h={36} tone={tone.next}>new: 100%</Cell>
    <Cell x={8} y={112} w={154} h={36} tone={tone.person}>month-end job</Cell><Arrow x1={164} y1={130} x2={246} y2={130} color={tone.stop} /><Cell x={250} y={112} w={142} h={36} tone={tone.old} strong>earlier: still used</Cell>
    <Label x={200} y={92} size={13} tone={tone.stop}>never passes the router</Label>
  </>;
}

function SocketAndPlugs() {
  return <>
    <Cell x={8} y={74} w={100} h={52} tone={tone.person}>booking</Cell><Arrow x1={110} y1={100} x2={138} y2={100} />
    <path d="M142 62H238V138H142Z" fill={tone.limit} fillOpacity=".14" stroke={tone.limit} strokeWidth="2.2" /><Lines x={190} y={91} lines={['give text,', 'get a fee']} gap={20} halo="none" />
    <path d="M238 82h12M238 118h12" stroke={tone.limit} strokeWidth="5" />
    <Cell x={256} y={74} w={136} h={52} tone={tone.old} strong>old calculator</Cell><path d="M250 82h8M250 118h8" stroke={tone.old} strokeWidth="5" />
    <Cell x={256} y={162} w={136} h={52} tone={tone.next} dash="6 4">new calculator</Cell><path d="M244 170h12M244 206h12" stroke={tone.next} strokeWidth="5" /><Label x={234} y={193} anchor="end" size={13} tone={tone.next}>fits the same socket</Label>
    <Label x={190} y={46} size={13} tone={tone.limit}>interface</Label>
  </>;
}

function TwoReleases() {
  const row = (y, title, both) => <g><Heading y={y}>{title}</Heading><Cell x={8} y={y + 26} w={86} h={36} tone={tone.person}>callers</Cell><Arrow x1={96} y1={y + 44} x2={124} y2={y + 44} /><Cell x={128} y={y + 26} w={90} h={36} tone={tone.limit}>interface</Cell>
    <Arrow x1={220} y1={y + (both ? 38 : 44)} x2={258} y2={y + (both ? 28 : 44)} color={tone.old} /><Cell x={262} y={y + (both ? 10 : 26)} w={130} h={34} tone={tone.old}>old calculator</Cell>
    {both && <><Arrow x1={220} y1={y + 52} x2={258} y2={y + 66} color={tone.next} /><Cell x={262} y={y + 50} w={130} h={34} tone={tone.next}>new calculator</Cell></>}</g>;
  return <>{row(20, 'Release 1: only the call changes', false)}<path d="M8 96H392" stroke={c.line} />{row(120, 'Release 2: only the calculator changes', true)}</>;
}

function Scaffold() {
  return <>
    <Heading y={20}>During the switch</Heading><Heading x={218} y={20}>After the clean-up</Heading>
    <Cell x={8} y={34} w={174} h={34} tone={tone.good} strong>fee interface</Cell><Cell x={8} y={78} w={174} h={34} tone={tone.next}>new calculator</Cell><Cell x={8} y={122} w={174} h={34} tone={tone.old} dash="5 4">old calculator</Cell><Cell x={8} y={166} w={174} h={34} tone={tone.limit} dash="5 4">temporary switch</Cell>
    <Cell x={218} y={34} w={174} h={34} tone={tone.good} strong>fee interface</Cell><Cell x={218} y={78} w={174} h={34} tone={tone.next}>new calculator</Cell>
    <Cross x={236} y={139} /><Label x={252} y={144} anchor="start" size={13}>removed</Label><Cross x={236} y={183} /><Label x={252} y={188} anchor="start" size={13}>removed</Label>
  </>;
}

function WhoIsRight() {
  return <>
    <Store x={8} y={34} w={142} title="text, trusted" tone={tone.old} rows={[['R2', '"9"', tone.good]]} /><Store x={250} y={34} w={142} title="number, a copy" tone={tone.next} rows={[['R2', '7', tone.stop]]} />
    <Label x={200} y={64} size={20} tone={tone.stop}>≠</Label><Label x={200} y={90} size={13}>which one?</Label>
    <Arrow x1={152} y1={112} x2={246} y2={112} color={tone.good} /><Label x={200} y={134} size={13} tone={tone.good}>repair from the trusted copy</Label>
  </>;
}

function ExpandMigrateContract() {
  const stage = (index, name, old, next, users) => { const x = 8 + index * 134; return <g key={name}>
    <Label x={x + 58} y={20} size={13} weight={700}>{name}</Label><rect x={x} y="30" width="116" height="66" rx="7" fill={c.surface} stroke={c.axis} />
    {old && <Cell x={x + 7} y={40} w={next ? 48 : 102} h={46} tone={tone.old} strong mono>"7"</Cell>}{next && <Cell x={old ? x + 61 : x + 7} y={40} w={old ? 48 : 102} h={46} tone={tone.next} strong mono dash={next === 'empty' ? '5 4' : undefined}>{next === 'empty' ? '' : '7'}</Cell>}
    <Lines x={x + 58} y={118} gap={18} weight={500} lines={users} />{index < 2 && <Arrow x1={x + 118} y1={63} x2={x + 131} y2={63} />}
  </g>; };
  return <>{stage(0, 'expand', true, 'empty', ['add the number', 'field, still empty'])}{stage(1, 'migrate', true, 'full', ['fill it, then move', 'the readers'])}{stage(2, 'contract', false, 'full', ['drop the text', 'when nobody', 'needs it'])}</>;
}

function FourPairs() {
  const cell = (x, y, ok, text) => <g><rect x={x} y={y} width="118" height="60" rx="6" fill={ok ? tone.good : tone.stop} fillOpacity=".14" stroke={ok ? tone.good : tone.stop} strokeWidth="1.8" />{ok ? <Tick x={x + 59} y={y + 20} /> : <Cross x={x + 59} y={y + 20} />}<Label x={x + 59} y={y + 48} size={13} halo="none">{text}</Label></g>;
  return <>
    <Label x={205} y={20} size={13} weight={700}>old service</Label><Label x={333} y={20} size={13} weight={700}>new service</Label><Label x={205} y={40} size={13} mono weight={500}>days</Label><Label x={333} y={40} size={13} mono weight={500}>days, policy</Label>
    <Lines x={8} y={76} anchor="start" gap={19} lines={['old client', 'strict']} /><Lines x={8} y={146} anchor="start" gap={19} lines={['new client', 'policy optional']} />
    {cell(146, 52, true, 'works')}{cell(274, 52, false, 'extra field!')}{cell(146, 122, true, 'works')}{cell(274, 122, true, 'works')}
    <Label x={200} y={206} size={13} weight={500}>testing only new with new misses the failure</Label>
  </>;
}

function CentsAdapter() {
  return <>
    <Cell x={8} y={62} w={96} h={44} tone={tone.next} strong>new service</Cell><Label x={128} y={52} size={13} mono>1230</Label><Arrow x1={106} y1={84} x2={148} y2={84} color={tone.next} />
    <Cell x={152} y={62} w={92} h={44} tone={tone.limit} strong>adapter</Cell><Label x={272} y={52} size={13} mono>"12.30"</Label><Arrow x1={246} y1={84} x2={292} y2={84} color={tone.old} /><Cell x={296} y={62} w={96} h={44} tone={tone.old} strong>old receipt</Cell>
    <path d="M56 110V136H344V118" fill="none" stroke={tone.stop} strokeWidth="2" strokeDasharray="6 4" /><Arrow x1={344} y1={122} x2={344} y2={112} color={tone.stop} /><Label x={200} y={158} size={13} tone={tone.stop}>without it the receipt prints 1230</Label>
  </>;
}

function MockMisses() {
  return <>
    <Heading y={20}>With a stand-in</Heading><Cell x={8} y={32} w={110} h={40} tone={tone.next}>new service</Cell><Arrow x1={120} y1={52} x2={236} y2={52} /><Label x={178} y={43} size={13} mono weight={500}>days, policy</Label><Cell x={240} y={32} w={118} h={40} tone={tone.rest} dash="5 4">mock client</Cell><Tick x={378} y={52} />
    <Heading y={112}>With the real client</Heading><Cell x={8} y={124} w={110} h={40} tone={tone.next}>new service</Cell><Arrow x1={120} y1={144} x2={236} y2={144} /><Label x={178} y={135} size={13} mono weight={500}>days, policy</Label><Cell x={240} y={124} w={118} h={40} tone={tone.old} strong>strict client</Cell><Cross x={378} y={144} />
    <Label x={200} y={192} size={13} weight={500}>the mock never learned that extra fields are refused</Label>
  </>;
}

function WriterBypass() {
  const lane = (y, name, both, colour) => <g><Cell x={8} y={y} w={116} h={40} tone={colour}>{name}</Cell><Arrow x1={126} y1={y + 14} x2={206} y2={y + 14} color={tone.old} /><Cell x={210} y={y} w={86} h={40} tone={tone.old} mono>"9"</Cell>
    {both ? <Wire d={`M126 ${y + 28}H200V${y + 50}H349V${y + 48}`} tone={tone.next} /> : null}{both && <Arrow x1={349} y1={y + 50} x2={349} y2={y + 42} color={tone.next} />}<Cell x={306} y={y} w={86} h={40} tone={both ? tone.good : tone.stop} strong mono>{both ? '9' : '7'}</Cell></g>;
  return <>
    <Label x={253} y={20} size={13} weight={700}>text</Label><Label x={349} y={20} size={13} weight={700}>number</Label>
    {lane(32, 'new writer', true, tone.next)}{lane(114, 'old writer', false, tone.old)}<Label x={349} y={176} size={13} tone={tone.stop}>left behind</Label><Label x={8} y={176} anchor="start" size={13} weight={500}>knows only the text field</Label>
  </>;
}

function LateEdit() {
  const frame = (index, title, rows, note, colour) => { const x = 8 + index * 134; return <g key={title}>
    <Label x={x + 58} y={20} size={13} weight={700}>{title}</Label><rect x={x} y="30" width="116" height="122" rx="6" fill={c.surface} stroke={c.axis} />
    <Label x={x + 54} y={48} size={13} weight={500} halo="none">text</Label><Label x={x + 95} y={48} size={13} weight={500} halo="none">no.</Label>
    {rows.map(([key, text, number, tint], row) => <g key={key}>{tint && <rect x={x + 4} y={55 + row * 31} width="108" height="27" rx="4" fill={tint} fillOpacity=".2" stroke={tint} />}<Label x={x + 18} y={73 + row * 31} size={13} weight={500} halo="none">{key}</Label><Label x={x + 54} y={73 + row * 31} size={13} mono halo="none">{text}</Label><Label x={x + 95} y={73 + row * 31} size={13} mono halo="none">{number}</Label></g>)}
    <Lines x={x + 58} y={174} gap={18} tone={colour} lines={note} />{index < 2 && <Arrow x1={x + 118} y1={91} x2={x + 131} y2={91} />}
  </g>; };
  return <>
    {frame(0, '1 copied', [['R1', '"00"', '0'], ['R2', '"7"', '7'], ['R3', '"14"', '14']], ['3 and 3 values', 'all agree'], tone.good)}
    {frame(1, '2 late edit', [['R1', '"00"', '0'], ['R2', '"9"', '7', tone.limit], ['R3', '"14"', '14']], ['an old writer', 'changes R2'], tone.limit)}
    {frame(2, '3 compared', [['R1', '"00"', '0'], ['R2', '"9"', '7', tone.stop], ['R3', '"14"', '14']], ['still 3 and 3,', 'R2 differs'], tone.stop)}
  </>;
}

function BackfillCursor() {
  return <>
    {Array.from({ length: 12 }, (_, index) => { const done = index < 8; return <g key={index}><rect x={8 + index * 32.2} y="46" width="28" height="36" rx="4" fill={done ? tone.next : 'none'} fillOpacity=".3" stroke={done ? tone.next : c.axis} strokeWidth="1.6" strokeDasharray={done ? undefined : '4 3'} /><Label x={22 + index * 32.2} y={69} size={13} mono weight={500} halo="none">{index + 1}</Label></g>; })}
    {[0, 1, 2].map(batch => <g key={batch}><path d={`M${8 + batch * 128.8} 92v6h124v-6`} fill="none" stroke={batch < 2 ? tone.good : tone.limit} strokeWidth="2" /><Label x={70 + batch * 128.8} y={118} size={13} tone={batch < 2 ? tone.good : tone.limit}>{['batch 1 saved', 'batch 2 saved', 'interrupted'][batch]}</Label></g>)}
    <path d="M264 20V84" stroke={tone.limit} strokeWidth="2.6" /><Label x={256} y={28} anchor="end" size={13} tone={tone.limit}>bookmark: 8 done</Label><Label x={272} y={28} anchor="start" size={13}>resume at 9</Label>
  </>;
}

function RangeCheck() {
  const row = (y, name, match, good) => <g><Label x={8} y={y + 20} anchor="start" size={13}>{name}</Label><Cell x={150} y={y} w={70} h={30} tone={tone.old} mono>"9"</Cell><Cell x={236} y={y} w={62} h={30} tone={tone.next} mono>7</Cell>{good ? <Tick x={322} y={y + 15} /> : <Cross x={322} y={y + 15} />}<Label x={338} y={y + 20} anchor="start" size={13} tone={good ? tone.good : tone.stop}>{match}</Label></g>;
  return <>{row(18, 'is 7 from 0 to 30?', 'passes', true)}{row(64, 'how many values?', '3 and 3', true)}{row(110, 'same for R2?', 'differs', false)}<Label x={200} y={168} size={13} weight={500}>only the last check compares the two values</Label></>;
}

function SameTaskTwoScreens() {
  const screen = (x, title, colour, keep) => <g><Heading x={x} y={20} tone={colour}>{title}</Heading><Screen x={x} y={30} w={150} h={100} title="Loan R1" tone={colour}><Label x={x + 12} y={76} anchor="start" size={13} weight={500} halo="none">Notice</Label><Cell x={x + 78} y={60} w={58} h={26} tone={tone.rest} mono>0</Cell><Button x={x + 12} y={94} w={keep} h={28} tone={colour} strong>Save</Button></Screen></g>;
  return <>
    {screen(8, 'Earlier screen', tone.old, 66)}{screen(242, 'New screen', tone.next, 126)}
    <Arrow x1={82} y1={134} x2={166} y2={174} color={tone.old} /><Arrow x1={318} y1={134} x2={234} y2={174} color={tone.next} /><Cell x={130} y={178} w={140} h={36} tone={tone.good} strong>one writer</Cell>
    <Label x={200} y={236} size={13}>both must say: “Notice on the due date”</Label>
  </>;
}

function OldTab() {
  const x = minutes => 24 + minutes * 11.6;
  return <>
    <path d={`M${x(0)} 96H${x(30)}`} stroke={c.axis} strokeWidth="2" />{[['09:00', 0], ['09:10', 10], ['09:25', 25]].map(([time, at]) => <g key={time}><path d={`M${x(at)} 90v12`} stroke={c.ink} strokeWidth="2" /><Label x={x(at)} y={120} size={13} mono weight={500}>{time}</Label></g>)}
    <Cell x={x(0)} y={52} w={x(25) - x(0)} h={26} tone={tone.old}>old tab stays open</Cell><Cell x={x(10)} y={16} w={x(30) - x(10)} h={26} tone={tone.next}>new screen is live</Cell>
    <Label x={x(0)} y={142} size={13} anchor="start" weight={500}>opened</Label><Label x={x(10)} y={142} size={13} weight={500}>release</Label><Label x={x(25)} y={142} size={13} tone={tone.old}>old tab saves</Label>
  </>;
}

function HiddenButton() {
  return <>
    <Heading y={20}>Without permission to change loans</Heading><Screen x={8} y={32} w={150} h={84} title="Loan R1" tone={tone.next}><Button x={22} y={70} w={90} tone={tone.rest} dash="5 4">no button</Button></Screen>
    <Person x={36} y={158} /><Label x={60} y={162} anchor="start" size={13} mono weight={500}>PUT /loans/R1</Label>
    <Wire d="M162 74H248" tone={tone.rest} dash="3 5" /><Label x={204} y={64} size={13} weight={500}>nothing sent</Label><Arrow x1={166} y1={158} x2={248} y2={158} color={tone.stop} />
    <rect x="252" y="32" width="140" height="148" rx="8" fill={tone.old} fillOpacity=".08" stroke={tone.old} strokeWidth="1.8" /><Label x={322} y={54} size={13} weight={700}>service</Label><Cell x={264} y={136} w={116} h={34} tone={tone.good} strong>refused</Cell><Label x={322} y={120} size={13} weight={500}>checks again</Label>
    <Label x={204} y={184} size={13} tone={tone.stop}>direct request</Label><Cursor x={108} y={88} tone={tone.person} />
  </>;
}

export default {
  'move-one-part-at-a-time': [220, ThreeFrames],
  'two-seams': [262, TwoSeams],
  'choose-a-migration-slice': [188, SliceOrLayer],
  'overlap-cost': [206, OverlapCost],
  'quote-first': [200, QuoteFirst],
  'route-by-capability': [254, RouteOneCapability],
  'shadow-or-live': [188, ShadowOrLive],
  'around-the-router': [162, AroundTheRouter],
  'switch-behind-an-interface': [226, SocketAndPlugs],
  'two-releases': [216, TwoReleases],
  scaffold: [212, Scaffold],
  'who-is-right': [148, WhoIsRight],
  'keep-two-versions-working': [168, ExpandMigrateContract],
  'evolve-api-contracts': [220, FourPairs],
  'cents-adapter': [172, CentsAdapter],
  'mock-misses': [206, MockMisses],
  'writer-bypass': [190, WriterBypass],
  'migrate-data-formats': [206, LateEdit],
  'backfill-cursor': [132, BackfillCursor],
  'range-check': [182, RangeCheck],
  'replace-a-frontend-route': [250, SameTaskTwoScreens],
  'old-tab': [156, OldTab],
  'hidden-button': [198, HiddenButton],
};
