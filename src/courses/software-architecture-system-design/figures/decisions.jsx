import React from 'react';
import {
  Arrow, c, Cell, Cross, Curve, Device, FigurePlot, Head, Label, Lanes, Lines, Note, Padlock, Page, Region, Rule, Tick, tone,
} from '../parts.jsx';

function CheckWhereItCounts() {
  return <>
    <Page x={8} y={28} w={128} h={70} title="Web page" lines={['cancel R401', 'I am Branch A']} tone={tone.request} /><Page x={8} y={124} w={128} h={70} title="Staff importer" lines={['cancel R401', 'I am Branch A']} tone={tone.request} />
    <path d="M176 14V206" stroke={tone.limit} strokeWidth="2.6" strokeDasharray="7 5" /><Label x={176} y={224} size={13} tone={tone.limit}>trust boundary</Label>
    <Arrow x1={138} y1={63} x2={208} y2={92} color={tone.request} /><Arrow x1={138} y1={159} x2={208} y2={130} color={tone.request} />
    <Region x={212} y={52} w={180} h={118} label="Bookings" tone={tone.part} dash="0" fill={0.1} /><Label x={224} y={82} anchor="start" size={13}>signed in for</Label><Cell x={322} y={66} w={58} h={26} tone={tone.request} strong>A</Cell><Label x={224} y={116} anchor="start" size={13}>R401 is stored for</Label><Cell x={346} y={100} w={34} h={26} tone={tone.stored} strong>B</Cell><Label x={236} y={152} anchor="start" size={13} tone={tone.fault}>not the same: refused</Label><Cross x={224} y={147} size={5} />
    <Note x={302} y={192}>one check for both ways in</Note>
  </>;
}

function OnlyTheKeysYouNeed() {
  const doors = ['cancel', 'send', 'count'];
  const rows = [['Staff', [true, false, true]], ['Reminder worker', [false, true, false]], ['Report reader', [false, false, true]]];
  return <>
    {['cancel a booking', 'send reminders', 'read counts'].map((name, index) => <Lines key={name} x={184 + index * 82} y={16} gap={15} lines={[name.split(' ').slice(0, -1).join(' '), name.split(' ').at(-1)]} />)}
    {rows.map(([who, rights], row) => { const y = 46 + row * 44; return <g key={who}><Label x={8} y={y + 21} anchor="start" size={13} weight={700}>{who}</Label>{rights.map((may, index) => <g key={doors[index]}><rect x={152 + index * 82} y={y} width="64" height="32" rx="4" fill={may ? tone.good : tone.rest} fillOpacity={may ? 0.2 : 0.06} stroke={may ? tone.good : tone.rest} strokeWidth="1.6" strokeDasharray={may ? undefined : '3 3'} />{may ? <Tick x={184 + index * 82} y={y + 16} /> : <Padlock x={184 + index * 82} y={y + 15} tone={tone.rest} />}</g>)}</g>; })}
    <Lines x={8} y={196} anchor="start" lines={['Someone who steals the worker’s password', 'still cannot cancel a booking.']} />
  </>;
}

function SayNoWhenUnsure() {
  return <Lanes lanes={[{ name: 'Staff' }, { name: 'Bookings' }, { name: 'Rules', sub: 'service', down: [[0, 100]] }, { name: 'Counts', sub: 'page' }]} x={76} w={308} y={36} gap={62} foot={22} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 4, arrive: 12, tone: tone.request, label: 'cancel R401', along: 0.4 }, { from: 1, to: 2, at: 16, arrive: 24, tone: tone.request }, { from: 1, to: 0, at: 58, arrive: 66, tone: tone.fault, label: 'refused', along: 0.5 }]}
    spans={[{ lane: 1, from: 16, to: 56, tone: tone.limit, label: 'no answer' }, { lane: 3, from: 4, to: 98, tone: tone.good, label: 'still readable: 14 rooms free' }]}
    events={[{ lane: 1, at: 74, label: 'refusal noted in the log', tone: tone.stored, below: true }]} />;
}

function CountAgainstTheCeiling() {
  const px = value => 104 + value * 5.4;
  const rows = [['One release', [['booking', 24, tone.part], ['worker', 8, tone.stored]], 32], ['Own service', [['booking', 24, tone.part], ['reminders', 16, tone.stored]], 40]];
  return <>
    {rows.map(([name, parts, total], index) => { const y = 48 + index * 58; let at = 0; return <g key={name}><Label x={96} y={y + 21} anchor="end" size={13} weight={700}>{name}</Label>{parts.map(([part, count, colour]) => { const from = at; at += count; return <g key={part}><Cell x={px(from)} y={y} w={px(count) - px(0)} h={32} tone={colour}>{part.length > 7 || count > 8 ? part : count}</Cell>{part === 'worker' && <Note x={px(from) + 21} y={y + 48}>worker</Note>}</g>; })}<Label x={px(total) + 8} y={y + 21} anchor="start" size={13} mono>{total}</Label></g>; })}
    <Label x={px(39) - 16} y={24} anchor="end" size={13} tone={tone.limit}>limit</Label>{[39, 48].map(value => <g key={value}><path d={`M${px(value)} 34V46M${px(value)} 82V104M${px(value)} 138V152`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" /><Label x={px(value)} y={24} size={13} tone={tone.limit} mono>{value}</Label></g>)}
    <path d="M104 152H392" stroke={tone.rest} />{[0, 10, 20, 30, 40, 50].map(value => <Note key={value} x={px(value)} y={169} mono>{value}</Note>)}<Note x={239} y={188}>database connections</Note>
  </>;
}

function OneKnobTwoEffects() {
  const block = (x, title, worker, drain, wait) => <g><Head x={x} y={16}>{title}</Head>{Array.from({ length: 40 }, (_, index) => <rect key={index} x={x + (index % 10) * 17} y={28 + Math.floor(index / 10) * 17} width="13" height="13" rx="2" fill={index < 40 - worker ? tone.part : tone.stored} fillOpacity=".35" stroke={index < 40 - worker ? tone.part : tone.stored} strokeWidth="1.4" />)}
    <Note x={x} y={118} anchor="start">old reminders are gone in</Note><rect x={x} y={125} width={drain * 6} height="16" rx="2" fill={tone.stored} fillOpacity=".3" stroke={tone.stored} strokeWidth="1.6" /><Label x={x + drain * 6 + 7} y={138} anchor="start" size={13}>{drain} s</Label>
    <Note x={x} y={166} anchor="start">a booking takes</Note><rect x={x} y={173} width={wait * 220} height="16" rx="2" fill={wait > 0.4 ? tone.fault : tone.part} fillOpacity=".3" stroke={wait > 0.4 ? tone.fault : tone.part} strokeWidth="1.6" /><Label x={x + wait * 220 + 7} y={186} anchor="start" size={13} tone={wait > 0.4 ? tone.fault : c.ink}>{wait.toFixed(2)} s</Label></g>;
  return <>{block(8, '8 of 40 for reminders', 8, 20, 0.21)}{block(216, '20 of 40 for reminders', 20, 6, 0.52)}<path d="M200 8V196" stroke={c.line} strokeWidth="1.5" /></>;
}

function WeighTheRatings() {
  const px = value => 116 + value * 52;
  const row = (y, name, isolation, simplicity) => { const first = isolation / 2; const second = simplicity / 2; return <g><Label x={108} y={y + 21} anchor="end" size={13} weight={700}>{name}</Label><Cell x={px(0)} y={y} w={px(first) - px(0)} h={32} tone={tone.part}>{`½ × ${isolation}`}</Cell><Cell x={px(first)} y={y} w={px(second) - px(0)} h={32} tone={tone.good}>{`½ × ${simplicity}`}</Cell><Label x={px(first + second) + 8} y={y + 21} anchor="start" size={13} mono>{(first + second).toFixed(1)}</Label></g>; };
  return <>
    <Cell x={116} y={8} w={14} h={14} tone={tone.part} /><Label x={136} y={20} anchor="start" size={13}>isolation</Label><Cell x={226} y={8} w={14} h={14} tone={tone.good} /><Label x={246} y={20} anchor="start" size={13}>simplicity</Label>
    {row(36, 'One release', 3, 5)}{row(84, 'Own service', 5, 2)}<path d={`M${px(0)} 126H${px(5)}`} stroke={tone.rest} />{[0, 1, 2, 3, 4, 5].map(value => <Note key={value} x={px(value)} y={143} mono>{value}</Note>)}<Note x={px(2.5)} y={162}>score when both weigh the same</Note>
  </>;
}

function RecordOnOnePage() {
  const notes = [[60, 'what forced a choice'], [112, 'what was chosen'], [146, 'what else was considered'], [198, 'what it costs us'], [266, 'when to look again']];
  return <>
    <Page x={8} y={8} w={236} h={296} tone={tone.stored} title="ADR-007, accepted 14 May" lines={['', 'Confirm bookings while', 'reminders are down.', '', 'Reminders run in their own', 'process, in the same release.', 'Not an own service: it needs', '40 connections, 39 are allowed.', '', 'One release date for both.', 'We watch the oldest reminder.', '', 'Reopen if the limit changes, or', 'the busiest second is above', '50/s two weeks in a row.']} />
    {notes.map(([y, text]) => <g key={text}><Arrow x1={286} y1={y} x2={250} y2={y} color={tone.limit} width={1.6} /><Lines x={290} y={y + (text.length > 17 ? -3 : 5)} anchor="start" gap={15} weight={550} lines={text.length > 17 ? [text.split(' ').slice(0, 2).join(' '), text.split(' ').slice(2).join(' ')] : [text]} /></g>)}
  </>;
}

function TwoWeeksInARow() {
  const weeks = [31, 44, 53, 47, 52, 56];
  return <FigurePlot x={44} y={34} w={336} h={140} xDomain={[0, 6]} yDomain={[0, 70]} xTicks={weeks.map((_, index) => [index + 0.5, String(index + 1)])} yTicks={[0, 25, 50]} xLabel="week" yLabel="most reminders in a second">
    {(px, py) => <>{weeks.map((value, index) => <g key={index}><rect x={px(index + 0.2)} y={py(value)} width={px(0.6) - px(0)} height={py(0) - py(value)} fill={value > 50 ? tone.fault : tone.part} fillOpacity=".4" stroke={value > 50 ? tone.fault : tone.part} strokeWidth="1.6" /><Label x={px(index + 0.5)} y={Math.max(py(value) + 17, py(50) + 20)} size={13} mono halo="none">{value}</Label></g>)}<path d={`M${px(0)} ${py(50)}H${px(6)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Label x={px(0.06)} y={py(50) - 6} anchor="start" size={13} tone={tone.limit}>tested: 50</Label><path d={`M${px(4.1)} ${py(9)}H${px(5.9)}`} stroke={tone.limit} strokeWidth="3" /><Label x={px(5)} y={py(14)} size={13} tone={tone.limit}>reopen</Label></>}
  </FigurePlot>;
}

function TheNewRecordPointsBack() {
  return <Lanes lanes={[{ name: 'Limit' }, { name: 'ADR-007' }, { name: 'ADR-012' }]} x={72} w={312} y={34} gap={64} foot={24} domain={[5, 12]} ticks={[5, 7, 9, 11]} format={value => ({ 5: 'May', 7: 'Jul', 9: 'Sep', 11: 'Nov' })[value]}
    spans={[{ lane: 0, from: 5, to: 8, tone: tone.limit, label: '39 connections' }, { lane: 0, from: 8.05, to: 12, tone: tone.limit, label: '48 connections' }, { lane: 1, from: 5.4, to: 9.5, tone: tone.good, label: 'accepted' }, { lane: 1, from: 9.55, to: 12, tone: tone.rest, dash: '4 3', label: 'superseded' }, { lane: 2, from: 9.5, to: 12, tone: tone.good, label: 'accepted' }]}>
    {(px, laneY) => <><Arrow x1={px(8)} y1={laneY(0) + 12} x2={px(8)} y2={laneY(1) - 12} color={tone.limit} /><Label x={px(8.1)} y={laneY(0) + 37} anchor="start" size={13} tone={tone.limit}>compare again</Label><Arrow x1={px(10.7)} y1={laneY(1) + 11} x2={px(10.7)} y2={laneY(2) - 12} color={tone.rest} /><Label x={px(10.5)} y={laneY(1) + 38} anchor="end" size={13}>replaced by</Label></>}
  </Lanes>;
}

export default {
  'defensive-architecture': [232, CheckWhereItCounts],
  'only-the-keys-you-need': [222, OnlyTheKeysYouNeed],
  'say-no-when-unsure': [250, SayNoWhenUnsure],
  'evaluating-tradeoffs': [196, CountAgainstTheCeiling],
  'one-knob-two-effects': [202, OneKnobTwoEffects],
  'weigh-the-ratings': [170, WeighTheRatings],
  'architecture-decisions': [312, RecordOnOnePage],
  'two-weeks-in-a-row': [220, TwoWeeksInARow],
  'new-record-points-back': [204, TheNewRecordPointsBack],
};
