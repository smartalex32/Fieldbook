import React from 'react';
import { c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Arrow, Cell, Heading, Lines, Paper, Step, tone } from '../parts.jsx';

function OneChangeAtATime() {
  const box = (x, y, w, name, colour, strong) => <Cell x={x} y={y} w={w} h={36} tone={colour} strong={strong}>{name}</Cell>;
  return <>
    <Heading y={20}>Both at once</Heading>{box(8, 32, 116, 'Java and library', tone.next, true)}<Arrow x1={126} y1={50} x2={152} y2={50} />{box(156, 32, 92, 'fee 12.34', tone.stop, true)}<Label x={262} y={55} anchor="start" size={13} tone={tone.stop}>which one did it?</Label>
    <path d="M8 88H392" stroke={c.line} /><Heading y={112}>One after the other</Heading>{box(8, 124, 74, 'Java', tone.next, true)}<Arrow x1={84} y1={142} x2={98} y2={142} />{box(102, 124, 92, 'fee 12.35', tone.good)}<Arrow x1={196} y1={142} x2={210} y2={142} />{box(214, 124, 74, 'library', tone.next, true)}<Arrow x1={290} y1={142} x2={300} y2={142} />{box(302, 124, 90, 'fee 12.34', tone.stop, true)}
    <Label x={251} y={182} size={13} tone={tone.stop}>the second change did it</Label>
  </>;
}

function FixedExamples() {
  return <>
    <Paper x={8} y={20} w={112} h={146} tone={tone.good}><Label x={20} y={42} anchor="start" size={13} weight={700} halo="none">agreed</Label><Lines x={20} y={72} anchor="start" gap={24} mono weight={500} halo="none" lines={['12.345', '→ 12.35', 'notice 0', '→ 0 days']} /></Paper>
    {[['old Java', tone.old, true], ['new Java', tone.next, true], ['new Java, new code', tone.next, false]].map(([name, colour, ok], index) => { const y = 20 + index * 52; return <g key={name}><Arrow x1={124} y1={93} x2={158} y2={y + 21} color={tone.good} /><Cell x={162} y={y} w={166} h={42} tone={colour}>{name}</Cell>{ok ? <Tick x={354} y={y + 21} /> : <Cross x={354} y={y + 21} />}</g>; })}
    <Label x={200} y={192} size={13} weight={500}>the examples stay, the tools move</Label>
  </>;
}

function BuildAndRun() {
  return <>
    {[['FeeQuote.java', 'what you edit', tone.person, 126], ['FeeQuote.class', 'what is built', tone.next, 132], ['Java 25', 'what runs it', tone.good, 82]].map(([name, note, colour, w], index) => { const x = [4, 154, 310][index]; return <g key={name}>
      {index < 2 ? <Paper x={x} y={54} w={w} h={64} tone={colour}><Label x={x + w / 2} y={92} size={13} mono weight={500} halo="none">{name}</Label></Paper> : <Cell x={x} y={54} w={w} h={64} tone={colour} strong>{name}</Cell>}<Label x={x + w / 2} y={142} size={13} weight={500}>{note}</Label></g>; })}
    <Arrow x1={132} y1={86} x2={151} y2={86} /><Arrow x1={288} y1={86} x2={307} y2={86} /><Label x={143} y={42} size={13}>javac compiles</Label><Label x={290} y={42} size={13}>java runs</Label>
    <Label x={200} y={176} size={13}>a changed fee can come from any of the three</Label>
  </>;
}

function TwoJavas() {
  return <>
    <Paper x={4} y={58} w={132} h={64} tone={tone.next}><Label x={70} y={96} size={13} mono weight={500} halo="none">FeeQuote.class</Label></Paper><Label x={69} y={146} size={13} weight={500}>one built file</Label>
    <Arrow x1={140} y1={80} x2={196} y2={48} /><Arrow x1={140} y1={100} x2={196} y2={132} /><Cell x={200} y={26} w={100} h={44} tone={tone.old} strong>Java 21</Cell><Cell x={200} y={110} w={100} h={44} tone={tone.next} strong>Java 25</Cell>
    <Arrow x1={302} y1={48} x2={326} y2={48} /><Arrow x1={302} y1={132} x2={326} y2={132} /><Cell x={330} y={32} w={62} h={32} tone={tone.good} mono>12.35</Cell><Cell x={330} y={116} w={62} h={32} tone={tone.good} mono>12.35</Cell>
    <Label x={200} y={184} size={13}>a difference here could only come from Java</Label>
  </>;
}

function DeclaredOrLoaded() {
  return <>
    <Paper x={8} y={24} w={150} h={120} tone={tone.rest}><Label x={20} y={46} anchor="start" size={13} weight={700} halo="none">package list</Label><Lines x={20} y={74} anchor="start" gap={24} mono weight={500} halo="none" lines={['fees 2.1', 'dates 4.0', 'json 1.8']} /></Paper>
    <Paper x={242} y={24} w={150} h={120} tone={tone.old}><Label x={254} y={46} anchor="start" size={13} weight={700} halo="none">seen running</Label><Lines x={254} y={74} anchor="start" gap={24} mono weight={500} halo="none" lines={['fees 1.9', 'dates 4.0']} /><Label x={254} y={122} anchor="start" size={13} mono weight={500} tone={c.muted} halo="none">json: not used</Label></Paper>
    <Label x={200} y={76} size={18} tone={tone.stop}>≠</Label><Label x={200} y={100} size={18} tone={tone.good}>=</Label>
    <Label x={392} y={168} anchor="end" size={13} tone={tone.stop}>a setting picked the older fees</Label>
  </>;
}

function CompileForTwentyOne() {
  const run = (y, name, version, twentyOne, twentyFive) => <g><Cell x={8} y={y} w={164} h={40} tone={tone.person} mono>{name}</Cell><Arrow x1={174} y1={y + 20} x2={194} y2={y + 20} /><Cell x={198} y={y} w={68} h={40} tone={tone.next} strong>{version}</Cell>{twentyOne ? <Tick x={308} y={y + 20} /> : <Cross x={308} y={y + 20} />}{twentyFive ? <Tick x={366} y={y + 20} /> : <Cross x={366} y={y + 20} />}</g>;
  return <>
    <Label x={232} y={20} size={13} weight={700}>class file</Label><Label x={308} y={20} size={13} weight={700}>on 21</Label><Label x={366} y={20} size={13} weight={700}>on 25</Label>
    {run(34, 'javac --release 21', '65', true, true)}{run(92, 'javac (JDK 25)', '69', false, true)}
    <Label x={200} y={162} size={13} weight={500}>Java 21 reads class files up to version 65</Label>
  </>;
}

function TieUpAndTieEven() {
  const line = (y, low, high, middle, same) => <g>
    <path d={`M60 ${y}H340`} stroke={c.axis} strokeWidth="2" /><path d={`M60 ${y - 8}v16M340 ${y - 8}v16`} stroke={c.axis} strokeWidth="2.2" /><circle cx="200" cy={y} r="7" fill={tone.limit} />
    <Label x={60} y={y + 26} size={13} mono>{low}</Label><Label x={200} y={y + 26} size={13} mono tone={tone.limit}>{middle}</Label><Label x={340} y={y + 26} size={13} mono>{high}</Label>
    <Arrow x1={212} y1={y - 12} x2={328} y2={y - 12} color={tone.good} /><Label x={270} y={y - 20} size={13} tone={tone.good}>half up</Label>
    {same ? <><Arrow x1={212} y1={y + 10} x2={328} y2={y + 10} color={tone.stop} /><Label x={272} y={y + 27} size={13} tone={tone.stop}>half even</Label></> : <><Arrow x1={188} y1={y - 12} x2={72} y2={y - 12} color={tone.stop} /><Label x={130} y={y - 20} size={13} tone={tone.stop}>half even</Label></>}
  </g>;
  return <>{line(56, '12.34', '12.35', '12.345', false)}<Label x={200} y={110} size={13}>4 is even, so the two rules disagree</Label><path d="M8 126H392" stroke={c.line} />{line(176, '12.35', '12.36', '12.355', true)}<Label x={200} y={230} size={13}>6 is even, so both choose 12.36</Label></>;
}

function IndependentAnswers() {
  const row = (y, title, expected, colour, verdict) => <g><Heading y={y}>{title}</Heading><Label x={209} y={y + 24} size={13} weight={500}>answer</Label><Label x={303} y={y + 24} size={13} weight={500}>expected</Label>
    <Cell x={8} y={y + 32} w={116} h={38} tone={tone.next}>new code</Cell><Arrow x1={126} y1={y + 51} x2={164} y2={y + 51} /><Cell x={168} y={y + 32} w={82} h={38} tone={tone.stop} mono>12.34</Cell><Cell x={262} y={y + 32} w={82} h={38} tone={colour} strong={expected === '12.35'} dash={expected === '12.35' ? undefined : '5 4'} mono>{expected}</Cell><Label x={366} y={y + 56} size={13} tone={colour}>{verdict}</Label></g>;
  return <>
    {row(20, 'Expected value copied from the new code', '12.34', tone.stop, 'pass')}<path d="M66 94V106H303V94" fill="none" stroke={tone.stop} strokeWidth="2" strokeDasharray="5 4" />
    <path d="M8 124H392" stroke={c.line} />{row(148, 'Expected value from the fee policy', '12.35', tone.good, 'fail')}
    <Label x={200} y={244} size={13} weight={500}>only the second check can find the wrong rounding</Label>
  </>;
}

function MixedFolder() {
  return <>
    <rect x="8" y="14" width="184" height="152" rx="8" fill={c.surface} stroke={c.axis} /><Label x={20} y={36} anchor="start" size={13} weight={700} halo="none">loan desk</Label>
    {[['booking.js', tone.old], ['report.js', tone.old], ['notice.ts', tone.next]].map(([name, colour], index) => <Cell key={name} x={20} y={48 + index * 38} w={160} h={30} tone={colour} mono strong={index === 2}>{name}</Cell>)}
    <Arrow x1={196} y1={90} x2={228} y2={90} /><Cell x={232} y={62} w={160} h={56} tone={tone.limit} strong>TypeScript check</Cell><Label x={312} y={142} size={13} weight={500}>reads both kinds</Label>
    <Label x={312} y={46} size={13} weight={500}>one file converted</Label>
  </>;
}

function NarrowingGates() {
  const gate = (x, lines) => <g><path d={`M${x} 42V206`} stroke={tone.limit} strokeWidth="3" /><Lines x={x} y={16} gap={17} lines={lines} size={13} /></g>;
  const row = (y, value, stop, verdict, colour) => <g><Cell x={8} y={y} w={58} h={28} tone={tone.person} mono>{value}</Cell><Arrow x1={68} y1={y + 14} x2={stop - 6} y2={y + 14} color={colour} /><Cell x={stop} y={y} w={86} h={28} tone={colour} strong>{verdict}</Cell></g>;
  return <>{gate(150, ['number,', 'or empty?'])}{gate(262, ['empty, or', 'whole 0 to 30?'])}{row(54, '"0"', 160, 'invalid', tone.stop)}{row(92, '31', 272, 'invalid', tone.stop)}{row(130, '0', 298, '0 days', tone.good)}{row(168, 'null', 298, '7 days', tone.good)}
    <Label x={200} y={230} size={13} weight={500}>only whole numbers in range and empty values pass</Label></>;
}

function OrOrNullish() {
  const values = [['missing', '7', '7'], ['null', '7', '7'], ['0', '7', '0'], ['3', '3', '3']];
  return <>
    <Label x={52} y={20} size={13} weight={700}>days</Label><Label x={176} y={20} size={13} mono>days || 7</Label><Label x={316} y={20} size={13} mono>days ?? 7</Label>
    {values.map(([value, or, nullish], index) => { const y = 32 + index * 38; return <g key={value}><Cell x={8} y={y} w={88} h={30} tone={tone.person} mono={value !== 'missing'}>{value}</Cell><Arrow x1={98} y1={y + 15} x2={130} y2={y + 15} /><Cell x={134} y={y} w={84} h={30} tone={index === 2 ? tone.stop : tone.good} strong={index === 2} mono>{or}</Cell><Cell x={274} y={y} w={84} h={30} tone={tone.good} strong={index === 2} mono>{nullish}</Cell>{index === 2 && <><Cross x={236} y={y + 15} size={5} /><Tick x={376} y={y + 15} /></>}</g>; })}
    <Label x={200} y={204} size={13}>the type check accepts both columns</Label>
  </>;
}

function TwoDoors() {
  return <>
    <Cell x={8} y={34} w={124} h={42} tone={tone.old}>older job</Cell><Cell x={8} y={130} w={124} h={42} tone={tone.next}>notice runner</Cell><Label x={174} y={44} size={13} mono>require</Label><Label x={174} y={140} size={13} mono>import</Label><Arrow x1={134} y1={55} x2={212} y2={55} color={tone.old} /><Arrow x1={134} y1={151} x2={212} y2={151} color={tone.next} />
    <rect x="216" y="14" width="176" height="178" rx="8" fill={c.surface} stroke={c.axis} strokeWidth="1.8" /><Label x={310} y={108} size={13} weight={700}>notice rules</Label>
    <Cell x={216} y={34} w={86} h={42} tone={tone.old} strong mono>.cjs</Cell><Cell x={216} y={130} w={86} h={42} tone={tone.next} strong mono>.mjs</Cell><Wire d="M304 55H334V92" tone={tone.old} /><Wire d="M304 151H334V118" tone={tone.next} />
  </>;
}

function ExportsMap() {
  const caller = (y, path, ok) => <g><Label x={8} y={y + 5} anchor="start" size={13} mono weight={500}>{path}</Label><Arrow x1={196} y1={y} x2={ok ? 246 : 228} y2={y} color={ok ? tone.good : tone.stop} />{!ok && <Cross x={238} y={y} />}</g>;
  return <>
    <Label x={324} y={20} size={13} weight={700}>published map</Label><rect x="250" y="30" width="142" height="120" rx="8" fill={c.surface} stroke={c.axis} strokeWidth="1.8" />
    <Cell x={258} y={42} w={126} h={36} tone={tone.good} strong mono>"."</Cell><Cell x={258} y={100} w={126} h={36} tone={tone.rest} dash="5 4">rules.js inside</Cell>
    {caller(60, 'workshop-notice', true)}{caller(118, 'workshop-notice/rules', false)}<Label x={200} y={174} size={13} weight={500}>the file is still there, but no longer has a way in</Label>
  </>;
}

function ChangeOrder() {
  return <>{[['new Node', 'old package'], ['new Node', 'new libraries'], ['new Node', 'new way in']].map(([first, second], index) => { const x = 8 + index * 134; return <g key={index}><Step x={x + 58} y={24} n={index + 1} />
    <Cell x={x} y={46} w={116} h={34} tone={tone.next} strong={index === 0}>{first}</Cell><Cell x={x} y={88} w={116} h={34} tone={index ? tone.next : tone.old} strong={index > 0}>{second}</Cell>{index < 2 && <Arrow x1={x + 118} y1={84} x2={x + 131} y2={84} />}<Tick x={x + 58} y={142} /></g>; })}
    <Label x={200} y={178} size={13} weight={500}>run every caller before the next step</Label></>;
}

function GateBeforeSwitch() {
  return <>
    <Cell x={8} y={78} w={90} h={44} tone={tone.next} strong>new version</Cell><Arrow x1={100} y1={100} x2={144} y2={100} color={tone.next} /><path d="M150 40V160M250 40V160" stroke={tone.limit} strokeWidth="4" /><path d="M150 40H250" stroke={tone.limit} strokeWidth="4" /><Label x={200} y={28} size={13} weight={700}>gate</Label>
    {[['fee 12.35', true], ['0 days', true], ['one writer', true], ['way back', false]].map(([name, ok], index) => <g key={name}>{ok ? <Tick x={168} y={62 + index * 26} /> : <Label x={168} y={67 + index * 26} size={15} tone={tone.rest}>?</Label>}<Label x={180} y={67 + index * 26} anchor="start" size={13} weight={500}>{name}</Label></g>)}
    <Wire d="M256 100H296" tone={tone.stop} dash="5 4" /><Cross x={276} y={100} /><Cell x={302} y={78} w={90} h={44} tone={tone.rest} dash="5 4">live desk</Cell><Label x={200} y={186} size={13}>one answer is missing, so nothing goes live</Label>
  </>;
}

function ShareSteps() {
  return <>{[['private', 0], ['small group', 10], ['everyone', 100]].map(([name, share], index) => { const x = 20 + index * 132; return <g key={name}><rect x={x} y="24" width="96" height="100" rx="4" fill={tone.old} fillOpacity=".18" stroke={tone.old} strokeWidth="1.6" />{share > 0 && <rect x={x} y={124 - share} width="96" height={share} rx="3" fill={tone.next} fillOpacity=".6" stroke={tone.next} strokeWidth="1.6" />}
    <Label x={x + 48} y={146} size={13}>{name}</Label><Label x={x + 48} y={166} size={13} mono tone={tone.next}>{share}% new</Label>{index < 2 && <><Arrow x1={x + 100} y1={74} x2={x + 128} y2={74} /><Label x={x + 114} y={62} size={13} tone={tone.limit}>?</Label></>}</g>; })}
    <Label x={200} y={194} size={13} weight={500}>each question mark is a separate decision</Label></>;
}

function HiddenInTheTotal() {
  const dots = Array.from({ length: 100 }, (_, index) => ({ x: 22 + (index % 20) * 18.7, y: 44 + Math.floor(index / 20) * 20, next: index >= 90, bad: index >= 98 }));
  return <>
    <Label x={200} y={20} size={13}>100 quote requests</Label>{dots.map((dot, index) => <circle key={index} cx={dot.x} cy={dot.y} r="7" fill={dot.bad ? tone.stop : dot.next ? tone.next : tone.old} fillOpacity={dot.next ? 0.85 : 0.35} stroke={dot.bad ? tone.stop : dot.next ? tone.next : tone.old} />)}
    <path d="M200 136v7h187v-7" fill="none" stroke={tone.next} strokeWidth="2" /><Label x={293} y={162} size={13} tone={tone.next}>new version: 2 of 10 failed, 20%</Label><Label x={8} y={162} anchor="start" size={13}>overall: 2%</Label><Label x={200} y={188} size={13} weight={500}>the 90 good answers came from the earlier version</Label>
  </>;
}

function ShadowThenCanary() {
  return <>
    <Cell x={8} y={28} w={176} h={38} tone={tone.rest}>shadow window</Cell><Cell x={216} y={28} w={176} h={38} tone={tone.next} strong>canary window</Cell><Label x={96} y={90} size={13} weight={500}>earlier version answers</Label><Label x={304} y={90} size={13} weight={500}>new answers 10 of 100</Label>
    <Arrow x1={186} y1={47} x2={212} y2={47} />
    <Cell x={34} y={108} w={124} h={32} tone={tone.good}>its own results</Cell><Cell x={242} y={108} w={124} h={32} tone={tone.good}>its own results</Cell><Wire d="M160 124H234" tone={tone.stop} dash="5 4" /><Cross x={200} y={124} />
    <Label x={200} y={170} size={13} tone={tone.stop}>shadow results do not count as canary results</Label>
  </>;
}

function FailOrMissing() {
  return <>
    {[['12.35', 'match', 'may go on', tone.good], ['12.34', 'divergence', 'stop: fix it', tone.stop], ['', 'no result', 'hold: measure', tone.limit]].map(([value, name, action, colour], index) => { const y = 34 + index * 46; return <g key={name}>
      <Cell x={8} y={y} w={74} h={34} tone={colour} mono dash={index === 2 ? '5 4' : undefined}>{value}</Cell><Label x={96} y={y + 22} anchor="start" size={13}>{name}</Label><Arrow x1={184} y1={y + 17} x2={232} y2={y + 17} color={colour} /><Cell x={236} y={y} w={156} h={34} tone={colour} strong>{action}</Cell></g>; })}
    <Label x={8} y={20} anchor="start" size={13} weight={700}>expected fee 12.35</Label>
  </>;
}

function AfterTheBackup() {
  const x = minute => 34 + minute * 82;
  return <>
    <path d={`M${x(0)} 92H${x(4)}`} stroke={c.axis} strokeWidth="2" /><Cell x={8} y={30} w={86} h={32} tone={tone.good} strong>backup</Cell><path d={`M${x(0)} 60V100`} stroke={tone.good} strokeWidth="2.4" />
    <Label x={x(0)} y={120} size={13} mono weight={500}>09:00</Label><Label x={x(2)} y={120} size={13} mono weight={500}>09:02</Label><Label x={x(4)} y={120} size={13} mono weight={500}>09:04</Label>
    {[['K41', 1.6, tone.next], ['K42', 2, tone.next], ['K43', 2.4, tone.limit]].map(([name, at, colour], index) => <g key={name}><circle cx={x(at)} cy="92" r="6" fill={colour} /><Wire d={`M${x(at)} 86V${64 - (index % 2) * 22}`} tone={colour} /><Label x={x(at) + (index - 1) * 14} y={58 - (index % 2) * 22} size={13} tone={colour}>{name}{index === 2 ? '?' : ''}</Label></g>)}
    <Label x={x(4)} y={62} size={13} anchor="end" weight={500}>switch</Label><Label x={x(4)} y={79} size={13} anchor="end" weight={500}>back?</Label>
    <Wire d={`M${x(4)} 134V150H${x(0) + 6}`} tone={tone.stop} dash="6 4" /><Arrow x1={x(0) + 8} y1={150} x2={x(0)} y2={150} color={tone.stop} /><Label x={200} y={172} size={13} tone={tone.stop}>restoring 09:00 alone forgets these saves</Label>
  </>;
}

function RecoveryChoice() {
  return <>
    <Cell x={90} y={10} w={220} h={36} tone={tone.stop} strong>stop sending more traffic</Cell><Arrow x1={200} y1={48} x2={200} y2={64} /><Cell x={72} y={68} w={256} h={36} tone={tone.limit}>can the old writer use today’s data?</Cell>
    <Wire d="M130 106V130" tone={tone.good} /><Arrow x1={130} y1={128} x2={130} y2={144} color={tone.good} /><Wire d="M270 106V130" tone={tone.stop} /><Arrow x1={270} y1={128} x2={270} y2={144} color={tone.stop} /><Label x={118} y={130} anchor="end" size={13} tone={tone.good}>yes</Label><Label x={282} y={130} anchor="start" size={13} tone={tone.stop}>no</Label>
    <Cell x={8} y={148} w={176} h={40} tone={tone.old} strong>send traffic back</Cell><Cell x={208} y={148} w={184} h={40} tone={tone.next} strong>repair data or new path</Cell><Label x={200} y={214} size={13}>then find every confirmed save before reopening</Label>
  </>;
}

function ReplayCheck() {
  const row = (y, found) => <g><Cell x={8} y={y} w={96} h={38} tone={tone.limit}>K43: reply?</Cell><Arrow x1={106} y1={y + 19} x2={128} y2={y + 19} /><Cell x={132} y={y} w={104} h={38} tone={found ? tone.good : tone.rest} dash={found ? undefined : '5 4'}>{found ? 'K43 found' : 'no K43'}</Cell><Arrow x1={238} y1={y + 19} x2={256} y2={y + 19} /><Cell x={260} y={y} w={132} h={38} tone={tone.next} strong>{found ? 'return its result' : 'run it once'}</Cell></g>;
  return <><Label x={184} y={20} size={13} weight={700}>look in the ledger</Label>{row(32, true)}{row(88, false)}<Label x={200} y={154} size={13} weight={500}>either way the ledger ends with one K43</Label></>;
}

function MonthEndCalendar() {
  return <>
    <Label x={8} y={20} anchor="start" size={13} weight={700}>old route, one month</Label>{Array.from({ length: 30 }, (_, index) => { const x = 8 + (index % 10) * 38.6; const y = 32 + Math.floor(index / 10) * 40; const used = index === 29; const quiet = index >= 9 && index < 18; return <g key={index}><rect x={x} y={y} width="35" height="35" rx="4" fill={used ? tone.stop : quiet ? tone.good : 'none'} fillOpacity={used ? 0.4 : 0.16} stroke={used ? tone.stop : quiet ? tone.good : c.axis} strokeWidth={used ? 2.4 : 1.3} /><Label x={x + 17.5} y={y + 22} size={13} mono weight={500} halo="none">{index + 1}</Label></g>; })}
    <Label x={8} y={176} anchor="start" size={13} tone={tone.good}>days 10 to 18: no traffic</Label><Label x={392} y={176} anchor="end" size={13} tone={tone.stop}>day 30: month-end report</Label>
  </>;
}

function LastWayBack() {
  const block = (x, w, name, colour, strong) => <Cell x={x} y={40} w={w} h={38} tone={colour} strong={strong}>{name}</Cell>;
  return <>
    {block(8, 118, 'route off', tone.limit)}{block(140, 118, 'read-only', tone.limit)}{block(272, 120, 'delete column', tone.stop, true)}<Arrow x1={128} y1={59} x2={137} y2={59} /><Arrow x1={260} y1={59} x2={269} y2={59} />
    <path d="M258 98V92H8V98" fill="none" stroke={tone.good} strokeWidth="2" transform="matrix(1 0 0 -1 0 190)" /><Label x={133} y={122} size={13} tone={tone.good}>can still be undone</Label><Label x={332} y={122} size={13} tone={tone.stop}>needs a new plan</Label><Label x={332} y={24} size={13} weight={500}>separate decision</Label>
  </>;
}

function LeftBehind() {
  return <>
    <Cell x={140} y={14} w={120} h={40} tone={tone.old} dash="6 4">old route</Cell><Label x={200} y={74} size={13} weight={500}>removed</Label>
    {[['password', 8], ['nightly job', 106], ['alert', 204], ['archive', 302]].map(([name, x], index) => <g key={name}><Wire d={`M200 84L${x + 45} 104`} tone={tone.rest} dash="4 4" /><Cell x={x} y={108} w={90} h={36} tone={index === 3 ? tone.good : tone.limit}>{name}</Cell><Label x={x + 45} y={164} size={13} tone={index === 3 ? tone.good : tone.stop}>{index === 3 ? 'keep, owned' : 'remove too'}</Label></g>)}
  </>;
}

export default {
  'change-the-toolchain-safely': [196, OneChangeAtATime],
  'fixed-examples': [206, FixedExamples],
  'read-the-build-and-runtime': [190, BuildAndRun],
  'two-javas': [198, TwoJavas],
  'declared-or-loaded': [182, DeclaredOrLoaded],
  'compile-for-21': [176, CompileForTwentyOne],
  'upgrade-the-java-runtime': [244, TieUpAndTieEven],
  'independent-answers': [258, IndependentAnswers],
  'mixed-folder': [180, MixedFolder],
  'narrowing-gates': [244, NarrowingGates],
  'migrate-javascript-to-typescript': [218, OrOrNullish],
  'upgrade-node-module-boundaries': [206, TwoDoors],
  'exports-map': [188, ExportsMap],
  'change-order': [192, ChangeOrder],
  'decide-before-switching': [200, GateBeforeSwitch],
  'share-steps': [208, ShareSteps],
  'gate-the-cutover': [202, HiddenInTheTotal],
  'shadow-then-canary': [184, ShadowThenCanary],
  'fail-or-missing': [174, FailOrMissing],
  'after-the-backup': [186, AfterTheBackup],
  'recover-after-cutover': [228, RecoveryChoice],
  'replay-check': [168, ReplayCheck],
  'retire-the-earlier-path': [190, MonthEndCalendar],
  'last-way-back': [136, LastWayBack],
  'left-behind': [178, LeftBehind],
};
