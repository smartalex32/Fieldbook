import React from 'react';
import { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Disc, evidencePath, Graph, Head, Lines, Link, Node, Note, Page, paint, predictionPath, Rule, Row, stationNodes, tone } from '../parts.jsx';

function ThreeRecords() {
  return <>
    <Head x={8} y={18}>One note about everything</Head>
    <Page x={8} y={32} w={164} h={150} tone={tone.kind} />
    <Lines x={20} y={62} anchor="start" gap={22} lines={['Main loop pump.', 'Needs 0.40 or more.', 'Got 0.43 in May.', 'See the report.']} weight={550} />
    <Head x={262} y={18}>One record each</Head>
    <Arrow x1={134} y1={58} x2={256} y2={54} color={tone.thing} /><Arrow x1={152} y1={80} x2={256} y2={106} color={tone.need} /><Arrow x1={134} y1={123} x2={256} y2={158} color={tone.test} />
    <Node kind="pump" x={320} y={52} label="Pump17" w={116} h={36} /><Node kind="requirement" x={320} y={108} label="R-17" w={116} h={36} /><Node kind="report" x={320} y={164} label="Report17" w={116} h={36} />
    <Note x={320} y={85}>the machine</Note><Note x={320} y={141}>the limit</Note><Note x={320} y={197}>the document</Note>
  </>;
}

function EvidencePaths() {
  const nodes = stationNodes({ top: 40, rise: 92 });
  return <>
    <Graph nodes={nodes} links={[...paint(evidencePath, tone.test), ...paint(predictionPath, tone.sim)]} />
    <Note x={nodes['R-17'].x} y={74}>at least 0.40</Note>
    <Label x={nodes.Test17.x} y={16} size={13} mono tone={tone.test}>0.43 L/s</Label>
    <Label x={nodes.Sim17.x} y={166} size={13} mono tone={tone.sim}>0.46 L/s</Label>
    <Note x={nodes.Report17.x} y={166} tone={tone.test}>measured</Note><Note x={nodes.Model17.x} y={166} tone={tone.sim}>predicted</Note>
  </>;
}

function TableAndGraph() {
  const rows = [['Test17', 'hasReport', 'Report17'], ['Pump17', 'hasSimulation', 'Sim17'], ['R-17', 'concerns', 'Pump17'], ['Sim17', 'hasModel', 'Model17'], ['Pump17', 'hasTest', 'Test17']];
  const order = { 2: 1, 4: 2, 0: 3 };
  const nodes = stationNodes({ top: 256, rise: 80 });
  return <>
    <Head y={18}>Which report belongs to R-17? In a list, jump three times</Head>
    {rows.map((row, index) => <g key={index}>
      <Row x={34} y={32 + index * 32} h={26} widths={[84, 112, 88]} values={row} tone={order[index] ? tone.test : tone.kind} strong={Boolean(order[index])} />
      {order[index] && <Disc x={18} y={45 + index * 32} tone={tone.test}>{order[index]}</Disc>}
    </g>)}
    <path d="M322 109h16v64h-8M338 173h18v-128h-26" fill="none" stroke={tone.test} strokeWidth="1.8" />
    <path d="M330 41l-8 4 8 4ZM330 169l-8 4 8 4Z" fill={tone.test} />
    <Rule y={202} />
    <Head y={222}>In a graph, follow three arrows</Head>
    <Graph nodes={nodes} links={[...paint(evidencePath, tone.test, 3), ...predictionPath.map(link => ({ ...link, label: undefined }))].map(link => ({ ...link, label: undefined }))} />
    <Disc x={117} y={240} tone={tone.test}>1</Disc><Disc x={274} y={240} tone={tone.test}>2</Disc><Disc x={372} y={296} tone={tone.test}>3</Disc>
  </>;
}

function LabelsAndProperties() {
  const card = (x, y, w, label, colour, lines) => <g>
    <rect x={x} y={y} width={w} height={34 + lines.length * 19} rx="6" fill={c.plot} stroke={colour} strokeWidth="1.8" />
    <path d={`M${x} ${y + 26}V${y + 6}q0 -6 6 -6H${x + w - 6}q6 0 6 6V${y + 26}Z`} fill={colour} fillOpacity=".25" stroke={colour} strokeWidth="1.4" />
    <Label x={x + w / 2} y={y + 18} size={13} weight={700} halo="none">{label}</Label>
    <Lines x={x + 9} y={y + 45} gap={19} anchor="start" lines={lines} weight={550} halo="none" />
  </g>;
  return <>
    <Note x={64} y={18}>label</Note><path d="M64 24V38" stroke={c.muted} />
    {card(8, 42, 112, 'Component', tone.thing, ['id: Pump17'])}
    <Arrow x1={124} y1={66} x2={272} y2={66} color={c.ink} width={2} head={10} />
    <Label x={198} y={58} size={13} weight={700}>HAS_TEST</Label><Note x={198} y={18}>type of the link</Note><path d="M198 24V42" stroke={c.muted} />
    <Label x={198} y={88} size={13}>accepted: 5 May</Label>
    {card(276, 42, 116, 'TestRun', tone.test, ['id: Test17', 'flow: 0.43'])}
    <path d="M52 98V122H330V117M198 122V96" fill="none" stroke={c.muted} strokeDasharray="4 3" />
    <Note x={198} y={142}>properties: on the pump, on the link, on the run</Note>
  </>;
}

function LinkOrRecord() {
  const nodes = {
    'R-17': { kind: 'requirement', label: 'R-17', x: 52, y: 168 }, Pump17: { kind: 'pump', label: 'Pump17', x: 344, y: 168 },
    A17: { kind: 'source', label: 'claim A17', x: 198, y: 214, strong: true }, source: { kind: 'source', label: 'Requirements V1', x: 198, y: 280 },
  };
  return <>
    <Head y={18}>A note on the link</Head>
    <Graph nodes={{ a: { kind: 'requirement', label: 'R-17', x: 52, y: 58 }, b: { kind: 'pump', label: 'Pump17', x: 344, y: 58 } }} links={[{ from: 'a', to: 'b', label: 'CONCERNS', tone: c.ink }]} />
    <Label x={194} y={80} size={13} tone={tone.need}>source: Requirements V1</Label>
    <Rule y={102} />
    <Head y={124}>A record for the claim</Head>
    <Graph nodes={nodes} links={[
      { from: 'R-17', to: 'Pump17', label: 'concerns', tone: c.ink },
      { from: 'A17', to: 'R-17', label: 'from', tone: tone.need, at: [-8, 14] }, { from: 'A17', to: 'Pump17', label: 'to', tone: tone.need, at: [6, 14] },
      { from: 'A17', to: 'source', label: 'has source', tone: tone.need },
    ]} />
  </>;
}

const spread = { 'R-17': [30, 66], Pump17: [110, 66], Test17: [84, 128], Sim17: [146, 128] };
const pile = { 'R-17': [358, 128], Pump17: [256, 128], Test17: [262, 72], Sim17: [340, 72] };
const layoutLinks = [['R-17', 'Pump17'], ['Pump17', 'Test17'], ['Pump17', 'Sim17']];

function TwoLayouts() {
  const kinds = { 'R-17': 'requirement', Pump17: 'pump', Test17: 'test', Sim17: 'sim' };
  const draw = places => <Graph nodes={Object.fromEntries(Object.entries(places).map(([id, [x, y]]) => [id, { kind: kinds[id], label: id, icon: false, x, y }]))}
    links={layoutLinks.map(([from, to]) => ({ from, to, tone: c.ink }))} />;
  return <>
    <Head x={90} y={18} anchor="middle">Layout 1</Head><Head x={310} y={18} anchor="middle">Layout 2</Head>
    {draw(spread)}{draw(pile)}
    <path d="M200 8V160" stroke={c.line} />
    <path d="M84 146v12h62v-12" fill="none" stroke={c.muted} strokeDasharray="3 3" /><path d="M262 54v-12h78v12" fill="none" stroke={c.muted} strokeDasharray="3 3" />
    <Note x={115} y={176}>side by side,</Note><Note x={115} y={192}>but no link</Note><Note x={310} y={176}>the same three</Note><Note x={310} y={192}>links as before</Note>
  </>;
}

function LabelChanges() {
  const tests = (x, y, count) => Array.from({ length: count }, (_, index) => <Node key={index} kind="test" x={x + index * 34} y={y} label="" w={28} h={26} />);
  return <>
    <Head y={18}>The number stays, the name changes</Head>
    <Cell x={8} y={32} w={150} tone={tone.kind}>Main loop pump</Cell><Arrow x1={164} y1={45} x2={226} y2={45} color={c.muted} /><Note x={195} y={36}>service</Note><Cell x={232} y={32} w={160} tone={tone.kind}>Sampling loop pump</Cell>
    <path d="M83 58V74M312 58V74" stroke={c.muted} /><path d="M83 74H312" stroke={c.muted} fill="none" /><path d="M198 74V84" stroke={c.muted} />
    <Node kind="pump" x={198} y={102} label="Pump17" strong /><Link from={{ kind: 'pump', label: 'Pump17', x: 198, y: 102 }} to={{ kind: 'test', label: '', w: 28, x: 284, y: 102 }} tone={tone.test} />
    {tests(284, 102, 3)}<Tick x={382} y={102} />
    <Rule y={134} />
    <Head y={156}>The name used as the number</Head>
    <Node kind="thing" x={83} y={184} label="Main loop pump" /><Node kind="thing" x={300} y={184} label="Sampling loop pump" />
    <path d="M83 202V212M300 202V212" stroke={tone.test} strokeWidth="1.8" />{tests(66, 226, 2)}{tests(300, 226, 1)}
    <Label x={188} y={231} size={13} tone={tone.stop}>history in two parts</Label>
  </>;
}

function PrefixExpands() {
  return <>
    <Head y={18}>The short form</Head>
    <Cell x={96} y={30} w={36} h={30} tone={tone.need} strong mono>st:</Cell><Cell x={134} y={30} w={66} h={30} strong mono>Pump17</Cell>
    <Arrow x1={114} y1={64} x2={114} y2={92} color={tone.need} /><Arrow x1={167} y1={64} x2={290} y2={92} color={tone.thing} />
    <Cell x={8} y={96} w={248} h={30} tone={tone.need} strong mono>https://station.example/id/</Cell><Cell x={258} y={96} w={66} h={30} strong mono>Pump17</Cell>
    <Note x={8} y={146} anchor="start">the full identifier, the same everywhere</Note>
    <Rule y={160} />
    <Page x={8} y={176} w={104} h={56} tone={tone.kind} title="Test file" lines={['st:Pump17']} mono /><Page x={288} y={176} w={104} h={56} tone={tone.kind} title="Archive" lines={['st:Pump17']} mono />
    <Arrow x1={116} y1={204} x2={156} y2={204} color={tone.thing} /><Arrow x1={284} y1={204} x2={244} y2={204} color={tone.thing} />
    <Node kind="pump" x={200} y={204} label="Pump17" strong /><Note x={200} y={236}>one pump</Note>
  </>;
}

function StatementApart() {
  const column = [66, 200, 334];
  const words = [['st:Pump17', 'subject', 'what it is about', tone.thing], ['st:hasTest', 'predicate', 'how they relate', c.ink], ['st:Test17', 'object', 'what it points to', tone.test]];
  return <>
    {words.map(([word, role, meaning, colour], index) => <g key={word}>
      <Label x={column[index]} y={24} size={14} mono tone={colour}>{word}</Label>
      <path d={`M${column[index]} 32V58`} stroke={colour} strokeWidth="1.6" strokeDasharray="3 3" />
      <Label x={column[index]} y={118} size={13} weight={700}>{role}</Label><Note x={column[index]} y={135}>{meaning}</Note>
    </g>)}
    <Label x={386} y={24} size={14} mono>.</Label>
    <Node kind="pump" x={66} y={80} label="Pump17" strong /><Node kind="test" x={334} y={80} label="Test17" strong /><Arrow x1={108} y1={80} x2={291} y2={80} color={c.ink} width={2.6} head={10} /><Label x={200} y={72} size={13}>hasTest</Label>
    <Rule y={152} />
    <Node kind="test" x={66} y={182} label="Test17" /><Node kind="pump" x={334} y={182} label="Pump17" /><Arrow x1={108} y1={182} x2={291} y2={182} color={tone.stop} head={10} /><Label x={200} y={174} size={13}>hasTest</Label>
    <Label x={200} y={218} size={13} tone={tone.stop}>swapped, it says that the test has a pump as its test</Label>
  </>;
}

function LiteralOrResource() {
  const pump = y => ({ kind: 'pump', label: 'Pump17', x: 44, y });
  const run = { kind: 'test', label: 'Test17', x: 190, y: 54, strong: true };
  return <>
    <Head y={18}>st:Test17 is a thing. More arrows can start there</Head>
    <Graph nodes={{ pump: pump(54), run, report: { kind: 'report', label: 'Report17', x: 346, y: 54 }, flow: { kind: 'value', label: '0.43', x: 344, y: 104, w: 56 } }} links={[
      { from: 'pump', to: 'run', label: 'hasTest' }, { from: 'run', to: 'report', label: 'hasReport' }, { from: 'run', to: 'flow', label: 'flow' },
    ]} />
    <Note x={310} y={109} anchor="end">a value</Note>
    <Rule y={132} />
    <Head y={154}>"Test17" is only text. The path ends there</Head>
    <Graph nodes={{ pump: pump(190), text: { kind: 'value', label: '"Test17"', x: 190, y: 190, w: 72 }, report: { kind: 'report', label: 'Report17', x: 346, y: 190, dash: '4 3' } }} links={[{ from: 'pump', to: 'text', label: 'hasTest' }]} />
    <Cross x={263} y={190} />
  </>;
}

function TurtleShorthand() {
  const line = (y, words, x = 14) => words.map(([word, offset, colour]) => <Label key={word + offset} x={x + offset} y={y} anchor="start" size={13} mono weight={600} tone={colour}>{word}</Label>);
  return <>
    <Head y={18}>Three full statements</Head>
    <rect x="8" y="28" width="384" height="72" rx="4" fill="none" stroke={c.line} strokeWidth="1.6" />
    {line(48, [['st:Test17', 0, tone.test], ['rdf:type', 86], ['st:TestRun', 172], ['.', 262]])}
    {line(68, [['st:Test17', 0, tone.test], ['st:flow…', 86], ['0.43', 172], ['.', 262]])}
    {line(88, [['st:Test17', 0, tone.test], ['st:hasReport', 86], ['st:Report17', 190], ['.', 288]])}
    <Arrow x1={200} y1={106} x2={200} y2={128} color={c.muted} />
    <Head y={128}>The same in short</Head>
    <rect x="8" y="138" width="384" height="72" rx="4" fill="none" stroke={c.line} strokeWidth="1.6" />
    {line(158, [['st:Test17', 0, tone.test], ['a', 86, tone.need], ['st:TestRun', 172], [';', 262, tone.need]])}
    {line(178, [['st:flow…', 86], ['0.43', 172], [';', 262, tone.need]])}
    {line(198, [['st:hasReport', 86], ['st:Report17', 190], ['.', 288, tone.need]])}
    <path d="M50 164V194" stroke={tone.test} strokeWidth="1.8" strokeDasharray="3 3" />
    <Label x={386} y={158} anchor="end" size={13} tone={tone.need}>same subject</Label><Label x={386} y={198} anchor="end" size={13} tone={tone.need}>end</Label>
  </>;
}

export default {
  'three-records': [208, ThreeRecords], 'station-evidence': [178, EvidencePaths], 'table-and-graph': [354, TableAndGraph],
  'labels-and-properties': [152, LabelsAndProperties], 'graph-data-models': [304, LinkOrRecord], 'two-layouts': [202, TwoLayouts],
  'stable-identifiers': [246, LabelChanges], 'prefix-expands': [246, PrefixExpands],
  'rdf-triples': [228, StatementApart], 'literal-or-resource': [214, LiteralOrResource], 'turtle-shorthand': [218, TurtleShorthand],
};
