import React from 'react';
import { Arrow, Box, c, Cell, Cross, Curve, FigurePlot, Head, Label, Note, Page, Rule, Tick, tone } from '../parts.jsx';

function Waterfall() {
  const px = value => 74 + value * 1.42;
  const row = (index, name, bars) => <g key={name}><Label x={66} y={51 + index * 40} anchor="end" size={13} weight={700}>{name}</Label>{bars.map(([from, to, colour, label, dash]) => <Cell key={from} x={px(from)} y={32 + index * 40} w={px(to) - px(from)} h={28} tone={colour} dash={dash} strong={!dash}>{label}</Cell>)}</g>;
  return <>
    {[0, 50, 100, 150, 200].map(tick => <g key={tick}><path d={`M${px(tick)} 24V190`} stroke={c.grid} strokeWidth="1.2" /><Note x={px(tick)} y={208} mono>{tick}</Note></g>)}
    {row(0, 'whole', [[0, 220, tone.request, '220 ms at the gateway']])}{row(1, 'gateway', [[0, 25, tone.work, '25'], [165, 220, tone.limit, '55 ?', '4 3']])}{row(2, 'holds', [[25, 165, tone.work, '140 ms']])}{row(3, 'catalogue', [[25, 85, tone.work, '60 ms']])}
    <path d={`M${px(25)} 66V186M${px(165)} 66V186`} stroke={tone.reply} strokeWidth="1.8" strokeDasharray="4 4" /><Note x={px(110)} y={228}>milliseconds</Note>
  </>;
}

function PassTheContext() {
  return <>
    <Head y={16}>The header that travels with a call</Head>
    {[[8, 28, '00', tone.machine], [40, 178, '4bf92f35…0e4736', tone.request], [222, 126, '00f067…02b7', tone.work], [352, 34, '01', tone.machine]].map(([x, w, text, colour]) => <Cell key={x} x={x} y={30} w={w} h={34} tone={colour} mono strong={colour !== tone.machine}>{text}</Cell>)}
    <Label x={129} y={82} size={13} tone={tone.request}>trace: this whole journey</Label><Label x={285} y={82} size={13} tone={tone.work}>this one step</Label>
    <Rule y={98} />
    {[['Gateway', 'step a1'], ['Holds', 'step b2'], ['Mailer', 'step c3']].map(([name, step], index) => <g key={name}><Box x={8 + index * 140} y={124} w={104} h={62} lines={[name, 'trace 4bf9', step]} tone={tone.work} size={13} />{index < 2 && <Arrow x1={114 + index * 140} y1={155} x2={144 + index * 140} y2={155} color={tone.request} width={2.4} />}</g>)}
    <Note x={200} y={210}>The trace stays the same. Each step gets a new number.</Note>
  </>;
}

function LinkedSpans() {
  return <>
    <Head y={16}>Three requests, three traces</Head>
    {[0, 1, 2].map(index => <g key={index}><Cell x={16 + index * 52} y={30 + index * 34} w={84} h={24} tone={[tone.request, tone.work, tone.stored][index]} strong>{'publish ' + (index + 1)}</Cell>
      <path d={`M${100 + index * 52} ${42 + index * 34}H264V158`} fill="none" stroke={[tone.request, tone.work, tone.stored][index]} strokeWidth="2" strokeDasharray="4 4" /></g>)}
    <Arrow x1={264} y1={150} x2={264} y2={168} color={tone.machine} width={2} /><Label x={274} y={134} anchor="start" size={13}>links</Label>
    <Cell x={210} y={170} w={150} h={30} tone={tone.reply} strong>send 3 mails</Cell>
    <Head y={190}>One batch, own trace</Head>
    <path d="M8 214H392" stroke={c.axis} strokeWidth="1.4" /><Note x={392} y={232} anchor="end">time</Note>
  </>;
}

function TwoFaultPoints() {
  const row = (y, title, crash, holds, result, colour) => <g key={title}><Head y={y}>{title}</Head><path d={`M20 ${y + 34}H236`} stroke={tone.machine} strokeWidth="2.4" />
    {[['request', 40], ['commit', 130], ['reply', 214]].map(([name, x]) => <g key={name}><circle cx={x} cy={y + 34} r="6" fill={x < crash ? name === 'commit' ? tone.stored : tone.request : c.plot} stroke={x < crash ? name === 'commit' ? tone.stored : tone.request : tone.machine} strokeWidth="2" /><Label x={x} y={y + 58} size={13} tone={x < crash ? c.ink : c.muted}>{name}</Label></g>)}
    <Cross x={crash} y={y + 34} size={8} /><Page x={262} y={y + 6} w={130} h={62} tone={colour} title={holds} lines={[result]} strong /></g>;
  return <>{row(16, 'Crash before the commit', 86, '0 holds saved', 'retry makes one', tone.limit)}<Rule y={98} />{row(122, 'Crash after the commit', 172, '1 hold saved', 'retry must find it', tone.stored)}</>;
}

function CheckedHistory() {
  const panel = (y, title, answers, good) => <g key={title}><Head y={y}>{title}</Head>{['Kiosk 1', 'Kiosk 2'].map((name, index) => { const from = 90 + index * 54; const at = y + 16 + index * 32; return <g key={name}><Label x={72} y={at + 17} anchor="end" size={13}>{name}</Label><Cell x={from} y={at} w={150} h={25} tone={answers[index] === 'held' ? tone.reply : tone.limit} strong>{'hold copy 7: ' + answers[index]}</Cell></g>; })}
    {good ? <Tick x={336} y={y + 44} size={9} /> : <Cross x={336} y={y + 44} size={9} />}<Label x={352} y={y + 49} anchor="start" size={13} tone={good ? tone.reply : tone.fault}>{good ? 'fits' : 'broken'}</Label></g>;
  return <>{panel(16, 'History 1', ['held', 'refused'], true)}<Rule y={106} />{panel(130, 'History 2', ['held', 'held'], false)}<Note x={8} y={224} anchor="start">Rule: copy 7 is held at most once</Note></>;
}

function RecoveryRun() {
  return <FigurePlot x={52} y={34} w={332} h={150} xDomain={[0, 12]} yDomain={[0, 110]} xTicks={[0, 2, 5, 10, 12]} yTicks={[0, 30, 60, 90]} xLabel="minutes in the test (example run)" yLabel="jobs waiting">
    {(px, py) => <>
      <rect x={px(2)} y={py(110)} width={px(5) - px(2)} height={py(0) - py(110)} fill={tone.fault} fillOpacity=".12" /><Label x={px(3.5)} y={py(98)} size={13} tone={tone.fault}>fault</Label>
      <Curve px={px} py={py} tone={tone.limit} width={3} points={[[0, 4], [1, 5], [2, 4], [5, 90], [10, 4], [12, 5]]} />
      <path d={`M${px(10)} ${py(0)}V${py(66)}`} stroke={tone.reply} strokeWidth="2.2" strokeDasharray="5 4" /><Label x={px(9.9)} y={py(72)} size={13} tone={tone.reply}>recovered</Label>
    </>}
  </FigurePlot>;
}

function OneOwnerOrThree() {
  const px = value => 122 + value * 1.6;
  const bar = (y, name, value) => <g key={name + y}><Label x={114} y={y + 17} anchor="end" size={13}>{name}</Label><rect x={px(0)} y={y} width={px(value) - px(0)} height="24" fill={value > 100 ? tone.fault : tone.work} fillOpacity=".35" stroke={value > 100 ? tone.fault : tone.work} strokeWidth="1.8" /><Label x={px(value) + 7} y={y + 17} anchor="start" size={13} mono>{value}</Label></g>;
  return <>
    <Head y={16}>One owner</Head>{bar(26, 'all titles', 120)}
    <Rule y={64} /><Head y={86}>Three shards, load spread</Head>{['A–H', 'I–P', 'Q–Z'].map((name, index) => bar(96 + index * 30, name, 40))}
    <Rule y={194} /><Head y={216}>Three shards, one popular title</Head>{[['A–H', 8], ['I–P', 106], ['Q–Z', 6]].map(([name, value], index) => bar(226 + index * 30, name, value))}
    <path d={`M${px(100)} 22V320`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Label x={px(100)} y={336} size={13} tone={tone.limit}>one machine can do 100</Label>
    <Note x={200} y={356}>example: writes per second</Note>
  </>;
}

function CountEveryAttempt() {
  return <>
    <Head y={16}>72,000 lookups in the 10-minute peak</Head>
    {Array.from({ length: 100 }, (_, index) => <rect key={index} x={20 + index % 25 * 14.6} y={28 + Math.floor(index / 25) * 15} width="11.6" height="12" rx="1.5" fill={index === 99 ? tone.fault : tone.reply} fillOpacity={index === 99 ? 0.8 : 0.3} stroke={index === 99 ? tone.fault : tone.reply} />)}
    <Note x={20} y={104} anchor="start">each square is 720 lookups</Note>
    <path d="M376 90V122" stroke={tone.fault} strokeWidth="2" /><Label x={384} y={140} anchor="end" size={13} tone={tone.fault}>720 may miss, for any of these reasons:</Label>
    {['slower than 200 ms', 'failed', 'no answer'].map((name, index) => <Cell key={name} x={[60, 206, 286][index]} y={152} w={[138, 72, 98][index]} h={30} tone={tone.fault}>{name}</Cell>)}
  </>;
}

export default {
  'distributed-tracing': [238, Waterfall],
  'trace-context': [220, PassTheContext],
  'span-links': [240, LinkedSpans],
  'failure-injection': [198, TwoFaultPoints],
  'checked-history': [234, CheckedHistory],
  'recovery-run': [234, RecoveryRun],
  'architecture-selection': [366, OneOwnerOrThree],
  'count-every-attempt': [192, CountEveryAttempt],
};
