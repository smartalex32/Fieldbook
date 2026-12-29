import React from 'react';
import {
  Arrow, c, Cell, Cross, Head, Label, Lines, Note, Page, Pointer, Region, Rule, Slots, Tick, tone,
} from '../parts.jsx';

function TheForgottenPlace() {
  const places = [['Exporter', '60', 'stale', true], ['Details', '60', 'stale', true], ['Table', '90', 'fresh', false]];
  return <>
    <Head y={16}>The limit changes from 90 s to 60 s</Head><Label x={176} y={40} size={13}>its limit</Label><Label x={318} y={40} size={13}>reading of 61 s</Label>
    {places.map(([name, limit, result, ok], index) => { const y = 50 + index * 42; return <g key={name}><Label x={8} y={y + 21} anchor="start" size={13} weight={700}>{name}</Label><Cell x={100} y={y} w={152} h={32} tone={ok ? tone.part : tone.fault} strong={!ok} mono>{`age <= ${limit}`}</Cell><Arrow x1={256} y1={y + 16} x2={276} y2={y + 16} color={tone.rest} /><Cell x={280} y={y} w={76} h={32} tone={ok ? tone.good : tone.fault} strong={!ok}>{result}</Cell>{ok ? <Tick x={376} y={y + 16} size={5} /> : <Cross x={376} y={y + 16} size={5} />}</g>; })}<Label x={8} y={196} anchor="start" size={13} tone={tone.fault}>Two of three copies were edited.</Label>
  </>;
}

function OnePartKnowsAll() {
  const jobs = [['reads packets', tone.part], ['checks age', tone.part], ['writes rows', tone.part], ['draws chart', tone.swap]];
  return <>
    <Region x={8} y={20} w={170} h={176} label="Importer" tone={tone.fault} dash="0" fill={0.06} />{jobs.map(([name, colour], index) => <Cell key={name} x={22} y={36 + index * 38} w={142} h={30} tone={colour} strong={index === 3}>{name}</Cell>)}
    <Arrow x1={250} y1={165} x2={168} y2={165} color={tone.swap} /><Lines x={258} y={160} anchor="start" lines={['new chart', 'colours']} tone={tone.swap} />{[0, 1, 2].map(index => <path key={index} d={`M170 ${51 + index * 38}h26`} stroke={tone.fault} strokeWidth="1.8" strokeDasharray="4 3" />)}<path d="M196 51V127" stroke={tone.fault} strokeWidth="1.8" /><Lines x={208} y={76} anchor="start" lines={['has to be tested again,', 'although nobody', 'asked for it']} tone={tone.fault} />
  </>;
}

function SevenDoorsOneUsed() {
  return <>
    <Head y={16}>Seven places to customise</Head><Region x={8} y={34} w={384} h={58} label="renderer" tone={tone.part} dash="0" />{Array.from({ length: 7 }, (_, index) => <Cell key={index} x={18 + index * 53} y={50} w={46} h={30} tone={index === 2 ? tone.good : tone.rest} strong={index === 2} dash={index === 2 ? undefined : '3 4'}>{index === 2 ? 'used' : ''}</Cell>)}<Note x={200} y={112}>six are empty in the only subclass</Note>
    <Rule y={124} /><Head y={146}>What the callers need</Head><Region x={8} y={164} w={384} h={58} label="renderer" tone={tone.part} dash="0" /><Cell x={124} y={180} w={46} h={30} tone={tone.good} strong>used</Cell><Note x={190} y={200} anchor="start">less to read, less to keep</Note>
  </>;
}

const pieces = { clock: tone.stored, limit: tone.swap, compare: tone.part };
function ThreeJobsMoveApart() {
  const chip = (x, y, name, w = 56) => <Cell key={x + ':' + y} x={x} y={y} w={w} h={24} tone={pieces[name]} strong>{name}</Cell>;
  const head = (y, stage, text) => <><Label x={8} y={y} anchor="start" size={13} weight={700}>{stage}</Label><Note x={24} y={y} anchor="start">{text}</Note></>;
  const w = 62;
  return <>
    {head(16, '0', 'everything three times')}{[0, 1, 2].map(row => <g key={row}>{['clock', 'limit', 'compare'].map((name, index) => chip(24 + index * w, 26 + row * 26, name, w - 2))}</g>)}
    <Rule y={112} />{head(132, '1', 'one function compares')}{[0, 1, 2].map(row => <g key={row}>{chip(24, 142 + row * 26, 'clock', w - 2)}{chip(24 + w, 142 + row * 26, 'limit', w - 2)}<path d={`M${26 + 2 * w} ${154 + row * 26}L232 180`} stroke={tone.call} strokeWidth="1.8" /></g>)}{chip(236, 168, 'compare', 70)}
    <Rule y={228} />{head(248, '2', 'a table holds the limits')}{chip(24, 262, 'clock', w - 2)}<Arrow x1={86} y1={274} x2={112} y2={274} color={tone.call} />{chip(116, 262, 'limit', 100)}<Note x={166} y={302}>table: 60, 30, 300</Note><Arrow x1={218} y1={274} x2={232} y2={274} color={tone.call} />{chip(236, 262, 'compare', 70)}
    <Rule y={314} />{head(334, '3', 'the clock comes from outside')}<Cell x={24} y={348} w={78} h={24} tone={pieces.clock} strong dash="5 4">clock</Cell><Arrow x1={104} y1={360} x2={138} y2={360} color={tone.stored} dashed="5 4" /><Region x={142} y={340} w={174} h={40} tone={tone.rest} dash="0" />{chip(150, 348, 'limit', 72)}{chip(236, 348, 'compare', 70)}<Note x={63} y={392}>startup or test</Note>
  </>;
}

function CasesAtTheEdge() {
  const rows = [['mast', 30], ['surface', 60], ['archive', 300]]; const px = value => 82 + Math.min(value, 90) * 2.2 + (value > 90 ? 20 + (value - 299) * 26 : 0);
  return <>
    {rows.map(([name, limit], index) => { const y = 40 + index * 50; return <g key={name}><Label x={72} y={y + 5} anchor="end" size={13} weight={700}>{name}</Label><path d={`M${px(0)} ${y}H${px(limit)}`} stroke={tone.good} strokeWidth="9" strokeOpacity=".35" /><path d={`M${px(limit)} ${y}H374`} stroke={tone.rest} strokeWidth="9" strokeOpacity=".3" /><path d={`M${px(limit) + 1} ${y - 13}v26`} stroke={tone.swap} strokeWidth="2.4" /><circle cx={px(limit) - 5} cy={y} r="5" fill={tone.good} /><circle cx={px(limit) + 9} cy={y} r="5" fill={tone.fault} /><Label x={px(limit) - 6} y={y - 16} anchor="end" size={13} mono>{limit}</Label><Label x={px(limit) + 8} y={y - 16} anchor="start" size={13} mono>{limit + 1}</Label></g>; })}
    <circle cx="92" cy="180" r="5" fill={tone.good} /><Label x={102} y={185} anchor="start" size={13}>must be fresh</Label><circle cx="212" cy="180" r="5" fill={tone.fault} /><Label x={222} y={185} anchor="start" size={13}>must be stale</Label><Note x={228} y={208}>age in seconds, the long bar is shortened</Note>
  </>;
}

function WhichCheckComesFirst() {
  const row = (y, title, first, second, answer, colour) => <g><Head y={y}>{title}</Head><Cell x={8} y={y + 14} w={112} h={34} tone={tone.part} strong>{first}</Cell><Arrow x1={64} y1={y + 50} x2={64} y2={y + 70} color={colour} /><Cell x={14} y={y + 73} w={100} h={28} tone={colour} strong>{answer}</Cell><Arrow x1={122} y1={y + 31} x2={150} y2={y + 31} color={tone.rest} dashed="3 4" /><Cell x={154} y={y + 14} w={112} h={34} tone={tone.rest} dash="3 4">{second}</Cell><Note x={210} y={y + 66}>never reached</Note></g>;
  return <>
    <Page x={286} y={30} w={106} h={62} tone={tone.call} title="one reading" lines={['channel ?', 'time 1001']} gap={16} />
    {row(16, 'Before', 'channel known?', 'in the future?', 'unsupported', tone.good)}<Rule y={130} />{row(152, 'After swapping the checks', 'in the future?', 'channel known?', 'future', tone.fault)}<Lines x={286} y={216} anchor="start" lines={['same input,', 'other answer']} tone={tone.fault} />
  </>;
}

function PacketFindsItsDecoder() {
  return <>
    <Page x={8} y={28} w={120} h={80} tone={tone.call} title="packet" lines={['binary/v1', 'Hill, s 100', '[0, 183]']} mono gap={16} /><Head x={196} y={16}>Registry</Head>
    {['json/v1', 'legacy/v1', 'binary/v1'].map((name, index) => <Cell key={name} x={196} y={28 + index * 30} w={90} h={28} tone={index === 2 ? tone.swap : tone.rest} strong={index === 2} mono>{name}</Cell>)}<Arrow x1={130} y1={60} x2={192} y2={100} color={tone.call} /><Arrow x1={288} y1={102} x2={312} y2={102} color={tone.swap} /><Cell x={316} y={84} w={76} h={34} tone={tone.swap} strong>decoder</Cell>
    <Arrow x1={354} y1={120} x2={354} y2={150} color={tone.good} /><Cell x={312} y={154} w={80} h={32} tone={tone.good} mono>18.3</Cell><Arrow x1={310} y1={170} x2={284} y2={170} color={tone.good} /><Cell x={166} y={154} w={114} h={32} tone={tone.part} strong>check the whole</Cell><Arrow x1={164} y1={170} x2={134} y2={170} color={tone.good} /><Page x={8} y={136} w={122} h={66} tone={tone.good} title="accepted" lines={['Hill, s 100', '18.3 °C']} strong />
  </>;
}

function TwoWaysToRefuse() {
  const row = (y, format, payload, known, answer) => <g><Page x={8} y={y} w={104} h={52} tone={tone.call} lines={[format, payload]} mono /><Arrow x1={114} y1={y + 26} x2={138} y2={y + 26} color={tone.call} /><Cell x={142} y={y + 9} w={92} h={34} tone={known ? tone.good : tone.fault}>{known ? 'registered' : 'not found'}</Cell>{known ? <><Arrow x1={236} y1={y + 26} x2={256} y2={y + 26} color={tone.call} /><Cell x={260} y={y + 9} w={132} h={34} tone={tone.fault}>needs two bytes</Cell></> : null}<Label x={known ? 326 : 188} y={y + 62} size={13} tone={tone.fault} mono>{answer}</Label></g>;
  return <>{row(10, 'binary/v2', '[0, 183]', false, 'unsupported')}<Rule y={86} />{row(98, 'binary/v1', '[183]', true, 'invalid')}</>;
}

function WhoHasToEdit() {
  return <>
    <Head y={16}>One team, one release: a switch</Head><Region x={8} y={34} w={384} h={52} label="our code" tone={tone.part} dash="0" />{['json', 'legacy', 'binary', '+ xml'].map((name, index) => <Cell key={name} x={20 + index * 92} y={48} w={82} h={28} tone={index === 3 ? tone.swap : tone.part} strong={index === 3}>{name}</Cell>)}
    <Rule y={102} /><Head y={124}>Another team adds formats: a registry</Head><Region x={8} y={142} w={236} h={52} label="our code" tone={tone.part} dash="0" /><Cell x={20} y={156} w={212} h={28} tone={tone.part}>look up, decode, check</Cell><Region x={284} y={142} w={108} h={52} label="their code" tone={tone.swap} /><Cell x={294} y={156} w={88} h={28} tone={tone.swap} strong>+ xml</Cell><Arrow x1={282} y1={170} x2={248} y2={170} color={tone.swap} dashed="5 4" /><Label x={264} y={214} size={13} tone={tone.swap}>registers at startup</Label>
  </>;
}

function CountTheEdits() {
  const options = [['one function', [['export', true]]], ['a Visitor', [['note', true], ['box', true], ['visitor', true]]], ['a registry', [['registry', true], ['startup', true], ['note rule', true], ['box rule', true]]]];
  return <>
    <Head y={16}>Places to write or edit for one new export</Head>{options.map(([name, files], index) => { const y = 32 + index * 48; return <g key={name}><Label x={86} y={y + 21} anchor="end" size={13} weight={700}>{name}</Label>{files.map(([file], position) => <Cell key={file} x={94 + position * 75} y={y} w={70} h={32} tone={index ? tone.swap : tone.good} strong={!index}>{file}</Cell>)}</g>; })}<Label x={8} y={194} anchor="start" size={13}>All three do the job. There is only one job today.</Label>
  </>;
}

function ShortDecision() {
  return <Page x={8} y={8} w={384} h={198} tone={tone.stored} title="Export for the drawing editor" lines={['Situation: notes and rectangles, both are ours.', 'Decision: one function that handles both.', 'Also considered: a Visitor. It needs an accept', 'method on each shape first.', 'Checked by: the note keeps its text, the', 'rectangle keeps its width.', '', 'Look again when another team wants to add', 'shapes without changing our editor.']} gap={17} />;
}

function KeepOnlyWhatYouUse() {
  const edits = [['Ana', 'move', '4 → 10'], ['Ben', 'colour', 'blue → gold']];
  return <><Head y={16}>“Go back to an earlier drawing”</Head><Slots x={8} y={28} w={74} h={34} gap={4} items={['drawing 1', 'drawing 2', 'drawing 3']} tone={tone.stored} /><Note x={392} y={50} anchor="end">snapshots</Note><Rule y={76} />
    <Head y={98}>“Who changed what, and undo it exactly”</Head>{['who', 'what', 'before → after'].map((name, index) => <Note key={name} x={[36, 101, 188][index]} y={120}>{name}</Note>)}
    {edits.map(([who, what, values], index) => { const y = 128 + index * 38; return <g key={who}><Cell x={8} y={y} w={56} h={32} tone={tone.call}>{who}</Cell><Cell x={66} y={y} w={70} h={32} tone={tone.call}>{what}</Cell><Cell x={138} y={y} w={100} h={32} tone={tone.stored}>{values}</Cell></g>; })}<Note x={392} y={157} anchor="end">command +</Note><Note x={392} y={174} anchor="end">saved state</Note></>;
}

export default {
  'pat-code-smells-antipatterns': [204, TheForgottenPlace],
  'one-part-knows-all': [206, OnePartKnowsAll],
  'seven-doors-one-used': [230, SevenDoorsOneUsed],
  'pat-refactoring-toward-patterns': [400, ThreeJobsMoveApart],
  'cases-at-the-edge': [216, CasesAtTheEdge],
  'which-check-comes-first': [262, WhichCheckComesFirst],
  'pat-extensible-plugin-architectures': [210, PacketFindsItsDecoder],
  'two-ways-to-refuse': [170, TwoWaysToRefuse],
  'who-has-to-edit': [222, WhoHasToEdit],
  'pat-selection-tradeoffs-adrs': [202, CountTheEdits],
  'short-decision': [214, ShortDecision],
  'keep-only-what-you-use': [206, KeepOnlyWhatYouUse],
};
