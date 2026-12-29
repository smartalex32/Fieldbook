import React from 'react';
import { c, Cross, Tick } from '../../../components/lab/SystemFigure.jsx';
import { FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { advanceColony, createColony, enqueueVisit, stepColony } from '../examples/colony.js';
import { depot } from '../examples/hex-world.js';
import { hexDistance } from '../labs/agents.js';
import { field, gridPairs } from '../labs/bodies.js';
import { frameCost, pipeline } from '../labs/models.js';
import { streamWorld } from '../labs/streams.js';
import { Bar, Bundle, Head, hexCentre, HexPath, HexTiles, Line, Pawn, Ray, Reeds, Scale, Screen, Span, Text, tone, Worker } from '../parts.jsx';

const equal = (cpu, gpu, count) => pipeline(Array.from({ length: count }, () => ({ cpu, gpu })));
function Stages({ runs, x, y, h = 24, marks = [] }) {
  return <g><Text x={x(0) - 8} y={y + 17} anchor="end">CPU</Text><Text x={x(0) - 8} y={y + 51} anchor="end">GPU</Text>{runs.map(({ cpu, gpu }, k) => <g key={k}><Bar x={x(cpu[0])} y={y} w={x(cpu[1]) - x(cpu[0]) - 1.5} h={h} tone={tone.world} strong={k % 2 === 0}>{k + 1}</Bar><Bar x={x(gpu[0])} y={y + 34} w={x(gpu[1]) - x(gpu[0]) - 1.5} h={h} tone={tone.view} strong={k % 2 === 0}>{k + 1}</Bar></g>)}{marks.map(at => <Line key={at} from={[x(at), y - 5]} to={[x(at), y + 64]} tone={tone.good} dash="4 3" />)}</g>;
}

const slow = equal(6, 14, 4); const faster = equal(3, 14, 4);
function MissedTrack() {
  const x = value => 52 + value * 5.3;
  return <>
    <Head y={18}>World 6 ms, drawing 14 ms</Head><Stages runs={slow} x={x} y={30} /><Head y={114}>World made twice as fast: 3 ms</Head><Stages runs={faster} x={x} y={126} />
    <Scale at={x} from={0} to={64} y={194} ticks={[0, 20, 40, 60]} format={value => value + ' ms'} /><Text x={8} y={240} anchor="start">A picture still leaves the GPU every 14 ms.</Text>
  </>;
}

const minute = Array.from({ length: 40 }, (_, k) => k === 26 ? 52 : 11 + (k * 7 % 5) * 0.9);
const mean = minute.reduce((sum, value) => sum + value, 0) / minute.length;
function LongFrame() {
  return <FigurePlot x={48} y={36} w={332} h={120} xDomain={[0, 40]} yDomain={[0, 60]} yTicks={[0, 20, 40, 60]} yLabel="Time for one picture (ms)">
    {(px, py) => <>{minute.map((value, k) => <rect key={k} x={px(k) + 1} y={py(value)} width={px(1) - px(0) - 2} height={py(0) - py(value)} fill={value > 16.7 ? tone.bad : tone.world} fillOpacity=".55" />)}<path d={`M${px(0)} ${py(16.7)}L${px(40)} ${py(16.7)}`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="5 4" /><Text x={px(0.5)} y={py(20.5)} anchor="start">16.7 ms at 60 Hz</Text><Text x={px(25.5)} y={py(48)} anchor="end" tone={tone.bad}>this one is seen as a jump</Text><Text x={48} y={180} anchor="start">Average of these 40 pictures: {mean.toFixed(1)} ms</Text></>}
  </FigurePlot>;
}

const steady = equal(6, 10, 4); const cost = frameCost(6, 10);
function OverlapStages() {
  const x = value => 52 + value * 7;
  return <>
    <Head y={18}>CPU 6 ms, GPU 10 ms</Head><Stages runs={steady} x={x} y={48} marks={steady.map(({ gpu }) => gpu[1])} />
    <Span x1={x(steady[1].gpu[1])} x2={x(steady[2].gpu[1])} y={34} tone={tone.good} label={cost.idealPeriod + ' ms apart'} /><Span x1={x(0)} x2={x(cost.serial)} y={122} tone={tone.ask} label={`picture 1 took ${cost.serial} ms in all`} below /><Line from={[x(steady[1].cpu[1]), 77]} to={[x(steady[1].gpu[0]) - 1, 77]} tone={tone.stock} width={6} /><Text x={x(24)} y={127} anchor="start" tone={tone.stock}>picture 2 waits 4 ms</Text>
    <Scale at={x} from={0} to={46} y={160} ticks={[0, 10, 20, 30, 40]} format={value => value + ' ms'} />
  </>;
}

function FourSamples() {
  const samples = [12, 12, 12, 24];
  return <FigurePlot x={48} y={36} w={190} h={124} xDomain={[0, 4]} yDomain={[0, 30]} xTicks={[]} yTicks={[0, 10, 20, 30]} yLabel="Time (ms)">
    {(px, py) => <>{samples.map((value, k) => <g key={k}><rect x={px(k) + 8} y={py(value)} width={px(1) - px(0) - 16} height={py(0) - py(value)} fill={value > 16.67 ? tone.bad : tone.world} fillOpacity=".5" stroke={value > 16.67 ? tone.bad : tone.world} strokeWidth="1.6" /><Text x={px(k + 0.5)} y={182}>{value}</Text></g>)}<path d={`M${px(0)} ${py(1000 / 60)}L${px(4)} ${py(1000 / 60)}`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="5 4" /><path d={`M${px(0)} ${py(15)}L${px(4)} ${py(15)}`} stroke={tone.good} strokeWidth="2.2" />
      <Text x={248} y={py(1000 / 60) - 3} anchor="start">limit: 16.67 ms</Text><Text x={248} y={py(15) + 15} anchor="start" tone={tone.good}>average: 15 ms</Text><Text x={248} y={py(24) + 5} anchor="start" tone={tone.bad}>too late</Text></>}
  </FigurePlot>;
}

function SubmitDone() {
  const x = value => 62 + value * 22;
  return <>
    <Text x={54} y={47} anchor="end">CPU</Text><Text x={54} y={87} anchor="end">GPU</Text><Bar x={x(0)} y={30} w={x(1) - x(0)} h={26} strong /><Bar x={x(1)} y={70} w={x(12) - x(1)} h={26} tone={tone.view} strong>draws the scene: 11 ms</Bar><Ray from={[x(1), 57]} to={[x(1), 69]} tone={c.axis} />
    <Span x1={x(0)} x2={x(1)} y={20} tone={tone.bad} /><Text x={x(1) + 8} y={25} anchor="start" tone={tone.bad}>a CPU clock around the call says 1 ms</Text><Span x1={x(0)} x2={x(12)} y={112} tone={tone.good} label="the picture is ready after 12 ms" below /><Scale at={x} from={0} to={14} y={150} ticks={[0, 4, 8, 12]} format={value => value + ' ms'} />
  </>;
}

const [spread, crowd] = [field(64, 0, 5), field(64, 1, 5)];
export const bucketCounts = [spread, crowd].map(points => gridPairs(points, 10).candidates);
function BucketCrowd() {
  const s = 1.95; const map = (x0, points, colour, name, count) => <g><Head x={x0} y={18}>{name}</Head>{Array.from({ length: 64 }, (_, k) => { const inside = points.filter(([a, b]) => Math.floor(a / 10) === k % 8 && Math.floor(b / 10) === Math.floor(k / 8)).length; return <rect key={k} x={x0 + k % 8 * 10 * s} y={28 + Math.floor(k / 8) * 10 * s} width={10 * s} height={10 * s} fill={colour} fillOpacity={Math.min(0.5, inside * 0.08)} stroke={c.grid} />; })}{points.map(([a, b], k) => <circle key={k} cx={x0 + a * s} cy={28 + b * s} r="2.6" fill={colour} />)}<Text x={x0} y={206} anchor="start" tone={colour}>{count.toLocaleString('en-GB')} pairs to check</Text></g>;
  return <>{map(18, spread, tone.good, 'Spread out', bucketCounts[0])}{map(218, crowd, tone.bad, 'All at one reed bed', bucketCounts[1])}<Text x={8} y={232} anchor="start">64 workers on 80 m × 80 m. Without a grid: 2,016 pairs.</Text></>;
}

function PoolSlots() {
  const slot = (x, y, kind, k) => <g key={k}><rect x={x} y={y} width="38" height="38" rx="3" fill={kind === 'live' ? tone.good : tone.rest} fillOpacity={kind === 'live' ? 0.2 : 0.05} stroke={kind === 'live' ? tone.good : c.axis} strokeWidth="1.8" strokeDasharray={kind === 'free' ? '4 3' : undefined} />{kind === 'live' && <path d={`M${x + 19} ${y + 8}q9 9 0 22q-9 -13 0 -22`} fill={tone.good} fillOpacity=".5" stroke={tone.good} strokeWidth="1.5" />}</g>;
  const before = ['live', 'live', 'free', 'live', 'free', 'free']; const after = ['live', 'live', 'live', 'live', 'free', 'free'];
  return <>
    <Head y={18}>Pool of six places for fluff</Head>{before.map((kind, k) => slot(14 + k * 44, 30, kind, k))}<Text x={290} y={54} anchor="start">3 in the air</Text>
    <Ray from={[121, 72]} to={[121, 98]} tone={tone.good} /><Text x={134} y={90} anchor="start" tone={tone.good}>next one takes the first free place</Text>{after.map((kind, k) => slot(14 + k * 44, 102, kind, k))}<Text x={290} y={126} anchor="start">4 in the air</Text><Text x={8} y={166} anchor="start">No new memory is asked for, and none is thrown away.</Text>
  </>;
}

function JobLanes() {
  const x = value => 82 + value * 28;
  return <>
    {[['core 1', [[0, 3, 'plan 0 to 9', tone.world], [4, 6, 'merge', tone.good], [6, 9, 'move', tone.world]]], ['core 2', [[0, 4, 'plan 10 to 19', tone.world]]], ['core 3', [[0, 2.5, 'draw list', tone.view]]]].map(([name, jobs], row) => <g key={name}><Text x={74} y={34 + row * 38} anchor="end">{name}</Text><Line from={[x(0), 42 + row * 38]} to={[x(10), 42 + row * 38]} tone={c.grid} />{jobs.map(([from, to, label, colour]) => <Bar key={label} x={x(from)} y={16 + row * 38} w={x(to) - x(from) - 2} h={26} tone={colour} strong>{label}</Bar>)}</g>)}
    <Line from={[x(4) - 1, 10]} to={[x(4) - 1, 126]} tone={tone.good} dash="4 3" /><Text x={x(4) + 8} y={78} anchor="start" tone={tone.good}>all plans are ready</Text><Text x={x(4) + 8} y={112} anchor="start">only now may stock change</Text><Ray from={[x(0), 134]} to={[x(10), 134]} tone={c.axis} /><Text x={x(5)} y={154} tone={c.muted}>time</Text>
  </>;
}

function MergeOrder() {
  const line = (y, order, result, colour, name) => <g><Head y={y - 18}>{name}</Head>{order.map((id, k) => <g key={id}><circle cx={30 + k * 56} cy={y + 8} r="15" fill={c.plot} stroke={tone.world} strokeWidth="2.2" /><Text x={30 + k * 56} y={y + 13}>{id}</Text></g>)}<Ray from={[108, y + 8]} to={[164, y + 8]} tone={c.axis} /><Bundle x={186} y={y + 8} /><Text x={210} y={y + 13} anchor="start" tone={colour}>{result}</Text></g>;
  return <>{line(38, [1, 0], 'goes to 1 today, to 0 tomorrow', tone.bad, 'Whoever finishes first')}{line(108, [0, 1], 'always goes to worker 0', tone.good, 'Sorted by worker number')}<Text x={8} y={156} anchor="start">Two workers ask for the last bundle.</Text></>;
}

export const swapRun = streamWorld({ ahead: 6, load: 2, order: 'swap' });
export const firstRun = streamWorld({ ahead: 6, load: 2, order: 'first' });
const highest = run => Math.max(...run.map(item => item.memory));
function LoadingPeak() {
  const step = run => run.slice(4, 25); const [a, b] = [step(swapRun), step(firstRun)];
  const line = (run, px, py) => run.map((item, k) => `${k ? 'H' + px(item.time).toFixed(1) + 'V' : 'M' + px(item.time).toFixed(1) + ' '}${py(item.memory).toFixed(1)}`).join('');
  return <FigurePlot x={48} y={36} w={272} h={124} xDomain={[2, 12]} yDomain={[40, 80]} xTicks={[2, 4, 6, 8, 10, 12]} yTicks={[40, 50, 60, 70, 80]} yLabel="Memory in use (MiB)" xLabel="Time (s)">
    {(px, py) => <><path d={line(a, px, py)} fill="none" stroke={tone.bad} strokeWidth="2.6" /><path d={line(b, px, py)} fill="none" stroke={tone.good} strokeWidth="3" /><path d={`M${px(2)} ${py(64)}L${px(12)} ${py(64)}`} stroke={c.ink} strokeWidth="2" strokeDasharray="6 5" /><Text x={px(12) + 7} y={py(64) + 4.5} anchor="start">limit: 64</Text><Text x={px(2.2)} y={py(74)} anchor="start" tone={tone.bad}>load, then drop the old: {highest(swapRun)}</Text><Text x={px(2.2)} y={py(46)} anchor="start" tone={tone.good}>drop the old first: {highest(firstRun)}</Text></>}
  </FigurePlot>;
}

function LoadAhead() {
  const x = value => 14 + value * 46.5; const state = ['gone', 'kept', 'kept', 'kept', 'kept', 'coming', 'far', 'far'];
  return <>
    {state.map((kind, k) => { const colour = kind === 'kept' ? tone.good : kind === 'coming' ? tone.ask : tone.rest; return <g key={k}><rect x={x(k)} y={62} width="44" height="44" fill={colour} fillOpacity={kind === 'kept' ? 0.25 : kind === 'coming' ? 0.15 : 0.03} stroke={colour} strokeWidth="1.8" strokeDasharray={kind === 'kept' ? undefined : '4 3'} />{kind === 'kept' && <Reeds x={x(k) + 22} ground={104} count={3} height={20} />}</g>; })}
    <Worker x={x(2) + 22} ground={62} /><Ray from={[x(2) + 42, 34]} to={[x(3) + 40, 34]} tone={tone.world} width={3} /><Text x={x(0)} y={126} anchor="start" tone={c.muted}>dropped</Text><Text x={x(3)} y={126} tone={tone.good}>in memory</Text><Text x={x(5) + 22} y={126} tone={tone.ask}>loading</Text><Text x={x(7)} y={126} tone={c.muted}>not asked</Text>
    <Text x={8} y={158} anchor="start">The next part is asked for before the worker needs it.</Text>
  </>;
}

function FenceEvict() {
  const x = value => 104 + value * 26;
  return <>
    <Text x={96} y={32} anchor="end">CPU needs it</Text><Bar x={x(0)} y={16} w={x(3) - x(0)} h={24} strong>uses</Bar><Text x={96} y={70} anchor="end">GPU draws it</Text><Bar x={x(2)} y={54} w={x(7) - x(2)} h={24} tone={tone.view} strong>still reading</Bar><Text x={96} y={108} anchor="end">reed picture</Text><Bar x={x(0)} y={92} w={x(7.3) - x(0)} h={24} tone={tone.stock} /><Text x={x(5.1)} y={109}>stays in memory</Text>
    <Line from={[x(3), 10]} to={[x(3), 124]} tone={tone.bad} dash="4 3" /><Text x={x(3) + 6} y={30} anchor="start" tone={tone.bad}>too early to drop it</Text><Line from={[x(7.3), 50]} to={[x(7.3), 124]} tone={tone.good} width={3} /><Text x={x(7.3) + 6} y={90} anchor="start" tone={tone.good}>“done”: drop</Text><Ray from={[x(0), 134]} to={[x(11), 134]} tone={c.axis} /><Text x={x(5)} y={154} tone={c.muted}>time</Text>
  </>;
}

const long = [0, 20, 40, 60, 80, 100, 120].map(ticks => { const { state } = advanceColony(createColony(7), ticks); return { ticks, patches: state.terrain.reduce((sum, tile) => sum + tile.stock, 0), carried: state.agents.reduce((sum, agent) => sum + agent.cargo, 0), stored: state.stored }; });
function StockOverTime() {
  return <FigurePlot x={44} y={34} w={226} h={126} xDomain={[-10, 130]} yDomain={[0, 60]} xTicks={[0, 40, 80, 120]} yTicks={[0, 20, 40, 60]} yLabel="Bundles" xLabel="Tick">
    {(px, py) => <>{long.map(({ ticks, patches, carried, stored }) => <g key={ticks}><rect x={px(ticks) - 12} y={py(patches)} width="24" height={py(0) - py(patches)} fill={tone.good} fillOpacity=".35" stroke={tone.good} /><rect x={px(ticks) - 12} y={py(patches + carried)} width="24" height={Math.max(0.01, py(0) - py(carried))} fill={tone.world} stroke={tone.world} /><rect x={px(ticks) - 12} y={py(57)} width="24" height={Math.max(0.01, py(0) - py(stored))} fill={tone.stock} fillOpacity=".4" stroke={tone.stock} /></g>)}
      <Text x={282} y={54} anchor="start">always 57</Text><Text x={282} y={86} anchor="start" tone={tone.stock}>in the depot</Text><Text x={282} y={108} anchor="start" tone={tone.world}>carried</Text><Text x={282} y={130} anchor="start" tone={tone.good}>on the patches</Text></>}
  </FigurePlot>;
}

const visit = cell => Array.from({ length: 6 }).reduce(run => [...run, stepColony(run.at(-1)).state], [enqueueVisit(createColony(7), { type: 'visit', tick: 1, sequence: 0, agent: 0, cell })]).map(state => state.agents[0]);
export const [visitA, visitB] = [visit(25), visit(23)];
function FirstDifference() {
  const x = tick => 70 + tick * 50;
  const row = (y, name, run) => <g><Text x={8} y={y + 5} anchor="start">{name}</Text>{run.map(({ cell, cargo }, tick) => { const same = visitA[tick].cell === visitB[tick].cell && visitA[tick].cargo === visitB[tick].cargo; return <g key={tick}><circle cx={x(tick)} cy={y} r="16" fill={same ? tone.world : tone.bad} fillOpacity=".14" stroke={same ? tone.world : tone.bad} strokeWidth="2" /><Text x={x(tick)} y={y + 5}>{cell}</Text>{cargo > 0 && <Bundle x={x(tick) + 14} y={y - 14} scale={0.65} />}</g>; })}</g>;
  return <>
    {row(44, 'to 25', visitA)}{row(100, 'to 23', visitB)}{[0, 1, 2, 3, 4, 5, 6].map(tick => <Text key={tick} x={x(tick)} y={140} tone={c.muted}>{tick}</Text>)}<Text x={8} y={140} anchor="start" tone={c.muted}>tick</Text><Ray from={[x(1), 178]} to={[x(1), 148]} tone={tone.bad} /><Text x={x(1) + 10} y={174} anchor="start" tone={tone.bad}>first difference: look here</Text>
  </>;
}

function Bisect() {
  const x = tick => 26 + tick * 5.6; const probes = [32, 48, 40, 44, 42, 41]; const bad = 42;
  return <>
    <Head y={18}>Which of 64 ticks went wrong first?</Head>{probes.reduce((list, at) => { const [low, high] = list.at(-1).next; return [...list, { at, low, high, next: at >= bad ? [low, at] : [at, high] }]; }, [{ next: [0, 64] }]).slice(1).map(({ at, low, high }, row) => { const y = 44 + row * 24; const wrong = at >= bad; return <g key={at}><Line from={[x(low), y]} to={[x(high), y]} tone={tone.rest} width={5} />{wrong ? <Cross x={x(at)} y={y} /> : <Tick x={x(at)} y={y} />}</g>; })}
    <Scale at={x} from={0} to={64} y={186} ticks={[0, 16, 32, 48, 64]} /><Text x={8} y={230} anchor="start" tone={tone.bad}>Six looks find it: tick 42, because 41 is still right.</Text>
  </>;
}

function ExtraBundle() {
  const row = (y, name, patch, carried, stored) => { const total = patch + carried + stored; const colour = total === 12 ? tone.good : tone.bad; let at = 0; return <g><Text x={8} y={y + 5} anchor="start">{name}</Text>{[[patch, tone.good], [carried, tone.world], [stored, tone.stock]].flatMap(([count, hue]) => Array.from({ length: count }, () => { at += 1; return <Bundle key={at} x={62 + at * 20} y={y} tone={hue} scale={0.85} />; }))}<Text x={372} y={y + 5} tone={colour}>{total}</Text></g>; };
  return <>
    {row(40, 'tick 6', 5, 2, 5)}{row(82, 'tick 7', 5, 2, 6)}<Text x={132} y={16} tone={tone.good}>on patches</Text><Text x={214} y={16} tone={tone.world}>carried</Text><Text x={284} y={16} tone={tone.stock}>stored</Text>
    <Text x={8} y={124} anchor="start">The depot counted a bundle, and the worker still holds it.</Text>
  </>;
}

function LayoutPicture() {
  return <>
    {[['test run', 66, tone.rest], ['phone', 200, tone.view], ['desktop', 334, tone.view]].map(([name, x, colour], k) => <g key={name}>{k === 0 ? <><path d={`M${x - 34} 20H${x + 34}V66H${x - 34}Z`} fill={c.plot} stroke={colour} strokeWidth="2.2" /><path d={`M${x - 26} 34h26M${x - 26} 44h40M${x - 26} 54h18`} stroke={colour} strokeWidth="2.4" /></> : k === 1 ? <Screen x={x - 21} y={12} w={42} h={62}><Worker x={21} ground={50} scale={0.8} /></Screen> : <Screen x={x - 50} y={14} w={100} h={56}><path d="M4 42H96V52H4Z" fill={tone.good} fillOpacity=".25" /><Reeds x={76} ground={46} count={4} height={26} /><Worker x={32} ground={46} scale={0.9} loaded /></Screen>}<Text x={x} y={94}>{name}</Text><Ray from={[x - 9, 104]} to={[x - 9, 146]} tone={tone.ask} /><Ray from={[x + 9, 146]} to={[x + 9, 104]} tone={tone.world} /><Text x={x - 16} y={130} anchor="end" tone={tone.ask}>orders</Text><Text x={x + 16} y={130} anchor="start" tone={tone.world}>state</Text></g>)}
    <rect x="30" y="148" width="340" height="38" rx="5" fill={tone.world} fillOpacity=".16" stroke={tone.world} strokeWidth="2.2" /><Text x={200} y={172} size={14}>the same world rules and the same 100 ms tick</Text>
  </>;
}

const left = Math.fround(Math.fround(1e8 + 1) - 1e8); const right = 1e8 - 1e8 + 1;
export const orderSums = [left, right];
function OrderOfAdding() {
  const row = (y, terms, result, colour) => <g>{terms.map((term, k) => <g key={k}><rect x={8 + k * 100} y={y} width="96" height="30" rx="4" fill={tone.world} fillOpacity=".12" stroke={tone.world} strokeWidth="1.6" /><Text x={56 + k * 100} y={y + 20}>{term}</Text></g>)}<Ray from={[310, y + 15]} to={[340, y + 15]} tone={c.axis} /><Text x={356} y={y + 21} size={17} tone={colour}>{result}</Text></g>;
  return <><Head y={18}>32-bit numbers, added from left to right</Head>{row(30, ['100,000,000', '+ 1', '− 100,000,000'], left, tone.bad)}{row(84, ['100,000,000', '− 100,000,000', '+ 1'], right, tone.good)}<Text x={8} y={142} anchor="start">The same three numbers. Next to 100 million a 32-bit</Text><Text x={8} y={160} anchor="start">number cannot hold the 1.</Text></>;
}

const world = advanceColony(enqueueVisit(createColony(7), { type: 'visit', tick: 1, sequence: 0, agent: 0, cell: 25 }), 3).state;
function ColonyMap() {
  // The tiles within two steps of the depot, large enough to show who carries a bundle.
  const map = { x: -59, y: 0, r: 22 }; const shown = world.terrain.flatMap((_, cell) => hexDistance(depot, cell) <= 2 ? [cell] : []);
  return <>
    <HexTiles terrain={world.terrain} {...map} only={shown} /><HexPath cells={[24, 25]} map={map} tone={tone.ask} shift={[0, 11]} />
    {world.agents.map(agent => { const [x, y] = hexCentre(agent.cell, map); const sharing = world.agents.filter(other => other.cell === agent.cell); return <Pawn key={agent.id} x={x + (sharing.indexOf(agent) - (sharing.length - 1) / 2) * 17} y={y - 6} id={agent.id} r={7.5} filled={agent.cargo > 0} />; })}
    <Text x={250} y={52} anchor="start">Tick 3, 0.3 s</Text><Text x={250} y={80} anchor="start">0 stored</Text><Text x={250} y={98} anchor="start" tone={tone.stock}>{world.agents.reduce((sum, agent) => sum + agent.cargo, 0)} carried</Text><Text x={250} y={116} anchor="start">{world.terrain.reduce((sum, tile) => sum + tile.stock, 0)} on patches</Text><Text x={8} y={222} anchor="start" tone={tone.ask}>Arrow: worker 0 was sent to tile 25.</Text>
  </>;
}

function MeanAndSlowest() {
  const ticks = Array.from({ length: 60 }, (_, k) => k === 37 ? 1.6 : 0.24 + (k * 13 % 7) * 0.02); const average = ticks.reduce((sum, value) => sum + value, 0) / ticks.length;
  return <FigurePlot x={48} y={36} w={330} h={116} xDomain={[0, 60]} yDomain={[0, 2]} xTicks={[0, 20, 40, 60]} yTicks={[0, 1, 2]} yLabel="Time for one tick (ms)" xLabel="Tick">
    {(px, py) => <>{ticks.map((value, k) => <rect key={k} x={px(k) + 0.6} y={py(value)} width={px(1) - px(0) - 1.2} height={py(0) - py(value)} fill={value > 1 ? tone.bad : tone.world} fillOpacity=".6" />)}<path d={`M${px(0)} ${py(1)}L${px(60)} ${py(1)}`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="5 4" /><Text x={px(1)} y={py(1.12)} anchor="start">goal for the average: 1 ms</Text><Text x={px(1)} y={py(0.56)} anchor="start" tone={tone.good}>average {average.toFixed(2)} ms</Text><Text x={px(39)} y={py(1.5)} anchor="start" tone={tone.bad}>one tick of 1.6 ms</Text></>}
  </FigurePlot>;
}

export default {
  'find-the-slow-stage': [250, MissedTrack],
  'one-long-frame': [190, LongFrame],
  'measure-a-frame': [190, OverlapStages],
  'four-samples': [192, FourSamples],
  'submit-is-not-done': [180, SubmitDone],
  'queries-jobs-and-locality': [242, BucketCrowd],
  'pool-slots': [176, PoolSlots],
  'job-lanes': [162, JobLanes],
  'merge-order': [166, MergeOrder],
  'memory-and-streaming': [208, LoadingPeak],
  'load-ahead': [168, LoadAhead],
  'fence-evict': [162, FenceEvict],
  'what-would-prove-it-works': [208, StockOverTime],
  'first-difference': [186, FirstDifference],
  'headless-evidence': [240, Bisect],
  'extra-bundle': [134, ExtraBundle],
  'portable-engine-boundaries': [196, LayoutPicture],
  'order-of-adding': [170, OrderOfAdding],
  'ship-the-colony': [232, ColonyMap],
  'mean-and-slowest': [200, MeanAndSlowest],
};
