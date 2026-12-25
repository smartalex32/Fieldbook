import React from 'react';
import {
  Arrow, c, Cell, Cross, Curve, Dots, FigurePlot, Head, Label, Lanes, Lines, Note, Page, Region, Rule, Tick, tone,
} from '../parts.jsx';

function NarrowestStage() {
  const row = (y, replicas) => {
    const rate = replicas * 40; const flow = Math.min(rate, 90); const thick = value => value * 0.5;
    const mid = y + 44;
    return <g key={replicas}><Head y={y}>{replicas === 1 ? 'One replica' : 'Three replicas'}</Head>
      {Array.from({ length: replicas }, (_, index) => <Cell key={index} x={70} y={mid - replicas * 11 + index * 22} w={90} h={20} tone={tone.part} strong={rate < 90}>{`${40}/s`}</Cell>)}
      <Cell x={236} y={mid - 22.5} w={90} h={45} tone={tone.stored} strong={rate > 90}>store 90/s</Cell>
      <path d={`M10 ${mid}H66M164 ${mid}H232M330 ${mid}H380`} stroke={tone.request} strokeOpacity=".35" strokeWidth={thick(flow)} /><Label x={198} y={mid + 5} size={13} mono>{flow}/s</Label><Label x={355} y={mid + 5} size={13} mono>{flow}/s</Label>
      <Label x={replicas === 1 ? 115 : 281} y={mid + (replicas === 1 ? 30 : 42)} size={13} tone={tone.limit}>limits the path</Label></g>;
  };
  return <>{row(16, 1)}<Rule y={106} />{row(128, 3)}</>;
}

function BurstOfAMinute() {
  return <FigurePlot x={58} y={30} w={318} h={168} xDomain={[0, 60]} yDomain={[0, 4500]} xTicks={[0, 15, 30, 45, 60]} yTicks={[0, [1500, '1,500'], [3000, '3,000'], [4500, '4,500']]} xLabel="seconds since the burst began" yLabel="requests in total">
    {(px, py) => <><path d={`M${px(0)} ${py(0)}L${px(60)} ${py(4200)}V${py(2400)}Z`} fill={tone.limit} fillOpacity=".18" /><Curve points={[[0, 0], [60, 4200]]} px={px} py={py} tone={tone.request} width={3} /><Curve points={[[0, 0], [60, 2400]]} px={px} py={py} tone={tone.good} width={3} dash="7 4" /><Label x={px(30)} y={py(2650)} anchor="end" size={13}>arrived, 70/s</Label><Label x={px(41)} y={py(1150)} anchor="start" size={13}>finished, 40/s</Label><path d={`M${px(60)} ${py(4200)}V${py(2400)}`} stroke={tone.limit} strokeWidth="3.4" /><Label x={px(58.5)} y={py(2700)} anchor="end" size={13} tone={tone.limit}>1,800 wait</Label></>}
  </FigurePlot>;
}

function ReplicasNeedConnections() {
  const block = (y, replicas) => <g><Head y={y}>{replicas} replicas, 12 connections each</Head>{Array.from({ length: Math.max(40, replicas * 12) }, (_, index) => { const owner = Math.floor(index / 12); const used = index < replicas * 12; const over = index >= 40; return <rect key={index} x={14 + (index % 20) * 14} y={y + 12 + Math.floor(index / 20) * 18} width="10" height="13" rx="2" fill={used ? over ? tone.fault : tone.part : c.plot} fillOpacity={over ? 0.5 : owner % 2 ? 0.55 : 0.22} stroke={used ? over ? tone.fault : tone.part : tone.rest} strokeDasharray={used ? undefined : '2 2'} />; })}</g>;
  return <>{block(16, 3)}<Label x={306} y={40} anchor="start" size={13} tone={tone.good}>36 of 40</Label><Label x={306} y={57} anchor="start" size={13} tone={tone.good}>allowed</Label><Rule y={78} />{block(100, 4)}<path d="M10 149H296" stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" /><Label x={306} y={136} anchor="start" size={13} tone={tone.limit}>limit: 40</Label><Label x={306} y={165} anchor="start" size={13} tone={tone.fault}>8 too many</Label></>;
}

function HealthyButUseless() {
  return <Lanes lanes={[{ name: 'Health', sub: 'check' }, { name: 'Bookings' }, { name: 'Store', down: [[36, 100]] }, { name: 'Reader' }]} x={82} w={302} y={34} gap={58} foot={24} domain={[0, 100]}
    messages={[...[8, 48, 78].flatMap(at => [{ from: 0, to: 1, at, arrive: at + 4, tone: tone.rest }, { from: 1, to: 0, at: at + 5, arrive: at + 9, tone: tone.rest }]), { from: 3, to: 1, at: 14, arrive: 20, tone: tone.request }, { from: 1, to: 3, at: 26, arrive: 32, tone: tone.good }, { from: 3, to: 1, at: 56, arrive: 62, tone: tone.request }, { from: 1, to: 2, at: 63, arrive: 66, tone: tone.request, lost: true }]}
    events={[8, 48, 78].map(at => ({ lane: 0, at: at + 9, label: 'up', tone: tone.good }))}>
    {(px, laneY) => <><Label x={px(30)} y={laneY(3) + 21} size={13} tone={tone.good}>booked</Label><Label x={px(80)} y={laneY(3) + 21} size={13} tone={tone.fault}>no booking</Label><Label x={px(98)} y={laneY(2) + 21} anchor="end" size={13} tone={tone.fault}>store stops</Label></>}
  </Lanes>;
}

function RetriesMultiply() {
  const xs = [14, 118, 222, 326];
  const y = (level, index) => 30 + (index + 0.5) * 216 / 3 ** level;
  return <>
    {['Kiosk', 'Bookings', 'Reminders', 'Sender'].map((name, level) => <Label key={name} x={xs[level] + (level === 0 ? 14 : 8)} y={16} size={13} weight={700}>{name}</Label>)}
    {[0, 1, 2].map(level => Array.from({ length: 3 ** (level + 1) }, (_, index) => <path key={index} d={`M${xs[level] + 12} ${y(level, Math.floor(index / 3))}L${xs[level + 1]} ${y(level + 1, index)}`} stroke={level === 2 ? tone.fault : tone.request} strokeWidth="1.5" strokeOpacity=".8" />))}
    {[0, 1, 2, 3].map(level => Array.from({ length: 3 ** level }, (_, index) => <circle key={index} cx={xs[level] + 6} cy={y(level, index)} r={level === 3 ? 3.2 : 6} fill={level === 3 ? tone.fault : tone.part} />))}
    {[1, 3, 9, 27].map((count, level) => <Label key={count} x={xs[level] + (level === 0 ? 14 : 8)} y={270} size={13} mono tone={level === 3 ? tone.fault : c.ink}>{count}</Label>)}<Label x={392} y={270} anchor="end" size={13} tone={tone.fault}>calls</Label>
  </>;
}

function SpreadTheRetries() {
  const px = value => 74 + value * 30.5;
  const row = (y, title, times) => <g><Head y={y}>{title}</Head>{times.map((list, client) => list.map(at => <path key={client + ':' + at} d={`M${px(at)} ${y + 14 + client * 12}v9`} stroke={at === 0 ? tone.rest : tone.request} strokeWidth="4" />))}<path d={`M${px(0) - 8} ${y + 64}H${px(10) + 4}`} stroke={tone.rest} /></g>;
  return <>
    {row(16, 'Same waits: the retries arrive together', Array(4).fill([0, 1, 3, 7]))}{[1, 3, 7].map(at => <Label key={at} x={px(at)} y={96} size={13} tone={tone.fault}>4</Label>)}
    <Rule y={108} />{row(130, 'Random extra time: they spread out', [[0, 1.3, 3.8, 8.4], [0, 1.9, 4.9, 9.6], [0, 1.1, 3.3, 7.6], [0, 1.6, 4.3, 9]])}
    {[0, 2, 4, 6, 8, 10].map(at => <Note key={at} x={px(at)} y={212} mono>{at}</Note>)}<Note x={px(5)} y={230}>seconds after the first failure</Note><Note x={8} y={60} anchor="start">kiosks</Note><Note x={8} y={174} anchor="start">kiosks</Note>
  </>;
}

function OutageThenDrain() {
  return <FigurePlot x={52} y={34} w={326} h={150} xDomain={[0, 60]} yDomain={[0, 1000]} xTicks={[0, 10, 20, 30, 40, 50, 60]} yTicks={[0, 300, 600, [1000, '1,000']]} xLabel="seconds since delivery stopped" yLabel="reminders waiting">
    {(px, py) => <><rect x={px(0)} y={py(1000)} width={px(30) - px(0)} height={py(0) - py(1000)} fill={tone.fault} fillOpacity=".08" /><path d={`M${px(0)} ${py(1000)}H${px(60)}`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" /><Curve points={[[0, 0], [30, 600], [50, 0], [60, 0]]} px={px} py={py} tone={tone.stored} width={3} /><circle cx={px(30)} cy={py(600)} r="5" fill={tone.stored} /><Label x={px(31.5)} y={py(620)} anchor="start" size={13}>600 after 30 s</Label><Label x={px(14)} y={py(800)} size={13} tone={tone.fault}>delivery down</Label><Label x={px(59)} y={py(850)} anchor="end" size={13} tone={tone.limit}>queue is full</Label><Label x={px(43)} y={py(330)} anchor="start" size={13}>30/s faster out</Label></>}
  </FigurePlot>;
}

function FifteenLate() {
  return <>
    <Head y={16}>1,000 bookings in ten minutes</Head><Dots x={13} y={30} count={200} cols={40} gap={7.6} r={2.7} toneOf={index => index >= 197 ? tone.fault : tone.good} hollow={index => index >= 197} />
    <Note x={318} y={44} anchor="start">one dot is</Note><Note x={318} y={61} anchor="start">5 bookings</Note><Rule y={86} />
    <Head y={108}>Late or lost, one by one</Head>{Array.from({ length: 15 }, (_, index) => <g key={index}><rect x={8 + index * 25.6} y={122} width="20" height="24" rx="3" fill={index < 10 ? tone.limit : tone.fault} fillOpacity={index < 10 ? 0.25 : 0.4} stroke={index < 10 ? tone.limit : tone.fault} strokeWidth="1.6" /></g>)}
    <path d="M262 114V154" stroke={c.ink} strokeWidth="2.2" /><Label x={134} y={168} size={13} tone={tone.limit}>10 are allowed (1%)</Label><Label x={328} y={168} size={13} tone={tone.fault}>5 too many</Label>
  </>;
}

function FollowOneBooking() {
  const px = value => 118 + value * 375;
  const spans = [['reserve', 0, 0.62, tone.part], ['check access', 0.03, 0.08, tone.part], ['wait in the pool', 0.08, 0.53, tone.limit], ['save R401', 0.53, 0.58, tone.stored]];
  return <>
    <Head y={16}>Metric: how many are slow?</Head>{[6, 7, 5, 8, 19, 24].map((value, index) => <g key={index}><rect x={250 + index * 24} y={46 - value * 1.4} width="16" height={value * 1.4} fill={index > 3 ? tone.fault : tone.rest} fillOpacity=".5" /></g>)}<path d="M246 46H392" stroke={tone.rest} />
    <Rule y={58} /><Head y={80}>Trace: where did request q-81 spend its time?</Head>
    {spans.map(([name, from, to, colour], index) => { const y = 92 + index * 28; return <g key={name}><Label x={110} y={y + 15} anchor="end" size={13}>{name}</Label><rect x={px(from)} y={y} width={px(to) - px(from)} height="20" rx="2" fill={colour} fillOpacity=".25" stroke={colour} strokeWidth="1.6" /></g>; })}
    <path d={`M${px(0)} 206H${px(0.7)}`} stroke={tone.rest} /><path d={`M${px(0.4)} 88V206`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" /><Label x={px(0.4) + 7} y={135} anchor="start" size={13} tone={tone.limit}>limit 0.40 s</Label>{[0, 0.2, 0.4, 0.6].map(value => <Note key={value} x={px(value)} y={222} mono>{value.toFixed(1)}</Note>)}<Note x={392} y={240} anchor="end">seconds</Note>
    <Rule y={252} /><Head y={274}>Log: what exactly happened?</Head><Lines x={8} y={296} anchor="start" mono weight={500} lines={['14:02:07 q-81 pool=booking busy=12/12', '14:02:07 q-81 outcome=confirmed']} />
  </>;
}

function AverageHidesTheTail() {
  const bins = [[0.05, 4], [0.1, 18], [0.15, 27], [0.2, 20], [0.25, 11], [0.3, 6], [0.35, 3], [0.55, 2], [0.6, 4], [0.65, 3], [0.7, 2]];
  return <FigurePlot x={44} y={34} w={336} h={150} xDomain={[0, 0.8]} yDomain={[0, 30]} xTicks={[0, 0.2, 0.4, 0.6, 0.8]} yTicks={[0, 10, 20, 30]} xLabel="seconds until the reader saw a reply" yLabel="bookings, out of 100">
    {(px, py) => <>{bins.map(([at, count]) => <rect key={at} x={px(at) + 1.5} y={py(count)} width={px(0.05) - px(0) - 3} height={py(0) - py(count)} fill={at >= 0.4 ? tone.fault : tone.part} fillOpacity=".5" stroke={at >= 0.4 ? tone.fault : tone.part} />)}<path d={`M${px(0.4)} ${py(30)}V${py(0)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Label x={px(0.41)} y={py(26)} anchor="start" size={13} tone={tone.limit}>limit 0.40 s</Label><Label x={px(0.65)} y={py(8)} size={13} tone={tone.fault}>11 readers wait</Label><path d={`M${px(0.25)} ${py(30)}V${py(12)}`} stroke={c.ink} strokeWidth="2" /><Label x={px(0.26)} y={py(20)} anchor="start" size={13}>average</Label></>}
  </FigurePlot>;
}

export default {
  'capacity-and-bottlenecks': [222, NarrowestStage],
  'burst-of-a-minute': [240, BurstOfAMinute],
  'replicas-need-connections': [172, ReplicasNeedConnections],
  'reliability-and-resilience': [236, HealthyButUseless],
  'retries-multiply': [280, RetriesMultiply],
  'spread-the-retries': [238, SpreadTheRetries],
  'outage-then-drain': [228, OutageThenDrain],
  observability: [180, FifteenLate],
  'follow-one-booking': [320, FollowOneBooking],
  'average-hides-the-tail': [228, AverageHidesTheTail],
};
