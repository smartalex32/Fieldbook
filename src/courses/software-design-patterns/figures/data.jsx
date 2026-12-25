import React from 'react';
import {
  Arrow, c, Cell, Code, Cross, EditorNote, EditorRect, Head, Label, Lanes, Lines, Note, Page, Region, Rule, Screen, Slots, Tick, tone,
} from '../parts.jsx';

function RowOrColumn() {
  const kinds = ['note', 'box']; const operations = ['move', 'draw', 'export'];
  const grid = (x, title, added, sub) => { const cols = added === 'kind' ? ['note', 'box', 'line'] : kinds; const rows = added === 'kind' ? operations.slice(0, 2) : operations; const w = added === 'kind' ? 40 : 52; return <g><Head x={x} y={16}>{title}</Head>{cols.map((name, index) => <Label key={name} x={x + 54 + w / 2 + index * w} y={40} size={13}>{name}</Label>)}{rows.map((row, r) => <g key={row}><Label x={x + 48} y={68 + r * 36} anchor="end" size={13}>{row}</Label>{cols.map((col, k) => { const fresh = added === 'kind' ? k === 2 : r === 2; return <Cell key={col} x={x + 54 + k * w} y={48 + r * 36} w={w - 4} h={30} tone={fresh ? tone.swap : tone.part} strong={fresh}>{fresh ? 'new' : ''}</Cell>; })}</g>)}<Lines x={x} y={176} anchor="start" lines={sub} weight={550} /></g>; };
  return <>{grid(8, 'A new operation', 'operation', ['One new row, in one', 'visitor or function.'])}<path d="M200 8V196" stroke={c.line} strokeWidth="1.5" />{grid(214, 'A new kind', 'kind', ['Every operation has', 'to be edited.'])}</>;
}

function AcceptThenVisit() {
  const row = (y, title, kind, does, back) => <g transform={`translate(0 ${y})`}><Head y={16}>{title}</Head><Lanes lanes={[{ name: 'Document' }, { name: kind }, { name: 'Move', sub: 'visitor' }]} x={84} w={300} y={42} gap={50} foot={0} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 3, arrive: 11, tone: tone.call, label: 'accept(move)', along: 0.45 }, { from: 1, to: 2, at: 15, arrive: 23, tone: tone.call, label: `visit(this ${kind.toLowerCase()})`, along: 0.45 }, { from: 2, to: 1, at: 70, arrive: 78, tone: tone.good }, { from: 1, to: 0, at: 82, arrive: 90, tone: tone.good, label: back, side: 'left', along: 0.5 }]}
    spans={[{ lane: 2, from: 23, to: 70, tone: tone.swap, label: does }]} /></g>;
  return <>{row(0, 'A note picks the method for notes', 'Note', 'keeps the text', 'x = 10, “Hall”')}<Rule y={166} />{row(172, 'A rectangle picks the other one', 'Rectangle', 'keeps the width', 'x = 10, width 7')}</>;
}

function OneOfTheseAllOfThose() {
  const card = (x, tag, fields, shape, colour, dash) => <g><rect x={x} y={34} width="118" height="104" rx="5" fill={colour} fillOpacity=".06" stroke={colour} strokeWidth="1.8" strokeDasharray={dash} />{shape}<Label x={x + 10} y={56} anchor="start" size={13} mono weight={700} tone={colour}>{tag}</Label>{fields.map((field, index) => <Label key={field} x={x + 10} y={82 + index * 20} anchor="start" size={13} mono weight={500}>{field}</Label>)}</g>;
  return <>
    <Head y={16}>A node is one of these</Head>{card(8, 'note', ['x: 4', 'text: “Hall”'], <EditorNote x={90} y={42} w={28} h={20} />, tone.part)}<Label x={134} y={90} size={13} weight={700}>or</Label>{card(142, 'rect', ['x: 4', 'width: 7'], <EditorRect x={222} y={42} w={28} h={20} />, tone.part)}<Label x={268} y={90} size={13} weight={700}>or</Label>{card(276, 'line', ['x: 4', 'length: 9'], <path d="M354 60L384 44" stroke={tone.swap} strokeWidth="2.4" />, tone.swap, '5 4')}
    <Rule y={152} /><Label x={8} y={174} anchor="start" size={13}>move:</Label>{['note', 'rect'].map((name, index) => <g key={name}><Cell x={56 + index * 84} y={158} w={62} h={26} tone={tone.good}>{name}</Cell><Tick x={128 + index * 84} y={171} size={4} /></g>)}<Cell x={224} y={158} w={62} h={26} tone={tone.fault} dash="4 3">line</Cell><Label x={296} y={175} anchor="start" size={13} tone={tone.fault}>case missing</Label>
  </>;
}

function BothMustPass() {
  const tree = (x, title, age, results, ok) => <g><Head x={x} y={16}>{title}</Head><Note x={x} y={35} anchor="start">{age}</Note><Cell x={x + 52} y={48} w={78} h={32} tone={ok ? tone.good : tone.fault} strong>AND</Cell><Arrow x1={x + 72} y1={82} x2={x + 42} y2={110} color={tone.call} /><Arrow x1={x + 110} y1={82} x2={x + 140} y2={110} color={tone.call} />{[['fresh?', results[0]], ['Hill?', results[1]]].map(([name, pass], index) => <g key={name}><Cell x={x + index * 96} y={114} w={84} h={32} tone={pass ? tone.good : tone.fault}>{name}</Cell><Label x={x + 42 + index * 96} y={164} size={13} tone={pass ? tone.good : tone.fault}>{pass ? 'yes' : 'no'}</Label></g>)}<Label x={x + 142} y={69} anchor="start" size={13} tone={ok ? tone.good : tone.fault}>{ok ? 'yes' : 'no'}</Label></g>;
  return <>{tree(8, 'Hill, 20 s old', 'limit 60 s', [true, true], true)}<path d="M200 8V170" stroke={c.line} strokeWidth="1.5" />{tree(212, 'Hill, 90 s old', 'limit 60 s', [false, true], false)}</>;
}

function FromTextToRow() {
  const steps = [['message', '“183”', 'text, tenths', tone.call], ['read', '183', 'a number', tone.part], ['convert', '18.3 °C', 'the app’s unit', tone.part], ['row', '18.3', 'temperature_c', tone.stored]];
  return <>{steps.map(([name, value, note, colour], index) => { const x = 8 + index * 100; return <g key={name}><Label x={x + 42} y={18} size={13} weight={700}>{name}</Label><Cell x={x} y={30} w={84} h={40} tone={colour} strong mono>{value}</Cell><Note x={x + 42} y={90}>{note}</Note>{index < 3 && <Arrow x1={x + 85} y1={50} x2={x + 98} y2={50} color={tone.rest} />}</g>; })}
    <path d="M250 98v8" stroke={tone.rest} strokeWidth="1.6" /><Label x={250} y={121} size={13}>number, station and time are checked here</Label><Label x={8} y={150} anchor="start" size={13}>Hill’s latest pointer:</Label><Cell x={150} y={132} w={74} h={28} tone={tone.rest} dash="4 3">110</Cell><Arrow x1={228} y1={146} x2={252} y2={146} color={tone.stored} /><Cell x={256} y={132} w={74} h={28} tone={tone.stored} strong>120</Cell>
  </>;
}

function SameReadingThreeForms() {
  return <>
    {[['DTO', 'as it arrives', ['id: "Hill"', 'time: "120"', 'temp: "183"'], tone.call, 8, 110], ['Observation', 'what the app means', ['Hill', 'second 120', '18.3 °C'], tone.part, 140, 108], ['Row', 'as it is stored', ['station: Hill', 'second: 120', 'temperature_c:', '18.3'], tone.stored, 266, 126]].map(([name, what, lines, colour, x, w]) => <g key={name}><Label x={x + w / 2} y={16} size={13} weight={700}>{name}</Label><Page x={x} y={44} w={w} h={88} tone={colour} lines={lines} mono /><Note x={x + w / 2} y={34}>{what}</Note></g>)}
    <Arrow x1={119} y1={88} x2={137} y2={88} color={tone.rest} /><Arrow x1={250} y1={80} x2={264} y2={80} color={tone.rest} /><Arrow x1={264} y1={96} x2={250} y2={96} color={tone.rest} /><Label x={128} y={152} size={13}>check</Label><Label x={259} y={152} size={13}>data mapper</Label><Rule y={164} /><Label x={8} y={186} anchor="start" size={13}>A repository hands out observations, never rows.</Label>
  </>;
}

function BothOrNeither() {
  const row = (y, title, history, latest, note, colour, frame) => <g><Head y={y}>{title}</Head>{frame && <rect x="8" y={y + 10} width="224" height="50" rx="6" fill="none" stroke={tone.stored} strokeWidth="1.8" strokeDasharray="6 4" />}<Cell x={16} y={y + 18} w={94} h={34} tone={frame ? tone.rest : tone.good} dash={frame ? '4 3' : undefined}>save reading</Cell><Cell x={128} y={y + 18} w={94} h={34} tone={tone.fault} strong>set latest</Cell><Cross x={222} y={y + 18} />
    <Label x={248} y={y + 26} anchor="start" size={13}>history</Label><Slots x={302} y={y + 10} w={42} h={24} items={history} tone={tone.stored} mono /><Label x={248} y={y + 56} anchor="start" size={13}>latest</Label><Cell x={302} y={y + 40} w={42} h={24} tone={tone.stored} mono>{latest}</Cell><Label x={8} y={y + 82} anchor="start" size={13} tone={colour}>{note}</Label></g>;
  return <>{row(16, 'Two separate commits', ['110', { label: '120', tone: tone.fault, strong: true }], '110', 'History has a reading that “latest” ignores.', tone.fault)}<Rule y={112} />{row(134, 'One transaction', ['110', { label: '', dash: '3 4', tone: tone.rest }], '110', 'Both changes are undone. The two still agree.', tone.good, true)}</>;
}

function SamePromiseTwoStores() {
  return <>
    <Cell x={8} y={74} w={86} h={40} tone={tone.part}>chart</Cell><Arrow x1={96} y1={94} x2={128} y2={94} color={tone.call} /><Cell x={132} y={74} w={98} h={40} tone={tone.swap} strong mono>latestFor</Cell><Label x={181} y={64} size={13} tone={tone.swap}>port</Label>
    {[['database', 30], ['test archive', 118]].map(([name, y]) => <g key={name}><Arrow x1={232} y1={94} x2={270} y2={y + 20} color={tone.call} /><Cell x={274} y={y} w={118} h={40} tone={tone.stored}>{name}</Cell></g>)}
    <Rule y={176} />{[['no readings', 'empty', tone.good], ['store is down', 'error', tone.fault]].map(([when, reply, colour], index) => <g key={when}><Label x={8 + index * 196} y={200} anchor="start" size={13}>{when}</Label><Arrow x1={98 + index * 196} y1={195} x2={122 + index * 196} y2={195} color={colour} /><Label x={130 + index * 196} y={200} anchor="start" size={13} tone={colour}>{reply}</Label></g>)}<Note x={200} y={222}>true for both stores</Note>
  </>;
}

function RefreshTravels() {
  return <Lanes lanes={[{ name: 'View' }, { name: 'Controller' }, { name: 'Model' }]} x={80} w={304} y={38} gap={68} foot={16} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 10, arrive: 16, tone: tone.call, label: 'Refresh', along: 0.45 }, { from: 1, to: 2, at: 26, arrive: 32, tone: tone.call, label: 'fetch Hill', along: 0.45 }, { from: 2, to: 0, at: 66, arrive: 80, tone: tone.good, label: '18.3 °C', along: 0.25 }]}
    spans={[{ lane: 0, from: 0, to: 80, tone: tone.rest, label: 'shows 17.9' }, { lane: 0, from: 81, to: 100, tone: tone.good, label: '18.3' }, { lane: 2, from: 33, to: 66, tone: tone.part, label: 'gets and checks' }]} />;
}

function TwoCopiesOrOneOwner() {
  return <>
    <Head y={16}>Each part keeps its own copy</Head><Screen x={8} y={44} w={150} h={54} title="Picker, fresh only" lines={['River', 'North']} /><Screen x={242} y={44} w={150} h={54} title="Details" lines={['Hill selected', '(stale)']} tone={tone.fault} /><Cross x={200} y={68} size={8} /><Label x={8} y={128} anchor="start" size={13} tone={tone.fault}>Hill is hidden here and still selected there.</Label>
    <Rule y={142} /><Head y={164}>The parent owns both values</Head><Cell x={90} y={178} w={220} h={34} tone={tone.stored} strong>fresh only, nothing selected</Cell><Arrow x1={150} y1={214} x2={96} y2={236} color={tone.good} /><Arrow x1={250} y1={214} x2={304} y2={236} color={tone.good} /><Screen x={8} y={240} w={150} h={46} lines={['River', 'North']} tone={tone.good} /><Screen x={242} y={240} w={150} h={46} lines={['choose a station']} tone={tone.good} />
  </>;
}

function EachPickerItsOwn() {
  const picker = (x, name, selected) => <g><Region x={x} y={18} w={184} h={158} label={name} tone={tone.stored} dash="0" /><Cell x={x + 32} y={38} w={120} h={32} tone={tone.stored} strong>selected: {selected}</Cell>{['Hill', 'River'].map((station, index) => <Cell key={station} x={x + 12} y={92 + index * 34} w={70} h={28} tone={station === selected ? tone.good : tone.rest} strong={station === selected}>{station}</Cell>)}<Page x={x + 100} y={92} w={72} h={62} tone={tone.good} title={selected} lines={[selected === 'Hill' ? '18.3 °C' : '14.0 °C']} /><Arrow x1={x + 70} y1={72} x2={x + 50} y2={90} color={tone.rest} /><Arrow x1={x + 114} y1={72} x2={x + 134} y2={90} color={tone.rest} /></g>;
  return <>{picker(8, 'picker 1', 'Hill')}{picker(208, 'picker 2', 'River')}</>;
}

export default {
  'pat-functional-alternatives-adts': [334, AcceptThenVisit],
  'row-or-column': [202, RowOrColumn],
  'one-of-these': [192, OneOfTheseAllOfThose],
  'both-must-pass': [174, BothMustPass],
  'from-text-to-row': [168, FromTextToRow],
  'same-reading-three-forms': [196, SameReadingThreeForms],
  'pat-enterprise-data-boundaries': [226, BothOrNeither],
  'same-promise-two-stores': [230, SamePromiseTwoStores],
  'refresh-travels': [198, RefreshTravels],
  'pat-frontend-component-patterns': [298, TwoCopiesOrOneOwner],
  'each-picker-its-own': [184, EachPickerItsOwn],
};
