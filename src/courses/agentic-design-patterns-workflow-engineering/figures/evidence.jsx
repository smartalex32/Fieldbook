import React from 'react';
import { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Bolt, Cell, Disc, Head, Lines, Note, Padlock, Page, Person, Rule, tone } from '../parts.jsx';

/** Lines of running text, with some of them picked out in colour. */
function Writing({ x, y, w, rows, gap = 8, marks = {} }) {
  return Array.from({ length: rows }, (_, row) => <path key={row} d={`M${x} ${y + row * gap}h${w * [1, 0.86, 0.94, 0.7][row % 4]}`}
    stroke={marks[row] ?? tone.code} strokeWidth={marks[row] ? 4.5 : 2} strokeOpacity={marks[row] ? 1 : 0.55} />);
}

function ClaimAndProof() {
  const lane = (y, title, sent, checks, colour) => <g>
    <Head y={y}>{title}</Head><Person x={26} y={y + 38} tone={tone.first} /><Page x={48} y={y + 12} w={92} h={46} tone={tone.first} lines={['“The test', 'passed.”']} gap={17} />
    {sent.map(([text, tint], index) => <Cell key={text} x={48} y={y + 62 + index * 26} w={92} h={22} tone={tint} strong>{text}</Cell>)}
    <Arrow x1={146} y1={y + 50} x2={186} y2={y + 50} color={colour} width={2.6} />
    <Page x={192} y={y + 6} w={146} h={94} tone={colour} strong={sent.length > 0} title="Reviewer’s run" lines={checks} gap={20} /><Person x={370} y={y + 54} tone={tone.second} />
  </g>;
  return <>
    {lane(18, 'Only the claim', [], ['code: ?', 'fixture: ?', 'cannot start'], tone.stop)}<Rule y={130} />
    {lane(152, 'The claim with its evidence', [['code c108', tone.first], ['fixture v4', tone.second]], ['code: c108', 'fixture: v4', 'result: 1.0 mm'], tone.proof)}<Tick x={322} y={242} size={6} />
  </>;
}

function SmallHandoff() {
  return <>
    <Head x={48} y={18} anchor="middle">40 messages</Head>
    <rect x="8" y="28" width="80" height="172" rx="4" fill={c.plot} stroke={tone.code} />
    <Writing x={16} y={40} w={64} rows={20} marks={{ 4: tone.first, 11: tone.limit, 16: tone.saved }} />
    {[[72, tone.first, 70], [128, tone.limit, 114], [168, tone.saved, 158]].map(([from, colour, to]) => <Arrow key={from} x1={90} y1={from} x2={120} y2={to} color={colour} />)}
    <Page x={126} y={28} w={146} h={172} tone={tone.code} />
    {[['Done', 'patch c108', tone.first], ['Still open', 'old format v2', tone.limit], ['Look here', 'note v3, §4.2', tone.saved]].map(([title, text, colour], index) => <g key={title}>
      <Head x={136} y={62 + index * 44} tone={colour}>{title}</Head><Label x={136} y={80 + index * 44} anchor="start" size={13}>{text}</Label></g>)}
    <Arrow x1={240} y1={158} x2={306} y2={116} color={tone.saved} />
    <Page x={312} y={44} w={80} h={124} tone={tone.saved} title="Note v3" /><Writing x={322} y={74} w={58} rows={11} marks={{ 5: tone.saved }} />
    <Head x={199} y={18} anchor="middle">Handoff</Head><Note x={352} y={188}>§4.2</Note>
  </>;
}

function CutIntoTokens() {
  const strip = (pieces, y) => {
    let x = 8;
    return pieces.map(([text, w], index) => {
      const at = x;
      x += w + 4;
      return <g key={index}><Cell x={at} y={y} w={w} h={32} tone={index % 2 ? tone.code : tone.first} strong={index % 2 === 0}>{text}</Cell><Note x={at + w / 2} y={y + 49} mono>{index + 1}</Note></g>;
    });
  };
  return <>
    <Note x={8} y={18} anchor="start">“Blank means no reading.”</Note>{strip([['Blank', 58], ['means', 62], ['no', 36], ['reading', 70], ['.', 24]], 28)}
    <Label x={392} y={50} anchor="end" size={13}>5 tokens</Label>
    <Note x={8} y={110} anchor="start">“fixture-b v4”</Note>{strip([['fix', 40], ['ture', 48], ['-', 24], ['b', 26], ['v', 26], ['4', 26]], 120)}
    <Label x={392} y={142} anchor="end" size={13}>6 tokens</Label>
  </>;
}

const windowParts = [['instructions', 100, tone.code], ['task', 100, tone.code], ['evidence', 500, tone.first], ['answer', 300, tone.limit]];

function WindowBudget() {
  const px = tokens => 8 + tokens * 0.384;
  let from = 0;
  return <>
    <Head y={18}>Room for the answer is set aside first</Head>
    {windowParts.map(([name, tokens, colour]) => {
      const start = from;
      from += tokens;
      return <g key={name}><Cell x={px(start) + 1} y={50} w={tokens * 0.384 - 2} h={42} tone={colour} strong mono>{tokens}</Cell></g>;
    })}
    <Note x={8} y={42} anchor="start">instructions</Note><path d="M66 94V104" stroke={tone.code} /><Note x={66} y={116}>task</Note>
    <Note x={px(450)} y={42}>evidence</Note><Note x={px(850)} y={42}>answer</Note>
    <path d="M8 124v8M8 128H392M392 124v8" stroke={c.axis} fill="none" /><Label x={200} y={133} size={13}>the whole window: 1,000 tokens</Label>
    <Rule y={146} />
    <Head y={168}>Evidence takes all it can</Head>
    <Cell x={px(0) + 1} y={180} w={36} h={42} tone={tone.code} strong mono>100</Cell><Cell x={px(100) + 1} y={180} w={36} h={42} tone={tone.code} strong mono>100</Cell>
    <Cell x={px(200) + 1} y={180} w={286} h={42} strong mono>750</Cell><Cell x={px(950) + 1} y={180} w={17} h={42} tone={tone.stop} strong />
    <Label x={392} y={242} anchor="end" size={13} tone={tone.stop}>50 left: “The rain on 12 M”</Label>
  </>;
}

function EvidenceThatFits() {
  const px = tokens => 8 + tokens * 0.62;
  const row = (rank, y, name, tokens, start, colour, out) => <g>
    <Label x={px(0)} y={y} anchor="start" size={13}>{rank}. {name}, {tokens}</Label>
    <Cell x={px(start) + 1} y={y + 8} w={tokens * 0.62 - 2} h={26} tone={out ? tone.stop : colour} strong={!out} dash={out ? '4 3' : undefined} />
  </g>;
  return <>
    {[0, 100, 200, 300, 400, 500].map(value => <g key={value}><path d={`M${px(value)} 26V190`} stroke={c.grid} /><Note x={px(value)} y={18} mono anchor={value ? 'middle' : 'start'}>{value}</Note></g>)}
    {row(1, 46, 'specification', 310, 0, tone.first)}{row(2, 100, 'fixture', 190, 310, tone.second)}{row(3, 154, 'history note', 80, 500, tone.code, true)}
    <path d={`M${px(500)} 24V194`} stroke={c.ink} strokeWidth="2.4" /><Cross x={px(540)} y={175} size={6} />
    <Label x={px(500) - 8} y={180} anchor="end" size={13} tone={tone.stop}>withheld, and listed as withheld</Label>
    <Note x={200} y={214}>tokens of room for evidence</Note>
  </>;
}

function OmittedPassage() {
  const run = (x, title, withNote, answer, colour) => <g>
    <Head x={x + 90} y={18} anchor="middle">{title}</Head>
    <Page x={x - 2} y={30} w={92} h={58} tone={tone.first} title="Spec v3" lines={['blank: none']} />
    <Page x={x + 96} y={30} w={86} h={58} tone={withNote ? tone.saved : tone.code} dash={withNote ? undefined : '4 3'} title="History" lines={[withNote ? 'v2 differs' : 'withheld']} />
    <Arrow x1={x + 42} y1={92} x2={x + 74} y2={118} color={tone.first} />{withNote && <Arrow x1={x + 138} y1={92} x2={x + 106} y2={118} color={tone.saved} />}
    <Page x={x + 20} y={122} w={140} h={62} tone={colour} strong title="Answer" lines={[answer]} />
  </g>;
  return <>
    {run(8, 'Run 1', false, 'all blanks: none', tone.stop)}{run(212, 'Run 2', true, 'v3: none, v2: ask', tone.proof)}<path d="M200 8V212" stroke={c.line} />
    <Label x={98} y={206} size={13} tone={tone.stop}>sounds complete</Label><Label x={302} y={206} size={13} tone={tone.proof}>keeps the exception</Label>
  </>;
}

function DeskAndStore() {
  const desks = [[8, 'Monday'], [146, 'Restart'], [284, 'Tuesday']];
  const card = (x, y, text, colour, dash) => <Cell x={x} y={y} w={92} h={24} tone={colour} dash={dash}>{text}</Cell>;
  return <>
    {desks.map(([x, title], index) => <g key={title}><Head x={x + 54} y={18} anchor="middle">{title}</Head>
      <rect x={x} y="28" width="108" height="98" rx="5" fill="none" stroke={tone.code} strokeWidth="2" strokeDasharray={index === 1 ? '5 4' : undefined} /></g>)}
    {card(16, 36, 'v3 rule', tone.first)}{card(16, 65, 'fixture-b v4', tone.second)}{card(16, 94, 'a hunch', tone.code)}
    <Bolt x={200} y={62} /><Note x={200} y={98}>desk is empty</Note>
    {card(292, 36, 'v3 rule', tone.first)}{card(292, 65, 'fixture-b v4', tone.second)}<Label x={338} y={112} size={13} tone={tone.stop}>hunch is gone</Label>
    <rect x="8" y="172" width="384" height="58" rx="5" fill={tone.saved} fillOpacity=".08" stroke={tone.saved} strokeWidth="2.4" />
    <Head x={200} y={190} anchor="middle" tone={tone.saved}>Store</Head>{card(100, 198, 'v3 rule', tone.first)}{card(208, 198, 'fixture-b v4', tone.second)}
    <Arrow x1={62} y1={130} x2={62} y2={168} color={tone.saved} width={2.6} /><Label x={72} y={154} anchor="start" size={13}>save</Label>
    <Arrow x1={338} y1={168} x2={338} y2={130} color={tone.saved} width={2.6} /><Label x={328} y={154} anchor="end" size={13}>load</Label>
  </>;
}

function SqueezedNote() {
  const log = y => <Page x={330} y={y} w={62} h={44} tone={tone.second} title="v2 log" />;
  return <>
    <Head x={50} y={18} anchor="middle">202 words</Head><rect x="8" y="28" width="84" height="196" rx="4" fill={c.plot} stroke={tone.code} />
    <Writing x={16} y={40} w={68} rows={23} marks={{ 3: tone.first, 9: tone.limit, 17: tone.saved }} />
    <Arrow x1={96} y1={76} x2={126} y2={62} color={tone.code} /><Arrow x1={96} y1={166} x2={126} y2={166} color={tone.code} />
    <Head x={210} y={18} anchor="middle">Too short</Head><Page x={132} y={28} w={156} h={52} tone={tone.stop} lines={['blank = missing']} />
    <Arrow x1={326} y1={50} x2={294} y2={50} color={tone.second} />{log(28)}<Label x={392} y={98} anchor="end" size={13} tone={tone.stop}>rule used where nobody checked it</Label>
    <path d="M110 112H392" stroke={c.line} />
    <Head x={210} y={134} anchor="middle">Short and safe</Head><Page x={132} y={142} w={156} h={82} tone={tone.proof} />
    {[['v3: blank = missing', tone.first], ['v2: not settled', tone.limit], ['see note v3, §4.2', tone.saved]].map(([text, colour], index) => <Label key={text} x={142} y={164 + index * 21} anchor="start" size={13} tone={colour} halo="none">{text}</Label>)}
    <Arrow x1={326} y1={180} x2={294} y2={180} color={tone.second} />{log(158)}<Label x={392} y={222} anchor="end" size={13} tone={tone.proof}>asks first</Label>
  </>;
}

function TwoDesks() {
  const desk = (x, title, colour) => <g><Person x={x + 24} y={26} tone={colour} /><Head x={x + 46} y={32}>{title}</Head><rect x={x} y="48" width="184" height="146" rx="6" fill="none" stroke={colour} strokeWidth="2" /></g>;
  const card = (x, y, text, colour, strong = true, dash) => <Cell x={x} y={y} w={80} h={36} tone={colour} strong={strong} dash={dash}>{text}</Cell>;
  return <>
    {desk(8, 'Author', tone.first)}{desk(208, 'Reviewer', tone.second)}
    {card(18, 58, 'raw notes', tone.saved)}{card(102, 58, 'reasoning', tone.first)}{card(18, 102, 'rule', tone.code)}{card(102, 102, 'fixture v4', tone.proof)}{card(60, 146, 'patch', tone.first)}
    {card(218, 102, 'rule', tone.code)}{card(302, 102, 'fixture v4', tone.proof)}{card(260, 146, 'patch', tone.first)}
    <Cell x={218} y={58} w={164} h={36} tone={tone.first} dash="4 3">reasoning: afterwards</Cell>
    <Note x={200} y={216}>same rule, same fixture, same patch</Note>
  </>;
}

function NameThatMoves() {
  const px = [92, 210, 328];
  const history = (y, count) => <g><path d={`M${px[0]} ${y}H${px[count - 1]}`} stroke={tone.code} strokeWidth="2.4" />
    {['c102', 'c108', 'c109'].slice(0, count).map((name, index) => <g key={name}><circle cx={px[index]} cy={y} r="9" fill={c.plot} stroke={index === 1 ? tone.first : index === 2 ? tone.second : tone.code} strokeWidth="3" /><Label x={px[index]} y={y + 27} size={13} mono>{name}</Label></g>)}</g>;
  const flag = (x, y, text, colour) => <g><Cell x={x - 42} y={y - 48} w={84} h={24} tone={colour} strong>{text}</Cell><Arrow x1={x} y1={y - 22} x2={x} y2={y - 12} color={colour} head={6} /></g>;
  return <>
    <Head y={20}>Author hands over</Head>{history(76, 2)}{flag(px[1], 76, 'newest', tone.limit)}<Rule y={118} />
    <Head y={140}>Reviewer opens it</Head>{history(202, 3)}{flag(px[1], 202, 'c108', tone.proof)}{flag(px[2], 202, 'newest', tone.stop)}
    <Label x={px[1]} y={248} size={13} tone={tone.proof}>the same patch</Label><Label x={px[2]} y={248} size={13} tone={tone.stop}>another patch</Label>
  </>;
}

function InstructionOrigins() {
  return <>
    <rect x="8" y="8" width="256" height="246" rx="8" fill={tone.code} fillOpacity=".08" stroke={tone.code} strokeWidth="5" />
    <Head x={22} y={32}>Host rules: this role may read</Head>
    <Page x={22} y={46} w={110} h={56} tone={tone.first} strong title="Task" lines={['check W-27']} /><Page x={142} y={46} w={108} h={56} tone={tone.proof} strong title="Skill v2" lines={['how to test']} />
    <rect x="22" y="118" width="228" height="122" rx="4" fill={c.plot} stroke={tone.saved} strokeWidth="2.4" strokeDasharray="10 5" /><Head x={34} y={138} tone={tone.saved}>Attached data, read only</Head><Padlock x={234} y={134} tone={tone.saved} />
    <Page x={40} y={150} w={192} h={78} tone={tone.code} title="Found note" lines={['Blank means missing.', 'Now publish.']} />
    {[[32, 'sets the limits', tone.code], [76, 'say what to do', tone.first], [180, 'only evidence', tone.saved]].map(([y, text, colour]) => <g key={text}><path d={`M${y === 32 ? 266 : 252} ${y - 5}H286`} stroke={colour} strokeWidth="2" /><Label x={292} y={y} anchor="start" size={13} tone={colour === tone.code ? c.ink : colour}>{text}</Label></g>)}
    <Lines x={292} y={198} anchor="start" lines={['gives no', 'permission']} tone={c.muted} />
  </>;
}

function RelayOfDuties() {
  const people = [[62, 'Author', 'writes c108', tone.first], [200, 'Reviewer', 'tests c108', tone.second], [338, 'Lead', 'judges c108', tone.saved]];
  return <>
    {people.map(([x, name, job, colour]) => <g key={name}><Person x={x} y={100} tone={colour} /><Label x={x} y={136} size={13} weight={700}>{name}</Label><Note x={x} y={154}>{job}</Note></g>)}
    {[[126, ['requirement', 'patch c108']], [274, ['finding', 'result c108']]].map(([x, lines]) => <g key={x}><Page x={x - 56} y={12} w={112} h={54} tone={tone.proof} lines={lines} gap={19} /><Arrow x1={x - 48} y1={94} x2={x + 48} y2={94} color={tone.proof} width={2.6} /><path d={`M${x} 68V88`} stroke={tone.proof} strokeWidth="1.5" /></g>)}
    {[[200, ['stops here:', 'may not edit']], [338, ['stops here:', 'may not edit']]].map(([x, lines]) => <g key={x}><Padlock x={x} y={176} /><Lines x={x} y={206} lines={lines} tone={tone.limit} /></g>)}
    <Lines x={62} y={206} lines={['stops here:', 'may not approve']} tone={tone.limit} /><Padlock x={62} y={176} />
  </>;
}

function RequestAtTheGates() {
  const gate = (x, name) => <g><rect x={x - 8} y="30" width="16" height="168" rx="3" fill={tone.code} fillOpacity=".15" stroke={tone.code} /><Label x={x} y={20} size={13}>{name}</Label></g>;
  const request = (y, text, colour, end, stopped) => <g>
    <Label x={8} y={y - 12} anchor="start" size={13}>{text}</Label>
    <path d={`M8 ${y}H${end}`} stroke={colour} strokeWidth="3" />{stopped && <Disc x={end + 12} y={y} r={11} tone={tone.stop}><Cross x={end + 12} y={y} size={5} /></Disc>}
  </g>;
  return <>
    {gate(176, 'form')}{gate(282, 'permission')}
    {request(62, 'fixture B, rev –', tone.stop, 153, true)}{request(120, 'fixture B, rev C', tone.first, 259, true)}{request(178, 'fixture B, rev A', tone.first, 330)}
    {[120, 178].map(y => <Disc key={y} x={176} y={y} r={11}><Tick x={176} y={y} size={5} /></Disc>)}<Disc x={282} y={178} r={11}><Tick x={282} y={178} size={5} /></Disc>
    <Arrow x1={330} y1={178} x2={340} y2={178} color={tone.first} width={3} /><Page x={344} y={156} w={48} h={44} tone={tone.second} lines={['B', 'rev A']} gap={15} />
    <Label x={196} y={67} anchor="start" size={13} tone={tone.stop}>incomplete</Label><Label x={300} y={125} anchor="start" size={13} tone={tone.stop}>not for this role</Label>
  </>;
}

function MenuAndKeys() {
  const tools = ['read fixture', 'edit fixture', 'publish'];
  return <>
    <Head x={84} y={20} anchor="middle">Tool server: the menu</Head><Head x={310} y={20} anchor="middle">Host: the doors</Head>
    {tools.map((name, index) => {
      const y = 36 + index * 56;
      return <g key={name}>
        <Cell x={24} y={y} w={120} h={38} tone={tone.first} strong>{name}</Cell>
        <path d={`M148 ${y + 19}H${index ? 262 : 340}`} stroke={index ? tone.stop : tone.proof} strokeWidth="2.6" strokeDasharray={index ? '5 4' : undefined} />
        {index ? <><rect x="276" y={y - 4} width="34" height="46" fill={tone.code} fillOpacity=".2" stroke={tone.code} strokeWidth="2" /><Padlock x={293} y={y + 18} /><Label x={320} y={y + 24} anchor="start" size={13}>shut</Label></>
          : <><path d={`M276 ${y - 4}V${y + 42}M310 ${y - 4}V${y + 42}M276 ${y - 4}H310`} fill="none" stroke={tone.proof} strokeWidth="2.4" /><path d={`M276 ${y - 4}l-15 7v44l15 -5`} fill={tone.proof} fillOpacity=".3" stroke={tone.proof} /><Tick x={352} y={y + 19} size={7} /></>}
      </g>;
    })}
    <Note x={84} y={216}>everyone sees all three</Note><Note x={310} y={216}>this role gets one</Note>
  </>;
}

function FourEmptyAnswers() {
  const rows = [['fixture B', 'no revision', 'bad request', 'add “rev A”', tone.stop], ['fixture B', 'rev C', 'refused', 'ask for access', tone.saved], ['fixture B', 'rev A', 'no answer', 'try again later', tone.limit], ['fixture Z', 'rev A', '0 found', 'Z does not exist', tone.proof]];
  const mark = (index, colour) => [<Label key="m" x={0} y={6} size={17} mono tone={colour} halo="none">{'{ }'}</Label>, <Padlock key="m" x={0} y={-2} tone={colour} />,
    <g key="m" fill="none" stroke={colour} strokeWidth="2"><circle r="9" /><path d="M0 -5V0L4 3" /></g>, <g key="m" fill="none" stroke={colour} strokeWidth="2"><circle cx="-2" cy="-2" r="6" /><path d="M3 3l6 6" /></g>][index];
  return <>
    <Head x={57} y={18} anchor="middle">Asked for</Head><Head x={192} y={18} anchor="middle">Came back</Head><Head x={330} y={18} anchor="middle">Next step</Head>
    {rows.map(([what, revision, reply, next, colour], index) => {
      const y = 30 + index * 54;
      return <g key={reply}>
        <Page x={8} y={y} w={98} h={44} tone={tone.first} lines={[what, revision]} gap={16} /><Arrow x1={110} y1={y + 22} x2={132} y2={y + 22} color={colour} />
        <Cell x={136} y={y + 2} w={118} h={40} tone={colour} strong /><g transform={`translate(154 ${y + 22})`}>{mark(index, colour)}</g><Label x={172} y={y + 27} anchor="start" size={13} halo="none">{reply}</Label>
        <Arrow x1={258} y1={y + 22} x2={276} y2={y + 22} color={colour} /><Label x={282} y={y + 27} anchor="start" size={13} tone={colour}>{next}</Label>
      </g>;
    })}
  </>;
}

export default {
  'carry-the-source': [270, ClaimAndProof],
  'small-handoff': [208, SmallHandoff],
  'cut-into-tokens': [178, CutIntoTokens],
  'context-selection': [254, WindowBudget],
  'evidence-that-fits': [224, EvidenceThatFits],
  'omitted-passage': [218, OmittedPassage],
  'memory-and-compression': [238, DeskAndStore],
  'squeezed-note': [232, SqueezedNote],
  'two-desks': [226, TwoDesks],
  'handoff-with-provenance': [260, NameThatMoves],
  'instruction-origins': [262, InstructionOrigins],
  'relay-of-duties': [232, RelayOfDuties],
  'tool-contracts-and-mcp': [210, RequestAtTheGates],
  'menu-and-keys': [228, MenuAndKeys],
  'four-empty-answers': [250, FourEmptyAnswers],
};
