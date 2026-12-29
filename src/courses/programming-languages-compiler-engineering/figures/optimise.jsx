import React from 'react';
import { lowered } from '../calx/pipeline.js';
import { livenessSteps } from '../labs/models.js';
import { Arrow, c, Code, Cross, Label, loop, Mark, Note, Path, Slot, Tick, tone } from './parts.jsx';

function SameFromOutside() {
  return <>
    <Code x={8} y={30} w={148} lines={['t1 = mul 3, 4', 'a = add 2, t1', 'dead = add a, 1', 't2 = mul a, 2', 'ret t2']} row={23} /><Code x={244} y={76} w={148} lines={['ret 28']} row={23} /><Mark x={82} y={20}>5 instructions</Mark><Mark x={318} y={66}>1 instruction</Mark>
    <Arrow x1={164} y1={92} x2={236} y2={92} color={tone.b} width={2.6} /><Mark x={200} y={80} color={tone.b}>rewrite</Mark>
    {[82, 318].map(x => <g key={x}><Arrow x1={x} y1={x === 82 ? 156 : 110} x2={x} y2={178} color={tone.good} /><Slot x={x - 50} y={180} w={100} h={32} tone={tone.good} strong mono={false}>returns 28</Slot></g>)}<Mark x={200} y={201} color={tone.good}>no difference</Mark>
  </>;
}

function MayItGo() {
  const row = (y, before, after, ok, why) => <g><Slot x={8} y={y} w={84} h={32} tone={tone.a}>{before}</Slot><Arrow x1={94} y1={y + 16} x2={122} y2={y + 16} color={c.axis} /><Slot x={124} y={y} w={66} h={32} tone={ok ? tone.good : tone.bad} dash={!ok}>{after}</Slot>{ok ? <Tick x={212} y={y + 16} /> : <Cross x={212} y={y + 16} />}<Mark x={230} y={y + 21} anchor="start">{why}</Mark></g>;
  return <>{row(10, 'x * 0', '0', true, 'true for every x')}{row(56, 'x / 0', 'gone', false, 'the trap would vanish')}{row(102, 'a / b', 'earlier', false, 'might trap too soon')}</>;
}

const passes = livenessSteps(lowered(loop.source, loop.inputs).module.functions[0]);
const afterPass = n => passes.filter(step => step.pass === n).at(-1).sets;
const names = ['i', 'n', 's'];
function SetsSettle() {
  const work = { B0: 's = 0, i = 1', B1: 'is i ≤ n?', B2: 'add and step', B3: 'return s' };
  return <>
    <Mark x={76} y={20}>block</Mark>{[1, 2, 3].map(n => <Mark key={n} x={188 + (n - 1) * 84} y={20}>{`pass ${n}`}</Mark>)}
    {Object.keys(work).map((label, r) => <g key={label}><Slot x={8} y={32 + r * 40} w={124} h={32} tone={label === 'B1' ? tone.b : tone.a} mono={false}>{`${label}: ${work[label]}`}</Slot>
      {[1, 2, 3].map(n => names.map((name, k) => { const live = afterPass(n)[label].in.includes(name); const fresh = live && n > 1 && !afterPass(n - 1)[label].in.includes(name); return <Slot key={`${n}${name}`} x={152 + (n - 1) * 84 + k * 24} y={34 + r * 40} w={22} h={28} tone={fresh ? tone.hold : live ? tone.good : tone.rest} strong={live} dash={!live}>{live ? name : ''}</Slot>; }))}</g>)}
    <Mark x={272} y={210} color={tone.hold}>n arrives round the loop</Mark><Note x={392} y={227} anchor="end">no change: done</Note>
  </>;
}

function NeededLater() {
  const steps = [['s = 5', 'write'], ['i = 1', ''], ['t = s + i', 'read'], ['s = 9', 'write'], ['return s', 'read']];
  const x = k => 44 + k * 78;
  return <>
    {steps.map(([text, kind], k) => <g key={text}><Slot x={x(k) - 37} y={32} w={74} h={32} tone={text.includes('s') ? tone.a : tone.rest}>{text}</Slot><Note x={x(k)} y={22}>{kind && `${kind} s`}</Note></g>)}
    <path d={`M${x(0)} 92H${x(2)}`} stroke={tone.good} strokeWidth="12" strokeOpacity=".5" /><path d={`M${x(2)} 92H${x(3)}`} stroke={tone.rest} strokeWidth="2" strokeDasharray="4 4" /><path d={`M${x(3)} 92H${x(4)}`} stroke={tone.good} strokeWidth="12" strokeOpacity=".5" />
    <Mark x={x(1)} y={122} color={tone.good}>5 is still needed</Mark><Mark x={x(2) + 39} y={82}>not needed</Mark><Mark x={x(3) + 30} y={122} color={tone.good}>9 is needed</Mark>
  </>;
}

function ThroughOneBlock() {
  const set = (y, items, words) => <g>{items.map(([v, live], k) => <Slot key={k} x={16 + k * 36} y={y} w={32} h={30} tone={live ? tone.good : tone.rest} strong={live} dash={!live}>{v}</Slot>)}<Mark x={136} y={y + 20} anchor="start">{words}</Mark></g>;
  return <>
    {set(154, [['', false], ['t', true], ['n', true]], 'needed after the block, out')}<Arrow x1={68} y1={150} x2={68} y2={132} color={tone.good} />
    <rect x={8} y={62} width="384" height="68" rx="7" fill={tone.b} fillOpacity=".08" stroke={tone.b} strokeWidth="1.8" /><Label x={22} y={101} anchor="start" size={14} mono>t = s + 1</Label><Mark x={136} y={88} anchor="start">writes t: take t out</Mark><Mark x={136} y={112} anchor="start">reads s: put s in</Mark>
    <Arrow x1={68} y1={60} x2={68} y2={44} color={tone.good} />{set(12, [['s', true], ['', false], ['n', true]], 'needed before the block, in')}
  </>;
}

function FoldingChain() {
  const rows = [['t1 = mul 3, 4', 't1 = 12'], ['a = add 2, t1', 'a = 14'], ['t2 = mul a, 2', 't2 = 28'], ['ret t2', 'ret 28']];
  return <>{rows.map(([before, after], k) => <g key={k}><Slot x={8} y={10 + k * 46} w={134} h={32} tone={tone.rest}>{before}</Slot><Arrow x1={144} y1={26 + k * 46} x2={196} y2={26 + k * 46} color={tone.b} /><Slot x={198} y={10 + k * 46} w={90} h={32} tone={tone.good} strong>{after}</Slot>{k < 3 && <Path points={[[288, 26 + k * 46], [314, 26 + k * 46], [314, 50 + k * 46], [160, 50 + k * 46], [142, 60 + k * 46]]} color={tone.good} width={1.8} dash="4 3" />}</g>)}<Mark x={324} y={46} anchor="start" color={tone.good}>12 goes in</Mark><Mark x={324} y={92} anchor="start" color={tone.good}>14 goes in</Mark><Mark x={324} y={138} anchor="start" color={tone.good}>28 goes in</Mark></>;
}

function FoldOne() {
  const row = (y, op, out, words, ok) => <g><Slot x={8} y={y} w={184} h={32} tone={tone.a}>{op}</Slot><Arrow x1={194} y1={y + 16} x2={222} y2={y + 16} color={ok ? tone.good : tone.bad} /><Slot x={224} y={y} w={102} h={32} tone={ok ? tone.good : tone.bad} strong>{out}</Slot><Note x={334} y={y + 21} anchor="start">{words}</Note></g>;
  return <>{row(10, 'mul 3, 4', '12', 'folded', true)}{row(54, 'add 2147483647, 1', '-2147483648', 'wrapped', true)}{row(98, 'div 10, 0', 'div 10, 0', 'must trap', false)}</>;
}

function KeepWhatIsUsed() {
  const put = (x, y, v, live) => <Slot x={x} y={y} w={v.length * 8 + 14} h={30} tone={live ? tone.good : tone.rest} strong={live} dash={!live}>{v}</Slot>;
  return <>
    {put(14, 138, 't1 = mul 3, 4', true)}{put(100, 82, 'a = add 2, t1', true)}{put(40, 20, 't2 = mul a, 2', true)}{put(186, 20, 'ret t2', true)}{put(256, 138, 'dead = add a, 1', false)}
    <Path points={[[184, 35], [160, 35]]} color={tone.good} width={2.6} /><Path points={[[100, 50], [140, 80]]} color={tone.good} width={2.6} /><Path points={[[130, 112], [90, 136]]} color={tone.good} width={2.6} /><path d="M286 136L206 114" stroke={tone.rest} strokeWidth="1.8" strokeDasharray="4 3" />
    <Mark x={252} y={40} anchor="start" color={tone.good}>start here</Mark><Note x={326} y={124}>never reached: remove</Note>
  </>;
}

function MoveOut() {
  const box = (x, y, name, lines, color) => <g><Mark x={x} y={y - 7} anchor="start">{name}</Mark><Code x={x} y={y} w={168} lines={lines} row={24} /><path d={`M${x} ${y + 5}v${lines.length * 24}`} stroke={color} strokeWidth="4" /></g>;
  return <>
    {box(8, 30, 'before the loop', ['a = add n, 1'], tone.a)}{box(8, 92, 'in the loop, 10 times', [{ text: 'k = mul a, 4', tone: tone.hold, strong: true }, 't2 = add s, k', 's = add t2, i', 'i = add i, 1'], tone.b)}
    {box(224, 30, 'before the loop', ['a = add n, 1', { text: 'k = mul a, 4', tone: tone.good, strong: true }], tone.a)}{box(224, 116, 'in the loop, 10 times', ['t2 = add s, k', 's = add t2, i', 'i = add i, 1'], tone.b)}
    <Path points={[[178, 109], [202, 109], [202, 72], [222, 72]]} color={tone.good} width={2.6} /><Note x={92} y={218}>10 multiplications</Note><Mark x={308} y={218} color={tone.good}>1 multiplication</Mark>
  </>;
}

function SameKey() {
  return <>
    <Code x={8} y={16} w={148} lines={[{ text: 't1 = mul x, x', tone: tone.good }, 'a = add t1, 1', { text: 't2 = mul x, x', tone: tone.bad }, 'b = add t2, 2']} row={28} />
    <Path points={[[160, 35], [228, 48]]} color={tone.good} /><Path points={[[160, 91], [228, 70]]} color={tone.bad} /><Slot x={230} y={42} w={98} h={34} tone={tone.hold} strong>mul, x, x</Slot><Note x={279} y={32}>one key</Note><Mark x={336} y={64} anchor="start">held in t1</Mark>
    <Mark x={176} y={116} anchor="start" color={tone.good}>so b = add t1, 2</Mark><Note x={176} y={134} anchor="start">and the second mul goes away</Note>
  </>;
}

function CallReplaced() {
  return <>
    <Code x={8} y={12} w={150} lines={['fn twice(v) {', '  return v + v;', '}', { text: 'print twice(21);', tone: tone.hold }]} row={26} /><Arrow x1={164} y1={66} x2={192} y2={66} color={c.axis} width={2.4} />
    <Slot x={196} y={50} w={118} h={32} tone={tone.b} strong>print 21 + 21;</Slot><Arrow x1={255} y1={84} x2={255} y2={104} color={tone.good} /><Slot x={210} y={106} w={90} h={32} tone={tone.good} strong>print 42;</Slot><Note x={255} y={40}>the body, copied in</Note><Note x={308} y={127} anchor="start">now it folds</Note>
  </>;
}

export default {
  'what-optimisers-may-change': [222, SameFromOutside], 'may-it-go': [146, MayItGo],
  'dataflow-analysis': [236, SetsSettle], 'needed-later': [134, NeededLater], 'through-one-block': [194, ThroughOneBlock],
  'local-optimisations': [192, FoldingChain], 'fold-one': [142, FoldOne], 'keep-what-is-used': [180, KeepWhatIsUsed],
  'global-optimisations': [228, MoveOut], 'same-key': [148, SameKey], 'call-replaced': [150, CallReplaced],
};
