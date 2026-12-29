import React from 'react';
import {
  Arrow, c, Cell, Head, Label, Lanes, Note, Page, Rule, Screen, tone, Wire,
} from '../parts.jsx';

function RenamedField() {
  return <>
    <Head y={16}>Before the update</Head><Page x={8} y={28} w={150} h={48} tone={tone.message} lines={['waterLevel: 1.6']} /><Arrow x1={162} y1={52} x2={286} y2={52} color={tone.message} /><Label x={224} y={42} size={13}>reads waterLevel</Label><Screen x={294} y={30} w={92} h={40} lines={['1.6 m']} tone={tone.work} />
    <Rule y={98} />
    <Head y={122}>After the update</Head><Page x={8} y={134} w={150} h={48} tone={tone.fault} lines={['level: 1.6']} /><Arrow x1={162} y1={158} x2={286} y2={158} color={tone.message} /><Label x={224} y={148} size={13}>reads waterLevel</Label><Screen x={294} y={136} w={92} h={40} lines={['']} tone={tone.fault} /><Note x={200} y={206}>Every byte arrived. The display is blank.</Note>
  </>;
}

function OldMessagesArriveLater() {
  return <Lanes lanes={[{ name: 'Gateway' }, { name: 'Consumer' }]} x={76} w={310} y={40} gap={86} foot={30} domain={[0, 100]}
    spans={[{ lane: 0, from: 4, to: 50, tone: tone.stored, label: 'offline: stores v1' }, { lane: 1, from: 0, to: 34, tone: tone.work, label: 'reads v1' }, { lane: 1, from: 36, to: 98, tone: tone.work }]}
    messages={[{ from: 0, to: 1, at: 54, arrive: 62, label: 'v1', tone: tone.message, along: 0.4, side: 'left' }, { from: 0, to: 1, at: 66, arrive: 74, label: 'v1', tone: tone.message, along: 0.4 }, { from: 0, to: 1, at: 86, arrive: 94, label: 'v2', tone: tone.ack, along: 0.4, side: 'left' }]}>
    {(px, laneY) => <><Label x={px(48)} y={laneY(1) + 5} size={13} halo="none">upgraded</Label><Note x={px(50)} y={laneY(1) + 30}>The new consumer still has to read old messages.</Note></>}
  </Lanes>;
}

function SameReadingTwoFormats() {
  const bytes = [['0A', 'field 1, text'], ['02', '2 long'], ['30 37', '“07”'], ['11', 'field 2, number'], ['9A 99 99 99 99 99 F9 3F', '1.6']];
  return <>
    <Head y={16}>JSON: 28 bytes of text</Head><Cell x={8} y={26} w={280} h={32} tone={tone.message} mono>{'{"station":"07","level":1.6}'}</Cell><Note x={300} y={47} anchor="start">names inside</Note>
    <Rule y={76} />
    <Head y={98}>Protobuf: 13 bytes</Head>
    {[[0, 8, 30], [1, 38, 30], [2, 68, 56], [3, 124, 30], [4, 154, 206]].map(([index, x, w]) => <Cell key={x} x={x} y={108} w={w} h={32} mono tone={index === 0 || index === 3 ? tone.limit : tone.message} strong={index === 0 || index === 3}>{bytes[index][0]}</Cell>)}
    <path d="M23 142v14M139 142v14" stroke={tone.limit} strokeWidth="1.8" /><Label x={8} y={170} anchor="start" size={13} tone={tone.limit}>field 1</Label><Label x={139} y={170} size={13} tone={tone.limit}>field 2</Label><Label x={96} y={170} size={13}>“07”</Label><Label x={257} y={170} size={13}>1.6</Label>
    <Note x={8} y={196} anchor="start">The names station and level are only in the schema.</Note>
  </>;
}

function WriterAndReaderSchema() {
  return <>
    <Page x={8} y={16} w={118} h={72} tone={tone.message} title="writer schema" lines={['station', 'level']} /><Page x={274} y={16} w={118} h={88} tone={tone.work} title="reader schema" lines={['station', 'level', 'salinity = none']} />
    <Cell x={142} y={34} w={116} h={34} tone={tone.stored} mono>04 30 37 9A…</Cell><Note x={200} y={24}>Avro bytes</Note><Note x={200} y={86}>no names, no tags</Note>
    <Wire d="M66 92V136H120" tone={tone.message} /><Wire d="M334 108V136H282" tone={tone.work} /><Wire d="M200 92V116" tone={tone.stored} />
    <Page x={122} y={118} w={158} h={76} tone={tone.ack} strong title="what is read" lines={['07, 1.6 m', 'salinity: none']} />
  </>;
}

function NumberWithoutUnit() {
  return <>
    <Cell x={156} y={14} w={88} h={34} tone={tone.message} strong mono>3.4</Cell><Arrow x1={170} y1={50} x2={98} y2={78} color={tone.message} /><Arrow x1={230} y1={50} x2={302} y2={78} color={tone.message} />
    <path d="M20 190H176M224 190H380" stroke={tone.machine} strokeWidth="2" />
    <rect x="68" y="98" width="60" height="92" fill={tone.work} fillOpacity=".25" stroke={tone.work} /><Label x={98} y={148} size={13} halo="none">3.4 m</Label>
    <rect x="272" y="188.5" width="60" height="1" fill={tone.work} stroke={tone.work} strokeWidth=".6" /><Label x={302} y={176} size={13}>3.4 cm</Label>
    <Note x={200} y={214}>The format is right in both cases.</Note>
  </>;
}

function BackwardAndForward() {
  return <>
    <Label x={66} y={18} size={13} weight={700}>Data</Label><Label x={334} y={18} size={13} weight={700}>Reader</Label>
    <Cell x={16} y={34} w={100} h={38} tone={tone.message}>old, v1</Cell><Cell x={16} y={146} w={100} h={38} tone={tone.message} strong>new, v2</Cell><Cell x={284} y={34} w={100} h={38} tone={tone.work}>old, v1</Cell><Cell x={284} y={146} w={100} h={38} tone={tone.work} strong>new, v2</Cell>
    <Arrow x1={118} y1={60} x2={280} y2={156} color={tone.stored} width={2.8} /><Arrow x1={118} y1={158} x2={280} y2={62} color={tone.limit} width={2.8} />
    <Label x={130} y={60} anchor="start" size={13} tone={tone.stored}>backward</Label><Label x={130} y={172} anchor="start" size={13} tone={tone.limit}>forward</Label>
    <Note x={200} y={212}>Compatibility is about a pair, never about one version.</Note>
  </>;
}

function DefaultFillsGap() {
  return <>
    <Head y={16}>Old record, new reader</Head>
    <Cell x={8} y={28} w={66} h={30} tone={tone.message}>07</Cell><Cell x={78} y={28} w={66} h={30} tone={tone.message}>1.6</Cell><Arrow x1={152} y1={43} x2={186} y2={43} color={tone.machine} /><Cell x={194} y={28} w={56} h={30} tone={tone.work}>07</Cell><Cell x={254} y={28} w={56} h={30} tone={tone.work}>1.6</Cell><Cell x={314} y={28} w={78} h={30} tone={tone.ack} strong>none</Cell><Label x={353} y={76} size={13} tone={tone.ack}>default</Label>
    <Rule y={90} /><Head y={112}>New record, old reader</Head>
    <Cell x={8} y={124} w={50} h={30} tone={tone.message}>07</Cell><Cell x={62} y={124} w={50} h={30} tone={tone.message}>1.6</Cell><Cell x={116} y={124} w={50} h={30} tone={tone.message} strong>31.4</Cell><Arrow x1={172} y1={139} x2={200} y2={139} color={tone.machine} /><Cell x={208} y={124} w={56} h={30} tone={tone.work}>07</Cell><Cell x={268} y={124} w={56} h={30} tone={tone.work}>1.6</Cell><Label x={141} y={172} size={13} tone={c.muted}>skipped</Label>
  </>;
}

function NeverReuseNumber() {
  return <>
    <Cell x={8} y={34} w={108} h={34} tone={tone.stored} mono>7 : 31</Cell><Note x={62} y={24}>stored last year</Note>
    <Arrow x1={118} y1={44} x2={206} y2={30} color={tone.machine} /><Arrow x1={118} y1={58} x2={206} y2={96} color={tone.fault} />
    <Page x={212} y={8} w={180} h={44} tone={tone.message} lines={['old schema: 7 = salinity']} /><Page x={212} y={76} w={180} h={44} tone={tone.fault} lines={['new schema: 7 = battery']} />
    <Label x={302} y={142} size={13} tone={tone.fault}>battery at 31 percent?</Label>
    <Rule y={156} /><Cell x={8} y={170} w={384} h={32} tone={tone.ack} mono>reserved 7;</Cell><Note x={200} y={222}>Now nobody can use the number again by accident.</Note>
  </>;
}

const clock = hour => 28 + (hour - 7) * 42;
function ThreeTimes() {
  return <>
    <path d={`M${clock(7)} 100H${clock(15.4)}`} stroke={tone.machine} strokeWidth="2" />{[8, 10, 12].map(hour => <g key={hour}><path d={`M${clock(hour)} 96v8`} stroke={tone.machine} strokeWidth="2" /><Note x={clock(hour)} y={122} mono>{String(hour).padStart(2, '0')}:00</Note></g>)}
    <circle cx={clock(8.03)} cy="100" r="6" fill={tone.message} /><circle cx={clock(14.02)} cy="100" r="6" fill={tone.stored} /><circle cx={clock(14.34)} cy="100" r="6" fill={tone.work} />
    <path d={`M${clock(8.2)} 100H${clock(13.8)}`} stroke={tone.limit} strokeWidth="5" strokeOpacity=".6" /><Label x={clock(11)} y={86} size={13} tone={tone.limit}>waits at the gateway</Label>
    <Label x={clock(8.03) - 20} y={58} anchor="start" size={13} tone={tone.message}>measured 08:02</Label><path d={`M${clock(8.03)} 64V92`} stroke={tone.message} />
    <Label x={clock(14.02) + 10} y={38} anchor="end" size={13} tone={tone.stored}>accepted 14:01</Label><path d={`M${clock(14.02)} 44V92`} stroke={tone.stored} />
    <Label x={386} y={158} anchor="end" size={13} tone={tone.work}>handled 14:04</Label><path d={`M${clock(14.34)} 108V144`} stroke={tone.work} />
  </>;
}

function CounterJumps() {
  return <Lanes lanes={[{ name: 'Station' }, { name: 'Centre' }]} y={42} gap={84} foot={36} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 40, arrive: 62, label: 'carries 12', tone: tone.message, along: 0.4 }]}
    events={[{ lane: 0, at: 18, label: '11', tone: tone.message }, { lane: 0, at: 40, label: '12', tone: tone.message }, { lane: 1, at: 12, label: '7', tone: tone.work, below: true }, { lane: 1, at: 36, label: '8', tone: tone.work, below: true }, { lane: 1, at: 62, label: '13', tone: tone.ack, below: true }, { lane: 1, at: 84, label: '14', tone: tone.work, below: true }]}>
    {(px, laneY) => <Note x={px(62)} y={laneY(1) + 38}>larger of 8 and 12, plus 1</Note>}
  </Lanes>;
}

function MadeNowForLater() {
  return <>
    <Page x={8} y={16} w={176} h={86} tone={tone.message} strong title="ForecastProduced" lines={['made 14:04', 'valid 16:00', 'level 2.3 m']} />
    <Arrow x1={188} y1={58} x2={226} y2={58} color={tone.message} /><Screen x={232} y={20} w={156} h={72} lines={['2.3 m at 16:00', 'made at 14:04']} tone={tone.work} />
    <path d="M40 138H360" stroke={tone.machine} strokeWidth="2" /><circle cx="70" cy="138" r="6" fill={tone.message} /><circle cx="320" cy="138" r="6" fill={tone.limit} /><Arrow x1={82} y1={138} x2={308} y2={138} color={tone.limit} dashed="5 4" /><Note x={70} y={160}>14:04</Note><Note x={320} y={160}>16:00</Note><Label x={195} y={128} size={13} tone={tone.limit}>looks ahead</Label>
  </>;
}

export default {
  'contracts-orientation': [216, RenamedField], 'old-messages-arrive-later': [166, OldMessagesArriveLater],
  'serialization-formats': [206, SameReadingTwoFormats], 'writer-and-reader-schema': [204, WriterAndReaderSchema], 'number-without-unit': [224, NumberWithoutUnit],
  'schema-evolution': [222, BackwardAndForward], 'default-fills-gap': [182, DefaultFillsGap], 'never-reuse-number': [232, NeverReuseNumber],
  'event-time-and-causation': [168, ThreeTimes], 'counter-jumps': [174, CounterJumps], 'made-now-for-later': [170, MadeNowForLater],
};
