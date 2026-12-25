import React from 'react';
import {
  Arrow, c, Cell, Cross, EditorNote, Head, Label, Lanes, Lines, Note, Page, Region, Rule, Slots, Tick, tone,
} from '../parts.jsx';

function FirstWireThenCall() {
  return <Lanes lanes={[{ name: 'Startup' }, { name: 'Check' }, { name: 'Clock' }]} x={70} w={314} y={34} gap={70} foot={14} domain={[0, 100]}
    messages={[{ from: 0, to: 2, at: 4, arrive: 14, tone: tone.swap, dash: '5 4', label: '1. choose', along: 0.22 }, { from: 0, to: 1, at: 26, arrive: 32, tone: tone.swap, dash: '5 4', label: '2. build', along: 0.5 }, { from: 1, to: 2, at: 66, arrive: 71, tone: tone.call, label: 'time?', side: 'left', along: 0.65, dx: 4 }, { from: 2, to: 1, at: 80, arrive: 85, tone: tone.good, label: '12:01', along: 0.4 }]}
    spans={[{ lane: 1, from: 60, to: 94, tone: tone.part }]}>
    {(px, laneY) => <><path d={`M${px(55)} 22V${laneY(2) + 14}`} stroke={tone.rest} strokeDasharray="3 4" /><Note x={px(28)} y={laneY(2) + 32}>once, at the start</Note><Note x={px(78)} y={laneY(2) + 32}>for each reading</Note><Label x={px(77)} y={laneY(1) - 14} size={13}>reading arrives</Label></>}
  </Lanes>;
}

function ChooseTheTime() {
  const row = (y, title, clock, rows, colour) => <g><Head y={y}>{title}</Head><Cell x={8} y={y + 24} w={104} h={40} tone={tone.swap} strong>{clock}</Cell><Arrow x1={114} y1={y + 44} x2={142} y2={y + 44} color={tone.swap} /><Cell x={146} y={y + 24} w={96} h={40} tone={tone.part}>60 s check</Cell>{rows.map(([when, result, tint], index) => <g key={when + index}><Label x={256} y={y + 38 + index * 28} anchor="start" size={13} mono>{when}</Label><Label x={330} y={y + 38 + index * 28} anchor="start" size={13} tone={tint}>{result}</Label></g>)}</g>;
  return <>
    <Label x={392} y={16} anchor="end" size={13}>reading from 12:00:00</Label>{row(34, 'Test with the real clock', 'real clock', [['12:01:00', 'fresh', tone.good], ['12:01:01', 'stale', tone.fault]])}<Note x={8} y={118} anchor="start">Which one you get depends on when it runs.</Note>
    <Rule y={132} />{row(154, 'Test with a clock it sets itself', 'fixed clock', [['12:01:00', 'fresh', tone.good], ['12:01:01', 'stale', tone.good]])}<Note x={8} y={238} anchor="start">The same two answers, whenever the test runs.</Note>
  </>;
}

function FailEarlyOrLate() {
  return <Lanes lanes={[{ name: 'Look-up' }, { name: 'Passed in' }]} x={74} w={310} y={48} gap={84} foot={26} domain={[8, 15]} ticks={[8, 10, 12, 14]} format={value => `${String(value).padStart(2, '0')}:00`}
    spans={[{ lane: 0, from: 8, to: 14.3, tone: tone.part, label: 'runs, nobody knows' }]}
    events={[{ lane: 0, at: 14.3, label: 'no clock found', tone: tone.fault, anchor: 'end', dx: 8 }, { lane: 1, at: 8, label: 'refuses to start: no clock', tone: tone.good, anchor: 'start' }]}>
    {(px, laneY) => <><Cross x={px(14.3)} y={laneY(0)} /><Note x={px(8)} y={20} anchor="start">The clock is missing in both programs.</Note><Label x={px(8) + 10} y={laneY(1) + 20} anchor="start" size={13}>someone fixes it at once</Label></>}
  </Lanes>;
}

function OneStepPicksTheReader() {
  return <>
    <Head y={16}>Factory Method: one importer, one open step</Head>{['make reader', 'read', 'validate', 'save'].map((name, index) => { const x = [8, 132, 220, 322][index]; const w = [104, 68, 82, 70][index]; return <g key={name}><Cell x={x} y={30} w={w} h={36} tone={index ? tone.part : tone.swap} dash={index ? undefined : '5 4'} strong={!index}>{name}</Cell>{index < 3 && <Arrow x1={x + w + 2} y1={48} x2={x + w + 17} y2={48} color={tone.call} />}</g>; })}
    {[['text importer', 'text reader', 8], ['binary importer', 'binary reader', 208]].map(([maker, product, x], index) => <g key={maker}><Arrow x1={x + 60} y1={106} x2={index ? 88 : 60} y2={70} color={tone.swap} dashed="5 4" /><Cell x={x} y={110} w={118} h={32} tone={tone.swap}>{maker}</Cell><Arrow x1={x + 59} y1={144} x2={x + 59} y2={164} color={tone.good} /><Cell x={x} y={168} w={118} h={32} tone={tone.good}>{product}</Cell></g>)}<Note x={76} y={159} anchor="start">makes</Note><Note x={276} y={159} anchor="start">makes</Note>
    <Rule y={214} /><Head y={236}>Abstract Factory: one choice, a whole pair</Head><Cell x={8} y={267} w={104} h={36} tone={tone.swap} strong>B factory</Cell><Region x={158} y={254} w={234} h={62} label="same format" tone={tone.good} dash="0" />{['B reader', 'B writer'].map((name, index) => <Cell key={name} x={170 + index * 110} y={271} w={100} h={34} tone={tone.good}>{name}</Cell>)}<Arrow x1={114} y1={285} x2={154} y2={285} color={tone.good} /><Note x={134} y={276}>makes</Note>
  </>;
}

function MatchingPair() {
  const row = (y, title, writer, saved, ok) => <g><Head y={y}>{title}</Head><Page x={8} y={y + 14} w={52} h={42} tone={tone.stored} lines={['', 'B']} gap={8} /><Arrow x1={62} y1={y + 35} x2={86} y2={y + 35} color={tone.call} /><Cell x={90} y={y + 18} w={78} h={34} tone={tone.swap}>B reader</Cell><Arrow x1={170} y1={y + 35} x2={196} y2={y + 35} color={tone.call} /><Cell x={200} y={y + 18} w={78} h={34} tone={ok ? tone.swap : tone.fault} strong={!ok}>{writer} writer</Cell><Arrow x1={280} y1={y + 35} x2={304} y2={y + 35} color={ok ? tone.good : tone.fault} /><Page x={308} y={y + 14} w={52} h={42} tone={ok ? tone.good : tone.fault} strong lines={['', saved]} gap={8} />{ok ? <Tick x={380} y={y + 35} /> : <Cross x={380} y={y + 35} />}</g>;
  return <>{row(16, 'Two separate choices', 'A', 'A', false)}<Label x={8} y={90} anchor="start" size={13} tone={tone.fault}>You open a B file, and it is saved as A.</Label><Rule y={104} />{row(126, 'One choice: the B factory', 'B', 'B', true)}<path d="M129 192v14h110v-14" fill="none" stroke={tone.swap} strokeWidth="1.8" /><Label x={184} y={224} size={13} tone={tone.swap}>both come from one factory</Label></>;
}

function CollectThenBuild() {
  const steps = ['file: PDF', 'colour: grey', 'password: yes'];
  return <>
    <Head y={16}>Screens</Head>{steps.map((step, index) => <g key={step}><Cell x={8} y={28 + index * 44} w={120} h={32} tone={tone.call}>{step}</Cell><Arrow x1={130} y1={44 + index * 44} x2={168} y2={66 + index * 22} color={tone.call} /></g>)}
    <Region x={172} y={42} w={92} h={92} label="builder" tone={tone.part} dash="0" fill={0.1} /><Lines x={218} y={82} lines={['collects,', 'then checks']} /><Label x={218} y={122} size={13} mono>build()</Label>
    <Arrow x1={266} y1={74} x2={296} y2={50} color={tone.good} /><Arrow x1={266} y1={104} x2={296} y2={128} color={tone.fault} /><Page x={300} y={22} w={92} h={56} tone={tone.good} title="settings" lines={['ready']} strong /><Cell x={300} y={112} w={92} h={34} tone={tone.fault} dash="4 3">refused</Cell><Note x={346} y={164}>image file with</Note><Note x={346} y={181}>a password</Note>
  </>;
}

function CopyTheStyleToo() {
  const pair = (x, title, shared) => <g><Head x={x} y={16}>{title}</Head><EditorNote x={x + 12} y={54} w={52} h={38} colour={shared ? tone.swap : tone.part} /><EditorNote x={x + 108} y={54} w={52} h={38} colour={tone.swap} /><Label x={x + 38} y={45} size={13}>original</Label><Label x={x + 134} y={45} size={13}>copy</Label>
    {shared ? <><Arrow x1={x + 38} y1={96} x2={x + 74} y2={126} color={tone.rest} /><Arrow x1={x + 134} y1={96} x2={x + 98} y2={126} color={tone.rest} /><Cell x={x + 44} y={130} w={84} h={32} tone={tone.swap} strong>gold</Cell></> : <><Arrow x1={x + 38} y1={96} x2={x + 38} y2={126} color={tone.rest} /><Arrow x1={x + 134} y1={96} x2={x + 134} y2={126} color={tone.rest} /><Cell x={x} y={130} w={76} h={32} tone={tone.part}>blue</Cell><Cell x={x + 96} y={130} w={76} h={32} tone={tone.swap} strong>gold</Cell></>}</g>;
  return <>{pair(8, 'One style for both', true)}<path d="M200 8V190" stroke={c.line} strokeWidth="1.5" />{pair(214, 'A style for each', false)}<Label x={8} y={186} anchor="start" size={13} tone={tone.fault}>the original turns gold too</Label><Label x={214} y={186} anchor="start" size={13} tone={tone.good}>only the copy turns gold</Label></>;
}

function TestsThatShare() {
  return <Lanes lanes={[{ name: 'Settings' }, { name: 'Tests' }]} x={70} w={314} y={44} gap={66} foot={16} domain={[0, 100]}
    spans={[{ lane: 0, from: 0, to: 28, tone: tone.stored, label: '°C' }, { lane: 0, from: 28, to: 100, tone: tone.fault, label: '°F, one object for all' }, { lane: 1, from: 6, to: 40, tone: tone.good, label: 'test 1' }, { lane: 1, from: 56, to: 92, tone: tone.fault, label: 'test 2' }]}>
    {(px, laneY) => <><Arrow x1={px(20)} y1={laneY(1) - 10} x2={px(28)} y2={laneY(0) + 11} color={tone.call} /><Label x={px(22)} y={laneY(0) + 34} anchor="end" size={13}>set °F</Label><Arrow x1={px(66)} y1={laneY(0) + 10} x2={px(74)} y2={laneY(1) - 11} color={tone.fault} /><Label x={px(72)} y={laneY(0) + 34} anchor="start" size={13}>°F</Label><Label x={px(0)} y={18} anchor="start" size={13} weight={700}>One shared settings object</Label><Label x={px(74)} y={laneY(1) + 28} size={13} tone={tone.fault}>expected °C, fails</Label><Rule y={156} /><Label x={8} y={178} anchor="start" size={13} weight={700}>Each test gets its own</Label>{[['test 1', '°F'], ['test 2', '°C']].map(([name, unit], index) => <g key={name}><Cell x={8 + index * 196} y={190} w={78} h={32} tone={tone.good}>{name}</Cell><Arrow x1={122 + index * 196} y1={206} x2={90 + index * 196} y2={206} color={tone.swap} /><Cell x={126 + index * 196} y={190} w={52} h={32} tone={tone.stored}>{unit}</Cell></g>)}</>}
  </Lanes>;
}

export default {
  'pat-dependency-injection-ioc': [216, FirstWireThenCall],
  'choose-the-time': [246, ChooseTheTime],
  'fail-early-or-late': [184, FailEarlyOrLate],
  'pat-creational-patterns-modern': [328, OneStepPicksTheReader],
  'matching-pair': [232, MatchingPair],
  'collect-then-build': [190, CollectThenBuild],
  'copy-the-style-too': [196, CopyTheStyleToo],
  'tests-that-share': [230, TestsThatShare],
};
