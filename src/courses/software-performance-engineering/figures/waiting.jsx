import React from 'react';
import { Arrow, c, Cross, Device, Tick } from '../../../components/lab/SystemFigure.jsx';
import { FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { lockSchedule, nearestRank, simulateQueue } from '../labs/models.js';
import { Bar, Head, Limit, Scale, Span, Text, tone } from '../parts.jsx';

function OverlapWaits() {
  const x = value => 84 + value * 24;
  const row = (y, name, spans) => <g key={name}><Text x={76} y={y + 18} anchor="end">{name}</Text>{spans.map(([from, to, label]) => <Bar key={from} x={x(from)} y={y} w={x(to) - x(from)} tone={label ? tone.wait : tone.work} strong={!label}>{label}</Bar>)}</g>;
  return <>
    {row(10, 'in turn', [[0, 1], [1, 6, 'wait for A'], [6, 7], [7, 12, 'wait for B']])}
    {row(56, 'A', [[0, 1], [1, 6, 'wait for A']])}{row(88, 'B', [[1, 2], [2, 7, 'wait for B']])}
    <Limit x={x(7)} from={50} to={126} tone={tone.good} /><Text x={x(7) + 8} y={106} anchor="start" tone={tone.good}>both done after 7 ms</Text>
    <Scale at={x} from={0} to={12.6} y={126} ticks={[0, 1, 2, 6, 7, 12]} label="time (ms)" />
  </>;
}

function LoopBlocked() {
  const x = value => 84 + value * 2.6;
  return <>
    <Text x={76} y={62} anchor="end">event loop</Text><Bar x={x(10)} y={44} w={x(90) - x(10)} h={30} strong>read a big file: 80 ms</Bar><Bar x={x(90)} y={44} w={x(98) - x(90)} h={30} tone={tone.good} strong /><Bar x={x(98)} y={44} w={x(106) - x(98)} h={30} tone={tone.good} strong />
    {[[30, 94, 'press 1'], [62, 102, 'press 2']].map(([at, done, name], index) => <g key={name}><Text x={x(at)} y={16}>{name}</Text><Arrow x1={x(at)} y1={22} x2={x(at)} y2={42} color={tone.wait} />
      <path d={`M${x(at)} 78V${92 + index * 24}H${x(done)}V78`} fill="none" stroke={tone.wait} strokeWidth="1.8" /><Text x={x(index ? (at + done) / 2 : 46)} y={108 + index * 24} tone={tone.wait}>{index ? 44 : 68} ms</Text></g>)}
    <Scale at={x} from={0} to={114} y={146} ticks={[0, 50, 100]} format={value => value + ' ms'} />
  </>;
}

function LoopDelay() {
  const x = value => 14 + value * 3.1;
  const late = [90, 100, 110, 120];
  return <>
    <Head x={8} y={18}>A timer that should fire every 10 ms</Head>
    {Array.from({ length: 12 }, (_, index) => (index + 1) * 10).map(at => { const missed = at > 40 && at < 85; return <g key={at}><path d={`M${x(at)} 34V50`} stroke={missed ? tone.bad : c.axis} strokeWidth="2" strokeDasharray={missed ? '3 3' : undefined} /></g>; })}
    <Text x={x(62)} y={30} tone={tone.bad} size={13}> </Text>
    <Bar x={x(41)} y={58} w={x(85) - x(41)} h={28} strong>one long callback</Bar>
    {[10, 20, 30, 40, 85, ...late].map(at => <circle key={at} cx={x(at)} cy={106} r="5.5" fill={at === 85 ? tone.bad : tone.good} />)}
    <Span x1={x(40)} x2={x(85)} y={126} tone={tone.bad} label="45 ms without a single tick" labelTone={tone.bad} />
    <Text x={8} y={172} anchor="start">Eight gaps are about 10 ms long. Only the longest shows it.</Text>
  </>;
}

export const locked = lockSchedule({ workers: 4, hold: 5, outside: 5, until: 40 });
function SerialRegion() {
  const x = value => 78 + value * 7.3;
  return <>
    {[0, 1, 2, 3].map(worker => <g key={worker}><Text x={70} y={29 + worker * 30} anchor="end">worker {worker + 1}</Text>{locked.spans.filter(span => span.worker === worker).map(({ starts, asks, from, to }) => <g key={starts}>
      <Bar x={x(starts)} y={14 + worker * 30} w={x(Math.min(40, asks)) - x(starts)} h={22} />{from > asks && asks < 40 && <Bar x={x(asks)} y={14 + worker * 30} w={x(Math.min(40, from)) - x(asks)} h={22} tone={tone.wait} dash="4 3" />}{from < 40 && <Bar x={x(from)} y={14 + worker * 30} w={x(Math.min(40, to)) - x(from)} h={22} tone={tone.store} strong />}</g>)}</g>)}
    <Scale at={x} from={0} to={40} y={140} ticks={[0, 10, 20, 30, 40]} format={value => value + ' ms'} />
    {[[tone.work, 'own work'], [tone.wait, 'waits'], [tone.store, 'holds the lock']].map(([colour, name], index) => <g key={name}><rect x={[78, 172, 244][index]} y="172" width="13" height="13" rx="2" fill={colour} fillOpacity={index === 2 ? 0.4 : 0.17} stroke={colour} strokeDasharray={index === 1 ? '3 2' : undefined} /><Text x={[97, 191, 263][index]} y={183} anchor="start">{name}</Text></g>)}
  </>;
}

function ShorterHold() {
  const x = value => 14 + value * 23;
  return <>
    <Head x={8} y={18}>Encode while holding the lock: 6 ms</Head>
    <Bar x={x(0)} y={28} w={x(1) - x(0)} tone={tone.store} strong /><Bar x={x(1)} y={28} w={x(6) - x(1)} tone={tone.store} strong>encode</Bar><Bar x={x(6)} y={28} w={x(12) - x(6)} tone={tone.wait} dash="4 3" /><Text x={x(9)} y={46} tone={tone.wait}>the others wait</Text>
    <Head x={8} y={92}>Copy, let go, then encode: 1 ms</Head>
    <Bar x={x(0)} y={102} w={x(1) - x(0)} tone={tone.store} strong /><Bar x={x(1)} y={102} w={x(6) - x(1)}>encode the copy</Bar>
    <Bar x={x(1)} y={134} w={x(2) - x(1)} tone={tone.store} strong /><Bar x={x(2)} y={134} w={x(7) - x(2)}>next worker</Bar>
    <Text x={x(7) + 10} y={152} anchor="start" tone={tone.good}>starts after 1 ms</Text>
  </>;
}

function QueueMoves() {
  const place = (x, y, colour, key) => <circle key={key} cx={x} cy={y} r="7" fill={colour} fillOpacity=".75" />;
  return <>
    {[4, 10].map((slots, index) => { const y = 34 + index * 84; const outside = 12 - slots; const inside = slots - 4; return <g key={slots}>
      <Head x={8} y={y - 16}>Pool of {slots}, database can do 4</Head>
      {Array.from({ length: outside }, (_, at) => place(16 + at % 4 * 18, y + 12 + Math.floor(at / 4) * 20, tone.wait, 'o' + at))}
      <rect x="100" y={y - 4} width="150" height="50" rx="5" fill={tone.rest} fillOpacity=".08" stroke={c.axis} strokeWidth="1.6" />{Array.from({ length: slots }, (_, at) => place(116 + at % 7 * 19, y + 11 + Math.floor(at / 7) * 20, at < 4 ? tone.work : tone.wait, 'p' + at))}
      <Arrow x1={256} y1={y + 21} x2={290} y2={y + 21} color={c.axis} /><Device kind="database" x={316} y={y + 21} /><Text x={342} y={y + 17} anchor="start" tone={tone.work}>4 busy</Text><Text x={342} y={y + 34} anchor="start" tone={tone.wait}>{inside} wait</Text></g>; })}
    <Text x={8} y={188} anchor="start">Twelve requests, and four at a time make progress in both.</Text>
  </>;
}

function SlotsBound() {
  const x = value => 72 + value * 2.95;
  return <>
    {[0, 1, 2, 3].map(slot => <g key={slot}><Text x={64} y={30 + slot * 28} anchor="end">slot {slot + 1}</Text>{[0, 1, 2, 3, 4].map(turn => <Bar key={turn} x={x(turn * 20)} y={14 + slot * 28} w={x(20) - x(0) - 2} h={22} strong={turn === 0}>{slot === 0 && turn === 0 ? '20 ms' : undefined}</Bar>)}</g>)}
    <Scale at={x} from={0} to={100} y={134} ticks={[0, 20, 100]} format={value => value + ' ms'} />
    <Text x={8} y={178} anchor="start">20 operations in 0.1 s is 200 a second, and never more.</Text>
  </>;
}

function BatchCost() {
  const x = value => 14 + value * 11.2;
  return <>
    <Head x={8} y={18}>Eight items one by one: 24 ms</Head>
    {Array.from({ length: 8 }, (_, index) => <g key={index}><Bar x={x(index * 3)} y={28} w={x(2) - x(0)} h={24} tone={tone.wait} /><Bar x={x(index * 3 + 2)} y={28} w={x(1) - x(0)} h={24} strong /></g>)}
    <Head x={8} y={80}>One batch of eight: 10 ms</Head>
    <Bar x={x(0)} y={90} w={x(2) - x(0)} h={24} tone={tone.wait} />{Array.from({ length: 8 }, (_, index) => <Bar key={index} x={x(2 + index)} y={90} w={x(1) - x(0)} h={24} strong />)}
    <Text x={x(10) + 10} y={107} anchor="start" tone={tone.good}>1.25 ms for each item</Text>
    <rect x="14" y="132" width="13" height="13" rx="2" fill={tone.wait} fillOpacity=".17" stroke={tone.wait} /><Text x={34} y={143} anchor="start">set up, 2 ms</Text><rect x="146" y="132" width="13" height="13" rx="2" fill={tone.work} fillOpacity=".36" stroke={tone.work} /><Text x={166} y={143} anchor="start">one item, 1 ms</Text>
  </>;
}

function FillWait() {
  const x = value => 14 + value * 13;
  return <>
    <Head x={8} y={18}>One item every 3 ms, batch of eight</Head>
    {Array.from({ length: 8 }, (_, index) => <g key={index}><circle cx={x(index * 3)} cy={44} r="6" fill={index < 4 ? tone.store : tone.rest} fillOpacity=".8" /></g>)}
    <path d={`M${x(0)} 58V74H${x(21)}V58`} fill="none" stroke={tone.wait} strokeWidth="1.8" /><Text x={x(12)} y={92} tone={tone.wait}>the first item waits 21 ms until it is full</Text>
    <Limit x={x(10)} from={100} to={132} tone={tone.good} /><path d={`M${x(0)} 104V118H${x(10)}`} fill="none" stroke={tone.good} strokeWidth="1.8" /><Text x={x(10) + 8} y={122} anchor="start" tone={tone.good}>send after 10 ms, with four items</Text>
    <Scale at={x} from={0} to={28} y={136} ticks={[0, 10, 21]} format={value => value + ' ms'} />
  </>;
}

export function queueOver(arrivals, serviceTime, until) {
  const { jobs } = simulateQueue({ arrivals, waitingSlots: 1000, serviceTime: () => serviceTime });
  return Array.from({ length: until + 1 }, (_, at) => [at, jobs.filter(job => job.arrival <= at && job.finish > at).length]);
}
export const burst = queueOver(Array.from({ length: 12 }, (_, index) => 5 + index), 3, 60);
export const overload = queueOver(Array.from({ length: 30 }, (_, index) => index * 2), 3, 60);
function BurstOrOverload() {
  return <FigurePlot x={40} y={30} w={236} h={110} xDomain={[0, 60]} yDomain={[0, 12]} xTicks={[0, 20, 40, 60]} yTicks={[0, 5, 10]} xLabel="Time (ms)" yLabel="Jobs waiting or active">{(px, py) => <>
    {[[burst, tone.good], [overload, tone.bad]].map(([points, colour]) => <path key={colour} d={'M' + points.map(([at, count]) => `${px(at)} ${py(count)}`).join('L')} fill="none" stroke={colour} strokeWidth="2.6" strokeLinejoin="round" />)}
    <Text x={288} y={py(10)} anchor="start" tone={tone.bad}>a job every 2 ms,</Text><Text x={288} y={py(10) + 17} anchor="start" tone={tone.bad}>each needs 3 ms</Text>
    <Text x={288} y={py(3)} anchor="start" tone={tone.good}>12 jobs at once,</Text><Text x={288} y={py(3) + 17} anchor="start" tone={tone.good}>then a pause</Text>
  </>}</FigurePlot>;
}

export const longFirst = simulateQueue({ arrivals: [0, 1, 2], waitingSlots: 5, serviceTime: index => index ? 2 : 12 }).jobs;
function LongJobFirst() {
  const x = value => 72 + value * 19;
  return <>
    {longFirst.map((job, index) => <g key={index}><Text x={64} y={32 + index * 34} anchor="end">job {index + 1}</Text>{job.start > job.arrival && <Bar x={x(job.arrival)} y={14 + index * 34} w={x(job.start) - x(job.arrival)} tone={tone.wait} dash="4 3">waits {job.start - job.arrival} ms</Bar>}
      <Bar x={x(job.start)} y={14 + index * 34} w={x(job.finish) - x(job.start)} strong>{index ? undefined : 'works 12 ms'}</Bar></g>)}
    <Scale at={x} from={0} to={16.6} y={122} ticks={[0, 5, 10, 16]} format={value => value + ' ms'} />
    <Text x={8} y={166} anchor="start">Jobs 2 and 3 need 2 ms and take {longFirst[1].response} and {longFirst[2].response} ms.</Text>
  </>;
}

function TenantKey() {
  return <>
    {[['key: station 7', ['17 °C'], true], ['key: customer, station 7', ['17 °C', '4 °C'], false]].map(([name, values, wrong], side) => { const x = 8 + side * 204; return <g key={name}><Head x={x} y={18}>{name}</Head>
      <Text x={x} y={56} anchor="start">customer 1</Text><Text x={x} y={108} anchor="start">customer 2</Text>
      <Arrow x1={x + 72} y1={52} x2={x + 104} y2={wrong ? 70 : 52} color={tone.good} /><Arrow x1={x + 72} y1={104} x2={x + 104} y2={wrong ? 86 : 104} color={wrong ? tone.bad : tone.good} />
      {values.map((value, index) => <Bar key={value} x={x + 108} y={wrong ? 63 : 37 + index * 52} w={72} h={30} tone={tone.store} strong>{value}</Bar>)}
      <Text x={x} y={142} anchor="start" tone={wrong ? tone.bad : tone.good}>{wrong ? 'customer 2 sees 1’s data' : 'each sees its own'}</Text></g>; })}
    <path d="M200 8V148" stroke={c.grid} strokeWidth="1.5" />
  </>;
}

function StaleWindow() {
  const x = value => 92 + value * 27;
  return <>
    <Text x={84} y={31} anchor="end">database</Text><Bar x={x(0)} y={14} w={x(5) - x(0)} tone={tone.rest}>17 °C</Bar><Bar x={x(5)} y={14} w={x(10.8) - x(5)} tone={tone.good} strong>18 °C</Bar>
    <Text x={84} y={71} anchor="end">cache</Text><Bar x={x(0)} y={54} w={x(5) - x(0)} tone={tone.store}>17 °C</Bar><Bar x={x(5)} y={54} w={x(8) - x(5)} tone={tone.bad} strong>17 °C</Bar><Bar x={x(8)} y={54} w={x(10.8) - x(8)} tone={tone.good} strong>18 °C</Bar>
    <Span x1={x(5)} x2={x(8)} y={94} tone={tone.bad} label="old answers" labelTone={tone.bad} />
    <Scale at={x} from={0} to={11} y={132} ticks={[0, 5, 8]} format={value => value + ' s'} />
    <Text x={x(0)} y={174}>filled</Text><Text x={x(5)} y={174}>changed</Text><Text x={x(8)} y={174}>expired</Text>
  </>;
}

export const hundred = [...Array(90).fill(2), ...Array(10).fill(40)];
function HitsAndTail() {
  const p95 = nearestRank(hundred, 0.95);
  return <>
    <Head x={8} y={18}>100 reads, fastest first</Head>
    {hundred.map((value, index) => <rect key={index} x={10 + index * 3.8} y={124 - value * 2.2} width="2.8" height={value * 2.2} fill={value > 2 ? tone.bad : tone.good} fillOpacity=".75" />)}
    <path d="M8 124H392" stroke={c.axis} strokeWidth="1.6" /><Text x={176} y={110} tone={tone.good}>90 from the cache, 2 ms each</Text><Text x={344} y={52} anchor="end" tone={tone.bad}>10 from the database, 40 ms each</Text>
    <path d={`M${10 + 94 * 3.8 + 1.4} 128v14`} stroke={c.ink} strokeWidth="2" /><Text x={392} y={156} anchor="end" weight={700}>95th read: {p95} ms</Text>
    <Text x={8} y={156} anchor="start">mean: {hundred.reduce((sum, value) => sum + value, 0) / 100} ms</Text>
  </>;
}

const entries = [[6, 100], [7, 99], [7, 100], [7, 102], [7, 110], [8, 99], [8, 103], [8, 110]];
export const inRange = ([station, time]) => station === 7 && time >= 100 && time < 110;
function KeyOrder() {
  const strip = (rows, y) => rows.map(([station, time], index) => <Bar key={station + '-' + time} x={8 + index * 48} y={y} w={46} h={42} tone={inRange([station, time]) ? tone.good : tone.store} strong={inRange([station, time])}>{station}, {time}</Bar>);
  const byTime = [...entries].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  return <>
    <Head x={8} y={18}>Sorted by station, then time</Head>{strip(entries, 28)}<Span x1={104} x2={198} y={80} tone={tone.good} label="one stretch: 2 entries" labelTone={tone.good} />
    <Head x={8} y={130}>Sorted by time, then station</Head>{strip(byTime, 140)}<Span x1={104} x2={294} y={192} tone={tone.bad} label="4 entries to look at, for the same 2" labelTone={tone.bad} />
  </>;
}

function ScanOrSeek() {
  const grid = (left, used) => Array.from({ length: 100 }, (_, index) => { const on = used(index); return <rect key={index} x={left + index % 10 * 16.4} y={30 + Math.floor(index / 10) * 10} width="14.4" height="8" rx="1" fill={on ? on === 2 ? tone.good : tone.work : tone.rest} fillOpacity={on ? 0.6 : 0.12} />; });
  return <>
    <Head x={8} y={18}>SCAN: every row</Head><Head x={214} y={18}>SEARCH: through the index</Head>
    {grid(8, index => index === 71 ? 2 : 1)}{grid(214, index => index === 71 ? 2 : 0)}
    <Text x={8} y={152} anchor="start">10,000 rows, then sort</Text><Text x={214} y={152} anchor="start" tone={tone.good}>10 rows, already sorted</Text>
    <Text x={8} y={174} anchor="start" tone={c.muted}>One small block stands for 100 rows.</Text>
  </>;
}

function RoundTrips() {
  const x = value => 14 + value * 7.2;
  return <>
    <Head x={8} y={18}>Four queries, one after another</Head>
    {[0, 1, 2, 3].map(index => <g key={index}><Bar x={x(index * 12)} y={28} w={x(5) - x(0)} tone={tone.link} /><Bar x={x(index * 12 + 5)} y={28} w={x(2) - x(0)} strong /><Bar x={x(index * 12 + 7)} y={28} w={x(5) - x(0)} tone={tone.link} /></g>)}
    <Head x={8} y={82}>One query for all four</Head>
    <Bar x={x(0)} y={92} w={x(5) - x(0)} tone={tone.link} /><Bar x={x(5)} y={92} w={x(4) - x(0)} strong /><Bar x={x(9)} y={92} w={x(5) - x(0)} tone={tone.link} /><Text x={x(14) + 8} y={110} anchor="start" tone={tone.good}>14 ms instead of 48 ms</Text>
    <rect x="14" y="134" width="13" height="13" rx="2" fill={tone.link} fillOpacity=".17" stroke={tone.link} /><Text x={34} y={145} anchor="start">on the network, 5 ms each way</Text><rect x="246" y="134" width="13" height="13" rx="2" fill={tone.work} fillOpacity=".36" stroke={tone.work} /><Text x={266} y={145} anchor="start">query runs</Text>
  </>;
}

export default {
  'loop-blocked': [180, LoopBlocked],
  'blocking-and-async': [172, OverlapWaits],
  'loop-delay': [182, LoopDelay],
  'locks-and-pools': [192, SerialRegion],
  'shorter-hold': [170, ShorterHold],
  'queue-moves': [198, QueueMoves],
  'slots-bound': [188, SlotsBound],
  'batch-cost': [154, BatchCost],
  'fill-wait': [166, FillWait],
  'burst-or-overload': [186, BurstOrOverload],
  'long-job-first': [176, LongJobFirst],
  'key-needs-tenant': [152, TenantKey],
  'stale-window': [184, StaleWindow],
  'hits-and-tail': [166, HitsAndTail],
  'database-query-plans': [220, KeyOrder],
  'scan-or-seek': [184, ScanOrSeek],
  'round-trips': [156, RoundTrips],
};
