import React from 'react';
import { Arrow, Block, c, Curve, Dots, FigurePlot, Guide, Line, Mark, Note, samples } from '../../../components/lab/ModelParts.jsx';
import { placeJob, waveError } from '../labs/models.js';
import { Slot, Store, teamTone, tone } from './parts.jsx';

const ranks = [[1, 64], [4, 18], [16, 6], [64, 4]];
function FixedGridTimes() {
  const log = Math.log2;
  return <FigurePlot x={52} y={34} w={328} h={156} xDomain={[-0.3, 6.4]} yDomain={[-0.3, 6.6]} xTicks={[[0, '1'], [2, '4'], [4, '16'], [6, '64']]} yTicks={[[0, '1'], [2, '4'], [4, '16'], [6, '64']]} xLabel="Ranks, each tick four times the last" yLabel="Seconds, each tick four times the last">{(px, py) => <><Curve points={[[0, 6], [6, 0]]} px={px} py={py} tone={tone.truth} dash="7 4" /><Curve points={ranks.map(([p, t]) => [log(p), log(t)])} px={px} py={py} tone={tone.made} width={2.8} /><Dots points={ranks.map(([p, t]) => [px(log(p)), py(log(t))])} color={tone.made} />{ranks.slice(1).map(([p, t]) => <Mark key={p} x={px(log(p)) + 4} y={py(log(t)) - 11}>{`${t} s`}</Mark>)}<Mark x={px(0) + 12} y={py(6) + 2} anchor="start">64 s</Mark><Mark x={px(3.2)} y={py(1)} anchor="end" color={tone.truth}>ideal, dashed</Mark></>}</FigurePlot>;
}

function ShareOrGrow() {
  const grid = (x, y, cells, size) => <g>{Array.from({ length: cells * cells }, (_, k) => <rect key={k} x={x + (k % cells) * size} y={y + Math.floor(k / cells) * size} width={size - 2} height={size - 2} fill={teamTone[k % 8]} fillOpacity=".3" stroke={teamTone[k % 8]} strokeWidth="1.8" />)}</g>;
  return <><Mark x={96} y={20}>strong: same field</Mark><Mark x={294} y={20}>weak: field grows</Mark>{grid(18, 58, 1, 60)}<Arrow x1={82} y1={88} x2={108} y2={88} />{grid(114, 58, 2, 30)}{grid(218, 62, 1, 48)}<Arrow x1={270} y1={86} x2={286} y2={86} />{grid(292, 38, 2, 48)}<Mark x={96} y={162}>each rank has less to do</Mark><Mark x={294} y={162}>each rank does as much</Mark><Note x={200} y={184}>One square: the cells that one rank owns</Note></>;
}

function WhatIsLeft() {
  const x = seconds => 88 + seconds * 46;
  const row = (y, name, parts) => { let from = 0; return <g><Mark x={78} y={y + 18} anchor="end">{name}</Mark>{parts.map(([seconds, color, dash]) => { const start = from; from += seconds; return <Block key={start} x={x(start)} y={y} w={seconds * 46} h={26} color={color} dash={dash} rx={0} />; })}<Mark x={x(from) + 8} y={y + 18} anchor="start">{`${from} s`}</Mark></g>; };
  return <>{row(32, '16 ranks', [[5.2, tone.made], [0.8, tone.wait, '4 3']])}{row(80, '64 ranks', [[1.7, tone.made], [2.3, tone.wait, '4 3']])}<Mark x={x(2.6)} y={50}>computing 5.2 s</Mark><Mark x={x(0.85)} y={98}>1.7 s</Mark><Mark x={x(2.85)} y={98}>waiting 2.3 s</Mark><Line d={`M${x(0)} 118H${x(6.4)}`} width={1.5} />{[0, 2, 4, 6].map(value => <Mark key={value} x={x(value)} y={138} color={c.muted} mono>{value}</Mark>)}<Note x={220} y={160}>Seconds, invented for this example</Note></>;
}

function TrafficForOneElement() {
  const x = k => 92 + k * 78;
  return <><Store x={20} y={118} w={360} h={38}>main memory</Store><rect x="20" y="30" width="360" height="42" rx="6" fill={c.plot} stroke={tone.made} strokeWidth="2.2" /><Mark x={200} y={56}>processor: one × and one +, 2 operations</Mark>{[['read x', tone.read, true], ['read y', tone.read, true], ['write y', tone.made, false]].map(([text, color, up], k) => <g key={text}><Arrow x1={x(k)} y1={up ? 115 : 75} x2={x(k)} y2={up ? 76 : 114} color={color} width={5} /><Mark x={x(k) + 10} y={91} anchor="start">{text}</Mark><Mark x={x(k) + 10} y={109} anchor="start">8 bytes</Mark></g>)}<Note x={200} y={178}>2 operations for 24 bytes: 0.083 for each byte</Note></>;
}

const decades = [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100']];
function TheRoof() {
  const points = [['vector update', -1.08, Math.log10(6.67), tone.fault, 1], ['sparse product', Math.log10(0.16), Math.log10(8), tone.read, 1], ['dense product', Math.log10(50), Math.log10(800), tone.made, -1]];
  return <FigurePlot x={52} y={34} w={328} h={166} xDomain={[-2, 2.1]} yDomain={[-0.25, 3.5]} xTicks={decades} yTicks={[[0, '1'], [1, '10'], [2, '100'], [3, '1000']]} xLabel="Operations for each byte moved" yLabel="Speed (GFLOP/s)">{(px, py) => <><Curve points={[[-2, 0], [1, 3], [2.1, 3]]} px={px} py={py} tone={tone.truth} width={3} /><Guide d={`M${px(1)} ${py(3)}V${py(-0.25)}`} color={tone.truth} /><Mark x={px(1) + 8} y={py(0.3)} anchor="start" color={tone.truth}>ridge at 10</Mark>{points.map(([name, x, y, color, side], k) => <g key={name}><Dots points={[[px(x), py(y)]]} color={color} r={5} /><Mark x={px(x) + 10} y={py(y) + (k === 0 ? 20 : k === 1 ? 5 : 22)} anchor={side > 0 ? 'start' : 'end'} color={color}>{name}</Mark></g>)}<Mark x={px(-0.75)} y={py(1.9)} anchor="end" color={tone.truth}>memory limit</Mark><Mark x={px(1.5)} y={py(3) - 9} color={tone.truth}>compute limit</Mark></>}</FigurePlot>;
}

function PipeAndWorkers() {
  const panels = [[100, 2, 6, tone.fault], [300, 6, 1, tone.made]];
  return <><Mark x={100} y={20}>starved for data</Mark><Mark x={300} y={20}>busy all the time</Mark>{panels.map(([x, busy, bytes, color]) => <g key={x}><Store x={x - 60} y={124} w={120} h={32}>memory</Store><rect x={x - 9} y="82" width="18" height="42" fill={tone.store} fillOpacity=".4" stroke={tone.store} strokeWidth="1.8" />{Array.from({ length: 6 }, (_, k) => <rect key={k} x={x - 62 + k * 21} y="42" width="18" height="34" rx="3" fill={k < busy ? color : c.plot} fillOpacity={k < busy ? 0.45 : 1} stroke={k < busy ? color : tone.wait} strokeWidth="1.8" strokeDasharray={k < busy ? undefined : '3 3'} />)}<Mark x={x} y={182}>bytes for one operation</Mark>{Array.from({ length: bytes }, (_, k) => <rect key={k} x={x - bytes * 9 + k * 18 + 1} y="192" width="16" height="16" fill={tone.store} fillOpacity=".4" stroke={tone.store} strokeWidth="1.8" />)}</g>)}<Mark x={200} y={108}>same speed</Mark><Note x={200} y={232}>Top row: arithmetic units. Dashed: idle.</Note></>;
}

function MapOrHistory() {
  const frame = (x, y, marked, all, key) => <g key={key}>{Array.from({ length: 9 }, (_, k) => <rect key={k} x={x + (k % 3) * 24} y={y + Math.floor(k / 3) * 24} width="22" height="22" fill={all || k === marked ? tone.read : c.plot} fillOpacity={all || k === marked ? 0.35 : 1} stroke={all || k === marked ? tone.read : tone.frame} strokeWidth="1.6" />)}</g>;
  return <><Mark x={12} y={20} anchor="start">One map: every chunk of one frame</Mark>{[0, 1, 2, 3].map(k => frame(22 + k * 94, 30, -1, k === 0, 'm' + k))}<Mark x={12} y={128} anchor="start">One place over time: one chunk of every frame</Mark>{[0, 1, 2, 3].map(k => <g key={k}>{frame(22 + k * 94, 138, 4, false, 'h' + k)}<circle cx={22 + k * 94 + 35} cy={173} r="3" fill={tone.fault} /></g>)}{[0, 1, 2, 3].map(k => <Mark key={k} x={57 + k * 94} y={228} color={c.muted}>{`time ${k}`}</Mark>)}</>;
}

function OneCellWanted() {
  return <><Mark x={104} y={20}>one chunk, 64 × 64</Mark><rect x="30" y="32" width="148" height="148" fill={tone.wait} fillOpacity=".2" stroke={tone.wait} strokeWidth="2" />{Array.from({ length: 15 }, (_, k) => <Line key={k} d={`M${30 + (k + 1) * 9.25} 32v148M30 ${32 + (k + 1) * 9.25}h148`} width={0.5} />)}<rect x="102" y="104" width="4" height="4" fill={tone.fault} /><Guide d="M108 106L206 86" color={tone.fault} /><Mark x={212} y={80} anchor="start" color={tone.fault}>wanted: one value,</Mark><Mark x={212} y={97} anchor="start" color={tone.fault}>4 bytes</Mark><Mark x={212} y={134} anchor="start" color={tone.wait}>read and unpacked:</Mark><Mark x={212} y={151} anchor="start" color={tone.wait}>16,384 bytes</Mark><Note x={200} y={202}>4,096 times as much. Each small square is 4 × 4 values.</Note></>;
}

function TwoWritersOneChunk() {
  const panel = (x, title, shared) => <g><Mark x={x} y={20}>{title}</Mark>{[0, 1].map(k => <g key={k}><Slot x={x - 72 + k * 82} y={34} w={62} color={teamTone[k]}>{`rank ${k}`}</Slot><Arrow x1={x - 41 + k * 82} y1={66} x2={shared ? x - 12 + k * 24 : x - 41 + k * 82} y2={98} color={shared ? tone.fault : teamTone[k]} /></g>)}{shared ? <g><rect x={x - 46} y="102" width="92" height="44" rx="4" fill={c.plot} stroke={tone.fault} strokeWidth="2.4" strokeDasharray="5 3" /><Line d={`M${x - 46} 124h92`} width={1.3} /></g> : [0, 1].map(k => <rect key={k} x={x - 76 + k * 82} y="102" width="70" height="44" rx="4" fill={teamTone[k]} fillOpacity=".25" stroke={teamTone[k]} strokeWidth="2.2" />)}<Mark x={x} y={168} color={shared ? tone.fault : tone.made}>{shared ? 'one write is lost' : 'both are kept'}</Mark></g>;
  return <>{panel(100, 'one chunk, two writers', true)}{panel(300, 'one chunk each', false)}<Guide d="M200 30V170" /></>;
}

function TwoNodes() {
  const { owner } = placeJob({ nodes: 2, tasks: 2, cpus: 4, threads: 4 });
  return <>{[14, 210].map((x, node) => <g key={x}><rect x={x} y="32" width="176" height="126" rx="8" fill="none" stroke={tone.frame} strokeWidth="2.2" /><Mark x={x + 88} y={20}>{`node ${node}`}</Mark>{owner.map((task, k) => <Slot key={k} x={x + 10 + (k % 4) * 40} y={44 + Math.floor(k / 4) * 54} w={36} h={26} color={teamTone[node * 2 + task]}>{k % 4}</Slot>)}{[0, 1].map(task => <Mark key={task} x={x + 88} y={86 + task * 54} color={teamTone[node * 2 + task]}>{`rank ${node * 2 + task}`}</Mark>)}</g>)}<Line d="M190 96H210" color={tone.wait} width={4} /><Mark x={200} y={178}>network</Mark><Note x={200} y={200}>Each box is a core with one thread. Four threads to a rank.</Note></>;
}

function TooManyWorkers() {
  const panel = (x, title, threads, text, color) => { const { load } = placeJob({ nodes: 1, tasks: 2, cpus: 4, threads }); return <g><Mark x={x + 80} y={20}>{title}</Mark>{load.map((count, k) => <g key={k}><rect x={x + k * 21} y="96" width="18" height="24" rx="3" fill={c.plot} stroke={tone.frame} strokeWidth="1.8" />{Array.from({ length: count }, (_, n) => <circle key={n} cx={x + 9 + k * 21} cy={86 - n * 17} r="6.5" fill={teamTone[k < 4 ? 0 : 1]} fillOpacity=".5" stroke={teamTone[k < 4 ? 0 : 1]} strokeWidth="1.8" />)}</g>)}<Mark x={x + 82} y={142} color={color}>{text}</Mark></g>; };
  return <>{panel(18, '4 threads to a rank', 4, 'one for each core', tone.made)}{panel(216, '8 threads to a rank', 8, 'two take turns', tone.fault)}<Note x={200} y={166}>Boxes: eight cores. Circles: threads.</Note></>;
}

function FourTimesSmaller() {
  const points = [[1, 0.016], [0.5, 0.004], [0.25, 0.001]].map(([h, e]) => [Math.log2(h), Math.log2(e / 0.001)]);
  return <FigurePlot x={58} y={34} w={300} h={156} xDomain={[-2.4, 0.4]} yDomain={[-0.6, 4.8]} xTicks={[[-2, 'h/4'], [-1, 'h/2'], [0, 'h']]} yTicks={[[0, '0.001'], [2, '0.004'], [4, '0.016']]} xLabel="Cell spacing, halved each time" yLabel="Error (K), each tick four times the last">{(px, py) => <><Curve points={points} px={px} py={py} tone={tone.made} width={2.8} /><Dots points={points.map(([x, y]) => [px(x), py(y)])} color={tone.made} r={5} /><Guide d={`M${px(-1)} ${py(2)}H${px(0)}V${py(4)}`} color={c.ink} /><Mark x={px(-0.5)} y={py(2) + 18}>half the spacing</Mark><Mark x={px(0) + 6} y={py(3)} anchor="start">¼</Mark></>}</FigurePlot>;
}

const [right, wrong] = [waveError(64), waveError(64, 'halo')];
function SmoothButWrong() {
  const panel = (x, title, { field, target }, color) => { const at = (k, value) => [x + k * 2.52, 92 - value * 46]; return <g><Mark x={x + 80} y={20}>{title}</Mark><Line d={`M${x - 6} 92h172`} width={1.3} /><path d={'M' + target.map((value, k) => at(k, value).join(' ')).join('L')} fill="none" stroke={tone.truth} strokeWidth="2.6" /><Dots points={field.map((value, k) => at(k, value)).filter((_, k) => k % 3 === 1)} color={color} r={3} /><Guide d={`M${x + 31.5 * 2.52} 34V146`} color={c.ink} /><Mark x={x + 31.5 * 2.52 + 7} y={46} anchor="start">cut</Mark></g>; };
  return <>{panel(20, 'fresh neighbour value', right, tone.made)}{panel(218, 'one stale neighbour', wrong, tone.fault)}<Mark x={298} y={162} color={tone.fault}>bends near the cut</Mark><Mark x={100} y={162} color={tone.made}>follows the exact curve</Mark><Note x={200} y={184}>Line: exact. Dots: every third of 64 cells, at 0.25 s.</Note></>;
}

function SameMoment() {
  const wave = (time, x) => 40 * Math.exp(-1.6 * time) * Math.sin(2 * Math.PI * (x - 0.6 * time));
  const curve = (time, y) => 'M' + samples(x => wave(time, x), 0, 1, 40).map(([x, value]) => `${(110 + x * 270).toFixed(1)} ${(y - value).toFixed(1)}`).join('L');
  return <><Mark x={12} y={72} anchor="start">at 0.25 s</Mark><Mark x={12} y={152} anchor="start">at 0.50 s</Mark><path d={curve(0.25, 66)} fill="none" stroke={tone.truth} strokeWidth="2.6" /><path d={curve(0.5, 146)} fill="none" stroke={tone.truth} strokeWidth="2.6" strokeDasharray="6 4" /><Line d="M110 66H380M110 146H380" width={1.2} /><Note x={200} y={204}>The exact answer moves and fades, so compare at one moment</Note></>;
}

export default {
  'hpc-strong-weak-scaling': [242, FixedGridTimes],
  'share-or-grow': [192, ShareOrGrow],
  'what-is-left': [168, WhatIsLeft],
  'traffic-for-one-element': [186, TrafficForOneElement],
  'the-roof': [252, TheRoof],
  'pipe-and-workers': [240, PipeAndWorkers],
  'hpc-parallel-io-formats': [238, MapOrHistory],
  'one-cell-wanted': [210, OneCellWanted],
  'two-writers-one-chunk': [178, TwoWritersOneChunk],
  'hpc-clusters-slurm-profiling': [208, TwoNodes],
  'too-many-workers': [174, TooManyWorkers],
  'hpc-verification-reproducibility-tradeoffs': [242, FourTimesSmaller],
  'smooth-but-wrong': [192, SmoothButWrong],
  'same-moment': [212, SameMoment],
};
