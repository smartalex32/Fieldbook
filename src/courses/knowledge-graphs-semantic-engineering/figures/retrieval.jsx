import React from 'react';
import { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { cosineSimilarity, documents, relevantPassages, retrievalState } from '../labs/retrieval-model.js';
import { relationDistance } from '../labs/search-models.js';
import { Cell, Disc, Graph, Head, Lines, Node, Note, Page, Person, Row, Rule, tone } from '../parts.jsx';

function NeededPassages() {
  return <>
    <Label x={200} y={20} size={14} weight={700}>Did Pump17 deliver enough flow?</Label>
    <Arrow x1={150} y1={30} x2={104} y2={52} color={c.muted} /><Arrow x1={250} y1={30} x2={296} y2={52} color={c.muted} />
    <Head x={100} y={70} anchor="middle">How much is enough?</Head><Head x={300} y={70} anchor="middle">How much was measured?</Head>
    <Page x={8} y={80} w={184} h={58} tone={tone.need} title="RequirementsV1" lines={['at least 0.40 L/s']} /><Page x={208} y={80} w={184} h={58} title="Report17" lines={['measured 0.43 L/s']} />
    <Tick x={100} y={156} /><Tick x={300} y={156} />
    <Rule y={176} /><Note x={8} y={198} anchor="start">Found as well, but no help here:</Note>
    <Page x={8} y={208} w={184} h={54} tone={tone.sim} title="Sim17" lines={['only a prediction']} /><Page x={208} y={208} w={184} h={54} tone={tone.kind} title="Report22" lines={['a different pump']} />
  </>;
}

function ThreeSearches() {
  const heads = [['By words', 26], ['By meaning', 104], ['By links', 190]];
  return <>
    {heads.map(([name, y]) => <Head key={name} y={y}>{name}</Head>)}<Rule y={82} /><Rule y={166} />
    <Cell x={104} y={10} w={112} tone={tone.need}>flow of Pump17</Cell><Cell x={256} y={10} w={136} tone={tone.kind}>flow of Pump22</Cell>
    <path d="M112 42H148M264 42H300" stroke={tone.test} strokeWidth="3" /><Note x={104} y={64} anchor="start">counts shared words, here “flow” in both</Note>
    <circle cx="162" cy="116" r="6" fill={tone.need} /><Label x={174} y={112} anchor="start" size={13}>Pump17</Label><circle cx="186" cy="132" r="6" fill={tone.test} /><Label x={198} y={137} anchor="start" size={13}>Recirc P17</Label>
    <ellipse cx="204" cy="123" rx="72" ry="27" fill="none" stroke={tone.derived} strokeWidth="1.8" strokeDasharray="5 4" /><circle cx="340" cy="112" r="6" fill={c.axis} /><Label x={340} y={136} size={13}>lunch menu</Label>
    <Graph nodes={{ need: { kind: 'requirement', label: 'R-17', x: 40, y: 218 }, pump: { kind: 'pump', label: 'Pump17', x: 138, y: 218 }, run: { kind: 'test', label: 'Test17', x: 240, y: 218 }, report: { kind: 'report', label: 'Report17', x: 346, y: 218 } }} links={[{ from: 'need', to: 'pump', tone: tone.test, width: 2.6 }, { from: 'pump', to: 'run', tone: tone.test, width: 2.6 }, { from: 'run', to: 'report', tone: tone.test, width: 2.6 }]} />
    <Note x={200} y={252}>follows recorded links, if they were recorded</Note>
  </>;
}

const point = (origin, scale) => ([x, y]) => [origin[0] + x * scale, origin[1] - y * scale];

function Grid({ origin, scale, nx, ny }) {
  const at = point(origin, scale);
  return <>
    {Array.from({ length: nx + 1 }, (_, x) => <g key={'x' + x}><path d={`M${at([x, 0])}V${at([x, ny])[1]}`} stroke={x ? c.line : c.axis} strokeWidth={x ? 1 : 1.8} /><Note x={at([x, 0])[0]} y={origin[1] + 18}>{x}</Note></g>)}
    {Array.from({ length: ny + 1 }, (_, y) => <g key={'y' + y}><path d={`M${at([0, y])}H${at([nx, y])[0]}`} stroke={y ? c.line : c.axis} strokeWidth={y ? 1 : 1.8} />{y > 0 && <Note x={origin[0] - 10} y={at([0, y])[1] + 5} anchor="end">{y}</Note>}</g>)}
  </>;
}

function ThreeFour() {
  const at = point([44, 200], 42);
  const [x, y] = at([3, 4]);
  return <>
    <Grid origin={[44, 200]} scale={42} nx={4} ny={4} />
    <path d={`M44 200H${x}V${y}`} fill="none" stroke={tone.kind} strokeWidth="2.4" strokeDasharray="5 4" /><Arrow x1={44} y1={200} x2={x} y2={y} color={tone.need} width={3.2} />
    <Label x={x + 10} y={y + 5} anchor="start" size={14} weight={700}>(3, 4)</Label><Label x={107} y={192} size={13}>3 across</Label><Label x={x + 8} y={124} anchor="start" size={13}>4 up</Label>
    <Lines x={244} y={72} anchor="start" gap={22} lines={['3 × 3 = 9', '4 × 4 = 16', '9 + 16 = 25', '√25 = 5']} mono />
    <Label x={244} y={168} anchor="start" size={14} weight={700}>length 5</Label><Note x={128} y={240}>first number</Note><Label x={8} y={18} anchor="start" size={13} weight={550} tone={c.muted}>second number</Label>
  </>;
}

const directions = [[[2, 0], 'same way'], [[3, 4], 'partly'], [[0, 1], 'across'], [[-1, 0], 'opposite']];

function Directions() {
  return <>
    {directions.map(([vector, name], index) => {
      const x = 54 + index * 98;
      const length = Math.hypot(...vector);
      return <g key={name}><circle cx={x} cy="64" r="38" fill="none" stroke={c.line} />
        <Arrow x1={x} y1={64} x2={x + 36} y2={64} color={tone.need} width={index ? 2.6 : 6} /><Arrow x1={x} y1={64} x2={x + vector[0] / length * 36} y2={64 - vector[1] / length * 36} color={tone.test} width={2.6} />
        <Label x={x} y={128} size={15} weight={700} mono>{cosineSimilarity([1, 0], vector).toFixed(2)}</Label><Note x={x} y={148}>{name}</Note><Label x={x} y={172} size={13} mono>({vector.join(', ')})</Label></g>;
    })}
    <path d="M60 198H84" stroke={tone.need} strokeWidth="3" /><Label x={92} y={203} anchor="start" size={13}>query (1, 0)</Label><path d="M212 198H236" stroke={tone.test} strokeWidth="3" /><Label x={244} y={203} anchor="start" size={13}>passage</Label>
  </>;
}

function RelationAsStep() {
  const pairs = [['Pump17', 'Test17', 40, 150], ['Pump22', 'Test22', 82, 104], ['Pump30', '?', 124, 58]];
  return <>
    {pairs.map(([pump, test, x, y], index) => <g key={pump}>
      <circle cx={x} cy={y} r="7" fill={tone.thing} /><Label x={x - 2} y={y + 24} size={13}>{pump}</Label>
      <Arrow x1={x + 9} y1={y - 2} x2={x + 160} y2={y - 26} color={index === 2 ? tone.derived : tone.test} width={2.6} dashed={index === 2 ? '6 4' : undefined} />
      <circle cx={x + 170} cy={y - 28} r="7" fill={index === 2 ? c.plot : tone.test} stroke={index === 2 ? tone.derived : tone.test} strokeWidth="2" strokeDasharray={index === 2 ? '3 2' : undefined} /><Label x={x + 184} y={y - 23} anchor="start" size={13} tone={index === 2 ? tone.derived : c.ink}>{index === 2 ? 'look here' : test}</Label>
    </g>)}
    <Label x={300} y={152} size={13}>hasTest = the same step</Label><Note x={300} y={172}>for every pump</Note>
  </>;
}

function DistanceToCandidates() {
  const at = point([40, 176], 66);
  const start = [1, 0];
  const step = [0, 2];
  const candidates = [[1, 2], [4, 2]];
  const aim = at([start[0] + step[0], start[1] + step[1]]);
  const far = at(candidates[1]);
  return <>
    <Grid origin={[40, 176]} scale={66} nx={5} ny={2} />
    <Arrow x1={at(start)[0]} y1={at(start)[1] - 6} x2={aim[0]} y2={aim[1] + 10} color={tone.derived} width={3} /><circle cx={at(start)[0]} cy={at(start)[1]} r="7" fill={tone.thing} /><Label x={at(start)[0] + 12} y={at(start)[1] - 8} anchor="start" size={13}>h</Label><Label x={aim[0] + 10} y={114} anchor="start" size={13} tone={tone.derived}>+ r</Label>
    <path d={`M${aim[0] + 12} ${aim[1]}H${far[0] - 10}`} stroke={c.muted} strokeWidth="2.4" strokeDasharray="5 4" />
    {candidates.map((end, index) => { const [x, y] = at(end); return <g key={index}><circle cx={x} cy={y} r="8" fill={index ? c.axis : tone.test} /><Label x={x} y={y - 16} size={13} weight={700}>distance {relationDistance(start, step, end)}</Label></g>; })}
    <Label x={(aim[0] + far[0]) / 2} y={aim[1] + 20} size={13}>3 away</Label><Note x={205} y={218}>first coordinate, second upwards</Note>
  </>;
}

const line = { start: 1, recorded: 3, other: -1 };

function TrainingStep() {
  const at = value => 90 + (value + 1) * 62;
  const row = (y, title, offset) => {
    const aim = line.start + offset;
    const distance = value => relationDistance([line.start], [offset], [value]);
    return <g><Head y={y}>{title}</Head><path d={`M${at(-1)} ${y + 46}H${at(3)}`} stroke={c.axis} strokeWidth="2" />
      {[-1, 0, 1, 2, 3].map(value => <g key={value}><path d={`M${at(value)} ${y + 42}v8`} stroke={c.axis} strokeWidth="2" /><Note x={at(value)} y={y + 68}>{value}</Note></g>)}
      <circle cx={at(-1)} cy={y + 46} r="8" fill={c.axis} /><circle cx={at(3)} cy={y + 46} r="8" fill={tone.test} /><path d={`M${at(aim)} ${y + 37}l-7 -12h14Z`} fill={tone.derived} />
      <Label x={(at(aim) + at(-1)) / 2} y={y + 35} size={13}>{distance(-1)}</Label><Label x={(at(aim) + at(3)) / 2} y={y + 35} size={13}>{distance(3)}</Label></g>;
  };
  return <>
    {row(18, 'Before: both are equally far', 0)}{row(110, 'After one step: the recorded link is closer', 1)}
    <Label x={54} y={69} size={13} tone={c.muted}>replaced</Label><Label x={352} y={69} anchor="start" size={13}>real</Label><Label x={54} y={161} size={13} tone={c.muted}>replaced</Label><Label x={352} y={161} anchor="start" size={13}>real</Label>
    <path d="M100 206l-7 -12h14Z" fill={tone.derived} /><Label x={114} y={206} anchor="start" size={13}>where the model points</Label>
  </>;
}

function SameWords() {
  return <>
    <Cell x={96} y={8} w={208} tone={tone.need}>flow of the main loop pump</Cell><Arrow x1={160} y1={38} x2={110} y2={58} color={tone.need} /><Arrow x1={240} y1={38} x2={290} y2={58} color={tone.need} />
    <Page x={8} y={62} w={184} h={76} title="Report17" lines={['main loop pump', 'delivered 0.43 L/s']} /><Page x={208} y={62} w={184} h={76} title="Report22" lines={['main loop pump', 'delivered 0.43 L/s']} />
    <Note x={200} y={160}>same words, same score</Note>
    <Arrow x1={100} y1={142} x2={100} y2={180} color={c.ink} /><Arrow x1={300} y1={142} x2={300} y2={180} color={c.ink} /><Node kind="pump" x={100} y={200} label="Pump17" strong /><Node kind="pump" x={300} y={200} label="Pump22" /><Tick x={158} y={200} /><Cross x={358} y={200} />
    <Label x={200} y={236} size={13}>Only the link to the pump tells them apart.</Label>
  </>;
}

const says = id => documents.find(doc => doc.id === id).passage;

function Pipeline() {
  const limit = says('A').match(/[\d.]+ L\/s/)[0];
  const flow = says('B').match(/[\d.]+ L\/s/)[0];
  return <>
    <Disc x={20} y={22}>1</Disc><Label x={40} y={27} anchor="start" size={13}>Did Pump17 meet R-17?</Label>
    <Disc x={20} y={74}>2</Disc><Graph nodes={{ need: { kind: 'requirement', label: 'R-17', x: 80, y: 74, strong: true }, pump: { kind: 'pump', label: 'Pump17', x: 192, y: 74 }, run: { kind: 'test', label: 'Test17', x: 308, y: 74 } }} links={[{ from: 'need', to: 'pump', tone: tone.test, width: 2.6 }, { from: 'pump', to: 'run', tone: tone.test, width: 2.6 }]} />
    <Arrow x1={80} y1={92} x2={80} y2={116} color={tone.need} /><Arrow x1={308} y1={92} x2={308} y2={116} color={tone.test} />
    <Disc x={20} y={146}>3</Disc><Page x={40} y={120} w={160} h={54} tone={tone.need} title="RequirementsV1" lines={[`at least ${limit}`]} /><Page x={226} y={120} w={166} h={54} title="Report17" lines={[`measured ${flow}`]} />
    <Arrow x1={140} y1={178} x2={176} y2={202} color={tone.need} /><Arrow x1={300} y1={178} x2={262} y2={202} color={tone.test} />
    <Disc x={20} y={226}>4</Disc><Page x={40} y={206} w={352} h={44} tone={tone.kind} lines={[`Yes: ${flow} [Report17] ≥ ${limit} [Req. V1]`]} />
    <Disc x={20} y={282}>5</Disc><Person x={62} y={284} /><Label x={86} y={288} anchor="start" size={13}>check each number against its passage</Label>
  </>;
}

function ThreeRoutes() {
  const rows = [['One exact fact', 'Which report describes Test17?', 'graph query'], ['One thing and its surroundings', 'Did Pump17 meet R-17?', 'follow links'], ['A theme across everything', 'Where is evidence often missing?', 'group summaries']];
  return rows.map(([scope, question, route], index) => {
    const y = 8 + index * 88;
    return <g key={scope}><rect x="8" y={y} width="104" height="76" rx="8" fill={c.axis} fillOpacity=".06" stroke={c.line} />
      {index === 0 && <><circle cx="38" cy={y + 38} r="8" fill={tone.test} /><circle cx="82" cy={y + 38} r="8" fill={tone.test} /><path d={`M46 ${y + 38}H74`} stroke={tone.test} strokeWidth="3" /></>}
      {index === 1 && <>{[[24, 18], [96, 20], [28, 60], [92, 58]].map(([x, dy]) => <g key={x}><path d={`M60 ${y + 38}L${x} ${y + dy}`} stroke={tone.test} strokeWidth="2" /><circle cx={x} cy={y + dy} r="6" fill={tone.test} fillOpacity=".6" /></g>)}<circle cx="60" cy={y + 38} r="9" fill={tone.need} /></>}
      {index === 2 && [[34, 28, tone.thing], [86, 28, tone.need], [60, 58, tone.test]].map(([x, dy, colour]) => <g key={x}><circle cx={x} cy={y + dy} r="17" fill={colour} fillOpacity=".12" stroke={colour} strokeDasharray="4 3" />{[[-6, -3], [6, -4], [0, 6]].map(([a, b]) => <circle key={a} cx={x + a} cy={y + dy + b} r="3.5" fill={colour} />)}</g>)}
      <Label x={126} y={y + 20} anchor="start" size={13} weight={700}>{scope}</Label><Note x={126} y={y + 39} anchor="start">{question}</Note><Cell x={126} y={y + 48} w={124} tone={tone.test}>{route}</Cell></g>;
  });
}

function MissingEvidence() {
  const need = { kind: 'requirement', label: 'R-17', x: 40, y: 46 };
  const pump = { kind: 'pump', label: 'Pump17', x: 146, y: 46 };
  const sim = { kind: 'sim', label: 'Sim17', x: 146, y: 118 };
  return <>
    <Graph nodes={{ need, pump, sim }} links={[{ from: 'need', to: 'pump', tone: tone.test, width: 2.6 }, { from: 'pump', to: 'sim', tone: tone.sim }]} />
    <Note x={40} y={20}>at least 0.40</Note><Label x={196} y={123} anchor="start" size={13} tone={tone.sim}>predicts 0.46</Label>
    <path d="M190 46H206" stroke={tone.test} strokeWidth="2.6" /><Cross x={220} y={46} />
    {[[270, 'a test?', 66], [352, 'a report?', 76]].map(([x, label, w]) => <g key={label}><rect x={x - w / 2} y="31" width={w} height="30" rx="6" fill="none" stroke={tone.stop} strokeWidth="1.8" strokeDasharray="5 4" /><Label x={x} y={51} size={13} tone={tone.stop}>{label}</Label></g>)}
    <path d="M304 46H313" stroke={tone.stop} strokeWidth="1.8" strokeDasharray="3 3" /><Label x={308} y={84} size={13} tone={tone.stop}>nothing recorded</Label>
    <Rule y={148} />
    <Cross x={20} y={172} /><Label x={38} y={177} anchor="start" size={13}>“It passed with 0.46 L/s.”</Label>
    <Tick x={20} y={200} /><Label x={38} y={205} anchor="start" size={13}>“No measured result, so I cannot say.”</Label>
  </>;
}

function JudgedPool() {
  return documents.map(({ id, name, passage }, index) => {
    const good = relevantPassages.includes(id);
    const y = 8 + index * 56;
    const parts = passage.match(/.{1,36}(\s|$)/g).slice(0, 2).map(part => part.trim());
    return <g key={id}><rect x="8" y={y} width="384" height="48" rx="5" fill={good ? tone.test : c.axis} fillOpacity=".1" stroke={good ? tone.test : c.axis} strokeWidth="1.5" /><Disc x={28} y={y + 24} tone={good ? tone.test : tone.kind}>{id}</Disc>
      <Label x={48} y={y + 20} anchor="start" size={13} weight={700} halo="none">{name}</Label><Note x={48} y={y + 38} anchor="start">{parts[0]}{parts.length > 1 ? ' …' : ''}</Note>{good ? <Tick x={374} y={y + 24} /> : <Cross x={374} y={y + 24} tone={c.muted} />}</g>;
  });
}

const groups = [
  { x: 76, name: 'flow tests', summary: 'well covered', members: [['test', -34, -12], ['report', 34, -12], ['test', 0, 22]] },
  { x: 200, name: 'serials', summary: 'plates missing', members: [['pump', -34, -12], ['report', 34, -12], ['pump', 0, 22]] },
  { x: 324, name: 'manuals', summary: 'one is outdated', members: [['source', -34, -12], ['source', 34, -12], ['pump', 0, 22]] },
];

function GroupSummaries() {
  return <>
    <Head y={18}>A large graph, split into groups</Head>
    {groups.map(({ x, name, summary, members }, index) => <g key={name}>
      <ellipse cx={x} cy="76" rx="58" ry="46" fill={c.axis} fillOpacity=".07" stroke={c.axis} strokeWidth="1.5" strokeDasharray="5 4" />
      <path d={`M${x + members[0][1]} ${76 + members[0][2]}L${x + members[2][1]} ${76 + members[2][2]}L${x + members[1][1]} ${76 + members[1][2]}Z`} fill="none" stroke={c.muted} strokeWidth="1.8" />
      {members.map(([kind, dx, dy], slot) => <Node key={slot} kind={kind} x={x + dx} y={76 + dy} label="" w={28} h={26} strong={index === 1 && slot === 1} />)}
      <Arrow x1={x} y1={126} x2={x} y2={146} color={tone.derived} dashed="4 3" />
      <Page x={x - 58} y={150} w={116} h={56} tone={tone.derived} title={name} lines={[summary]} dash="5 4" />
    </g>)}
    <path d="M134 76H142M258 76H266" stroke={c.muted} strokeWidth="1.8" />
    <path d="M250 206V226H392V20H234V46" fill="none" stroke={tone.test} strokeWidth="2.2" /><path d="M234 52l-5 -10h10Z" fill={tone.test} />
    <Label x={8} y={231} anchor="start" size={13} tone={tone.test}>check a sentence in its source</Label>
  </>;
}

function ReturnedAndNeeded() {
  const { results, metrics } = retrievalState({ method: 'lexical', k: 2 });
  const share = (y, name, total, note) => <g>
    <Head x={8} y={y + 18}>{name}</Head>
    {Array.from({ length: total }, (_, index) => <Cell key={index} x={88 + index * 32} y={y} w={28} tone={index < metrics.hits ? tone.test : c.axis} strong={index < metrics.hits} dash={index < metrics.hits ? undefined : '4 3'} />)}
    <Label x={166} y={y + 18} anchor="start" size={13}>{metrics.hits} of {total} {note}</Label>
  </g>;
  const extra = results.find(({ relevant }) => !relevant).id;
  const both = results.find(({ relevant }) => relevant).id;
  const missed = relevantPassages.find(id => id !== both);
  return <>
    <Head x={118} y={18} anchor="middle">Returned</Head><Head x={282} y={18} anchor="middle">Needed</Head>
    <ellipse cx="148" cy="84" rx="112" ry="56" fill={c.axis} fillOpacity=".08" stroke={c.axis} strokeWidth="2" /><ellipse cx="252" cy="84" rx="112" ry="56" fill={tone.test} fillOpacity=".08" stroke={tone.test} strokeWidth="2" />
    <Disc x={88} y={78} r={15}>{extra}</Disc><Disc x={200} y={78} r={15} tone={tone.test}>{both}</Disc><Disc x={312} y={78} r={15} tone={tone.test} dash="4 3">{missed}</Disc>
    <Note x={90} y={110}>old limit</Note><Label x={200} y={110} size={13}>in both</Label><Note x={312} y={110}>missed</Note>
    {share(156, 'Precision', metrics.returned, 'returned are needed')}{share(190, 'Recall', metrics.relevant, 'needed came back')}
  </>;
}

const methods = [['lexical', 'By words'], ['embedding', 'By meaning'], ['graph', 'With links']];

function ThreeRankings() {
  return <>
    <Head x={142} y={18} anchor="middle">Top 2</Head><Head x={256} y={18} anchor="middle">Precision</Head><Head x={350} y={18} anchor="middle">Recall</Head>
    {methods.map(([method, name], row) => {
      const { results, metrics } = retrievalState({ method, k: 2 });
      const y = 32 + row * 46;
      return <g key={method}><Label x={8} y={y + 20} anchor="start" size={13} weight={700}>{name}</Label>
        {results.map(({ id, relevant }, index) => <Cell key={id} x={104 + index * 40} y={y} w={36} h={30} tone={relevant ? tone.test : tone.kind} strong={relevant}>{id}</Cell>)}
        <Label x={256} y={y + 20} size={13} mono>{metrics.hits} of {metrics.returned}</Label><Label x={350} y={y + 20} size={13} mono>{metrics.hits} of {metrics.relevant}</Label></g>;
    })}
    <Rule y={176} /><Lines x={8} y={198} anchor="start" gap={20} lines={['Precision: how much of what came back is useful.', 'Recall: how much of what is useful came back.']} />
  </>;
}

function FirstHit() {
  const strip = (y, ids, method) => ids.map((id, index) => {
    const good = relevantPassages.includes(id);
    return <g key={method + id}><Cell x={122 + index * 48} y={y} w={42} h={30} tone={good ? tone.test : tone.kind} strong={good}>{id}</Cell></g>;
  });
  return <>
    <Head y={18}>One divided by the place of the first useful one</Head>
    {['lexical', 'embedding'].map((method, row) => {
      const { results, metrics } = retrievalState({ method, k: 2 });
      return <g key={method}><Label x={8} y={52 + row * 44} anchor="start" size={13}>{row ? 'By meaning' : 'By words'}</Label>{strip(32 + row * 44, results.map(({ id }) => id), method)}<Label x={244} y={52 + row * 44} anchor="start" size={13}>place {1 / metrics.reciprocalRank}, so 1/{1 / metrics.reciprocalRank} = {metrics.reciprocalRank.toFixed(1)}</Label></g>;
    })}
    <Rule y={126} /><Head y={148}>If nobody has judged C yet</Head>
    <Cell x={122} y={160} w={42} h={30} tone={tone.kind} dash="4 3">C ?</Cell><Cell x={170} y={160} w={42} h={30} tone={tone.test} strong>A</Cell><Label x={8} y={180} anchor="start" size={13}>By words</Label>
    <Lines x={244} y={172} anchor="start" gap={18} lines={['1 of 2 judged:', 'say so with the score']} />
  </>;
}

function ClaimByClaim() {
  const limit = says('A').match(/[\d.]+ L\/s/)[0].split(' ')[0];
  const flow = says('B').match(/[\d.]+ L\/s/)[0].split(' ')[0];
  const mark = (x, y, value, colour) => <Cell x={x} y={y} w={46} tone={colour} strong mono>{value}</Cell>;
  return <>
    <Page x={8} y={28} w={172} h={176} tone={tone.kind} /><Head y={18}>The draft</Head><Head x={230} y={18}>Its sources</Head>
    <Lines x={20} y={58} anchor="start" lines={['The limit is']} weight={550} halo="none" />{mark(20, 66, limit, tone.test)}<Label x={74} y={84} anchor="start" size={13} weight={550} halo="none">L/s [A].</Label>
    <Lines x={20} y={136} anchor="start" lines={['The pump measured']} weight={550} halo="none" />{mark(20, 144, '0.46', tone.stop)}<Label x={74} y={162} anchor="start" size={13} weight={550} halo="none">L/s [B].</Label>
    <Page x={230} y={28} w={162} h={78} tone={tone.need} title="A: RequirementsV1" /><Label x={240} y={84} anchor="start" size={13} weight={550} halo="none">at least</Label>{mark(304, 66, limit, tone.test)}
    <Page x={230} y={126} w={162} h={78} title="B: Report17" /><Label x={240} y={182} anchor="start" size={13} weight={550} halo="none">measured</Label>{mark(312, 164, flow, tone.test)}
    <path d="M43 96V112H327V96" fill="none" stroke={tone.test} strokeWidth="2.2" /><Tick x={204} y={102} />
    <path d="M43 174V222H335V194" fill="none" stroke={tone.stop} strokeWidth="2.2" strokeDasharray="6 4" /><Cross x={204} y={222} />
    <Label x={204} y={246} size={13} tone={tone.stop}>0.46 is not {flow}</Label>
  </>;
}

export default {
  'finding-evidence': [270, NeededPassages], 'three-searches': [262, ThreeSearches],
  'vector-bridge': [250, ThreeFour], directions: [214, Directions],
  'graph-embeddings': [228, DistanceToCandidates], 'relation-as-step': [186, RelationAsStep], 'training-step': [216, TrainingStep], 'same-words': [246, SameWords],
  'graphrag-architectures': [306, Pipeline], 'three-routes': [268, ThreeRoutes], 'group-summaries': [242, GroupSummaries], 'missing-evidence': [218, MissingEvidence],
  'retrieval-evaluation': [226, ThreeRankings], 'judged-pool': [230, JudgedPool], 'first-hit': [204, FirstHit], 'returned-and-needed': [226, ReturnedAndNeeded], 'claim-by-claim': [256, ClaimByClaim],
};
