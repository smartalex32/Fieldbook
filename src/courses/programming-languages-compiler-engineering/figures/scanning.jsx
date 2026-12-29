import React from 'react';
import { Arrow, c, Chips, chipCentres, Label, Mark, Note, Path, Slot, Slots, tone, Tree } from './parts.jsx';

const cells = (text, colorOf) => [...text].map((v, k) => ({ v: v === ' ' ? '' : v, tone: colorOf(k), dash: v === ' ' }));

function GroupCharacters() {
  const text = 'count <= 42';
  const group = [[0, 5, 'name', tone.a], [6, 8, 'operator', tone.b], [9, 11, 'integer', tone.good]];
  const cell = 34;
  const find = k => group.find(([from, to]) => k >= from && k < to);
  return <>
    <Mark x={12} y={18} anchor="start">11 characters</Mark><Slots x={12} y={28} w={cell} h={30} items={cells(text, k => find(k)?.[3] ?? tone.rest)} />
    {group.map(([from, to, name, color]) => { const x1 = 12 + from * cell; const x2 = 12 + to * cell; const mid = (x1 + x2) / 2; return <g key={name}><path d={`M${x1 + 3} 64v8H${x2 - 3}v-8`} fill="none" stroke={color} strokeWidth="2.2" /><Arrow x1={mid} y1={73} x2={mid} y2={96} color={color} /><Slot x={mid - 38} y={98} w={76} h={32} tone={color} strong>{text.slice(from, to)}</Slot><Mark x={mid} y={148}>{name}</Mark></g>; })}
    <Mark x={12} y={176} anchor="start">3 tokens</Mark><Note x={388} y={176} anchor="end">the spaces are dropped</Note>
  </>;
}

function WhereItStarts() {
  const text = 'return totl + 1;';
  const cell = 22.6;
  const x = 24;
  return <>
    <Label x={16} y={56} size={13} mono tone={c.muted}>2</Label><Slots x={x} y={36} w={cell} h={30} items={[...text].map((v, k) => ({ v: v === ' ' ? '' : v, tone: k > 6 && k < 11 ? tone.bad : tone.rest, strong: k > 6 && k < 11 }))} />
    {[1, 8, 11, 16].map(col => <Mark key={col} x={x + (col - 0.5) * cell} y={26} mono color={col === 8 ? tone.bad : c.muted}>{col}</Mark>)}
    <Path points={[[x + 7.5 * cell, 98], [x + 7.5 * cell, 70]]} color={tone.bad} /><Mark x={x + 7.5 * cell + 12} y={94} anchor="start" color={tone.bad}>line 2, column 8: not declared</Mark>
    <Note x={200} y={130}>the token also remembers its length, 4 characters</Note>
  </>;
}

function FlatAndNested() {
  const bracket = (x1, x2, y, color) => <path d={`M${x1} ${y - 9}v9H${x2}v-9`} fill="none" stroke={color} strokeWidth="2.2" />;
  const inner = [{ v: '(' }, 'a', { v: '*' }, { v: '(' }, 'b', { v: '+' }, { v: '(' }, 'c', { v: ')' }, { v: ')' }, { v: ')' }].map(v => ({ v: v.v ?? v, tone: /[()]/.test(v.v ?? '') ? tone.hold : v.v ? tone.b : tone.a }));
  const at = chipCentres(36, inner);
  return <>
    <Mark x={8} y={18} anchor="start">A word: one simple pattern, left to right</Mark><Slots x={36} y={28} w={30} h={28} items={[...'total2'].map((v, k) => ({ v, tone: k ? tone.good : tone.a, strong: !k }))} />
    <Note x={51} y={76}>letter</Note><Note x={146} y={76}>letters or digits</Note>
    <Mark x={8} y={110} anchor="start">Brackets: pairs inside pairs, to any depth</Mark><Chips x={36} y={120} items={inner} />
    {bracket(at[6], at[8], 162, tone.hold)}{bracket(at[3], at[9], 172, tone.hold)}{bracket(at[0], at[10], 182, tone.hold)}
  </>;
}

function State({ x, y, name, end, color = tone.a }) {
  return <g><circle cx={x} cy={y} r={27} fill={c.plot} stroke={color} strokeWidth="2.2" />{end && <circle cx={x} cy={y} r={22.5} fill="none" stroke={color} strokeWidth="1.4" />}<Mark x={x} y={y + 5}>{name}</Mark></g>;
}
function TwoLoops() {
  const again = (x, y, words) => <g><path d={`M${x - 12} ${y - 24}C${x - 22} ${y - 58} ${x + 22} ${y - 58} ${x + 13} ${y - 30}`} fill="none" stroke={c.axis} strokeWidth="2" /><Arrow x1={x + 14} y1={y - 34} x2={x + 11} y2={y - 24} color={c.axis} /><Mark x={x + 32} y={y - 42} anchor="start">{words}</Mark></g>;
  return <>
    <State x={52} y={118} name="start" color={tone.rest} /><State x={232} y={66} name="name" end /><State x={232} y={178} name="integer" end color={tone.good} />
    <Arrow x1={78} y1={110} x2={204} y2={74} color={tone.a} /><Arrow x1={78} y1={126} x2={204} y2={170} color={tone.good} />
    <Mark x={134} y={76}>letter or _</Mark><Mark x={134} y={172}>digit</Mark>{again(232, 66, 'letter, digit or _')}{again(232, 178, 'digit')}
    <Note x={200} y={232}>a double ring marks where a token may end</Note>
  </>;
}

function LongestWins() {
  const row = (y, text, take, result, color) => <g><Slots x={16} y={y} w={30} h={30} items={[...text].map((v, k) => ({ v, tone: k < take ? color : tone.rest, strong: k < take }))} /><path d={`M18 ${y + 36}v7H${14 + take * 30}v-7`} fill="none" stroke={color} strokeWidth="2.2" /><Mark x={212} y={y + 12} anchor="start">{result[0]}</Mark><Note x={212} y={y + 30} anchor="start">{result[1]}</Note></g>;
  return <>{row(12, 'iffy', 4, ['one name, iffy', 'not the shorter if'], tone.a)}{row(72, 'if (', 2, ['the keyword if', 'keywords beat names'], tone.b)}{row(132, '<=10', 2, ['one operator, <=', 'not the shorter <'], tone.b)}</>;
}

function SkipAndGoOn() {
  const items = ['let', 'a', '=', '3', '#', ';', 'return', 'a', ';'].map((v, k) => ({ v, tone: k === 4 ? tone.bad : tone.good, strong: k === 4, dash: k === 4 }));
  const x = chipCentres(36, items);
  return <><Chips x={36} y={42} items={items} /><Mark x={x[4]} y={22} color={tone.bad}>starts no token: noted and skipped</Mark><path d={`M${x[4]} 27v12`} stroke={tone.bad} strokeWidth="2" /><Path points={[[x[3], 76], [x[3], 92], [x[5], 92], [x[5], 76]]} color={tone.good} /><Note x={x[5] + 14} y={98} anchor="start">reading goes on here</Note></>;
}

function RuleByRule() {
  const E = { v: 'E', tone: tone.b }; const T = { v: 'T', tone: tone.b }; const F = { v: 'F', tone: tone.b }; const plus = { v: '+', tone: tone.a }; const n = { v: 'n', tone: tone.a };
  const pick = item => ({ ...item, tone: tone.hold, strong: true });
  const rows = [[[pick(E)], 'E becomes E + T'], [[pick(E), plus, T], 'E becomes T'], [[pick(T), plus, T], 'T becomes F'], [[pick(F), plus, T], 'F becomes n'], [[n, plus, pick(T)], 'T becomes F, then n'], [[n, plus, n], 'only tokens are left']];
  return <>{rows.map(([items, words], k) => <g key={k}><Chips x={34} y={8 + k * 36} h={26} items={items} /><Note x={168} y={26 + k * 36} anchor="start">{words}</Note></g>)}</>;
}

const node = (v, ...kids) => ({ v, tone: tone.b, kids });
const leaf = v => ({ v, tone: /\d/.test(v) ? tone.a : tone.hold, strong: true });
export const wholeTree = node('E', node('E', node('T', node('F', leaf('2')))), leaf('+'), node('T', node('T', node('F', leaf('3'))), leaf('*'), node('F', leaf('4'))));
function WholeTree() {
  return <><Tree root={wholeTree} x={10} y={20} w={380} level={42} h={25} /><Note x={392} y={24} anchor="end">E expression</Note><Note x={392} y={42} anchor="end">T term</Note><Note x={392} y={60} anchor="end">F factor</Note></>;
}

function TwoReadings() {
  return <>
    <Tree root={{ v: '*', note: '= 20', noteTone: tone.bad, kids: [{ v: '+', note: '= 5', kids: ['2', '3'] }, '4'] }} x={4} y={48} w={180} level={50} /><Tree root={{ v: '+', note: '= 14', noteTone: tone.good, kids: ['2', { v: '*', note: '= 12', kids: ['3', '4'] }] }} x={210} y={48} w={180} level={50} />
    <Mark x={92} y={18}>(2 + 3) * 4</Mark><Mark x={300} y={18}>2 + (3 * 4)</Mark><path d="M200 12V164" stroke={c.grid} strokeWidth="1.5" /><Note x={200} y={190}>both trees read 2 + 3 * 4 from left to right</Note>
  </>;
}

function BeginsAndFollows() {
  const list = (x, y, items, color) => items.map((v, k) => <Slot key={k} x={x + k * 34} y={y} w={30} h={28} tone={color} strong>{v}</Slot>);
  return <>
    <Slot x={152} y={64} w={96} h={40} tone={tone.b} strong size={15}>E′</Slot><Note x={200} y={124}>“+ T E′”, or nothing</Note>
    <Mark x={62} y={22}>can begin it</Mark>{list(47, 34, ['+'], tone.a)}<Arrow x1={82} y1={56} x2={150} y2={74} color={tone.a} />
    <Mark x={334} y={22}>can follow it</Mark>{list(301, 34, [')', '$'], tone.good)}<Arrow x1={250} y1={74} x2={298} y2={56} color={tone.good} />
    <Note x={62} y={86}>FIRST</Note><Note x={334} y={86}>FOLLOW</Note><Note x={334} y={104}>$ is the end</Note>
  </>;
}

function NextTokenDecides() {
  const col = (x, stack, next, words) => <g key={x}>{stack.map((v, k) => <Slot key={k} x={x + 34} y={34 + k * 30} w={52} h={26} tone={k ? tone.b : tone.hold} strong={!k}>{v}</Slot>)}<Slot x={x + 38} y={176} w={44} h={28} tone={tone.a} strong>{next}</Slot><Mark x={x + 60} y={24}>{words}</Mark></g>;
  return <>
    {col(0, ['T′', 'E′', '$'], '+', 'T′ in front')}{col(132, ['E′', '$'], '+', 'T′ is empty')}{col(264, ['+', 'T', 'E′', '$'], '+', 'E′ grows')}
    <Arrow x1={96} y1={100} x2={156} y2={100} color={c.axis} /><Arrow x1={228} y1={100} x2={288} y2={100} color={c.axis} /><Note x={14} y={52}>top</Note><Note x={200} y={226}>the next token stays + until a rule puts + on top</Note><Note x={14} y={195}>next</Note>
  </>;
}

function NeverReads() {
  return <>
    {[['E'], ['E', '+', 'T'], ['E', '+', 'T', '+', 'T'], ['E', '+', 'T', '+', 'T', '+', 'T']].map((row, k) => <g key={k}><Chips x={34} y={10 + k * 38} items={row.map((v, i) => ({ v, tone: i ? tone.rest : tone.bad, strong: !i }))} />{k < 3 && <Arrow x1={46} y1={39 + k * 38} x2={46} y2={48 + k * 38} color={tone.bad} />}</g>)}
    <Mark x={392} y={29} anchor="end" color={tone.bad}>E is in front again</Mark><Mark x={392} y={47} anchor="end" color={tone.bad}>and again</Mark><Note x={200} y={178}>the parser never gets to read the first token</Note>
  </>;
}

function ShiftReduce() {
  const steps = [[['n'], 'shift n'], [['E'], 'reduce'], [['E', '+', 'n'], 'shift twice'], [['E', '+', 'T'], 'reduce'], [['E', '+', 'T', '*', 'n'], 'shift twice'], [['E', '+', 'T'], 'reduce'], [['E'], 'reduce']];
  return <>
    {steps.map(([stack, words], k) => { const x = 12 + k * 54; return <g key={k}>{stack.map((v, i) => <Slot key={i} x={x} y={150 - (i + 1) * 28} w={40} h={26} tone={/[ET]/.test(v) ? tone.b : tone.a} strong={i === stack.length - 1}>{v}</Slot>)}<path d={`M${x - 4} 150h48`} stroke={c.axis} strokeWidth="2.4" /><Mark x={x + 20} y={170} color={words === 'reduce' ? tone.b : tone.a}>{words.split(' ')[0]}</Mark>{words.includes(' ') && <Note x={x + 20} y={187}>{words.split(' ')[1]}</Note>}</g>; })}
    <Mark x={332} y={42} color={tone.b}>T * n turns</Mark><Mark x={332} y={59} color={tone.b}>into T</Mark>
  </>;
}

function DotInRule() {
  const item = (y, head, body, dot, words, color) => { const items = body.map((v, k) => ({ v, tone: k < dot ? tone.good : tone.rest, strong: k < dot, dash: k >= dot })); const x = 62; const at = chipCentres(x, items); const left = dot === items.length ? at.at(-1) + 14 : at[dot] - 14; return <g><Label x={32} y={y + 19} size={14} mono>{`${head} →`}</Label><Chips x={x} y={y} items={items} /><circle cx={left} cy={y + 14} r="5" fill={tone.hold} stroke={c.plot} strokeWidth="1.5" /><Mark x={182} y={y + 11} anchor="start" color={color}>{words[0]}</Mark><Note x={182} y={y + 28} anchor="start">{words[1]}</Note></g>; };
  return <>{item(16, 'E', ['E', '+', 'T'], 3, ['complete: may be replaced', 'when +, ) or the end comes next'], tone.b)}{item(76, 'T', ['T', '*', 'F'], 1, ['only T seen so far', 'when * comes next, take it'], tone.a)}<Note x={200} y={134}>the dot shows how far the parser has got</Note></>;
}

function BothFit() {
  return <>
    <Chips x={108} y={12} items={[{ v: 'E', tone: tone.b }, { v: '+' }, { v: 'E', tone: tone.b }]} /><Mark x={222} y={31} anchor="start">and the next token is *</Mark>
    <Arrow x1={136} y1={46} x2={96} y2={72} color={tone.hold} /><Arrow x1={164} y1={46} x2={296} y2={72} color={tone.hold} /><Mark x={78} y={88}>reduce now</Mark><Mark x={302} y={88}>shift * first</Mark>
    <Tree root={['*', ['+', 'E', 'E'], 'E']} x={0} y={116} w={170} level={40} h={24} /><Tree root={['+', 'E', ['*', 'E', 'E']]} x={216} y={116} w={170} level={40} h={24} />
  </>;
}

export default {
  'characters-to-tokens': [188, GroupCharacters], 'where-it-starts': [146, WhereItStarts], 'flat-and-nested': [194, FlatAndNested],
  'lexical-analysis': [244, TwoLoops], 'longest-wins': [184, LongestWins], 'skip-and-go-on': [112, SkipAndGoOn],
  'context-free-grammars': [222, WholeTree], 'rule-by-rule': [220, RuleByRule], 'two-readings': [200, TwoReadings],
  'top-down-parsing': [236, NextTokenDecides], 'begins-and-follows': [138, BeginsAndFollows], 'never-reads': [188, NeverReads],
  'bottom-up-parsing': [198, ShiftReduce], 'dot-in-rule': [146, DotInRule], 'both-fit': [214, BothFit],
};
