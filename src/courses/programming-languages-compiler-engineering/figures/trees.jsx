import React from 'react';
import { wholeTree } from './scanning.jsx';
import { Arrow, c, chipCentres, Chips, Code, Cross, Label, Mark, Note, parsed, Path, Slot, tone, Tree, treeData } from './parts.jsx';

const value = source => treeData(parsed(`return ${source};`).body[0].value);

function SameTokensTwoTrees() {
  return <>
    <Mark x={98} y={18} mono>2 + 3 * 4</Mark><Mark x={302} y={18} mono>(2 + 3) * 4</Mark>
    <Tree root={value('2 + 3 * 4')} x={6} y={50} w={186} /><Tree root={value('(2 + 3) * 4')} x={210} y={50} w={186} /><path d="M201 10V166" stroke={c.grid} strokeWidth="1.5" />
    <Mark x={98} y={192} color={tone.good}>14</Mark><Mark x={302} y={192} color={tone.good}>20</Mark>
  </>;
}

function FunctionsBuildTree() {
  const call = (x, y, w, h, name, color) => <g><rect x={x} y={y} width={w} height={h} rx="6" fill={color} fillOpacity=".08" stroke={color} strokeWidth="1.7" /><Mark x={x + 9} y={y + 18} anchor="start">{name}</Mark></g>;
  return <>
    {call(8, 10, 236, 158, 'read a return statement', tone.b)}{call(20, 40, 212, 116, 'read an expression', tone.b)}{call(32, 100, 188, 44, 'read the part after +', tone.a)}
    <Chips x={32} y={64} h={26} items={['2', { v: '+', tone: tone.b }]} /><Chips x={176} y={112} h={24} items={['3']} />
    <Arrow x1={248} y1={88} x2={276} y2={88} color={c.axis} /><Tree root={['return', ['+', '2', '3']]} x={276} y={36} w={118} level={48} />
    <Note x={334} y={176}>each call hands back</Note><Note x={334} y={193}>one finished piece</Note>
  </>;
}

const powers = [['2'], ['+', 5], ['3'], ['*', 6], ['4']];
function Climb() {
  const py = v => 150 - (v - 4) * 40;
  return <>
    {powers.map(([v, power], k) => { const x = 56 + k * 50; return power ? <g key={k}><rect x={x} y={py(power)} width="36" height={150 - py(power)} fill={tone.b} fillOpacity=".25" stroke={tone.b} strokeWidth="1.8" /><Mark x={x + 18} y={py(power) - 7} color={tone.b}>{power}</Mark><Label x={x + 18} y={170} size={14} mono>{v}</Label></g> : <Label key={k} x={x + 18} y={170} size={14} mono>{v}</Label>; })}
    <path d="M40 150H308" stroke={c.axis} strokeWidth="2" />
    <path d={`M148 ${py(6)}H308`} stroke={tone.hold} strokeWidth="2.4" strokeDasharray="5 3" /><Mark x={314} y={66} anchor="start" color={tone.hold}>at least 6</Mark><Note x={314} y={84} anchor="start">after the +</Note>
    <Note x={8} y={30} anchor="start">binding power</Note><Mark x={314} y={132} anchor="start">* gets in, so</Mark><Mark x={314} y={150} anchor="start">3 * 4 is first</Mark>
  </>;
}

function CallsNest() {
  const items = [['parseStatement', 'while', 0], ['parseExpression', 'i <= n', 1], ['parseBlock', '{ … }', 1], ['parseStatement', 's = s + i;', 2], ['parseStatement', 'i = i + 1;', 2]];
  return <>{items.map(([name, text, depth], k) => <g key={k}>{depth > 0 && <path d={`M${20 + (depth - 1) * 30} ${depth === 1 && k === 2 ? 36 : 36 + (k - 1) * 34 - (k === 4 ? 34 : 0)}V${25 + k * 34}H${32 + (depth - 1) * 30}`} fill="none" stroke={c.axis} strokeWidth="1.8" />}<Slot x={8 + depth * 30} y={10 + k * 34} w={134} h={27} tone={tone.b}>{name}</Slot><Label x={244} y={28 + k * 34} anchor="start" size={13} mono>{text}</Label></g>)}<Note x={200} y={192}>a call further in finishes before the call around it</Note></>;
}

function ParenthesesRestart() {
  const items = [{ v: '(', tone: tone.hold }, '2', { v: '+', tone: tone.b }, '3', { v: ')', tone: tone.hold }, { v: '*', tone: tone.b }, '4'];
  const at = chipCentres(16, items);
  return <>
    <Chips x={16} y={40} items={items} /><path d={`M${at[1] - 10} 76v8H${at[3] + 10}v-8`} fill="none" stroke={tone.hold} strokeWidth="2.2" /><Mark x={at[2]} y={102} color={tone.hold}>any power may</Mark><Mark x={at[2]} y={119} color={tone.hold}>start here again</Mark><Mark x={at[2]} y={26}>read as one part</Mark>
    <Arrow x1={226} y1={54} x2={252} y2={54} color={c.axis} /><Tree root={value('(2 + 3) * 4')} x={246} y={24} w={150} level={46} />
  </>;
}

const thin = node => ({ ...node, dash: /[ETF]/.test(node.v), strong: !/[ETF]/.test(node.v), tone: /[ETF]/.test(node.v) ? tone.rest : /\d/.test(node.v) ? tone.a : tone.b, kids: node.kids?.map(thin) });
function DropTheRest() {
  return <>
    <Mark x={118} y={16}>parse tree: 13 nodes</Mark><Mark x={326} y={16}>AST: 5 nodes</Mark>
    <Tree root={thin(wholeTree)} x={2} y={40} w={240} level={40} h={24} /><Arrow x1={240} y1={118} x2={262} y2={118} color={c.axis} /><Tree root={value('2 + 3 * 4')} x={262} y={74} w={132} level={48} />
    <Note x={326} y={214}>only what has meaning</Note>
  </>;
}

function NodeCard() {
  return <>
    <Mark x={8} y={20} anchor="start">line 1 of the program</Mark><Chips x={8} y={30} items={[{ v: 'let', tone: tone.rest }, { v: 'a', tone: tone.rest }, { v: '=', tone: tone.rest }, { v: '2 + 3 * 4', tone: tone.hold, strong: true }]} />
    <path d="M176 62V98H214" fill="none" stroke={tone.hold} strokeWidth="2" strokeDasharray="4 3" />
    <rect x={214} y={66} width="178" height="128" rx="7" fill={tone.b} fillOpacity=".08" stroke={tone.b} strokeWidth="1.8" /><Mark x={303} y={86}>addition node</Mark>
    {[['operator', '+'], ['left', '2'], ['right', '3 * 4'], ['position', '1:11'], ['type', 'int']].map(([name, v], k) => <g key={name}><Note x={284} y={107 + k * 19} anchor="end">{name}</Note><Label x={294} y={107 + k * 19} anchor="start" size={13} mono tone={k === 4 ? tone.good : c.ink}>{v}</Label></g>)}
    <Note x={8} y={126} anchor="start">Line 1, column 11 is the +.</Note><Mark x={8} y={150} anchor="start" color={tone.good}>The checker adds the type.</Mark>
  </>;
}

function RewriteElseIf() {
  const code = (x, lines) => <Code x={x} y={26} w={176} lines={lines} row={19} />;
  return <>
    <Mark x={96} y={16}>what the author writes</Mark>{code(8, ['if (a) {', '  print 1;', { text: '} else if (b) {', tone: tone.hold, strong: true }, '  print 2;', '}'])}
    <Arrow x1={188} y1={78} x2={212} y2={78} color={c.axis} width={2.4} /><Mark x={304} y={16}>what the tree holds</Mark>{code(216, ['if (a) {', '  print 1;', { text: '} else {', tone: tone.good }, { text: '  if (b) {', tone: tone.good }, '    print 2;', '  }', '}'])}
  </>;
}

function RestartAtSemicolon() {
  const first = ['let', 'b', '=', '(', 'a', '*', '2'].map(v => ({ v, tone: tone.rest })); const second = ['print', 'a', ';'].map(v => ({ v, tone: tone.good }));
  const items = [...first, { v: ';', tone: tone.bad, strong: true }, ...second]; const at = chipCentres(18, items);
  return <>
    <Chips x={18} y={52} items={items} /><Mark x={at[7]} y={22} color={tone.bad}>) was expected here</Mark><path d={`M${at[7]} 28v20`} stroke={tone.bad} strokeWidth="2.2" />
    <Path points={[[at[7], 84], [at[7], 106], [at[8], 106], [at[8], 86]]} color={tone.good} width={2.4} /><Mark x={at[8] + 8} y={112} anchor="start" color={tone.good}>starts afresh</Mark>
    <Note x={at[3]} y={112}>error noted, then on to the ;</Note>
  </>;
}

function PointAtFault() {
  const text = 'let b: int = (a * 2;';
  const cell = 8.1; const x = 30;
  return <>
    <rect x={8} y={12} width="384" height="116" rx="6" fill={c.plot} stroke={c.axis} strokeWidth="1.5" /><Label x={x} y={42} anchor="start" size={13} mono>{text}</Label>
    <Path points={[[x + 13.5 * cell, 74], [x + 13.5 * cell, 50]]} color={tone.hold} /><Mark x={x + 13.5 * cell} y={90} color={tone.hold}>opened here</Mark><Path points={[[x + 19.5 * cell, 60], [x + 19.5 * cell, 50]]} color={tone.bad} plain /><path d={`M${x + 19.5 * cell} 50V60H224`} fill="none" stroke={tone.bad} strokeWidth="2" /><Mark x={230} y={64} anchor="start" color={tone.bad}>found ; at 2:20</Mark>
    <Note x={20} y={116} anchor="start">Expected ) to close the bracket</Note>
  </>;
}

function OneFaultManyMessages() {
  const code = ['let total: int = ;', 'print total;', 'let b: int = total + 1;', 'return total;'];
  return <>
    <Code x={8} y={30} w={196} lines={code.map((text, k) => ({ text, tone: k ? undefined : tone.bad, strong: !k }))} row={28} />
    <Mark x={252} y={20}>checking on</Mark><Mark x={346} y={20}>stopping</Mark>
    {[0, 1, 2, 3].map(k => <g key={k}>{k ? <><Cross x={252} y={49 + k * 28} tone={tone.bad} /><path d="M334 0h24" transform={`translate(0 ${49 + k * 28})`} stroke={tone.rest} strokeWidth="2" /></> : <><Cross x={252} y={49} /><Cross x={346} y={49} /></>}</g>)}
    <Mark x={252} y={174} color={tone.bad}>4 messages</Mark><Mark x={346} y={174} color={tone.good}>1 message</Mark><Note x={104} y={174}>there is one real mistake</Note>
  </>;
}

export default {
  'from-tokens-to-trees': [204, SameTokensTwoTrees], 'functions-build-tree': [202, FunctionsBuildTree],
  'recursive-descent': [184, Climb], 'calls-nest': [202, CallsNest], 'parentheses-restart': [138, ParenthesesRestart],
  'abstract-syntax-trees': [226, DropTheRest], 'node-card': [202, NodeCard], 'else-if-rewritten': [176, RewriteElseIf],
  'syntax-errors': [124, RestartAtSemicolon], 'point-at-fault': [140, PointAtFault], 'one-fault-many-messages': [184, OneFaultManyMessages],
};
