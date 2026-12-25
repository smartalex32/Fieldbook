import React from 'react';
import { Arrow, c, Cross, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { simulateLoad, simulateQueue } from '../labs/models.js';
import { Bar, Head, Limit, Scale, Span, Text, tone } from '../parts.jsx';

function StartupEndpoints() {
  const x = value => 14 + value * 0.6;
  const line = (y, ready, name) => <g key={name}><Head x={8} y={y}>{name}</Head><Bar x={x(0)} y={y + 10} w={x(ready) - x(0)} tone={tone.wait}>starting</Bar><Bar x={x(ready)} y={y + 10} w={x(450) - x(ready)} tone={tone.rest} dash="4 3">{ready < 400 ? 'ready' : undefined}</Bar><Bar x={x(450)} y={y + 10} w={x(600) - x(450)} strong>first request</Bar></g>;
  return <>
    {line(18, 420, 'Ready after 420 ms')}{line(76, 320, 'Ready after 320 ms, by leaving work for later')}
    <Limit x={x(600)} from={22} to={126} tone={tone.good} />
    <Scale at={x} from={0} to={620} y={130} ticks={[0, 320, 450, 600]} label="time since launch (ms)" />
  </>;
}

// Example batch times of one process. Compiled code arrives after batches 3 and 6.
export const batches = [48, 46, 45, 24, 22, 23, 11, 10, 10, 31, 10, 10];
function WarmBatches() {
  return <FigurePlot x={40} y={32} w={346} h={104} xDomain={[0, 12]} yDomain={[0, 60]} xTicks={[]} yTicks={[0, 20, 40]} xLabel="Batches of equal work, in order" yLabel="Time for one batch (ms)">{(px, py) => <>
    {batches.map((value, index) => <rect key={index} x={px(index) + 5} y={py(value)} width={px(1) - px(0) - 10} height={py(0) - py(value)} fill={index === 9 ? tone.bad : index > 5 ? tone.good : tone.work} fillOpacity=".4" stroke={index === 9 ? tone.bad : index > 5 ? tone.good : tone.work} strokeWidth="1.6" />)}
    <Text x={px(3) + 4} y={py(50)} anchor="start">compiled quickly</Text><Text x={px(6) + 4} y={py(30)} anchor="start" tone={tone.good}>compiled well</Text><Text x={px(12)} y={py(38)} anchor="end" tone={tone.bad}>clean-up</Text>
  </>}</FigurePlot>;
}

function RecordingLanes() {
  const starts = batches.reduce((list, value) => [...list, list.at(-1) + value], [0]);
  const x = value => 76 + value * 1.06;
  const at = [[starts[1] + 10, starts[3]], [starts[4], starts[6]]];
  return <>
    <Text x={68} y={30} anchor="end">batches</Text>{batches.map((value, index) => <Bar key={index} x={x(starts[index])} y={14} w={x(starts[index] + value) - x(starts[index])} h={24} tone={index === 9 ? tone.bad : tone.work} />)}
    <Text x={68} y={68} anchor="end">compiler</Text>{at.map(([from, to]) => <Bar key={from} x={x(from)} y={52} w={x(to) - x(from)} h={24} tone={tone.good} strong />)}
    <Text x={68} y={106} anchor="end">collector</Text><Bar x={x(starts[9] + 4)} y={90} w={x(starts[9] + 25) - x(starts[9] + 4)} h={24} tone={tone.store} strong />
    {[starts[3], starts[6]].map(value => <Limit key={value} x={x(value)} from={10} to={120} tone={tone.good} />)}
    <Scale at={x} from={0} to={295} y={126} ticks={[0, 100, 200]} format={value => value + ' ms'} />
    <Text x={8} y={170} anchor="start">The speed changes where the compiler finishes.</Text>
  </>;
}

const frame = 1000 / 60;
export const framesHit = (from, length) => Math.floor((from + length) / frame) - Math.floor(from / frame);
function FrameBudget() {
  const x = value => 14 + value * 2.75;
  return <>
    <Head x={8} y={18}>A new picture is due every 16.7 ms</Head>
    {Array.from({ length: 9 }, (_, index) => { const missed = index > 2 && index < 6; return <g key={index}><path d={`M${x(index * frame)} 30V96`} stroke={missed ? tone.bad : c.axis} strokeWidth="1.8" strokeDasharray={missed ? '4 3' : undefined} /></g>; })}
    <Bar x={x(4)} y={46} w={x(11) - x(4)} h={32} strong /><Bar x={x(20)} y={46} w={x(28) - x(20)} h={32} strong /><Bar x={x(37)} y={46} w={x(87) - x(37)} h={32} tone={tone.bad} strong>one script, 50 ms</Bar><Bar x={x(104)} y={46} w={x(112) - x(104)} h={32} strong /><Bar x={x(121)} y={46} w={x(128) - x(121)} h={32} strong />
    <Text x={x(66)} y={118} tone={tone.bad}>three pictures come too late</Text>
    <Scale at={x} from={0} to={136} y={134} ticks={[0, 50, 100]} format={value => value + ' ms'} />
  </>;
}

function LayoutThrash() {
  const x = value => 14 + value * 13.4;
  return <>
    <Head x={8} y={18}>Change and measure, box by box</Head>
    {[0, 1, 2, 3].map(index => <g key={index}><Bar x={x(index * 7)} y={28} w={x(1) - x(0)} tone={tone.link} strong /><Bar x={x(index * 7 + 1)} y={28} w={x(5) - x(0)} tone={tone.bad}>layout</Bar><Bar x={x(index * 7 + 6)} y={28} w={x(1) - x(0)} tone={tone.store} strong /></g>)}
    <Head x={8} y={82}>Measure all, then change all</Head>
    {[0, 1, 2, 3].map(index => <Bar key={index} x={x(index)} y={92} w={x(1) - x(0)} tone={tone.store} strong />)}{[0, 1, 2, 3].map(index => <Bar key={index} x={x(index + 4)} y={92} w={x(1) - x(0)} tone={tone.link} strong />)}<Bar x={x(8)} y={92} w={x(5) - x(0)} tone={tone.good}>layout</Bar>
    <Text x={x(13) + 10} y={110} anchor="start" tone={tone.good}>one layout instead of four</Text>
    {[[tone.link, 'change'], [tone.store, 'measure']].map(([colour, name], index) => <g key={name}><rect x={14 + index * 90} y="134" width="13" height="13" rx="2" fill={colour} fillOpacity=".36" stroke={colour} /><Text x={34 + index * 90} y={145} anchor="start">{name}</Text></g>)}
  </>;
}

function ThreeVitals() {
  const screen = (x, content) => <g key={x}><rect x={x} y="30" width="112" height="104" rx="6" fill={c.plot} stroke={c.axis} strokeWidth="1.8" /><path d={`M${x} 44h112`} stroke={c.axis} strokeWidth="1.2" />{content}</g>;
  return <>
    <Text x={64} y={18} weight={700}>LCP</Text><Text x={200} y={18} weight={700}>INP</Text><Text x={336} y={18} weight={700}>CLS</Text>
    {screen(8, <><rect x="18" y="54" width="92" height="46" rx="3" fill={tone.good} fillOpacity=".35" stroke={tone.good} strokeWidth="1.8" /><path d="M18 110h70M18 120h52" stroke={c.axis} strokeWidth="4" /></>)}
    {screen(144, <><rect x="172" y="66" width="56" height="26" rx="5" fill={tone.work} fillOpacity=".3" stroke={tone.work} strokeWidth="1.8" /><path d="M214 84l4 24 6 -7 9 1Z" fill={c.ink} stroke={c.plot} strokeWidth="1.5" /></>)}
    {screen(280, <><rect x="290" y="52" width="92" height="20" rx="3" fill={tone.bad} fillOpacity=".25" stroke={tone.bad} strokeWidth="1.6" strokeDasharray="4 3" /><rect x="306" y="100" width="60" height="24" rx="5" fill={tone.work} fillOpacity=".3" stroke={tone.work} strokeWidth="1.8" /><Arrow x1={336} y1={76} x2={336} y2={97} color={tone.bad} /></>)}
    <Text x={64} y={154}>largest part</Text><Text x={64} y={171}>visible</Text><Text x={200} y={154}>press until</Text><Text x={200} y={171}>it shows</Text><Text x={336} y={154}>button is</Text><Text x={336} y={171}>pushed away</Text>
    <Text x={64} y={194} tone={tone.good}>≤ 2.5 s</Text><Text x={200} y={194} tone={tone.good}>≤ 200 ms</Text><Text x={336} y={194} tone={tone.good}>≤ 0.1</Text>
  </>;
}

function InteractionPhases() {
  const x = value => 14 + value * 3.6;
  return <>
    <Text x={x(0)} y={18} anchor="start">press</Text><Text x={x(100)} y={18} anchor="end">new picture</Text><Arrow x1={x(0) + 1} y1={24} x2={x(0) + 1} y2={40} color={c.axis} /><Arrow x1={x(100) - 1} y1={24} x2={x(100) - 1} y2={40} color={c.axis} />
    <Bar x={x(0)} y={44} w={x(30) - x(0)} h={32} tone={tone.wait}>delay 30</Bar><Bar x={x(30)} y={44} w={x(75) - x(30)} h={32} strong>your code 45</Bar><Bar x={x(75)} y={44} w={x(100) - x(75)} h={32} tone={tone.link}>display 25</Bar>
    <Span x1={x(0)} x2={x(100)} y={92} label="the user waits 100 ms" />
    <Text x={8} y={138} anchor="start">Code that is twice as fast still leaves 77.5 ms.</Text>
  </>;
}

const tree = [[200, 24], [92, 74], [308, 74], [40, 126], [92, 126], [144, 126], [256, 126], [308, 126], [360, 126]];
const branches = [[0, 1], [0, 2], [1, 3], [1, 4], [1, 5], [2, 6], [2, 7], [2, 8]];
function StateTooHigh() {
  return ['top', 'low'].map((place, side) => {
    const at = index => [8 + side * 204 + tree[index][0] * 0.47, 22 + tree[index][1]];
    const run = index => place === 'top' || index === 2 || index > 5;
    return <g key={place}><Head x={8 + side * 204} y={18}>{side ? 'State where it is used' : 'State at the top'}</Head>
      {branches.map(([from, to]) => <path key={to} d={`M${at(from).join(' ')}L${at(to).join(' ')}`} stroke={c.axis} strokeWidth="1.5" />)}
      {tree.map((_, index) => { const [cx, cy] = at(index); const holds = index === (side ? 2 : 0); return <g key={index}><circle cx={cx} cy={cy} r="10" fill={c.plot} /><circle cx={cx} cy={cy} r="10" fill={run(index) ? tone.work : tone.rest} fillOpacity={run(index) ? 0.55 : 0.08} stroke={run(index) ? tone.work : tone.rest} strokeWidth={holds ? 3.4 : 1.6} />{holds && <circle cx={cx} cy={cy} r="4" fill={tone.link} />}</g>; })}
      <Text x={8 + side * 204} y={180} anchor="start" tone={side ? tone.good : c.ink}>{side ? 4 : 9} of 9 functions run</Text></g>;
  });
}

function RenderInInteraction() {
  const x = value => 14 + value * 3;
  const parts = [[0, 22, tone.wait, 'delay'], [22, 30, tone.work, ''], [30, 64, tone.bad, 'layout'], [64, 98, tone.link, 'paint'], [98, 120, tone.wait, 'show']];
  return <>
    <Text x={x(26)} y={18} tone={tone.work}>React 8 ms</Text><path d={`M${x(26)} 23V34`} stroke={tone.work} strokeWidth="1.8" />
    {parts.map(([from, to, colour, name]) => <Bar key={from} x={x(from)} y={36} w={x(to) - x(from)} h={32} tone={colour} strong={!name}>{name || undefined}</Bar>)}
    <Scale at={x} from={0} to={122} y={84} ticks={[0, 60, 120]} format={value => value + ' ms'} />
    <Text x={8} y={130} anchor="start">React’s own profile sees 8 of the 120 ms.</Text>
  </>;
}

function UnstableIdentity() {
  return ['new object each time', 'the same object'].map((name, side) => { const x = 8 + side * 204; return <g key={name}><Head x={x} y={18}>{name}</Head>
    {[0, 1].map(render => <g key={render}><Text x={x} y={54 + render * 56} anchor="start">render {render + 1}</Text></g>)}
    {(side ? [64] : [36, 92]).map((y, index) => <g key={y}><Bar x={x + 74} y={y} w={104} h={28} tone={tone.store} strong mono>{'{ id: 7 }'}</Bar>{index > 0 && <Text x={x + 126} y={y - 9} tone={tone.bad}>equal, not same</Text>}</g>)}
    {side === 1 && <><path d={`M${x + 58} 50l14 18M${x + 58} 104l14 -18`} stroke={tone.good} strokeWidth="2" /></>}
    <Text x={x} y={150} anchor="start" tone={side ? tone.good : tone.bad}>{side ? 'stored result is reused' : 'sorted again'}</Text></g>; });
}

function OpenClosed() {
  const x = value => 88 + value * 26;
  const schedule = Array.from({ length: 12 }, (_, index) => index);
  // One stall: nothing finishes between 3.5 and 8. The single user sends again only after a reply, so the request sent at 4 is slow and the next three are never sent.
  const missing = [5, 6, 7];
  return <>
    <rect x={x(3.5)} y="8" width={x(8) - x(3.5)} height="98" fill={tone.bad} fillOpacity=".12" /><Text x={x(5.75)} y={124} tone={tone.bad}>server stands still</Text>
    <Text x={64} y={40} anchor="end">schedule</Text>{schedule.map(at => <circle key={at} cx={x(at)} cy={35} r="7" fill={at > 3 && at < 8 ? tone.bad : tone.work} />)}
    <Text x={64} y={84} anchor="end">one user</Text>{schedule.map(at => missing.includes(at) ? <circle key={at} cx={x(at)} cy={79} r="7" fill="none" stroke={tone.rest} strokeWidth="1.6" strokeDasharray="3 3" /> : <circle key={at} cx={x(at)} cy={79} r="7" fill={at === 4 ? tone.bad : tone.work} />)}
    <path d={`M${x(4)} 88V97H${x(8)}V88`} fill="none" stroke={tone.bad} strokeWidth="1.8" />
    <Text x={8} y={152} anchor="start">Three slow requests are missing from the second test.</Text>
  </>;
}

export const traced = simulateQueue({ arrivals: [0, 500, 1000, 1500, 2000, 2250, 2500, 2750, 3000, 3250, 3500, 3750], waitingSlots: 100, serviceTime: () => 300 }).jobs;
function WorkerTrace() {
  const x = value => 14 + (value - 1000) * 0.122;
  const shown = traced.filter(job => job.arrival >= 1000);
  return <>
    <rect x={x(1000)} y="26" width={x(2000) - x(1000)} height="140" fill={tone.good} fillOpacity=".07" /><rect x={x(2000)} y="26" width={x(4000) - x(2000)} height="140" fill={tone.bad} fillOpacity=".07" />
    <Text x={x(1500)} y={18} tone={tone.good}>2 a second</Text><Text x={x(3000)} y={18} tone={tone.bad}>4 a second</Text>
    {shown.map((job, index) => { const y = 32 + index * 13.2; const end = Math.min(4000, job.finish); return <g key={index}>{job.start > job.arrival && <rect x={x(job.arrival)} y={y} width={x(Math.min(4000, job.start)) - x(job.arrival)} height="10" fill={tone.wait} fillOpacity=".3" stroke={tone.wait} strokeWidth="1" />}{job.start < 4000 && <rect x={x(job.start)} y={y} width={x(end) - x(job.start)} height="10" fill={tone.work} fillOpacity=".6" stroke={tone.work} strokeWidth="1" />}</g>; })}
    <Scale at={x} from={1000} to={4000} y={170} ticks={[1000, 2000, 3000, 4000]} format={value => value / 1000 + ' s'} />
    <rect x="14" y="204" width="13" height="13" rx="2" fill={tone.wait} fillOpacity=".3" stroke={tone.wait} /><Text x={34} y={215} anchor="start">waiting</Text><rect x="114" y="204" width="13" height="13" rx="2" fill={tone.work} fillOpacity=".6" stroke={tone.work} /><Text x={134} y={215} anchor="start">the worker is on it, 0.30 s</Text>
  </>;
}

const sweep = [[80, 80, 70, 0], [100, 99.5, 130, 0.5], [120, 109, 280, 9.2]];
function OperatingPoint() {
  const x = value => 62 + (value - 75) * 6.1;
  const panel = (top, name, max, limit, index, unit) => { const y = value => top + 66 - value * 60 / max; return <g key={name}><Head x={8} y={top - 6}>{name}</Head><path d={`M44 ${top}V${top + 66}H380`} fill="none" stroke={c.axis} strokeWidth="1.4" /><Limit y={y(limit)} from={44} to={380} /><Text x={50} y={y(limit) - 7} anchor="start" tone={tone.bad}>limit {limit}{unit}</Text>
    {sweep.map(row => <g key={row[0]}><circle cx={x(row[0])} cy={y(row[index])} r="6" fill={row[index] > limit ? tone.bad : tone.good} /><Text x={x(row[0]) + 12} y={y(row[index]) + (row[index] > limit ? 5 : index === 2 ? 16 : -13)} anchor="start">{row[index]}{unit}</Text></g>)}</g>; };
  return <>
    {panel(28, 'p95 of successful replies', 300, 150, 2, ' ms')}{panel(132, 'errors, of all requests', 10, 1, 3, '%')}
    {sweep.map(([rate, good]) => <g key={rate}><Text x={x(rate)} y={218}>{rate}</Text><Text x={x(rate)} y={254} tone={tone.good}>{good}</Text></g>)}<Text x={220} y={236} tone={c.muted}>requests offered each second, and correct replies below</Text>
  </>;
}

function LittleLaw() {
  const x = value => 44 + value * 0.17;
  const jobs = traced.slice(0, 4);
  return <>
    <Head x={8} y={18}>Requests inside, over time</Head>
    <path d={`M${x(0)} 28V98H${x(2000)}`} fill="none" stroke={c.axis} strokeWidth="1.6" /><Text x={36} y={55} anchor="end" tone={c.muted}>1</Text><Text x={36} y={103} anchor="end" tone={c.muted}>0</Text>
    {jobs.map(job => <rect key={job.arrival} x={x(job.arrival)} y="50" width={x(job.finish) - x(job.arrival)} height="48" fill={tone.work} fillOpacity=".4" stroke={tone.work} strokeWidth="1.6" />)}
    <Limit y={98 - 0.6 * 48} from={x(0)} to={x(2000)} tone={tone.good} /><Text x={x(2000) + 4} y={98 - 0.6 * 48 - 6} anchor="end" tone={tone.good}> </Text>
    <Scale at={x} from={0} to={2000} y={98} ticks={[0, 1000, 2000]} format={value => value / 1000 + ' s'} />
    <Text x={8} y={148} anchor="start" tone={tone.good}>dashed: 0.6 inside on average</Text>
    <Text x={8} y={168} anchor="start">2 a second × 0.30 s each = 0.6</Text>
  </>;
}

function VisitsBusy() {
  const x = value => 72 + value * 7.7;
  return <>
    <Head x={8} y={18}>A new lookup every 10 ms, two visits of 4 ms each</Head>
    <Text x={64} y={50} anchor="end">store</Text>{[0, 1, 2, 3].map(index => <g key={index}><Bar x={x(index * 10)} y={32} w={x(4) - x(0)} strong>{index + 1}</Bar><Bar x={x(index * 10 + 4)} y={32} w={x(4) - x(0)} strong>{index + 1}</Bar><Bar x={x(index * 10 + 8)} y={32} w={x(2) - x(0)} tone={tone.rest} dash="3 3" /></g>)}
    <Scale at={x} from={0} to={40} y={74} ticks={[0, 10, 20, 30, 40]} format={value => value + ' ms'} />
    <Text x={8} y={124} anchor="start">busy 8 of every 10 ms: 80%</Text><Text x={8} y={144} anchor="start" tone={tone.bad}>full at one lookup every 8 ms: 125 a second</Text>
  </>;
}

export const saturation = [20, 40, 50, 60, 70, 80, 85, 90].map(rate => { const runs = [1, 2, 3, 4, 5].map(seed => simulateLoad({ rate, seconds: 60, seed })); const mean = key => runs.reduce((sum, run) => sum + run[key], 0) / runs.length; return { rate, busy: mean('busy') * 100, mean: mean('mean'), p95: mean('p95') }; });
function SaturationCurve() {
  return <FigurePlot x={48} y={30} w={236} h={130} xDomain={[0, 100]} yDomain={[0, 320]} xTicks={[0, 25, 50, 75, 100]} yTicks={[0, 100, 200, 300]} xLabel="Worker busy (%)" yLabel="Response time (ms)">{(px, py) => <>
    <Curve points={saturation.map(({ busy, p95 }) => [busy, p95])} px={px} py={py} tone={tone.bad} /><Curve points={saturation.map(({ busy, mean }) => [busy, mean])} px={px} py={py} tone={tone.work} />
    {saturation.map(({ rate, busy, mean, p95 }) => <g key={rate}><circle cx={px(busy)} cy={py(p95)} r="4" fill={tone.bad} /><circle cx={px(busy)} cy={py(mean)} r="4" fill={tone.work} /></g>)}
    <Text x={294} y={py(saturation.at(-1).p95) + 5} anchor="start" tone={tone.bad}>p95</Text><Text x={294} y={py(saturation.at(-1).mean) + 5} anchor="start" tone={tone.work}>mean</Text>
    <Text x={px(4)} y={py(110)} anchor="start" tone={c.muted}>the work alone</Text><Text x={px(4)} y={py(110) + 17} anchor="start" tone={c.muted}>takes 10 ms</Text>
  </>}</FigurePlot>;
}

const clocks = [103, 97, 118, 99, 109, 95, 124, 101, 112, 98];
function CountOrClock() {
  const x = index => 116 + index * 28;
  return <>
    <Text x={8} y={34} anchor="start">queries in</Text><Text x={8} y={51} anchor="start">one request</Text>
    <path d={`M${x(0) - 14} 52H${x(9) + 12}`} stroke={c.grid} strokeWidth="1.4" />{clocks.map((_, index) => <circle key={index} cx={x(index)} cy={index < 6 ? 44 : 22} r="5.5" fill={index < 6 ? tone.good : tone.bad} />)}<Text x={x(3)} y={26} tone={tone.good}>2</Text><Text x={x(9) + 18} y={27} tone={tone.bad}>3</Text>
    <Text x={8} y={102} anchor="start">time for one</Text><Text x={8} y={119} anchor="start">request</Text>
    <path d={`M${x(0) - 14} 128H${x(9) + 12}`} stroke={c.grid} strokeWidth="1.4" />{clocks.map((value, index) => <circle key={index} cx={x(index)} cy={122 - (value - 92) * 1.4} r="5.5" fill={tone.work} />)}
    <Limit x={x(5) + 14} from={10} to={134} tone={tone.wait} /><Text x={x(5) + 14} y={150} tone={tone.wait}>the change</Text>
    <Text x={8} y={174} anchor="start">The extra query shows at once. The clock is too noisy.</Text>
  </>;
}

function MedianGate() {
  const x = value => 54 + value * 18;
  return <>
    <rect x={x(10)} y="24" width={x(18) - x(10)} height="70" fill={tone.bad} fillOpacity=".12" /><Text x={x(14)} y={18} tone={tone.bad}>block</Text><Text x={x(4)} y={18} tone={tone.good}>release</Text>
    <Limit x={x(10)} from={24} to={104} />
    {[1, 13, 14].map((value, index) => <g key={value}><circle cx={x(value)} cy={58} r="8" fill={index === 1 ? tone.bad : tone.rest} /><Text x={x(value) + (index === 2 ? 6 : index === 1 ? -6 : 0)} y={84}>+{value}</Text></g>)}
    <Text x={x(13) - 8} y={42} tone={tone.bad}>middle</Text>
    <Scale at={x} from={-2} to={18} y={104} ticks={[0, 5, 10, 15]} label="change in p95 (ms)" />
  </>;
}

function TradeoffGates() {
  const rows = [['p95', 118, 150, 'ms', 180], ['errors', 0.3, 1, '%', 0.3], ['memory', 940, 800, 'MiB', 410]];
  const x = share => 84 + share * 170;
  return <>
    {rows.map(([name, value, limit, unit, before], index) => { const y = 16 + index * 46; const fails = value > limit; return <g key={name}><Text x={76} y={y + 18} anchor="end">{name}</Text><Bar x={x(0)} y={y} w={x(value / limit) - x(0)} h={26} tone={fails ? tone.bad : tone.good} /><Text x={x(0) + 7} y={y + 18} anchor="start">{value}{unit === '%' ? '' : ' '}{unit}</Text><path d={`M${x(before / limit)} ${y - 5}v36`} stroke={tone.rest} strokeWidth="3" /><Text x={x(1.24)} y={y + 18} anchor="start" tone={fails ? tone.bad : tone.good}>{fails ? 'over' : 'within'}</Text></g>; })}
    <Limit x={x(1)} from={8} to={146} tone={tone.wait} /><Text x={x(1)} y={164} tone={tone.wait}>agreed limit</Text><path d="M14 154v14" stroke={tone.rest} strokeWidth="3" /><Text x={24} y={166} anchor="start" tone={c.muted}>before</Text>
  </>;
}

export const twentyTrips = 20 * (6 + 1);
function CaseTrace() {
  const x = value => 66 + value * 1.52;
  return <>
    <Text x={58} y={50} anchor="end">before</Text>{Array.from({ length: 20 }, (_, index) => <g key={index}><rect x={x(30 + index * 7)} y="32" width={6 * 1.52} height="26" fill={tone.link} fillOpacity=".3" stroke={tone.link} strokeWidth=".8" /><rect x={x(36 + index * 7)} y="32" width={1.52} height="26" fill={tone.work} /></g>)}<Bar x={x(0)} y={32} w={x(30) - x(0)}>30</Bar><Bar x={x(170)} y={32} w={x(205) - x(170)}>35</Bar>
    <Text x={x(100)} y={20} tone={tone.link}>20 trips to the database: 140 ms</Text>
    <Text x={58} y={108} anchor="end">after</Text><Bar x={x(0)} y={90} w={x(30) - x(0)}>30</Bar><Bar x={x(30)} y={90} w={x(36) - x(30)} tone={tone.link} strong /><Bar x={x(36)} y={90} w={x(105) - x(36)} strong>one larger query</Bar><Bar x={x(105)} y={90} w={x(140) - x(105)}>35</Bar>
    <Limit x={x(150)} from={82} to={128} tone={tone.good} /><Text x={x(150) + 7} y={108} anchor="start" tone={tone.good}>limit 150</Text>
    <Scale at={x} from={0} to={212} y={128} ticks={[0, 140, 205]} format={value => value + ' ms'} />
  </>;
}

const trials = [[201, 138], [205, 140], [210, 143]];
function CaseResult() {
  const y = value => 150 - (value - 100) * 1.05;
  return <>
    <path d="M44 24V150H380" fill="none" stroke={c.axis} strokeWidth="1.5" />{[100, 150, 200].map(value => <Text key={value} x={38} y={y(value) + 5} anchor="end" tone={c.muted}>{value}</Text>)}<Text x={8} y={14} anchor="start" tone={c.muted}>p95 (ms), from 100</Text>
    <Limit y={y(150)} from={44} to={380} /><Text x={380} y={y(150) - 7} anchor="end" tone={tone.bad}>limit</Text>
    {trials.map(([before, after], index) => { const x = 74 + index * 92; return <g key={index}><path d={`M${x} ${y(before)}L${x + 40} ${y(after)}`} stroke={tone.good} strokeWidth="2.6" /><circle cx={x} cy={y(before)} r="6" fill={tone.rest} /><rect x={x + 34} y={y(after) - 6} width="12" height="12" fill={tone.good} /><Text x={x} y={y(before) - 11}>{before}</Text><Text x={x + 40} y={y(after) + 23}>{after}</Text><Text x={x + 20} y={170}>pair {index + 1}</Text></g>; })}
  </>;
}

function CaseBudget() {
  const x = value => 92 + value * 1.36;
  return <>
    {[['reading 205', 205, tone.bad], ['target 150', 150, tone.good]].map(([name, value, colour], index) => <g key={name}><Text x={84} y={34 + index * 40} anchor="end">{index ? 'agreed' : 'measured'}</Text><Bar x={x(0)} y={16 + index * 40} w={x(value) - x(0)} tone={colour}>{index ? 'p95 at most 150 ms' : 'p95 205 ms'}</Bar></g>)}
    <Span x1={x(150)} x2={x(205)} y={98} tone={tone.bad} label="55 ms to find" labelTone={tone.bad} />
    <Tick x={22} y={136} size={8} /><Text x={40} y={141} anchor="start">errors 0.4%, limit 1%</Text>
    <Text x={214} y={141} anchor="start">load: 100 lookups a second</Text>
  </>;
}

export default {
  'startup-and-warmup': [172, StartupEndpoints],
  'warm-batches': [178, WarmBatches],
  'recording-lanes': [180, RecordingLanes],
  'frame-budget': [160, FrameBudget],
  'layout-thrash': [156, LayoutThrash],
  'three-vitals': [204, ThreeVitals],
  'browser-rendering-and-vitals': [148, InteractionPhases],
  'state-too-high': [190, StateTooHigh],
  'render-in-interaction': [140, RenderInInteraction],
  'unstable-identity': [160, UnstableIdentity],
  'open-closed': [162, OpenClosed],
  'worker-trace': [224, WorkerTrace],
  'load-and-capacity': [264, OperatingPoint],
  'little-law': [178, LittleLaw],
  'visits-busy': [154, VisitsBusy],
  'saturation-curve': [206, SaturationCurve],
  'count-or-clock': [184, CountOrClock],
  'median-gate': [148, MedianGate],
  'tradeoff-gates': [172, TradeoffGates],
  'case-baseline': [152, CaseBudget],
  'case-round-trips': [152, CaseTrace],
  'case-result': [180, CaseResult],
};
