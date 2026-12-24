import React from 'react';
import { Arrow, c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { teamRun } from '../labs/models.js';
import { Bolt, Cell, Disc, Head, Lines, Note, Padlock, Page, Person, Rule, tone } from '../parts.jsx';

function ZeroAndGap() {
  const report = (x, y, title, tuesday, colour) => <Page x={x} y={y} w={112} h={76} tone={colour} title={title} lines={['Mon   0 mm', 'Tue    ' + tuesday]} />;
  return <>
    {report(8, 70, 'Old report', '0 mm', tone.code)}
    <Person x={150} y={26} tone={tone.first} /><Page x={172} y={8} w={128} h={56} tone={tone.first} title="Note" lines={['Tue: gauge silent']} />
    <Person x={150} y={176} tone={tone.second} /><Page x={172} y={152} w={128} h={56} tone={tone.second} title="Test case" lines={['0 and blank']} />
    <Arrow x1={124} y1={90} x2={168} y2={52} color={tone.first} /><Arrow x1={124} y1={126} x2={168} y2={164} color={tone.second} />
    {report(280, 70, 'New report', '–', tone.proof)}
    <Arrow x1={304} y1={46} x2={326} y2={66} color={tone.first} width={2.6} /><Arrow x1={304} y1={170} x2={326} y2={150} color={tone.second} width={2.6} />
    <Label x={200} y={112} size={13} tone={c.muted}>two contributions</Label>
  </>;
}

function WhoSettles() {
  return <>
    <Person x={26} y={34} tone={tone.first} /><Page x={48} y={10} w={118} h={54} tone={tone.first} title="Note" lines={['blank = none']} />
    <Person x={374} y={34} tone={tone.second} /><Page x={234} y={10} w={118} h={54} tone={tone.second} title="Fixture" lines={['blank = 0']} />
    <Bolt x={200} y={36} /><Label x={200} y={70} size={13} tone={tone.stop}>clash</Label>
    <Arrow x1={110} y1={68} x2={174} y2={104} color={tone.first} /><Arrow x1={290} y1={68} x2={226} y2={104} color={tone.second} />
    <Person x={200} y={118} tone={tone.saved} /><Label x={222} y={124} anchor="start" size={13}>integration lead</Label>
    <Arrow x1={200} y1={138} x2={200} y2={158} color={tone.saved} />
    <Cell x={88} y={162} w={224} h={32} tone={tone.saved} strong>decided: blank = no reading</Cell>
    <Wire d="M316 178H372V52" tone={tone.saved} dash="4 3" /><path d="M367 60l5-8 5 8" fill="none" stroke={tone.saved} strokeWidth="2" /><Label x={318} y={214} size={13} tone={tone.second}>fixture is corrected</Label>
  </>;
}

function SizeOfTheTree() {
  return <>
    <Head y={18}>Request 1: glossary entry</Head>
    <Person x={40} y={56} tone={tone.code} /><Arrow x1={62} y1={56} x2={124} y2={56} color={tone.first} /><Cell x={128} y={42} w={100} h={28}>write entry</Cell>
    <Rule y={86} />
    <Head y={108}>Request 2: two old data formats</Head>
    <Person x={40} y={186} tone={tone.code} /><Note x={40} y={218}>coordinator</Note>
    {['format 1', 'format 2'].map((format, index) => {
      const y = 126 + index * 74;
      return <g key={format}>
        <Arrow x1={62} y1={180 + index * 12} x2={96} y2={y + 26} color={tone.code} /><Cell x={100} y={y + 12} w={70} h={28} tone={tone.code} strong>{format}</Cell>
        <Arrow x1={174} y1={y + 20} x2={198} y2={y + 12} color={tone.first} /><Arrow x1={174} y1={y + 32} x2={198} y2={y + 42} color={tone.second} />
        <Cell x={202} y={y} w={82} h={26}>read note</Cell><Cell x={202} y={y + 30} w={82} h={26} tone={tone.second}>fixture</Cell>
        <Arrow x1={288} y1={y + 28} x2={312} y2={180 + index * 14} color={c.muted} />
      </g>;
    })}
    <Cell x={316} y={170} w={76} h={32} tone={tone.proof} strong>review</Cell>
    <Note x={392} y={62} anchor="end">1 task</Note><Note x={392} y={260} anchor="end">5 tasks</Note>
  </>;
}

function QuestionGoesUp() {
  return <>
    <Person x={200} y={26} tone={tone.saved} /><Label x={222} y={32} anchor="start" size={13}>integration lead</Label>
    <Person x={200} y={106} tone={tone.first} /><Label x={222} y={112} anchor="start" size={13}>test supervisor</Label>
    <Arrow x1={194} y1={44} x2={194} y2={86} color={tone.code} /><Label x={186} y={70} anchor="end" size={13} tone={c.muted}>“show it works”</Label>
    <Arrow x1={208} y1={86} x2={208} y2={44} color={tone.proof} width={2.6} /><Label x={216} y={70} anchor="start" size={13} tone={tone.proof}>evidence ready</Label>
    <Person x={90} y={200} tone={tone.second} /><Label x={90} y={232} size={13}>fixture worker</Label><Person x={310} y={200} tone={tone.second} /><Label x={310} y={232} size={13}>test runner</Label>
    <Arrow x1={96} y1={178} x2={180} y2={122} color={tone.limit} width={2.6} /><Lines x={122} y={136} anchor="end" lines={['no sample', 'for format 2?']} tone={tone.limit} />
    <Arrow x1={194} y1={128} x2={114} y2={184} color={tone.first} /><Label x={166} y={176} anchor="start" size={13} tone={tone.first}>use file 7</Label>
    <Arrow x1={220} y1={122} x2={300} y2={178} color={tone.code} />
  </>;
}

function HelpersTimeAndWork() {
  const runs = [1, 2, 3, 4].map(helpers => teamRun({ parts: 4, helpers }));
  const alone = runs[0].alone.elapsed;
  const px = helpers => 20 + helpers * 74;
  const py = minutes => 190 - minutes * 4;
  const line = pick => runs.map((run, index) => `${index ? 'L' : 'M'}${px(index + 1)} ${py(pick(run))}`).join('');
  return <>
    <Note x={8} y={16} anchor="start">minutes</Note>
    {[0, 10, 20, 30, 40].map(value => <g key={value}><path d={`M44 ${py(value)}H340`} stroke={value ? c.grid : c.axis} /><Note x={38} y={py(value) + 5} anchor="end" mono>{value}</Note></g>)}
    <path d={`M44 ${py(alone)}H340`} stroke={tone.code} strokeWidth="2" strokeDasharray="6 4" /><Lines x={346} y={py(alone) - 2} anchor="start" lines={['alone', alone]} tone={c.muted} />
    <path d={line(run => run.team.work)} fill="none" stroke={tone.limit} strokeWidth="2.6" /><path d={line(run => run.team.elapsed)} fill="none" stroke={tone.first} strokeWidth="2.6" />
    {runs.map(({ team }, index) => <g key={index}>
      <rect x={px(index + 1) - 5} y={py(team.work) - 5} width="10" height="10" fill={tone.limit} />{index > 0 && <circle cx={px(index + 1)} cy={py(team.elapsed)} r="5.5" fill={tone.first} />}
      <Label x={px(index + 1)} y={py(team.work) - 11} size={13} tone={tone.limit}>{team.work}</Label>{index > 0 && <Label x={px(index + 1)} y={py(team.elapsed) + 21} size={13} tone={tone.first}>{team.elapsed}</Label>}
      <Note x={px(index + 1)} y={209} mono>{index + 1}</Note>
    </g>)}
    <Label x={346} y={py(38)} anchor="start" size={13} tone={tone.limit}>work</Label><Label x={346} y={py(14)} anchor="start" size={13} tone={tone.first}>wait</Label>
    <Note x={194} y={230}>helpers</Note>
  </>;
}

function StartOrStuck() {
  const node = (x, y, name, colour, note) => <g><Cell x={x - 38} y={y} w={76} h={30} tone={colour} strong>{name}</Cell>{note && <Note x={x} y={y - 7} tone={colour}>{note}</Note>}</g>;
  return <>
    <Head x={100} y={18} anchor="middle">Can start</Head><Head x={300} y={18} anchor="middle">Can never start</Head><path d="M200 8V196" stroke={c.line} />
    {node(52, 54, 'note', tone.proof, 'ready')}{node(148, 54, 'fixture', tone.proof, 'ready')}{node(100, 142, 'test', tone.code)}
    <Arrow x1={60} y1={88} x2={90} y2={138} color={tone.proof} /><Arrow x1={140} y1={88} x2={110} y2={138} color={tone.proof} /><Note x={100} y={190}>waits for both</Note>
    {node(300, 54, 'A', tone.stop)}{node(252, 142, 'B', tone.stop)}{node(350, 142, 'C', tone.stop)}
    <Arrow x1={256} y1={138} x2={286} y2={88} color={tone.stop} /><Arrow x1={308} y1={157} x2={294} y2={157} color={tone.stop} /><Arrow x1={314} y1={88} x2={344} y2={138} color={tone.stop} />
    <Note x={300} y={190}>each waits for another</Note>
  </>;
}

function PlanWithFaults() {
  const rows = [['test', 'fixture', 'run', '10', null], ['test', 'code', 'run', '10', 0], ['compare', 'sample-9', 'read', '15', 1], ['release', 'compare', 'publish', '15', 2]];
  const x = [8, 86, 174, 254];
  const w = [74, 84, 76, 46];
  return <>
    {['task', 'needs', 'tool', 'min'].map((name, index) => <Note key={name} x={x[index] + w[index] / 2} y={18}>{name}</Note>)}
    {rows.map(([name, needs, tool, minutes, fault], row) => {
      const y = 28 + row * 38;
      return <g key={row}>
        {[name, needs, tool, minutes].map((value, index) => <Cell key={index} x={x[index]} y={y} w={w[index]} h={28} tone={index === fault ? tone.stop : tone.code} strong={index === fault}>{value}</Cell>)}
        {fault !== null && <Label x={308} y={y + 19} anchor="start" size={13} tone={tone.stop}>{['used twice', 'nobody has it', 'not allowed'][fault]}</Label>}
      </g>;
    })}
    <path d="M254 184H300" stroke={c.axis} strokeWidth="2" /><Label x={277} y={204} size={13} tone={tone.stop}>50</Label><Label x={246} y={204} anchor="end" size={13}>total</Label><Label x={308} y={204} anchor="start" size={13} tone={tone.stop}>budget: 40</Label>
  </>;
}

function ReplanKeeps() {
  const cell = (x, y, w, name, kind) => <g><Cell x={x} y={y} w={w} h={34} tone={kind === 'kept' ? tone.proof : kind === 'new' ? tone.second : tone.limit} strong={kind === 'new'}>{name}</Cell></g>;
  const kept = tone.proof;
  const again = tone.limit;
  return <>
    {cell(8, 26, 84, 'note', 'kept')}<Arrow x1={96} y1={43} x2={124} y2={43} color={kept} />{cell(128, 26, 84, 'code', 'kept')}
    {cell(8, 108, 84, 'fixture v4', 'again')}<path d="M10 130L90 120" stroke={tone.stop} strokeWidth="2.6" /><Arrow x1={96} y1={125} x2={124} y2={125} color={tone.second} />{cell(128, 108, 84, 'fixture v5', 'new')}
    <Arrow x1={216} y1={48} x2={244} y2={72} color={kept} /><Arrow x1={216} y1={120} x2={244} y2={96} color={tone.second} />
    {cell(248, 67, 56, 'test', 'again')}<Arrow x1={308} y1={84} x2={328} y2={84} color={again} />{cell(332, 67, 60, 'report', 'again')}
    <Label x={110} y={78} size={13} tone={kept}>kept: inputs unchanged</Label><Label x={320} y={122} size={13} tone={again}>done again</Label><Label x={170} y={160} size={13} tone={tone.second}>the change</Label>
  </>;
}

function BoardWithCards() {
  const card = (x, y, title, status, author, colour) => <g>
    <Page x={x} y={y} w={122} h={62} tone={colour} title={title} lines={[status, 'by ' + author]} gap={16} /><circle cx={x + 61} cy={y} r="4" fill={tone.saved} />
  </g>;
  return <>
    <rect x="70" y="10" width="280" height="172" rx="6" fill={tone.saved} fillOpacity=".06" stroke={tone.saved} strokeWidth="3" />
    <Person x={34} y={58} tone={tone.first} /><Note x={34} y={90}>reader</Note><Person x={34} y={140} tone={tone.second} /><Note x={34} y={172}>tester</Note>
    {card(82, 26, 'Note v3', 'accepted', 'reader', tone.first)}{card(82, 110, 'Fixture v4', 'accepted', 'tester', tone.second)}
    <Arrow x1={143} y1={92} x2={143} y2={106} color={tone.first} head={6} /><Label x={152} y={104} anchor="start" size={13} tone={c.muted}>uses</Label>
    <Page x={218} y={66} w={120} h={62} tone={tone.code} dash="4 3" title="Code" lines={['nobody yet']} /><Arrow x1={206} y1={62} x2={215} y2={76} color={tone.proof} head={6} /><Arrow x1={206} y1={134} x2={215} y2={120} color={tone.proof} head={6} />
    <Cell x={232} y={196} w={92} h={28} tone={tone.code} strong>control rule</Cell><Arrow x1={278} y1={192} x2={278} y2={132} color={tone.code} />
    <Person x={374} y={92} tone={tone.code} /><Note x={372} y={124}>coder</Note><Wire d="M328 210H374V134" tone={tone.code} /><path d="M369 142l5-8 5 8" fill="none" stroke={tone.code} strokeWidth="2" /><Note x={222} y={215} anchor="end">both inputs there: coder next</Note>
  </>;
}

function OnlyIfStillSeven() {
  const y = { a: 40, board: 116, b: 192 };
  return <>
    {[['A', y.a, tone.first], ['Board', y.board, tone.saved], ['B', y.b, tone.second]].map(([name, at, colour]) => <g key={name}><Label x={8} y={at + 5} anchor="start" size={13} tone={colour}>{name}</Label><path d={`M54 ${at}H392`} stroke={colour} strokeWidth={name === 'Board' ? 0 : 2} strokeOpacity=".6" /></g>)}
    {[[54, 160, 7], [160, 340, 8], [340, 392, 9]].map(([from, to, revision]) => <Cell key={revision} x={from} y={y.board - 14} w={to - from} h={28} tone={tone.saved} strong={revision > 7}>{revision}</Cell>)}
    <Arrow x1={80} y1={100} x2={80} y2={44} color={tone.saved} /><Label x={88} y={76} anchor="start" size={13}>read 7</Label><Arrow x1={96} y1={132} x2={96} y2={188} color={tone.saved} /><Label x={104} y={166} anchor="start" size={13}>read 7</Label>
    <Arrow x1={160} y1={44} x2={160} y2={99} color={tone.first} width={3} /><Label x={168} y={76} anchor="start" size={13} tone={tone.first}>save if 7: yes</Label>
    <Wire d="M212 188V148" tone={tone.stop} width={3} dash="5 4" /><Cross x={212} y={140} /><Label x={204} y={214} size={13} tone={tone.stop}>save if 7: no</Label>
    <Arrow x1={272} y1={132} x2={272} y2={188} color={tone.saved} /><Label x={264} y={166} anchor="end" size={13}>read 8</Label>
    <Arrow x1={340} y1={188} x2={340} y2={133} color={tone.second} width={3} /><Label x={332} y={214} size={13} tone={tone.second}>save if 8: yes</Label>
    <Note x={392} y={18} anchor="end">time →</Note>
  </>;
}

function ViewsOfTheBoard() {
  const cards = [['notes', 96, tone.first], ['fixtures', 184, tone.second], ['accepted rule', 272, tone.saved]];
  return <>
    <rect x="88" y="66" width="304" height="62" rx="6" fill={tone.saved} fillOpacity=".06" stroke={tone.saved} strokeWidth="2.4" />
    {cards.map(([name, x, colour]) => <Cell key={name} x={x} y={80} w={x === 272 ? 112 : 80} h={34} tone={colour} strong={x === 272}>{name}</Cell>)}<Padlock x={372} y={70} tone={tone.saved} />
    <Person x={34} y={24} tone={tone.second} /><Label x={34} y={56} size={13}>tester</Label>
    <Wire d="M54 26H328V62" tone={tone.stop} dash="5 4" /><Cross x={328} y={62} size={5} /><Label x={318} y={18} anchor="end" size={13} tone={tone.stop}>change the rule</Label>
    <Wire d="M54 42H136V62" tone={tone.proof} dash="2 4" /><path d="M131 58l5 8 5-8" fill="none" stroke={tone.proof} strokeWidth="2" /><Label x={128} y={58} anchor="end" size={13} tone={c.muted}>read</Label>
    <Wire d="M54 42H224V66" tone={tone.second} width={2.6} /><path d="M219 60l5 8 5-8" fill="none" stroke={tone.second} strokeWidth="2.4" /><Label x={232} y={58} anchor="start" size={13} tone={tone.second}>write</Label>
    <Person x={200} y={174} tone={tone.saved} /><Label x={200} y={206} size={13}>lead</Label><Wire d="M222 172H328V122" tone={tone.saved} width={2.6} /><path d="M323 128l5-8 5 8" fill="none" stroke={tone.saved} strokeWidth="2.4" /><Label x={336} y={160} anchor="start" size={13} tone={tone.saved}>write</Label>
  </>;
}

function ThreeMessages() {
  const mail = (y, id, revision, colour) => <g><rect x="8" y={y} width="104" height="40" rx="3" fill={colour} fillOpacity=".14" stroke={colour} strokeWidth="1.8" /><path d={`M8 ${y}L60 ${y + 14}L112 ${y}`} fill="none" stroke={colour} strokeWidth="1.4" />
    <Label x={60} y={y + 32} size={13} halo="none">{id} · rev {revision}</Label></g>;
  return <>
    {mail(20, 'E12', 6, tone.code)}{mail(76, 'E17', 8, tone.proof)}{mail(132, 'E17', 8, tone.code)}
    <rect x="168" y="12" width="66" height="168" rx="6" fill={tone.code} fillOpacity=".14" stroke={tone.code} strokeWidth="2" /><Lines x={201} y={196} lines={['guard']} />
    {[[40, 'stop'], [96, 'ok'], [152, 'stop']].map(([y, kind]) => <g key={y}><Arrow x1={116} y1={y} x2={184} y2={y} color={kind === 'ok' ? tone.proof : tone.code} /><Disc x={201} y={y} tone={kind === 'ok' ? tone.proof : tone.limit}>{kind === 'ok' ? <Tick x={201} y={y} size={5} /> : <Cross x={201} y={y} size={4} tone={tone.limit} />}</Disc></g>)}
    <Label x={246} y={45} anchor="start" size={13} tone={tone.limit}>set aside: old revision</Label><Label x={246} y={157} anchor="start" size={13} tone={tone.limit}>already seen</Label>
    <Arrow x1={218} y1={96} x2={262} y2={96} color={tone.proof} width={3} /><Page x={266} y={70} w={122} h={54} tone={tone.proof} strong title="T3, rev 8" lines={['test passed']} />
  </>;
}

function LookInTheStore() {
  return <>
    <Page x={8} y={20} w={128} h={56} tone={tone.limit} title="Board: T4" lines={['waits for test']} />
    <Page x={8} y={136} w={128} h={56} tone={tone.saved} strong title="Store: T4" lines={['passed, rev 8']} />
    <Wire d="M72 132V120" tone={tone.stop} width={2.4} dash="4 3" /><Cross x={72} y={106} /><Label x={86} y={111} anchor="start" size={13} tone={tone.stop}>message lost</Label>
    <Arrow x1={140} y1={48} x2={196} y2={84} color={tone.code} /><Arrow x1={140} y1={164} x2={196} y2={128} color={tone.code} />
    <circle cx="222" cy="102" r="27" fill={c.plot} stroke={tone.code} strokeWidth="3" /><path d="M241 121l13 13" stroke={tone.code} strokeWidth="5" strokeLinecap="round" /><Lines x={222} y={99} lines={['T4?', 'rev 8?']} halo="none" gap={17} />
    <Note x={222} y={66}>compare</Note>
    <Arrow x1={253} y1={102} x2={276} y2={102} color={tone.proof} width={3} /><Page x={280} y={74} w={112} h={56} tone={tone.proof} strong title="Board: T4" lines={['test passed']} />
  </>;
}

function BothOrNeither() {
  const box = (x, y, name, done) => <Cell x={x} y={y} w={104} h={32} tone={done ? tone.saved : tone.code} strong={done} dash={done ? undefined : '4 3'}>{name}</Cell>;
  return <>
    <Head y={20}>Two saves</Head>
    {box(8, 34, 'E17 seen', true)}<Bolt x={134} y={50} /><Label x={134} y={82} size={13} tone={tone.stop}>crash</Label>{box(156, 34, 'T3 passed', false)}
    <Lines x={272} y={46} anchor="start" lines={['E17 comes again:', '“seen”, so ignored.']} tone={tone.stop} />
    <Rule y={98} />
    <Head y={120}>One save</Head>
    <rect x="4" y="130" width="262" height="44" rx="6" fill="none" stroke={tone.proof} strokeWidth="2.6" />{box(10, 136, 'E17 seen', true)}{box(156, 136, 'T3 passed', true)}<Label x={135} y={157} size={16} tone={tone.proof}>+</Label>
    <Lines x={276} y={148} anchor="start" lines={['both saved,', 'or neither']} tone={tone.proof} />
  </>;
}

export default {
  'assign-the-parts': [216, ZeroAndGap],
  'who-settles-it': [222, WhoSettles],
  'orchestrator-and-supervisor': [270, SizeOfTheTree],
  'question-goes-up': [240, QuestionGoesUp],
  'helpers-time-and-work': [238, HelpersTimeAndWork],
  'planner-executor': [204, StartOrStuck],
  'plan-with-faults': [214, PlanWithFaults],
  'replan-keeps': [170, ReplanKeeps],
  'shared-work-board': [232, BoardWithCards],
  'only-if-still-seven': [224, OnlyIfStillSeven],
  'views-of-the-board': [214, ViewsOfTheBoard],
  'events-and-reconciliation': [206, ThreeMessages],
  'look-in-the-store': [202, LookInTheStore],
  'both-or-neither': [184, BothOrNeither],
};
