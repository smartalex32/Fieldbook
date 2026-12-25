import React from 'react';
import { Arrow, c, Chips, Code, Cross, Label, Lanes, Mark, Note, Path, Slot, Tick, tone, Tree } from './parts.jsx';

const shadow = ['let x: int = 1;', '{', '  let x: bool = true;', '  print x;', '}', 'print x;'];
function UseToDeclaration() {
  return <>
    <Code x={96} y={10} w={196} lines={shadow.map((text, k) => ({ text, tone: [0, 5].includes(k) ? tone.a : [2, 3].includes(k) ? tone.b : undefined }))} row={26} />
    <Path points={[[92, 158], [54, 158], [54, 28], [94, 28]]} color={tone.a} width={2.4} /><Path points={[[294, 106], [326, 106], [326, 80], [294, 80]]} color={tone.b} width={2.4} />
    <Mark x={332} y={98} anchor="start">inner x</Mark><Mark x={48} y={98} anchor="end">outer x</Mark><Note x={200} y={194}>each use points to exactly one declaration</Note>
  </>;
}

function FactsOnName() {
  return <>
    <Code x={8} y={42} w={170} lines={['let x: bool = true;', { text: 'print x;', tone: tone.b }]} row={30} /><Path points={[[100, 92], [204, 92], [204, 76], [222, 76]]} color={tone.b} />
    <rect x={224} y={18} width="168" height="116" rx="7" fill={tone.b} fillOpacity=".08" stroke={tone.b} strokeWidth="1.8" /><Mark x={308} y={40}>what is known about x</Mark>
    {[['type', 'bool'], ['kind', 'local'], ['stored in', 'slot 1']].map(([name, v], k) => <g key={name}><Note x={300} y={66 + k * 24} anchor="end">{name}</Note><Mark x={310} y={66 + k * 24} anchor="start" color={tone.good}>{v}</Mark></g>)}
  </>;
}

function NeverRunStillChecked() {
  return <>
    <Code x={8} y={14} w={206} lines={['if (n > 1000) {', { text: '  return true + 1;', tone: tone.bad, strong: true }, '}', 'return n;']} row={26} />
    <Mark x={308} y={26}>100 test runs, n up to 50</Mark><Path points={[[248, 40], [248, 106], [218, 106]]} color={tone.good} width={3} /><Note x={258} y={66} anchor="start">the fault never runs</Note>
    <Mark x={318} y={104}>one check, no runs</Mark><Cross x={262} y={126} /><Mark x={276} y={131} anchor="start" color={tone.bad}>line 2 is wrong</Mark>
  </>;
}

function PushAndPop() {
  const stages = [['before', [['x', 'int']]], ['{ opens', [['x', 'int'], null]], ['let x', [['x', 'int'], ['x', 'bool']]], ['} closes', [['x', 'int']]]];
  return <>
    {stages.map(([name, maps], k) => { const x = 14 + k * 98; return <g key={k}><Mark x={x + 38} y={18}>{name}</Mark>{maps.map((entry, i) => <Slot key={i} x={x} y={106 - i * 40} w={76} h={34} tone={entry ? i ? tone.b : tone.a : tone.rest} strong={i === maps.length - 1 && Boolean(entry)} dash={!entry}>{entry ? `x:${entry[1]}` : ''}</Slot>)}<path d={`M${x - 5} 144h86`} stroke={c.axis} strokeWidth="2.4" />{k < 3 && <Arrow x1={x + 81} y1={122} x2={x + 95} y2={122} color={c.axis} />}</g>; })}
    <Mark x={200} y={170}>look from the top down, and stop at the first x</Mark>
  </>;
}

function WhereVisible() {
  return <>
    <Code x={8} y={12} w={196} lines={shadow} row={26} />
    <path d="M222 22V172" stroke={tone.a} strokeWidth="12" strokeOpacity=".5" /><path d="M222 74V142" stroke={c.plot} strokeWidth="14" /><path d="M222 74V142" stroke={tone.a} strokeWidth="2" strokeDasharray="4 4" /><path d="M262 74V142" stroke={tone.b} strokeWidth="12" strokeOpacity=".5" />
    <Mark x={236} y={36} anchor="start">outer x</Mark><Mark x={276} y={98} anchor="start">inner x,</Mark><Mark x={276} y={115} anchor="start">hides the outer</Mark><Mark x={236} y={166} anchor="start">outer x again</Mark>
  </>;
}

function TextOrCaller() {
  return <>
    <Code x={8} y={24} w={200} lines={['let x = 1;', 'fn show() { print x; }', 'fn caller() {', '  let x = 2;', '  show();', '}']} row={24} />
    <Mark x={8} y={14} anchor="start">not Calx: a language with outer names</Mark>
    <Mark x={234} y={48} anchor="start">by the text around show</Mark><Path points={[[210, 65], [226, 65], [226, 41], [210, 41]]} color={tone.a} width={2.4} /><Chips x={234} y={56} items={[{ v: 'prints 1', tone: tone.a, strong: true }]} />
    <Mark x={234} y={114} anchor="start">by who called show</Mark><Path points={[[210, 137], [226, 137], [226, 113], [210, 113]]} color={tone.b} width={2.4} /><Chips x={234} y={122} items={[{ v: 'prints 2', tone: tone.b, strong: true }]} />
  </>;
}

function ValuesAndOperations() {
  const set = (x, name, values, ops, color) => <g><ellipse cx={x} cy={72} rx={88} ry={46} fill={color} fillOpacity=".1" stroke={color} strokeWidth="2" /><Mark x={x} y={18}>{name}</Mark>{values.map(([v, dx, dy]) => <Label key={v} x={x + dx} y={77 + dy} size={13} mono>{v}</Label>)}<Chips x={x - ops.length * 16} y={132} items={ops.map(v => ({ v, tone: color }))} /></g>;
  return <>{set(100, 'int', [['−7', -46, -14], ['0', 0, -20], ['28', 44, -6], ['14', -20, 14], ['2147483647', 6, 32]], ['+', '−', '*', '<'], tone.a)}{set(300, 'bool', [['true', -36, 0], ['false', 36, 0]], ['&&', '||', '!'], tone.b)}<Note x={200} y={180}>each kind of value comes with its own operations</Note></>;
}

function BeforeOrDuring() {
  return <>
    <Lanes x={76} w={314} y={34} end={10} row={62} h={28} lanes={[['static', tone.a, [[0, 2.6, 'check all', 'bad']]], ['dynamic', tone.a, [[0, 6.4, 'the program runs'], [6.4, 9.4, 'checks here', 'bad']]]]} />
    <Mark x={76} y={24} anchor="start">Program: 1 + true, late in the file</Mark><Note x={166} y={54} anchor="start">rejected, and never started</Note><Note x={390} y={142} anchor="end">stops at the bad addition, if it is ever reached</Note>
  </>;
}

function NameOrShape() {
  const card = (x, name) => <g><rect x={x} y={34} width="116" height="78" rx="6" fill={tone.a} fillOpacity=".08" stroke={tone.a} strokeWidth="1.8" /><Mark x={x + 58} y={54}>{name}</Mark><Label x={x + 58} y={78} size={13} mono>lat: int</Label><Label x={x + 58} y={98} size={13} mono>lon: int</Label></g>;
  return <>{card(8, 'Place')}{card(140, 'Station')}<Note x={132} y={24}>the same two fields</Note>
    <Mark x={272} y={50} anchor="start">by name</Mark><Cross x={350} y={45} /><Note x={272} y={68} anchor="start">two different types</Note><Mark x={272} y={98} anchor="start">by shape</Mark><Tick x={350} y={93} /><Note x={272} y={116} anchor="start">one fits the other</Note></>;
}

function TypesClimb() {
  const bad = { note: 'no type', noteTone: tone.bad };
  const typed = (v, type, color = tone.good) => ({ v, note: type, noteTone: color, noteBelow: true });
  return <>
    <Mark x={100} y={18} mono>2 + 1</Mark><Mark x={300} y={18} mono>ok + 1</Mark>
    <Tree root={{ v: '+', note: 'int', noteTone: tone.good, kids: [typed('2', 'int'), typed('1', 'int')] }} x={10} y={48} w={180} level={62} /><Tree root={{ v: '+', tone: tone.bad, strong: true, ...bad, kids: [{ ...typed('ok', 'bool', tone.bad), tone: tone.bad, strong: true }, typed('1', 'int')] }} x={210} y={48} w={180} level={62} />
    <path d="M200 12V146" stroke={c.grid} strokeWidth="1.5" /><Note x={200} y={166}>+ asks for an int on both sides</Note>
  </>;
}

function LookUpInTable() {
  return <>
    <Mark x={84} y={18}>names in scope, Γ</Mark><rect x={12} y={28} width="144" height="76" rx="6" fill={tone.a} fillOpacity=".08" stroke={tone.a} strokeWidth="1.8" /><Label x={84} y={56} size={13} mono>ok : bool</Label><Label x={84} y={84} size={13} mono>n : int</Label>
    <Mark x={286} y={18}>the expression, e</Mark><Slot x={236} y={28} w={100} h={32} tone={tone.b} strong>n &lt; 10</Slot><Path points={[[252, 62], [252, 80], [160, 80]]} color={tone.a} />
    <Arrow x1={296} y1={62} x2={296} y2={92} color={tone.good} /><Slot x={256} y={94} w={80} h={32} tone={tone.good} strong>bool</Slot><Mark x={344} y={115} anchor="start">type τ</Mark><Note x={176} y={98} anchor="start">n is int</Note>
  </>;
}

function EveryPath() {
  const path = (x, title, ok) => <g><Mark x={x} y={16}>{title}</Mark><Slot x={x - 30} y={26} w={60} h={26} tone={tone.b}>v &lt; 0?</Slot><Arrow x1={x - 14} y1={54} x2={x - 48} y2={78} color={c.axis} /><Arrow x1={x + 14} y1={54} x2={x + 48} y2={78} color={c.axis} /><Slot x={x - 88} y={80} w={80} h={28} tone={tone.good}>return −1</Slot><Slot x={x + 10} y={80} w={76} h={28} tone={ok ? tone.good : tone.bad} dash={!ok}>{ok ? 'return 1' : ''}</Slot>{ok ? <Tick x={x} y={132} /> : <><Arrow x1={x + 48} y1={110} x2={x + 48} y2={132} color={tone.bad} /><Mark x={x + 40} y={148} color={tone.bad}>falls off the end</Mark></>}</g>;
  return <>{path(98, 'if with else', true)}{path(300, 'if without else', false)}<path d="M200 8V150" stroke={c.grid} strokeWidth="1.5" /></>;
}

function MergeGroups() {
  const group = (x, y, items, color) => <g><rect x={x} y={y} width={items.length * 42 + 10} height="40" rx="18" fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.8" />{items.map((v, k) => <Label key={v} x={x + 26 + k * 42} y={y + 25} size={13} mono>{v}</Label>)}</g>;
  return <>
    <Mark x={8} y={20} anchor="start">start</Mark>{group(120, 4, ['t1'], tone.rest)}{group(190, 4, ['t2'], tone.rest)}{group(260, 4, ['int'], tone.good)}
    <Mark x={8} y={82} anchor="start" mono>t1 = int</Mark>{group(120, 62, ['t1', 'int'], tone.good)}{group(232, 62, ['t2'], tone.rest)}
    <Mark x={8} y={140} anchor="start" mono>int = t2</Mark>{group(120, 120, ['t1', 'int', 't2'], tone.good)}<Mark x={270} y={145} anchor="start" color={tone.good}>all three agree</Mark>
  </>;
}

function CluesInCode() {
  return <>
    <Code x={92} y={52} w={190} lines={['fn twice(v) {', '  return v + v;', '}']} row={30} />
    <Mark x={176} y={20}>type of v: t1</Mark><path d="M180 26V54" stroke={tone.hold} strokeWidth="2" /><Mark x={300} y={42} anchor="start">result: t2</Mark><path d="M214 72H300V48" fill="none" stroke={tone.hold} strokeWidth="2" />
    <path d="M190 112V158" stroke={tone.b} strokeWidth="2" /><Mark x={200} y={176}>+ needs ints, so t1 = int</Mark><Path points={[[270, 100], [320, 100], [320, 54]]} color={tone.good} /><Note x={328} y={104} anchor="start">returned</Note><Note x={328} y={121} anchor="start">an int</Note>
  </>;
}

function AnyTypeFits() {
  return <>
    <Slot x={130} y={14} w={140} h={34} tone={tone.hold} strong>id : a → a</Slot><Note x={200} y={66}>nothing says what a is, so a may be anything</Note>
    <Arrow x1={170} y1={76} x2={104} y2={98} color={c.axis} /><Arrow x1={230} y1={76} x2={296} y2={98} color={c.axis} />
    <Slot x={34} y={100} w={136} h={32} tone={tone.good}>int → int</Slot><Slot x={230} y={100} w={136} h={32} tone={tone.good}>bool → bool</Slot><Label x={102} y={152} size={13} mono>id(28)</Label><Label x={298} y={152} size={13} mono>id(true)</Label>
  </>;
}

export default {
  'what-a-name-refers-to': [204, UseToDeclaration], 'facts-on-a-name': [146, FactsOnName], 'checked-without-running': [140, NeverRunStillChecked],
  'scopes-and-symbol-tables': [180, PushAndPop], 'where-visible': [182, WhereVisible], 'text-or-caller': [188, TextOrCaller],
  'type-systems': [190, ValuesAndOperations], 'before-or-during': [154, BeforeOrDuring], 'name-or-shape': [128, NameOrShape],
  'type-checking': [176, TypesClimb], 'look-up-type': [138, LookUpInTable], 'every-path-returns': [158, EveryPath],
  'type-inference': [170, MergeGroups], 'clues-in-code': [186, CluesInCode], 'any-type-fits': [162, AnyTypeFits],
};
