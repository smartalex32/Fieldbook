import React from 'react';
import { binary } from '../calx/semantics.js';
import { Arrow, c, chipCentres, Chips, Code, Cross, Label, Lanes, Mark, Note, Path, Slot, Tick, tone, Tree } from './parts.jsx';

const line = [{ v: 'let', tone: tone.b }, 'total', { v: ':', tone: tone.rest }, 'int', { v: '=', tone: tone.b }, 'price', { v: '*', tone: tone.b }, 'count', { v: ';', tone: tone.rest }];
function FourQuestions() {
  const x = chipCentres(18, line);
  const ask = (at, y, words, anchor = 'middle', dx = 0) => <g><path d={`M${at} ${y < 90 ? y + 6 : y - 14}V${y < 90 ? 80 : 114}`} stroke={tone.hold} strokeWidth="1.8" /><Mark x={at + dx} y={y} anchor={anchor}>{words}</Mark></g>;
  return <>
    <Chips x={18} y={82} h={30} items={line} />
    {ask(x[0], 60, 'a word of the language?', 'start', -14)}{ask(x[6], 30, 'done before what else?')}
    {ask(x[3], 146, 'which values may it hold?')}{ask(x[7], 172, 'a name for what?')}
  </>;
}

function TwoTools() {
  return <>
    <Slot x={8} y={70} w={112} h={34}>return 2 + 3;</Slot>
    <Path points={[[120, 80], [138, 80], [138, 41], [160, 41]]} /><Path points={[[120, 94], [138, 94], [138, 133], [160, 133]]} />
    <Slot x={162} y={22} w={148} h={38} mono={false} tone={tone.b}>runs each statement</Slot><Slot x={162} y={114} w={148} h={38} mono={false} tone={tone.b}>translates, then runs</Slot>
    <Arrow x1={311} y1={41} x2={334} y2={41} color={c.axis} /><Arrow x1={311} y1={133} x2={334} y2={133} color={c.axis} />
    <Slot x={336} y={24} w={44} h={34} tone={tone.good} strong>5</Slot><Slot x={336} y={116} w={44} h={34} tone={tone.good} strong>5</Slot><Mark x={358} y={92} color={tone.good}>the same</Mark>
    <Note x={230} y={176}>two implementations of one language</Note>
  </>;
}

function FollowedProgram() {
  return <>
    <Code x={8} y={24} w={236} lines={['let a: int = 2 + 3 * 4;', 'let dead: int = a + 1;', 'return a * 2;']} row={30} />
    {[['a holds', 14, tone.a], ['dead holds', 15, tone.rest], ['result', 28, tone.good]].map(([name, v, color], k) => <g key={k}><Mark x={326} y={49 + k * 30} anchor="end" color={color === tone.rest ? c.muted : c.ink}>{name}</Mark><Slot x={336} y={32 + k * 30} w={46} h={25} tone={color} strong={color === tone.good}>{v}</Slot></g>)}
    <Note x={200} y={152}>nothing after line 2 reads dead</Note>
  </>;
}

const orders = [[12, true], [30, false], [8, true], [5, true], [20, false]];
function RunningTotal() {
  let total = 0;
  return <>
    <Label x={52} y={42} anchor="end" size={13}>order</Label><Label x={52} y={112} anchor="end" size={13}>total</Label>
    <Slot x={62} y={92} w={42} h={32} tone={tone.rest}>0</Slot>
    {orders.map(([cost, paid], k) => { total += paid ? cost : 0; const x = 118 + k * 55; return <g key={k}><Slot x={x} y={22} w={42} h={32} tone={paid ? tone.a : tone.rest} strong={paid} dash={!paid}>{cost}</Slot><Mark x={x + 21} y={14} color={paid ? c.ink : c.muted}>{paid ? 'paid' : 'unpaid'}</Mark>{paid && <Arrow x1={x + 21} y1={56} x2={x + 21} y2={90} color={tone.a} />}<Slot x={x} y={92} w={42} h={32} tone={paid ? tone.good : tone.rest} strong={paid}>{total}</Slot></g>; })}
    <Note x={228} y={150}>one variable, overwritten three times</Note>
  </>;
}

function NewLists() {
  const paid = orders.filter(([, p]) => p);
  const row = (y, name, items) => <g><Label x={82} y={y + 20} anchor="end" size={13} mono>{name}</Label>{items.map(([x, v, color, dash], k) => <Slot key={k} x={x} y={y} w={42} h={30} tone={color} dash={dash}>{v}</Slot>)}</g>;
  return <>
    {row(10, 'orders', orders.map(([cost, p], k) => [96 + k * 58, cost, p ? tone.a : tone.rest, !p]))}
    {orders.map(([, p], k) => p && <Arrow key={k} x1={117 + k * 58} y1={42} x2={117 + orders.slice(0, k).filter(([, q]) => q).length * 58} y2={70} color={tone.a} />)}
    {row(72, 'filter', paid.map(([cost], k) => [96 + k * 58, cost, tone.a]))}
    {paid.map((_, k) => <Arrow key={k} x1={117 + k * 58} y1={104} x2={168 + k * 7} y2={132} color={tone.good} />)}
    {row(134, 'sum', [[154, 25, tone.good]])}
    <Note x={270} y={94} anchor="start">a new list</Note><Note x={208} y={154} anchor="start">orders stay unchanged</Note>
  </>;
}

function AskOnly() {
  return <>
    <Code x={8} y={34} w={176} lines={['SELECT SUM(cost)', 'FROM orders', 'WHERE paid']} row={24} /><Mark x={96} y={22}>what is wanted</Mark>
    <Arrow x1={186} y1={76} x2={222} y2={52} color={c.axis} /><Arrow x1={186} y1={76} x2={222} y2={120} color={c.axis} />
    <Mark x={308} y={22}>ways the database may take</Mark>
    <Slot x={224} y={34} w={168} h={36} mono={false} tone={tone.b}>read all five orders</Slot><Slot x={224} y={102} w={168} h={36} mono={false} tone={tone.b}>use an index of paid</Slot>
    <Mark x={308} y={91} color={tone.good}>both give 25</Mark>
  </>;
}

function FormFirst() {
  const good = ['2', { v: '+', tone: tone.b }, '3', { v: '*', tone: tone.b }, '4'];
  return <>
    <Chips x={16} y={12} items={good} /><Tick x={176} y={26} /><Tree root={['+', '2', ['*', '3', '4']]} x={2} y={70} w={190} level={44} />
    <Chips x={226} y={12} items={['2', { v: '+', tone: tone.b }, { v: '*', tone: tone.bad, strong: true }, '4']} /><Cross x={356} y={26} />
    <Path points={[[294, 66], [294, 44]]} color={tone.bad} /><Mark x={294} y={84} color={tone.bad}>a number has to</Mark><Mark x={294} y={102} color={tone.bad}>stand here</Mark><Note x={294} y={164}>there is no tree</Note>
  </>;
}

function OneStepAtATime() {
  const rows = [[['2', { v: '+', tone: tone.b }, { v: '3', tone: tone.hold, strong: true }, { v: '*', tone: tone.hold, strong: true }, { v: '4', tone: tone.hold, strong: true }]], [[{ v: '2', tone: tone.hold, strong: true }, { v: '+', tone: tone.hold, strong: true }, { v: '12', tone: tone.hold, strong: true }]], [[{ v: '14', tone: tone.good, strong: true }]]];
  return <>{rows.map(([items], k) => <g key={k}><Note x={62} y={35 + k * 52} anchor="end">{k === 2 ? 'the value' : `state ${k + 1}`}</Note><Chips x={76} y={16 + k * 52} items={items} />{k < 2 && <g><Arrow x1={98} y1={47 + k * 52} x2={98} y2={65 + k * 52} color={c.axis} /><Note x={236} y={35 + k * 52} anchor="start">{k ? 'add the two values' : 'the product comes first'}</Note></g>}</g>)}</>;
}

function WrapAround() {
  const top = 2147483647;
  return <>
    <path d="M46 88H354" stroke={c.axis} strokeWidth="2.4" />{[46, 200, 354].map(x => <path key={x} d={`M${x} 80v16`} stroke={c.axis} strokeWidth="2.4" />)}
    <Mark x={8} y={114} anchor="start" mono>{String(-top - 1).replace('-', '−')}</Mark><Mark x={200} y={114} mono>0</Mark><Mark x={392} y={114} anchor="end" mono>{top}</Mark>
    <Note x={8} y={132} anchor="start">smallest int</Note><Note x={392} y={132} anchor="end">largest int</Note>
    <path d="M354 76C330 14 70 14 49 66" fill="none" stroke={tone.hold} strokeWidth="2.4" /><Arrow x1={51} y1={62} x2={47} y2={76} color={tone.hold} width={2.4} /><Mark x={200} y={22} color={tone.hold}>adding 1 to the largest wraps round</Mark>
    <circle cx={354} cy={88} r={6} fill={tone.a} /><circle cx={46} cy={88} r={6} fill={tone.hold} />
    <Note x={200} y={158}>{`${top} + 1 = ${String(binary('+', top, 1)).replace('-', '−')}`}</Note>
  </>;
}

function TowardsZero() {
  const px = v => 200 + v * 44;
  return <>
    <path d={`M${px(-4)} 74H${px(4)}`} stroke={c.axis} strokeWidth="2" />{Array.from({ length: 9 }, (_, k) => k - 4).map(v => <g key={v}><path d={`M${px(v)} 68v12`} stroke={c.axis} strokeWidth="1.8" /><Mark x={px(v)} y={98} mono>{String(v).replace('-', '−')}</Mark></g>)}
    {[-3.5, 3.5].map(v => <g key={v}><circle cx={px(v)} cy={74} r={5.5} fill={tone.a} /><path d={`M${px(v)} 66C${px(v)} 40 ${px(v * 0.88)} 40 ${px(Math.trunc(v)) + (v < 0 ? -3 : 3)} 58`} fill="none" stroke={tone.good} strokeWidth="2.2" /><Arrow x1={px(Math.trunc(v)) + (v < 0 ? -3 : 3)} y1={56} x2={px(Math.trunc(v))} y2={68} color={tone.good} width={2.2} /></g>)}
    <Mark x={px(-3) - 20} y={26}>−7 / 2 gives −3</Mark><Mark x={px(3) + 14} y={26}>7 / 2 gives 3</Mark><Note x={200} y={126}>the fraction is dropped, always towards zero</Note>
  </>;
}

function StageByStage() {
  const row = (y, name, art) => <g><Label x={84} y={y + 5} anchor="end" size={13}>{name}</Label>{art}</g>;
  const down = (y, by) => <g><Arrow x1={42} y1={y} x2={42} y2={y + 18} color={c.axis} /><Note x={56} y={y + 14} anchor="start">{by}</Note></g>;
  const x = 94;
  return <>
    {row(20, 'text', <Mark x={x} y={25} anchor="start" mono>let a: int = 2 + 3 * 4;</Mark>)}{down(32, 'lexer')}
    {row(68, 'tokens', <Chips x={x} y={55} h={26} gap={1.5} items={['let', 'a', ':', 'int', '=', '2', '+', '3', '*', '4', ';'].map(v => ({ v, tone: /\w/.test(v) && v !== 'let' ? tone.a : tone.b }))} />)}{down(84, 'parser')}
    {row(148, 'tree', <Tree root={['let a', ['+', '2', ['*', '3', '4']]]} x={104} y={104} w={190} level={36} h={24} />)}
    <Mark x={392} y={145} anchor="end" color={tone.good}>checker: a</Mark><Mark x={392} y={162} anchor="end" color={tone.good}>is an int</Mark>
  </>;
}

function SharedMiddle() {
  const y = (k, n) => 34 + k * 108 / (n - 1);
  return <>
    <Mark x={92} y={16}>4 × 3 = 12 compilers</Mark><Mark x={302} y={16}>4 + 3 = 7 parts</Mark>
    {Array.from({ length: 12 }, (_, k) => <path key={k} d={`M36 ${y(k % 4, 4)}L148 ${y(Math.floor(k / 4), 3)}`} stroke={tone.rest} strokeWidth="1.6" />)}
    {[0, 1, 2, 3].map(k => <path key={k} d={`M234 ${y(k, 4)}L302 88`} stroke={tone.a} strokeWidth="2" />)}{[0, 1, 2].map(k => <path key={k} d={`M302 88L372 ${y(k, 3)}`} stroke={tone.good} strokeWidth="2" />)}
    {[24, 222].map(x => [0, 1, 2, 3].map(k => <circle key={`${x}${k}`} cx={x + 6} cy={y(k, 4)} r={9} fill={c.plot} stroke={tone.a} strokeWidth="2.4" />))}{[148, 366].map(x => [0, 1, 2].map(k => <rect key={`${x}${k}`} x={x} y={y(k, 3) - 9} width="18" height="18" rx="3" fill={c.plot} stroke={tone.good} strokeWidth="2.4" />))}
    <Slot x={286} y={72} w={34} h={32} tone={tone.b} strong>IR</Slot>
    <Note x={8} y={172} anchor="start">languages</Note><Note x={157} y={172}>targets</Note><Note x={208} y={172} anchor="start">languages</Note><Note x={392} y={172} anchor="end">targets</Note>
  </>;
}

function WhenItIsTranslated() {
  return <Lanes x={90} w={300} y={12} end={6} row={42} h={28} lanes={[
    ['interpreter', tone.a, [[0, 6, 'runs the source, slowly']]],
    ['ahead', tone.a, [[0, 2, 'translate', 'hold'], [2, 3.6, 'run fast', 'good']]],
    ['just in time', tone.a, [[0, 1.6, 'run slowly'], [1.6, 2.9, 'translate', 'hold'], [2.9, 4.7, 'run fast', 'good']]],
  ]} unit="time, not to scale" ticks={[]} />;
}

export default {
  'what-a-language-decides': [190, FourQuestions], 'two-implementations': [190, TwoTools], 'followed-program': [166, FollowedProgram],
  paradigms: [162, RunningTotal], 'new-lists': [178, NewLists], 'ask-for-the-result': [152, AskOnly],
  'syntax-and-semantics': [172, OneStepAtATime], 'form-first': [180, FormFirst], 'wrap-around': [168, WrapAround], 'towards-zero': [136, TowardsZero],
  'compiler-pipeline': [240, StageByStage], 'shared-middle': [182, SharedMiddle], 'when-translated': [170, WhenItIsTranslated],
};
