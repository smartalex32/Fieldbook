import React from 'react';
import {
  Arrow, c, Cell, Cross, Device, Head, Label, Lanes, lanesHeight, Lines, Note, Page, Region, Rule, Slots, Tick, tone, Tracks,
} from '../parts.jsx';

function ShardsAndCopies() {
  const load = { 'A–M': 14, 'N–Z': 62 };
  return <>
    {['Zone 1', 'Zone 2', 'Zone 3'].map((zone, column) => <Region key={zone} x={96 + column * 100} y={20} w={92} h={142} label={zone} />)}
    {['A–M', 'N–Z'].map((shard, row) => <g key={shard}>
      <Label x={86} y={58 + row * 64} anchor="end" size={13} weight={700}>titles {shard}</Label>
      <Note x={86} y={75 + row * 64} anchor="end">one shard</Note>
      {[0, 1, 2].map(column => <Cell key={column} x={104 + column * 100} y={40 + row * 64} w={76} h={44} tone={tone.stored} strong={column === row}>{column === row ? 'leader' : 'copy'}</Cell>)}
    </g>)}
    <Rule y={178} />
    <Head y={200}>Requests per second today</Head>
    {['A–M', 'N–Z'].map((shard, row) => <g key={shard}>
      <Label x={86} y={226 + row * 28} anchor="end" size={13}>{shard}</Label>
      <rect x="96" y={212 + row * 28} width={load[shard] * 4} height="20" fill={row ? tone.fault : tone.work} fillOpacity=".3" stroke={row ? tone.fault : tone.work} strokeWidth="1.6" />
      <Label x={100 + load[shard] * 4 + 4} y={227 + row * 28} anchor="start" size={13} mono>{load[shard] * 5}</Label>
    </g>)}
    <Note x={230} y={227} anchor="start">one popular title is in N–Z</Note>
  </>;
}

function AckBoundary() {
  const lanes = down => [{ name: 'Kiosk' }, { name: 'Leader', down }, { name: 'Follower' }];
  return <>
    <Head y={16}>Answer first, copy later</Head>
    <Lanes y={42} gap={46} foot={16} lanes={lanes([[52]])} domain={[0, 100]}
      messages={[{ from: 0, to: 1, at: 4, arrive: 14, label: 'write' }, { from: 1, to: 0, at: 24, arrive: 34, tone: tone.reply, label: 'saved' }]}
      events={[{ lane: 1, at: 20, tone: tone.stored }]}>
      {(px, laneY) => <><Label x={px(58)} y={laneY(1) - 8} anchor="start" size={13} tone={tone.fault}>crash</Label><Note x={px(40)} y={laneY(2) + 20} tone={tone.fault}>never got it: the write is lost</Note></>}
    </Lanes>
    <Rule y={170} />
    <Head y={192}>Copy first, then answer</Head>
    <Lanes y={218} gap={46} foot={16} lanes={lanes([[72]])} domain={[0, 100]}
      messages={[{ from: 0, to: 1, at: 4, arrive: 14, label: 'write' }, { from: 1, to: 2, at: 20, arrive: 30, tone: tone.request, label: 'copy' }, { from: 2, to: 1, at: 38, arrive: 48, tone: tone.reply }, { from: 1, to: 0, at: 50, arrive: 60, tone: tone.reply, label: 'saved' }]}
      events={[{ lane: 1, at: 18, tone: tone.stored }, { lane: 2, at: 34, tone: tone.stored }]}>
      {(px, laneY) => <><Label x={px(78)} y={laneY(1) - 8} anchor="start" size={13} tone={tone.fault}>crash</Label><Note x={px(40)} y={laneY(2) + 20} tone={tone.stored}>the write is still here</Note></>}
    </Lanes>
  </>;
}

function TwoWriters() {
  return <>
    <Page x={8} y={26} w={118} h={74} tone={tone.request} strong title="Leader East" lines={['shelf: B4', '[1,0]']} />
    <Page x={8} y={122} w={118} h={74} tone={tone.work} strong title="Leader West" lines={['shelf: C1', '[0,1]']} />
    <Arrow x1={130} y1={63} x2={210} y2={96} color={tone.request} /><Arrow x1={130} y1={159} x2={210} y2={126} color={tone.work} />
    <Page x={214} y={46} w={178} h={126} tone={tone.limit} title="Kept as alternatives" lines={['B4 with [1,0]', 'C1 with [0,1]', 'neither came first']} gap={20} />
    <Note x={303} y={160}>a rule or a person decides</Note>
    <Label x={67} y={16} size={13} weight={700}>changed offline</Label>
  </>;
}

function QuorumOverlap() {
  const row = (y, title, n, write, read, note, good) => {
    const step = 44;
    const x0 = 110;
    return <g key={title}>
      <Head y={y + 4}>{title}</Head>
      {Array.from({ length: n }, (_, index) => {
        const both = write.includes(index) && read.includes(index);
        return <circle key={index} cx={x0 + index * step} cy={y} r="13" fill={both ? tone.stored : c.plot} fillOpacity={both ? 0.4 : 1} stroke={both ? tone.stored : tone.machine} strokeWidth="2.2" />;
      })}
      <rect x={x0 + write[0] * step - 19} y={y - 20} width={(write.length - 1) * step + 38} height="40" rx="18" fill="none" stroke={tone.request} strokeWidth="2.2" />
      <rect x={x0 + read[0] * step - 16} y={y - 17} width={(read.length - 1) * step + 32} height="34" rx="16" fill="none" stroke={tone.reply} strokeWidth="2.2" strokeDasharray="5 3" />
      <Label x={392} y={y + 36} anchor="end" size={13} tone={good ? tone.stored : tone.fault}>{note}</Label>
    </g>;
  };
  return <>
    {row(38, '2 + 2 > 3', 3, [0, 1], [1, 2], 'one replica is in both sets', true)}
    <Rule y={90} />
    {row(122, '2 + 1 = 3', 3, [0, 1], [2], 'the read can miss the write', false)}
    <Rule y={174} />
    {row(206, '3 + 2 = 5', 5, [0, 1, 2], [3, 4], 'the read can miss the write', false)}
    <path d="M14 260h22" stroke={tone.request} strokeWidth="2.2" /><Note x={42} y={264} anchor="start">stored the write</Note>
    <path d="M206 260h22" stroke={tone.reply} strokeWidth="2.2" strokeDasharray="5 3" /><Note x={234} y={264} anchor="start">answered the read</Note>
  </>;
}

/** Operation drawn from its call to its answer. */
const Operation = ({ px, y, from, to, label, colour, at }) => <g>
  <path d={`M${px(from)} ${y - 8}v16M${px(to)} ${y - 8}v16M${px(from)} ${y}H${px(to)}`} stroke={colour} strokeWidth="2.6" />
  {at !== undefined && <circle cx={px(at)} cy={y} r="6" fill={colour} stroke={c.plot} strokeWidth="1.6" />}
  <Label x={(px(from) + px(to)) / 2} y={y - 13} size={13}>{label}</Label>
</g>;

function LegalReads() {
  const px = value => 62 + value * 8.1;
  const axis = y => <g><path d={`M62 ${y}H392`} stroke={c.axis} />{[0, 10, 20, 30, 40].map(value => <Note key={value} x={px(value)} y={y + 16} mono>{value}</Note>)}</g>;
  return <>
    <Head y={16}>Not allowed: the write had already finished</Head>
    <Label x={52} y={55} anchor="end" size={13}>writer</Label><Operation px={px} y={50} from={8} to={22} at={16} label="write “held”" colour={tone.request} />
    <Label x={52} y={91} anchor="end" size={13}>reader</Label><Operation px={px} y={86} from={27} to={38} label="reads “available”" colour={tone.fault} /><Cross x={px(32.5)} y={86} />
    <path d={`M${px(22)} 34V104`} stroke={tone.limit} strokeWidth="1.6" strokeDasharray="4 3" />
    <Rule y={118} />
    <Head y={140}>Allowed: the two overlap</Head>
    <Label x={52} y={179} anchor="end" size={13}>writer</Label><Operation px={px} y={174} from={8} to={22} at={21} label="write “held”" colour={tone.request} />
    <Label x={52} y={219} anchor="end" size={13}>reader</Label><Operation px={px} y={214} from={18} to={24} at={19.5} label="" colour={tone.reply} />
    <Label x={px(25)} y={219} anchor="start" size={13}>reads “available”</Label>
    {axis(238)}<Note x={227} y={274}>milliseconds</Note>
  </>;
}

function SessionReads() {
  return <Lanes lanes={[{ name: 'Ana' }, { name: 'East' }, { name: 'West' }]} y={42} gap={62} foot={34} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} unit="milliseconds"
    messages={[{ from: 0, to: 1, at: 4, arrive: 12, label: 'write' }, { from: 1, to: 0, at: 16, arrive: 24, tone: tone.reply, label: 'ok' }, { from: 0, to: 2, at: 34, arrive: 46, label: 'read' }, { from: 2, to: 0, at: 48, arrive: 60, tone: tone.fault, label: 'old value', along: 0.72 },
      { from: 1, to: 2, at: 60, arrive: 74, tone: tone.stored, label: 'copy' }]}
    events={[{ lane: 1, at: 14, tone: tone.stored, label: 'new', below: true }, { lane: 2, at: 74, tone: tone.stored, label: 'new', below: true }]} />;
}

function SerialOrders() {
  const px = value => 72 + value * 7.6;
  return <>
    <Head y={16}>What really happened</Head>
    <Label x={62} y={55} anchor="end" size={13}>T1</Label><Operation px={px} y={50} from={2} to={14} label="stock = 0" colour={tone.request} />
    <Label x={62} y={89} anchor="end" size={13}>T2</Label><Operation px={px} y={84} from={22} to={36} label="reads stock 1" colour={tone.work} />
    <path d="M72 104H392" stroke={c.axis} /><Note x={382} y={120} anchor="end">time</Note>
    <Rule y={130} />
    <Head y={152}>Serialisable accepts this story</Head>
    <Cell x={72} y={164} w={104} tone={tone.work} strong>T2 reads 1</Cell><Arrow x1={180} y1={177} x2={204} y2={177} color={tone.machine} /><Cell x={208} y={164} w={104} tone={tone.request} strong>T1 sets 0</Cell><Tick x={336} y={177} />
    <Note x={72} y={208} anchor="start">Some order explains both results</Note>
    <Head y={236}>Strict serialisable refuses it</Head>
    <Note x={72} y={256} anchor="start">T1 had finished before T2 began</Note><Cross x={336} y={251} />
  </>;
}

const replica = (x, y, name, value, colour = tone.stored) => <g key={name}><Device kind="database" x={x} y={y} tone={colour} /><Label x={x} y={y + 5} size={13} mono halo="none">{value}</Label><Label x={x} y={y + 33} size={13}>{name}</Label></g>;

function CutOff() {
  return <>
    <Region x={128} y={26} w={262} h={130} label="West" /><Region x={8} y={26} w={88} h={130} label="East" />
    {replica(206, 68, 'copy 1', 'v1')}{replica(316, 68, 'copy 2', 'v1')}{replica(52, 68, 'copy 3', 'v0', tone.fault)}
    <path d="M226 68H296" stroke={tone.reply} strokeWidth="2.4" /><path d="M74 68H184" stroke={tone.fault} strokeWidth="2" strokeDasharray="4 5" /><Cross x={112} y={68} size={8} />
    <Label x={261} y={138} size={13} tone={tone.reply}>2 of 3 copies: write saved</Label>
    <Head y={186}>A reader at East asks for the value</Head>
    <Cell x={8} y={198} w={184} h={30} tone={tone.fault} strong>answer v0 now</Cell><Cell x={208} y={198} w={184} h={30} tone={tone.limit} strong>wait, or refuse</Cell>
    <Note x={100} y={246}>available, but out of date</Note><Note x={300} y={246}>correct, but no answer</Note>
  </>;
}

function SameViewFromEast() {
  const history = (x, title, value, note) => <g key={title}>
    <Head x={x + 92} anchor="middle" y={16}>{title}</Head>
    <Page x={x + 34} y={28} w={116} h={58} tone={tone.stored} strong={value === 'v1'} title="West has" lines={[note]} />
    <path d={`M${x + 92} 92V126`} stroke={tone.fault} strokeWidth="2" strokeDasharray="4 5" /><Cross x={x + 92} y={109} />
    <Page x={x + 34} y={132} w={116} h={58} tone={tone.machine} title="East has" lines={['v0, no news']} />
    <Label x={x + 92} y={214} size={13} tone={value === 'v1' ? tone.fault : tone.reply}>{value === 'v1' ? '“v0” would be wrong' : '“v0” would be right'}</Label>
  </g>;
  return <>
    {history(6, 'History 1', 'v1', 'v1, saved')}{history(210, 'History 2', 'v0', 'v0, no write')}
    <rect x="12" y="126" width="376" height="70" rx="8" fill="none" stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" />
    <Label x={200} y={166} size={13} tone={tone.limit}>same</Label>
  </>;
}

function LocalOrFar() {
  return <Tracks x={92} y={20} w={292} domain={[0, 60]} ticks={[0, 20, 40, 60]} unit="milliseconds, links healthy" rowHeight={30} gap={20} tracks={[
    { label: 'near copy', spans: [{ from: 0, to: 5, tone: tone.work }], marks: [{ at: 5, label: '5 ms, may be behind', tone: tone.limit }] },
    { label: 'ask far', spans: [{ from: 0, to: 5, tone: tone.work }, { from: 5, to: 50, tone: tone.request, label: '45 ms trip to the leader' }], marks: [{ at: 50, tone: tone.reply }] }]} />;
}

export default {
  'replication-and-sharding': [272, ShardsAndCopies],
  'ack-boundary': [334, AckBoundary],
  'two-writers': [204, TwoWriters],
  'quorum-overlap': [274, QuorumOverlap],
  'consistency-contracts': [282, LegalReads],
  'session-reads': [lanesHeight(3, { y: 42, gap: 62, foot: 34 }), SessionReads],
  'serial-orders': [268, SerialOrders],
  'partitions-and-pacelc': [256, CutOff],
  'same-view': [226, SameViewFromEast],
  'local-or-far': [160, LocalOrFar],
};
