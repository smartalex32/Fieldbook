import React from 'react';
import { Arrow, c, Cross, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { compareCodec, flameFrames, heapSawtooth, walkMatrix } from '../labs/models.js';
import { Bar, Head, Limit, Scale, Span, Text, tone } from '../parts.jsx';

// Which function runs, in ms. The profiler looks every 10 ms, starting at 5 ms.
export const running = [['scan', 0, 46], ['sort', 46, 50], ['scan', 50, 78], ['write', 78, 100]];
export const looks = Array.from({ length: 10 }, (_, index) => 5 + index * 10).map(at => ({ at, name: running.find(([, from, to]) => at >= from && at < to)[0] }));
function SamplingTicks() {
  const x = value => 14 + value * 3.72;
  const shade = { scan: tone.work, sort: tone.wait, write: tone.store };
  return <>
    <Head x={8} y={18}>What really runs</Head>
    {running.map(([name, from, to]) => <Bar key={from} x={x(from)} y={28} w={x(to) - x(from)} h={30} tone={shade[name]}>{to - from > 10 ? name : undefined}</Bar>)}
    <path d={`M${x(48)} 24l14 -10`} stroke={tone.wait} strokeWidth="1.6" /><Text x={x(48) + 18} y={16} anchor="start" tone={tone.wait}>sort, 4 ms</Text>
    {looks.map(({ at, name }) => <g key={at}><path d={`M${x(at)} 62V84`} stroke={c.ink} strokeWidth="1.6" /><circle cx={x(at)} cy={94} r="7" fill={shade[name]} fillOpacity=".8" /></g>)}
    <Text x={8} y={124} anchor="start">10 looks: {['scan', 'write', 'sort'].map(name => `${name} ${looks.filter(look => look.name === name).length}`).join(', ')}</Text>
    <Text x={8} y={144} anchor="start" tone={c.muted}>A short call can fall between two looks.</Text>
  </>;
}

// Ten samples in the order in which they were taken. Each lists the stack from the root upwards.
export const taken = [['serve', 'parse'], ['serve', 'parse', 'split'], ['serve', 'find'], ['serve', 'parse', 'split'], ['serve', 'find'], ['serve', 'parse', 'split'], ['serve'], ['serve', 'find'], ['serve', 'parse', 'split'], ['serve', 'parse']];
const layer = [tone.rest, tone.work, tone.store];
function StacksToFlame() {
  const frames = flameFrames([...taken].sort((a, b) => b.length - a.length || a.join().localeCompare(b.join())).map(path => ({ path, weight: 1 })));
  return <>
    <Head x={8} y={16}>Ten samples, in time order</Head>
    {taken.map((stack, index) => stack.map((name, depth) => <Bar key={index + name} x={8 + index * 38.4} y={72 - depth * 24} w={37.4} h={22} tone={layer[depth]}>{name}</Bar>))}
    <Arrow x1={200} y1={102} x2={200} y2={122} color={c.axis} /><Text x={214} y={118} anchor="start" tone={c.muted}>put equal paths together</Text>
    {frames.map(({ id, name, weight, depth, start }) => <Bar key={id} x={8 + start * 38.4} y={184 - depth * 28} w={weight * 38.4 - 2} h={26} tone={layer[depth]}>{weight > 1 ? `${name} ${weight}` : name}</Bar>)}
    <Text x={8} y={230} anchor="start">parse: 6 samples wide, and 2 of them end in parse itself</Text>
  </>;
}

function NestedTime() {
  const x = value => 14 + value * 5;
  return <>
    <Head x={8} y={18}>report: 70 ms from call to return</Head>
    <Bar x={x(0)} y={28} w={x(70) - x(0)} h={104} tone={tone.work} />
    <Bar x={x(8)} y={62} w={x(36) - x(8)} h={34} tone={tone.store}>load 28</Bar><Bar x={x(40)} y={62} w={x(62) - x(40)} h={34} tone={tone.link}>format 22</Bar>
    {[[0, 8], [36, 40], [62, 70]].map(([from, to]) => <rect key={from} x={x(from) + 1} y="106" width={x(to) - x(from) - 2} height="18" fill={tone.work} fillOpacity=".7" />)}
    <Text x={x(35)} y={52}>cumulative time 70 ms, with everything it calls</Text>
    <Text x={x(35)} y={152} tone={tone.work}>internal time 8 + 4 + 8 = 20 ms</Text>
  </>;
}

function Sawtooth() {
  return <FigurePlot x={48} y={30} w={336} h={110} xDomain={[0, 1]} yDomain={[0, 200]} xTicks={[[0, '0'], [0.5, '0.5'], [1, '1']]} yTicks={[0, 40, 100, 150]} xLabel="Time (s)" yLabel="Memory (MiB)">{(px, py) => <>
    <Curve points={[[0, 180], [1, 180]]} px={px} py={py} tone={tone.rest} dash="6 4" /><Text x={px(0.99)} y={py(180) + 16} anchor="end" tone={c.muted}>held by the process (RSS)</Text>
    <Curve points={heapSawtooth({})} px={px} py={py} tone={tone.store} /><Curve points={[[0, 40], [1, 40]]} px={px} py={py} tone={tone.good} dash="3 4" />
    <Text x={px(0.5)} y={py(40) + 17} tone={tone.good}>still in use after each collection: 40</Text>
  </>}</FigurePlot>;
}

function Reachable() {
  const node = (x, y, name, size, colour, dash) => <g key={name}><circle cx={x} cy={y} r="20" fill={c.plot} stroke={colour} strokeWidth="2.2" strokeDasharray={dash} /><circle cx={x} cy={y} r="20" fill={colour} fillOpacity=".14" /><Text x={x} y={y + 5} halo="none">{size}</Text></g>;
  return <>
    <Bar x={8} y={28} w={84} h={30} tone={tone.rest}>settings</Bar><Bar x={8} y={112} w={84} h={30} tone={tone.rest}>old listener</Bar>
    <Arrow x1={94} y1={43} x2={288} y2={43} color={tone.good} /><Arrow x1={94} y1={127} x2={146} y2={127} color={tone.bad} dashed="5 4" /><Cross x={120} y={127} />
    <Arrow x1={190} y1={127} x2={226} y2={127} color={tone.bad} /><Arrow x1={184} y1={113} x2={290} y2={56} color={tone.bad} />
    {node(168, 127, 'a', 2, tone.bad)}{node(248, 127, 'b', 3, tone.bad)}{node(310, 43, 'shared', 4, tone.good)}
    <Text x={208} y={166} tone={tone.bad}>nothing else leads here: 2 + 3 MiB go</Text><Text x={338} y={38} anchor="start" tone={tone.good}>stays,</Text><Text x={338} y={56} anchor="start" tone={tone.good}>4 MiB</Text>
  </>;
}

function AfterCollection() {
  return <FigurePlot x={44} y={30} w={250} h={104} xDomain={[0, 6]} yDomain={[0, 160]} xTicks={[1, 3, 5]} yTicks={[0, 50, 100, 150]} xLabel="Rounds of the same work" yLabel="Heap after collection (MiB)">{(px, py) => <>
    {[0, 1, 2, 3, 4, 5, 6].map(round => { const leak = 40 + round * 17; const full = 40 + 30 * (1 - 0.4 ** round); return <g key={round}><rect x={px(round) - 4.5} y={py(leak) - 4.5} width="9" height="9" fill={tone.bad} /><circle cx={px(round)} cy={py(full)} r="5" fill={tone.good} /></g>; })}
    <Text x={304} y={py(142) + 5} anchor="start" tone={tone.bad}>17 more</Text><Text x={304} y={py(142) + 22} anchor="start" tone={tone.bad}>every round</Text><Text x={304} y={py(70) + 5} anchor="start" tone={tone.good}>a cache fills</Text><Text x={304} y={py(70) + 22} anchor="start" tone={tone.good}>and stops</Text>
  </>}</FigurePlot>;
}

function Doubling() {
  const grid = (n, left, top, size) => <>{Array.from({ length: n }, (_, row) => Array.from({ length: row }, (_, column) => <rect key={row + '-' + column} x={left + column * size} y={top + (row - 1) * size} width={size - 2} height={size - 2} fill={tone.bad} fillOpacity=".55" />))}</>;
  return <>
    <Text x={92} y={18}>4 rows</Text><Text x={246} y={18}>8 rows</Text>
    <Text x={8} y={46} anchor="start">look at each</Text>{[4, 8].map((n, side) => Array.from({ length: n }, (_, index) => <rect key={n + '-' + index} x={(side ? 198 : 68 + 0) + index * 12 + (side ? 0 : 0)} y="52" width="10" height="10" fill={tone.good} fillOpacity=".7" />))}
    <Text x={302} y={62} anchor="start" tone={tone.good}>4 to 8: twice</Text>
    <Text x={8} y={90} anchor="start">compare</Text><Text x={8} y={107} anchor="start">all pairs</Text>{grid(4, 76, 80, 12)}{grid(8, 198, 80, 12)}
    <Text x={302} y={104} anchor="start" tone={tone.bad}>6 to 28:</Text><Text x={302} y={121} anchor="start" tone={tone.bad}>4.7 times</Text>
    <Text x={8} y={186} anchor="start" tone={c.muted}>One square is one comparison.</Text>
  </>;
}

function CacheLines() {
  const [n, size] = [8, 17];
  return ['row', 'column'].map((order, side) => {
    const { visits, fetched } = walkMatrix({ order, steps: 16 });
    const all = walkMatrix({ order });
    const x = 14 + side * 200;
    return <g key={order}><Head x={x} y={18}>{side ? 'Down the columns' : 'Along the rows'}</Head>
      {Array.from({ length: n * n }, (_, index) => <rect key={index} x={x + index % n * size} y={30 + Math.floor(index / n) * size} width={size - 2} height={size - 2} fill={tone.rest} fillOpacity=".1" stroke={c.grid} strokeWidth="1" />)}
      {Array.from({ length: n }, (_, line) => <rect key={line} x={x - 2} y={28 + line * size} width={n * size + 2} height={size} fill="none" stroke={c.axis} strokeWidth="1" />)}
      {visits.map(({ row, column, hit }) => <rect key={row + '-' + column} x={x + column * size} y={30 + row * size} width={size - 2} height={size - 2} fill={hit ? tone.good : tone.link} fillOpacity={hit ? 0.55 : 0.9} />)}
      <Text x={x} y={188} anchor="start">16 steps: {fetched} fetches</Text><Text x={x} y={206} anchor="start" tone={c.muted}>all 64: {all.fetched} fetches</Text></g>;
  });
}

function SystemBenefit() {
  const x = value => 92 + value * 2.8;
  return <>
    {[['before', 70, 30, tone.wait], ['4 times faster', 70, 7.5, tone.good], ['no time at all', 70, 0, tone.good]].map(([name, other, part, colour], index) => { const y = 12 + index * 42; return <g key={name}><Text x={84} y={y + 18} anchor="end">{name}</Text><Bar x={x(0)} y={y} w={x(other) - x(0)} tone={tone.rest}>everything else 70</Bar>{part > 0 && <Bar x={x(other)} y={y} w={x(other + part) - x(other)} tone={colour} strong>{part > 10 ? part : undefined}</Bar>}<Text x={index ? x(other + part) + 8 : x(100) - 0} y={index ? y + 18 : y + 42} anchor={index ? 'start' : 'end'} weight={700}>{index ? other + part : ''}</Text></g>; })}
    <Text x={8} y={156} anchor="start">Even a free step saves only 30 of 100.</Text>
  </>;
}

function WritePath() {
  const x = value => 104 + value * 28;
  return <>
    {['program', 'system memory', 'storage'].map((name, index) => <g key={name}><Text x={96} y={46 + index * 44} anchor="end">{name}</Text><path d={`M104 ${40 + index * 44}H392`} stroke={c.grid} strokeWidth="1.4" /></g>)}
    <Bar x={x(0)} y={27} w={28} tone={tone.store} strong /><Arrow x1={x(1) + 2} y1={52} x2={x(1.6)} y2={70} color={tone.link} /><Bar x={x(1.6)} y={71} w={x(6.4) - x(1.6)} tone={tone.store} strong>dirty page</Bar><Arrow x1={x(6.4) + 2} y1={96} x2={x(7)} y2={114} color={tone.link} /><Bar x={x(7)} y={115} w={x(10.2) - x(7)} tone={tone.good} strong /><Text x={x(9.1)} y={133}>safe</Text>
    <Limit x={x(2)} from={18} to={146} tone={tone.wait} /><Text x={x(2) + 6} y={16} anchor="start" tone={tone.wait}>write returns</Text><Limit x={x(8)} from={18} to={146} tone={tone.good} /><Text x={x(8)} y={16} tone={tone.good}>sync returns</Text>
    <Span x1={x(2)} x2={x(8)} y={154} tone={tone.bad} label="a power cut here loses the data" labelTone={tone.bad} />
  </>;
}

export const ioCost = (requests, kilobytes) => requests * 0.1 + requests * kilobytes / 500;
function SmallOrLarge() {
  const x = value => 116 + value * 9;
  return <>
    <Head x={8} y={18}>Read 1,024 kB, one request after another</Head>
    {[[256, 4], [4, 256]].map(([requests, size], index) => { const [y, delay, transfer] = [34 + index * 50, requests * 0.1, requests * size / 500]; return <g key={requests}><Text x={108} y={y + 13} anchor="end">{requests} requests</Text><Text x={108} y={y + 30} anchor="end" tone={c.muted}>of {size} kB</Text>
      <Bar x={x(0)} y={y} w={x(delay) - x(0)} h={32} tone={tone.wait}>{index ? undefined : 'waiting to start: 25.6 ms'}</Bar><Bar x={x(delay)} y={y} w={x(delay + transfer) - x(delay)} h={32} tone={tone.link} strong /><Text x={x(delay + transfer) + (index ? 8 : 0)} y={index ? y + 21 : y + 48} anchor={index ? 'start' : 'end'} weight={700}>{ioCost(requests, size).toFixed(1)} ms{index ? ' for the same bytes' : ''}</Text></g>; })}
    <Text x={8} y={148} anchor="start" tone={c.muted}>0.1 ms to start each request, then 500 MB a second</Text>
  </>;
}

function DownloadBudget() {
  const x = value => 82 + value * 1.12;
  const rows = [['new', [['set up', 40, tone.wait], ['', 30, tone.work], ['transfer', 200, tone.link]]], ['reused', [['', 30, tone.work], ['transfer', 200, tone.link]]]];
  return <>
    <Head x={8} y={18}>Connection</Head>
    {rows.map(([name, parts], index) => { let at = 0; return <g key={name}><Text x={74} y={50 + index * 44} anchor="end">{name}</Text>{parts.map(([label, length, colour]) => { const from = at; at += length; return <Bar key={from} x={x(from)} y={32 + index * 44} w={x(at) - x(from)} tone={colour}>{label || length}</Bar>; })}</g>; })}
    <Scale at={x} from={0} to={275} y={118} ticks={[0, 100, 200, 270]} label="time (ms)" />
  </>;
}

const record = '{"s":7,"t":100,"v":107}';
export const jsonBytes = new TextEncoder().encode(record).length;
function WireBytes() {
  return <>
    <Head x={8} y={18}>The same reading as text and as numbers</Head>
    {[...record].map((sign, index) => <Bar key={index} x={8 + index * 16.6} y={30} w={15} h={26} tone={/\d/.test(sign) ? tone.store : tone.rest} mono>{sign}</Bar>)}
    <Text x={8} y={76} anchor="start">{jsonBytes} bytes, and 7 of them are digits</Text>
    {[['7', 2], ['100', 4], ['107', 4]].map(([value, bytes], index) => { const from = [0, 2, 6][index]; return <g key={value}>{Array.from({ length: bytes }, (_, at) => <Bar key={at} x={8 + (from + at) * 16.6 + index * 6} y={98} w={15} h={26} tone={tone.store} strong />)}<Text x={8 + (from + bytes / 2) * 16.6 + index * 6} y={142}>{value}</Text></g>; })}
    <Text x={210} y={116} anchor="start">10 bytes, and both sides</Text><Text x={210} y={133} anchor="start">must know the layout</Text>
  </>;
}

const links = [['slow link, 5 MB/s', 5], ['fast link, 100 MB/s', 100]].map(([name, rate]) => [name, compareCodec({ size: 100, ratio: 0.3, rate, codec: 40 })]);
export const codecCases = links.map(([, value]) => value);
function CompressOrNot() {
  const x = value => 104 + value * 11.6;
  return links.map(([name, result], index) => { const y = index * 86; return <g key={name}>
    <Head x={8} y={18 + y}>{name}</Head>
    <Text x={96} y={42 + y} anchor="end">as it is</Text><Bar x={x(0)} y={26 + y} w={x(result.plain) - x(0)} h={22} tone={tone.link} strong /><Text x={x(result.plain) + 7} y={42 + y} anchor="start">{result.plain.toFixed(1)} ms</Text>
    <Text x={96} y={68 + y} anchor="end">compressed</Text>{[['encode', tone.work], ['transfer', tone.link], ['decode', tone.work]].reduce((state, [key, colour]) => ({ at: state.at + result[key], drawn: [...state.drawn, <Bar key={key} x={x(state.at)} y={52 + y} w={x(state.at + result[key]) - x(state.at)} h={22} tone={colour} strong={key === 'transfer'} />] }), { at: 0, drawn: [] }).drawn}
    <Text x={x(result.total) + 7} y={68 + y} anchor="start" tone={result.total < result.plain ? tone.good : tone.bad}>{result.total.toFixed(1)} ms</Text></g>; });
}

export const exactNumber = 9007199254740993n;
function LostInFormat() {
  const rows = [['107', '107', true], [String(exactNumber), String(Number(exactNumber)), false], ['missing', '0', false]];
  return <>
    <Text x={78} y={18} tone={c.muted}>stored</Text><Text x={280} y={18} tone={c.muted}>read as a JavaScript number</Text>
    {rows.map(([from, to, same], index) => { const y = 28 + index * 42; return <g key={from}><Bar x={8} y={y} w={140} h={30} tone={tone.store}>{from}</Bar><Arrow x1={152} y1={y + 15} x2={204} y2={y + 15} color={c.axis} /><Bar x={210} y={y} w={140} h={30} tone={same ? tone.good : tone.bad}>{to}</Bar>{same ? <Tick x={372} y={y + 15} size={8} /> : <Cross x={372} y={y + 15} size={7} />}</g>; })}
    <Text x={8} y={172} anchor="start">The last digit changed, and a gap became a measurement.</Text>
  </>;
}

export default {
  'sampling-ticks': [154, SamplingTicks],
  'stacks-to-flame': [240, StacksToFlame],
  'cumulative-internal': [162, NestedTime],
  'heap-sawtooth': [186, Sawtooth],
  'reachable-graph': [176, Reachable],
  'after-collection': [180, AfterCollection],
  'growth-doubling': [196, Doubling],
  'cache-lines': [214, CacheLines],
  'system-benefit': [166, SystemBenefit],
  'disk-and-network-io': [180, WritePath],
  'small-or-large': [158, SmallOrLarge],
  'download-budget': [164, DownloadBudget],
  'wire-bytes': [152, WireBytes],
  'compress-or-not': [170, CompressOrNot],
  'lost-in-format': [182, LostInFormat],
};
