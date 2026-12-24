import React from 'react';
import { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { constructionState } from '../labs/construction-model.js';
import { releaseReport } from '../labs/shape-model.js';
import { Cell, Disc, Graph, Head, Link, Node, Note, Page, Row, Rule, tone } from '../parts.jsx';

const shown = ({ value, type }) => type === 'string' ? `"${value}"` : String(value);

function SnapshotCheck() {
  return <>
    <Head x={8} y={18}>What was sent</Head><Head x={286} y={18}>What we need</Head>
    <Page x={8} y={28} w={164} h={96} tone={tone.thing} title="Release file" /><Node kind="pump" x={62} y={72} label="Pump17" /><Label x={18} y={110} anchor="start" size={13} halo="none">serial:</Label><rect x="64" y="96" width="96" height="20" fill="none" stroke={tone.stop} strokeDasharray="4 3" />
    <Page x={286} y={28} w={106} h={96} tone={tone.need} title="Rule" lines={['Pump17 has', 'at least one', 'serial']} />
    <Arrow x1={176} y1={76} x2={208} y2={76} color={c.muted} /><Arrow x1={282} y1={76} x2={252} y2={76} color={c.muted} /><Disc x={230} y={76} r={17} tone={tone.stop}><Cross x={230} y={76} /></Disc>
    <Label x={230} y={112} size={13} tone={tone.stop}>0 found</Label>
    <Rule y={146} /><Head y={168}>A wrong serial passes the same check</Head>
    <circle cx="36" cy="206" r="20" fill={tone.thing} fillOpacity=".14" stroke={tone.thing} strokeWidth="2" /><path d="M27 193L50 206L27 219Z" fill={tone.thing} fillOpacity=".5" />
    <Cell x={64} y={193} w={62} mono>P-022</Cell><Note x={72} y={246}>the real plate</Note>
    <Page x={166} y={184} w={96} h={42} tone={tone.thing} lines={['P-017']} mono /><Note x={214} y={246}>the file</Note>
    <Cross x={146} y={206} /><Arrow x1={268} y1={206} x2={300} y2={206} color={c.muted} /><Tick x={318} y={206} /><Label x={332} y={211} anchor="start" size={13}>1 found</Label>
  </>;
}

function NothingSelected() {
  const half = (x, title, found) => <g>
    <Page x={x} y={28} w={184} h={74} tone={tone.thing} title="Release file" /><Head x={x + 92} y={18} anchor="middle">{title}</Head>
    {found ? <Node kind="pump" x={x + 92} y={74} label="Pump17" /> : <Node kind="thing" x={x + 92} y={74} label="Filter9" />}
    <Arrow x1={x + 92} y1={106} x2={x + 92} y2={126} color={c.muted} />
    <Row x={x + 4} y={132} widths={[126, 50]} values={['pumps checked', found ? '1' : '0']} tone={found ? tone.kind : tone.stop} strong={!found} /><Row x={x + 4} y={158} widths={[126, 50]} values={['failures', found ? '1' : '0']} tone={found ? tone.stop : tone.kind} />
    <Label x={x + 92} y={206} size={13} tone={found ? c.ink : tone.stop}>{found ? 'a real failure' : 'nothing was tested'}</Label>
  </g>;
  return <>{half(8, 'Pump without a serial', true)}{half(208, 'Pump left out', false)}</>;
}

function ShapeOverNode() {
  const rows = [['targetNode', 'Pump17'], ['path', 'serialNumber'], ['minCount', '1'], ['datatype', 'string']];
  return <>
    <Head x={8} y={18}>Shapes graph: the rules</Head><Head x={256} y={18}>Data graph</Head>
    <rect x="8" y="28" width="196" height="172" rx="8" fill={tone.need} fillOpacity=".07" stroke={tone.need} strokeWidth="1.8" /><Label x={106} y={50} size={13} weight={700}>PumpReleaseShape</Label>
    {rows.map(([name, value], index) => <Row key={name} x={16} y={62 + index * 34} widths={[86, 94]} values={[name, value]} tone={tone.need} />)}
    <Node kind="pump" x={324} y={75} label="Pump17" strong /><Arrow x1={324} y1={93} x2={324} y2={150} color={c.ink} /><Label x={332} y={126} anchor="start" size={13}>serial</Label>
    <rect x="278" y="154" width="92" height="30" fill={c.plot} stroke={tone.stop} strokeWidth="1.8" strokeDasharray="4 3" /><Label x={324} y={174} size={13} tone={tone.stop} halo="none">no value</Label>
    <Arrow x1={200} y1={75} x2={274} y2={75} color={tone.need} dashed="5 3" /><path d="M200 109H318" stroke={tone.need} strokeWidth="1.8" strokeDasharray="5 3" /><circle cx="324" cy="109" r="5" fill={tone.need} />
    <path d="M200 143H240V169H272M200 177H240V169" fill="none" stroke={tone.need} strokeWidth="1.8" strokeDasharray="5 3" />
  </>;
}

const cases = ['none', 'string', 'integer', 'two'];

function FourSerials() {
  const widths = [136, 84, 84, 80];
  return <>
    <Row x={8} y={8} widths={widths} values={['Serial in the file', 'at least 1', 'a string', 'result']} tone={tone.kind} />
    {cases.map((serial, index) => {
      const { values, results, conforms } = releaseReport({ serial });
      const broken = component => results.some(result => result.component === component);
      const y = 40 + index * 34;
      return <g key={serial}>
        <Cell x={8} y={y} w={136} h={30} tone={values.length ? tone.thing : tone.stop} dash={values.length ? undefined : '4 3'}>{values.map(shown).join(', ') || 'nothing'}</Cell>
        {broken('minCount') ? <Cross x={186} y={y + 15} /> : <Tick x={186} y={y + 15} />}
        {!values.length ? <path d={`M264 ${y + 15}H276`} stroke={c.axis} strokeWidth="2" /> : broken('datatype') ? <Cross x={270} y={y + 15} /> : <Tick x={270} y={y + 15} />}
        <Cell x={312} y={y} w={80} h={30} tone={conforms ? tone.test : tone.stop} strong>{conforms ? 'conforms' : 'fails'}</Cell>
      </g>;
    })}
    <Note x={200} y={196}>Two serials conform until the shape also limits the count.</Note>
  </>;
}

function ReportPointsBack() {
  const [result] = releaseReport().results;
  const rows = [['focus node', result.focus], ['path', result.path], ['constraint', result.component]];
  return <>
    <Page x={8} y={8} w={216} h={130} tone={tone.stop} title="Validation report" />
    {rows.map((row, index) => <Row key={row[0]} x={16} y={38 + index * 32} widths={[90, 104]} values={row} tone={index ? tone.kind : tone.thing} />)}
    <Node kind="pump" x={334} y={51} label="Pump17" strong /><Arrow x1={334} y1={69} x2={334} y2={112} color={c.ink} /><rect x="292" y="116" width="84" height="26" fill="none" stroke={tone.stop} strokeWidth="1.8" strokeDasharray="4 3" /><Label x={334} y={134} size={13} tone={tone.stop}>add here</Label>
    <Arrow x1={214} y1={51} x2={284} y2={51} color={tone.thing} /><path d="M214 83H326" stroke={c.muted} strokeWidth="1.8" /><circle cx="334" cy="83" r="5" fill={c.muted} /><Arrow x1={214} y1={118} x2={288} y2={128} color={tone.stop} />
    <Label x={200} y={168} size={13}>Look the serial up in a trusted source, then check again.</Label>
  </>;
}

function Chain({ y, model, cut }) {
  const has = model.asserted.some(([subject]) => subject === 'Pump');
  return <Graph nodes={{ pump: { kind: 'pump', label: 'Pump17', x: 50, y }, circ: { kind: 'class', label: 'Circ. pump', x: 170, y }, kind: { kind: 'class', label: 'Pump', x: 266, y }, part: { kind: 'class', label: 'Component', x: 348, y, w: 88 } }}
    links={[{ from: 'pump', to: 'circ', tone: c.ink }, { from: 'circ', to: 'kind', tone: c.ink }, ...(has || !cut ? [{ from: 'kind', to: 'part', tone: c.ink }] : [])]} />;
}

function OneCut() {
  const half = (y, title, options) => {
    const model = constructionState(options);
    const cut = options.pumpSubclass === false;
    const results = [['stored query', `${model.assertedComponents} rows`, tone.kind], ['derived type', model.inferredComponents ? 'Component' : 'none', model.inferredComponents ? tone.derived : tone.stop], ['serial check', model.violations ? '1 failure' : 'passes', tone.stop]];
    return <g>
      <Head y={y}>{title}</Head><Chain y={y + 28} model={model} cut={cut} />{cut && <Cross x={296} y={y + 28} />}
      {results.map(([name, value, colour], index) => <g key={name}><Note x={70 + index * 130} y={y + 70}>{name}</Note><Cell x={14 + index * 130} y={y + 78} w={112} tone={colour} dash={colour === tone.derived ? '4 3' : undefined}>{value}</Cell></g>)}
    </g>;
  };
  return <>{half(18, 'Before', {})}<Rule y={138} />{half(162, 'The link from Pump to Component is removed', { pumpSubclass: false })}</>;
}

/** One pump record, read three times. Each tool looks at another part of it. */
function ThreeQuestions() {
  const { asserted, derived, violations } = constructionState();
  const found = asserted.filter(([subject, , object]) => subject === 'Pump17' && object === 'Component').length;
  const worked = derived.some(([, , object]) => object === 'Component');
  const row = (y, name, question, answer, mode) => {
    const [pump, type, part] = [[128, 'Pump17'], [232, 'Circ. pump'], [346, 'Component']].map(([x, label], index) => ({ x, y: y + 48, label, kind: index ? 'class' : 'pump', w: index === 2 ? 88 : undefined }));
    return <g>
      <Head y={y}>{name}</Head><Note x={80} y={y} anchor="start">{question}</Note>
      <Node {...pump} strong={mode === 'query'} /><Node {...type} strong={mode === 'query'} /><Link from={pump} to={type} tone={mode === 'query' ? c.ink : c.axis} width={mode === 'query' ? 3 : 1.6} />
      {mode === 'rule' ? <><Node {...part} tone={tone.derived} dash="5 3" /><path d={`M136 ${y + 30}Q236 ${y - 2} 334 ${y + 28}`} fill="none" stroke={tone.derived} strokeWidth="2.4" strokeDasharray="6 4" /><path d={`M342 ${y + 31}l-11 1 4-9Z`} fill={tone.derived} /></>
        : mode === 'query' && <rect x="302" y={y + 33} width="88" height="30" rx="15" fill="none" stroke={c.axis} strokeDasharray="3 4" />}{mode === 'query' && <Note x={346} y={y + 53}>no link</Note>}
      {mode === 'check' && <><rect x="302" y={y + 33} width="88" height="30" fill="none" stroke={tone.stop} strokeWidth="2.2" strokeDasharray="5 3" /><Label x={346} y={y + 53} size={13} tone={tone.stop}>serial?</Label>
        <path d={`M128 ${y + 65}V${y + 78}H346V${y + 66}`} fill="none" stroke={tone.stop} strokeWidth="1.8" /></>}
      <Label x={8} y={y + 53} anchor="start" size={13} weight={700} tone={mode === 'check' ? tone.stop : mode === 'rule' ? tone.derived : c.ink}>{answer}</Label>
    </g>;
  };
  return <>
    {row(18, 'Query', 'Is “Component” written down?', `${found} rows`, 'query')}<Rule y={98} />
    {row(122, 'Reasoner', 'Does it follow from the rules?', worked ? 'yes' : 'no', 'rule')}<Rule y={202} />
    {row(226, 'Check', 'Is everything we need here?', `${violations} missing`, 'check')}
  </>;
}

function ClaimAgainstSource() {
  return <>
    <Page x={8} y={8} w={384} h={52} tone={tone.kind} title="Draft answer" lines={['Pump17 measured 0.46 L/s and passed.']} />
    <Page x={8} y={100} w={184} h={58} tone={tone.test} title="Report17" lines={['measured 0.43 L/s']} /><Page x={208} y={100} w={184} h={58} tone={tone.sim} title="Sim17" lines={['predicted 0.46 L/s']} />
    <Arrow x1={100} y1={64} x2={100} y2={96} color={tone.stop} /><Cross x={120} y={80} /><path d="M300 64V96" stroke={tone.sim} strokeWidth="2" strokeDasharray="4 4" /><Label x={308} y={85} anchor="start" size={13} tone={tone.sim}>came from</Label>
    <Tick x={24} y={186} /><Label x={42} y={191} anchor="start" size={13}>The graph is linked and the serial check passes.</Label>
    <Cross x={24} y={212} /><Label x={42} y={217} anchor="start" size={13} tone={tone.stop}>The cited report does not say 0.46.</Label>
  </>;
}

export default {
  'release-gate': [256, SnapshotCheck], 'nothing-selected': [216, NothingSelected],
  'shacl-validation': [208, ShapeOverNode], 'four-serials': [206, FourSerials], 'report-points-back': [180, ReportPointsBack],
  'compare-three-views': [274, OneCut], 'three-questions': [316, ThreeQuestions], 'claim-against-source': [228, ClaimAgainstSource],
};
