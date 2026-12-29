import React from 'react';
import { relayEdges, traceFlow } from '../labs/networks.js';
import { Arrow, c, Cross, Knot, Label, Link, Mark, Note, Slot, Slots, tone } from './parts.jsx';

/** Graph from named spots and [from, to, label] edges. `lit` edges and `marks` nodes carry colour. */
function Net({ spots, edges, lit = {}, marks = {}, r = 15, undirected = false, offs = {} }) {
  return <>{edges.map(([a, b, label]) => { const colour = lit[a + b]; return <Link key={a + b} from={spots[a]} to={spots[b]} r={r} plain={undirected} tone={colour ?? c.axis} width={colour ? 3 : 1.8} label={label} off={offs[a + b] ?? -12} bend={edges.some(([p, q]) => p === b && q === a) ? 12 : 0} />; })}
    {Object.entries(spots).map(([name, [x, y]]) => <Knot key={name} x={x} y={y} r={r} tone={marks[name] ?? tone.data} strong={Boolean(marks[name])}>{name}</Knot>)}</>;
}

const relay = { S: [26, 74], A: [92, 34], B: [92, 114], T: [168, 74] };
const relayLinks = [['S', 'A', 5], ['S', 'B', 2], ['A', 'T', 5], ['B', 'T', 3], ['A', 'B']];
const shift = (spots, dx, dy) => Object.fromEntries(Object.entries(spots).map(([k, [x, y]]) => [k, [x + dx, y + dy]]));
function OneNetworkThreeQuestions() {
  const plain = relayLinks.map(([a, b]) => [a, b]);
  return <><Mark x={96} y={14}>Can it get there?</Mark><g transform="translate(0 6)"><Net spots={relay} edges={plain} lit={{ SA: tone.done, AT: tone.done }} marks={{ S: tone.now, T: tone.done }} /></g>
    <Mark x={302} y={14}>Least delay? 2 + 3 ms</Mark><g transform="translate(206 6)"><Net spots={relay} edges={relayLinks} lit={{ SB: tone.done, BT: tone.done }} marks={{ S: tone.now, T: tone.done }} offs={{ SB: 13, BT: 13 }} /></g>
    <Mark x={200} y={176}>How much at once? Both routes together</Mark><g transform="translate(104 176)"><Net spots={relay} edges={plain} lit={{ SA: tone.done, AT: tone.done, SB: tone.done, BT: tone.done }} marks={{ S: tone.now, T: tone.done }} /></g></>;
}

function OneWay() {
  const spots = { A: [48, 60], B: [150, 60], C: [252, 60], D: [354, 60] };
  return <><Net spots={spots} edges={[['A', 'B'], ['B', 'C'], ['C', 'D']]} lit={{ AB: tone.done, BC: tone.done, CD: tone.done }} marks={{ A: tone.now, D: tone.done }} /><Mark x={200} y={26}>A can send to D</Mark><path d="M354 86C330 122 80 122 50 88" fill="none" stroke={tone.wrong} strokeWidth="2" strokeDasharray="6 5" /><path d="M47 82l9 5l-9 6Z" fill={tone.wrong} transform="rotate(-70 50 86)" /><Cross x={202} y={113} /><Note x={202} y={146}>D cannot reply: no arrow leads back</Note></>;
}

const small = { A: [40, 40], B: [120, 40], C: [80, 104], D: [40, 150] };
const smallEdges = [['A', 'B'], ['A', 'C'], ['C', 'B']];
function DrawListMatrix() {
  const names = ['A', 'B', 'C'];
  const has = (a, b) => smallEdges.some(([p, q]) => p === a && q === b);
  return <><Mark x={78} y={16}>the drawing</Mark><g transform="translate(-2 14)"><Net spots={{ A: small.A, B: small.B, C: small.C }} edges={smallEdges} lit={{ AC: tone.now }} /></g>
    <Mark x={204} y={16}>neighbour lists</Mark>{names.map((name, i) => <g key={name}><Label x={158} y={52 + i * 40} size={13} mono>{name}</Label>{smallEdges.filter(([p]) => p === name).map(([, q], k) => <Slot key={q} x={174 + k * 34} y={32 + i * 40} tone={name === 'A' && q === 'C' ? tone.now : tone.data} strong={name === 'A' && q === 'C'}>{q}</Slot>)}{!smallEdges.some(([p]) => p === name) && <Slot x={174} y={32 + i * 40} dash tone={tone.rest} />}</g>)}
    <Mark x={332} y={16}>matrix</Mark>{names.map((a, i) => <g key={a}><Label x={278} y={64 + i * 32} size={13} mono>{a}</Label><Label x={306 + i * 32} y={38} size={13} mono>{a}</Label>{names.map((b, j) => <Slot key={b} x={290 + j * 32} y={44 + i * 32} w={32} h={32} tone={a === 'A' && b === 'C' ? tone.now : has(a, b) ? tone.data : tone.rest} strong={a === 'A' && b === 'C'} dash={!has(a, b)}>{has(a, b) ? 1 : 0}</Slot>)}</g>)}<Note x={200} y={168}>the link A → C, three ways</Note></>;
}

function PackedEdges() {
  const offsets = [0, 2, 2, 3];
  return <><Mark x={8} y={20} anchor="start">where each list starts</Mark>{['A', 'B', 'C', 'end'].map((name, k) => <Note key={name} x={63 + k * 70} y={42}>{name}</Note>)}<Slots x={30} y={50} w={70} h={28} items={offsets.map((v, k) => ({ v, tone: tone.aid, strong: k === 2 }))} />
    <Mark x={8} y={142} anchor="start">all links in one block</Mark><Slots x={102} y={156} w={62} indices items={['B', 'C', { v: 'B', tone: tone.now, strong: true }]} /><Arrow x1={205} y1={80} x2={257} y2={152} color={tone.now} width={2.4} /><Mark x={310} y={122}>C: from 2 up to 3</Mark><Note x={310} y={140}>one neighbour, B</Note></>;
}

function SpecialCases() {
  const loop = (x, y) => <><path d={`M${x - 9} ${y - 12}C${x - 26} ${y - 44} ${x + 26} ${y - 44} ${x + 10} ${y - 15}`} fill="none" stroke={tone.now} strokeWidth="2" /><path d={`M${x + 9} ${y - 12}l1 -10l7 5Z`} fill={tone.now} /></>;
  return <><Knot x={66} y={72}>D</Knot><Mark x={66} y={116}>no links</Mark><Note x={66} y={134}>still in the list</Note><path d="M162 64Q200 38 234 62M162 80Q200 106 234 82" fill="none" stroke={tone.now} strokeWidth="2" /><path d="M239 65l-10 0l5 -8ZM239 79l-10 0l5 8Z" fill={tone.now} /><Knot x={150} y={72}>A</Knot><Knot x={250} y={72}>B</Knot><Mark x={200} y={116}>two cables</Mark><Note x={200} y={134}>one pair, two links</Note>{loop(334, 72)}<Knot x={334} y={72}>C</Knot><Mark x={334} y={116}>link to itself</Mark><Note x={334} y={134}>allowed or not?</Note></>;
}

const walk = { A: [104, 46], B: [58, 100], C: [150, 100], D: [30, 154], E: [86, 154], F: [150, 154] };
const walkEdges = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F']];
function LayersOrBranch() {
  const order = (names, dx) => names.map((name, k) => <Label key={name} x={walk[name][0] + dx + 24} y={walk[name][1] + 1} size={13} mono tone={tone.now}>{k + 1}</Label>);
  const right = shift(walk, 200, 0);
  return <><Mark x={104} y={14}>breadth first</Mark>{[46, 100, 154].map(y => <rect key={y} x="8" y={y - 19} width="184" height="38" rx="6" fill={tone.aid} fillOpacity=".12" />)}<Net spots={walk} edges={walkEdges} />{order(['A', 'B', 'C', 'D', 'E', 'F'], 0)}<Mark x={304} y={14}>depth first</Mark><Net spots={right} edges={walkEdges} lit={{ AB: tone.now, BD: tone.now }} />{order(['A', 'B', 'D', 'E', 'C', 'F'], 200)}<Note x={100} y={196}>one whole layer at a time</Note><Note x={304} y={196}>down one branch, then back</Note></>;
}

function ActiveMeansCycle() {
  const spots = { A: [44, 70], B: [150, 70], C: [256, 70], D: [150, 150] };
  return <><Net spots={{ A: spots.A, B: spots.B, C: spots.C, D: spots.D }} edges={[['A', 'B'], ['B', 'C'], ['A', 'D']]} marks={{ A: tone.now, B: tone.now, C: tone.now, D: tone.done }} /><path d="M250 54C236 14 170 14 156 50" fill="none" stroke={tone.wrong} strokeWidth="2.8" /><path d="M154 56l-3 -10l10 2Z" fill={tone.wrong} /><Mark x={203} y={16} color={tone.wrong}>back to B: a cycle</Mark><Mark x={286} y={66} anchor="start" color={tone.now}>A, B, C open</Mark><Note x={286} y={84} anchor="start">on the path now</Note><Mark x={176} y={148} anchor="start" color={tone.done}>D finished</Mark><Note x={176} y={165} anchor="start">an arrow to it is harmless</Note></>;
}

function CollapseGroup() {
  return <><rect x="104" y="22" width="92" height="130" rx="22" fill={tone.aid} fillOpacity=".12" stroke={tone.aid} strokeWidth="1.8" strokeDasharray="5 4" /><Net spots={{ A: [34, 52], B: [150, 52], C: [150, 122] }} edges={[['A', 'B'], ['B', 'C'], ['C', 'B']]} marks={{ B: tone.aid, C: tone.aid }} /><Note x={92} y={176}>B and C reach each other</Note><Arrow x1={210} y1={88} x2={238} y2={88} color={tone.rest} /><Knot x={266} y={88}>A</Knot><Link from={[266, 88]} to={[346, 88]} r2={26} /><Knot x={346} y={88} r={25} tone={tone.aid} strong>B, C</Knot><Note x={308} y={142}>as one vertex,</Note><Note x={308} y={159}>no cycle is left</Note></>;
}

const roads = { A: [40, 90], B: [190, 42], C: [140, 150], D: [350, 90] };
const roadEdges = [['A', 'B', 4], ['A', 'C', 1], ['C', 'B', 1], ['B', 'D', 3]];
function BetterRoute() {
  return <><Net spots={roads} edges={roadEdges} lit={{ AC: tone.done, CB: tone.done }} marks={{ A: tone.done, C: tone.done, B: tone.now }} offs={{ AC: 13, CB: 13 }} /><Mark x={190} y={18}>B: 4 becomes 1 + 1 = 2</Mark><Mark x={40} y={122}>0</Mark><Mark x={140} y={182}>1</Mark><Mark x={350} y={122}>2 + 3 = 5</Mark><Note x={290} y={176}>the detour through C is cheaper</Note></>;
}

function SettledTooSoon() {
  return <><Net spots={roads} edges={[['A', 'B', 4], ['A', 'C', 5], ['C', 'B', '−3'], ['B', 'D', 3]]} lit={{ AB: tone.now, CB: tone.wrong }} marks={{ A: tone.done, B: tone.now }} offs={{ AC: 13, CB: 13 }} /><Mark x={190} y={18} color={tone.now}>B settled at 4</Mark><Mark x={246} y={136} anchor="start" color={tone.wrong}>found too late:</Mark><Mark x={246} y={154} anchor="start" color={tone.wrong}>5 − 3 = 2</Mark></>;
}

function ThroughB() {
  const cell = (x, y, before) => ['A', 'B', 'C'].map((a, i) => <g key={a}><Label x={x - 14} y={y + 20 + i * 32} size={13} mono>{a}</Label><Label x={x + 20 + i * 40} y={y - 6} size={13} mono>{a}</Label>{['A', 'B', 'C'].map((b, j) => { const d = [[0, 2, before ? 9 : 5], ['∞', 0, 3], ['∞', '∞', 0]][i][j]; const main = i === 0 && j === 2; const used = !before && ((i === 0 && j === 1) || (i === 1 && j === 2)); return <Slot key={b} x={x + j * 40} y={y + i * 32} w={40} h={32} tone={main ? tone.now : used ? tone.aid : tone.rest} strong={main || used}>{d}</Slot>; })}</g>);
  return <><Mark x={98} y={16}>direct links only</Mark>{cell(38, 44, true)}<Mark x={302} y={16}>stops at B allowed</Mark>{cell(242, 44, false)}<Arrow x1={170} y1={92} x2={212} y2={92} color={tone.now} /><Mark x={200} y={170}>A to C: min(9, 2 + 3) = 5</Mark></>;
}

function GuessAhead() {
  const spots = { S: [40, 96], A: [150, 44], B: [150, 148], G: [350, 96] };
  return <><Net spots={spots} edges={[['S', 'A', 2], ['S', 'B', 2]]} marks={{ S: tone.done, A: tone.now, G: tone.done }} offs={{ SB: 13 }} />{[['A', 5], ['B', 9]].map(([v, h]) => <g key={v}><path d={`M${spots[v][0] + 18} ${spots[v][1] + (v === 'A' ? 5 : -5)}L332 ${v === 'A' ? 90 : 102}`} stroke={tone.aid} strokeWidth="2" strokeDasharray="5 5" /><Mark x={264} y={v === 'A' ? 58 : 146} color={tone.aid}>{`guess ${h}`}</Mark><Mark x={150} y={v === 'A' ? 20 : 182} color={v === 'A' ? tone.now : c.ink}>{`2 + ${h} = ${2 + h}`}</Mark></g>)}<Note x={320} y={182}>A is tried first</Note></>;
}

const pipes = { S: [30, 90], A: [130, 40], B: [130, 140], X: [240, 140], Y: [240, 40], T: [350, 90] };
function Pipes({ flow, path = [], marks }) {
  return <>{relayEdges.map(([a, b], k) => { const step = path.find(([edge]) => edge === k); const undo = step?.[1] < 0; return <Link key={a + b} from={undo ? pipes[b] : pipes[a]} to={undo ? pipes[a] : pipes[b]} tone={undo ? tone.wrong : flow[k] ? tone.done : c.axis} width={undo || flow[k] ? 4 : 1.8} dash={undo ? '7 5' : undefined} />; })}{Object.entries(pipes).map(([name, [x, y]]) => <Knot key={name} x={x} y={y} tone={marks?.[name] ?? tone.data} strong={Boolean(marks?.[name])}>{name}</Knot>)}</>;
}
const flowSteps = traceFlow(relayEdges, true);
const FirstFlow = () => <><Pipes flow={flowSteps[1].flow} /><Mark x={200} y={18}>one unit fills X → T</Mark><Note x={200} y={184}>what enters A or X leaves it again</Note></>;
const TakeItBack = () => <><Pipes flow={flowSteps[2].flow} path={flowSteps[2].path} /><Mark x={200} y={18} color={tone.wrong}>X → A takes the first unit back</Mark><Note x={200} y={184}>solid thick links now carry two units to T</Note></>;
function CutProof() {
  return <><path d="M80 24V166" stroke={tone.extra} strokeWidth="2.6" strokeDasharray="7 5" /><Pipes flow={flowSteps[3].flow} marks={{ S: tone.now }} /><Mark x={88} y={18} color={tone.extra}>the cut</Mark><Mark x={232} y={184}>two full links cross it, so 2 is the limit</Mark></>;
}

export default {
  'connections-and-routes': [314, OneNetworkThreeQuestions],
  'one-way': [160, OneWay],
  'graph-representations': [180, DrawListMatrix],
  'packed-edges': [212, PackedEdges],
  'special-cases': [148, SpecialCases],
  'traversals-and-dependencies': [208, LayersOrBranch],
  'active-means-cycle': [178, ActiveMeansCycle],
  'collapse-group': [188, CollapseGroup],
  'shortest-paths': [194, BetterRoute],
  'settled-too-soon': [180, SettledTooSoon],
  'through-b': [184, ThroughB],
  'guess-ahead': [196, GuessAhead],
  'first-flow': [196, FirstFlow],
  'flows-and-cuts': [196, TakeItBack],
  'cut-proof': [196, CutProof],
};
