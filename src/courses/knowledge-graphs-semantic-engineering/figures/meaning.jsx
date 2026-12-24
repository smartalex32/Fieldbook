import React from 'react';
import { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { applyRules, shareFacts } from '../labs/rule-models.js';
import { Cell, Graph, Head, Lines, Link, Node, Note, Page, Person, Rule, tone } from '../parts.jsx';

const derived = { tone: tone.derived, dash: '6 4', width: 2.2 };
const Dot = ({ x, y, tone: colour = tone.thing, name, at = [10, 4.5], anchor = 'start' }) => <g>
  <circle cx={x} cy={y} r="6" fill={colour} fillOpacity=".5" stroke={colour} strokeWidth="1.8" />
  <Label x={x + at[0]} y={y + at[1]} anchor={anchor} size={13}>{name}</Label>
</g>;
const Ring = ({ x, y, rx, ry, dash, tone: colour = tone.kind, fill = 0.08 }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={colour} fillOpacity={fill} stroke={colour} strokeWidth="1.8" strokeDasharray={dash} />;

function NestedKinds() {
  return <>
    <Ring x={200} y={112} rx={192} ry={104} /><Ring x={230} y={126} rx={142} ry={76} /><Ring x={252} y={142} rx={98} ry={42} />
    <Label x={200} y={30} weight={700} size={13}>Component</Label><Label x={230} y={72} weight={700} size={13}>Pump</Label><Label x={252} y={122} weight={700} size={13}>Circulation pump</Label>
    <Dot x={214} y={150} name="Pump17" /><Dot x={116} y={98} name="Pump30" /><Dot x={28} y={112} name="Valve3" at={[-4, 24]} />
  </>;
}

function PremisesAndConclusion() {
  const nodes = {
    pump: { kind: 'pump', label: 'Pump17', x: 48, y: 46, strong: true }, circ: { kind: 'class', label: 'Circulation pump', x: 306, y: 46 },
    kind: { kind: 'class', label: 'Pump', x: 306, y: 118 }, part: { kind: 'class', label: 'Component', x: 306, y: 190 },
  };
  return <>
    <Graph nodes={nodes} links={[
      { from: 'pump', to: 'circ', label: 'is a', tone: c.ink }, { from: 'circ', to: 'kind', label: 'every … is a', tone: c.ink }, { from: 'kind', to: 'part', label: 'every … is a', tone: c.ink },
      { from: 'pump', to: 'part', label: 'is a', ...derived, at: [-12, 14] },
    ]} />
    <path d="M8 222H34" stroke={c.ink} strokeWidth="2" /><Note x={42} y={227} anchor="start">entered by someone</Note>
    <path d="M206 222H232" stroke={tone.derived} strokeWidth="2.2" strokeDasharray="6 4" /><Note x={240} y={227} anchor="start">worked out</Note>
  </>;
}

const typeFacts = [['Pump17', 'type', 'Circulation pump'], ['Circulation pump', 'subClassOf', 'Pump'], ['Pump', 'subClassOf', 'Component']];

function OneRuleTwice() {
  const passes = applyRules(typeFacts);
  return <>
    <Head y={18}>The rule: join “is a” with “subclass of”</Head>
    {passes.map(([[subject, , object]], index) => {
      const y = 58 + index * 92;
      const known = index ? passes[index - 1][0] : typeFacts[0];
      const nodes = { a: { kind: 'pump', label: subject, x: 48, y }, b: { kind: 'class', label: known[2], x: 200, y }, c: { kind: 'class', label: object, x: 346, y } };
      return <g key={object}>
        <Graph nodes={nodes} links={[{ from: 'a', to: 'b', ...(index ? derived : { tone: c.ink }) }, { from: 'b', to: 'c', tone: c.ink }]} />
        <path d={`M48 ${y + 18}V${y + 34}H346V${y + 24}`} fill="none" stroke={tone.derived} strokeWidth="2.2" strokeDasharray="6 4" /><path d={`M346 ${y + 17}l-5 10h10Z`} fill={tone.derived} />
        <Label x={198} y={y + 51} size={13} tone={tone.derived}>new in pass {index + 1}</Label>
      </g>;
    })}
  </>;
}

function NarrowLink() {
  const [[added]] = applyRules([['Pump17', 'hasTest', 'Test17'], ['hasTest', 'subPropertyOf', 'hasEvidence']]);
  const y = 96;
  return <>
    <Node kind="class" x={132} y={24} label="hasTest" w={86} /><Node kind="class" x={290} y={24} label="hasEvidence" w={112} /><Arrow x1={178} y1={24} x2={231} y2={24} color={c.ink} /><Note x={204} y={52}>is a narrower kind of</Note>
    <path d={`M62 ${y - 18}Q200 ${y - 46} 330 ${y - 20}`} fill="none" stroke={tone.test} strokeWidth="2.2" /><path d={`M338 ${y - 17}l-11 1 4-9Z`} fill={tone.test} />
    <path d={`M62 ${y + 18}Q200 ${y + 46} 330 ${y + 20}`} fill="none" stroke={tone.derived} strokeWidth="2.2" strokeDasharray="6 4" /><path d={`M338 ${y + 17}l-7 8-4-9Z`} fill={tone.derived} />
    <Node kind="pump" x={50} y={y} label={added[0]} strong /><Node kind="test" x={348} y={y} label={added[2]} strong />
    <Label x={198} y={y - 14} size={13}>hasTest</Label><Label x={198} y={y + 23} size={13} tone={tone.derived}>{added[1]}</Label><Note x={198} y={y + 58}>same two ends</Note>
  </>;
}

function RangeMistake() {
  const [first] = applyRules([['Pump17', 'hasTest', 'Report17'], ['hasTest', 'range', 'TestRun']]);
  return <>
    <Head y={18}>Rule: whatever hasTest points to is a TestRun</Head>
    <Graph nodes={{ a: { kind: 'pump', label: 'Pump17', x: 50, y: 58 }, b: { kind: 'test', label: 'Test17', x: 214, y: 58 }, k: { kind: 'class', label: first[0][2], x: 352, y: 88 } }} links={[{ from: 'a', to: 'b', label: 'hasTest', tone: c.ink }, { from: 'b', to: 'k', ...derived }]} />
    <Tick x={286} y={54} />
    <Graph nodes={{ a: { kind: 'pump', label: 'Pump17', x: 50, y: 120 }, b: { kind: 'report', label: first[0][0], x: 214, y: 120, tone: tone.stop } }} links={[{ from: 'a', to: 'b', label: 'hasTest', tone: tone.stop }]} />
    <Link from={{ kind: 'report', label: first[0][0], x: 214, y: 120 }} to={{ kind: 'class', label: 'TestRun', x: 352, y: 88 }} {...derived} />
    <Label x={214} y={160} size={13} tone={tone.stop}>a wrong link gives a wrong type, and no warning</Label>
  </>;
}

function StaleCopy() {
  const after = applyRules(typeFacts.slice(0, 2)).flat().map(([, , object]) => object);
  const column = (x, title, cut, saved) => <g>
    <Head x={x} y={18} anchor="middle">{title}</Head>
    <Node kind="class" x={x} y={50} label="Pump" /><Node kind="class" x={x} y={122} label="Component" />
    {cut ? <><path d={`M${x} 68V78M${x} 94V104`} stroke={tone.stop} strokeWidth="2" /><Cross x={x} y={86} /></> : <Arrow x1={x} y1={68} x2={x} y2={104} color={c.ink} />}
    {['Pump', 'Component'].map((type, index) => {
      const present = saved.includes(type);
      const stale = cut && present && !after.includes(type);
      if (!present) return <g key={type}><Note x={x} y={178 + index * 30}>{type}</Note><path d={`M${x - 42} ${173 + index * 30}H${x + 42}`} stroke={c.muted} strokeWidth="1.8" /></g>;
      return <Cell key={type} x={x - 58} y={160 + index * 30} w={116} tone={stale ? tone.stop : tone.derived} dash="5 3">{type}</Cell>;
    })}
  </g>;
  return <>
    {column(70, 'Before', false, ['Pump', 'Component'])}{column(200, 'Link removed', true, ['Pump', 'Component'])}{column(330, 'Worked out again', true, after)}
    <path d="M135 8V218M265 8V218" stroke={c.line} />
    <Note x={200} y={238}>saved types of Pump17</Note><Label x={200} y={256} size={13} tone={tone.stop}>Component has lost its reason</Label>
  </>;
}

function TwoGroups() {
  return <>
    <Ring x={142} y={100} rx={134} ry={78} tone={tone.thing} /><Ring x={262} y={100} rx={130} ry={78} tone={tone.kind} />
    <Head x={96} y={48} anchor="middle">Component</Head><Head x={304} y={48} anchor="middle">Maintained</Head>
    <Dot x={34} y={98} name="Gasket9" /><Dot x={166} y={90} name="Pump17" /><Dot x={166} y={118} name="Valve3" /><Dot x={300} y={98} name="Van2" tone={tone.kind} />
    <path d="M202 134V188" stroke={c.muted} strokeWidth="1.5" /><Note x={202} y={206}>in both groups at once</Note>
  </>;
}

function SomeAndOnly() {
  const loops = [['Loop A', ['ok', 'draft'], true, false], ['Loop B', ['ok', 'ok'], true, true], ['Loop C', [], false, true]];
  return <>
    <Head x={214} y={30} anchor="middle">linked reports</Head><Head x={344} y={14} anchor="middle">approved</Head><Label x={320} y={34} size={13}>some</Label><Label x={368} y={34} size={13}>only</Label>
    {loops.map(([name, reports, some, only], index) => {
      const y = 62 + index * 52;
      return <g key={name}>
        <Node kind="thing" x={52} y={y} label={name} w={76} />
        {reports.map((kind, slot) => <g key={slot}>{slot === 0 && <Arrow x1={94} y1={y} x2={128} y2={y} color={c.muted} />}
          <Page x={132 + slot * 84} y={y - 17} w={80} h={34} tone={kind === 'ok' ? tone.test : tone.stop} /><Label x={169 + slot * 84} y={y + 6} size={13} halo="none">{kind === 'ok' ? 'approved' : 'draft'}</Label></g>)}
        {!reports.length && <Note x={214} y={y + 5}>none at all</Note>}
        {[some, only].map((holds, slot) => holds ? <Tick key={slot} x={320 + slot * 48} y={y} /> : <Cross key={slot} x={320 + slot * 48} y={y} />)}
      </g>;
    })}
  </>;
}

function PossibleSituations() {
  const worlds = [['nothing else', []], ['and one more', ['ok']], ['and a draft', ['draft']]];
  return <>
    <Head y={18}>Known: Loop1 has an approved report</Head>
    {worlds.map(([name, more], index) => {
      const x = 10 + index * 130;
      return <g key={name}>
        <rect x={x} y="32" width="120" height="102" rx="10" fill="none" stroke={c.axis} strokeWidth="1.6" strokeDasharray="5 4" />
        <Page x={x + 14} y={48} w={40} h={46} tone={tone.test} /><Tick x={x + 33} y={74} size={5} />
        {more.map(kind => <g key={kind}><Page x={x + 66} y={48} w={40} h={46} tone={kind === 'ok' ? tone.test : tone.stop} />{kind === 'ok' ? <Tick x={x + 85} y={74} size={5} /> : <Cross x={x + 85} y={74} size={5} />}</g>)}
        <Note x={x + 60} y={120}>{name}</Note>
        <Tick x={x + 60} y={162} />{more.includes('draft') ? <Cross x={x + 60} y={206} /> : <Tick x={x + 60} y={206} />}
      </g>;
    })}
    <Label x={8} y={150} anchor="start" size={13}>some approved: true every time, so it follows</Label>
    <Label x={8} y={194} anchor="start" size={13}>only approved: depends, so it stays open</Label>
  </>;
}

function DefinitionAsFilter() {
  return <>
    <Ring x={140} y={98} rx={132} ry={74} tone={tone.thing} /><Ring x={260} y={98} rx={132} ry={74} />
    <path d="M200 32.1A132 74 0 0 1 200 163.9A132 74 0 0 1 200 32.1Z" fill={tone.derived} fillOpacity=".22" />
    <Head x={92} y={50} anchor="middle">SamplingLoop</Head><Head x={312} y={50} anchor="middle">has a pump</Head>
    <Dot x={40} y={104} name="Loop5" /><Dot x={176} y={98} name="Loop1" /><Dot x={286} y={104} name="CoolingRig4" />
    <path d="M200 150V180" stroke={tone.derived} strokeWidth="1.8" /><Label x={200} y={198} size={13} tone={tone.derived}>PumpedLoop: exactly this part</Label>
  </>;
}

function BothDirections() {
  const loop = (label, x) => ({ kind: 'thing', label, x, y: 122, w: 64, strong: true });
  return <>
    <Head y={18}>Parts known</Head><Head x={212} y={18}>Class known</Head><path d="M200 8V232" stroke={c.line} />
    <Graph nodes={{ k: { kind: 'class', label: 'PumpedLoop', x: 100, y: 52, tone: tone.derived, dash: '5 3' }, l: loop('Loop1', 100), p: { kind: 'pump', label: 'Pump17', x: 100, y: 200 } }}
      links={[{ from: 'l', to: 'p', label: 'hasPart', tone: c.ink }, { from: 'l', to: 'k', label: 'so it is a', ...derived }]} />
    <Graph nodes={{ k: { kind: 'class', label: 'PumpedLoop', x: 304, y: 52 }, l: loop('Loop2', 304), p: { kind: 'pump', label: 'some pump', x: 304, y: 200, tone: tone.derived, dash: '5 3' } }}
      links={[{ from: 'l', to: 'k', label: 'is a', tone: c.ink }, { from: 'l', to: 'p', label: 'so it has', ...derived }]} />
    <Note x={304} y={236}>its name is unknown</Note>
  </>;
}

function InverseAndChain() {
  const y = 138;
  return <>
    <Head y={18}>Inverse: read it backwards</Head>
    <Node kind="thing" x={50} y={58} label="Loop1" w={66} /><Node kind="pump" x={344} y={58} label="Pump17" />
    <Arrow x1={88} y1={52} x2={292} y2={52} color={c.ink} /><Arrow x1={292} y1={66} x2={88} y2={66} color={tone.derived} dashed="6 4" />
    <Label x={190} y={43} size={13}>hasPart</Label><Label x={190} y={85} size={13} tone={tone.derived}>partOf</Label>
    <Rule y={98} /><Head y={118}>Transitive: two steps make one</Head>
    <Graph nodes={{ a: { kind: 'thing', label: 'Impeller2', x: 50, y: y + 12 }, b: { kind: 'pump', label: 'Pump17', x: 200, y: y + 12 }, d: { kind: 'thing', label: 'Loop1', x: 350, y: y + 12, w: 66 } }}
      links={[{ from: 'a', to: 'b', label: 'partOf', tone: c.ink }, { from: 'b', to: 'd', label: 'partOf', tone: c.ink }]} />
    <path d={`M50 ${y + 30}V${y + 50}H350V${y + 40}`} fill="none" stroke={tone.derived} strokeWidth="2.2" strokeDasharray="6 4" /><path d={`M350 ${y + 30}l-5 10h10Z`} fill={tone.derived} />
    <Label x={200} y={y + 68} size={13} tone={tone.derived}>partOf</Label>
  </>;
}

function SameAsSpreads() {
  const facts = [['Pump17', 'hasTest', 'Test17'], ['P-22', 'hasTest', 'Test22']];
  const copies = shareFacts(facts, ['Pump17', 'P-22']);
  const places = { Pump17: ['pump', 60, 44], 'P-22': ['pump', 60, 132], Test17: ['test', 340, 44], Test22: ['test', 340, 132] };
  const nodes = Object.fromEntries(Object.entries(places).map(([id, [kind, x, y]]) => [id, { kind, label: id, x, y }]));
  return <>
    <Graph nodes={nodes} links={[...facts.map(([from, label, to]) => ({ from, to, label, tone: c.ink })), ...copies.map(([from, , to]) => ({ from, to, ...derived }))]} />
    <path d="M56 64V112M64 64V112" stroke={tone.need} strokeWidth="2.4" /><Label x={74} y={93} anchor="start" size={13} tone={tone.need}>sameAs</Label>
    <Label x={226} y={174} size={13} tone={tone.derived}>each pump now also has the other’s test</Label>
  </>;
}

function BlankTwoReaders() {
  return <>
    <Page x={132} y={10} w={136} h={66} tone={tone.kind} title="Pump17" lines={['serial:']} /><rect x="188" y="38" width="62" height="17" fill="none" stroke={tone.stop} strokeDasharray="4 3" />
    <Arrow x1={150} y1={80} x2={104} y2={108} color={c.muted} /><Arrow x1={250} y1={80} x2={296} y2={108} color={c.muted} />
    <Person x={30} y={138} tone={tone.need} /><Label x={54} y={132} anchor="start" size={13} weight={700}>Archive</Label><Note x={54} y={149} anchor="start">what is true?</Note>
    <Cell x={10} y={168} w={168} h={34} tone={tone.derived} dash="5 3">serial not known</Cell>
    <Person x={236} y={138} tone={tone.need} /><Label x={260} y={132} anchor="start" size={13} weight={700}>Release check</Label><Note x={260} y={149} anchor="start">what was sent?</Note>
    <Cell x={216} y={168} w={168} h={34} tone={tone.stop} strong>0 serials: stop</Cell>
    <path d="M200 112V206" stroke={c.line} />
  </>;
}

function ClassOrTerm() {
  return <>
    <Head y={18}>Subclass: about the machines</Head>
    <Ring x={106} y={98} rx={98} ry={62} /><Ring x={106} y={112} rx={70} ry={32} /><Label x={106} y={58} size={13} weight={700}>Pump</Label><Label x={106} y={101} size={13} weight={700}>Circulation pump</Label><Dot x={78} y={122} name="Pump17" />
    <Lines x={216} y={92} anchor="start" lines={['Pump17 is in the inner', 'group, so it is a pump.']} weight={550} />
    <Rule y={174} />
    <Head y={196}>Broader: about the search words</Head>
    <Page x={8} y={208} w={190} h={64} tone={tone.need} title="circulation pump" lines={['or: recirculation pump']} />
    <Arrow x1={202} y1={240} x2={280} y2={240} color={tone.need} dashed="2 4" /><Label x={240} y={231} size={13}>broader</Label><Page x={286} y={216} w={106} h={48} tone={tone.need} title="equipment" />
    <Note x={200} y={294}>helps a person browse, says nothing about Pump17</Note>
  </>;
}

function QuestionToModel() {
  const nodes = {
    need: { kind: 'requirement', label: 'R-17, v1', x: 60, y: 120 }, run: { kind: 'test', label: 'test run', x: 208, y: 120 }, report: { kind: 'report', label: 'report', x: 344, y: 120 },
  };
  return <>
    <Label x={8} y={26} anchor="start" size={14}>“Which</Label><Label x={64} y={26} anchor="start" size={14} weight={700} tone={tone.test}>reports</Label><Label x={122} y={26} anchor="start" size={14}>address this version of</Label><Label x={288} y={26} anchor="start" size={14} weight={700} tone={tone.need}>R-17?”</Label>
    <path d="M308 34V56H60V100" fill="none" stroke={tone.need} strokeWidth="1.8" /><path d="M92 34V74H344V100" fill="none" stroke={tone.test} strokeWidth="1.8" />
    <Graph nodes={nodes} links={[{ from: 'need', to: 'run', ...derived }, { from: 'run', to: 'report', ...derived }]} />
    <Note x={208} y={156}>not in the question, but the model needs it</Note>
  </>;
}

export default {
  'meaning-before-rules': [222, NestedKinds], 'premises-and-conclusion': [236, PremisesAndConclusion],
  'rdfs-inference': [208, OneRuleTwice], 'narrow-link': [164, NarrowLink], 'range-mistake': [172, RangeMistake], 'stale-copy': [266, StaleCopy],
  'logic-bridge': [216, TwoGroups], 'some-and-only': [194, SomeAndOnly], 'possible-situations': [222, PossibleSituations],
  'owl-restrictions': [208, DefinitionAsFilter], 'both-directions': [246, BothDirections], 'inverse-and-chain': [216, InverseAndChain], 'same-as-spreads': [186, SameAsSpreads],
  'open-world-assumptions': [304, ClassOrTerm], 'blank-two-readers': [214, BlankTwoReaders], 'question-to-model': [168, QuestionToModel],
};
