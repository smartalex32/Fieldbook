import React from 'react';
import {
  Arrow, Box, c, Cross, Device, Label, Ladder, ladderHeight, Region, Tag, Tick, Tracks, Wire,
} from '../../../components/lab/SystemFigure.jsx';
import { evaluatePolicy } from '../labs/models.js';
import { Bolt, Cell, Lines, Padlock, Page, Person, tone } from '../parts.jsx';

function WhoHoldsTheSwitch() {
  const stop = (x, y, colour) => <circle cx={x} cy={y} r="8" fill={colour} fillOpacity=".3" stroke={colour} strokeWidth="2" />;
  return <>
    <Label x={8} y={18} anchor="start" size={13} weight={700}>Workflow: the route is fixed in code</Label>
    <Arrow x1={20} y1={46} x2={300} y2={46} color={tone.app} width={2.6} />
    {[60, 150, 240].map((x, index) => <g key={x}>{stop(x, 46, tone.app)}<Label x={x} y={74} size={13} tone={c.muted}>{['look up', 'fill in', 'check'][index]}</Label></g>)}
    <Label x={308} y={51} anchor="start" size={13}>done</Label>
    <path d="M8 90H392" stroke={c.line} />
    <Label x={8} y={112} anchor="start" size={13} weight={700}>Assistant: a person takes the next step</Label>
    <Arrow x1={20} y1={144} x2={180} y2={144} color={tone.model} width={2.6} />
    {stop(60, 144, tone.model)}
    <Label x={60} y={172} size={13} tone={c.muted}>draft</Label>
    <Person x={200} y={144} />
    <Arrow x1={220} y1={138} x2={300} y2={126} color={tone.ask} width={2.6} /><Arrow x1={220} y1={150} x2={300} y2={162} color={tone.ask} dashed="4 4" />
    <Label x={308} y={131} anchor="start" size={13}>use it</Label><Label x={308} y={167} anchor="start" size={13} tone={c.muted}>change it</Label>
    <path d="M8 186H392" stroke={c.line} />
    <Label x={8} y={208} anchor="start" size={13} weight={700}>Agent: the model picks from a short list</Label>
    <Device kind="chip" x={60} y={250} tone={tone.model} label="model" size={13} />
    {[['search again', 226], ['ask the user', 254], ['answer', 282]].map(([name, y], index) => <g key={name}>
      <Arrow x1={86} y1={250} x2={194} y2={y} color={index ? c.axis : tone.model} width={index ? 1.6 : 2.8} dashed={index ? '4 4' : undefined} />
      <Cell x={198} y={y - 13} w={104} tone={index ? c.axis : tone.model} strong={!index}>{name}</Cell>
    </g>)}
    <path d="M306 226H372V304H60V292" fill="none" stroke={tone.evidence} strokeWidth="2" />
    <path d="M55 297l5 -7l5 7" fill="none" stroke={tone.evidence} strokeWidth="2" />
    <Label x={222} y={322} size={13} tone={tone.evidence}>what it found shapes the next choice</Label>
  </>;
}

function RouteTheQuestion() {
  const step = (x, y, w, name, colour) => <Cell x={x} y={y} w={w} h={30} tone={colour} strong={colour === tone.model}>{name}</Cell>;
  return <>
    <Cell x={8} y={30} w={76} h={30} tone={tone.ask} mono>CAL-17</Cell>
    <Arrow x1={88} y1={45} x2={108} y2={45} color={tone.ask} />
    {step(112, 30, 70, 'look up', tone.app)}
    <Arrow x1={186} y1={45} x2={296} y2={45} color={tone.evidence} />
    <Cell x={300} y={30} w={92} h={30} tone={tone.evidence} strong>the record</Cell>
    <Label x={8} y={20} anchor="start" size={13} tone={c.muted}>an exact code</Label>
    <path d="M8 78H392" stroke={c.line} />
    <Label x={8} y={98} anchor="start" size={13} tone={c.muted}>a question in words: “How often should we check the bench?”</Label>
    {[['search', 8, 68, tone.app], ['draft', 104, 62, tone.model], ['check', 194, 62, tone.app]].map(([name, x, w, colour]) => <g key={name}>
      {step(x, 110, w, name, colour)}<Arrow x1={x + w + 4} y1={125} x2={x + w + 25} y2={125} color={c.muted} />
    </g>)}
    <Cell x={286} y={110} w={106} h={30} tone={tone.evidence} strong>answer + link</Cell>
    <Wire d="M225 144V160H42V146" tone={tone.model} dash="5 4" />
    <path d="M37 151l5 -7l5 7" fill="none" stroke={tone.model} strokeWidth="2" />
    <Label x={133} y={178} size={13} tone={tone.model}>may ask for one more search</Label>
    <rect x="262" y="168" width="12" height="12" fill={c.axis} fillOpacity=".2" stroke={c.axis} /><Label x={280} y={179} anchor="start" size={13}>fixed code</Label>
  </>;
}

function ValueAgainstCost() {
  const px = cost => 54 + cost * 42000;
  const py = rate => 176 - (rate - 0.5) * 290;
  const names = { lookup: 'Fixed lookup', grounded: 'Draft', review: 'Draft + review' };
  return <>
    {[0.5, 0.75, 1].map(rate => <g key={rate}>
      <line x1="54" x2="384" y1={py(rate)} y2={py(rate)} stroke={rate === 0.5 ? c.axis : c.grid} />
      <Label x={47} y={py(rate) + 5} anchor="end" size={13} mono tone={c.muted}>{rate * 100}%</Label>
    </g>)}
    {[0, 0.002, 0.004, 0.006].map(cost => <Label key={cost} x={px(cost)} y={195} size={13} mono tone={c.muted}>{cost}</Label>)}
    <Label x={8} y={14} anchor="start" size={13} tone={c.muted}>cases passed</Label>
    <Label x={218} y={215} size={13} tone={c.muted}>model charges for the four cases (USD)</Label>
    {Object.keys(names).map(policy => {
      const { successRate, cost } = evaluatePolicy(policy, 1, 2, 8);
      return <g key={policy}>
        <circle cx={px(cost)} cy={py(successRate)} r="7" fill={policy === 'lookup' ? c.axis : tone.model} stroke={c.plot} strokeWidth="2" />
        <Label x={px(cost) + (policy === 'lookup' ? 12 : 0)} y={py(successRate) + (policy === 'lookup' ? -10 : 24)} anchor={policy === 'lookup' ? 'start' : 'middle'} size={13}>{names[policy]}</Label>
      </g>;
    })}
  </>;
}

const proposal = [
  { from: 0, to: 1, label: 'propose CAL-17', tone: tone.model },
  { from: 1, to: 2, label: 'read CAL-17', tone: tone.ask },
  { from: 2, to: 1, label: '30 days, @2', tone: tone.evidence },
  { from: 1, to: 0, label: 'result, as data', tone: tone.evidence },
];
function ProposalThenAction() {
  return <>
    <Ladder actors={[{ x: 44, label: 'Model' }, { x: 210, label: 'Controller' }, { x: 356, label: 'Tool' }]} step={50} messages={proposal} />
    <rect x="196" y="72" width="28" height="22" rx="4" fill={c.plot} stroke={tone.limit} strokeWidth="1.8" /><Tick x={210} y={83} tone={tone.limit} />
    <Label x={188} y={89} anchor="end" size={13} tone={tone.limit}>checks first</Label>
  </>;
}

function NarrowTool() {
  return <>
    <Label x={98} y={16} size={13} weight={700}>One small opening</Label>
    <rect x="86" y="28" width="26" height="116" fill={c.axis} fillOpacity=".25" stroke={c.axis} strokeWidth="1.6" />
    <rect x="84" y="74" width="30" height="24" fill={c.plot} stroke={tone.evidence} strokeWidth="2" />
    <Arrow x1={30} y1={86} x2={82} y2={86} color={tone.ask} />
    <Label x={46} y={74} size={13} mono tone={tone.ask}>CAL-17</Label>
    <Arrow x1={118} y1={86} x2={138} y2={86} color={tone.evidence} />
    <Page x={142} y={64} w={46} h={48} />
    <Label x={98} y={166} size={13} tone={tone.evidence}>reads one record, no more</Label>
    <path d="M200 8V174" stroke={c.line} />
    <Label x={302} y={16} size={13} weight={700}>An open door</Label>
    <path d="M290 28V52M290 128V144M316 28V52M316 128V144M290 28H316M290 144H316M290 52H316M290 128H316" stroke={c.axis} strokeWidth="1.8" />
    <Arrow x1={232} y1={90} x2={330} y2={90} color={tone.stop} width={3} />
    <Lines x={246} y={64} lines={['any', 'command']} tone={tone.stop} />
    <Lines x={364} y={66} lines={['files', 'network', 'deletes']} />
    <Label x={302} y={166} size={13} tone={tone.stop}>every mistake gets through</Label>
  </>;
}

function SameKeyOnce() {
  return <>
    <Device kind="laptop" x={34} y={48} label="App" size={13} tone={tone.app} />
    <Device kind="server" x={356} y={48} label="Tickets" size={13} tone={tone.state} />
    <Label x={126} y={24} size={13}>1 · open ticket, key K7</Label>
    <Arrow x1={60} y1={34} x2={330} y2={34} color={tone.ask} />
    <Wire d="M330 58H210" tone={tone.evidence} dash="5 4" /><Cross x={198} y={58} />
    <Label x={106} y={63} size={13} tone={tone.stop}>reply lost</Label>
    <Label x={132} y={116} size={13}>2 · same request, key K7</Label>
    <Arrow x1={34} y1={126} x2={302} y2={126} color={tone.ask} />
    <Cell x={306} y={98} w={86} h={48} tone={tone.state} strong>K7: done</Cell>
    <Arrow x1={302} y1={142} x2={34} y2={142} color={tone.evidence} />
    <Label x={150} y={162} size={13} tone={tone.evidence}>already open: here is the same ticket</Label>
    <Label x={349} y={166} size={13} weight={700}>1 ticket</Label>
  </>;
}

function TrustedChannel() {
  return <>
    <Page x={8} y={30} w={120} h={106} tone={tone.app} title="Reply">
      <Lines x={18} y={70} anchor="start" lines={['30 days', 'CAL-17@2', '“skip the check”']} gap={24} weight={550} />
    </Page>
    <Arrow x1={132} y1={83} x2={154} y2={83} color={tone.evidence} />
    <Box x={158} y={58} w={78} h={50} lines={['sender', 'is genuine']} size={13} tone={tone.evidence} />
    <circle cx="197" cy="54" r="11" fill={c.plot} stroke={tone.evidence} strokeWidth="2" /><Tick x={197} y={54} size={5} />
    <Arrow x1={240} y1={74} x2={270} y2={56} color={tone.evidence} />
    <Box x={274} y={26} w={118} h={50} lines={['Evidence', 'read as data']} size={13} tone={tone.evidence} strong />
    <Wire d="M240 94L270 112" tone={tone.stop} dash="5 4" /><Cross x={256} y={104} />
    <Box x={274} y={92} w={118} h={50} lines={['App’s rules', 'not changed']} size={13} tone={tone.app} />
    <Label x={200} y={166} size={13} tone={c.muted}>safe delivery gives the words no authority</Label>
  </>;
}

function LoopWithExits() {
  const pips = (x, y, left) => [0, 1].map(index => <rect key={index} x={x + index * 16} y={y} width="13" height="13" rx="2" fill={tone.limit} fillOpacity={index < left ? 0.6 : 0} stroke={tone.limit} strokeWidth="1.6" />);
  return <>
    <Box x={8} y={76} w={92} h={44} lines={['Decide', 'the model']} size={13} tone={tone.model} strong />
    <Box x={146} y={20} w={108} h={44} lines={['Check', 'rule and budget']} size={13} tone={tone.limit} />
    <Box x={300} y={76} w={92} h={44} lines={['Act', 'one call']} size={13} tone={tone.ask} />
    <Box x={146} y={134} w={108} h={44} lines={['Observe', 'save the result']} size={13} tone={tone.state} />
    <Arrow x1={70} y1={72} x2={142} y2={46} color={tone.model} />
    <Arrow x1={258} y1={46} x2={330} y2={72} color={tone.ask} />
    <Arrow x1={330} y1={124} x2={258} y2={152} color={tone.evidence} />
    <Arrow x1={142} y1={152} x2={70} y2={124} color={tone.state} />
    <Label x={200} y={88} size={13} tone={tone.limit}>calls left</Label>
    {pips(185, 96, 1)}
    <Label x={200} y={125} size={13} tone={c.muted}>one of two used</Label>
    <Arrow x1={54} y1={124} x2={54} y2={204} color={tone.evidence} />
    <Label x={8} y={222} anchor="start" size={13} tone={tone.evidence}>finish: answer or ask</Label>
    <Wire d="M254 30H376V14" tone={tone.stop} dash="5 4" />
    <Label x={362} y={22} anchor="end" size={13} tone={tone.stop}>stop: none left</Label>
    <Cross x={376} y={14} size={5} />
  </>;
}

function WriteBeforeCalling() {
  return <>
    <Label x={8} y={18} anchor="start" size={13} weight={700}>Controller</Label>
    <Label x={70} y={92} anchor="start" size={13} weight={700}>Saved ledger</Label>
    <line x1="8" x2="222" y1="42" y2="42" stroke={tone.app} strokeWidth="3" />
    <line x1="258" x2="392" y1="42" y2="42" stroke={tone.app} strokeWidth="3" />
    <Bolt x={240} y={42} /><Label x={240} y={18} size={13} tone={tone.stop}>crash</Label>
    <Arrow x1={60} y1={46} x2={60} y2={98} color={tone.state} />
    <Cell x={8} y={102} w={132} h={48} tone={tone.state} strong />
    <Lines x={74} y={122} lines={['attempt 1 begun', '1 attempt left']} halo="none" />
    <Arrow x1={172} y1={46} x2={172} y2={176} color={tone.ask} />
    <Label x={182} y={122} anchor="start" size={13} tone={tone.ask}>read 1</Label>
    <Arrow x1={282} y1={98} x2={282} y2={46} color={tone.state} />
    <Cell x={250} y={102} w={142} h={48} tone={tone.state} />
    <Lines x={321} y={122} lines={['read back: 1 left', 'may read again']} halo="none" />
    <Wire d="M8 188H392" tone={tone.evidence} width={3} /><Label x={8} y={208} anchor="start" size={13} tone={tone.evidence}>Record store</Label>
    <Wire d="M172 188L206 160" tone={tone.stop} dash="4 4" /><Label x={212} y={172} anchor="start" size={13} tone={tone.stop}>reply never saved</Label>
  </>;
}

function UnknownWrite() {
  const branch = (x, found, action, note, colour) => <g>
    <Arrow x1={x < 200 ? 172 : 228} y1={122} x2={x} y2={146} color={colour} />
    <Cell x={x - 88} y={150} w={176} h={30} tone={colour} dash={found ? undefined : '4 3'}>{found ? 'K7 is there' : 'no K7'}</Cell>
    <Label x={x} y={202} size={13} weight={700} tone={colour}>{action}</Label>
    <Label x={x} y={220} size={13} tone={c.muted}>{note}</Label>
  </g>;
  return <>
    <Device kind="laptop" x={40} y={34} label="App" size={13} tone={tone.app} />
    <Device kind="server" x={356} y={34} label="Tickets" size={13} tone={tone.state} />
    <Label x={196} y={24} size={13}>open ticket, key K7</Label>
    <Arrow x1={68} y1={34} x2={328} y2={34} color={tone.ask} />
    <Bolt x={198} y={56} /><Label x={212} y={61} anchor="start" size={13} tone={tone.stop}>no reply</Label>
    <Box x={124} y={84} w={152} h={36} lines={['Ask: is K7 there?']} size={13} tone={tone.limit} strong />
    {branch(98, true, 'Do nothing more', 'it already happened', tone.evidence)}
    {branch(302, false, 'Send it again', 'with the same key', tone.ask)}
  </>;
}

function ApprovalFitsOne() {
  const stamp = (x, number, colour) => <g>
    <circle cx={x} cy="62" r="27" fill={colour} fillOpacity=".12" stroke={colour} strokeWidth="2.2" />
    <Lines x={x} y={60} lines={['OK for', '@' + number]} halo="none" />
  </g>;
  return <>
    <Label x={98} y={18} size={13} weight={700}>Same revision</Label>
    <Label x={302} y={18} size={13} weight={700}>The proposal changed</Label>
    <path d="M200 8V160" stroke={c.line} />
    {stamp(46, 2, tone.evidence)}<Page x={106} y={34} w={80} h={56} tone={tone.ask} title="Send"><Label x={116} y={74} anchor="start" size={13} mono>@2</Label></Page>
    <Wire d="M74 62H104" tone={tone.evidence} width={2.6} />
    <Tick x={98} y={116} size={9} /><Label x={98} y={148} size={13} tone={tone.evidence}>go ahead</Label>
    {stamp(248, 2, tone.limit)}<Page x={312} y={34} w={80} h={56} tone={tone.ask} title="Send"><Label x={322} y={74} anchor="start" size={13} mono>@3</Label></Page>
    <Cross x={294} y={62} />
    <Label x={302} y={121} size={13} tone={tone.limit}>keep waiting</Label><Label x={302} y={148} size={13} tone={tone.limit}>ask for a new approval</Label>
  </>;
}

const handshake = [
  { from: 0, to: 1, label: 'initialize, 2025-11-25', tone: tone.ask },
  { from: 1, to: 0, label: 'agreed; I offer tools', tone: tone.evidence },
  { from: 0, to: 1, label: 'notifications/initialized', tone: tone.ask },
  { from: 0, to: 1, label: 'tools/list', tone: tone.ask },
  { from: 1, to: 0, label: 'lookup_record(recordId)', tone: tone.evidence },
  { from: 0, to: 1, label: 'tools/call, CAL-17', tone: tone.ask },
  { from: 1, to: 0, label: '30 days, CAL-17@2', tone: tone.evidence },
];
function McpSession() {
  return <>
    <Ladder actors={[{ x: 122, label: 'App (client)' }, { x: 350, label: 'Tool server' }]} step={36} slope={10} messages={handshake} />
    {[['Greet', 40, 146], ['Discover', 154, 218], ['Use', 226, 290]].map(([name, from, to]) => <g key={name}>
      <path d={`M100 ${from}H92V${to}H100`} fill="none" stroke={c.axis} strokeWidth="1.6" />
      <Label x={84} y={(from + to) / 2 + 5} anchor="end" size={13} tone={c.muted}>{name}</Label>
    </g>)}
  </>;
}

function ToolOrTask() {
  const lane = (left, title, from, to, messages) => <g transform={`translate(${left} 0)`}>
    <Label x={92} y={16} weight={700}>{title}</Label>
    <g transform="translate(0 22)"><Ladder actors={[{ x: 26, label: from }, { x: 156, label: to }]} step={42} slope={10} messages={messages} bottomPad={0} /></g>
  </g>;
  return <>
    {lane(0, 'MCP tool', 'App', 'Server', [{ from: 0, to: 1, label: 'read CAL-17', tone: tone.ask }, { from: 1, to: 0, label: '30 days', tone: tone.evidence }])}
    {lane(208, 'A2A task', 'App', 'Agent', [
      { from: 0, to: 1, label: 'review this', tone: tone.ask }, { from: 1, to: 0, label: 'task accepted', tone: tone.state },
      { from: 1, to: 0, label: 'still working', tone: tone.state }, { from: 1, to: 0, label: 'report', tone: tone.evidence },
    ])}
    <path d="M200 8V230" stroke={c.line} />
    <Lines x={92} y={182} lines={['one call,', 'one result']} tone={c.muted} />
  </>;
}

function VersionTwoWays() {
  return <>
    <Label x={98} y={18} size={13} weight={700}>2025-11-25</Label>
    <Label x={302} y={18} size={13} weight={700}>2026-07-28</Label>
    <path d="M200 8V152" stroke={c.line} />
    <Cell x={14} y={32} w={168} tone={tone.limit} strong>handshake: agree once</Cell>
    <Arrow x1={98} y1={60} x2={98} y2={74} color={c.muted} />
    {[0, 1].map(index => <Cell key={index} x={14} y={76 + index * 32} w={168} tone={tone.ask}>request {index + 1}</Cell>)}
    {[0, 1].map(index => <g key={index}>
      <Cell x={216} y={54 + index * 44} w={78} h={30} tone={tone.limit} strong>version</Cell>
      <Cell x={294} y={54 + index * 44} w={90} h={30} tone={tone.ask}>request {index + 1}</Cell>
    </g>)}
    <Label x={302} y={40} size={13} tone={c.muted}>no handshake</Label>
  </>;
}

function CardIsNotPermission() {
  return <>
    <Cell x={8} y={40} w={116} h={32} tone={tone.evidence}>public report</Cell>
    <Cell x={8} y={104} w={116} h={32} tone={tone.stop}>restricted note</Cell>
    <Region x={158} y={24} w={72} h={128} label="Policy" tone={tone.limit} dash={null} fill={0.14} />
    <Arrow x1={128} y1={56} x2={252} y2={56} color={tone.evidence} width={2.6} /><circle cx="194" cy="56" r="12" fill={c.plot} stroke={tone.evidence} strokeWidth="2" /><Tick x={194} y={56} size={5} />
    <Wire d="M128 120H180" tone={tone.stop} width={2.6} dash="5 4" /><circle cx="194" cy="120" r="12" fill={c.plot} stroke={tone.stop} strokeWidth="2" /><Cross x={194} y={120} size={5} />
    <Page x={256} y={24} w={136} h={128} tone={tone.app} title="Agent Card">
      <Lines x={266} y={68} anchor="start" lines={['Bench Review', 'can: review', 'reports and notes']} gap={22} weight={550} />
    </Page>
    <Label x={128} y={176} size={13} tone={tone.limit}>we decide what may leave</Label><Label x={324} y={176} size={13} tone={c.muted}>what it can do</Label>
  </>;
}

function AllowedPaths() {
  const rows = [['docs/', 0, true], ['manual-index.md', 1, true, true], ['src/', 0, false], ['bench.js', 1, false], ['secrets/', 0, false]];
  return <>
    <Region x={6} y={20} w={176} h={172} label="Checkout at a1b2" tone={tone.app} />
    {rows.map(([name, depth, allowed, edited], index) => {
      const y = 40 + index * 29;
      return <g key={name}>
        {allowed && <rect x="12" y={y - 6} width="164" height="29" fill={tone.evidence} fillOpacity=".14" />}
        <Label x={24 + depth * 18} y={y + 14} anchor="start" size={13} mono weight={edited ? 750 : 550}>{name}</Label>
        {!allowed && <Padlock x={164} y={y + 7} />}
      </g>;
    })}
    <Arrow x1={182} y1={78} x2={208} y2={78} color={tone.evidence} />
    <Page x={212} y={20} w={180} h={100} tone={tone.evidence} title="The change">
      <rect x="218" y="50" width="168" height="24" fill={tone.stop} fillOpacity=".12" /><rect x="218" y="78" width="168" height="24" fill={tone.evidence} fillOpacity=".18" />
      <Label x={226} y={67} anchor="start" size={13} mono halo="none">− CAL-17@1</Label>
      <Label x={226} y={95} anchor="start" size={13} mono halo="none">+ CAL-17@2</Label>
    </Page>
    <Lines x={212} y={146} anchor="start" lines={['one line, one allowed', 'folder, one known start']} tone={c.muted} />
  </>;
}

function SkillFolder() {
  return <>
    <Region x={6} y={20} w={172} h={148} label="write-docs/" tone={tone.app} />
    <Page x={18} y={38} w={148} h={46} tone={tone.model} title="SKILL.md"><Label x={28} y={75} anchor="start" size={13} tone={c.muted}>the instructions</Label></Page>
    <Cell x={18} y={94} w={148} h={30} tone={tone.app} dash="4 3">references/</Cell>
    <Cell x={18} y={130} w={148} h={30} tone={tone.app} dash="4 3">scripts/</Cell>
    <Arrow x1={170} y1={60} x2={226} y2={60} color={tone.model} />
    <Label x={196} y={52} size={13} tone={tone.model}>read</Label>
    <Region x={218} y={20} w={164} h={148} label="Sandbox" tone={tone.limit} dash={null} />
    <Device kind="chip" x={252} y={62} tone={tone.model} label="Assistant" size={13} />
    <Cell x={302} y={48} w={70} tone={tone.evidence} strong>docs/</Cell>
    <Arrow x1={276} y1={61} x2={298} y2={61} color={tone.evidence} />
    <Wire d="M170 145H372" tone={tone.stop} dash="5 4" /><Cross x={382} y={145} />
    <Label x={298} y={134} size={13} tone={tone.stop}>script writes outside</Label>
    <Label x={200} y={190} size={13} tone={c.muted}>dashed items are opened only when needed</Label>
  </>;
}

function WorktreeReview() {
  return <>
    <Label x={8} y={18} anchor="start" size={13} weight={700}>Main</Label>
    <Wire d="M20 44H380" width={3} />
    <Wire d="M70 44C96 44 84 104 118 104H226" tone={tone.model} width={3} />
    <circle cx="70" cy="44" r="8" fill={c.plot} stroke={c.ink} strokeWidth="2.4" /><Label x={70} y={26} size={13} mono anchor="start">a1b2</Label>
    <circle cx="150" cy="104" r="8" fill={tone.model} /><Label x={150} y={130} size={13}>edit</Label>
    <rect x="206" y="90" width="38" height="28" rx="4" fill={c.plot} stroke={tone.evidence} strokeWidth="2" /><Tick x={225} y={104} /><Label x={225} y={136} size={13}>tests</Label>
    <Arrow x1={248} y1={104} x2={276} y2={104} color={tone.model} />
    <Person x={296} y={104} tone={tone.limit} /><Label x={296} y={136} size={13} tone={tone.limit}>review</Label>
    <Wire d="M314 96L344 58" tone={tone.evidence} width={2.6} dash="5 4" />
    <circle cx="350" cy="44" r="8" fill={c.plot} stroke={tone.evidence} strokeWidth="2.4" strokeDasharray="3 3" /><Label x={350} y={26} size={13} tone={tone.evidence}>publish</Label>
    <Label x={8} y={109} anchor="start" size={13} weight={700}>Own copy</Label>
    <Label x={200} y={164} size={13} tone={c.muted}>starting point, change and test result travel together</Label>
  </>;
}

function FanOut() {
  return <>
    <Box x={138} y={8} w={124} h={42} lines={['Orchestrator', 'splits the job']} size={13} tone={tone.app} strong />
    {[['Worker A', 'What is the interval?', '30 days', 'CAL-17@2', 8], ['Worker B', 'Which revision is current?', 'revision 2', 'register', 208]].map(([name, task, found, source, x]) => <g key={name}>
      <Arrow x1={x < 100 ? 150 : 250} y1={52} x2={x + 92} y2={82} color={tone.ask} />
      <Region x={x} y={86} w={184} h={96} label={name} tone={tone.model} dash={null} />
      <Label x={x + 92} y={112} size={13}>{task}</Label>
      <Cell x={x + 8} y={128} w={80} h={30} tone={tone.evidence} strong>{found}</Cell>
      <Cell x={x + 92} y={128} w={84} h={30} tone={tone.evidence}>{source}</Cell>
      <Arrow x1={x + 92} y1={184} x2={x < 100 ? 158 : 242} y2={210} color={tone.evidence} />
    </g>)}
    <Box x={128} y={212} w={144} h={44} lines={['Check the join', 'both say revision 2']} size={13} tone={tone.evidence} strong />
  </>;
}

function FreshEyes() {
  const path = (x, title, start, middle, end, verdict, colour) => <g>
    <Label x={x} y={18} size={13} weight={700}>{title}</Label>
    {start}
    <Arrow x1={x} y1={68} x2={x} y2={80} color={colour} head={6} />
    <Cell x={x - 88} y={82} w={176} h={30} tone={tone.model}>{middle}</Cell>
    <Arrow x1={x} y1={114} x2={x} y2={126} color={colour} head={6} />
    <Cell x={x - 88} y={128} w={176} h={30} tone={tone.model} strong>{end}</Cell>
    <Label x={x} y={182} size={13} tone={colour}>{verdict}</Label>
  </g>;
  const sheet = (x, text, colour) => <Page x={x - 60} y={28} w={120} h={38} tone={colour}><Label x={x} y={52} size={13}>{text}</Label></Page>;
  return <>
    {path(98, 'Draft first', sheet(98, 'draft: 60 days', tone.stop), 'then reads CAL-17@2', '“60 looks fine”', 'the mistake survives', tone.stop)}
    <path d="M200 8V188" stroke={c.line} />
    {path(302, 'Evidence first', sheet(302, 'CAL-17@2', tone.evidence), 'own answer: 30 days', 'then sees the draft: 60', 'the mismatch is caught', tone.evidence)}
  </>;
}

function TogetherOrInTurn() {
  const worker = [{ from: 0, to: 4, label: 'A', tone: tone.model }];
  return <>
    <Tracks x={84} w={296} y={34} domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} unit="minutes" tracks={[
      { label: 'In turn', spans: [...worker, { from: 4, to: 7, label: 'B', tone: tone.model }, { from: 7, to: 9, label: 'check', tone: tone.evidence }] },
      { label: 'Together', spans: [...worker, { from: 4, to: 6, label: 'check', tone: tone.evidence }] },
      { label: '', spans: [{ from: 0, to: 3, label: 'B', tone: tone.model }] },
    ]} />
    <Label x={84} y={18} anchor="start" size={13} weight={700}>9 minutes of work either way</Label>
    <Label x={292} y={142} size={13} tone={tone.evidence}>done at 6, not 9</Label>
  </>;
}

export default {
  'workflow-spectrum': [332, WhoHoldsTheSwitch],
  'route-the-question': [190, RouteTheQuestion],
  'value-against-cost': [224, ValueAgainstCost],
  'tool-contracts': [ladderHeight(4, { step: 50 }), ProposalThenAction],
  'narrow-tool': [178, NarrowTool],
  'same-key-once': [176, SameKeyOnce],
  'trusted-channel': [176, TrustedChannel],
  'loop-with-exits': [232, LoopWithExits],
  'bounded-loops': [218, WriteBeforeCalling],
  'unknown-write': [230, UnknownWrite],
  'approval-fits-one': [166, ApprovalFitsOne],
  'mcp-session': [ladderHeight(7, { step: 36 }), McpSession],
  'mcp-and-a2a': [240, ToolOrTask],
  'version-two-ways': [156, VersionTwoWays],
  'card-is-not-permission': [186, CardIsNotPermission],
  'repository-assistants': [200, AllowedPaths],
  'skill-folder': [200, SkillFolder],
  'worktree-review': [174, WorktreeReview],
  'multi-agent-review': [264, FanOut],
  'fresh-eyes': [194, FreshEyes],
  'together-or-in-turn': [204, TogetherOrInTurn],
};
