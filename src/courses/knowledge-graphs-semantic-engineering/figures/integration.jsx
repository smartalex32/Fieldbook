import React from 'react';
import { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { candidateScore } from '../labs/revision-model.js';
import { applyRules } from '../labs/rule-models.js';
import { Cell, Graph, Head, Lines, Node, Note, Page, Person, Row, Rule, tone } from '../parts.jsx';

function RawAndMapped() {
  return <>
    <Page x={8} y={10} w={148} h={96} tone={tone.need} title="Test log, row 12" lines={['Recirc P17', '3 May, clean filter', 'flow 25.8 L/min']} />
    <Note x={82} y={126}>kept as received</Note>
    <Arrow x1={162} y1={58} x2={242} y2={58} color={c.ink} /><Label x={200} y={48} size={13} weight={700}>map v1</Label><Label x={200} y={80} size={13} mono>÷ 60</Label>
    <Node kind="test" x={318} y={30} label="Test17" strong /><Arrow x1={318} y1={48} x2={318} y2={82} color={c.ink} /><Label x={328} y={70} anchor="start" size={13}>flow</Label>
    <Node kind="value" x={318} y={100} label={`${(25.8 / 60).toFixed(2)} L/s`} />
    <path d="M318 118V158H82V138" fill="none" stroke={tone.need} strokeWidth="2" /><path d="M82 131l-5 10h10Z" fill={tone.need} />
    <Label x={200} y={177} size={13} tone={tone.need}>came from row 12, by map v1</Label>
  </>;
}

function SentenceToCandidates() {
  const candidate = (y, value, good) => <g>
    <Row x={8} y={y} widths={[64, 108, 66]} values={['Pump17', 'measured flow', value]} tone={good ? tone.test : tone.stop} dash="4 3" />
    {good ? <Tick x={262} y={y + 13} /> : <Cross x={262} y={y + 13} />}
    <Label x={280} y={y + 17} anchor="start" size={13} tone={good ? c.ink : tone.stop}>{good ? 'passage agrees' : 'a prediction'}</Label>
  </g>;
  return <>
    <Page x={8} y={8} w={384} h={66} tone={tone.need} title="Report17, page 2" lines={['Recirc P17 delivered 0.43 L/s. The model had predicted']} />
    <Label x={17} y={63} anchor="start" size={13} weight={550} halo="none">0.46 L/s.</Label>
    <Arrow x1={126} y1={80} x2={126} y2={102} color={tone.derived} dashed="5 3" /><Note x={138} y={97} anchor="start" tone={tone.derived}>a tool proposes two facts</Note>
    {candidate(112, '0.43 L/s', true)}{candidate(150, '0.46 L/s', false)}
    <Person x={24} y={212} /><Label x={46} y={217} anchor="start" size={13}>A reviewer reads the passage before accepting.</Label>
  </>;
}

function ImportTwice() {
  const half = (x, title, copies) => <g>
    <Head x={x + 94} y={18} anchor="middle">{title}</Head>
    {[0, 1].map(run => <g key={run}><Page x={x + run * 100 + 8} y={30} w={72} h={42} tone={tone.need} title="row 12" /><Note x={x + run * 100 + 44} y={90}>{run ? 'run 2' : 'run 1'}</Note>
      <Arrow x1={x + run * 100 + 44} y1={98} x2={x + (copies === 2 ? run * 100 + 44 : 94 + (run ? 14 : -14))} y2={126} color={c.muted} /></g>)}
    {copies === 2 ? <><Node kind="test" x={x + 44} y={146} label="Test17" /><Node kind="test" x={x + 144} y={146} label="copy" tone={tone.stop} /></> : <Node kind="test" x={x + 94} y={146} label="Test17" strong />}
    <Label x={x + 94} y={186} size={13} tone={copies === 2 ? tone.stop : c.ink}>{copies === 2 ? '2 tests counted' : '1 test counted'}</Label>
  </g>;
  return <>{half(4, 'no stable key', 2)}<path d="M200 8V192" stroke={c.line} />{half(208, 'key: log, row 12', 1)}</>;
}

const register = [['REG-A', 'CP-4'], ['REG-B', 'CP-4'], ['REG-C', 'CP-6'], ['REG-D', 'V-3'], ['REG-E', ''], ['REG-F', 'F-9']];

function Blocking() {
  return <>
    <Head y={18}>New record</Head><Row x={8} y={28} widths={[82, 62]} values={['IMPORT-17', 'CP-4']} tone={tone.need} strong />
    <Head x={214} y={18}>Register, with model</Head>
    {register.map(([id, model], index) => {
      const y = 28 + index * 32;
      const near = model === 'CP-4';
      return <g key={id}>
        <Row x={214} y={y} widths={[62, 62]} values={[id, model]} tone={near ? tone.thing : tone.kind} strong={near} marks={model ? {} : { 1: { tone: tone.stop, dash: '4 3' } }} />
        {near && <Arrow x1={156} y1={41} x2={209} y2={y + 13} color={tone.thing} width={2.4} />}
      </g>;
    })}
    <Label x={346} y={62} anchor="start" size={13} weight={700}>2 pairs</Label><Label x={204} y={174} anchor="end" size={13} tone={tone.stop}>blank model: never compared</Label>
    <Lines x={8} y={98} anchor="start" lines={['Compare only', 'the same model']} tone={c.muted} weight={550} />
  </>;
}

const cues = [['name', 'name'], ['station', 'station'], ['model', 'model']];

function ScoreTie() {
  const at = score => 72 + score * 300;
  const score = candidateScore({ name: true, station: true, model: true });
  const bar = (y, id, out) => <g>
    <Label x={62} y={y + 19} anchor="end" size={13} weight={700}>{id}</Label>
    {cues.map(([cue, name], index) => {
      const before = candidateScore(Object.fromEntries(cues.slice(0, index).map(([item]) => [item, true])));
      const own = candidateScore({ [cue]: true });
      return <Cell key={cue} x={at(before)} y={y} w={own * 300} h={28} tone={out ? tone.kind : tone.thing} dash={out ? '4 3' : undefined}>{name}</Cell>;
    })}
    <Label x={at(score) + 6} y={y + 19} anchor="start" size={13} mono>{score.toFixed(2)}</Label>
  </g>;
  return <>
    <Head y={18}>Same score, so nobody is chosen</Head>
    {bar(40, 'REG-A')}{bar(76, 'REG-B')}
    <Rule y={132} /><Head y={154}>After reading the plate of REG-B</Head>
    {bar(176, 'REG-A')}{bar(212, 'REG-B', true)}
    <path d={`M${at(0.8)} 32V110M${at(0.8)} 168V246`} stroke={c.ink} strokeWidth="2" strokeDasharray="5 3" /><Label x={at(0.8)} y={126} size={13}>0.80 needed</Label>
    <Label x={8} y={266} anchor="start" size={13}>REG-A: no serial yet, stays in review</Label>
    <Label x={8} y={286} anchor="start" size={13} tone={tone.stop}>REG-B: serial P-022, not P-017, ruled out</Label>
  </>;
}

function MergeAndSplit() {
  return <>
    <Head y={18}>False merge: two pumps under one name</Head>
    <Graph nodes={{ need: { kind: 'requirement', label: 'R-17', x: 40, y: 58 }, pump: { kind: 'pump', label: 'Pump17', x: 176, y: 58, strong: true, w: 104 }, own: { kind: 'test', label: 'Test17', x: 332, y: 40 }, other: { kind: 'test', label: 'Test22', x: 332, y: 84, tone: tone.stop } }}
      links={[{ from: 'need', to: 'pump' }, { from: 'pump', to: 'own', tone: tone.test, width: 2.4 }, { from: 'pump', to: 'other', tone: tone.stop, width: 2.4 }]} />
    <Label x={200} y={116} size={13} tone={tone.stop}>evidence of another pump supports R-17</Label>
    <Rule y={134} /><Head y={158}>False split: one pump under two names</Head>
    <Graph nodes={{ need: { kind: 'requirement', label: 'R-17', x: 40, y: 182 }, pump: { kind: 'pump', label: 'Pump17', x: 176, y: 182, w: 104 }, twin: { kind: 'pump', label: 'P17-old', x: 176, y: 226, w: 104 }, own: { kind: 'test', label: 'Test17', x: 332, y: 226 } }}
      links={[{ from: 'need', to: 'pump' }, { from: 'twin', to: 'own', tone: tone.test, width: 2.4 }]} />
    <path d="M232 182H292" stroke={tone.stop} strokeWidth="2" strokeDasharray="4 4" /><Cross x={306} y={182} />
    <Label x={200} y={262} size={13} tone={tone.stop}>the path to the real test is broken</Label>
  </>;
}

/** An activity: something that happened on one day. */
function Activity({ x, y, w = 128, label }) {
  return <g><path d={`M${x - w / 2} ${y - 17}H${x + w / 2 - 12}L${x + w / 2} ${y}L${x + w / 2 - 12} ${y + 17}H${x - w / 2}Z`} fill={tone.test} fillOpacity=".14" stroke={tone.test} strokeWidth="1.8" />
    <Label x={x - 4} y={y + 5} size={13} halo="none">{label}</Label></g>;
}

function EntityActivityAgent() {
  return <>
    <Node kind="value" x={62} y={34} label="0.43 L/s" /><Activity x={318} y={34} label="test, 3 May" />
    <Arrow x1={250} y1={34} x2={104} y2={34} color={c.ink} /><Label x={177} y={24} size={13}>generated</Label>
    <Node kind="report" x={62} y={118} label="Report17" strong /><Activity x={318} y={118} w={148} label="correction, 10 May" />
    <Arrow x1={240} y1={118} x2={114} y2={118} color={c.ink} /><Label x={177} y={108} size={13}>generated</Label>
    <Arrow x1={62} y1={99} x2={62} y2={54} color={c.ink} /><Label x={72} y={82} anchor="start" size={13}>wasDerivedFrom</Label>
    <Person x={350} y={80} /><Label x={330} y={84} anchor="end" size={13}>station team</Label>
    <path d="M350 64V53M350 96V100" stroke={c.muted} strokeWidth="1.8" />
    <Rule y={152} />
    <Node kind="report" x={62} y={182} label="entity" icon={false} w={76} /><Note x={112} y={187} anchor="start">a thing: a value or a report</Note>
    <Activity x={62} y={226} w={84} label="activity" /><Note x={112} y={231} anchor="start">something that happened</Note>
    <Person x={318} y={204} /><Label x={338} y={200} anchor="start" size={13} weight={700}>agent</Label><Note x={318} y={238}>who did it</Note>
  </>;
}

function ReportRevision() {
  const at = day => 48 + (day - 3) * 43;
  return <>
    <path d="M20 128H388" stroke={c.axis} strokeWidth="2" />
    {[3, 4, 10].map(day => <g key={day}><path d={`M${at(day)} 122V134`} stroke={c.axis} strokeWidth="2" /><Label x={at(day)} y={152} size={13}>{day}</Label></g>)}<Note x={200} y={152}>May</Note>
    <Activity x={at(3) + 4} y={76} w={84} label="Test17" /><path d={`M${at(3)} 95V120`} stroke={tone.test} strokeWidth="1.8" />
    <Activity x={at(10) - 14} y={76} w={104} label="correction" /><path d={`M${at(10)} 95V120`} stroke={tone.test} strokeWidth="1.8" />
    <Node kind="value" x={176} y={28} label="measured 0.43" />
    <path d={`M${at(3)} 57V28H112`} fill="none" stroke={c.ink} strokeWidth="1.8" /><path d="M119 28l-10 -5v10Z" fill={c.ink} />
    <path d={`M236 28H${at(10) - 14}V50`} fill="none" stroke={c.ink} strokeWidth="1.8" /><path d={`M${at(10) - 14} 57l-5 -10h10Z`} fill={c.ink} />
    <Note x={286} y={20}>used</Note>
    <Page x={at(4) - 40} y={174} w={112} h={58} title="Report17-v1" lines={['says 0.41 L/s']} /><Page x={at(10) - 78} y={174} w={112} h={58} title="Report17" lines={['says 0.43 L/s']} strong />
    <path d={`M${at(4)} 158V172M${at(10)} 158V172`} stroke={c.muted} strokeWidth="1.8" />
    <Arrow x1={at(10) - 82} y1={206} x2={at(4) + 78} y2={206} color={c.ink} /><Label x={220} y={196} size={13}>revises</Label>
  </>;
}

function NamedGraphs() {
  const box = (x, name, flow, report) => <g>
    <rect x={x} y="30" width="184" height="104" rx="8" fill={tone.kind} fillOpacity=".05" stroke={tone.kind} strokeWidth="1.8" /><Label x={x + 12} y={22} anchor="start" size={13} mono weight={700}>{name}</Label>
    <Node kind="test" x={x + 52} y={58} label="Test17" /><Node kind="value" x={x + 152} y={58} label={flow} w={46} /><Arrow x1={x + 101} y1={58} x2={x + 126} y2={58} color={c.muted} />
    <Arrow x1={x + 52} y1={76} x2={x + 52} y2={98} color={c.muted} /><Node kind="report" x={x + 64} y={114} label={report} icon={false} />
  </g>;
  return <>
    {box(8, 'Import04', '0.41', 'Report17-v1')}{box(208, 'Import10', '0.43', 'Report17')}
    <Arrow x1={100} y1={138} x2={100} y2={166} color={c.muted} /><Arrow x1={300} y1={138} x2={300} y2={166} color={c.muted} />
    <Row x={8} y={172} widths={[92, 92]} values={['Import04', '4 May']} tone={tone.kind} /><Row x={208} y={172} widths={[92, 92]} values={['Import10', '10 May']} tone={tone.kind} />
    <Note x={200} y={220}>a third graph says when each one arrived</Note>
  </>;
}

function StatementRecord() {
  return <>
    <Graph nodes={{ need: { kind: 'requirement', label: 'R-17', x: 60, y: 26 }, pump: { kind: 'pump', label: 'Pump17', x: 332, y: 26 } }} links={[{ from: 'need', to: 'pump', label: 'concerns', tone: c.ink, width: 2.4 }]} />
    <Graph nodes={{ record: { kind: 'source', label: 'claim A17', x: 186, y: 112, strong: true }, s: { kind: 'requirement', label: 'R-17', x: 60, y: 186, icon: false }, p: { kind: 'class', label: 'concerns', x: 196, y: 186 }, o: { kind: 'pump', label: 'Pump17', x: 332, y: 186, icon: false } }}
      links={[{ from: 'record', to: 's' }, { from: 'record', to: 'p' }, { from: 'record', to: 'o' }]} />
    <Label x={98} y={146} anchor="end" size={13}>subject</Label><Label x={204} y={162} anchor="start" size={13}>predicate</Label><Label x={298} y={146} anchor="start" size={13}>object</Label>
    <Page x={268} y={62} w={124} h={42} tone={tone.need} title="Requirements" /><Label x={277} y={97} anchor="start" size={13} halo="none">version 1</Label><Arrow x1={238} y1={100} x2={264} y2={90} color={tone.need} /><Label x={226} y={82} anchor="end" size={13} tone={tone.need}>wasDerivedFrom</Label>
    <Note x={200} y={224}>A17 is a record about the link above</Note>
  </>;
}

function TwoDates() {
  const at = day => 20 + (day - 3) * 50;
  const answers = [[3, 'nothing yet'], [6, '0.41 L/s'], [10, '0.43 L/s']];
  return <>
    <Head y={18}>What happened</Head><path d="M20 46H385" stroke={c.axis} strokeWidth="2" />
    <circle cx={at(3)} cy="46" r="8" fill={tone.test} /><Label x={at(3) + 14} y={38} anchor="start" size={13}>the test, on 3 May only</Label>
    <Head y={84}>What the registry received</Head><path d="M20 126H385" stroke={c.axis} strokeWidth="2" />
    {[4, 10].map(day => <g key={day}><rect x={at(day) - 7} y="117" width="14" height="18" rx="2" fill={tone.need} /></g>)}
    <Label x={at(4) + 14} y={113} anchor="start" size={13}>first report</Label><Label x={at(10) - 14} y={113} anchor="end" size={13}>correction</Label>
    {[3, 4, 6, 10].map(day => <g key={day}><path d={`M${at(day)} 122V130`} stroke={c.axis} strokeWidth="2" /><Note x={at(day)} y={152}>{day}</Note></g>)}<Note x={320} y={152}>May</Note>
    <Head y={186}>What a reader could answer</Head>
    {answers.map(([day, answer], index) => <g key={day}><Label x={70 + index * 130} y={210} size={13}>end of {day} May</Label><Cell x={18 + index * 130} y={218} w={104} tone={index ? tone.test : tone.kind} dash={index ? undefined : '4 3'}>{answer}</Cell></g>)}
  </>;
}

function OldAndNewLinks() {
  const rows = [['Test17', 'test', 'measured', 'hasTest'], ['Sim17', 'sim', 'simulated', 'hasSimulation'], ['Run9', 'value', 'no method', 'hasEvidence']];
  return <>
    <Head x={62} y={18} anchor="middle">Old link</Head><Head x={192} y={18} anchor="middle">Record says</Head><Head x={330} y={18} anchor="middle">New link</Head>
    {rows.map(([id, kind, method, link], index) => {
      const y = 48 + index * 50;
      const colour = [tone.test, tone.sim, tone.kind][index];
      return <g key={id}><Cell x={10} y={y - 14} w={104} h={28} tone={tone.kind}>hasEvidence</Cell><Arrow x1={118} y1={y} x2={146} y2={y} color={c.muted} />
        <Node kind={kind} x={192} y={y} label={id} icon={false} w={76} /><Note x={192} y={y + 29}>{method}</Note><Arrow x1={236} y1={y} x2={266} y2={y} color={c.muted} /><Cell x={272} y={y - 14} w={116} h={28} tone={colour} strong={index < 2}>{link}</Cell></g>;
    })}
    <Rule y={190} /><Label x={200} y={212} size={13}>hasTest and hasSimulation still count as hasEvidence</Label>
  </>;
}

function SupportWithdrawn() {
  const links = [['CirculationPump', 'subClassOf', 'Pump'], ['Pump', 'subClassOf', 'Component']];
  const facts = [['Pump17', 'type', 'CirculationPump'], ['Pump30', 'type', 'CirculationPump'], ['Pump30', 'type', 'Component']];
  const isPart = (id, vocabulary) => [...facts, ...applyRules([...facts, ...vocabulary]).flat()].some(([subject, relation, object]) => subject === id && relation === 'type' && object === 'Component');
  const half = (y, title, vocabulary, cut) => <g>
    <Head y={y}>{title}</Head>
    <Node kind="class" x={62} y={y + 34} label="Pump" /><Node kind="class" x={62} y={y + 88} label="Component" w={98} /><Arrow x1={62} y1={y + 52} x2={62} y2={y + 70} color={cut ? c.axis : c.ink} dashed={cut ? '3 3' : undefined} />{cut && <Cross x={62} y={y + 60} />}
    {['Pump17', 'Pump30'].map((id, index) => {
      const holds = isPart(id, vocabulary);
      const recorded = index === 1;
      const rowY = y + 34 + index * 54;
      return <g key={id}><Node kind="pump" x={190} y={rowY} label={id} /><Arrow x1={238} y1={rowY} x2={272} y2={rowY} color={recorded ? c.ink : holds ? tone.derived : c.axis} dashed={recorded ? undefined : '5 3'} />
        <Node kind="class" x={326} y={rowY} label="Component" w={98} tone={holds ? recorded ? tone.kind : tone.derived : tone.stop} dash={recorded ? undefined : '5 3'} />
        {!holds && <Cross x={384} y={rowY - 16} />}<Note x={258} y={rowY + 29} tone={holds ? c.muted : tone.stop}>{recorded ? 'recorded directly' : holds ? 'derived from the link' : 'support is gone'}</Note></g>;
    })}
  </g>;
  return <>{half(18, 'With the link from Pump to Component', links)}<Rule y={146} />{half(172, 'After the link is removed', links.slice(0, 1), true)}</>;
}

function SameCountWrongRow() {
  const column = (x, title, id, kind) => <g><Head x={x} y={18} anchor="middle">{title}</Head><Cell x={x - 66} y={28} w={132} tone={tone.kind}>measured only</Cell><Cell x={x - 66} y={54} w={132} h={48} tone={tone[kind]} /><Node kind={kind} x={x} y={78} label={id} /></g>;
  return <>
    {column(84, 'Before', 'Test17', 'test')}{column(316, 'After', 'Sim17', 'sim')}<Arrow x1={160} y1={78} x2={238} y2={78} color={c.muted} /><Label x={200} y={68} size={13}>migrate</Label>
    <Tick x={24} y={138} /><Label x={44} y={143} anchor="start" size={13}>Count: 1 row before, 1 row after</Label>
    <Cross x={24} y={168} /><Label x={44} y={173} anchor="start" size={13} tone={tone.stop}>Names: Test17 is gone, Sim17 took its place</Label>
  </>;
}

export default {
  'import-with-evidence': [188, RawAndMapped], 'sentence-to-candidates': [234, SentenceToCandidates], 'import-twice': [200, ImportTwice],
  'entity-resolution': [298, ScoreTie], blocking: [222, Blocking], 'merge-and-split': [272, MergeAndSplit],
  'provenance-time': [252, TwoDates], 'entity-activity-agent': [254, EntityActivityAgent], 'report-revision': [246, ReportRevision], 'named-graphs': [230, NamedGraphs], 'statement-record': [232, StatementRecord],
  'schema-evolution': [222, OldAndNewLinks], 'support-withdrawn': [300, SupportWithdrawn], 'same-count-wrong-row': [184, SameCountWrongRow],
};
