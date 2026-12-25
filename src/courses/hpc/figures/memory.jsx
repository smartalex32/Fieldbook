import React from 'react';
import { Arrow, c, Curve, Dots, FigurePlot, Line, Mark, Note } from '../../../components/lab/ModelParts.jsx';
import { cacheTrace } from '../labs/models.js';
import { Slot, Store, tone } from './parts.jsx';

function OneMissThreeHits() {
  const x = k => 30 + k * 86;
  return <><Mark x={12} y={20} anchor="start">The processor asks for four neighbours, one at a time</Mark>{['miss', 'hit', 'hit', 'hit'].map((text, k) => <g key={k}><Slot x={x(k)} y={32} w={74} h={30} color={k ? tone.made : tone.fault} dash={k ? undefined : '5 3'}>{`a[${k}]`}</Slot><Mark x={x(k) + 37} y={80} color={k ? tone.made : tone.fault}>{text}</Mark></g>)}
    <Store x={30} y={96} w={332} h={34}>cache, now holding a[0] to a[3]</Store><Arrow x1={67} y1={166} x2={67} y2={134} color={tone.store} width={3} /><Mark x={80} y={155} anchor="start">one line of four values, fetched once</Mark><Store x={30} y={168} w={332} h={34} color={tone.frame}>main memory, much slower</Store></>;
}

const orders = { row: 'row by row', column: 'column by column', tile: 'in 4 × 4 tiles' };
function ThreeWalks() {
  return <>{Object.entries(orders).map(([name, title], n) => { const trace = cacheTrace(name, 4, 'lru'); const x = 14 + n * 130; const at = ({ address }) => `${x + 7 + (address % 8) * 14} ${39 + Math.floor(address / 8) * 14}`; return <g key={name}><Mark x={x + 56} y={20}>{title}</Mark>{trace.map(access => <rect key={access.address} x={x + (access.address % 8) * 14} y={32 + Math.floor(access.address / 8) * 14} width="13" height="13" fill={access.hit ? tone.made : tone.fault} fillOpacity={access.hit ? 0.18 : 0.6} />)}<path d={'M' + trace.map(at).join('L')} fill="none" stroke={c.ink} strokeWidth="1.1" /><Mark x={x + 56} y={164}>{`${trace.at(-1).misses} misses`}</Mark></g>; })}<Note x={200} y={186}>Solid cells miss. The cache holds four lines of four values.</Note></>;
}

function SeveralLanes() {
  const row = (y, title, lanes) => <g><Mark x={12} y={y} anchor="start">{title}</Mark>{Array.from({ length: 8 / lanes }, (_, step) => <g key={step}>{Array.from({ length: lanes }, (_, lane) => <Slot key={lane} x={16 + step * (lanes === 1 ? 45 : 92)} y={y + 10 + lane * 24} w={lanes === 1 ? 40 : 84} h={21} color={tone.made}>{step * lanes + lane}</Slot>)}</g>)}</g>;
  return <>{row(20, 'One at a time: 8 instructions', 1)}{row(76, 'Four lanes: 2 instructions', 4)}<Mark x={222} y={142} anchor="start">each instruction</Mark><Mark x={222} y={159} anchor="start">adds four pairs</Mark><Note x={200} y={202}>Numbers show which element is being worked on</Note></>;
}

function OneUseOrMany() {
  const panel = (x, title, outputs) => <g><Mark x={x} y={20}>{title}</Mark><Slot x={x - 46} y={34} w={92} h={30} color={tone.store}>A[2,1]</Slot>{outputs.map((at, k) => <g key={k}><Arrow x1={x} y1={67} x2={x + at} y2={106} color={tone.read} /><Slot x={x + at - 28} y={109} w={56} h={28} color={tone.made}>{outputs.length > 1 ? `y[2,${k}]` : 'y[2]'}</Slot></g>)}<Mark x={x} y={160}>{outputs.length > 1 ? 'fetched once, used 3 times' : 'fetched once, used once'}</Mark></g>;
  return <>{panel(98, 'one input column', [0])}{panel(294, 'three input columns', [-56, 0, 56])}</>;
}

function WorkPerByte() {
  return <FigurePlot x={46} y={34} w={334} h={150} xDomain={[0, 100]} yDomain={[0, 9]} xTicks={[0, 25, 50, 75, 100]} yTicks={[0, 2, 4, 6, 8]} xLabel="Side of the matrix, N" yLabel="Operations for each byte moved">{(px, py) => <><Curve points={[[0, 0], [100, 100 / 12]]} px={px} py={py} tone={tone.made} width={2.8} /><Curve points={[[0, 0.25], [100, 0.25]]} px={px} py={py} tone={tone.fault} dash="7 4" /><Mark x={px(55)} y={py(6.4)} anchor="end" color={tone.made}>matrix × matrix: N/12</Mark><Mark x={px(98)} y={py(0.9)} anchor="end" color={tone.fault}>matrix × vector: about ¼</Mark></>}</FigurePlot>;
}

function NearlyParallel() {
  return <><Mark x={104} y={20}>lines cross clearly</Mark><Mark x={296} y={20}>lines nearly the same</Mark><Line d="M28 128L180 52M60 40L150 146" color={tone.read} /><Dots points={[[102.9, 90.5]]} color={tone.truth} r={6} /><Line d="M222 126L372 60M222 118L372 66" color={tone.read} /><Dots points={[[309, 87.8]]} color={tone.truth} r={6} /><Dots points={[[356, 69]]} open color={tone.fault} r={6} /><Mark x={104} y={164}>one place fits</Mark><Mark x={296} y={164}>many places almost fit</Mark><Note x={200} y={186}>Filled: the answer. Ring: wrong, but it nearly fits both lines.</Note></>;
}

function FewOrMany() {
  return <><Mark x={98} y={20}>CPU: a few quick cores</Mark><Mark x={300} y={20}>GPU: many simple lanes</Mark>{[0, 1].map(k => <g key={k}><rect x={16 + k * 84} y="34" width="78" height="66" rx="6" fill={c.plot} stroke={tone.read} strokeWidth="2.2" /><Mark x={55 + k * 84} y={56}>core</Mark>{[0, 1, 2, 3].map(lane => <rect key={lane} x={24 + k * 84 + lane * 16} y="68" width="13" height="22" fill={tone.made} fillOpacity=".4" stroke={tone.made} />)}</g>)}<Store x={16} y={110} w={162} h={42}>large cache</Store>
    {Array.from({ length: 6 }, (_, k) => <g key={k}><rect x={212 + (k % 3) * 60} y={34 + Math.floor(k / 3) * 40} width="55" height="34" rx="4" fill={c.plot} stroke={tone.read} strokeWidth="1.8" />{Array.from({ length: 16 }, (_, lane) => <rect key={lane} x={216 + (k % 3) * 60 + (lane % 8) * 6} y={39 + Math.floor(k / 3) * 40 + Math.floor(lane / 8) * 12} width="4.5" height="10" fill={tone.made} fillOpacity=".55" />)}</g>)}<Store x={212} y={118} w={175} h={34}>fast device memory</Store><Note x={200} y={176}>Small bars: lanes that calculate. Not to scale.</Note></>;
}

function TogetherOrApart() {
  const row = (y, title, picks, color, text) => <g><Mark x={12} y={y} anchor="start">{title}</Mark>{[0, 1, 2, 3].map(line => <rect key={line} x={14 + line * 93} y={y + 44} width="90" height="28" rx="4" fill="none" stroke={picks.some(k => Math.floor(k / 4) === line) ? color : tone.frame} strokeWidth={picks.some(k => Math.floor(k / 4) === line) ? 2.6 : 1.4} />)}{Array.from({ length: 16 }, (_, k) => <rect key={k} x={18 + Math.floor(k / 4) * 93 + (k % 4) * 21} y={y + 49} width="18" height="18" fill={picks.includes(k) ? color : tone.frame} fillOpacity={picks.includes(k) ? 0.5 : 0.08} />)}{picks.map((k, n) => <Arrow key={k} x1={(title.startsWith('N') ? 27 : 110) + n * (title.startsWith('N') ? 21 : 56)} y1={y + 12} x2={27 + Math.floor(k / 4) * 93 + (k % 4) * 21} y2={y + 42} color={color} width={1.7} />)}<Mark x={388} y={y} anchor="end" color={color}>{text}</Mark></g>;
  return <>{row(20, 'Neighbouring lanes', [0, 1, 2, 3], tone.made, '1 block fetched')}{row(118, 'Scattered lanes', [1, 6, 9, 15], tone.fault, '4 blocks fetched')}<Note x={200} y={210}>Large boxes: blocks of memory that travel together</Note></>;
}

function TwoPaths() {
  const lanes = [0, 0, 1, 0, 1, 1, 0, 1];
  return <><Mark x={12} y={20} anchor="start">Eight lanes reach an “if”. Four go each way.</Mark>{['path A', 'path B'].map((name, path) => <g key={name}><Mark x={64} y={56 + path * 44} anchor="end">{name}</Mark>{lanes.map((lane, k) => <Slot key={k} x={76 + k * 39} y={38 + path * 44} w={36} h={28} color={lane === path ? tone.made : tone.wait} dash={lane === path ? undefined : '4 3'} fill={lane === path ? 0.4 : 0.04}>{lane === path ? '✓' : ''}</Slot>)}</g>)}<Arrow x1={30} y1={66} x2={30} y2={88} color={c.muted} /><Note x={200} y={144}>Each path runs in turn, so half the lanes wait each time</Note></>;
}

export default {
  'one-miss-three-hits': [210, OneMissThreeHits],
  'three-walks': [194, ThreeWalks],
  'several-lanes': [212, SeveralLanes],
  'hpc-blas-lapack-concepts': [172, OneUseOrMany],
  'work-per-byte': [236, WorkPerByte],
  'nearly-parallel': [194, NearlyParallel],
  'hpc-cpu-gpu-simd-architectures': [184, FewOrMany],
  'together-or-apart': [218, TogetherOrApart],
  'two-paths': [152, TwoPaths],
};
