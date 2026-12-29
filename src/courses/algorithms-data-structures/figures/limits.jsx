import React from 'react';
import { pageTraces, tracePaging } from '../labs/paging.js';
import { Arrow, c, Knot, Label, Link, Mark, Note, Slot, Slots, Tick, tone } from './parts.jsx';

function CheckOrFind() {
  const items = [3, 5, 6, 8, 9, 11];
  return <><Mark x={8} y={18} anchor="start">Check a given answer: add it up</Mark><Slots x={14} y={30} w={40} items={items.map(v => ({ v, tone: [3, 6, 9].includes(v) ? tone.done : tone.rest, strong: [3, 6, 9].includes(v) }))} /><Mark x={272} y={50} anchor="start">3 + 6 + 9 = 18</Mark><Tick x={386} y={45} size={5} />
    <Mark x={8} y={92} anchor="start">Find one: 2 choices for each number</Mark>{Array.from({ length: 64 }, (_, k) => <rect key={k} x={14 + (k % 32) * 11.6} y={104 + Math.floor(k / 32) * 18} width="8.6" height="14" rx="1.5" fill={k === 21 ? tone.done : tone.now} fillOpacity={k === 21 ? 0.9 : 0.25} stroke={k === 21 ? tone.done : tone.now} />)}<Note x={200} y={160}>six numbers already give 64 selections to try</Note></>;
}

function KnownOrNot() {
  const px = hour => 24 + hour * 39;
  const job = (y, from, to, text, props) => <Slot x={px(from) + 1} y={y} w={px(to) - px(from) - 2} h={26} mono={false} {...props}>{text}</Slot>;
  const kept = { tone: tone.done, strong: true };
  return <>{Array.from({ length: 10 }, (_, t) => <g key={t}><path d={`M${px(t)} 26V92M${px(t)} 144V178`} stroke={c.grid} strokeWidth="1.3" /><Label x={px(t)} y={195} size={13} mono tone={c.muted}>{t}</Label></g>)}
    <Mark x={8} y={18} anchor="start">Batch planner: sees the whole queue</Mark>{job(28, 0, 2, 'worth 2', kept)}{job(28, 5, 9, 'worth 8', kept)}{job(62, 1, 4, 'worth 1', { tone: tone.rest, dash: true })}
    <Mark x={8} y={132} anchor="start">Live planner: must answer now</Mark>{job(148, 0, 2, 'worth 2 ?', { tone: tone.now, strong: true })}<rect x={px(2) + 6} y="148" width={px(9) - px(2) - 7} height="26" rx="5" fill={tone.rest} fillOpacity=".25" stroke={tone.rest} strokeDasharray="5 4" /><Mark x={(px(2) + px(9)) / 2} y={166}>not known yet</Mark><Note x={200} y={214}>hours</Note></>;
}

function TwoSizes() {
  return <><Mark x={8} y={18} anchor="start">Capacity 1000 written down: 10 bits</Mark><Slots x={14} y={28} w={26} h={24} items={[...(1000).toString(2)].map(v => ({ v, tone: tone.data }))} /><Mark x={8} y={82} anchor="start">Capacity 1000 as table columns: 1001</Mark><rect x="14" y="92" width="372" height="24" fill={tone.extra} fillOpacity=".25" stroke={tone.extra} /><path d={Array.from({ length: 92 }, (_, k) => `M${18 + k * 4} 92v24`).join('')} stroke={tone.extra} strokeWidth=".8" /><Note x={200} y={140}>one more bit in the input doubles the columns</Note></>;
}

function WhichWay() {
  const box = (x, y, w, text, t, strong) => <Slot x={x} y={y} w={w} h={36} mono={false} tone={t} strong={strong}>{text}</Slot>;
  return <><rect x="86" y="40" width="228" height="104" rx="8" fill={tone.aid} fillOpacity=".08" stroke={tone.aid} strokeWidth="1.8" /><Mark x={200} y={30} color={tone.aid}>a solver for A, made from one for B</Mark><Mark x={36} y={82}>A question</Mark><Arrow x1={8} y1={96} x2={98} y2={96} color={tone.now} width={2.4} />{box(102, 78, 78, 'translate', tone.now, true)}<Arrow x1={182} y1={96} x2={214} y2={96} color={tone.now} width={2.4} />{box(218, 78, 84, 'solve B', tone.data)}<Arrow x1={304} y1={96} x2={384} y2={96} color={tone.done} width={2.4} /><Mark x={354} y={82}>yes / no</Mark><Note x={200} y={168}>if A is known to be hard, B cannot be easy</Note></>;
}

function SumToKnapsack() {
  const numbers = [3, 6, 8];
  return <><Mark x={66} y={18}>numbers, target 9</Mark><Slots x={14} y={30} w={36} items={numbers.map(v => ({ v, tone: v < 8 ? tone.done : tone.data, strong: v < 8 }))} /><Arrow x1={134} y1={45} x2={168} y2={45} color={tone.now} width={2.4} /><Mark x={286} y={18}>items: weight = value</Mark>{numbers.map((v, k) => <Slot key={v} x={176 + k * 74} y={30} w={70} tone={v < 8 ? tone.done : tone.data} strong={v < 8}>{`${v}, ${v}`}</Slot>)}
    <Mark x={8} y={98} anchor="start">weight, 9 at most</Mark><Mark x={8} y={138} anchor="start">value, 9 at least</Mark>{[84, 124].map(y => <g key={y}><rect x="150" y={y} width="69" height="20" fill={tone.done} fillOpacity=".4" stroke={tone.done} /><rect x="219" y={y} width="138" height="20" fill={tone.done} fillOpacity=".25" stroke={tone.done} /><Label x={184} y={y + 15} size={13} mono halo="none">3</Label><Label x={288} y={y + 15} size={13} mono halo="none">6</Label></g>)}<path d="M357 76V152" stroke={tone.extra} strokeWidth="2.8" strokeDasharray="6 4" /><Mark x={357} y={170} color={tone.extra}>9</Mark><Note x={170} y={176}>both limits meet only at exactly 9</Note></>;
}

function TakeBothEnds() {
  const spots = { A: [50, 40], B: [150, 40], C: [50, 130], D: [150, 130], E: [250, 40], F: [250, 130] };
  const edges = [['A', 'B'], ['C', 'D'], ['E', 'F'], ['A', 'C'], ['B', 'E'], ['B', 'D'], ['D', 'E']];
  return <>{edges.map(([a, b], k) => <Link key={a + b} from={spots[a]} to={spots[b]} plain tone={k < 3 ? tone.now : c.axis} width={k < 3 ? 5 : 1.8} />)}{Object.entries(spots).map(([name, [x, y]]) => <Knot key={name} x={x} y={y} tone={tone.done} strong>{name}</Knot>)}<Mark x={286} y={48} anchor="start" color={tone.now}>3 picked links</Mark><Note x={286} y={66} anchor="start">share no ends</Note><Mark x={286} y={100} anchor="start" color={tone.done}>6 stations taken</Mark><Note x={286} y={118} anchor="start">any cover needs</Note><Note x={286} y={135} anchor="start">at least 3</Note></>;
}

function CacheReplay() {
  const requests = pageTraces.lesson;
  const block = (y, policy, name) => { const steps = tracePaging(requests, 2, policy); return <g key={policy}><Mark x={8} y={y + 32} anchor="start">{name}</Mark><Note x={8} y={y + 50} anchor="start">{`${steps.at(-1).misses} misses`}</Note>{steps.map((s, k) => <g key={k}>{[0, 1].map(slot => <Slot key={slot} x={126 + k * 54} y={y + slot * 30} w={40} h={28} tone={s.cache[slot] === s.page ? s.hit ? tone.done : tone.now : tone.rest} strong={s.cache[slot] === s.page} dash={!s.cache[slot]}>{s.cache[slot] ?? ''}</Slot>)}<Note x={146 + k * 54} y={y + 76} color={s.hit ? tone.done : tone.wrong}>{s.hit ? 'hit' : 'miss'}</Note></g>)}</g>; };
  return <><Note x={8} y={20} anchor="start">asked for</Note>{requests.map((page, k) => <Label key={k} x={146 + k * 54} y={20} size={14} mono>{page}</Label>)}{block(32, 'lru', 'oldest use out')}{block(134, 'farthest', 'knows the future')}</>;
}

function OneTraceOneRatio() {
  const names = { lesson: 'A B C A B', loop: 'A B C, three times', local: 'A B A A B C C B C' };
  return <><Mark x={8} y={18} anchor="start">Misses with two slots</Mark>{Object.entries(names).map(([key, name], k) => { const [a, b] = ['lru', 'farthest'].map(p => tracePaging(pageTraces[key], 2, p).at(-1).misses); const y = 36 + k * 50; return <g key={key}><Note x={8} y={y + 22} anchor="start">{name}</Note>{[[a, tone.now, 0], [b, tone.aid, 18]].map(([v, t, dy]) => <g key={dy}><rect x="148" y={y + dy} width={v * 17} height="15" fill={t} fillOpacity=".4" stroke={t} /><Label x={156 + v * 17} y={y + dy + 13} anchor="start" size={13} mono>{v}</Label></g>)}<Mark x={388} y={y + 22} anchor="end">{`ratio ${(a / b).toFixed(2)}`}</Mark></g>; })}<Mark x={120} y={204} color={tone.now}>top: least recent out</Mark><Mark x={294} y={204} color={tone.aid}>below: best possible</Mark></>;
}

function TieKey() {
  return <><Mark x={8} y={18} anchor="start">Two records at time 3</Mark><Slot x={8} y={30} w={160} tone={tone.now} strong>3 · sensor b · e1</Slot><Slot x={8} y={66} w={160} tone={tone.now} strong>3 · sensor a · e7</Slot><Mark x={286} y={18}>sorted by time only</Mark><Slots x={214} y={30} w={36} items={['e4', 'e9', { v: '?', tone: tone.wrong, strong: true }, { v: '?', tone: tone.wrong, strong: true }]} /><Mark x={286} y={92}>by time, then sensor</Mark><Slots x={214} y={104} w={36} items={['e4', 'e9', { v: 'e7', tone: tone.done, strong: true }, { v: 'e1', tone: tone.done, strong: true }]} /><Note x={200} y={164}>a full key gives every replay the same order</Note></>;
}

const stream = [['e7', 3], ['e4', 1], ['e1', 3], ['e4', 1], ['e9', 2]];
function StreamToReplay() {
  const kept = stream.filter(([id], k) => stream.findIndex(([other]) => other === id) === k);
  const sorted = [...kept].sort((p, q) => p[1] - q[1]);
  const cells = (y, list, paint = () => ({ tone: tone.data })) => <Slots x={112} y={y} w={56} items={list.map(([id, t], k) => ({ v: `${id}@${t}`, ...paint(k) }))} />;
  return <><Mark x={8} y={34} anchor="start">arrivals</Mark>{cells(14, stream, k => k === 3 ? { tone: tone.wrong, dash: true } : { tone: tone.data })}<Mark x={8} y={90} anchor="start">map of IDs</Mark>{cells(70, kept, () => ({ tone: tone.aid }))}<Mark x={8} y={146} anchor="start">stable sort</Mark>{cells(126, sorted, () => ({ tone: tone.done, strong: true }))}<Arrow x1={226} y1={46} x2={226} y2={66} color={tone.now} /><Arrow x1={226} y1={102} x2={226} y2={122} color={tone.now} /><Note x={370} y={90}>4 kept</Note><Note x={200} y={182}>e7 still comes before e1, as it did on arrival</Note></>;
}

function PlanOrWait() {
  const px = t => 90 + t * 92;
  const job = (y, from, to, text, t, strong, dash) => <Slot x={px(from) + 1} y={y} w={(to - from) * 92 - 2} h={28} mono={false} tone={t} strong={strong} dash={dash}>{text}</Slot>;
  return <><Mark x={8} y={42} anchor="start">finish first</Mark>{job(24, 0, 1, 'A: 2', tone.now, true)}{job(24, 1, 3, 'B: 3', tone.now, true)}<Mark x={8} y={88} anchor="start">best value</Mark>{job(70, 0, 3, 'C: 8', tone.done, true)}<Mark x={8} y={134} anchor="start">C needs A</Mark>{job(116, 0, 1, 'A: 2', tone.now, true)}{job(116, 1, 3, 'C cannot start at 1', tone.wrong, false, true)}{[0, 1, 2, 3].map(t => <Label key={t} x={px(t)} y={164} size={13} mono tone={c.muted}>{t}</Label>)}<Note x={200} y={188}>one added rule turns the 8-point plan into an illegal one</Note></>;
}

export default {
  'choosing-under-limits': [170, CheckOrFind],
  'known-or-not': [224, KnownOrNot],
  'two-sizes': [150, TwoSizes],
  'complexity-and-reductions': [178, WhichWay],
  'sum-to-knapsack': [188, SumToKnapsack],
  'approximation-and-online': [156, TakeBothEnds],
  'cache-replay': [220, CacheReplay],
  'one-trace-one-ratio': [214, OneTraceOneRatio],
  'tie-key': [174, TieKey],
  'scenario-design-review': [192, StreamToReplay],
  'plan-or-wait': [198, PlanOrWait],
};
