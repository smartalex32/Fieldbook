import React from 'react';
import {
  Arrow, c, Cell, Cross, Device, Head, Label, Lanes, Note, Page, Region, Rule, Screen, Slots, tone,
} from '../parts.jsx';

function ThreeEdges() {
  return <>
    <Region x={8} y={18} w={196} h={188} label="centre" /><Slots x={20} y={96} w={26} h={28} items={['', '', '']} tone={tone.stored} /><Note x={59} y={142}>event log</Note><Arrow x1={100} y1={110} x2={122} y2={110} color={tone.message} /><Cell x={126} y={88} w={68} h={44} tone={tone.work} strong>gateway</Cell>
    <Arrow x1={196} y1={98} x2={272} y2={50} color={tone.message} /><Screen x={276} y={28} w={92} h={40} lines={['1.6 m']} tone={tone.work} /><Label x={230} y={58} size={13}>live</Label>
    <Arrow x1={196} y1={112} x2={286} y2={112} color={tone.message} /><Device kind="cloud" x={318} y={112} tone={tone.work} /><Note x={346} y={117} anchor="start">partner</Note><Label x={241} y={104} size={13}>alerts</Label>
    <Arrow x1={272} y1={170} x2={196} y2={126} color={tone.message} /><Arrow x1={196} y1={138} x2={272} y2={182} color={tone.ack} /><Cell x={276} y={160} w={92} h={34} tone={tone.work}>forecast</Cell><Label x={244} y={194} size={13}>asks</Label>
  </>;
}

function OneWayOrBoth() {
  const row = (y, title, both) => <g key={title}><Head y={y}>{title}</Head><Lanes x={72} w={314} y={y + 26} gap={50} foot={0} lanes={[{ name: 'Browser' }, { name: 'Server' }]} domain={[0, 100]}
    messages={both ? [{ from: 0, to: 1, at: 4, arrive: 12, tone: tone.message }, { from: 1, to: 0, at: 18, arrive: 26, tone: tone.message }, { from: 0, to: 1, at: 36, arrive: 44, tone: tone.message }, { from: 0, to: 1, at: 50, arrive: 58, tone: tone.message }, { from: 1, to: 0, at: 56, arrive: 64, tone: tone.message }, { from: 1, to: 0, at: 78, arrive: 86, tone: tone.message }]
      : [{ from: 0, to: 1, at: 4, arrive: 12, tone: tone.message, label: 'GET', along: 0.6, side: 'left' }, ...[20, 34, 48, 70, 84].map(at => ({ from: 1, to: 0, at, arrive: at + 8, tone: tone.message }))]} /></g>;
  return <>{row(16, 'Server-sent events: one request, many updates', false)}<Rule y={112} />{row(134, 'WebSocket: either side, at any time', true)}</>;
}

function StreamAsText() {
  const lines = ['id: 81', 'data: {"level":1.6}', '', ': still here', '', 'id: 82', 'data: {"level":1.7}'];
  const notes = [[0, 'where to resume'], [1, 'the update'], [3, 'comment, keeps the line open'], [5, 'a blank line ends an event']];
  return <>
    <Page x={8} y={12} w={178} h={150} tone={tone.message} />
    {lines.map((line, index) => <Label key={index} x={20} y={36 + index * 18} anchor="start" size={13} mono weight={500} tone={line.startsWith(':') ? c.muted : c.ink}>{line}</Label>)}
    {notes.map(([index, text]) => <g key={text}><path d={`M178 ${32 + index * 18}H198`} stroke={tone.limit} strokeWidth="1.6" /><Note x={204} y={36 + index * 18} anchor="start">{text}</Note></g>)}
  </>;
}

function SnapshotThenEvents() {
  return <>
    <Head y={16}>The server still has events 101 to 140</Head>
    <Slots x={150} y={30} w={60} h={30} items={['101', '…', '140', { label: '141', strong: true, tone: tone.message }]} tone={tone.stored} mono />
    <Cell x={14} y={30} w={122} h={30} tone={tone.fault} dash="4 3" mono>81 to 100</Cell><Label x={75} y={80} size={13} tone={tone.fault}>gone</Label>
    <Rule y={94} /><Page x={14} y={108} w={164} h={62} tone={tone.stored} strong title="snapshot at 140" lines={['all current levels']} /><Arrow x1={182} y1={138} x2={226} y2={138} color={tone.message} /><Cell x={230} y={122} w={60} h={32} tone={tone.message} strong mono>141</Cell><Cell x={294} y={122} w={60} h={32} tone={tone.message} mono>142</Cell><Note x={294} y={176}>no gap, and no repeat</Note>
  </>;
}

function FourCallShapes() {
  const shapes = [['Unary', [1], [1]], ['Server streaming', [1], [1, 2, 3]], ['Client streaming', [1, 2, 3], [1]], ['Bidirectional', [1, 2, 3], [1, 2, 3]]];
  return shapes.map(([name, up, down], index) => {
    const [x, y] = [index % 2 * 200, Math.floor(index / 2) * 146];
    const both = index === 3;
    return <g key={name}><Label x={x + 100} y={y + 18} size={13} weight={700}>{name}</Label><path d={`M${x + 30} ${y + 32}v84M${x + 170} ${y + 32}v84`} stroke={tone.machine} strokeWidth="2" />
      {up.map(n => { const at = y + (both ? 24 + n * 26 : 28 + n * (up.length > 1 ? 18 : 16)); return <Arrow key={'u' + n} x1={x + 32} y1={at} x2={x + 168} y2={at} color={tone.message} width={2.2} />; })}
      {down.map(n => { const at = y + (both ? 36 + n * 26 : up.length > 1 ? 106 : 44 + n * (down.length > 1 ? 18 : 40)); return <Arrow key={'d' + n} x1={x + 168} y1={at} x2={x + 32} y2={at} color={tone.ack} width={2.2} />; })}
      {index < 1 && <><Note x={x + 30} y={y + 130} anchor="middle">client</Note><Note x={x + 170} y={y + 130}>server</Note></>}</g>;
  });
}

function DeadlineAfterCommit() {
  return <Lanes lanes={[{ name: 'Caller' }, { name: 'Service' }]} y={42} gap={78} foot={26} domain={[0, 6]} ticks={[0, 1, 2, 3, 4, 5, 6]} unit="seconds"
    messages={[{ from: 0, to: 1, at: 0.2, arrive: 0.7, label: 'set C9', tone: tone.message, along: 0.4 }, { from: 1, to: 0, at: 4.4, arrive: 4.9, label: 'ok', tone: tone.ack, along: 0.4 }]}
    spans={[{ lane: 1, from: 0.8, to: 4.3, tone: tone.work }]} marks={[{ at: 4, label: 'deadline', lanes: [0, 0] }]} events={[{ lane: 1, at: 3.1, label: 'saved', tone: tone.stored }]}>
    {(px, laneY) => <Label x={px(5.1)} y={laneY(0) + 24} anchor="start" size={13} tone={tone.fault}>too late</Label>}
  </Lanes>;
}

function ResumeFromBlock() {
  return <>
    <Head y={16}>First call</Head><Slots x={96} y={26} w={42} h={30} items={['b1', 'b2', 'b3', { label: 'b4', dash: '4 3', tone: tone.fault }]} tone={tone.ack} mono /><Cross x={278} y={41} /><Label x={292} y={46} anchor="start" size={13} tone={tone.fault}>cut off</Label>
    <Head y={92}>Second call: “after b3”</Head><Slots x={222} y={104} w={42} h={30} items={['b4', 'b5', 'b6']} tone={tone.message} mono /><path d="M96 120H216" stroke={tone.ack} strokeWidth="2" strokeDasharray="3 4" /><Label x={156} y={112} size={13} tone={tone.ack}>already used</Label>
    <Note x={200} y={160}>The model remembers b3. The connection does not.</Note>
  </>;
}

function SignedRetry() {
  return <Lanes lanes={[{ name: 'Centre' }, { name: 'Partner' }]} y={40} gap={86} foot={40} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 4, arrive: 14, label: 'alert a7', tone: tone.message, along: 0.3 }, { from: 1, to: 0, at: 34, arrive: 44, label: '200', tone: tone.ack, lost: true, along: 0.35 }, { from: 0, to: 1, at: 58, arrive: 68, label: 'alert a7', tone: tone.message, along: 0.3 }, { from: 1, to: 0, at: 80, arrive: 90, label: '200', tone: tone.ack, along: 0.45 }]}
    spans={[{ lane: 1, from: 16, to: 24, tone: tone.limit }, { lane: 1, from: 70, to: 77, tone: tone.limit }]} events={[{ lane: 1, at: 28, tone: tone.stored }]}>
    {(px, laneY) => <><Label x={px(24)} y={laneY(1) + 22} size={13} tone={tone.stored}>checked, saved</Label><Label x={px(75)} y={laneY(1) + 22} size={13} tone={tone.limit}>a7 is known</Label><Note x={px(50)} y={laneY(1) + 42}>the work itself runs later, from the partner’s queue</Note></>}
  </Lanes>;
}

function SignTheRawBytes() {
  return <>
    <Cell x={8} y={34} w={54} h={34} tone={tone.message} mono>a7</Cell><Cell x={66} y={34} w={92} h={34} tone={tone.message}>time</Cell><Cell x={162} y={34} w={126} h={34} tone={tone.message}>raw body</Cell><Note x={35} y={24}>ID</Note><Note x={148} y={90}>exactly as received</Note>
    <Arrow x1={292} y1={51} x2={318} y2={51} color={tone.machine} /><Cell x={322} y={34} w={70} h={34} tone={tone.stored} strong mono>9f3c…</Cell><Note x={357} y={24}>with key</Note><Note x={357} y={90}>signature</Note>
    <Rule y={104} />
    <Label x={8} y={130} anchor="start" size={13} mono>{'{"level":1.6}'}</Label><Arrow x1={138} y1={126} x2={222} y2={126} color={tone.machine} /><Label x={180} y={118} size={13}>rewritten</Label><Label x={232} y={130} anchor="start" size={13} mono>{'{ "level": 1.6 }'}</Label>
    <Note x={8} y={160} anchor="start">Same meaning, other bytes: the check fails.</Note><Cross x={372} y={126} />
  </>;
}

function RetryArrivesOld() {
  return <Lanes lanes={[{ name: 'Centre' }, { name: 'Partner' }]} y={40} gap={76} foot={34} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 6, arrive: 16, label: 'v1: watch', tone: tone.message, lost: true, along: 0.25, dx: 4 }, { from: 0, to: 1, at: 36, arrive: 46, label: 'v2: warning', tone: tone.message, along: 0.3 }, { from: 0, to: 1, at: 66, arrive: 76, label: 'v1, retry', tone: tone.message, along: 0.3 }]}
    spans={[{ lane: 1, from: 48, to: 98, tone: tone.ack, label: '' }]}>
    {(px, laneY) => <><Label x={px(60)} y={laneY(1) + 5} size={13} halo="none">warning</Label><Note x={px(56)} y={laneY(1) + 28}>version 1 is older, so it changes nothing</Note></>}
  </Lanes>;
}

function ThreeChoices() {
  const row = (y, from, how, to, why) => <g key={from}><Cell x={8} y={y} w={78} h={34} tone={tone.work}>{from}</Cell><Arrow x1={88} y1={y + 17} x2={302} y2={y + 17} color={tone.message} /><Label x={195} y={y + 9} size={13} weight={700}>{how}</Label><Note x={195} y={y + 36}>{why}</Note><Cell x={306} y={y} w={86} h={34} tone={tone.work}>{to}</Cell></g>;
  return <>{row(10, 'buoys', 'MQTT 5', 'gateway', 'small packets, a spool behind it')}<Rule y={60} />{row(76, 'quality', 'retained log', 'forecast', 'order by station, can reread')}<Rule y={126} />{row(142, 'gateway', 'SSE', 'dashboard', 'one direction, resumes by ID')}</>;
}

function RuleOutThenScore() {
  const names = [['webhooks', true, 3], ['WebSocket', false, 0], ['Kafka', false, 0]];
  return <>
    <Head y={16}>Partner: HTTPS callbacks only, away for an hour</Head><Note x={174} y={40}>HTTPS only</Note><Note x={266} y={40}>holds data</Note><Note x={356} y={40}>score</Note>
    {names.map(([name, ok, score], index) => { const y = 52 + index * 40; return <g key={name}><Label x={8} y={y + 19} anchor="start" size={13} weight={700} tone={ok ? c.ink : c.muted}>{name}</Label>{index === 2 ? <Cross x={174} y={y + 14} /> : index === 1 ? <circle cx="174" cy={y + 14} r="7" fill="none" stroke={tone.limit} strokeWidth="2.4" /> : <circle cx="174" cy={y + 14} r="7" fill={tone.ack} />}
      {index === 1 ? <Cross x={266} y={y + 14} /> : index === 2 ? <circle cx="266" cy={y + 14} r="7" fill={tone.ack} /> : <circle cx="266" cy={y + 14} r="7" fill="none" stroke={tone.limit} strokeWidth="2.4" />}<Label x={356} y={y + 19} size={13} mono tone={ok ? c.ink : tone.fault}>{ok ? score : 'out'}</Label></g>; })}
    <circle cx="16" cy="186" r="6" fill={tone.ack} /><Note x={28} y={190} anchor="start">built in: 2</Note><circle cx="124" cy="186" r="6" fill="none" stroke={tone.limit} strokeWidth="2.4" /><Note x={136} y={190} anchor="start">needs an addition: 1</Note><Cross x={296} y={186} size={5} /><Note x={308} y={190} anchor="start">missing</Note>
  </>;
}

export default {
  'web-orientation': [218, ThreeEdges], 'websockets-and-sse': [220, OneWayOrBoth], 'stream-as-text': [172, StreamAsText], 'snapshot-then-events': [186, SnapshotThenEvents],
  'grpc-streaming': [272, FourCallShapes], 'deadline-after-commit': [188, DeadlineAfterCommit], 'resume-from-block': [172, ResumeFromBlock],
  webhooks: [180, SignedRetry], 'sign-the-raw-bytes': [170, SignTheRawBytes], 'retry-arrives-old': [156, RetryArrivesOld],
  'protocol-selection': [190, ThreeChoices], 'rule-out-then-score': [200, RuleOutThenScore],
};
