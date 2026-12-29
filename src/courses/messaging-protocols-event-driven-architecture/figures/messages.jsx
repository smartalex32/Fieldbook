import React from 'react';
import {
  Arrow, c, Cell, Cross, Device, Envelope, Head, Label, Lanes, Note, Page, Region, Rule, Screen, Slots, Tick, tone, Wire,
} from '../parts.jsx';

function Observatory() {
  const jobs = [['check', 60], ['forecast', 104], ['alerts', 148]];
  return <>
    {[40, 92, 144].map((y, index) => <g key={y}><Device kind="sensor" x={28} y={y} tone={tone.machine} scale={0.8} /><Arrow x1={46} y1={y} x2={88} y2={92 + (index - 1) * 9} color={tone.message} width={1.8} /></g>)}
    <Note x={8} y={184} anchor="start">120 stations</Note>
    <Device kind="gateway" x={112} y={92} tone={tone.work} label="gateway" />
    <Wire d="M138 92H212" tone={tone.message} width={2.4} dash="6 4" /><Envelope x={174} y={92} />
    <Label x={175} y={70} size={13} tone={tone.message}>cellular</Label><Note x={178} y={142}>sometimes</Note><Note x={178} y={158}>drops</Note>
    <Region x={216} y={16} w={104} h={164} label="centre" />
    {jobs.map(([name, y]) => <Cell key={name} x={226} y={y - 18} w={84} h={28} tone={tone.work}>{name}</Cell>)}
    {[70, 114].map(y => <Arrow key={y} x1={268} y1={y + 1} x2={268} y2={y + 15} color={tone.message} width={1.8} />)}
    <Arrow x1={312} y1={56} x2={336} y2={56} color={tone.message} /><Screen x={338} y={36} w={54} h={36} lines={['1.6 m']} tone={tone.work} />
    <Note x={365} y={96}>operators</Note>
    <Arrow x1={312} y1={144} x2={340} y2={144} color={tone.message} /><Device kind="cloud" x={364} y={144} tone={tone.work} scale={0.9} /><Note x={364} y={176}>partner</Note>
  </>;
}

function MessageOverBytes() {
  return <>
    <Head y={16}>What the programs see</Head>
    <Cell x={8} y={34} w={72} h={36} tone={tone.work}>station</Cell><Cell x={320} y={34} w={72} h={36} tone={tone.work}>centre</Cell>
    <Page x={132} y={26} w={136} h={52} tone={tone.message} strong title="one message" lines={['station-07, 1.6 m']} />
    <Arrow x1={82} y1={52} x2={128} y2={52} color={tone.message} /><Arrow x1={270} y1={52} x2={316} y2={52} color={tone.message} />
    <Rule y={98} />
    <Head y={120}>What the transport carries</Head>
    <Slots x={74} y={134} w={42} items={['7B', '22', '73', '74', '61', '74']} tone={tone.machine} mono />
    <Arrow x1={16} y1={147} x2={68} y2={147} color={tone.machine} /><Arrow x1={330} y1={147} x2={384} y2={147} color={tone.machine} />
    <Note x={200} y={182}>the first six bytes, with no idea of metres</Note>
  </>;
}

function AcceptedIsNotDone() {
  return <Lanes lanes={[{ name: 'Gateway' }, { name: 'Broker' }, { name: 'Centre' }]} domain={[0, 100]} y={34} gap={58} foot={42}
    messages={[{ from: 0, to: 1, at: 6, arrive: 18, label: 'E17', tone: tone.message }, { from: 1, to: 0, at: 22, arrive: 34, label: 'accepted', tone: tone.ack, along: 0.45 },
      { from: 1, to: 2, at: 58, arrive: 68, label: 'E17', tone: tone.message }]}
    events={[{ lane: 2, at: 82, label: 'reading saved', tone: tone.stored, below: true }]}>
    {(px, laneY) => <>
      <path d={`M${px(34)} ${laneY(2) + 34}H${px(82)}`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="5 4" />
      <Label x={px(56)} y={laneY(2) + 52} size={13} tone={tone.limit}>accepted, but no effect yet</Label>
    </>}
  </Lanes>;
}

/** Real values in each wrapper, from the outside in. */
function NestedEnvelope() {
  return <>
    <Region x={8} y={16} w={384} h={210} label="transport frame" tone={tone.machine} dash="0" />
    <Note x={22} y={44} anchor="start" mono>gateway:52144 → broker:8883</Note>
    <Region x={20} y={64} w={360} h={150} label="messaging protocol" tone={tone.message} dash="0" />
    <Label x={34} y={91} anchor="start" size={13} mono weight={500}>topic bay/station-07/tide/level</Label>
    <Region x={32} y={110} w={336} h={92} label="envelope" tone={tone.stored} dash="0" />
    <Label x={46} y={138} anchor="start" size={13} mono weight={500}>source  station-07</Label><Label x={46} y={158} anchor="start" size={13} mono weight={500}>id      E17</Label>
    <Label x={46} y={178} anchor="start" size={13} mono weight={500}>type    TideMeasured</Label>
    <Page x={254} y={126} w={104} h={64} tone={tone.work} strong title="body" lines={['1.6 metres']} />
  </>;
}

function LinkedIdentities() {
  const card = (x, id, name, cause, colour) => <Page x={x} y={48} w={112} h={92} tone={colour} title={name} lines={['id ' + id, 'cause ' + cause, 'job R8']} mono />;
  return <>
    {card(8, 'R8', 'Recheck', 'none', tone.message)}{card(144, 'E17', 'Reading', 'R8', tone.stored)}{card(280, 'E18', 'Correction', 'E17', tone.stored)}
    <Arrow x1={142} y1={104} x2={122} y2={104} color={tone.work} /><Arrow x1={278} y1={104} x2={258} y2={104} color={tone.work} />
    <Label x={200} y={26} size={13} tone={tone.work}>each cause points one step back</Label>
    <path d="M22 150v10H378v-10M200 150v10" fill="none" stroke={tone.limit} strokeWidth="2" /><Label x={200} y={180} size={13} tone={tone.limit}>one correlation ID, R8, ties all three together</Label>
  </>;
}

function PairAsKey() {
  const arriving = [['station-07', 'E17'], ['station-12', 'E17'], ['station-07', 'E17']];
  return <>
    <Head y={16}>Arriving</Head><Head x={242}  y={16}>Seen before?</Head>
    {arriving.map(([source, id], index) => {
      const y = 30 + index * 50;
      const repeat = index === 2;
      return <g key={index}>
        <Cell x={8} y={y} w={92} h={32} tone={tone.message}>{source}</Cell><Cell x={100} y={y} w={48} h={32} tone={tone.message} mono>{id}</Cell>
        <Arrow x1={154} y1={y + 16} x2={236} y2={y + 16} color={repeat ? tone.fault : tone.ack} dashed={repeat ? '5 4' : undefined} />
        {repeat ? <Cross x={252} y={y + 16} /> : <Tick x={252} y={y + 16} />}
        <Label x={268} y={y + 21} anchor="start" size={13}>{repeat ? 'yes, a retry' : 'no, keep it'}</Label>
      </g>;
    })}
    <Note x={200} y={196}>The ID alone would mix up the first two.</Note>
  </>;
}

function WaitOrCarryOn() {
  return <>
    <Head y={16}>Synchronous call: both must be up</Head>
    <Lanes x={72} y={40} gap={48} foot={8} lanes={[{ name: 'Caller' }, { name: 'Service' }]} domain={[0, 100]}
      spans={[{ lane: 0, from: 10, to: 52, tone: tone.limit, label: 'waits' }, { lane: 0, from: 54, to: 96, tone: tone.work, label: 'next step' }, { lane: 1, from: 18, to: 42, tone: tone.work }]}
      messages={[{ from: 0, to: 1, at: 10, arrive: 18, tone: tone.message }, { from: 1, to: 0, at: 42, arrive: 52, tone: tone.ack }]} />
    <Rule y={116} />
    <Head y={138}>Message through a broker: at different times</Head>
    <Lanes x={72} y={166} gap={48} foot={26} lanes={[{ name: 'Caller' }, { name: 'Broker' }, { name: 'Service', down: [[2, 56]] }]} domain={[0, 100]}
      spans={[{ lane: 0, from: 22, to: 96, tone: tone.work, label: 'next step' }, { lane: 1, from: 16, to: 62, tone: tone.stored, label: 'keeps it' }, { lane: 2, from: 72, to: 92, tone: tone.work }]}
      messages={[{ from: 0, to: 1, at: 8, arrive: 16, tone: tone.message }, { from: 1, to: 2, at: 62, arrive: 72, tone: tone.message }]}>
      {(px, laneY) => <Note x={px(28)} y={laneY(2) + 21}>restarting</Note>}
    </Lanes>
  </>;
}

function MatchReplies() {
  return <Lanes lanes={[{ name: 'Dashboard' }, { name: 'Quality' }]} x={84} w={302} y={52} gap={112} foot={22} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 6, arrive: 20, label: 'E17? c1', tone: tone.message, along: 0.72, side: 'left' }, { from: 0, to: 1, at: 26, arrive: 40, label: 'E22? c2', tone: tone.message, along: 0.5 },
      { from: 1, to: 0, at: 54, arrive: 66, label: '1.9 m, c2', tone: tone.ack, along: 0.24, side: 'left' }, { from: 1, to: 0, at: 74, arrive: 86, label: '1.6 m, c1', tone: tone.ack, along: 0.5 }]}
    events={[{ lane: 0, at: 66, label: 'c2 is E22', tone: tone.ack, dx: -8 }, { lane: 0, at: 86, label: 'c1 is E17', tone: tone.ack, dx: 4, dy: -16 }]}>
    {(px, laneY) => <Note x={px(50)} y={laneY(1) + 24}>The replies come back in the other order.</Note>}
  </Lanes>;
}

function SameSilence() {
  const cases = [['request lost', { lost: true }, null, 'nothing changed'], ['still working', {}, 'late', 'will change'], ['reply lost', {}, 'lost', 'already changed']];
  return <>
    {cases.map(([name, request, reply, outcome], index) => {
      const y = 36 + index * 88;
      return <g key={name}>
        <Lanes x={64} w={214} y={y} gap={42} foot={0} lanes={[{ name: 'Caller' }, { name: 'Owner' }]} domain={[0, 100]}
          marks={[{ at: 70, lanes: [0, 0], label: index ? undefined : 'gives up' }]}
          messages={[{ from: 0, to: 1, at: 6, arrive: 26, tone: tone.message, ...request }, ...(reply ? [{ from: 1, to: 0, at: reply === 'late' ? 72 : 42, arrive: reply === 'late' ? 92 : 62, tone: tone.ack, lost: reply === 'lost' }] : [])]}
          spans={reply ? [{ lane: 1, from: 27, to: reply === 'late' ? 71 : 41, tone: tone.work }] : []} />
        <Label x={290} y={y + 14} anchor="start" size={13}>{name}</Label><Note x={290} y={y + 32} anchor="start">{outcome}</Note>
      </g>;
    })}
    <Note x={200} y={278}>The caller sees the same silence each time.</Note>
  </>;
}

function CommandThenEvent() {
  return <Lanes lanes={[{ name: 'Operator' }, { name: 'Control' }, { name: 'Dashboard' }, { name: 'Inventory' }]} x={82} w={304} y={36} gap={62} foot={30} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 4, arrive: 16, label: 'CalibrateSensor', tone: tone.message, along: 0.4 }, { from: 1, to: 2, at: 60, arrive: 72, label: 'SensorCalibrated', tone: tone.ack, along: 0.5, side: 'left' }, { from: 1, to: 3, at: 60, arrive: 76, tone: tone.ack }]}
    spans={[{ lane: 1, from: 20, to: 58, tone: tone.work, label: 'may refuse' }]}
    events={[{ lane: 2, at: 82, label: 'new view', tone: tone.stored, anchor: 'start' }, { lane: 3, at: 82, label: 'new stock', tone: tone.stored, anchor: 'start', below: true }]}>
    {(px, laneY) => <><Label x={px(66)} y={laneY(0) - 14} size={13} tone={tone.message}>asks one owner</Label><Label x={px(24)} y={laneY(3) + 24} size={13} tone={tone.ack}>tells anyone who cares</Label></>}
  </Lanes>;
}

function NotifyOrCarry() {
  return <>
    <Head y={16}>Notification: small, then a fetch</Head>
    <Lanes x={82} w={304} y={44} gap={56} foot={8} lanes={[{ name: 'Station' }, { name: 'Dashboard' }]} domain={[0, 100]}
      messages={[{ from: 0, to: 1, at: 4, arrive: 14, label: 'C9 changed', tone: tone.message }, { from: 1, to: 0, at: 40, arrive: 50, label: 'C9?', tone: tone.message }, { from: 0, to: 1, at: 66, arrive: 76, label: '+0.02 m', tone: tone.ack }]}
      events={[{ lane: 1, at: 84, tone: tone.stored }]} />
    <Rule y={126} />
    <Head y={148}>Event that carries the state: no fetch</Head>
    <Lanes x={82} w={304} y={176} gap={56} foot={8} lanes={[{ name: 'Station', down: [[34]] }, { name: 'Dashboard' }]} domain={[0, 100]}
      messages={[{ from: 0, to: 1, at: 4, arrive: 14, label: 'C9: +0.02 m, 10:00', tone: tone.message }]}
      events={[{ lane: 1, at: 22, tone: tone.stored }]}>
      {(px, laneY) => <><Label x={px(66)} y={laneY(0) - 14} size={13} tone={tone.fault}>offline</Label><Label x={px(60)} y={laneY(1) + 22} size={13} tone={tone.stored}>still shows +0.02 m</Label></>}
    </Lanes>
  </>;
}

export default {
  'messaging-orientation': [196, Observatory], 'message-over-bytes': [194, MessageOverBytes], 'accepted-is-not-done': [212, AcceptedIsNotDone],
  'messages-and-envelopes': [236, NestedEnvelope], 'linked-identities': [192, LinkedIdentities], 'pair-as-key': [206, PairAsKey],
  'calls-and-messages': [292, WaitOrCarryOn], 'match-replies': [196, MatchReplies], 'same-silence': [288, SameSilence],
  'message-intent': [256, CommandThenEvent], 'notify-or-carry': [262, NotifyOrCarry],
};
