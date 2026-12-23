import React from 'react';
import {
  Arrow, Box, c, Cross, Device, Label, layerTone, Ladder, ladderHeight, Region, Tag, Tick, Wire,
} from '../../../components/lab/SystemFigure.jsx';

const { application: app, transport: inner, link } = layerTone;

function Block({ x, y, w = 28, h = 24, label, tone = link, dash, faint = false }) {
  return <g opacity={faint ? 0.5 : 1}>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={tone} fillOpacity={dash ? 0 : 0.22} stroke={tone} strokeWidth="1.6" strokeDasharray={dash} />
    {label !== undefined && <Label x={x + w / 2} y={y + h / 2 + 5} size={13} halo="none">{label}</Label>}
  </g>;
}

function Ports() {
  return <>
    <Region x={176} y={16} w={218} h={176} label="Host 198.51.100.40" tone={c.axis} />
    <Device kind="sensor" x={36} y={58} label="192.0.2.77" size={13} tone={app} />
    <Device kind="laptop" x={36} y={146} label="192.0.2.82" size={13} tone={link} labelY={30} />
    {[[58, 'TCP 8443', 'Collector', app], [102, 'TCP 443', 'Dashboard', link], [146, 'UDP 443', 'QUIC service', inner]].map(([y, port, name, tone]) => <g key={port}>
      <rect x="164" y={y - 14} width="78" height="28" rx="14" fill={c.plot} stroke={tone} strokeWidth="2" />
      <Label x={203} y={y + 5} mono size={13} halo="none">{port}</Label>
      <Box x={258} y={y - 18} w={126} h={36} lines={[name]} size={13} tone={tone} />
      <Wire d={`M242 ${y}H258`} tone={tone} />
    </g>)}
    <Arrow x1={58} y1={52} x2={162} y2={58} color={app} />
    <Arrow x1={58} y1={140} x2={162} y2={102} color={link} />
    <Label x={108} y={40} size={13} mono tone={c.muted}>from :51432</Label>
    <Label x={118} y={152} size={13} mono tone={c.muted}>from :60111</Label>
    <Label x={196} y={214} size={13} tone={c.muted}>TCP 443 and UDP 443 are different doors</Label>
  </>;
}

function TransportUnits() {
  return <>
    <Tag y={16} tone={c.warning}>UDP · separate datagrams</Tag>
    <Block x={14} y={28} w={56} label="1" tone={c.warning} /><Block x={86} y={28} w={56} label="3" tone={c.warning} /><Block x={158} y={28} w={56} label="2" tone={c.warning} />
    <Label x={232} y={45} anchor="start" size={13} tone={c.muted}>boundaries kept,</Label>
    <Label x={232} y={61} anchor="start" size={13} tone={c.muted}>order not promised</Label>
    <Tag y={96} tone={link}>TCP · one run of bytes</Tag>
    <rect x="14" y="108" width="200" height="24" fill={link} fillOpacity=".22" stroke={link} strokeWidth="1.6" />
    {Array.from({ length: 19 }, (_, index) => <line key={index} x1={24 + index * 10} x2={24 + index * 10} y1="108" y2="132" stroke={link} strokeOpacity=".45" />)}
    <path d="M92 104V136M150 104V136" stroke={app} strokeWidth="2.6" />
    <Label x={121} y={152} size={13} tone={app}>one read</Label>
    <Label x={232} y={117} anchor="start" size={13} tone={c.muted}>in order, but reads can</Label>
    <Label x={232} y={133} anchor="start" size={13} tone={c.muted}>cut anywhere</Label>
    <Tag y={182} tone={inner}>QUIC · several ordered streams</Tag>
    {['A', 'B', 'C'].map((name, row) => <g key={name}>
      <Label x={14} y={210 + row * 24} anchor="start" size={13} mono>{name}</Label>
      <rect x="32" y={196 + row * 24} width="182" height="18" rx="2" fill={inner} fillOpacity=".2" stroke={inner} strokeWidth="1.5" />
    </g>)}
    <Label x={232} y={222} anchor="start" size={13} tone={c.muted}>each stream has</Label>
    <Label x={232} y={238} anchor="start" size={13} tone={c.muted}>its own order</Label>
  </>;
}

function LossOnOneStream() {
  return <>
    <Tag y={16} tone={link}>TCP · one queue for everything</Tag>
    <Block x={14} y={28} w={50} label="bulk" tone={link} /><Block x={70} y={28} w={50} label="lost" tone={c.danger} dash="4 3" />
    <Block x={126} y={28} w={50} label="bulk" tone={link} faint /><Block x={182} y={28} w={50} label="alert" tone={app} faint />
    <Cross x={95} y={64} size={5} />
    <Label x={250} y={38} anchor="start" size={13} tone={c.danger}>alert arrived but</Label>
    <Label x={250} y={54} anchor="start" size={13} tone={c.danger}>must wait its turn</Label>
    <path d="M8 82H392" stroke={c.line} />
    <Tag y={106} tone={inner}>QUIC · a queue per stream</Tag>
    <Label x={14} y={135} anchor="start" size={13}>bulk</Label>
    <Block x={56} y={118} w={50} label="ok" tone={link} /><Block x={112} y={118} w={50} label="lost" tone={c.danger} dash="4 3" /><Block x={168} y={118} w={50} label="waits" tone={link} faint />
    <Label x={14} y={169} anchor="start" size={13}>alert</Label>
    <Block x={56} y={152} w={50} label="alert" tone={app} />
    <Arrow x1={112} y1={164} x2={236} y2={164} color={inner} width={2.6} />
    <Label x={250} y={160} anchor="start" size={13} tone={inner}>alert reaches the</Label>
    <Label x={250} y={176} anchor="start" size={13} tone={inner}>application now</Label>
  </>;
}

function TcpHandshake() {
  return <>
    <Ladder actors={[{ x: 106, label: 'Client' }, { x: 294, label: 'Collector' }]} step={52} messages={[
      { from: 0, to: 1, label: 'SYN · I start at 100', tone: app },
      { from: 1, to: 0, label: 'SYN 700 + ACK 101', tone: inner },
      { from: 0, to: 1, label: 'ACK 701', tone: app },
      { from: 0, to: 1, label: '4 bytes from 101', tone: app },
      { from: 1, to: 0, label: 'ACK 105 · send 105 next', tone: inner },
    ]} />
    {[[98, 48, 'end', 'SYN-SENT'], [302, 78, 'start', 'SYN-RECEIVED'], [98, 126, 'end', 'ESTABLISHED'], [302, 182, 'start', 'ESTABLISHED']].map(([x, y, anchor, text]) =>
      <Label key={text + x} x={x} y={y + 5} anchor={anchor} size={13} mono tone={c.muted}>{text}</Label>)}
  </>;
}

function AckGap() {
  const cells = Array.from({ length: 12 }, (_, index) => 101 + index);
  return <>
    <Label x={200} y={16} weight={650}>What the receiver has</Label>
    {cells.map((byte, index) => {
      const missing = byte >= 105 && byte <= 108;
      const tone = missing ? c.danger : byte < 105 ? inner : c.warning;
      return <g key={byte}>
        <rect x={8 + index * 32} y="28" width="32" height="32" fill={tone} fillOpacity={missing ? 0 : 0.2} stroke={tone} strokeWidth="1.5" strokeDasharray={missing ? '3 3' : undefined} />
        <Label x={24 + index * 32} y={49} mono size={13} halo="none" tone={missing ? c.danger : c.ink}>{byte}</Label>
      </g>;
    })}
    <Label x={72} y={82} size={13} tone={inner}>complete run</Label>
    <Label x={200} y={82} size={13} tone={c.danger}>gap</Label>
    <Label x={328} y={82} size={13} tone={c.warning}>held, out of order</Label>
    <Arrow x1={152} y1={116} x2={152} y2={66} color={app} width={2.6} />
    <Label x={152} y={134} tone={app}>ACK 105: “105 is next”</Label>
    <Label x={200} y={162} size={13} tone={c.muted}>When 105 to 108 arrive, the ACK jumps to 113</Label>
  </>;
}

function TwoLimits() {
  return <>
    <Device kind="sensor" x={34} y={72} label="Sender" tone={app} size={13} />
    <path d="M62 54H152C170 54 170 64 188 64H222C240 64 240 54 258 54H300M62 90H152C170 90 170 80 188 80H222C240 80 240 90 258 90H300" fill="none" stroke={link} strokeWidth="2.2" />
    <Label x={205} y={50} size={13} tone={link} weight={650}>busy path</Label>
    <rect x="304" y="40" width="54" height="64" rx="4" fill={c.plot} stroke={inner} strokeWidth="2" />
    <rect x="306" y="62" width="50" height="40" fill={inner} fillOpacity=".3" />
    <Label x={331} y={57} size={13} tone={inner} halo="none">free</Label>
    <Label x={331} y={87} size={13} halo="none">waiting</Label>
    <Label x={331} y={124}>Receiver</Label>
    <Box x={8} y={144} w={186} h={48} lines={['Congestion control', 'the path allows 12 kB']} size={13.5} tone={link} />
    <Box x={206} y={144} w={186} h={48} lines={['Flow control', 'the reader has 4 kB free']} size={13.5} tone={inner} />
    <Label x={200} y={216} size={13} tone={app}>The smaller limit wins: at most 4 kB on the way</Label>
  </>;
}

function TcpClose() {
  return <>
    <Ladder actors={[{ x: 100, label: 'Client' }, { x: 300, label: 'Collector' }]} step={46} messages={[
      { from: 0, to: 1, label: 'FIN · I have finished', tone: app },
      { from: 1, to: 0, label: 'ACK', tone: inner },
      { from: 1, to: 0, label: 'last data', tone: inner, dash: '5 4' },
      { from: 1, to: 0, label: 'FIN · so have I', tone: inner },
      { from: 0, to: 1, label: 'ACK', tone: app },
    ]} bottomPad={26} />
    <path d="M314 104V170" stroke={link} strokeWidth="3" />
    <Label x={322} y={134} anchor="start" size={13} tone={link}>can still</Label>
    <Label x={322} y={150} anchor="start" size={13} tone={link}>send</Label>
    <path d="M88 236V292" stroke={c.warning} strokeWidth="3" />
    <Label x={80} y={262} anchor="end" size={13} tone={c.warning}>TIME-WAIT</Label>
  </>;
}

function TlsBoundary() {
  const card = (y, name, ok, result) => <g>
    <Box x={92} y={y} w={176} h={44} lines={['Certificate for', name]} tone={ok ? inner : c.danger} dash={ok ? undefined : '5 3'} />
    {ok ? <Tick x={286} y={y + 22} /> : <Cross x={286} y={y + 22} />}
    <Label x={304} y={y + 18} anchor="start" size={13} tone={ok ? inner : c.danger}>{result[0]}</Label>
    <Label x={304} y={y + 35} anchor="start" size={13} tone={ok ? inner : c.danger}>{result[1]}</Label>
  </g>;
  return <>
    <Tag y={14}>1 · CHECK WHO ANSWERED</Tag>
    <Label x={8} y={52} anchor="start" size={13}>I asked for</Label>
    <Label x={8} y={69} anchor="start" size={13} weight={700}>collector</Label>
    {card(24, 'collector.example', true, ['right name,', 'carry on'])}
    {card(76, 'dashboard.example', false, ['wrong name,', 'send nothing'])}
    <Tag y={148}>2 · SEND THROUGH A SEALED PATH</Tag>
    <path d="M62 178H300M62 206H300" stroke={inner} strokeWidth="2.4" />
    <rect x="62" y="178" width="238" height="28" fill={inner} fillOpacity=".12" />
    <Device kind="sensor" x={34} y={192} label="Sensor" tone={app} size={13} />
    <Device kind="server" x={326} y={192} label="TLS ends here" tone={app} size={13} />
    <Label x={180} y={197} mono size={13} halo="none">8f 3a c1 07 e2 …</Label>
    <path d="M180 226V210" stroke={c.muted} strokeWidth="1.6" strokeDasharray="3 3" />
    <Label x={180} y={242} size={13} tone={c.muted}>anyone between sees this</Label>
    <Label x={352} y={182} anchor="start" size={13} mono tone={app}>1.42</Label>
  </>;
}

function HttpMessage() {
  const line = (y, text, tone, x = 20) => <Label x={x} y={y} anchor="start" mono size={13} tone={tone}>{text}</Label>;
  return <>
    <Tag y={14} tone={app}>REQUEST</Tag>
    <rect x="8" y="22" width="384" height="88" rx="6" fill={c.surfaceMuted} stroke={app} strokeWidth="1.4" />
    {line(42, 'POST /observations', app)}
    {line(62, 'Host: collector.example', c.muted)}
    {line(96, '{"id":"NB-358","level":1.42}', c.ink)}
    <path d="M20 74H290" stroke={c.line} />
    <Label x={384} y={42} anchor="end" size={13} tone={app}>method + target</Label>
    <Label x={384} y={62} anchor="end" size={13} tone={c.muted}>header</Label>
    <Label x={384} y={96} anchor="end" size={13}>body</Label>
    <Tag y={138} tone={inner}>RESPONSE</Tag>
    <rect x="8" y="146" width="384" height="46" rx="6" fill={c.surfaceMuted} stroke={inner} strokeWidth="1.4" />
    {line(174, '202 Accepted', inner)}
    <Label x={384} y={166} anchor="end" size={13} tone={inner}>status: taken in,</Label>
    <Label x={384} y={183} anchor="end" size={13} tone={inner}>not yet stored</Label>
  </>;
}

function HttpVersions() {
  const cell = (x, y, name, tone, lost) => <Block key={x + '-' + y} x={x} y={y} w={34} h={22} label={lost ? '✕' : name} tone={lost ? c.danger : tone} dash={lost ? '3 3' : undefined} />;
  return <>
    <Label x={100} y={16} anchor="start" size={13} tone={c.muted}>A and B are two responses. One packet is lost.</Label>
    <Label x={8} y={47} anchor="start" size={13.5} weight={650}>HTTP/1.1</Label>
    {['A', 'A', 'A', 'B', 'B'].map((name, i) => cell(100 + i * 37, 32, name, name === 'A' ? link : app, i === 1))}
    <Label x={294} y={41} anchor="start" size={13} tone={c.muted}>B queues behind</Label>
    <Label x={294} y={57} anchor="start" size={13} tone={c.muted}>all of A</Label>
    <Label x={8} y={105} anchor="start" size={13.5} weight={650}>HTTP/2</Label>
    {['A', 'B', 'A', 'B', 'A'].map((name, i) => cell(100 + i * 37, 90, name, name === 'A' ? link : app, i === 2))}
    <Label x={294} y={99} anchor="start" size={13} tone={c.danger}>mixed, but a loss</Label>
    <Label x={294} y={115} anchor="start" size={13} tone={c.danger}>pauses both</Label>
    <Label x={8} y={173} anchor="start" size={13.5} weight={650}>HTTP/3</Label>
    {['A', 'A', 'A'].map((name, i) => cell(100 + i * 37, 146, name, link, i === 1))}
    {['B', 'B'].map((name, i) => cell(100 + i * 37, 172, name, app, false))}
    <Label x={294} y={163} anchor="start" size={13} tone={inner}>a loss in A</Label>
    <Label x={294} y={179} anchor="start" size={13} tone={inner}>leaves B moving</Label>
  </>;
}

function SocketEndpoints() {
  return <>
    <Region x={6} y={16} w={388} h={176} label="One computer · 127.0.0.1" />
    <Box x={24} y={76} w={96} h={56} lines={['Client', 'connects']} tone={app} />
    <Region x={222} y={42} w={158} h={134} label="Collector" tone={inner} />
    <Box x={236} y={62} w={130} h={42} lines={['Listening socket', 'waits for callers']} size={13} tone={c.violet} dash="5 3" />
    <Box x={236} y={122} w={130} h={42} lines={['Accepted socket', 'this one caller']} size={13} tone={inner} strong />
    <Arrow x1={122} y1={92} x2={234} y2={84} color={c.violet} dashed="4 3" />
    <Label x={176} y={76} size={13}>1 connect</Label>
    <Arrow x1={122} y1={118} x2={234} y2={142} color={inner} doubleEnded width={2.6} />
    <Label x={172} y={154} size={13}>2 bytes</Label>
  </>;
}

function RecordFraming() {
  return <>
    <Tag y={16}>READ 1 · 15 BYTES</Tag>
    <rect x="8" y="24" width="134" height="30" fill={app} fillOpacity=".22" stroke={app} strokeWidth="1.8" />
    <Label x={75} y={44} size={13} halo="none">15 B</Label>
    <Label x={156} y={44} anchor="start" size={13} tone={c.warning}>no newline: keep it and wait</Label>
    <Tag y={84}>READ 2 · 28 MORE BYTES</Tag>
    <rect x="8" y="92" width="134" height="30" fill={app} fillOpacity=".22" stroke={app} strokeWidth="1.8" />
    <rect x="142" y="92" width="250" height="30" fill={link} fillOpacity=".2" stroke={link} strokeWidth="1.8" />
    <rect x="368" y="92" width="24" height="30" fill={inner} fillOpacity=".5" stroke={inner} strokeWidth="1.8" />
    <Label x={75} y={112} size={13} halo="none">15 B</Label>
    <Label x={254} y={112} size={13} halo="none">28 B</Label>
    <Label x={380} y={112} size={13} mono halo="none">\n</Label>
    <Wire d="M8 130v8H392v-8" tone={inner} width={1.8} />
    <Label x={200} y={158} tone={inner}>43 B with its newline: one whole record</Label>
  </>;
}

function Backpressure() {
  return <>
    <Label x={98} y={16} weight={700}>Buffer has room</Label>
    <Label x={302} y={16} weight={700}>Buffer is full</Label>
    {[[0, 2, false], [204, 5, true]].map(([x, fill, full]) => <g key={x} transform={`translate(${x} 0)`}>
      <Label x={20} y={68} size={13} anchor="start">write</Label>
      {full ? <><line x1="18" x2="58" y1="80" y2="80" stroke={c.danger} strokeWidth="2.6" strokeDasharray="4 4" /><Cross x={62} y={80} /></>
        : <Arrow x1={18} y1={80} x2={74} y2={80} color={app} width={3} />}
      <rect x="80" y="30" width="54" height="100" rx="4" fill={c.plot} stroke={c.axis} strokeWidth="1.8" />
      {Array.from({ length: fill }, (_, index) => <rect key={index} x="84" y={110 - index * 19} width="46" height="16" fill={full ? c.warning : link} fillOpacity=".4" />)}
      <Arrow x1={138} y1={118} x2={186} y2={118} color={inner} width={full ? 1.6 : 2.6} />
      <Label x={164} y={104} size={13}>drain</Label>
    </g>)}
    <path d="M200 8V160" stroke={c.line} />
    <Label x={98} y={156} size={13} tone={link}>write returns true</Label>
    <Label x={302} y={156} size={13} tone={c.warning}>returns false: pause</Label>
  </>;
}

function DelayBudget() {
  const parts = [['Send the bits', 4.8, app], ['Wait in queue', 2, c.warning], ['Travel 200 km', 1, link], ['Process', 0.2, c.violet]];
  let at = 0;
  const px = value => 116 + value * 34;
  return <>
    {[0, 2, 4, 6, 8].map(tick => <g key={tick}>
      <line x1={px(tick)} x2={px(tick)} y1="14" y2="168" stroke={c.grid} />
      <Label x={px(tick)} y={186} size={13} mono weight={500} tone={c.muted}>{tick}</Label>
    </g>)}
    {parts.map(([name, value, tone], index) => {
      const start = at; at += value;
      return <g key={name}>
        <Label x={108} y={38 + index * 38} anchor="end" size={13}>{name}</Label>
        <rect x={px(start)} y={20 + index * 38} width={value * 34} height="26" fill={tone} fillOpacity=".28" stroke={tone} strokeWidth="1.7" />
        <Label x={index === 3 ? px(start) - 8 : px(start) + value * 17} y={38 + index * 38} anchor={index === 3 ? 'end' : 'middle'} size={13} mono>{value}</Label>
        {index < 3 && <line x1={px(at)} x2={px(at)} y1={46 + index * 38} y2={58 + index * 38} stroke={c.muted} strokeDasharray="2 2" />}
      </g>;
    })}
    <Label x={252} y={206} size={13} tone={c.muted}>milliseconds · total 8.0 ms</Label>
  </>;
}

function FirstAndLastBit() {
  const y = time => 34 + time * 30;
  return <>
    <Label x={110} y={18} weight={700}>Sensor</Label><Label x={290} y={18} weight={700}>Next device</Label>
    <path d="M110 26V218M290 26V218" stroke={c.axis} strokeWidth="2" />
    <path d={`M110 ${y(0)}L290 ${y(1)}V${y(5.8)}L110 ${y(4.8)}Z`} fill={app} fillOpacity=".16" />
    <Arrow x1={110} y1={y(0)} x2={290} y2={y(1)} color={app} /><Arrow x1={110} y1={y(4.8)} x2={290} y2={y(5.8)} color={app} />
    <Label x={200} y={y(0.5) - 8} size={13}>first bit</Label><Label x={200} y={y(5.3) + 20} size={13}>last bit</Label>
    <path d={`M100 ${y(0)}H94V${y(4.8)}H100`} fill="none" stroke={app} strokeWidth="1.8" />
    <Label x={86} y={y(2.4) - 4} anchor="end" size={13} tone={app}>4.8 ms to</Label>
    <Label x={86} y={y(2.4) + 13} anchor="end" size={13} tone={app}>push out</Label>
    <path d={`M300 ${y(4.8)}H306V${y(5.8)}H300`} fill="none" stroke={link} strokeWidth="1.8" />
    <path d={`M116 ${y(4.8)}H300`} stroke={link} strokeWidth="1.2" strokeDasharray="3 4" />
    <Label x={314} y={y(5.3) - 4} anchor="start" size={13} tone={link}>1 ms to</Label>
    <Label x={314} y={y(5.3) + 13} anchor="start" size={13} tone={link}>travel</Label>
  </>;
}

function BufferSize() {
  return <>
    {[[100, 4, '0.5 s'], [300, 16, '2.0 s']].map(([x, size, wait]) => {
      const height = size * 7;
      return <g key={size}>
        <Label x={x} y={18} weight={700}>{size + ' Mb buffer'}</Label>
        <Arrow x1={x - 92} y1={48} x2={x - 40} y2={48} color={app} width={5} head={12} />
        <Label x={x - 68} y={74} size={13} tone={app}>11 in</Label>
        <path d={`M${x - 34} ${152 - height}V152H${x + 34}V${152 - height}`} fill="none" stroke={c.axis} strokeWidth="2.4" />
        <rect x={x - 32} y={152 - height} width="64" height={height - 1} fill={c.warning} fillOpacity=".32" />
        <Label x={x} y={158 - height / 2} size={13} halo="none">full</Label>
        <Arrow x1={x + 38} y1={142} x2={x + 92} y2={142} color={inner} width={4} head={11} />
        <Label x={x + 66} y={128} size={13} tone={inner}>8 out</Label>
        <Label x={x} y={176} size={13}>{'each packet waits ' + wait}</Label>
      </g>;
    })}
    <path d="M200 8V184" stroke={c.line} />
    <Label x={200} y={204} size={13} tone={c.muted}>Rates in Mb/s. Both still have to drop 3 Mb/s.</Label>
  </>;
}

function Goodput() {
  const px = value => 8 + value * 48;
  return <>
    {[['Link capacity', 8, c.axis, '8 Mb/s'], ['Throughput', 4.8, link, '4.8 Mb/s of frames'], ['Goodput', 4, inner, '4.0 Mb/s of readings']].map(([name, value, tone, text], index) => <g key={name}>
      <Label x={8} y={18 + index * 56} anchor="start">{name}</Label>
      <rect x="8" y={26 + index * 56} width={value * 48} height="24" fill={tone} fillOpacity=".25" stroke={tone} strokeWidth="1.8" />
      <Label x={16} y={43 + index * 56} anchor="start" size={13} mono halo="none">{text}</Label>
    </g>)}
    <rect x={px(4)} y={82} width={px(4.8) - px(4)} height="24" fill={c.warning} fillOpacity=".5" stroke={c.warning} />
    <Label x={px(4.8) + 8} y={99} anchor="start" size={13} tone={c.warning}>headers</Label>
  </>;
}

function InFlight() {
  return <>
    <Label x={200} y={16} weight={650}>One round trip of 50 ms at 20 Mb/s holds 125 kB</Label>
    {[[52, 1, 'One 1.5 kB packet, then wait', c.danger, '0.24 Mb/s'], [140, 14, 'Window of 125 kB', inner, '20 Mb/s']].map(([y, count, name, tone, rate]) => <g key={name}>
      <Label x={50} y={y - 8} anchor="start" size={13} tone={tone}>{name}</Label>
      <Device kind="sensor" x={24} y={y + 16} tone={app} scale={0.75} />
      <Device kind="server" x={376} y={y + 16} tone={app} scale={0.75} />
      <rect x="48" y={y} width="304" height="32" rx="16" fill={c.surfaceMuted} stroke={c.axis} />
      {Array.from({ length: count }, (_, index) => <rect key={index} x={66 + index * 19.4} y={y + 7} width="15" height="18" rx="2" fill={tone} fillOpacity=".55" stroke={tone} />)}
      <Label x={200} y={y + 51} size={13} mono tone={tone}>{'at most ' + rate}</Label>
    </g>)}
  </>;
}

function Jitter() {
  const sent = [0, 20, 40, 60];
  const delay = [25, 70, 20, 18];
  const px = value => 24 + value * 3.1;
  return <>
    <Tag y={14}>SENT, every 20 ms</Tag>
    <Tag x={392} y={178} anchor="end">RECEIVED</Tag>
    <path d="M14 34H392M14 146H392" stroke={c.axis} strokeWidth="1.6" />
    {sent.map((time, index) => {
      const slow = index === 1;
      return <g key={time}>
        <Arrow x1={px(time)} y1={44} x2={px(time + delay[index])} y2={136} color={slow ? c.danger : link} width={slow ? 2.8 : 1.8} />
        <circle cx={px(time)} cy="34" r="9" fill={c.plot} stroke={slow ? c.danger : link} strokeWidth="2" />
        <Label x={px(time)} y={39} size={13} halo="none">{index + 1}</Label>
        <circle cx={px(time + delay[index])} cy="146" r="9" fill={c.plot} stroke={slow ? c.danger : link} strokeWidth="2" />
        <Label x={px(time + delay[index])} y={151} size={13} halo="none">{index + 1}</Label>
      </g>;
    })}
    <Label x={14} y={178} anchor="start" size={13} tone={c.danger}>Packet 1 took 25 ms, packet 2 took 70 ms</Label>
  </>;
}

function RateFeedback() {
  const points = [[0, 40], [60, 100], [60, 50], [130, 120], [130, 60], [200, 130], [200, 65], [228, 92]];
  return <>
    <Label x={12} y={18} anchor="start" size={13}>Sending rate</Label>
    <path d="M40 28V170H390" fill="none" stroke={c.axis} strokeWidth="1.6" />
    <line x1="40" x2="390" y1="80" y2="80" stroke={c.warning} strokeWidth="2" strokeDasharray="6 4" />
    <Label x={388} y={56} anchor="end" size={13} tone={c.warning}>link</Label>
    <Label x={388} y={72} anchor="end" size={13} tone={c.warning}>capacity</Label>
    <polyline points={points.map(([x, y]) => `${50 + x * 1.2},${170 - y}`).join(' ')} fill="none" stroke={link} strokeWidth="2.8" strokeLinejoin="round" />
    {[[122, 70], [206, 50], [290, 40]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill={c.danger} />)}
    <Label x={120} y={52} size={13} tone={c.danger}>loss or mark</Label>
    <Label x={300} y={150} size={13} tone={link}>back off, then probe again</Label>
    <Label x={215} y={190} size={13} tone={c.muted}>time (schematic)</Label>
  </>;
}

export default {
  'transport-ports': [224, Ports],
  'transport-choices': [264, TransportUnits],
  'loss-and-streams': [190, LossOnOneStream],
  'tcp-handshake': [ladderHeight(5, { step: 52 }), TcpHandshake],
  'tcp-gap': [172, AckGap],
  'tcp-two-limits': [226, TwoLimits],
  'tcp-close': [ladderHeight(5, { step: 46, bottomPad: 26 }), TcpClose],
  'http-message': [200, HttpMessage],
  'http-and-tls': [252, TlsBoundary],
  'http-versions': [204, HttpVersions],
  'socket-endpoints': [200, SocketEndpoints],
  'record-framing': [168, RecordFraming],
  'stream-backpressure': [168, Backpressure],
  'latency-and-capacity': [214, DelayBudget],
  'first-and-last-bit': [226, FirstAndLastBit],
  'buffer-size': [212, BufferSize],
  'throughput-and-goodput': [172, Goodput],
  'data-in-flight': [202, InFlight],
  'delay-variation': [188, Jitter],
  'rate-feedback': [200, RateFeedback],
};
