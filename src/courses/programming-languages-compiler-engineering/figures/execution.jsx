import React from 'react';
import { Arrow, c, Code, Mark, Note, parsed, Path, Pile, Slot, Tick, tone, Tree, treeData } from './parts.jsx';

function ValuesClimb() {
  return <>
    <Tree root={{ v: 'let a', tone: tone.a, note: 'a holds 14', noteTone: tone.good, kids: [{ v: '+', note: '14', noteTone: tone.good, kids: ['2', { v: '*', note: '12', noteTone: tone.good, kids: ['3', '4'] }] }] }} x={60} y={24} w={210} level={48} />
    <Arrow x1={356} y1={170} x2={356} y2={30} color={tone.good} width={3} /><Mark x={346} y={66} anchor="end">third: store it</Mark><Mark x={346} y={112} anchor="end">second: add</Mark><Mark x={346} y={150} anchor="end">first: multiply</Mark>
  </>;
}

function ThreeThings() {
  return <>
    <Mark x={74} y={18}>values of variables</Mark><Slot x={20} y={32} w={108} h={30} tone={tone.a}>k holds 2</Slot><Slot x={20} y={68} w={108} h={30} tone={tone.a} dash>k holds 3</Slot><Note x={74} y={118}>one k for each call</Note>
    <Mark x={204} y={18}>where to go on</Mark><Code x={154} y={32} w={100} lines={['k *', { text: 'fact(…)', tone: tone.hold, strong: true }]} row={26} /><Note x={204} y={118}>after the call</Note>
    <Mark x={334} y={18}>output so far</Mark><Code x={284} y={32} w={100} lines={['12', '7']} row={26} /><Note x={334} y={118}>in order</Note>
  </>;
}

function StopAtBudget() {
  return <>
    <path d="M12 52H346" stroke={c.axis} strokeWidth="2" />{Array.from({ length: 16 }, (_, k) => <path key={k} d={`M${16 + k * 21} 46a9 9 0 1 1 14 0`} fill="none" stroke={tone.a} strokeWidth="2" />)}
    <path d="M350 18V84" stroke={tone.hold} strokeWidth="4" /><Mark x={386} y={104} anchor="end" color={tone.hold}>budget used up</Mark><Note x={12} y={78} anchor="start">while (true) goes round and round</Note><Note x={386} y={122} anchor="end">stop, with a message</Note>
  </>;
}

const guard = parsed('return n != 0 && 10 / n > 2;', ['n']).body[0].value;
function SkippedSide() {
  const right = guard.right;
  const inside = node => { const seen = []; const walk = n => { seen.push(n); [n.left, n.right].filter(Boolean).forEach(walk); }; walk(node); return seen; };
  const skipped = inside(right);
  return <>
    <Tree root={treeData(guard, node => skipped.includes(node) ? { dash: true, tone: tone.rest } : node === guard ? { note: 'false', noteTone: tone.good } : node === guard.left ? { note: 'false', noteTone: tone.good } : node.name === 'n' ? { note: '0', noteBelow: true, noteTone: tone.good } : {})} x={8} y={26} w={330} level={52} />
    <Mark x={338} y={72} anchor="start">skipped</Mark><Note x={108} y={196}>n is 0</Note><Note x={270} y={216}>the division never happens</Note>
  </>;
}

function ReturnLeaves() {
  const box = (x, y, w, h, name) => <g><rect x={x} y={y} width={w} height={h} rx="6" fill={tone.b} fillOpacity=".06" stroke={tone.b} strokeWidth="1.7" /><Mark x={x + 9} y={y + 18} anchor="start">{name}</Mark></g>;
  return <>
    {box(8, 8, 270, 150, 'call of f')}{box(24, 34, 238, 112, 'while')}{box(40, 60, 206, 74, 'if')}<Slot x={56} y={88} w={96} h={32} tone={tone.good} strong>return 7;</Slot>
    <Path points={[[154, 104], [316, 104]]} color={tone.good} width={3} /><Mark x={324} y={98} anchor="start">the caller</Mark><Mark x={324} y={115} anchor="start">gets 7</Mark><Note x={200} y={182}>one return leaves all three at once</Note>
  </>;
}

function OneYardstick() {
  return <>
    <Slot x={136} y={12} w={128} h={36} tone={tone.good} strong mono={false}>tree interpreter</Slot><Note x={200} y={66}>short enough to check by reading</Note>
    {['intermediate code', 'bytecode', 'registers'].map((name, k) => <g key={name}><path d={`M${72 + k * 128} 110V${k === 1 ? 76 : 84}H200`} fill="none" stroke={tone.rest} strokeWidth="1.8" strokeDasharray="4 3" /><Slot x={10 + k * 129} y={110} w={122} h={34} tone={tone.a} mono={false}>{name}</Slot><Tick x={71 + k * 129} y={160} /></g>)}
    <Note x={200} y={190}>each must give the same output, result and traps</Note>
  </>;
}

const factStack = [['main'], ['main', 'k = 3'], ['main', 'k = 3', 'k = 2'], ['main', 'k = 3', 'k = 2', 'k = 1'], ['main', 'k = 3', 'k = 2'], ['main', 'k = 3'], ['main']];
function StackOverTime() {
  return <>
    {factStack.map((frames, k) => <g key={k}><Pile x={9 + k * 56} base={138} w={46} h={26} items={frames.map((v, i) => ({ v, tone: i === frames.length - 1 ? tone.hold : tone.a, strong: i === frames.length - 1, mono: false }))} /></g>)}
    {[['', 0], ['1', 4], ['2', 5], ['6', 6]].map(([v, k]) => v && <g key={k}><Mark x={32 + k * 56} y={158} color={tone.good}>{`gets ${v}`}</Mark></g>)}
    <Mark x={88} y={20}>calls add a frame</Mark><Mark x={318} y={20}>returns remove one</Mark><Note x={200} y={184}>time runs to the right, and the top frame is the one that runs</Note>
  </>;
}

function InsideFrame() {
  const rows = [['parameter k', '2'], ['result of fact(k − 1)', 'not yet'], ['where to go on', 'the * in fact(3)'], ['saved for the caller', 'its registers']];
  return <>
    <Mark x={218} y={18}>the frame of fact(2)</Mark>{rows.map(([name, v], k) => <g key={name}><Note x={172} y={48 + k * 34} anchor="end">{name}</Note><Slot x={182} y={28 + k * 34} w={132} h={32} tone={k === 1 ? tone.rest : k === 2 ? tone.hold : tone.a} dash={k === 1} mono={false}>{v}</Slot></g>)}
    <path d="M326 28V162" stroke={c.axis} strokeWidth="2" /><path d="M320 28h12M320 162h12" stroke={c.axis} strokeWidth="2" /><Note x={336} y={92} anchor="start">size</Note><Note x={336} y={109} anchor="start">is fixed</Note>
  </>;
}

function AgreedPlaces() {
  return <>
    <Slot x={8} y={40} w={100} h={74} tone={tone.a} mono={false}>caller</Slot><Slot x={292} y={40} w={100} h={74} tone={tone.b} mono={false}>called function</Slot>
    <Slot x={160} y={30} w={80} h={34} tone={tone.hold} strong mono={false}>register 1</Slot><Arrow x1={110} y1={47} x2={158} y2={47} color={tone.a} /><Arrow x1={242} y1={47} x2={290} y2={47} color={tone.a} /><Mark x={200} y={20}>the argument, 3</Mark>
    <Slot x={160} y={90} w={80} h={34} tone={tone.hold} strong mono={false}>register 1</Slot><Arrow x1={290} y1={107} x2={242} y2={107} color={tone.good} /><Arrow x1={158} y1={107} x2={110} y2={107} color={tone.good} /><Mark x={200} y={142}>the result, 6</Mark>
    <Note x={200} y={168}>an example agreement: both sides must follow the same one</Note>
  </>;
}

export default {
  'running-a-program': [186, ValuesClimb], 'three-things-to-keep': [130, ThreeThings], 'stop-at-budget': [132, StopAtBudget],
  'tree-walking-interpreters': [226, SkippedSide], 'return-leaves': [192, ReturnLeaves], 'one-yardstick': [200, OneYardstick],
  'stack-frames': [194, StackOverTime], 'inside-a-frame': [174, InsideFrame], 'agreed-places': [178, AgreedPlaces],
};
