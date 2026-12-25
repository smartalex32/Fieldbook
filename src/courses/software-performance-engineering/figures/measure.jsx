import React from 'react';
import { Arrow, c, Cross, Tick } from '../../../components/lab/SystemFigure.jsx';
import { FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { driftComparison, nearestRank, simulateLoad } from '../labs/models.js';
import { Bar, Head, Limit, Scale, Span, Text, tone } from '../parts.jsx';

// Thirty-eight replies from the one-worker queue model, with 30 ms on the network. Two more requests never got a reply.
export const morning = simulateLoad({ rate: 14, seconds: 6, service: 26, seed: 18 }).jobs.slice(0, 38).map(({ response }) => 30 + response);

function Population() {
  const x = value => 20 + value * 1.4;
  const late = morning.filter(value => value > 150).length;
  const bins = new Map();
  return <>
    <Head x={392} y={18} anchor="end">40 requests, one mark each</Head>
    {[...morning].sort((a, b) => a - b).map((value, index) => {
      const bin = Math.floor(value / 10);
      const height = bins.get(bin) ?? 0;
      bins.set(bin, height + 1);
      return <circle key={index} cx={x(bin * 10 + 5)} cy={124 - height * 9.6} r="4.4" fill={value > 150 ? tone.bad : tone.good} />;
    })}
    <Scale at={x} from={0} to={250} y={132} ticks={[0, 50, 100, 150, 200, 250]} label="time until the reading is shown (ms)" />
    <Limit x={x(150)} from={34} to={132} /><Text x={x(150) + 7} y={46} anchor="start" tone={tone.bad}>limit</Text>
    <Text x={392} y={74} anchor="end" tone={tone.bad}>{late} too late</Text>
    <Cross x={300} y={92} /><Cross x={318} y={92} /><Text x={392} y={97} anchor="end" tone={tone.bad}>no reply</Text>
  </>;
}

function CriticalPath() {
  const x = value => 112 + value * 2.5;
  return <>
    <Text x={104} y={31} anchor="end">first lookup</Text><Bar x={x(0)} y={14} w={x(40) - x(0)}>40 ms</Bar><Bar x={x(40)} y={14} w={x(60) - x(40)} tone={tone.wait} dash="4 3" />
    <Text x={104} y={65} anchor="end">second lookup</Text><Bar x={x(0)} y={48} w={x(60) - x(0)} strong>60 ms</Bar>
    <Text x={104} y={99} anchor="end">draw</Text><Bar x={x(60)} y={82} w={x(85) - x(60)} strong>25 ms</Bar>
    <path d={`M${x(60)} 10V112`} stroke={c.axis} strokeWidth="1.4" strokeDasharray="4 3" />
    <Scale at={x} from={0} to={110} y={124} ticks={[0, 60, 85]} format={value => value + ' ms'} />
    <Text x={8} y={166} anchor="start">The slower lookup and the drawing decide: 60 + 25 = 85 ms.</Text>
  </>;
}

function PredictMeasure() {
  const y = value => 144 - value * 0.54;
  const trials = [{ name: 'new index', result: 132 }, { name: 'more memory', result: 176 }];
  return <>
    <path d="M70 30V144H392" fill="none" stroke={c.axis} strokeWidth="1.6" />
    {[0, 100, 200].map(value => <Text key={value} x={62} y={y(value) + 5} anchor="end" tone={c.muted}>{value}</Text>)}<Text x={76} y={16} anchor="start" tone={c.muted}>p95 (ms)</Text>
    <Bar x={88} y={y(180)} w={56} h={y(0) - y(180)} tone={tone.rest}>180</Bar><Text x={116} y={162}>before</Text>
    {trials.map(({ name, result }, index) => { const x = 184 + index * 108; const fits = result <= 140; return <g key={name}>
      <Bar x={x} y={y(result)} w={56} h={y(0) - y(result)} tone={fits ? tone.good : tone.bad}>{result}</Bar>
      <rect x={x - 12} y={y(140)} width="80" height={y(120) - y(140)} fill={tone.wait} fillOpacity=".25" stroke={tone.wait} strokeWidth="1.8" strokeDasharray="5 3" />
      <Text x={x + 28} y={162}>{name}</Text>{fits ? <Tick x={x + 28} y={y(result) - 24} size={8} /> : <Cross x={x + 28} y={y(result) - 14} />}</g>; })}
    <Text x={392} y={16} anchor="end" tone={tone.wait}>predicted: 120 to 140</Text>
  </>;
}

function CpuAndWall() {
  const x = value => 92 + value * 2.7;
  return <>
    <Head x={8} y={18}>One thread</Head>
    <Bar x={x(0)} y={6} w={x(30) - x(0)}>runs 30</Bar><Bar x={x(30)} y={6} w={x(80) - x(30)} tone={tone.wait}>waits 50</Bar><Bar x={x(80)} y={6} w={x(100) - x(80)}>20</Bar>
    <Text x={92} y={50} anchor="start">CPU time 50 ms, elapsed time 100 ms</Text>
    <Head x={8} y={92}>Two threads</Head>
    <Bar x={x(0)} y={72} w={x(100) - x(0)}>runs 100</Bar><Bar x={x(0)} y={102} w={x(100) - x(0)}>runs 100</Bar>
    <Scale at={x} from={0} to={108} y={140} ticks={[0, 30, 80, 100]} format={value => value + ' ms'} />
    <Text x={92} y={184} anchor="start">CPU time 200 ms, elapsed time 100 ms</Text>
  </>;
}

function Goodput() {
  return <>
    <Head x={8} y={18}>1,000 replies in 10 s</Head>
    {Array.from({ length: 100 }, (_, index) => { const failed = [7, 19, 28, 34, 46, 53, 61, 72, 85, 96].includes(index); const [x, y] = [8 + index % 20 * 13, 30 + Math.floor(index / 20) * 20]; return <rect key={index} x={x} y={y} width="10" height="16" rx="2" fill={failed ? tone.bad : tone.good} fillOpacity={failed ? 0.9 : 0.45} />; })}
    <Text x={8} y={152} anchor="start" tone={c.muted}>one mark is ten replies</Text>
    <Text x={286} y={48} anchor="start">throughput</Text><Text x={286} y={66} anchor="start" weight={700}>100 a second</Text>
    <Text x={286} y={98} anchor="start" tone={tone.good}>correct replies</Text><Text x={286} y={116} anchor="start" tone={tone.good} weight={700}>90 a second</Text>
  </>;
}

// Busy intervals of four processors during one second, in ms.
const cores = [[[0, 260], [420, 720]], [[80, 480]], [[300, 540], [800, 900]], [[600, 800]]];
export const busyTime = cores.flat().reduce((sum, [from, to]) => sum + to - from, 0);
function FourCores() {
  const x = value => 72 + value * 0.3;
  return <>
    {cores.map((spans, core) => <g key={core}><Text x={64} y={30 + core * 28} anchor="end">CPU {core + 1}</Text><rect x={x(0)} y={14 + core * 28} width={x(1000) - x(0)} height="22" rx="3" fill={tone.rest} fillOpacity=".1" stroke={c.axis} strokeWidth="1" />
      {spans.map(([from, to]) => <Bar key={from} x={x(from)} y={14 + core * 28} w={x(to) - x(from)} h={22} strong />)}</g>)}
    <Scale at={x} from={0} to={1000} y={134} ticks={[0, 500, 1000]} format={value => value / 1000 + ' s'} />
    <Text x={8} y={178} anchor="start">{(busyTime / 1000).toFixed(1)} busy seconds of 4 available = {(busyTime / 40).toFixed(1)}%</Text>
  </>;
}

function HotCore() {
  const x = value => 72 + value * 2.2;
  return <>
    {[100, 2, 1, 1].map((share, core) => <g key={core}><Text x={64} y={36 + core * 28} anchor="end">CPU {core + 1}</Text><rect x={x(0)} y={20 + core * 28} width={x(100) - x(0)} height="22" rx="3" fill={tone.rest} fillOpacity=".1" stroke={c.axis} strokeWidth="1" />
      <Bar x={x(0)} y={20 + core * 28} w={x(share) - x(0)} h={22} strong /></g>)}
    {[0, 1, 2, 3].map(index => <circle key={index} cx={312 + index * 20} cy={31} r="7" fill={tone.wait} />)}<Text x={342} y={60} tone={tone.wait}>4 waiting</Text>
    <Text x={342} y={106} tone={c.muted}>almost idle</Text>
    <Text x={8} y={154} anchor="start">The average is 26%, and work is still queueing.</Text>
  </>;
}

const orders = ['AAAABBBB', 'ABBAABBA'];
function DriftOrder() {
  const y = value => 116 - (value - 16) * 6.4;
  return orders.map((order, side) => {
    const { runs, a, b, saving } = driftComparison(order);
    const x = index => 44 + side * 200 + index * 20;
    return <g key={order}>
      <Head x={12 + side * 200} y={18}>{side ? 'A and B take turns' : 'All A, then all B'}</Head>
      <path d={`M${x(0) - 14} 34V122H${x(7) + 12}`} fill="none" stroke={c.axis} strokeWidth="1.4" />
      {[20, 25].map(value => <Text key={value} x={x(0) - 18} y={y(value) + 4} anchor="end" tone={c.muted}>{value}</Text>)}
      {runs.map(({ variant, time }, index) => variant === 'A' ? <circle key={index} cx={x(index)} cy={y(time)} r="6" fill={tone.rest} /> : <rect key={index} x={x(index) - 6} y={y(time) - 6} width="12" height="12" fill={tone.good} />)}
      {[...order].map((variant, index) => <Text key={index} x={x(index)} y={140}>{variant}</Text>)}
      <Text x={12 + side * 200} y={166} anchor="start" tone={saving > 0 ? tone.good : tone.bad}>A {a.toFixed(1)}, B {b.toFixed(1)} ms</Text>
      <Text x={12 + side * 200} y={184} anchor="start" tone={saving > 0 ? tone.good : tone.bad}>{saving > 0 ? `B saves ${saving} ms: true` : `B seems ${-saving} ms slower`}</Text>
    </g>;
  });
}

export const twenty = [8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 15, 16, 17, 19, 22, 27, 48, 95];
function NearestRank() {
  const y = value => 118 - value * 0.95;
  return <>
    <Head x={8} y={18}>20 response times, sorted</Head>
    {twenty.map((value, index) => { const mark = index === 18 ? tone.wait : index === 19 ? tone.bad : tone.work; return <g key={index}><rect x={14 + index * 19} y={y(value)} width="13" height={118 - y(value)} fill={mark} fillOpacity={index > 17 ? 0.6 : 0.3} stroke={mark} strokeWidth="1.4" /></g>; })}
    {[1, 10].map(rank => <Text key={rank} x={20 + (rank - 1) * 19} y={136} tone={c.muted}>{rank}</Text>)}<Text x={348} y={136} tone={tone.wait}>19</Text><Text x={376} y={136} tone={tone.bad}>20</Text>
    <Text x={336} y={62} anchor="end" tone={tone.wait}>p95: rank 0.95 × 20 = 19</Text><Text x={336} y={80} anchor="end" tone={tone.wait}>{nearestRank(twenty, 0.95)} ms</Text>
    <Text x={358} y={34} anchor="end" tone={tone.bad}>p99: rank 20, {nearestRank(twenty, 0.99)} ms</Text>
    <Text x={8} y={162} anchor="start" tone={c.muted}>rank in the sorted list</Text>
  </>;
}

export const hosts = [Array.from({ length: 90 }, (_, index) => 10 + index * 10 / 89), Array.from({ length: 10 }, (_, index) => 60 + index * 40 / 9)];
function PooledTail() {
  const tails = hosts.map(values => nearestRank(values, 0.95));
  const pooled = nearestRank(hosts.flat(), 0.95);
  const x = value => 96 + value * 2.6;
  return <>
    {hosts.map((values, index) => <g key={index}><Text x={8} y={32 + index * 48} anchor="start">host {index + 1}</Text><Text x={8} y={49 + index * 48} anchor="start" tone={c.muted}>{values.length} replies</Text>
      {values.map((value, at) => <circle key={at} cx={x(value)} cy={index ? 82 : 26 + at % 9 * 2.6} r="3" fill={tone.work} fillOpacity={index ? 0.9 : 0.35} />)}
      <Limit x={x(tails[index])} from={18 + index * 48} to={56 + index * 48} tone={tone.wait} /></g>)}
    <Scale at={x} from={0} to={105} y={114} ticks={[0, 50, 100]} format={value => value + ' ms'} />
    <Text x={8} y={160} anchor="start" tone={tone.bad}>average of the two p95s: {((tails[0] + tails[1]) / 2).toFixed(0)} ms</Text>
    <Text x={8} y={180} anchor="start" tone={tone.good}>p95 of all 100 replies: {pooled.toFixed(0)} ms</Text>
  </>;
}

const pairs = [[12, 9], [20, 18], [22, 19], [16, 12]];
function PairedSavings() {
  const y = value => 140 - (value - 4) * 6;
  return <>
    <path d="M40 24V140H392" fill="none" stroke={c.axis} strokeWidth="1.4" />{[10, 15, 20].map(value => <Text key={value} x={34} y={y(value) + 4} anchor="end" tone={c.muted}>{value}</Text>)}<Text x={8} y={16} anchor="start" tone={c.muted}>ms</Text>
    {pairs.map(([a, b], index) => { const x = 66 + index * 86; return <g key={index}><path d={`M${x} ${y(a)}L${x + 34} ${y(b)}`} stroke={tone.good} strokeWidth="2.6" /><circle cx={x} cy={y(a)} r="6" fill={tone.rest} /><rect x={x + 28} y={y(b) - 6} width="12" height="12" fill={tone.good} />
      <Text x={x} y={y(a) - 12}>{a}</Text><Text x={x + 34} y={y(b) + 22}>{b}</Text><Text x={x + 17} y={158}>pair {index + 1}</Text><Text x={x + 17} y={176} tone={tone.good}>saves {a - b}</Text></g>; })}
  </>;
}

export default {
  'performance-contracts': [174, Population],
  'critical-path': [176, CriticalPath],
  'predict-then-measure': [172, PredictMeasure],
  'latency-throughput-utilisation': [194, CpuAndWall],
  'goodput-count': [162, Goodput],
  'cores-busy': [188, FourCores],
  'hot-core': [164, HotCore],
  'drift-in-order': [194, DriftOrder],
  'nearest-rank': [170, NearestRank],
  'pooled-tail': [190, PooledTail],
  'paired-savings': [184, PairedSavings],
};
