import React from 'react';
import {
  Arrow, c, Cell, Cross, Curve, Device, Envelope, FigurePlot, Head, Label, Lanes, Note, Region, Rule, Slots, tone, Wire,
} from '../parts.jsx';

function StormFills() {
  const panel = (x, title, inside, arrives, served) => <g key={title}><Label x={x + 92} y={18} size={13} weight={700}>{title}</Label>
    <rect x={x + 52} y="58" width="80" height="104" fill="none" stroke={tone.machine} strokeWidth="2" /><rect x={x + 53} y={161 - inside} width="78" height={inside} fill={tone.stored} fillOpacity=".3" /><path d={`M${x + 53} ${161 - inside}h78`} stroke={tone.stored} strokeWidth="2.2" />
    <Arrow x1={x + 92} y1={42} x2={x + 92} y2={60} color={tone.message} width={arrives / 20} /><Label x={x + 104} y={50} anchor="start" size={13} mono>{arrives}/s</Label>
    <Arrow x1={x + 92} y1={164} x2={x + 92} y2={186} color={tone.work} width={served / 20} /><Label x={x + 104} y={184} anchor="start" size={13} mono>{served}/s</Label></g>;
  return <>{panel(0, 'Calm weather', 4, 60, 60)}{panel(200, 'Storm', 74, 120, 80)}<Label x={292} y={122} size={13} halo="none">backlog</Label><Label x={292} y={210} size={13} tone={tone.fault}>grows by 40 each second</Label><Label x={92} y={210} size={13}>stays almost empty</Label></>;
}

function FullBufferChoices() {
  const full = (x, y) => <Slots x={x} y={y} w={22} h={28} items={Array(5).fill({ label: '', strong: true })} tone={tone.stored} />;
  const row = (y, title, drawing) => <g key={title}><Label x={8} y={y + 20} anchor="start" size={13} weight={700}>{title}</Label>{full(232, y)}<Arrow x1={346} y1={y + 14} x2={384} y2={y + 14} color={tone.work} />{drawing}</g>;
  return <>
    {row(18, 'Slow the sender', <><Arrow x1={188} y1={28} x2={228} y2={28} color={tone.message} /><Arrow x1={228} y1={42} x2={188} y2={42} color={tone.ack} /><Label x={172} y={62} size={13} tone={tone.ack}>“wait”</Label></>)}<Rule y={74} />
    {row(90, 'Refuse new work', <><Arrow x1={176} y1={104} x2={206} y2={104} color={tone.fault} dashed="5 4" /><Cross x={217} y={104} /></>)}<Rule y={134} />
    {row(150, 'Store it elsewhere', <><Arrow x1={188} y1={164} x2={228} y2={164} color={tone.message} /><Wire d="M200 166V212H226" tone={tone.message} /><Slots x={232} y={198} w={16} h={26} items={Array(8).fill({ label: '' })} tone={tone.limit} /><Note x={296} y={242}>larger, slower disk</Note></>)}
  </>;
}

function FillsInFive() {
  return <FigurePlot x={52} y={34} w={332} h={150} xDomain={[0, 10]} yDomain={[0, 250]} xTicks={[0, 2, 4, 5, 6, 8, 10]} yTicks={[0, 100, 200]} xLabel="time (s)" yLabel="messages waiting">
    {(px, py) => <><path d={`M${px(0)} ${py(200)}H${px(10)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" /><Label x={px(0.2)} y={py(200) - 8} anchor="start" size={13} tone={tone.limit}>capacity 200</Label>
      <Curve px={px} py={py} tone={tone.stored} width={3} points={[[0, 0], [5, 200], [10, 200]]} /><Label x={px(3)} y={py(60)} anchor="start" size={13}>120 in, 80 out: +40/s</Label><Label x={px(7.5)} y={py(200) - 8} size={13} tone={tone.fault}>40/s refused</Label></>}
  </FigurePlot>;
}

function FourLimits() {
  const row = (y, name, unit, draw) => <g key={name}><Label x={8} y={y + 16} anchor="start" size={13} weight={700}>{name}</Label><Note x={8} y={y + 34} anchor="start">{unit}</Note>{draw}</g>;
  return <>
    {row(10, 'MQTT', 'packets not yet answered', <><Wire d="M206 30H384" tone={tone.machine} />{[232, 270, 308].map(x => <Envelope key={x} x={x} y={30} />)}<Label x={356} y={24} size={13} tone={tone.limit}>max 3</Label></>)}<Rule y={58} />
    {row(68, 'AMQP 1.0', 'credit from the receiver', <><Arrow x1={384} y1={92} x2={210} y2={92} color={tone.ack} /><Label x={296} y={84} size={13} tone={tone.ack}>“3 more”</Label></>)}<Rule y={116} />
    {row(126, 'Kafka', 'the reader asks for a batch', <><Slots x={206} y={134} w={24} h={26} items={['', '', '', '', '', '', ''].map((label, index) => ({ label, strong: index > 0 && index < 4 }))} tone={tone.stored} /><path d="M230 166H302" stroke={tone.work} strokeWidth="3" /></>)}<Rule y={174} />
    {row(184, 'ZeroMQ', 'length of the local queue', <><Slots x={206} y={192} w={24} h={26} items={Array(4).fill({ label: '', strong: true })} tone={tone.stored} /><path d="M304 186v38" stroke={tone.limit} strokeWidth="3" /><Label x={314} y={210} anchor="start" size={13} tone={tone.limit}>mark at 4</Label></>)}
  </>;
}

function FourInFlight() {
  const messages = [0, 50].flatMap(start => [0, 1, 2, 3].flatMap(index => [{ from: 0, to: 1, at: start + index * 3, arrive: start + 20 + index * 3, tone: tone.message }]));
  return <Lanes lanes={[{ name: 'Sender' }, { name: 'Receiver' }]} y={36} gap={74} foot={26} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} unit="milliseconds"
    messages={[...messages, { from: 1, to: 0, at: 29, arrive: 49, tone: tone.ack, label: 'all four', along: 0.45, side: 'right' }, { from: 1, to: 0, at: 79, arrive: 99, tone: tone.ack }]}>
    {(px, laneY) => <><Label x={px(5)} y={laneY(0) - 14} anchor="start" size={13} tone={tone.message}>4 sent</Label><Label x={px(28)} y={laneY(0) - 14} anchor="start" size={13} tone={tone.limit}>waits</Label><Label x={px(55)} y={laneY(0) - 14} anchor="start" size={13} tone={tone.message}>4 more</Label></>}
  </Lanes>;
}

function WhereCopiesAreMade() {
  const names = ['forecast', 'archive', 'alerts'];
  const row = (y, title, early) => <g key={title}><Head y={y}>{title}</Head><Cell x={8} y={y + 40} w={70} h={34} tone={tone.machine}>gateway</Cell>
    {(early ? [-14, 0, 14] : [0]).map(dy => <g key={dy}><Wire d={`M80 ${y + 57 + dy}H190`} tone={tone.message} width={2.4} /><Envelope x={136} y={y + 57 + dy} w={18} h={11} /></g>)}
    <Cell x={194} y={y + 40} w={62} h={34} tone={tone.machine}>broker</Cell><Label x={136} y={y + 94} size={13} tone={early ? tone.fault : tone.ack}>{early ? '3 × on the slow link' : '1 × on the slow link'}</Label>
    {names.map((name, index) => <g key={name}><Arrow x1={258} y1={y + 57} x2={308} y2={y + 27 + index * 30} color={tone.message} width={1.8} /><Cell x={312} y={y + 15 + index * 30} w={80} h={24} tone={tone.work}>{name}</Cell></g>)}</g>;
  return <>{row(16, 'The gateway sends three copies', true)}<Rule y={126} />{row(148, 'The broker makes the copies', false)}</>;
}

/** Widths are proportional to bytes: a 40 B header and a 200 B reading. */
function ShareTheHeader() {
  const k = 0.44;
  const frame = (x, y, readings) => <g><rect x={x} y={y} width={40 * k} height="26" fill={tone.limit} fillOpacity=".45" stroke={tone.limit} />{Array.from({ length: readings }, (_, index) => <rect key={index} x={x + (40 + index * 200) * k} y={y} width={200 * k} height="26" fill={tone.message} fillOpacity=".16" stroke={tone.message} />)}</g>;
  return <>
    <Head y={16}>Four readings, one at a time</Head>{[0, 1, 2].map(index => <g key={index}>{frame(8 + index * 112, 28, 1)}</g>)}<Note x={346} y={46} anchor="start">+ 1</Note><Note x={8} y={74} anchor="start">4 × 240 B = 960 B</Note>
    <Rule y={90} /><Head y={112}>Four readings in one batch</Head>{frame(8, 124, 4)}<Note x={8} y={170} anchor="start">40 B + 4 × 200 B = 840 B</Note>
    <rect x="238" y="158" width="14" height="12" fill={tone.limit} fillOpacity=".45" stroke={tone.limit} /><Note x={258} y={170} anchor="start">header</Note><rect x="314" y="158" width="14" height="12" fill={tone.message} fillOpacity=".16" stroke={tone.message} /><Note x={334} y={170} anchor="start">reading</Note>
  </>;
}

function OldestWaits() {
  const px = ms => 72 + ms * 3.8;
  return <>
    {[0, 25, 50, 75].map((at, index) => <g key={at}><Label x={64} y={35 + index * 26} anchor="end" size={13} mono>r{index + 1}</Label><rect x={px(at)} y={22 + index * 26} width={px(75) - px(at) || 2} height="18" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} /><Note x={at < 60 ? px(at) + 8 : px(at) - 8} y={36 + index * 26} anchor={at < 60 ? 'start' : 'end'} tone={c.ink}>{at < 75 ? `waits ${75 - at} ms` : 'goes at once'}</Note></g>)}
    <path d={`M${px(75)} 14V132`} stroke={tone.message} strokeWidth="2.6" /><Label x={px(75) + 6} y={128} anchor="start" size={13} tone={tone.message}>send</Label>
    {[0, 25, 50, 75].map(at => <Note key={at} x={px(at)} y={150} mono>{at}</Note>)}<Note x={px(38)} y={170}>milliseconds, one reading every 25 ms</Note>
  </>;
}

function CountInside() {
  return <>
    <Arrow x1={8} y1={84} x2={78} y2={84} color={tone.message} /><Label x={42} y={70} size={13} mono>120/s</Label>
    <Region x={84} y={20} w={226} h={128} label="service" /><Arrow x1={314} y1={84} x2={388} y2={84} color={tone.ack} /><Label x={354} y={70} size={13} mono>120/s</Label>
    {Array.from({ length: 24 }, (_, index) => <circle key={index} cx={110 + index % 8 * 25} cy={56 + Math.floor(index / 8) * 24} r="6" fill={tone.work} fillOpacity=".5" stroke={tone.work} />)}
    <Label x={197} y={138} size={13}>240 inside (one dot is 10)</Label><Note x={200} y={174}>240 ÷ 120 per second = 2 s inside on average</Note>
  </>;
}

function SpoolFillsAndDrains() {
  return <FigurePlot x={48} y={34} w={336} h={150} xDomain={[0, 9]} yDomain={[0, 3]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 1, 2, 3]} xLabel="hours since the link failed" yLabel="stored messages (millions)">
    {(px, py) => <><rect x={px(0)} y={py(3)} width={px(6) - px(0)} height={py(0) - py(3)} fill={tone.fault} fillOpacity=".07" /><Label x={px(1.6)} y={py(2.7)} size={13} tone={tone.fault}>no link</Label>
      <Curve px={px} py={py} tone={tone.stored} width={3} points={[[0, 0], [6, 2.592], [7.426, 0], [9, 0]]} /><Label x={px(6.2)} y={py(2.62)} anchor="start" size={13}>2.59 million</Label><Label x={px(7.05)} y={py(1.1)} anchor="start" size={13}>85.5 min</Label><Label x={px(3.4)} y={py(1.05)} anchor="start" size={13}>+120 each second</Label></>}
  </FigurePlot>;
}

function WhatSurvives() {
  const row = (y, name, where, items, note) => <g key={name}><Label x={8} y={y + 14} anchor="start" size={13} weight={700}>{name}</Label><Note x={8} y={y + 31} anchor="start">{where}</Note><Slots x={172} y={y} w={36} h={28} items={items} tone={tone.stored} mono /><Note x={172} y={y + 45} anchor="start">{note}</Note></g>;
  return <>
    {row(12, 'Gateway disk', 'at the sender', ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'], 'every reading it could not send')}<Rule y={70} />
    {row(82, 'Session', 'at the broker', ['r1', 'r2', { label: '?', dash: '4 3', tone: tone.machine }], 'only what reached the broker')}<Rule y={140} />
    {row(152, 'Retained value', 'at the broker', [{ label: 'r2', strong: true }], 'only the last one it was given')}
  </>;
}

function SpareForThePast() {
  const px = value => 20 + value * 0.56;
  const bar = (y, link, title) => { const spare = link - 120; return <g key={title}><Head x={20} y={y}>{title}</Head><rect x={px(0)} y={y + 10} width={px(Math.min(120, link)) - px(0)} height="32" fill={tone.work} fillOpacity=".25" stroke={tone.work} strokeWidth="1.8" /><Label x={px(60)} y={y + 31} size={13} halo="none">live</Label>
    {spare > 0 ? <><rect x={px(120)} y={y + 10} width={px(link) - px(120)} height="32" fill={tone.stored} fillOpacity=".25" stroke={tone.stored} strokeWidth="1.8" /><Label x={px((120 + link) / 2)} y={y + 31} size={13} halo="none">505 for the backlog</Label></> : <><path d={`M${px(120)} ${y + 6}v40`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="4 3" /><Label x={px(130)} y={y + 31} anchor="start" size={13} tone={tone.fault}>20 a second still pile up</Label></>}</g>; };
  return <>{bar(16, 625, 'Link carries 625 messages/s')}<Rule y={74} />{bar(96, 100, 'Link carries 100 messages/s')}<Note x={px(120)} y={160} mono>120</Note><Note x={px(120) + 22} y={160} anchor="start">new readings each second</Note></>;
}

function LiveBeforeOld() {
  return <>
    <Slots x={8} y={26} w={34} h={28} items={['now', 'now']} tone={tone.message} strong /><Label x={8} y={18} anchor="start" size={13}>live</Label>
    <Slots x={8} y={96} w={34} h={28} items={['09', '10', '11', '12']} tone={tone.stored} mono /><Label x={8} y={88} anchor="start" size={13}>old, by hour</Label>
    <Arrow x1={80} y1={40} x2={196} y2={66} color={tone.message} width={3} /><Arrow x1={148} y1={108} x2={196} y2={82} color={tone.stored} width={1.8} />
    <Device kind="gateway" x={222} y={74} tone={tone.machine} label="link" /><Arrow x1={246} y1={74} x2={280} y2={74} color={tone.message} />
    <Region x={284} y={26} w={108} h={98} label="display" /><Cell x={294} y={42} w={88} h={28} tone={tone.message} strong>1.8 m now</Cell><Cell x={294} y={82} w={88} h={28} tone={tone.stored}>filling 09:00</Cell>
  </>;
}

export default {
  'flow-orientation': [220, StormFills], 'full-buffer-choices': [252, FullBufferChoices],
  backpressure: [234, FillsInFive], 'four-limits': [232, FourLimits], 'four-in-flight': [178, FourInFlight],
  'batching-and-fan-out': [252, WhereCopiesAreMade], 'share-the-header': [180, ShareTheHeader], 'oldest-waits': [180, OldestWaits], 'count-inside': [186, CountInside],
  'disconnection-and-recovery': [234, SpoolFillsAndDrains], 'what-survives': [208, WhatSurvives], 'spare-for-the-past': [172, SpareForThePast], 'live-before-old': [136, LiveBeforeOld],
};
