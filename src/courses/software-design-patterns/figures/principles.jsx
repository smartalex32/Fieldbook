import React from 'react';
import {
  Arrow, c, Cell, Code, Cross, EditorNote, EditorRect, Head, Label, Lanes, Lines, Note, Padlock, Page, Pointer, Region, Rule, Ruler, Slots, Tick, tone,
} from '../parts.jsx';

function ThreeAnswersOrOne() {
  return <>
    <Head y={16}>Each screen sorts the readings itself</Head><Slots x={8} y={48} w={44} h={30} items={['17', '18']} tone={tone.stored} mono /><Note x={52} y={95}>both 10:00</Note>
    {[['Badge', '18', tone.good], ['Table', '17', tone.fault], ['Chart', '18', tone.good]].map(([name, answer, colour], index) => { const y = 28 + index * 32; return <g key={name}><Arrow x1={186} y1={y + 14} x2={104} y2={63 + (index - 1) * 8} color={tone.call} /><Cell x={190} y={y} w={92} h={28} tone={tone.part}>{name} sorts</Cell><Arrow x1={284} y1={y + 14} x2={312} y2={y + 14} color={colour} /><Cell x={316} y={y} w={44} h={28} tone={colour} strong mono>{answer}</Cell>{index === 1 && <Cross x={378} y={y + 14} />}</g>; })}
    <Rule y={136} /><Head y={158}>The archive owns the rule for ties</Head><Region x={8} y={178} w={126} h={86} label="archive" tone={tone.part} dash="0" fill={0.1} /><Slots x={27} y={192} w={44} h={28} items={['17', { label: '18', strong: true }]} tone={tone.stored} mono /><Label x={71} y={246} size={13}>later arrival wins</Label>
    {['Badge', 'Table', 'Chart'].map((name, index) => { const y = 170 + index * 32; return <g key={name}><Arrow x1={226} y1={y + 14} x2={138} y2={221 + (index - 1) * 10} color={tone.call} /><Cell x={230} y={y} w={52} h={28} tone={tone.part}>{name}</Cell><Arrow x1={284} y1={y + 14} x2={312} y2={y + 14} color={tone.good} /><Cell x={316} y={y} w={44} h={28} tone={tone.good} strong mono>18</Cell></g>; })}
  </>;
}

function ReturnACopy() {
  const row = (y, title, own, given, note, colour) => <g><Head y={y}>{title}</Head><Label x={8} y={y + 32} anchor="start" size={13}>archive</Label><Slots x={70} y={y + 12} w={38} h={30} items={own} tone={tone.stored} mono />{given}<Label x={8} y={y + 64} anchor="start" size={13} tone={colour}>{note}</Label></g>;
  return <>
    {row(16, 'The archive hands out its own list', ['16', { label: '', dash: '3 4', tone: tone.fault }, '18'], <><Arrow x1={236} y1={43} x2={192} y2={43} color={tone.fault} /><Label x={242} y={48} anchor="start" size={13}>screen</Label><Cell x={296} y={28} w={96} h={30} tone={tone.fault}>delete 17</Cell></>, 'Reading 17 is gone for everyone.', tone.fault)}
    <Rule y={92} />
    {row(114, 'The archive hands out a read-only copy', ['16', '17', '18'], <><Label x={222} y={146} anchor="start" size={13}>screen</Label><Slots x={274} y={126} w={38} h={30} items={['16', '17', '18']} tone={tone.good} mono /></>, 'The screen can read its copy and break nothing.', tone.good)}<Padlock x={204} y={138} tone={tone.good} />
  </>;
}

function BehindTheSeam() {
  const box = (y, title, how, work, colour) => <g><Region x={210} y={y} w={182} h={72} label={title} tone={tone.swap} dash="5 4" /><Label x={301} y={y + 30} size={13}>{how}</Label>{work.map((on, index) => <rect key={index} x={226 + index * 19} y={y + 42} width="15" height="18" rx="2" fill={on ? colour : c.plot} fillOpacity=".4" stroke={on ? colour : tone.rest} strokeDasharray={on ? undefined : '2 2'} />)}</g>;
  return <>
    <Page x={8} y={54} w={118} h={74} title="Badge" lines={['latestFor(', '  "Hill")']} mono tone={tone.part} />
    <path d="M168 14V178" stroke={tone.swap} strokeWidth="2.6" strokeDasharray="7 5" /><Label x={168} y={196} size={13} tone={tone.swap}>seam</Label>
    <Arrow x1={128} y1={80} x2={206} y2={56} color={tone.call} /><Arrow x1={128} y1={102} x2={206} y2={136} color={tone.call} dashed="5 4" />
    {box(14, 'this week', 'sorts every reading', Array(8).fill(true), tone.stored)}{box(102, 'next week', 'keeps only the latest', [false, false, false, false, false, false, false, true], tone.good)}
    <Note x={8} y={152} anchor="start">not edited</Note>
  </>;
}

function OneTestTwoArchives() {
  const steps = [['read Hill', 'empty', 'error', false], ['add 18.3', 'saved', 'saved', true], ['read Hill', '18.3', '18.3', true]];
  return <>
    <Head y={16}>The same steps</Head><Label x={204} y={16} size={13} weight={700}>first archive</Label><Label x={336} y={16} size={13} weight={700}>replacement</Label>
    {steps.map(([step, first, second, ok], index) => { const y = 30 + index * 46; return <g key={index}><Cell x={8} y={y} w={110} h={32} tone={tone.call}>{step}</Cell><Arrow x1={122} y1={y + 16} x2={150} y2={y + 16} color={tone.rest} /><Cell x={154} y={y} w={100} h={32} tone={tone.good}>{first}</Cell><Cell x={286} y={y} w={76} h={32} tone={ok ? tone.good : tone.fault} strong={!ok}>{second}</Cell>{ok ? <Tick x={380} y={y + 16} size={5} /> : <Cross x={380} y={y + 16} size={5} />}</g>; })}
    <Label x={8} y={188} anchor="start" size={13}>Types match in both. The promise about a new</Label><Label x={8} y={205} anchor="start" size={13}>station, “you get an empty result”, does not.</Label>
  </>;
}

function ANewReaderJoins() {
  const readers = [['CSV', tone.part, undefined], ['JSON', tone.part, undefined], ['XML', tone.swap, '5 4']];
  return <>
    <Head y={16}>Readers of files</Head>{readers.map(([name, colour, dash], index) => { const y = 30 + index * 44; return <g key={name}><Cell x={8} y={y} w={92} h={32} tone={colour} dash={dash} strong={index === 2}>{name}</Cell><Arrow x1={102} y1={y + 16} x2={174} y2={82 + (index - 1) * 12} color={index === 2 ? tone.swap : tone.call} /></g>; })}<Label x={54} y={168} size={13} tone={tone.swap}>new</Label>
    <Region x={178} y={44} w={104} h={78} label="importer" tone={tone.part} dash="0" fill={0.12} /><Lines x={230} y={74} lines={['valid station?', 'valid time?', 'valid value?']} /><Arrow x1={284} y1={83} x2={318} y2={83} color={tone.good} /><Cell x={322} y={66} w={70} h={34} tone={tone.stored}>archive</Cell>
    <Note x={230} y={144}>same checks for all,</Note><Note x={230} y={161}>nothing edited here</Note>
  </>;
}

function WhoNamesWhom() {
  return <>
    <Head y={16}>The exporter names the vendor’s type</Head><Cell x={8} y={30} w={110} h={36} tone={tone.part}>Exporter</Cell><Arrow x1={120} y1={48} x2={270} y2={48} color={tone.fault} dashed="5 4" /><Label x={195} y={41} size={13}>VendorRow</Label><Cell x={274} y={30} w={118} h={36} tone={tone.stored}>vendor database</Cell>
    <Label x={8} y={88} anchor="start" size={13} tone={tone.fault}>Another database means editing the exporter.</Label>
    <Rule y={102} /><Head y={124}>The exporter names what it needs</Head><Cell x={8} y={138} w={110} h={36} tone={tone.part}>Exporter</Cell><Arrow x1={120} y1={156} x2={150} y2={156} color={tone.swap} dashed="5 4" /><Cell x={154} y={138} w={90} h={36} tone={tone.swap} strong>Archive</Cell><Arrow x1={270} y1={156} x2={248} y2={156} color={tone.swap} dashed="5 4" /><Cell x={274} y={138} w={118} h={36} tone={tone.part}>adapter</Cell><Arrow x1={333} y1={176} x2={333} y2={196} color={tone.call} /><Cell x={274} y={200} w={118} h={32} tone={tone.stored}>vendor database</Cell>
    <Label x={8} y={204} anchor="start" size={13} tone={tone.good}>Another database means</Label><Label x={8} y={221} anchor="start" size={13} tone={tone.good}>another adapter.</Label>
  </>;
}

function SixOrFive() {
  const rules = ['grid', 'guide', 'free'];
  const shape = (index, x, y) => index ? <EditorRect x={x} y={y} w={30} h={22} /> : <EditorNote x={x} y={y} w={30} h={22} />;
  return <>
    <Head y={16}>A class for each pair: 6</Head>{[0, 1].map(kind => rules.map((rule, index) => <g key={kind + rule}><rect x={8 + index * 62} y={28 + kind * 62} width="56" height="54" rx="4" fill={tone.part} fillOpacity=".06" stroke={tone.part} strokeWidth="1.5" />{shape(kind, 21 + index * 62, 34 + kind * 62)}<Label x={36 + index * 62} y={74 + kind * 62} size={13}>{rule}</Label></g>))}
    <path d="M204 8V152" stroke={c.line} strokeWidth="1.5" /><Head x={218} y={16}>Shapes and rules: 2 + 3</Head>
    {[0, 1].map(kind => <g key={kind}><rect x={218} y={28 + kind * 62} width="56" height="54" rx="4" fill={tone.part} fillOpacity=".06" stroke={tone.part} strokeWidth="1.5" />{shape(kind, 231, 44 + kind * 62)}</g>)}
    {rules.map((rule, index) => <g key={rule}><Cell x={330} y={28 + index * 42} w={62} h={32} tone={tone.swap}>{rule}</Cell>{[0, 1].map(kind => <path key={kind} d={`M276 ${55 + kind * 62}L328 ${44 + index * 42}`} stroke={tone.rest} strokeWidth="1.4" />)}</g>)}
  </>;
}

function AskThenStore() {
  const px = value => 40 + value * 17;
  return <>
    <Ruler y={92} px={px} to={20} step={5} /><EditorNote x={px(4)} y={58} w={34} h={28} dash="4 3" colour={tone.rest} /><EditorNote x={px(10)} y={58} w={34} h={28} colour={tone.good} />
    <Pointer x={px(4)} y={54} length={18} tone={tone.rest} label="was 4" /><Pointer x={px(10)} y={54} length={18} tone={tone.good} label="lands on 10" dx={-8} /><Pointer x={px(13)} y={54} length={34} tone={tone.call} label="dragged to 13" anchor="start" dx={-6} />
    <Rule y={124} /><Cell x={8} y={142} w={96} h={36} tone={tone.part} strong>note</Cell><Cell x={296} y={142} w={96} h={36} tone={tone.swap} strong>grid rule</Cell><Arrow x1={106} y1={152} x2={292} y2={152} color={tone.call} /><Arrow x1={292} y1={168} x2={106} y2={168} color={tone.good} /><Label x={200} y={146} size={13} mono>snap(13)</Label><Label x={200} y={186} size={13} mono>10</Label><Label x={56} y={198} size={13}>stores x = 10</Label><Label x={344} y={198} size={13}>stores nothing</Label>
  </>;
}

function TheBaseChanges() {
  const row = (y, title, calls, log, colour) => <g><Head y={y}>{title}</Head><Cell x={8} y={y + 14} w={112} h={34} tone={tone.part}>base: drag</Cell>{Array.from({ length: calls }, (_, index) => <g key={index}><Arrow x1={122} y1={y + 31 + index * 12} x2={196} y2={y + 31 + index * 12} color={tone.call} /></g>)}<Label x={159} y={y + 25} size={13} mono>move</Label><Cell x={200} y={y + 14} w={96} h={34} tone={tone.part}>subclass</Cell><Slots x={312} y={y + 16} w={38} h={30} items={log} tone={colour} /></g>;
  return <>{row(16, 'Version 1 calls move once', 1, ['log'], tone.good)}<Rule y={78} />{row(100, 'Version 2 calls move twice', 2, ['log', 'log'], tone.fault)}<Label x={8} y={172} anchor="start" size={13} tone={tone.fault}>One drag, two entries. The subclass was not edited.</Label></>;
}

function SameTypeOtherMeaning() {
  const row = (y, body, result, ok) => <g><Page x={8} y={y} w={176} h={50} lines={['number → number', body]} mono tone={tone.swap} /><Tick x={202} y={y + 25} /><Arrow x1={218} y1={y + 25} x2={262} y2={y + 25} color={tone.call} /><Label x={240} y={y + 17} size={13} mono>13</Label><Cell x={266} y={y + 8} w={58} h={34} tone={ok ? tone.good : tone.fault} strong mono>{result}</Cell>{ok ? <Tick x={348} y={y + 25} /> : <Cross x={348} y={y + 25} />}</g>;
  return <><Label x={202} y={16} size={13} weight={700}>type</Label><Label x={334} y={16} size={13} weight={700}>on the grid?</Label>{row(26, 'round(x/10)*10', '10', true)}{row(92, 'round(x)*10', '130', false)}<Label x={8} y={168} anchor="start" size={13}>The type checker accepts both. Only a test sees 130.</Label></>;
}

export default {
  'pat-coupling-cohesion-deep-modules': [272, ThreeAnswersOrOne],
  'return-a-copy': [186, ReturnACopy],
  'behind-the-seam': [204, BehindTheSeam],
  'pat-solid-principles-tradeoffs': [214, OneTestTwoArchives],
  'a-new-reader-joins': [178, ANewReaderJoins],
  'who-names-whom': [240, WhoNamesWhom],
  'pat-composition-over-inheritance': [156, SixOrFive],
  'ask-then-store': [206, AskThenStore],
  'the-base-changes': [180, TheBaseChanges],
  'same-type-other-meaning': [178, SameTypeOtherMeaning],
};
