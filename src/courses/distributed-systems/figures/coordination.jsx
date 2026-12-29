import React from 'react';
import {
  Arrow, c, Cell, Cross, Head, Label, Lanes, lanesHeight, Lines, Note, Page, Pointer, Rule, Slots, Tick, tone,
} from '../parts.jsx';

function OneValuePerPosition() {
  const log = (y, name, last, colour) => <g key={name}>
    <Label x={92} y={y + 18} anchor="end" size={13} weight={700}>{name}</Label>
    <Slots x={104} y={y} w={42} tone={tone.stored} items={['a', 'b', 'c']} />
    <Cell x={230} y={y} w={96} tone={colour} strong dash={last ? undefined : '3 3'}>{last}</Cell>
  </g>;
  return <>
    <Head y={16}>Two changes want position 4</Head>
    <Cell x={104} y={26} w={96} tone={tone.request}>hold East</Cell><Cell x={230} y={26} w={96} tone={tone.request}>hold West</Cell>
    <Rule y={66} />
    <Head y={88}>Agreement: the same change everywhere</Head>
    {log(100, 'replica 1', 'hold West', tone.stored)}{log(132, 'replica 2', 'hold West', tone.stored)}{log(164, 'replica 3', 'hold West', tone.stored)}
    {[1, 2, 3, 4].map((position, index) => <Note key={position} x={index < 3 ? 125 + index * 42 : 278} y={206} mono>{position}</Note>)}
    <Tick x={350} y={145} /><Note x={200} y={228}>Two replicas with different entries at 4 would break it</Note>
  </>;
}

const voters = (y, groups, need) => {
  let index = 0;
  return groups.map((size, group) => {
    const start = 36 + index * 62 + group * 22;
    index += size;
    const enough = size >= need;
    return <g key={group}>
      <rect x={start - 22} y={y - 22} width={(size - 1) * 62 + 44} height="44" rx="20" fill={enough ? tone.reply : tone.machine} fillOpacity=".08" stroke={enough ? tone.reply : tone.machine} strokeWidth="1.8" strokeDasharray={enough ? undefined : '4 4'} />
      {Array.from({ length: size }, (_, item) => <circle key={item} cx={start + item * 62} cy={y} r="12" fill={enough ? tone.reply : c.plot} fillOpacity={enough ? 0.35 : 1} stroke={enough ? tone.reply : tone.machine} strokeWidth="2" />)}
      <Label x={start + (size - 1) * 31} y={y + 41} size={13} tone={enough ? tone.reply : c.muted}>{enough ? `${size} votes: can decide` : size === 1 ? '1' : size + ' votes'}</Label>
    </g>;
  });
};
function Majorities() {
  return <>
    <Head y={16}>Any two majorities of five share a voter</Head>
    {[0, 1, 2, 3, 4].map(index => <g key={index}><circle cx={60 + index * 70} cy={56} r="14" fill={index === 2 ? tone.stored : c.plot} fillOpacity={index === 2 ? 0.4 : 1} stroke={index === 2 ? tone.stored : tone.machine} strokeWidth="2.2" /><Label x={60 + index * 70} y={61} size={13} halo="none">{index + 1}</Label></g>)}
    <rect x="38" y="33" width="184" height="46" rx="20" fill="none" stroke={tone.request} strokeWidth="2.2" /><rect x="180" y="29" width="182" height="54" rx="20" fill="none" stroke={tone.work} strokeWidth="2.2" strokeDasharray="6 4" />
    <Rule y={98} />
    <Head y={120}>Split 3 and 2</Head>{voters(152, [3, 2], 3)}
    <Rule y={208} />
    <Head y={230}>Split 2, 2 and 1: nobody has three</Head>{voters(262, [2, 2, 1], 3)}
  </>;
}

function LateProgress() {
  return <Lanes lanes={[{ name: 'V1' }, { name: 'V2' }, { name: 'V3' }]} x={40} w={346} y={44} gap={52} foot={40} domain={[0, 100]}
    spans={[{ lane: 0, from: 6, to: 24, tone: tone.limit }, { lane: 1, from: 8, to: 26, tone: tone.limit }, { lane: 2, from: 7, to: 25, tone: tone.limit }, { lane: 0, from: 38, to: 56, tone: tone.limit }, { lane: 1, from: 37, to: 55, tone: tone.limit }, { lane: 2, from: 36, to: 54, tone: tone.limit },
      { lane: 1, from: 80, to: 99, tone: tone.reply, label: 'leads' }]}
    messages={[{ from: 1, to: 0, at: 66, arrive: 71, tone: tone.request }, { from: 1, to: 2, at: 66, arrive: 71, tone: tone.request }, { from: 0, to: 1, at: 74, arrive: 79, tone: tone.reply, label: 'yes' }]}>
    {(px, laneY) => <>
      <Label x={px(16)} y={26} size={13} tone={tone.limit}>1, 1, 1 votes</Label><Label x={px(47)} y={26} size={13} tone={tone.limit}>split again</Label><Label x={px(84)} y={26} size={13} tone={tone.reply}>2 votes of 3</Label>
      <path d={`M${px(0)} ${laneY(2) + 28}H${px(60)}`} stroke={tone.limit} strokeWidth="5" /><path d={`M${px(80)} ${laneY(2) + 28}H${px(100)}`} stroke={tone.reply} strokeWidth="5" />
      <Note x={px(30)} y={laneY(2) + 48}>no decision, and none wrong</Note><Note x={px(88)} y={laneY(2) + 48}>decisions</Note>
    </>}
  </Lanes>;
}

function ElectLeader() {
  return <Lanes lanes={[{ name: 'S1' }, { name: 'S2' }, { name: 'S3' }]} x={40} w={346} y={46} gap={70} foot={34} domain={[0, 100]}
    spans={[{ lane: 0, from: 0, to: 24, tone: tone.limit, label: 'timer 1' }, { lane: 1, from: 0, to: 38, tone: tone.limit, dash: '4 3' }, { lane: 2, from: 0, to: 38, tone: tone.limit, dash: '4 3' }, { lane: 0, from: 56, to: 98, tone: tone.reply }]}
    messages={[{ from: 0, to: 1, at: 27, arrive: 38, label: 'vote?' }, { from: 0, to: 2, at: 27, arrive: 38, tone: tone.request }, { from: 1, to: 0, at: 42, arrive: 54, tone: tone.reply, label: 'yes' },
      { from: 0, to: 1, at: 66, arrive: 76, tone: tone.work, label: 'I lead' }, { from: 0, to: 2, at: 66, arrive: 76, tone: tone.work }]}
    events={[{ lane: 0, at: 26, tone: tone.request, label: 'term 1, votes for itself', dx: 6, dy: -4 }]}>
    {(px, laneY) => <><Label x={px(98)} y={laneY(0) - 14} anchor="end" size={13} tone={tone.reply}>leader</Label><Note x={px(50)} y={laneY(2) + 30}>S1’s timer runs out first. Two votes of three elect it.</Note></>}
  </Lanes>;
}

function LogMarkers() {
  const row = (y, name, count) => <g key={name}><Label x={86} y={y + 19} anchor="end" size={13} weight={700}>{name}</Label>
    <Slots x={96} y={y} w={56} h={28} items={['1/2', '2/2', '3/4', '4/4', '5/4'].slice(0, count).map((label, index) => ({ label, tone: tone.stored, strong: index < 4 }))} mono /></g>;
  return <>
    <Pointer x={96 + 56 * 3 - 28} y={50} tone={tone.work} label="applied" dx={-14} />
    <Pointer x={96 + 56 * 4 - 28} y={50} tone={tone.reply} label="committed" dx={18} />
    {row(54, 'S1 leads', 5)}{row(92, 'S2', 4)}{row(130, 'S3', 4)}
    <Pointer x={96 + 56 * 5 - 28} y={86} up length={80} tone={tone.request} label="only saved here" dx={-22} />
    <Note x={96} y={180} anchor="start">index/term</Note>
  </>;
}

const logs = [
  [[2, 2, 0, 0, 0], 'S1 leads term 2, then stops', [0]],
  [[2, 2, 0, 0, 3], 'S5 leads term 3, then stops', [4]],
  [[2, 2, 2, 0, 3], 'S1 leads term 4, copies 2/2', [0]],
  [[24, 24, 24, 0, 3], 'S1 adds 3/4 on a majority', [0]],
];
/** Logs of the five servers after steps 1 to 4 of the trace. */
function OldTermTrace() {
  return <>
    {['S1', 'S2', 'S3', 'S4', 'S5'].map((name, index) => <Label key={name} x={36 + index * 78} y={18} size={13} weight={700}>{name}</Label>)}
    {logs.map(([servers, title, leaders], step) => {
      const y = 30 + step * 74;
      return <g key={title}>
        <Head y={y + 14}>{step + 1}. {title}</Head>
        {servers.map((value, index) => <g key={index}>
          {(value ? value === 24 ? ['2/2', '3/4'] : [value === 3 ? '2/3' : '2/2'] : ['']).map((label, slot) => <Cell key={slot} x={6 + index * 78 + slot * 34} y={y + 24} w={value ? 34 : 60} mono dash={label ? undefined : '3 4'}
            tone={!label ? tone.machine : label === '2/3' ? tone.limit : step === 3 ? tone.reply : tone.stored} strong={step === 3 && value === 24}>{label}</Cell>)}
          {leaders.includes(index) && <path d={`M${6 + index * 78} ${y + 56}h60`} stroke={tone.request} strokeWidth="3" />}
        </g>)}
      </g>;
    })}
    <path d="M20 334h22" stroke={tone.request} strokeWidth="3" /><Note x={48} y={338} anchor="start">leader</Note>
    <rect x="124" y="326" width="16" height="12" fill={tone.reply} fillOpacity=".32" stroke={tone.reply} strokeWidth="2" /><Note x={146} y={338} anchor="start">committed, only at step 4</Note>
  </>;
}

function CarryTheValue() {
  return <Lanes lanes={[{ name: 'P2' }, { name: 'A' }, { name: 'B' }, { name: 'C' }]} x={40} w={346} y={30} gap={66} foot={46} domain={[0, 100]}
    messages={[{ from: 0, to: 2, at: 28, arrive: 40, label: 'prepare 8', tone: tone.request, along: 0.24 }, { from: 0, to: 3, at: 28, arrive: 40, tone: tone.request },
      { from: 2, to: 0, at: 43, arrive: 57, tone: tone.reply }, { from: 3, to: 0, at: 45, arrive: 60, tone: tone.reply, label: 'nothing', along: 0.16 },
      { from: 0, to: 2, at: 66, arrive: 78, tone: tone.request, label: 'accept 8: East', along: 0.24 }, { from: 0, to: 3, at: 66, arrive: 78, tone: tone.request }]}
    events={[{ lane: 1, at: 10, tone: tone.stored, label: '5: East', below: true }, { lane: 2, at: 10, tone: tone.stored, label: '5: East', below: true },
      { lane: 2, at: 80, tone: tone.stored, label: '8: East', below: true, dx: 14 }, { lane: 3, at: 80, tone: tone.stored, label: '8: East', below: true, dx: 14 }]}>
    {(px, laneY) => <><Label x={px(55)} y={laneY(0) - 12} size={13} tone={tone.reply}>B says 5: East</Label><Note x={px(48)} y={laneY(3) + 42}>P2 wanted “West”, but must carry “East” forward</Note></>}
  </Lanes>;
}

function RenewOrLose() {
  return <Lanes lanes={[{ name: 'Lease' }, { name: 'Worker A' }]} y={42} gap={66} foot={34} domain={[0, 60]} ticks={[0, 15, 30, 45, 60]} unit="seconds"
    spans={[{ lane: 0, from: 0, to: 40, tone: tone.reply }, { lane: 0, from: 40, to: 60, tone: tone.limit, dash: '4 3', label: 'expired' }, { lane: 1, from: 24, to: 52, tone: tone.fault, dash: '3 3' }]}
    messages={[{ from: 1, to: 0, at: 8, arrive: 10, tone: tone.request, label: 'renew', side: 'right' }, { from: 1, to: 0, at: 18, arrive: 20, tone: tone.request, label: 'renew', side: 'right' }]}
    events={[{ lane: 1, at: 52, tone: tone.fault, label: 'still thinks it owns it', below: true, anchor: 'end' }]}>
    {(px, laneY) => <><Label x={px(20)} y={laneY(0) - 14} size={13} tone={tone.reply}>A may work</Label><Label x={px(38)} y={laneY(1) - 15} size={13} tone={tone.fault}>paused</Label></>}
  </Lanes>;
}

function StaleWriter() {
  return <Lanes lanes={[{ name: 'Worker A' }, { name: 'Worker B' }, { name: 'Store' }]} y={36} gap={72} foot={50} domain={[0, 100]}
    spans={[{ lane: 0, from: 22, to: 72, tone: tone.fault, dash: '3 3', label: 'paused, lease runs out' }]}
    messages={[{ from: 1, to: 2, at: 50, arrive: 58, tone: tone.request, label: 'write, 15', side: 'left' }, { from: 0, to: 2, at: 76, arrive: 90, tone: tone.request, label: 'write, 14', along: 0.3, side: 'left' }]}
    events={[{ lane: 0, at: 8, tone: tone.reply, label: 'token 14' }, { lane: 1, at: 40, tone: tone.reply, label: 'token 15', dx: -14 }]}>
    {(px, laneY) => <>
      <Cell x={px(20) - 40} y={laneY(2) + 14} w={80} tone={tone.stored}>highest 14</Cell><Cell x={px(58) - 40} y={laneY(2) + 14} w={80} tone={tone.stored} strong>highest 15</Cell>
      <Cross x={px(90)} y={laneY(2)} size={8} /><Label x={px(100)} y={laneY(2) + 32} anchor="end" size={13} tone={tone.fault}>refused</Label>
    </>}
  </Lanes>;
}

function FenceGap() {
  return <Lanes lanes={[{ name: 'Leases' }, { name: 'Worker A' }, { name: 'Store' }]} y={42} gap={64} foot={46} domain={[0, 100]}
    messages={[{ from: 1, to: 2, at: 46, arrive: 54, label: 'write, 14' }]} events={[{ lane: 0, at: 28, tone: tone.reply, label: '15 given to B' }, { lane: 2, at: 78, tone: tone.stored, label: 'first sees 15' }]}
    spans={[{ lane: 2, from: 28, to: 78, tone: tone.limit }]}>
    {(px, laneY) => <><Tick x={px(54)} y={laneY(2)} tone={tone.fault} /><path d={`M${px(28)} ${laneY(0) + 8}V${laneY(2) - 10}`} stroke={tone.limit} strokeWidth="1.6" strokeDasharray="4 4" />
      <Note x={px(53)} y={laneY(2) + 26} tone={tone.limit}>still accepts 14 in this gap</Note></>}
  </Lanes>;
}

function WatchThenRead() {
  return <Lanes lanes={[{ name: 'Config' }, { name: 'Client' }]} y={44} gap={92} foot={22} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 18, arrive: 28, tone: tone.limit, label: 'changed' }, { from: 1, to: 0, at: 58, arrive: 68, tone: tone.request, label: 'read', side: 'left' }, { from: 0, to: 1, at: 74, arrive: 84, tone: tone.reply, label: 'v6' }]}
    events={[{ lane: 0, at: 16, tone: tone.stored, label: 'v5' }, { lane: 0, at: 42, tone: tone.stored, label: 'v6' }, { lane: 1, at: 84, tone: tone.reply, label: 'uses v6', below: true }]} />;
}

export default {
  consensus: [238, OneValuePerPosition],
  majorities: [312, Majorities],
  'late-progress': [206, LateProgress],
  'raft-and-paxos': [226, ElectLeader],
  'log-markers': [192, LogMarkers],
  'old-term-trace': [346, OldTermTrace],
  'paxos-ballots': [282, CarryTheValue],
  'lease-renewal': [lanesHeight(2, { y: 42, gap: 66, foot: 34 }), RenewOrLose],
  'coordination-and-fencing': [226, StaleWriter],
  'fence-gap': [208, FenceGap],
  'watch-then-read': [172, WatchThenRead],
};
