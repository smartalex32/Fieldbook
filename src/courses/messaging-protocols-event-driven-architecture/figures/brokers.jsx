import React from 'react';
import {
  Arrow, c, Cell, Cross, Device, Head, Label, Lanes, Note, Pointer, Region, Rule, Slots, Tick, tone, Wire,
} from '../parts.jsx';

function OneNameTwoDesigns() {
  return <>
    <Head y={16}>AMQP 0-9-1: a map inside the broker</Head>
    <Cell x={8} y={48} w={70} h={32} tone={tone.work}>sender</Cell><Arrow x1={80} y1={64} x2={108} y2={64} color={tone.message} /><Region x={112} y={30} w={196} h={68} label="broker" /><Cell x={122} y={48} w={78} h={32} tone={tone.message}>exchange</Cell><Arrow x1={202} y1={64} x2={226} y2={64} color={tone.message} /><Slots x={230} y={50} w={22} h={28} items={['', '', '']} tone={tone.stored} /><Arrow x1={310} y1={64} x2={332} y2={64} color={tone.message} /><Cell x={336} y={48} w={56} h={32} tone={tone.work}>worker</Cell>
    <Rule y={114} />
    <Head y={136}>AMQP 1.0: a link between two ends</Head>
    <Cell x={8} y={158} w={92} h={34} tone={tone.work}>sender</Cell><Cell x={300} y={158} w={92} h={34} tone={tone.stored}>receiver</Cell><Arrow x1={104} y1={168} x2={296} y2={168} color={tone.message} /><Arrow x1={296} y1={184} x2={104} y2={184} color={tone.ack} />
    <Label x={200} y={160} size={13}>transfer 1, 2, 3</Label><Label x={200} y={204} size={13} tone={tone.ack}>credit, accepted</Label>
  </>;
}

function BusTranslates() {
  return <>
    <Cell x={8} y={52} w={104} h={44} tone={tone.message}>waterLevel 1.6</Cell><Note x={60} y={40}>centre sends</Note><Arrow x1={114} y1={74} x2={148} y2={74} color={tone.message} />
    <Region x={152} y={22} w={96} h={104} label="service bus" /><Label x={200} y={68} size={13}>choose route</Label><Label x={200} y={92} size={13}>rewrite fields</Label>
    <Arrow x1={250} y1={74} x2={284} y2={74} color={tone.message} /><Cell x={288} y={52} w={104} h={44} tone={tone.message}>level_cm 160</Cell><Note x={340} y={40}>partner gets</Note>
  </>;
}

function BindingsChoose() {
  const rows = [['north.*', 'north crew', true, 42], ['*.severe', 'duty officer', true, 102], ['south.*', 'south crew', false, 162]];
  return <>
    <Label x={66} y={62} size={13} mono>north.severe</Label><Arrow x1={12} y1={102} x2={62} y2={102} color={tone.message} /><Cell x={66} y={84} w={72} h={36} tone={tone.message} strong>exchange</Cell>
    {rows.map(([key, queue, fits, y]) => <g key={key}><Wire d={`M140 102L262 ${y}`} tone={fits ? tone.message : tone.machine} dash={fits ? undefined : '4 4'} width={fits ? 2.6 : 1.6} /><Label x={y === 102 ? 204 : y < 102 ? 176 : 186} y={(102 + y) / 2 + (y === 102 ? -7 : y < 102 ? -10 : 18)} size={13} mono tone={fits ? c.ink : c.muted}>{key}</Label>
      <Slots x={266} y={y - 14} w={22} h={28} items={['', '', { label: '', strong: fits }].map(item => typeof item === 'object' ? item : { label: '', dash: '3 4', tone: tone.machine })} tone={fits ? tone.message : tone.machine} /><Note x={266} y={y + 30} anchor="start">{queue}</Note>{fits ? <Tick x={350} y={y} /> : <Cross x={350} y={y} />}</g>)}
  </>;
}

function ConfirmedButReturned() {
  return <Lanes lanes={[{ name: 'Sender' }, { name: 'Broker' }]} x={64} w={322} y={40} gap={92} foot={34} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 6, arrive: 18, label: 'key west.severe', tone: tone.message, along: 0.3 }, { from: 1, to: 0, at: 46, arrive: 58, label: 'returned', tone: tone.fault, along: 0.35, side: 'left' }, { from: 1, to: 0, at: 62, arrive: 74, label: 'confirm', tone: tone.ack, along: 0.35 }]}
    spans={[{ lane: 1, from: 20, to: 44, tone: tone.work }]}>
    {(px, laneY) => <><Note x={px(32)} y={laneY(1) + 26}>no queue fits</Note><Label x={390} y={laneY(0) - 14} anchor="end" size={13}>handled, but stored nowhere</Label></>}
  </Lanes>;
}

function QuorumCopies() {
  return <>
    {[['server 1', 'leader', ['a1', 'a2', 'a3']], ['server 2', 'copy', ['a1', 'a2', 'a3']], ['server 3', 'copy', ['a1', 'a2']]].map(([name, role, items], index) => {
      const x = 8 + index * 132;
      return <g key={name}><Region x={x} y={38} w={120} h={86} label={name} tone={index === 2 ? tone.limit : tone.machine} /><Slots x={x + 12} y={58} w={32} h={28} items={items} tone={tone.stored} mono strong={index < 2} />{index === 2 && <Cell x={x + 76} y={58} w={32} h={28} dash="3 4" tone={tone.limit} />}<Note x={x + 60} y={110}>{role}</Note></g>;
    })}
    <path d="M12 138v8H258v-8" fill="none" stroke={tone.ack} strokeWidth="2" /><Label x={135} y={166} size={13} tone={tone.ack}>two of three have a3: confirmed</Label><Label x={332} y={148} size={13} tone={tone.limit}>still behind</Label>
    <Note x={200} y={20}>One queue, stored on three servers</Note>
  </>;
}

function CreditRunsOut() {
  return <Lanes lanes={[{ name: 'Sender' }, { name: 'Receiver' }]} y={40} gap={88} foot={30} domain={[0, 100]}
    messages={[{ from: 1, to: 0, at: 2, arrive: 10, label: 'credit 2', tone: tone.ack, along: 0.2 }, { from: 0, to: 1, at: 26, arrive: 34, label: 't1', tone: tone.message, along: 0.3, side: 'left' }, { from: 0, to: 1, at: 36, arrive: 44, label: 't2', tone: tone.message, along: 0.3 }, { from: 1, to: 0, at: 66, arrive: 74, label: 'credit 2', tone: tone.ack, along: 0.2, side: 'left' }, { from: 0, to: 1, at: 80, arrive: 88, label: 't3', tone: tone.message, along: 0.5 }]}
    spans={[{ lane: 0, from: 42, to: 72, tone: tone.limit, label: 'no credit' }, { lane: 1, from: 46, to: 64, tone: tone.work, label: 'busy' }]} />;
}

function ReplicasOnBrokers() {
  const at = [['P0', 'P1', 'P2'], ['P1', 'P2', 'P0'], ['P2', 'P0', 'P1']];
  return <>
    {at.map((parts, broker) => { const x = 8 + broker * 132; return <g key={broker}><Region x={x} y={18} w={120} h={134} label={`broker ${broker + 1}`} />{parts.map((name, index) => <g key={name}><Cell x={x + 12} y={38 + index * 36} w={96} h={28} strong={index === 0} tone={index === 0 ? tone.message : tone.stored}>{index === 0 ? `${name} leader` : `${name} copy`}</Cell></g>)}</g>; })}
    <Note x={200} y={178}>Broker 2 can fail: P1 has two more copies.</Note>
  </>;
}

function InSyncDecides() {
  const row = (y, name, count, state, colour) => <g key={name}><Label x={8} y={y + 18} anchor="start" size={13} weight={700}>{name}</Label><Slots x={92} y={y} w={34} h={28} items={['0', '1', '2', '3', '4', '5'].slice(0, count)} tone={colour} mono /><Label x={308} y={y + 18} anchor="start" size={13} tone={colour}>{state}</Label></g>;
  return <>{row(14, 'leader', 6, 'in sync', tone.stored)}{row(54, 'copy B', 6, 'in sync', tone.stored)}{row(94, 'copy C', 3, 'fell behind', tone.fault)}
    <path d="M296 10h6v72h-6" fill="none" stroke={tone.ack} strokeWidth="2" /><Note x={200} y={148}>acks=all waits for these two, not for copy C.</Note></>;
}

function SequenceStopsRepeat() {
  return <Lanes lanes={[{ name: 'Producer' }, { name: 'Partition' }]} x={76} w={310} y={40} gap={86} foot={70} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 4, arrive: 14, label: 'E17, no. 5', tone: tone.message, along: 0.3 }, { from: 1, to: 0, at: 36, arrive: 46, label: 'ok', tone: tone.ack, lost: true, along: 0.3 }, { from: 0, to: 1, at: 56, arrive: 66, label: 'E17, no. 5', tone: tone.message, along: 0.3 }, { from: 1, to: 0, at: 76, arrive: 86, label: 'ok', tone: tone.ack, along: 0.45 }]}>
    {(px, laneY) => <><Label x={px(66)} y={laneY(1) + 20} size={13} tone={tone.limit}>5 again: not added</Label><Slots x={px(14) - 60} y={laneY(1) + 32} w={40} h={26} items={['4', { label: '5', strong: true }]} tone={tone.stored} mono /><Note x={px(14) + 32} y={laneY(1) + 50} anchor="start">one copy of E17 in the log</Note></>}
  </Lanes>;
}

function TransactionStopsHere() {
  return <>
    <Region x={8} y={18} w={262} h={150} label="one Kafka transaction" tone={tone.ack} dash="0" />
    <Cell x={24} y={44} w={104} h={34} tone={tone.stored}>read to offset 8</Cell><Arrow x1={130} y1={61} x2={156} y2={61} color={tone.message} /><Cell x={160} y={44} w={96} h={34} tone={tone.stored}>2 new records</Cell>
    <Label x={139} y={112} size={13}>both appear, or neither</Label><Tick x={139} y={132} />
    <Arrow x1={272} y1={90} x2={304} y2={90} color={tone.fault} dashed="5 4" /><Device kind="database" x={344} y={86} tone={tone.machine} label="alerts" /><Label x={344} y={142} size={13} tone={tone.fault}>not covered</Label>
  </>;
}

function NobodyWasListening() {
  return <>
    <Lanes lanes={[{ name: 'Station' }, { name: 'Monitor', down: [[30, 66]] }]} y={34} gap={70} foot={4} domain={[0, 100]}
      messages={[{ from: 0, to: 1, at: 8, arrive: 14, label: 'beat 1', tone: tone.message, along: 0.4 }, { from: 0, to: 1, at: 46, arrive: 52, label: 'beat 2', tone: tone.message, lost: true, along: 0.25 }, { from: 0, to: 1, at: 82, arrive: 88, label: 'beat 3', tone: tone.message, along: 0.4, side: 'left' }]} />
    <Rule y={136} />
    <Head y={158}>A queue group shares requests</Head>
    {[1, 2, 3].map((job, index) => <g key={job}><Cell x={46 + index * 122} y={170} w={64} h={28} tone={tone.message}>{`job ${job}`}</Cell><Arrow x1={78 + index * 122} y1={200} x2={78 + index * 122} y2={220} color={tone.message} /><Cell x={36 + index * 122} y={224} w={84} h={30} tone={tone.work}>{`worker ${'BAC'[index]}`}</Cell></g>)}
  </>;
}

function StreamCaptures() {
  return <>
    <Label x={8} y={30} anchor="start" size={13} mono>bay.07.tide</Label><Label x={8} y={70} anchor="start" size={13} mono>bay.12.salinity</Label><Label x={8} y={110} anchor="start" size={13} mono tone={c.muted}>system.heartbeat</Label>
    <Arrow x1={104} y1={26} x2={176} y2={52} color={tone.message} /><Arrow x1={130} y1={66} x2={176} y2={62} color={tone.message} /><Cross x={152} y={106} />
    <Region x={180} y={18} w={212} h={82} label="stream: bay.&gt;" tone={tone.stored} /><Slots x={196} y={44} w={36} h={30} items={['1', '2', '3', '4', '5']} tone={tone.stored} mono />
    <Pointer x={286} y={78} up length={36} tone={tone.work} label="consumer: 3 is next" /><Note x={200} y={162}>The heartbeat matches no stream and is not kept.</Note>
  </>;
}

function TwoMinuteMemory() {
  const px = minute => 64 + minute * 72;
  return <>
    <rect x={px(0)} y="44" width={px(2) - px(0)} height="34" fill={tone.stored} fillOpacity=".22" stroke={tone.stored} strokeWidth="1.8" /><Label x={px(1)} y={66} size={13} halo="none">remembers ID r7</Label>
    <Pointer x={px(0)} y={42} length={14} tone={tone.message} label="r7" /><Pointer x={px(1.5)} y={42} length={14} tone={tone.message} label="r7 again" /><Pointer x={px(3)} y={42} length={14} tone={tone.message} label="r7 again" />
    <Label x={px(1.5)} y={96} size={13} tone={tone.ack}>dropped</Label><Label x={px(3)} y={66} size={13} tone={tone.fault}>stored twice</Label>
    <path d={`M${px(0)} 108H${px(4)}`} stroke={tone.machine} />{[0, 1, 2, 3, 4].map(minute => <Note key={minute} x={px(minute)} y={126} mono>{minute}</Note>)}<Note x={px(2)} y={146}>minutes</Note>
  </>;
}

function LeafKeepsWorking() {
  return <>
    <Region x={8} y={18} w={218} h={150} label="field site" /><Cell x={20} y={42} w={74} h={32} tone={tone.work}>pump</Cell><Cell x={20} y={112} w={74} h={32} tone={tone.work}>sensor</Cell><Device kind="server" x={174} y={84} tone={tone.stored} label="leaf node" />
    <Arrow x1={152} y1={78} x2={96} y2={60} color={tone.message} /><Arrow x1={96} y1={126} x2={152} y2={98} color={tone.message} /><Label x={112} y={99} size={13} tone={tone.ack}>works</Label>
    <Wire d="M196 84H256M286 84H326" tone={tone.fault} dash="5 4" /><Cross x={270} y={84} /><Device kind="server" x={352} y={84} tone={tone.machine} label="centre" />
    <Label x={270} y={58} size={13} tone={tone.fault}>WAN down</Label><Note x={312} y={156}>nothing gets through</Note>
  </>;
}

function PendingChangesOwner() {
  return <Lanes lanes={[{ name: 'Stream' }, { name: 'Worker A', down: [[34]] }, { name: 'Worker B' }]} x={74} w={312} y={34} gap={64} foot={36} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 6, arrive: 14, label: 'C4', tone: tone.message }, { from: 2, to: 0, at: 62, arrive: 72, label: 'claim', tone: tone.message, along: 0.2, side: 'left' }, { from: 0, to: 2, at: 74, arrive: 82, label: 'C4', tone: tone.message, along: 0.3 }, { from: 2, to: 0, at: 90, arrive: 98, tone: tone.ack, label: 'ack', along: 0.2 }]}
    spans={[{ lane: 0, from: 14, to: 73, tone: tone.limit, label: 'pending: A' }, { lane: 0, from: 74, to: 97, tone: tone.work, label: 'B' }]}>
    {(px, laneY) => <Note x={px(50)} y={laneY(2) + 26}>C4 has been idle long enough, so B may take it</Note>}
  </Lanes>;
}

function AckOneOrAll() {
  const row = (y, title, acked) => <g key={title}><Head y={y}>{title}</Head><Slots x={60} y={y + 14} w={52} h={32} items={[6, 7, 8, 9, 10].map(n => ({ label: String(n), tone: acked.includes(n) ? tone.ack : tone.limit, strong: n === 9 }))} mono />{[6, 7, 8, 9, 10].map((n, index) => <Label key={n} x={86 + index * 52} y={y + 64} size={13} tone={acked.includes(n) ? tone.ack : tone.limit}>{acked.includes(n) ? 'done' : 'open'}</Label>)}</g>;
  return <>{row(16, 'client mode: ACK 9 covers everything before it', [6, 7, 8, 9])}<Rule y={96} />{row(118, 'client-individual mode: ACK 9 covers only 9', [9])}</>;
}

function FullSocketQueue() {
  const row = (y, title, note, drop) => <g key={title}><Head y={y}>{title}</Head><Cell x={8} y={y + 16} w={62} h={32} tone={tone.work}>sender</Cell>{drop ? <><Arrow x1={72} y1={y + 32} x2={98} y2={y + 32} color={tone.fault} dashed="4 3" /><Cross x={110} y={y + 32} /></> : <><path d={`M84 ${y + 20}v24M94 ${y + 20}v24`} stroke={tone.limit} strokeWidth="5" /></>}
    <Slots x={130} y={y + 18} w={28} h={28} items={['4', '3', '2', '1']} tone={tone.stored} mono /><path d={`M126 ${y + 12}v40`} stroke={tone.limit} strokeWidth="2.6" /><Arrow x1={246} y1={y + 32} x2={278} y2={y + 32} color={tone.message} dashed="2 5" /><Cell x={282} y={y + 16} w={110} h={32} tone={tone.work}>slow receiver</Cell><Label x={8} y={y + 70} anchor="start" size={13} tone={drop ? tone.fault : tone.limit}>{note}</Label></g>;
  return <>{row(16, 'PUB: the news goes on', 'message 5 is dropped for this receiver', true)}<Rule y={98} />{row(120, 'PUSH: every job counts', 'the sender waits until a place is free', false)}</>;
}

export default {
  'broker-orientation': [212, OneNameTwoDesigns], 'bus-translates': [138, BusTranslates],
  'amqp-and-rabbitmq': [204, BindingsChoose], 'confirmed-but-returned': [172, ConfirmedButReturned], 'quorum-copies': [178, QuorumCopies], 'credit-runs-out': [164, CreditRunsOut],
  'kafka-event-log': [188, ReplicasOnBrokers], 'in-sync-decides': [158, InSyncDecides], 'sequence-stops-repeat': [200, SequenceStopsRepeat], 'transaction-stops-here': [180, TransactionStopsHere],
  'nats-and-jetstream': [264, NobodyWasListening], 'stream-captures': [172, StreamCaptures], 'two-minute-memory': [156, TwoMinuteMemory], 'leaf-keeps-working': [178, LeafKeepsWorking],
  'redis-stomp-zeromq': [204, PendingChangesOwner], 'ack-one-or-all': [190, AckOneOrAll], 'full-socket-queue': [200, FullSocketQueue],
};
