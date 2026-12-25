import React from 'react';
import { crcEncode, viterbi } from '../labs/coding-model.js';
import { Arrow, Box, c, Cross, Dot, Guide, Mark, show, Tick, tone } from './parts.jsx';

const Cell = ({ x, y, w = 28, h = 28, color = c.axis, fill = 0.12, dash, children }) => <g><rect x={x} y={y} width={w} height={h} rx="3" fill={color} fillOpacity={fill} stroke={color} strokeWidth={fill > 0.2 ? 2.4 : 1.6} strokeDasharray={dash} /><Mark x={x + w / 2} y={y + h / 2 + 5} mono>{children}</Mark></g>;
const Word = ({ x, y, bits, step = 30, marked = [], color = c.axis }) => <g>{[...bits].map((bit, k) => <Cell key={k} x={x + step * k} y={y} w={step - 4} color={marked.includes(k) ? tone.fault : color} fill={marked.includes(k) ? 0.3 : 0.1}>{bit}</Cell>)}</g>;

/* Checking */

function ExtraPattern() {
  return <>
    <Mark x={14} y={24} anchor="start">Sender works out a check</Mark><Word x={14} y={36} bits="1011" color={tone.sent} /><Arrow x1={140} y1={50} x2={176} y2={50} color={c.muted} /><Word x={186} y={36} bits="1011" color={tone.sent} /><Word x={312} y={36} bits="1" color={tone.limit} /><Mark x={325} y={82}>check</Mark>
    <Mark x={14} y={122} anchor="start">Receiver repeats the sum</Mark><Word x={14} y={134} bits="1001" marked={[2]} /><Arrow x1={140} y1={148} x2={176} y2={148} color={c.muted} /><Mark x={186} y={153} anchor="start">works out 0</Mark><Word x={312} y={134} bits="1" color={tone.limit} /><Mark x={325} y={180}>arrived</Mark><Mark x={14} y={204} anchor="start">0 and 1 differ, so the report is flagged.</Mark>
  </>;
}

function RepairOrRepeat() {
  return <>
    <Mark x={14} y={24} anchor="start">Repair on arrival</Mark><path d="M20 62H384" stroke={c.axis} strokeWidth="1.8" /><rect x="30" y="44" width="150" height="36" fill={tone.sent} fillOpacity=".22" stroke={tone.sent} strokeWidth="2" /><Mark x={105} y={67}>report + extra</Mark><Tick x={204} y={62} /><Mark x={218} y={52} anchor="start">fixed and used</Mark>
    <Mark x={14} y={122} anchor="start">Ask again</Mark><path d="M20 160H384" stroke={c.axis} strokeWidth="1.8" /><rect x="30" y="142" width="90" height="36" fill={tone.sent} fillOpacity=".22" stroke={tone.sent} strokeWidth="2" /><Mark x={75} y={165}>report</Mark><Cross x={136} y={160} /><Arrow x1={156} y1={150} x2={212} y2={150} color={tone.back} dashed="5 3" /><Mark x={184} y={138}>again?</Mark><rect x="226" y="142" width="90" height="36" fill={tone.sent} fillOpacity=".22" stroke={tone.sent} strokeWidth="2" /><Mark x={271} y={165}>report</Mark><Tick x={340} y={160} /><Mark x={384} y={204} anchor="end">time →</Mark>
  </>;
}

function ExclusiveOr() {
  return <>
    {[[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b], k) => { const x = 24 + 94 * k; return <g key={k}><Cell x={x} y={20} color={tone.sent} fill={a ? 0.25 : 0.05}>{a}</Cell><Mark x={x + 40} y={39}>⊕</Mark><Cell x={x + 52} y={20} color={tone.sent} fill={b ? 0.25 : 0.05}>{b}</Cell><Arrow x1={x + 40} y1={54} x2={x + 40} y2={74} color={c.muted} head={7} /><Cell x={x + 26} y={80} color={tone.total} fill={a ^ b ? 0.32 : 0.05}>{a ^ b}</Cell></g>; })}
    <Mark x={200} y={136}>The answer is 1 only when the two bits differ.</Mark>
  </>;
}

function TwoChangesCancel() {
  const Row = ({ y, bits, marked, ones, parity }) => <g><Word x={14} y={y} bits={bits} marked={marked} step={34} /><Mark x={232} y={y + 19} anchor="start">{ones + ' ones'}</Mark><Mark x={386} y={y + 19} anchor="end">{parity}</Mark></g>;
  return <><Mark x={14} y={24} anchor="start">Sent, then one flip, then two</Mark><Row y={38} bits="101101" marked={[]} ones={4} parity="even" /><Row y={82} bits="111101" marked={[1]} ones={5} parity="odd, caught" /><Row y={126} bits="111001" marked={[1, 3]} ones={4} parity="even, missed" /></>;
}

function CrcDivision() {
  const rows = [['1101000', 0, 'data, then 000'], ['1011', 0], ['0110000', 0], ['1011', 1], ['0011100', 0], ['1011', 2], ['0001010', 0], ['1011', 3], ['0000001', 0, 'remainder 001']];
  return <>{rows.map(([bits, at, note], k) => { const divisor = k % 2; const y = 26 + 25 * k; return <g key={k}>{[...bits].map((bit, j) => <Mark key={j} x={40 + 26 * (at + j)} y={y} mono color={divisor ? tone.limit : k === 8 && j > 3 ? tone.total : c.ink}>{bit}</Mark>)}{divisor ? <><Mark x={14} y={y} color={tone.limit}>⊕</Mark><path d={`M28 ${y + 7}H208`} stroke={c.grid} strokeWidth="1.6" /></> : null}{note && <Mark x={226} y={y} anchor="start">{note}</Mark>}{k === 1 && <Mark x={226} y={y} anchor="start" color={tone.limit}>generator</Mark>}</g>; })}<Mark x={40} y={262} anchor="start">Send</Mark><Word x={84} y={244} bits={crcEncode([1, 1, 0, 1]).join('')} color={tone.sent} /></>;
}

function SameSumNewOrder() {
  const Stack = ({ x, words }) => <g>{words.map((word, k) => <Cell key={k} x={x} y={36 + 38 * k} w={110} h={30} color={word === '0012' ? tone.sent : tone.back} fill={0.18} dash={word === '0012' ? undefined : '5 3'}>{word}</Cell>)}<path d={`M${x} 118H${x + 110}`} stroke={c.ink} strokeWidth="2" /><Mark x={x + 55} y={142} mono>sum 0057</Mark></g>;
  return <><Mark x={85} y={24}>sent</Mark><Mark x={315} y={24}>arrived swapped</Mark><Stack x={30} words={['0012', '0045']} /><Stack x={260} words={['0045', '0012']} /><Mark x={200} y={142}>equals</Mark><Mark x={200} y={170} color={c.muted}>The sum does not notice the new order.</Mark></>;
}

/* Block codes */

function CheckCoverage() {
  return <>
    <Mark x={14} y={30} anchor="start">position</Mark>{Array.from({ length: 7 }, (_, k) => <Mark key={k} x={106 + 43 * k} y={30} mono>{k + 1}</Mark>)}
    {[1, 2, 4].map((mask, row) => <g key={mask}><Mark x={14} y={65 + 44 * row} anchor="start">{'check ' + mask}</Mark>{Array.from({ length: 7 }, (_, k) => { const on = (k + 1) & mask; return <g key={k}><rect x={90 + 43 * k} y={44 + 44 * row} width="32" height="32" rx="4" fill={on ? tone.sent : c.axis} fillOpacity={on ? 0.3 : 0.03} stroke={on ? tone.sent : c.grid} strokeWidth="1.8" />{on ? <circle cx={106 + 43 * k} cy={60 + 44 * row} r="4.5" fill={tone.sent} /> : null}</g>; })}</g>)}
    <rect x={257} y={12} width="42" height="162" rx="6" fill="none" stroke={tone.fault} strokeWidth="2.6" /><Mark x={200} y={196}>Position 5 is in checks 1 and 4, and 1 + 4 = 5.</Mark>
  </>;
}

function DistanceThree() {
  const y = 92;
  return <>
    <circle cx="106" cy={y} r="66" fill={tone.sent} fillOpacity=".12" stroke={tone.sent} strokeWidth="2" /><circle cx="294" cy={y} r="66" fill={tone.back} fillOpacity=".12" stroke={tone.back} strokeWidth="2" strokeDasharray="6 4" /><path d={`M106 ${y}H294`} stroke={c.axis} strokeWidth="2" />
    <Dot x={106} y={y} r={7} color={tone.sent} /><Dot x={294} y={y} r={7} color={tone.back} /><Dot x={169} y={y} open color={c.ink} /><Dot x={231} y={y} open color={c.ink} /><Mark x={92} y={y - 16}>valid word</Mark><Mark x={306} y={y - 16}>valid word</Mark><Mark x={138} y={y + 20}>1 flip</Mark><Mark x={200} y={y - 10}>1 flip</Mark><Mark x={262} y={y + 20}>1 flip</Mark><Mark x={200} y={184}>A word one flip away has only one near neighbour.</Mark>
  </>;
}

function WrongRepair() {
  const Row = ({ y, name, bits, marked, note }) => <g><Mark x={14} y={y + 19} anchor="start">{name}</Mark><Word x={104} y={y} bits={bits} marked={marked} /><Mark x={326} y={y + 19} anchor="start">{note}</Mark></g>;
  return <>{Array.from({ length: 7 }, (_, k) => <Mark key={k} x={117 + 30 * k} y={20} color={c.muted} mono>{k + 1}</Mark>)}<Row y={30} name="sent" bits="0110011" marked={[]} note="valid" /><Row y={76} name="arrives" bits="1010011" marked={[0, 1]} note="2 flips" /><Row y={122} name="“repaired”" bits="1000011" marked={[0, 1, 2]} note="valid" /><Mark x={200} y={180}>The checks point to position 1 ⊕ 2 = 3.</Mark><Mark x={200} y={200} color={c.muted}>The result passes every check and is wrong.</Mark></>;
}

/* Convolutional codes */

function Encoder() {
  return <>
    <Mark x={14} y={78} anchor="start">bit in</Mark><Arrow x1={56} y1={74} x2={96} y2={74} color={tone.sent} /><Box x={150} y={50} w={96} h={48} lines={['memory', 'last bit']} tone={tone.total} /><path d="M96 74H150" stroke={tone.sent} strokeWidth="2.4" /><path d="M110 74V28H300" fill="none" stroke={tone.sent} strokeWidth="2.4" /><Arrow x1={296} y1={28} x2={330} y2={28} color={tone.sent} /><Mark x={336} y={33} anchor="start">output 1</Mark>
    <circle cx="284" cy="132" r="14" fill={c.plot} stroke={c.ink} strokeWidth="2" /><path d="M276 132H292M284 124V140" stroke={c.ink} strokeWidth="2" /><path d="M110 74V132H262" fill="none" stroke={tone.sent} strokeWidth="2.4" /><Arrow x1={256} y1={132} x2={269} y2={132} color={tone.sent} head={7} /><path d="M246 74H284V110" fill="none" stroke={tone.total} strokeWidth="2.4" /><Arrow x1={284} y1={104} x2={284} y2={117} color={tone.total} head={7} /><Arrow x1={299} y1={132} x2={330} y2={132} color={c.ink} /><Mark x={336} y={137} anchor="start">output 2</Mark><Mark x={284} y={170}>XOR</Mark><Dot x={110} y={74} r={4} color={tone.sent} />
  </>;
}

const stateY = [58, 158];
function Trellis() {
  return <>
    <Mark x={60} y={26}>before</Mark><Mark x={340} y={26}>after</Mark>
    {[[0, 0, '0 → 00', 200, 46], [0, 1, '1 → 11', 190, 86], [1, 0, '0 → 01', 190, 142], [1, 1, '1 → 10', 200, 182]].map(([from, to, text, x, y]) => <g key={text}><path d={`M74 ${stateY[from]}L326 ${stateY[to]}`} stroke={to ? tone.sent : c.axis} strokeWidth="2.8" strokeDasharray={to ? undefined : '7 4'} /><Mark x={x} y={y} mono>{text}</Mark></g>)}
    {[60, 340].flatMap(x => stateY.map((y, k) => <g key={x + ',' + y}><circle cx={x} cy={y} r="16" fill={c.plot} stroke={c.ink} strokeWidth="2.2" /><Mark x={x} y={y + 5} mono>{k}</Mark></g>))}<Mark x={200} y={214} color={c.muted}>Solid: the new bit is 1. Dashed: the new bit is 0.</Mark>
  </>;
}

const cost = value => Number.isFinite(value) ? String(value) : '–';
function Survivors() {
  const { steps, path } = viterbi([[1, 1], [0, 0], [0, 0]]);
  const x = k => 46 + 104 * k;
  const y = state => 84 + 96 * state;
  return <>
    {steps.map((step, k) => <g key={k}><Mark x={x(k) + 52} y={24} mono>{['11', '00', '00'][k]}</Mark>{step.branches.filter(b => Number.isFinite(b.total)).map(b => { const won = path[k].from === b.from && path[k].to === b.to; const kept = step.kept[b.to] === b; return <path key={`${b.from}${b.to}`} d={`M${x(k) + 15} ${y(b.from)}L${x(k + 1) - 15} ${y(b.to)}`} stroke={won ? tone.total : c.axis} strokeWidth={won ? 4 : 2} strokeDasharray={kept ? undefined : '3 4'} />; })}</g>)}
    {[0, 1, 2, 3].flatMap(k => [0, 1].map(state => <g key={k + ',' + state}><circle cx={x(k)} cy={y(state)} r="15" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Mark x={x(k)} y={y(state) + 5} mono>{k ? cost(steps[k - 1].costs[state]) : state ? '–' : '0'}</Mark></g>))}
    <Mark x={14} y={50} anchor="start" color={c.muted}>state 0</Mark><Mark x={14} y={222} anchor="start" color={c.muted}>state 1</Mark><Mark x={388} y={222} anchor="end">numbers: disagreements so far</Mark>
  </>;
}

/* Modern codes */

function BurstInSymbols() {
  return <>
    <Mark x={14} y={22} anchor="start">Four symbols of eight bits</Mark>{Array.from({ length: 32 }, (_, k) => <rect key={k} x={14 + 11.6 * k} y={36} width="9" height="30" fill={k >= 6 && k < 17 ? tone.fault : c.axis} fillOpacity={k >= 6 && k < 17 ? 0.5 : 0.12} stroke={k >= 6 && k < 17 ? tone.fault : c.axis} strokeWidth="1.2" />)}<Mark x={14 + 11.6 * 11.5} y={90} color={tone.fault}>burst of 11 bits</Mark>
    {[0, 1, 2, 3].map(k => <g key={k}><Cell x={14 + 92.8 * k} y={108} w={88} h={34} color={k < 3 ? tone.fault : tone.back} fill={k < 3 ? 0.22 : 0.08}>{k < 3 ? 'damaged' : 'good'}</Cell></g>)}<Mark x={200} y={170}>11 wrong bits count as only 3 wrong symbols.</Mark>
  </>;
}

function BeliefGraph() {
  const bits = [0, 1, 2, 3, 4, 5];
  const checks = [[0, 1, 3], [1, 2, 4], [3, 4, 5]];
  const bx = k => 40 + 64 * k;
  const cx = k => 90 + 110 * k;
  return <>
    {checks.flatMap((list, k) => list.map(b => <path key={k + ',' + b} d={`M${bx(b)} 56L${cx(k)} 146`} stroke={b === 1 ? tone.total : c.axis} strokeWidth={b === 1 ? 3.6 : 1.8} />))}
    {bits.map(k => <g key={k}><circle cx={bx(k)} cy="44" r="14" fill={c.plot} stroke={k === 1 ? tone.total : tone.sent} strokeWidth="2.4" /><Mark x={bx(k)} y={49} mono>{k === 1 ? '?' : [1, 0, 0, 0, 1, 1][k]}</Mark></g>)}{checks.map((_, k) => <g key={k}><rect x={cx(k) - 14} y="144" width="28" height="28" fill={c.plot} stroke={tone.limit} strokeWidth="2.4" /><Mark x={cx(k)} y={163}>+</Mark></g>)}
    <Mark x={14} y={18} anchor="start">bits</Mark><Mark x={14} y={196} anchor="start">checks: each must hold an even number of ones</Mark>
  </>;
}

function PolarSplit() {
  const Row = ({ y, name, value, color }) => <g><Mark x={14} y={y - 8} anchor="start">{name}</Mark><rect x={14} y={y} width="320" height="24" fill="none" stroke={c.axis} strokeWidth="1.4" /><rect x={14} y={y} width={320 * value} height="24" fill={color} fillOpacity=".34" stroke={color} strokeWidth="1.8" /><Mark x={386} y={y + 17} anchor="end" mono>{show(value, 2)}</Mark></g>;
  return <><Mark x={14} y={22} anchor="start">Chance that the value is lost</Mark><Row y={56} name="each of two plain uses" value={0.5} color={c.axis} /><Row y={118} name="first decision: freeze it" value={0.75} color={tone.fault} /><Row y={180} name="second decision: put data here" value={0.25} color={tone.back} /></>;
}

/* Interleaving and retries */

function SpreadBurst() {
  const Channel = ({ y, order, name }) => <g><Mark x={14} y={y - 8} anchor="start">{name}</Mark>{order.map((id, k) => { const hit = k === 4 || k === 5; return <g key={k}><rect x={14 + 26.6 * k} y={y} width="24" height="28" rx="3" fill={hit ? tone.fault : id[0] === 'A' ? tone.sent : tone.back} fillOpacity={hit ? 0.42 : 0.16} stroke={hit ? tone.fault : id[0] === 'A' ? tone.sent : tone.back} strokeWidth={hit ? 2.6 : 1.4} strokeDasharray={id[0] === 'A' ? undefined : '4 2'} /><Mark x={26 + 26.6 * k} y={y + 19}>{id[0]}</Mark></g>; })}</g>;
  const plain = [...'AAAAAAABBBBBBB'];
  const mixed = [...'ABABABABABABAB'];
  return <><Channel y={36} order={plain} name="Sent in order" /><Mark x={14} y={86} anchor="start">Word A takes both hits. It cannot be repaired.</Mark><Channel y={128} order={mixed} name="Sent in turns" /><Mark x={14} y={178} anchor="start">A and B take one hit each. Both can be repaired.</Mark></>;
}

function OneRetry() {
  const px = s => 20 + 460 * s;
  const Slot = ({ x, name, y = 48 }) => <g><rect x={px(x)} y={y} width={460 * 0.256} height="38" fill={tone.sent} fillOpacity=".22" stroke={tone.sent} strokeWidth="2" /><Mark x={px(x) + 59} y={y + 24}>{name}</Mark></g>;
  return <><Mark x={14} y={26} anchor="start">When the first copy is lost</Mark><path d="M14 86H388" stroke={c.axis} strokeWidth="1.8" /><Slot x={0} name="first copy" /><Cross x={px(0.256) + 16} y={66} /><Mark x={px(0.256) + 46} y={104} color={c.muted}>wait</Mark><Slot x={0.42} name="second copy" /><Tick x={px(0.42) + 134} y={66} /><Mark x={px(0.128)} y={104} mono>0.256 s</Mark><Mark x={px(0.548)} y={104} mono>0.256 s</Mark><Mark x={14} y={140} anchor="start">1 report in 10 needs the second copy.</Mark><Mark x={14} y={162} anchor="start">Average time on the air:</Mark><Mark x={386} y={162} anchor="end" mono>1.1 × 0.256 = 0.282 s</Mark></>;
}

function SharedFaults() {
  // Ten rows of ten first attempts; ten fail. One in ten retries fails when faults are independent.
  const Panel = ({ x, name, lost }) => <g><Mark x={x + 75} y={22}>{name}</Mark>{Array.from({ length: 100 }, (_, k) => { const [cx, cy] = [x + 7 + 15 * (k % 10), 42 + 13 * Math.floor(k / 10)]; const first = k % 10 === 3; const gone = first && k < 10 * lost; return first ? gone ? <Cross key={k} x={cx} y={cy} size={4.4} /> : <circle key={k} cx={cx} cy={cy} r="4.4" fill="none" stroke={tone.total} strokeWidth="2.2" /> : <circle key={k} cx={cx} cy={cy} r="2.4" fill={c.muted} />; })}</g>;
  return <><Panel x={20} name="separate faults" lost={1} /><Panel x={228} name="one shared fault" lost={10} /><Mark x={95} y={190}>1 in 100 lost</Mark><Mark x={303} y={190}>10 in 100 lost</Mark><Mark x={200} y={216} color={c.muted}>Rings: saved by the second try. Crosses: lost.</Mark></>;
}

export default {
  'check-or-correct': [214, ExtraPattern],
  'repair-or-repeat': [214, RepairOrRepeat],
  'binary-checks': [150, ExclusiveOr],
  'two-changes-cancel': [168, TwoChangesCancel],
  'parity-checksum-crc': [284, CrcDivision],
  'same-sum-new-order': [184, SameSumNewOrder],
  'hamming-block-codes': [210, CheckCoverage],
  'distance-three': [198, DistanceThree],
  'wrong-repair': [212, WrongRepair],
  'convolutional-and-viterbi': [226, Trellis],
  'one-bit-memory': [184, Encoder],
  'survivors': [234, Survivors],
  'modern-code-families': [184, BurstInSymbols],
  'belief-graph': [208, BeliefGraph],
  'polar-split': [218, PolarSplit],
  'interleaving-and-retries': [192, SpreadBurst],
  'one-retry': [176, OneRetry],
  'shared-faults': [230, SharedFaults],
};
