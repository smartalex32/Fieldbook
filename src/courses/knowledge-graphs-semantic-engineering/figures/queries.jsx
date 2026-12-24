import React from 'react';
import { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { applyRules } from '../labs/rule-models.js';
import { expansionWork } from '../labs/query-models.js';
import { Cell, Disc, Graph, Head, Lines, Node, Note, Page, Row, Rule, tone } from '../parts.jsx';

const blank = { kind: 'value', tone: c.muted, dash: '4 3' };

function HopsFromStart() {
  const bands = [[4, 74, 'start'], [80, 98, '1 hop'], [180, 116, '2 hops'], [298, 98, '3 hops']];
  const nodes = {
    need: { kind: 'requirement', label: 'R-17', x: 41, y: 112, strong: true, w: 66 }, pump: { kind: 'pump', label: 'Pump17', x: 129, y: 112 },
    test: { kind: 'test', label: 'Test17', x: 238, y: 60 }, clogged: { kind: 'test', label: 'Test17Clogged', icon: false, x: 238, y: 112 }, sim: { kind: 'sim', label: 'Sim17', x: 238, y: 164 },
    report: { kind: 'report', label: 'Report17', x: 347, y: 60 }, model: { kind: 'model', label: 'Model17', x: 347, y: 164 },
  };
  return <>
    {bands.map(([x, w, title], index) => <g key={title}><rect x={x} y="28" width={w} height="164" rx="6" fill={index % 2 ? c.axis : c.plot} fillOpacity=".1" stroke={c.line} /><Head x={x + w / 2} y={20} anchor="middle">{title}</Head></g>)}
    <Graph nodes={nodes} links={[{ from: 'need', to: 'pump', tone: tone.test, width: 2.8 }, { from: 'pump', to: 'test', tone: tone.test, width: 2.8 }, { from: 'test', to: 'report', tone: tone.test, width: 2.8 }, { from: 'pump', to: 'clogged' }, { from: 'pump', to: 'sim' }, { from: 'sim', to: 'model' }]} />
  </>;
}

function BlanksAndBindings() {
  const x = [38, 142, 246, 350];
  const line = (y, items) => items.map((item, index) => <g key={index}><Node y={y} x={x[index]} icon={false} {...item} />{index > 0 && <Arrow x1={x[index - 1] + 37} y1={y} x2={x[index] - 41} y2={y} color={c.muted} />}</g>);
  const good = [{ kind: 'requirement', label: 'R-17' }, { kind: 'pump', label: 'Pump17' }, { kind: 'test', label: 'Test17' }, { kind: 'report', label: 'Report17' }];
  return <>
    <Head y={18}>The pattern: one known name, three blanks</Head>
    {line(48, [{ kind: 'requirement', label: 'R-17' }, ...['?pump', '?run', '?report'].map(label => ({ ...blank, label, w: 72 }))])}
    {x.slice(1).map(at => <path key={at} d={`M${at} 66V88`} stroke={c.muted} strokeWidth="1.6" strokeDasharray="3 3" />)}
    <Head y={86}>Fits</Head>{line(108, good)}<Tick x={394} y={108} size={5} />
    <Rule y={136} />
    <Head y={158}>Does not fit</Head>
    {line(182, good.slice(0, 3))}
    <Node kind="test" x={246} y={220} label="Test22" icon={false} /><Node kind="report" x={350} y={220} label="Report22" icon={false} /><Arrow x1={283} y1={220} x2={309} y2={220} color={c.muted} />
    <Cross x={291} y={200} /><Label x={204} y={225} anchor="end" size={13} tone={tone.stop}>?run cannot be both</Label>
  </>;
}

function ThreeAnswers() {
  return <>
    <Graph nodes={{ need: { kind: 'requirement', label: 'R-17', x: 40, y: 26 }, pump: { kind: 'pump', label: 'Pump17', x: 138, y: 26 }, run: { kind: 'test', label: 'Test17', x: 240, y: 26 }, report: { kind: 'report', label: 'Report17', x: 346, y: 26 } }} links={[{ from: 'need', to: 'pump', tone: tone.test, width: 2.6 }, { from: 'pump', to: 'run', tone: tone.test, width: 2.6 }, { from: 'run', to: 'report', tone: tone.test, width: 2.6 }]} />
    <Note x={198} y={64}>one match, three ways to report it</Note>
    {[66, 200, 334].map((x, index) => <g key={x}><Arrow x1={x} y1={72} x2={x} y2={94} color={c.muted} /><Label x={x} y={114} size={13} mono weight={700}>{['SELECT', 'ASK', 'CONSTRUCT'][index]}</Label></g>)}
    <Row x={8} y={124} widths={[56, 62]} values={['?run', '?report']} tone={tone.kind} /><Row x={8} y={150} widths={[56, 62]} values={['Test17', 'Report17']} tone={tone.test} />
    <Disc x={200} y={150} r={20} tone={tone.test}>yes</Disc>
    <Node kind="requirement" x={334} y={138} label="R-17" /><Node kind="report" x={334} y={204} label="Report17" /><Arrow x1={334} y1={156} x2={334} y2={186} color={tone.derived} dashed="5 3" /><Label x={326} y={175} anchor="end" size={13} tone={tone.derived}>supportedBy</Label>
    <Note x={66} y={200}>a table</Note><Note x={200} y={200}>true or false</Note><Note x={334} y={238}>new statements</Note>
  </>;
}

/** The requirement and a run must point to one condition. */
function SharedCondition() {
  const nodes = {
    need: { kind: 'requirement', label: 'R-17', x: 90, y: 26, strong: true }, Test17: { kind: 'test', label: 'Test17', x: 204, y: 26, strong: true }, Test17Clogged: { kind: 'test', label: 'Test17Clogged', icon: false, x: 334, y: 26 },
    clean: { kind: 'class', label: 'CleanFilter12V', x: 140, y: 130, strong: true }, clogged: { kind: 'class', label: 'CloggedFilter12V', x: 324, y: 130 },
  };
  return <>
    <Graph nodes={nodes} links={[{ from: 'need', to: 'clean', tone: tone.need, width: 2.8 }, { from: 'Test17', to: 'clean', tone: tone.test, width: 2.8 }, { from: 'Test17Clogged', to: 'clogged', tone: c.muted }]} />
    <Label x={104} y={92} anchor="end" size={13} mono>?condition</Label><Label x={186} y={74} anchor="start" size={13} mono>?condition</Label><Label x={320} y={98} anchor="end" size={13} mono>?condition</Label>
    <Tick x={92} y={166} /><Label x={108} y={171} anchor="start" size={13}>one value: fits</Label><Cross x={274} y={166} /><Label x={290} y={171} anchor="start" size={13} tone={tone.stop}>another value</Label>
  </>;
}

/** Zero steps keep the start of the path. One or more steps begin after it. */
function ZeroOrMoreSteps() {
  const chain = ['CirculationPump', 'Pump', 'Component'];
  const x = [90, 236, 344];
  const row = (y, sign, words, first) => {
    const nodes = Object.fromEntries(chain.map((label, index) => [label, { kind: 'class', label, x: x[index], y: y + 40, w: [128, 66, 92][index], strong: index >= first, tone: index >= first ? tone.test : tone.kind, dash: index >= first ? undefined : '4 3' }]));
    return <g><Label x={8} y={y} anchor="start" size={13} mono weight={700}>subClassOf{sign}</Label><Note x={112} y={y} anchor="start">{words}</Note>
      <Graph nodes={nodes} links={[{ from: chain[0], to: chain[1] }, { from: chain[1], to: chain[2] }]} />
      {chain.map((label, index) => <Label key={label} x={x[index]} y={y + 74} size={13} tone={index >= first ? c.ink : c.muted}>{index >= first ? `${index} step${index === 1 ? '' : 's'}` : 'left out'}</Label>)}</g>;
  };
  return <>{row(20, '*', 'zero or more steps', 0)}<Rule y={112} />{row(138, '+', 'one or more steps', 1)}</>;
}

function OptionalOrRequired() {
  const side = (x, title, rows) => <g>
    <Label x={x + 92} y={128} size={13} weight={700}>{title}</Label>
    <Row x={x} y={138} widths={[60, 52, 72]} values={['?run', '?flow', '?report']} tone={tone.kind} />
    {rows.map((row, index) => <Row key={row[0]} x={x} y={164 + index * 26} widths={[60, 52, 72]} values={row} tone={tone.test} marks={row[2] ? {} : { 2: { dash: '4 3' } }} />)}
  </g>;
  return <>
    <Graph nodes={{ a: { kind: 'test', label: 'Test17', x: 120, y: 24 }, ra: { kind: 'report', label: 'Report17', x: 300, y: 24 }, b: { kind: 'test', label: 'Test20', x: 120, y: 70 } }} links={[{ from: 'a', to: 'ra', label: 'hasReport' }]} />
    <rect x="253" y="55" width="94" height="30" rx="6" fill="none" stroke={c.axis} strokeDasharray="4 4" /><Note x={300} y={75}>no report</Note>
    <Rule y={104} />
    {side(8, 'report optional', [['Test17', '0.43', 'Report17'], ['Test20', '0.44', undefined]])}
    {side(208, 'report required', [['Test17', '0.43', 'Report17']])}
    <path d="M208 194h184" stroke={tone.stop} strokeWidth="1.6" strokeDasharray="4 3" /><Label x={300} y={208} size={13} tone={tone.stop}>Test20 is gone</Label>
  </>;
}

function SameQueryTwoGraphs() {
  const facts = [['Pump17', 'type', 'CirculationPump'], ['CirculationPump', 'subClassOf', 'Pump'], ['Pump', 'subClassOf', 'Component']];
  const all = [...facts, ...applyRules(facts).flat()].filter(([, relation]) => relation === 'type');
  const half = (x, title, types, extra) => {
    const rows = types.filter(([, , type]) => type === 'Component');
    return <g>
      <Head x={x + 94} y={72} anchor="middle">{title}</Head>
      <rect x={x} y="82" width="188" height="124" rx="8" fill="none" stroke={c.axis} strokeWidth="1.6" />
      <Node kind="pump" x={x + 46} y={144} label="Pump17" />
      {types.map(([, , type], index) => {
        const y = types.length === 1 ? 144 : 104 + index * 40;
        const known = type === 'CirculationPump';
        return <g key={type}><Arrow x1={x + 88} y1={144} x2={x + 106} y2={y} color={known ? c.ink : tone.derived} dashed={known ? undefined : '4 3'} /><Label x={x + 109} y={y + 5} anchor="start" size={13} tone={known ? c.ink : tone.derived}>{known ? 'Circ. pump' : type}</Label></g>;
      })}
      <Arrow x1={x + 94} y1={210} x2={x + 94} y2={230} color={c.muted} /><Cell x={x + 24} y={234} w={140} tone={rows.length ? tone.test : tone.kind} strong>{rows.length} row{rows.length === 1 ? '' : 's'}</Cell>
      <Note x={x + 94} y={278}>{extra}</Note>
    </g>;
  };
  return <>
    <Cell x={88} y={8} w={224} h={30} tone={tone.need} mono>?part a st:Component</Cell>
    <Arrow x1={150} y1={42} x2={120} y2={58} color={tone.need} /><Arrow x1={250} y1={42} x2={280} y2={58} color={tone.need} />
    {half(8, 'recorded facts only', [facts[0]], 'nobody wrote it down')}{half(204, 'with derived facts', all, 'found by the rule')}
  </>;
}

function PatternAsPicture() {
  return <>
    <Label x={8} y={26} anchor="start" size={13} mono tone={tone.need}>(r:Requirement)</Label><Label x={208} y={26} size={13} mono>-[:CONCERNS]-&gt;</Label><Label x={334} y={26} size={13} mono tone={tone.thing}>(:Component)</Label>
    <Node kind="requirement" x={56} y={70} label="R-17" /><Arrow x1={92} y1={70} x2={290} y2={70} color={c.ink} /><Node kind="pump" x={342} y={70} label="Pump17" />
    {[56, 200, 342].map(x => <path key={x} d={`M${x} 32V${x === 200 ? 62 : 50}`} stroke={c.muted} strokeDasharray="3 3" />)}
    <Arrow x1={342} y1={88} x2={342} y2={146} color={c.ink} /><Label x={330} y={122} anchor="end" size={13} mono>-[:HAS_TEST]-&gt;</Label>
    <Node kind="test" x={342} y={164} label="Test17" /><Label x={286} y={169} anchor="end" size={13} mono tone={tone.test}>(t:TestRun)</Label>
    <Rule y={194} />
    <Lines x={8} y={216} anchor="start" gap={20} lines={['round brackets: a node', 'square brackets: a link']} /><Lines x={204} y={216} anchor="start" gap={20} lines={['after the colon: its kind', 'before it: a name you choose']} />
  </>;
}

function TwoProjections() {
  return <>
    <Head y={18}>As triples</Head>
    <Graph nodes={{ pump: { kind: 'pump', label: 'Pump17', x: 48, y: 88 }, run: { kind: 'test', label: 'Test17', x: 196, y: 88 }, type: { kind: 'class', label: 'TestRun', x: 346, y: 50 }, flow: { kind: 'value', label: '0.43', x: 346, y: 88, w: 58 }, place: { kind: 'class', label: 'CleanFilter12V', x: 330, y: 128, w: 124 } }}
      links={[{ from: 'pump', to: 'run', label: 'hasTest' }, { from: 'run', to: 'type', tone: c.ink }, { from: 'run', to: 'flow', tone: c.ink }, { from: 'run', to: 'place', tone: c.ink }]} />
    <Arrow x1={200} y1={144} x2={200} y2={168} color={c.muted} /><Head y={176}>As a property graph</Head>
    <Node kind="pump" x={48} y={226} label="Pump17" /><Arrow x1={94} y1={226} x2={216} y2={226} /><Label x={154} y={218} size={13}>HAS_TEST</Label>
    <rect x="220" y="186" width="172" height="84" rx="6" fill={c.plot} stroke={tone.test} strokeWidth="1.8" /><path d="M220 210V192q0-6 6-6H386q6 0 6 6V210Z" fill={tone.test} fillOpacity=".22" />
    <Label x={306} y={203} size={13} weight={700} halo="none">TestRun</Label><Lines x={229} y={227} anchor="start" gap={18} lines={['id: Test17', 'flow: 0.43', 'condition: Clean…12V']} weight={550} halo="none" />
  </>;
}

function DuplicateRows() {
  return <>
    <Graph nodes={{ need: { kind: 'requirement', label: 'R-17', x: 40, y: 72 }, a: { kind: 'test', label: 'T1', x: 144, y: 32, w: 56 }, b: { kind: 'test', label: 'T2', x: 144, y: 112, w: 56 }, d: { kind: 'report', label: 'D1', x: 244, y: 72, w: 56, strong: true } }}
      links={[{ from: 'need', to: 'a', tone: tone.test }, { from: 'need', to: 'b', tone: tone.test }, { from: 'a', to: 'd', tone: tone.test }, { from: 'b', to: 'd', tone: tone.test }]} />
    <Head x={340} y={24} anchor="middle">run, report</Head><Row x={292} y={34} widths={[44, 52]} values={['T1', 'D1']} tone={tone.test} /><Row x={292} y={62} widths={[44, 52]} values={['T2', 'D1']} tone={tone.test} />
    <Head x={340} y={112} anchor="middle">distinct report</Head><Cell x={314} y={122} w={52} tone={tone.test} strong>D1</Cell>
    <Note x={144} y={152}>two paths, one document</Note>
  </>;
}

function ScanOrIndex() {
  const grid = (x, read) => Array.from({ length: 40 }, (_, index) => {
    const here = index === 27;
    return <rect key={index} x={x + index % 8 * 22} y={34 + Math.floor(index / 8) * 24} width="18" height="19" rx="2" fill={read || here ? tone.need : c.plot} fillOpacity={here ? 0.75 : read ? 0.28 : 1} stroke={read || here ? tone.need : c.axis} strokeWidth={here ? 2.4 : 1.2} />;
  });
  return <>
    <Head x={95} y={18} anchor="middle">Read every record</Head><Head x={307} y={18} anchor="middle">Look up the key</Head>
    {grid(8, true)}{grid(220, false)}
    <path d="M201 8V214" stroke={c.line} />
    <Label x={95} y={176} size={13}>40 records read</Label>
    <Cell x={236} y={182} w={54} tone={tone.need} strong>R-17</Cell><path d="M264 180V164H295V128" fill="none" stroke={tone.need} strokeWidth="2" /><path d="M295 125l-5 9h10Z" fill={tone.need} />
    <Label x={300} y={200} anchor="start" size={13}>1 record read</Label>
  </>;
}

function SixtyFourWalks() {
  const { levels } = expansionWork({ pumps: 4, tests: 4, reports: 4 });
  const width = 376;
  const at = (level, index) => 12 + width * (index + 0.5) / level;
  const y = [24, 76, 128, 180];
  return <>
    {[1, ...levels].map((count, depth) => <g key={depth}>
      {depth > 0 && Array.from({ length: count }, (_, index) => <line key={index} x1={at(count / 4, Math.floor(index / 4))} y1={y[depth - 1] + 6} x2={at(count, index)} y2={y[depth] - 4} stroke={tone.test} strokeWidth={depth === 3 ? 0.9 : 1.4} strokeOpacity=".7" />)}
      {Array.from({ length: count }, (_, index) => <circle key={index} cx={at(count, index)} cy={y[depth]} r={[8, 7, 5, 2.4][depth]} fill={depth ? tone.test : tone.need} />)}
    </g>)}
    <Label x={222} y={29} anchor="start" size={13}>1 start</Label>
    {levels.map((count, index) => <g key={count}><Label x={70 + index * 130} y={212} size={14} weight={700} mono>{count}</Label><Note x={70 + index * 130} y={230}>after {index + 1} step{index ? 's' : ''}</Note></g>)}
  </>;
}

const plans = [
  ['From the requirement', [['find R-17', 1], ['its pumps', 2], ['their tests', 6], ['their reports', 12]]],
  ['From all the reports', [['every report', 400], ['back to tests', 400], ['back to pumps', 400], ['keep R-17', 12]]],
];

function TwoPlans() {
  return <>
    {plans.map(([title, rows], half) => <g key={title}>
      <Head y={18 + half * 146}>{title}</Head>
      {rows.map(([name, count], index) => {
        const y = 28 + half * 146 + index * 28;
        return <g key={name}><Label x={104} y={y + 16} anchor="end" size={13}>{name}</Label><rect x="112" y={y + 3} width={Math.max(2, count * 0.6)} height="18" rx="2" fill={count > 100 ? c.axis : tone.test} fillOpacity=".6" />
          <Label x={120 + count * 0.6} y={y + 17} anchor="start" size={13} mono>{count}</Label></g>;
      })}
    </g>)}
    <Note x={232} y={306}>rows handled in each step</Note>
  </>;
}

export default {
  'questions-as-patterns': [200, HopsFromStart], 'blanks-and-bindings': [246, BlanksAndBindings],
  'sparql-queries': [250, ThreeAnswers], 'shared-condition': [186, SharedCondition], 'optional-or-required': [226, OptionalOrRequired], 'zero-or-more-steps': [222, ZeroOrMoreSteps], 'same-query-two-graphs': [288, SameQueryTwoGraphs],
  'cypher-queries': [248, PatternAsPicture], 'two-projections': [280, TwoProjections], 'duplicate-rows': [162, DuplicateRows],
  'graph-indexes': [222, ScanOrIndex], 'sixty-four-walks': [240, SixtyFourWalks], 'two-plans': [314, TwoPlans],
};
