import React from 'react';
import {
  Arrow, c, Cell, Cross, Curve, Envelope, FigurePlot, Head, Label, Lanes, lanesHeight, Lines, Note, Page, Pointer, Region, Rule, Screen, Slots, Tick, tone, Tracks,
} from '../parts.jsx';

const range = count => Array.from({ length: count }, (_, index) => index);

function LocalViews() {
  return <>
    <Screen x={14} y={28} w={104} h={52} title="Kiosk A" lines={['Copy 7', 'yours']} tone={tone.reply} />
    <Screen x={14} y={136} w={104} h={52} title="Kiosk B" lines={['Copy 7', 'available']} tone={tone.fault} />
    <Page x={272} y={62} w={116} h={96} tone={tone.stored} strong title="Copy record" lines={['Copy 7', 'held by A', 'since 10:02']} />
    <Label x={330} y={50} size={13} weight={700}>Hold service</Label>
    <Arrow x1={122} y1={44} x2={268} y2={84} color={tone.request} />
    <Label x={206} y={52} size={13}>reserve 7</Label>
    <Arrow x1={268} y1={108} x2={122} y2={70} color={tone.reply} />
    <Label x={186} y={108} size={13}>it is yours</Label>
    <path d="M122 162H262" stroke={tone.machine} strokeWidth="1.6" strokeDasharray="3 5" />
    <Lines x={128} y={180} anchor="start" lines={['no message since 10:00,', 'so the screen is old']} tone={c.muted} weight={550} />
  </>;
}

/** Four steps by two handlers, with the list after each step. */
function CheckThenAdd() {
  const x = step => 88 + step * 75;
  const row = (y, cells) => cells.map(([step, text, colour, span = 1]) => <Cell key={step + text} x={x(step) + 3} y={y} w={75 * span - 6} h={30} tone={colour} strong={colour === tone.stored}>{text}</Cell>);
  const list = (y, values, broken) => values.map((value, step) => <Cell key={step} x={x(step) + 12} y={y} w={50} h={26} tone={step === broken ? tone.fault : tone.stored} strong={step === broken} dash={value ? undefined : '3 3'}>{value || 'empty'}</Cell>);
  return <>
    <Head y={16}>Check and add as two steps</Head>
    {range(4).map(step => <Note key={step} x={x(step) + 37} y={36} mono>{step + 1}</Note>)}
    <Label x={82} y={64} anchor="end" size={13}>for A</Label>{row(44, [[0, 'look', tone.request], [2, 'add A', tone.stored]])}
    <Label x={82} y={100} anchor="end" size={13}>for B</Label>{row(80, [[1, 'look', tone.request], [3, 'add B', tone.stored]])}
    <Label x={82} y={140} anchor="end" size={13}>the list</Label>{list(122, ['', '', 'A', 'A, B'], 3)}
    <Note x={390} y={166} anchor="end" tone={tone.fault}>two holds on one copy</Note>
    <Rule y={180} />
    <Head y={202}>Check and add as one step</Head>
    <Label x={82} y={232} anchor="end" size={13}>for A</Label>{row(212, [[0, 'look and add A', tone.stored, 2]])}
    <Label x={82} y={268} anchor="end" size={13}>for B</Label>{row(248, [[2, 'look, then refuse', tone.request, 2]])}
    <Label x={82} y={308} anchor="end" size={13}>the list</Label>{list(290, ['', 'A', 'A', 'A'])}
  </>;
}

function UnevenLinks() {
  return <Lanes lanes={[{ name: 'Kiosk A' }, { name: 'Kiosk B' }, { name: 'Service', down: [[46, 56]] }]} gap={56} domain={[0, 70]} ticks={[0, 20, 40, 60]} unit="milliseconds" foot={46}
    messages={[
      { from: 0, to: 2, at: 4, arrive: 36, label: 'sent first', along: 0.2 },
      { from: 1, to: 2, at: 12, arrive: 18, label: 'arrives first', side: 'left', along: 0.45 },
    ]}
    events={[{ lane: 2, at: 18, tone: tone.stored }, { lane: 2, at: 36, tone: tone.stored }]}>
    {(px, laneY) => <>
      <Label x={px(51)} y={laneY(2) - 12} size={13} tone={tone.fault}>restart</Label>
      <path d={`M${px(18)} ${laneY(2) + 22}H${px(68)}`} stroke={tone.stored} strokeWidth="6" strokeOpacity=".5" />
      <Note x={px(43)} y={laneY(2) + 41} tone={tone.stored}>saved record is still there</Note>
    </>}
  </Lanes>;
}

function SameTimeout() {
  const panel = (y, title, messages, events) => <g key={title}>
    <Head y={y - 32}>{title}</Head>
    <Lanes y={y} gap={48} foot={24} lanes={[{ name: 'Kiosk' }, { name: 'Service' }]} domain={[0, 170]} messages={messages} events={events}
      marks={[{ at: 150, label: 'gives up', lanes: [0, 0] }]} spans={[{ lane: 0, from: 0, to: 150, tone: tone.limit, label: 'waiting' }]} />
  </g>;
  return <>
    {panel(48, 'History A: the request is lost', [{ from: 0, to: 1, at: 0, arrive: 20, lost: true }], [])}
    <Note x={230} y={101 + 18}>nothing saved</Note>
    <Rule y={134} />
    {panel(184, 'History B: the reply is lost', [{ from: 0, to: 1, at: 0, arrive: 20 }, { from: 1, to: 0, at: 40, arrive: 60, lost: true, tone: tone.reply }],
      [{ lane: 1, at: 40, tone: tone.stored, label: 'hold saved at 40 ms', below: true, anchor: 'start' }])}
    <Note x={230} y={274}>The kiosk sees the same thing twice: 150 ms of silence</Note>
  </>;
}

function LinkFaults() {
  const strip = (y, title, sent, received) => <g key={title}>
    <Head y={y + 18}>{title}</Head>
    {sent.map((at, index) => <Envelope key={index} x={128 + at} y={y + 12} tone={tone.request} />)}
    {sent.map((at, index) => <Label key={index} x={128 + at} y={y - 2} size={13} mono>{index + 1}</Label>)}
    {received.map(([from, to, name], index) => name === null
      ? <g key={index}><Arrow x1={128 + sent[from]} y1={y + 23} x2={128 + sent[from] + 10} y2={y + 42} color={tone.fault} dashed="4 3" /><Cross x={128 + sent[from] + 14} y={y + 50} size={5} /></g>
      : <g key={index}><Arrow x1={128 + sent[from]} y1={y + 23} x2={128 + to} y2={y + 53} color={tone.request} width={1.8} />
        <Envelope x={128 + to} y={y + 63} tone={tone.request} /><Label x={128 + to} y={y + 86} size={13} mono>{name}</Label></g>)}
  </g>;
  return <>
    {strip(18, 'Lost', [10, 70, 130], [[0, 30, '1'], [1, 0, null], [2, 150, '3']])}<Note x={8} y={86} anchor="start">message 2 is gone</Note>
    <Rule y={114} />
    {strip(134, 'Late, reordered', [10, 70, 130], [[0, 30, '1'], [1, 210, '2'], [2, 150, '3']])}<Note x={8} y={202} anchor="start">3 overtakes 2</Note>
    <Rule y={230} />
    {strip(250, 'Duplicated', [10, 70, 130], [[0, 30, '1'], [1, 90, '2'], [1, 180, '2'], [2, 240, '3']])}<Note x={8} y={318} anchor="start">2 arrives twice</Note>
  </>;
}

function CrashRecovery() {
  const machine = (x, title, memory, disk, off) => <g key={title}>
    <Label x={x + 56} y={16} size={13} weight={700}>{title}</Label>
    <rect x={x} y={26} width="112" height="142" rx="6" fill="none" stroke={off ? tone.fault : tone.machine} strokeWidth="2" strokeDasharray={off ? '5 4' : undefined} />
    <Note x={x + 56} y={44}>memory</Note>
    {memory.map((text, index) => <Cell key={index} x={x + 8} y={50 + index * 27} w={96} h={24} tone={tone.work} dash={text ? undefined : '3 3'}>{text}</Cell>)}
    <Note x={x + 56} y={122}>disk</Note>
    <Cell x={x + 8} y={128} w={96} h={30} tone={tone.stored} strong>{disk}</Cell>
  </g>;
  return <>
    {machine(6, 'Before', ['request 43', 'counter 12'], 'hold H7')}
    {machine(144, 'Crashed', ['', ''], 'hold H7', true)}
    {machine(282, 'Restarted', ['', ''], 'hold H7')}
    <Cross x={200} y={78} size={9} />
    <Arrow x1={120} y1={97} x2={142} y2={97} color={tone.machine} /><Arrow x1={258} y1={97} x2={280} y2={97} color={tone.machine} />
  </>;
}

const delays = [[2, 18], [5, 44], [8, 12], [11, 78], [14, 27], [17, 95], [20, 36], [23, 61], [26, 15], [31, 14], [34, 22], [37, 11], [40, 26], [43, 17], [46, 24], [49, 13], [52, 21], [55, 16], [58, 25]];
function DelayBounds() {
  return <FigurePlot x={46} y={28} w={340} h={150} xDomain={[0, 60]} yDomain={[0, 100]} xTicks={[0, 20, 40, 60]} yTicks={[0, 50, 100]} xLabel="when the message was sent (s)" yLabel="delivery delay (ms)">
    {(px, py) => <>
      <rect x={px(29)} y={py(30)} width={px(60) - px(29)} height={py(0) - py(30)} fill={tone.reply} fillOpacity=".14" />
      <line x1={px(29)} x2={px(60)} y1={py(30)} y2={py(30)} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" />
      <line x1={px(29)} x2={px(29)} y1={py(100)} y2={py(0)} stroke={tone.machine} strokeWidth="1.8" strokeDasharray="3 4" />
      <Label x={px(45)} y={py(30) - 8} size={13} tone={tone.limit}>bound: 30 ms</Label>
      <Note x={px(30)} y={py(88)} anchor="start">settles at a time</Note><Note x={px(30)} y={py(76)} anchor="start">nobody knows ahead</Note>
      {delays.map(([x, y]) => <circle key={x} cx={px(x)} cy={py(y)} r="4.4" fill={y > 30 ? tone.fault : tone.reply} stroke={c.plot} />)}
    </>}
  </FigurePlot>;
}

function SerialAndFan() {
  return <>
    <Head y={16}>One path: every part adds up</Head>
    <Tracks x={64} y={36} w={320} domain={[0, 80]} ticks={[0, 20, 40, 60, 80]} rowHeight={30} tracks={[{ label: 'request', spans: [
      { from: 0, to: 12, tone: tone.request, label: 'out' }, { from: 12, to: 28, tone: tone.limit, label: 'wait' }, { from: 28, to: 58, tone: tone.work, label: 'service' }, { from: 58, to: 70, tone: tone.reply, label: 'back' }],
      marks: [{ at: 70, tone: c.ink }] }]} />
    <Label x={64 + 70 * 4} y={30} size={13}>70 ms</Label>
    <Rule y={112} />
    <Head y={134}>Two calls at once: the slower one decides</Head>
    <Tracks x={64} y={148} w={320} domain={[0, 80]} ticks={[0, 20, 40, 60, 80]} rowHeight={26} gap={8} unit="milliseconds" tracks={[
      { label: 'branch 1', spans: [{ from: 0, to: 20, tone: tone.work, label: '20 ms' }, { from: 20, to: 55, tone: tone.limit, dash: '3 3', label: 'done, waiting' }] },
      { label: 'branch 2', spans: [{ from: 0, to: 55, tone: tone.work, label: '55 ms' }], marks: [] }]} />
    <line x1={64 + 55 * 4} x2={64 + 55 * 4} y1="142" y2="214" stroke={c.ink} strokeWidth="2.4" />
    <Label x={64 + 55 * 4 + 7} y={168} anchor="start" size={13}>join, 55 ms</Label>
  </>;
}

const latencyColumns = [2, 9, 18, 22, 17, 12, 8, 5, 4, 2, 0, 0, 0, 0, 1];
function TailMark() {
  const x = column => 22 + column * 25;
  let seen = 0;
  return <>
    <Note x={8} y={16} anchor="start">100 lookups, one dot each</Note>
    {latencyColumns.map((count, column) => range(count).map(index => {
      seen += 1;
      return <circle key={column + '-' + index} cx={x(column) + 12 + (index % 2 ? 4.5 : -4.5)} cy={164 - Math.floor(index / 2) * 11} r="4.2" fill={seen > 99 ? tone.fault : tone.reply} />;
    }))}
    <line x1="22" x2="392" y1="171" y2="171" stroke={c.axis} strokeWidth="1.6" />
    {[0, 2, 4, 6, 8, 10, 12, 14].map(column => <Note key={column} x={x(column)} y={188} mono>{column * 10}</Note>)}
    <Note x={207} y={206}>latency (ms)</Note>
    <line x1={x(10)} x2={x(10)} y1="70" y2="171" stroke={tone.limit} strokeWidth="2.2" strokeDasharray="5 4" />
    <Label x={x(10)} y={62} size={13} tone={tone.limit}>p99: 100 ms</Label>
    <Note x={x(9.7)} y={92} anchor="end">99 lookups</Note><Note x={392} y={150} anchor="end" tone={tone.fault}>1 lookup</Note>
  </>;
}

function WorkerRate() {
  const busy = (row, count) => range(count).map(index => ({ from: index * 25, to: index * 25 + 25, tone: tone.work, label: String(index * 2 + row + 1) }));
  return <>
    <Head y={16}>One worker: 4 lookups in 100 ms</Head>
    <Tracks x={74} y={28} w={310} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} rowHeight={26} tracks={[{ label: 'worker 1', spans: range(4).map(index => ({ from: index * 25, to: index * 25 + 25, tone: tone.work, label: String(index + 1) })) }]} />
    <Rule y={100} />
    <Head y={122}>Two workers: 8 lookups, still 25 ms each</Head>
    <Tracks x={74} y={134} w={310} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} rowHeight={26} gap={8} unit="milliseconds" tracks={[{ label: 'worker 1', spans: busy(0, 4) }, { label: 'worker 2', spans: busy(1, 4) }]} />
  </>;
}

function TailGrid() {
  const grid = (x, slow) => range(100).map(index => <rect key={index} x={x + (index % 10) * 16} y={46 + Math.floor(index / 10) * 16} width="13" height="13" rx="2"
    fill={slow.includes(index) ? tone.fault : tone.reply} fillOpacity={slow.includes(index) ? 1 : 0.3} stroke={slow.includes(index) ? tone.fault : tone.reply} />);
  return <>
    <Head x={99} anchor="middle" y={16}>Calls slow by themselves</Head><Head x={301} anchor="middle" y={16}>Calls slow together</Head>
    <Note x={99} y={35}>each call misses 1 in 100</Note><Note x={301} y={35}>one shared database stalls</Note>
    {grid(20, [37, 82])}{grid(222, [37])}
    <Label x={99} y={226} size={13}>98 of 100 joins are fast</Label><Label x={301} y={226} size={13}>99 of 100 joins are fast</Label>
  </>;
}

function WaitOrHandOver() {
  return <>
    <Head y={16}>Request and reply: the answer comes back first</Head>
    <Lanes x={76} w={310} y={46} gap={52} foot={18} lanes={[{ name: 'Kiosk' }, { name: 'Holds' }]} domain={[0, 100]}
      messages={[{ from: 0, to: 1, at: 8, arrive: 24, label: 'reserve' }, { from: 1, to: 0, at: 50, arrive: 66, label: 'H73', tone: tone.reply }]}
      spans={[{ lane: 0, from: 8, to: 66, tone: tone.limit, label: 'waits for H73' }, { lane: 0, from: 66, to: 98, tone: tone.work, label: 'show shelf' }, { lane: 1, from: 24, to: 50, tone: tone.work, label: 'work' }]} />
    <Rule y={132} />
    <Head y={154}>Message: the sender carries on</Head>
    <Lanes x={76} w={310} y={184} gap={50} foot={16} lanes={[{ name: 'Holds' }, { name: 'Broker' }, { name: 'Mailer' }]} domain={[0, 100]}
      messages={[{ from: 0, to: 1, at: 6, arrive: 18, label: 'send mail' }, { from: 1, to: 0, at: 36, arrive: 48, label: 'stored', tone: tone.reply }, { from: 1, to: 2, at: 62, arrive: 72, label: 'send mail' }]}
      spans={[{ lane: 0, from: 48, to: 98, tone: tone.work, label: 'next reservation' }, { lane: 2, from: 72, to: 98, tone: tone.work, label: 'work' }]}
      events={[{ lane: 1, at: 27, tone: tone.stored }]} />
  </>;
}

function RestAndRpc() {
  return <>
    <Page x={8} y={10} w={384} h={76} tone={tone.request} title="HTTP: put this resource into this state" mono lines={['PUT /holds/H73', '{"copy": 7, "reader": "ana"}']} />
    <Note x={200} y={105}>Sending it again leaves the same hold H73</Note>
    <Rule y={120} />
    <Page x={8} y={136} w={384} h={58} tone={tone.request} title="RPC: run this operation with these inputs" mono lines={['ReserveCopy(copy: "7", op: "42")']} />
    <Arrow x1={200} y1={196} x2={200} y2={218} color={tone.machine} />
    <Slots x={74} y={222} w={36} items={['0a', '01', '37', '12', '02', '34', '32']} mono tone={tone.request} />
    <Lines x={128} y={264} lines={['field 1, 1 byte,', 'the text “7”']} tone={c.muted} weight={550} /><Lines x={254} y={264} lines={['field 2, 2 bytes,', 'the text “42”']} tone={c.muted} weight={550} />
  </>;
}

function CallShapes() {
  const shape = (x, y, title, messages) => <g key={title}>
    <Label x={x + 80} y={y} size={13} weight={700}>{title}</Label>
    <path d={`M${x + 24} ${y + 24}V${y + 112}M${x + 136} ${y + 24}V${y + 112}`} stroke={tone.machine} strokeWidth="2" />
    <Note x={x + 24} y={y + 19}>client</Note><Note x={x + 136} y={y + 19}>server</Note>
    {messages.map(([out, at]) => <Arrow key={at} x1={x + (out ? 24 : 136)} y1={y + at} x2={x + (out ? 136 : 24)} y2={y + at + 8} color={out ? tone.request : tone.reply} />)}
  </g>;
  return <>
    {shape(16, 16, 'Unary', [[1, 40], [0, 80]])}{shape(222, 16, 'Server streaming', [[1, 34], [0, 54], [0, 74], [0, 94]])}
    {shape(16, 156, 'Client streaming', [[1, 34], [1, 50], [1, 66], [0, 92]])}{shape(222, 156, 'Both directions', [[1, 34], [0, 48], [1, 64], [1, 78], [0, 94]])}
  </>;
}

function SplitOutcome() {
  return <Lanes lanes={[{ name: 'Kiosk' }, { name: 'Service' }]} y={52} gap={70} foot={44} domain={[0, 120]} ticks={[0, 40, 80, 120]} unit="milliseconds"
    messages={[{ from: 0, to: 1, at: 2, arrive: 14, label: 'reserve' }, { from: 1, to: 0, at: 74, arrive: 96, label: 'success', tone: tone.reply }]}
    spans={[{ lane: 0, from: 2, to: 80, tone: tone.limit, label: 'waiting' }, { lane: 1, from: 14, to: 74, tone: tone.work, label: 'reserving' }]}
    events={[{ lane: 1, at: 74, tone: tone.stored, label: 'service: it worked', below: true, dy: 4 }]}
    marks={[{ at: 80, label: 'kiosk: deadline exceeded', lanes: [0, 0] }]} />;
}

function HiddenJob() {
  const queue = (y, title, items, note) => <g key={title}>
    <Head y={y + 18}>{title}</Head><Slots x={92} y={y} w={38} items={items} />
    <Lines x={264} y={y + 10} anchor="start" lines={note} tone={c.muted} weight={550} />
  </g>;
  const job = (label, state) => state === 'hidden' ? { label, tone: tone.limit, dash: '4 3' } : { label, tone: tone.request, strong: true };
  return <>
    {queue(14, 'At 0 s', [job('J1'), job('J2'), job('J3')], ['three jobs ready'])}
    {queue(66, 'At 1 s', [job('J1', 'hidden'), job('J2', 'hidden'), job('J3')], ['worker 1 took J1,', 'worker 2 took J2'])}
    {queue(118, 'At 5 s', [job('J1', 'hidden'), { label: '', tone: tone.machine, dash: '2 4' }, job('J3')], ['J2 acknowledged.', 'Worker 1 crashed'])}
    {queue(170, 'At 30 s', [job('J1'), { label: '', tone: tone.machine, dash: '2 4' }, job('J3')], ['no reply in time,', 'so J1 is offered again'])}
    <Note x={200} y={222}>dashed outline: hidden from the other workers</Note>
  </>;
}

function TwoReaders() {
  return <>
    <Head y={16}>Partition 1: all changes to copy 7, in order</Head>
    <Slots x={16} y={66} w={33} from={0} items={range(11).map(index => ({ label: index === 10 ? '' : 'e' + index, tone: index === 10 ? tone.machine : tone.stored, dash: index === 10 ? '3 3' : undefined }))} />
    <Pointer x={16 + 8 * 33 + 16} y={62} tone={tone.reply} label="mail is at 8" />
    <Pointer x={16 + 2 * 33 + 16} y={62} tone={tone.request} label="statistics replays from 2" dx={34} />
    <Rule y={126} />
    <Head y={148}>Partition 2: another copy, its own numbers</Head>
    <Slots x={16} y={158} w={33} from={0} items={range(5).map(index => ({ label: 'f' + index, tone: tone.stored }))} />
    <Note x={198} y={176} anchor="start">Offset 3 here says nothing</Note><Note x={198} y={192} anchor="start">about offset 3 above</Note>
  </>;
}

function OneEventTwoAudiences() {
  const sub = (y, name, workers) => <g key={name}>
    <Region x={156} y={y} w={104} h={48} label={name} />
    <Envelope x={208} y={y + 28} tone={tone.request} />
    {workers.map(([worker, at, busy]) => <g key={worker}>
      <Cell x={302} y={at} w={90} h={28} tone={busy ? tone.work : tone.machine} strong={busy} dash={busy ? undefined : '3 3'}>{worker}</Cell>
      {busy && <Arrow x1={224} y1={y + 28} x2={300} y2={at + 14} color={tone.request} />}
    </g>)}
  </g>;
  return <>
    <Label x={56} y={62} size={13} weight={700}>Topic</Label>
    <rect x="10" y="72" width="92" height="52" rx="8" fill={tone.machine} fillOpacity=".08" stroke={tone.machine} strokeWidth="2" />
    <Envelope x={56} y={90} tone={tone.request} /><Label x={56} y={116} size={13} halo="none">HoldPlaced</Label>
    <Arrow x1={104} y1={88} x2={154} y2={46} color={tone.request} /><Arrow x1={104} y1={108} x2={154} y2={156} color={tone.request} />
    {sub(18, 'Mail', [['mailer 1', 10, true], ['mailer 2', 48, false]])}{sub(130, 'Statistics', [['counter', 144, true]])}
    <Note x={392} y={94} anchor="end">either one, not both</Note>
  </>;
}

function DeliveryPromises() {
  const strip = (y, title, messages, events, result, bad) => <g key={title}>
    <Head y={y}>{title}</Head>
    <Lanes x={62} w={226} y={y + 22} gap={44} foot={14} lanes={[{ name: 'Queue' }, { name: 'Worker' }]} domain={[0, 100]} messages={messages} events={events} />
    <Cell x={306} y={y + 26} w={86} h={36} tone={bad ? tone.fault : tone.stored} strong>{result}</Cell>
  </g>;
  return <>
    {strip(16, 'At most once: never sent again', [{ from: 0, to: 1, at: 6, arrive: 22, lost: true }], [], '0 effects', true)}
    <Rule y={96} />
    {strip(118, 'At least once: sent again when in doubt', [{ from: 0, to: 1, at: 6, arrive: 18 }, { from: 1, to: 0, at: 26, arrive: 38, lost: true, tone: tone.reply }, { from: 0, to: 1, at: 60, arrive: 72 }, { from: 1, to: 0, at: 80, arrive: 92, tone: tone.reply }],
      [{ lane: 1, at: 22, tone: tone.stored }, { lane: 1, at: 76, tone: tone.stored }], '2 effects', true)}
    <Rule y={198} />
    {strip(220, 'At least once, and the worker remembers', [{ from: 0, to: 1, at: 6, arrive: 18 }, { from: 1, to: 0, at: 26, arrive: 38, lost: true, tone: tone.reply }, { from: 0, to: 1, at: 60, arrive: 72 }, { from: 1, to: 0, at: 80, arrive: 92, tone: tone.reply }],
      [{ lane: 1, at: 22, tone: tone.stored }, { lane: 1, at: 76, tone: tone.machine, hollow: true }], '1 effect')}
    <circle cx="70" cy="313" r="4.8" fill={tone.stored} /><Note x={82} y={317} anchor="start">does the work</Note>
    <circle cx="206" cy="313" r="4.8" fill={c.plot} stroke={tone.machine} strokeWidth="2" /><Note x={218} y={317} anchor="start">sees it is a repeat</Note>
  </>;
}

function StableKey() {
  return <>
    <Head y={16}>First delivery</Head><Head x={214} y={16}>Second delivery</Head>
    {[8, 214].map((x, second) => <g key={x}>
      <Envelope x={x + 14} y={40} tone={tone.request} /><Label x={x + 34} y={45} anchor="start" size={13} mono>key 42, copy 7</Label>
      <Arrow x1={x + 14} y1={52} x2={x + 14} y2={78} color={tone.request} />
      <rect x={x} y="82" width="178" height="112" rx="7" fill={tone.stored} fillOpacity=".06" stroke={tone.stored} strokeWidth="1.8" strokeDasharray={second ? undefined : '6 3'} />
      <Note x={x + 89} y={99}>{second ? 'already saved' : 'one transaction'}</Note>
      <Cell x={x + 10} y={106} w={158} h={34} tone={tone.stored} strong={!second} mono>copy 7: held</Cell>
      <Cell x={x + 10} y={148} w={158} h={34} tone={tone.stored} strong={Boolean(second)} mono>42: result H7</Cell>
      <Arrow x1={x + 89} y1={196} x2={x + 89} y2={220} color={tone.reply} /><Label x={x + 89} y={236} size={13}>{second ? 'H7 again, nothing changed' : 'H7'}</Label>
    </g>)}
  </>;
}

function Outbox() {
  return <>
    <rect x="8" y="24" width="122" height="104" rx="7" fill={tone.stored} fillOpacity=".06" stroke={tone.stored} strokeWidth="1.8" />
    <Head x={69} anchor="middle" y={16}>One transaction</Head>
    <Cell x={18} y={36} w={102} h={34} tone={tone.stored} strong>hold H7</Cell><Cell x={18} y={82} w={102} h={34} tone={tone.stored} strong>send E9</Cell>
    <Label x={176} y={72} size={13} weight={700}>Relay</Label><Cell x={152} y={80} w={48} h={38} tone={tone.work}>reads</Cell>
    <Arrow x1={122} y1={99} x2={150} y2={99} color={tone.request} />
    <Label x={262} y={72} size={13} weight={700}>Broker</Label>
    <Slots x={232} y={86} w={30} items={[{ label: 'E9', tone: tone.request, strong: true }, { label: 'E9', tone: tone.request, strong: true }]} />
    <Arrow x1={202} y1={94} x2={230} y2={94} color={tone.request} /><Arrow x1={202} y1={106} x2={230} y2={106} color={tone.request} />
    <Label x={348} y={72} size={13} weight={700}>Mailer</Label>
    <Cell x={316} y={80} w={72} h={38} tone={tone.stored}>seen: E9</Cell><Arrow x1={293} y1={99} x2={314} y2={99} color={tone.request} />
    <Cross x={176} y={134} /><Arrow x1={176} y1={152} x2={176} y2={142} color={tone.fault} width={1.6} head={5} />
    <Lines x={176} y={170} lines={['crashes after publishing,', 'so it publishes E9 again']} tone={tone.fault} weight={600} />
    <Lines x={338} y={170} lines={['second E9', 'is ignored']} tone={c.muted} weight={550} />
  </>;
}

export default {
  'distributed-state': [204, LocalViews],
  'check-then-add': [326, CheckThenAdd],
  'uneven-links': [lanesHeight(3, { gap: 56, foot: 46 }), UnevenLinks],
  'partial-failure': [284, SameTimeout],
  'link-faults': [350, LinkFaults],
  'crash-recovery': [176, CrashRecovery],
  'delay-bounds': [226, DelayBounds],
  'latency-and-throughput': [262, SerialAndFan],
  'p99-latency': [214, TailMark],
  'worker-rate': [242, WorkerRate],
  'tail-grid': [236, TailGrid],
  'request-reply': [302, WaitOrHandOver],
  'rest-and-rpc': [288, RestAndRpc],
  'call-shapes': [276, CallShapes],
  'split-outcome': [lanesHeight(2, { y: 52, gap: 70, foot: 44 }), SplitOutcome],
  'work-queue': [230, HiddenJob],
  'retained-offsets': [208, TwoReaders],
  'queues-streams-pubsub': [186, OneEventTwoAudiences],
  'delivery-promises': [326, DeliveryPromises],
  'delivery-and-idempotency': [244, StableKey],
  'outbox': [194, Outbox],
};
