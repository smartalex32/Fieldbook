import React from 'react';
import { allPasses, bytecodeFor, machineFor } from '../calx/pipeline.js';
import { runBytecode } from '../calx/bytecode.js';
import { presets } from '../calx/presets.js';
import { Arrow, c, Code, Knot, Label, Lanes, Mark, Note, Path, Pile, Slot, small, Tick, tone, Tree } from './parts.jsx';

function DecodeEach() {
  return <>
    <Mark x={60} y={18}>bytecode</Mark><Slot x={14} y={74} w={92} h={36} tone={tone.a} strong>ADD</Slot><Mark x={206} y={18}>virtual machine</Mark>
    {['read the code', 'jump to its case', 'take two values', 'add', 'put one back'].map((v, k) => <g key={v}><Arrow x1={108} y1={92} x2={130} y2={41 + k * 32} color={c.axis} width={1.6} /><Slot x={132} y={28 + k * 32} w={148} h={27} tone={k === 3 ? tone.good : tone.hold} strong={k === 3} mono={false}>{v}</Slot></g>)}
    <Mark x={344} y={18}>native code</Mark><Slot x={302} y={124} w={84} h={27} tone={tone.good} strong>add</Slot><Note x={200} y={208}>four of the five steps are the machine’s own overhead</Note>
  </>;
}

function ThreeRoutes() {
  const row = (y, name, run, where, color) => <g><Path points={[[88, 92], [104, 92], [104, y + 17], [122, y + 17]]} color={color} /><Slot x={124} y={y} w={96} h={34} tone={color} strong mono={false}>{name}</Slot><Arrow x1={222} y1={y + 17} x2={244} y2={y + 17} color={color} /><Mark x={250} y={y + 13} anchor="start">{run}</Mark><Note x={250} y={y + 30} anchor="start">{where}</Note></g>;
  return <><Slot x={8} y={74} w={80} h={36} tone={tone.a} mono={false}>checked</Slot>{row(12, 'bytecode', 'virtual machine', 'wherever it is installed', tone.b)}{row(75, 'native code', 'the processor', 'one kind of processor', tone.good)}{row(138, 'WebAssembly', 'browser or runtime', 'checked, translated', tone.hold)}</>;
}

const trace = runBytecode(bytecodeFor(small.source).compiled).trace.slice(0, 5);
function PileOfValues() {
  return <>{trace.map(({ text, stack }, k) => { const x = 12 + k * 78; return <g key={k}><Mark x={x + 32} y={132}>{text.split(' ')[0].replace('_CONST', '')}</Mark><Note x={x + 32} y={149}>{text.split(' ')[1] ?? ''}</Note><Pile x={x + 6} base={108} w={52} h={27} items={stack.map((v, i) => ({ v, tone: i === stack.length - 1 ? tone.good : tone.a, strong: i === stack.length - 1 }))} />{k < 4 && <Arrow x1={x + 66} y1={94} x2={x + 78} y2={94} color={c.axis} />}</g>; })}<Mark x={200} y={174}>2 + 3 * 4, with the newest value on top</Mark></>;
}

function PointerMoves() {
  const lines = ['4  LOAD_LOCAL 2', '5  LOAD_LOCAL 0', '6  LE', '7  JZ 17', '8  LOAD_LOCAL 1', '…', '17 LOAD_LOCAL 1'];
  return <>
    <Code x={120} y={12} w={156} lines={lines.map((text, k) => ({ text, tone: k === 3 ? tone.hold : [4, 6].includes(k) ? tone.b : undefined, strong: k === 3 }))} row={24} /><path d="M100 82l12 7-12 7z" fill={tone.hold} /><Mark x={94} y={94} anchor="end" color={tone.hold}>next to run</Mark>
    <Path points={[[278, 90], [300, 90], [300, 113], [280, 113]]} color={tone.good} /><Path points={[[278, 84], [324, 84], [324, 161], [280, 161]]} color={tone.b} /><Mark x={306} y={74} anchor="start">0 on top:</Mark><Mark x={332} y={126} anchor="start">jump</Mark><Note x={200} y={206}>otherwise the pointer moves down one line</Note>
  </>;
}

function LeaveItOnTop() {
  return <><Mark x={96} y={18}>store, then load again</Mark><Code x={8} y={28} w={176} lines={['MUL', { text: 'STORE_LOCAL 2', tone: tone.bad }, 'PUSH_CONST 2', { text: 'LOAD_LOCAL 2', tone: tone.bad }, 'ADD']} row={26} /><Mark x={304} y={18}>leave it on the stack</Mark><Code x={216} y={28} w={176} lines={['PUSH_CONST 2', 'PUSH_CONST 3', 'PUSH_CONST 4', { text: 'MUL', tone: tone.good }, { text: 'ADD', tone: tone.good }]} row={26} /><Note x={304} y={188}>ADD finds 12 on top</Note><Note x={96} y={188}>two extra instructions</Note></>;
}

function CountToThreshold() {
  const rows = [['fact, n = 8', 8, 0], ['main, sum loop', 1, 8]]; const s = 24; const x = 122;
  return <>{rows.map(([name, calls, backs], k) => <g key={name}><Label x={x - 8} y={52 + k * 50} anchor="end" size={13}>{name}</Label>{Array.from({ length: calls + backs }, (_, i) => <Slot key={i} x={x + i * s} y={34 + k * 50} w={s - 3} h={26} tone={i < calls ? tone.a : tone.b} strong>{''}</Slot>)}<Mark x={x + 9 * s + 20 + 24} y={52 + k * 50} anchor="start">{calls + backs}</Mark></g>)}
    <path d={`M${x + 9 * s - 1.5} 24V122`} stroke={tone.hold} strokeWidth="3" /><Mark x={x + 9 * s} y={16} color={tone.hold}>threshold 9</Mark>
    <Slot x={x} y={134} w={20} h={18} tone={tone.a} strong /><Note x={x + 26} y={148} anchor="start">a call</Note><Slot x={x + 90} y={134} w={20} h={18} tone={tone.b} strong /><Note x={x + 116} y={148} anchor="start">a jump back in a loop</Note></>;
}

function StartOrSpeed() {
  return <><Lanes x={90} w={300} y={24} end={10} row={48} h={30} lanes={[['ahead', tone.a, [[0, 2.8, 'compile', 'hold'], [2.8, 6.4, 'fast at once', 'good']]], ['just in time', tone.a, [[2.8, 5.2, 'slow', undefined], [5.2, 6.4, '', 'hold'], [6.4, 9.8, 'fast', 'good']]]]} /><path d="M174 12V108" stroke={c.ink} strokeWidth="2" strokeDasharray="5 3" /><Mark x={180} y={18} anchor="start">the user starts the program</Mark><Note x={200} y={134}>the short block is compiling; lengths are examples</Note></>;
}

function GuardFails() {
  return <>
    <Slot x={8} y={52} w={106} h={36} tone={tone.hold} strong mono={false}>is it an integer?</Slot><Path points={[[114, 70], [176, 70]]} color={tone.good} width={2.6} /><Mark x={145} y={62} color={tone.good}>yes</Mark><Slot x={178} y={52} w={126} h={36} tone={tone.good} mono={false}>fast integer add</Slot><Path points={[[306, 70], [346, 70]]} color={tone.good} width={2.6} /><Mark x={370} y={75}>go on</Mark>
    <Path points={[[60, 88], [60, 140], [176, 140]]} color={tone.bad} width={2.6} /><Mark x={68} y={116} anchor="start" color={tone.bad}>no</Mark><Slot x={178} y={122} w={126} h={36} tone={tone.b} mono={false}>interpreter</Slot><Note x={241} y={176}>same place, same values, any type</Note><Mark x={241} y={40}>compiled code</Mark>
  </>;
}

const allocation = machineFor(presets['licm-loop'].source, ['n'], allPasses, 3).functions[0].allocation;
function LiveBars() {
  const x = v => 58 + v * 21.5;
  return <>
    <rect x={x(5)} y={18} width={x(11) - x(5)} height={allocation.intervals.length * 26 + 8} fill={tone.b} fillOpacity=".08" /><Note x={x(8)} y={14}>the loop</Note>
    {allocation.intervals.map(({ name, start, end }, k) => { const register = allocation.assignment.get(name); return <g key={name}><Label x={48} y={40 + k * 26} anchor="end" size={13} mono>{name}</Label><rect x={x(start)} y={25 + k * 26} width={x(end) - x(start)} height="20" rx="3" fill={register ? tone.good : tone.hold} fillOpacity=".25" stroke={register ? tone.good : tone.hold} strokeWidth="1.8" strokeDasharray={register ? undefined : '5 3'} /><Mark x={x(end) + 6} y={40 + k * 26} anchor="start" color={register ? tone.good : tone.hold}>{register ?? 'memory'}</Mark></g>; })}
    <path d={`M${x(0)} 212H${x(12)}`} stroke={c.axis} strokeWidth="1.6" />{[0, 4, 8, 12].map(v => <g key={v}><path d={`M${x(v)} 212v5`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(v)} y={231}>{v}</Note></g>)}<Note x={x(6)} y={249}>place in the list of instructions</Note>
  </>;
}

function OneCoversTwo() {
  return <><Mark x={96} y={18}>two operations</Mark><rect x={46} y={28} width="100" height="104" rx="14" fill={tone.good} fillOpacity=".12" stroke={tone.good} strokeWidth="2" strokeDasharray="5 3" /><Tree root={['load', ['+', 'base', '8']]} x={26} y={50} w={140} level={56} /><Arrow x1={188} y1={82} x2={222} y2={82} color={tone.good} width={2.6} /><Mark x={308} y={52}>one instruction</Mark><Slot x={226} y={64} w={164} h={36} tone={tone.good} strong>load r1, [base+8]</Slot><Note x={308} y={122}>adds, then reads there</Note></>;
}

const clash = (a, b) => a.start <= b.end && b.start <= a.end;
// Placed so that no line comes near the circle of a value that it does not join.
const ring = [[110, 28], [30, 28], [56, 104], [243, 28], [221, 150], [272, 99], [102, 168]];
const pick = allocation.intervals;
const registerOf = (() => { const used = []; return pick.map((interval, k) => { const taken = pick.slice(0, k).map((other, j) => clash(interval, other) ? used[j] : null); used[k] = [1, 2, 3, 4, 5].find(r => !taken.includes(r)); return used[k]; }); })();
function NeverTogether() {
  return <>{pick.map((a, i) => pick.slice(i + 1).map((b, j) => clash(a, b) && <path key={`${i}${j}`} d={`M${ring[i]}L${ring[i + j + 1]}`} stroke={c.axis} strokeWidth="1.6" />))}
    {pick.map(({ name }, k) => <g key={name}><Knot x={ring[k][0]} y={ring[k][1]} r={17} tone={tone.a}>{name}</Knot><Mark x={ring[k][0] + (name === 'k' ? -21 : 21)} y={ring[k][1] - 10} anchor={name === 'k' ? 'end' : 'start'}>{`r${registerOf[k]}`}</Mark></g>)}
    <Note x={318} y={86} anchor="start">a line joins</Note><Note x={318} y={103} anchor="start">values that</Note><Note x={318} y={120} anchor="start">are needed</Note><Note x={318} y={137} anchor="start">together</Note><Mark x={200} y={204}>joined values never share a register</Mark></>;
}

function NestedJumps() {
  const lines = ['block', '  loop', '    i <= n ?', '    br_if 1', '    s = s + i', '    i = i + 1', '    br 0', '  end', 'end'];
  return <><Code x={110} y={8} w={150} lines={lines.map((text, k) => ({ text, tone: [0, 8].includes(k) ? tone.b : [1, 7].includes(k) ? tone.a : [3, 6].includes(k) ? tone.hold : undefined }))} row={23} />
    <Path points={[[262, 93], [296, 93], [296, 208], [262, 208]]} color={tone.b} width={2.6} /><Mark x={304} y={140} anchor="start">false:</Mark><Mark x={304} y={157} anchor="start">out of both</Mark><Path points={[[108, 162], [72, 162], [72, 47], [108, 47]]} color={tone.a} width={2.6} /><Mark x={64} y={100} anchor="end">round</Mark><Mark x={64} y={117} anchor="end">again</Mark></>;
}

function CheckTypesOnce() {
  const steps = [['i32.const 3', ['i32']], ['i32.const 4', ['i32', 'i32']], ['i32.mul', ['i32']], ['return', []]];
  return <>{steps.map(([text, stack], k) => <g key={text}><Slot x={8} y={12 + k * 36} w={118} h={29} tone={tone.b}>{text}</Slot><Arrow x1={128} y1={26 + k * 36} x2={152} y2={26 + k * 36} color={c.axis} />{stack.map((v, i) => <Slot key={i} x={156 + i * 50} y={12 + k * 36} w={46} h={29} tone={tone.good}>{v}</Slot>)}{!stack.length && <Note x={160} y={31 + k * 36} anchor="start">empty</Note>}<Tick x={278} y={26 + k * 36} /></g>)}<Mark x={296} y={34} anchor="start">types only,</Mark><Mark x={296} y={51} anchor="start">no values</Mark><Note x={296} y={84} anchor="start">one pass</Note><Note x={296} y={101} anchor="start">before it runs</Note></>;
}

function BackToThirtyTwo() {
  return <><Slot x={8} y={20} w={128} h={34} tone={tone.a}>46341 * 46341</Slot><Path points={[[138, 30], [172, 22]]} /><Path points={[[72, 56], [72, 98], [172, 98]]} />
    <Slot x={174} y={6} w={112} h={34} tone={tone.bad}>2147488281</Slot><Mark x={294} y={20} anchor="start" color={tone.bad}>JavaScript *</Mark><Note x={294} y={38} anchor="start">too big</Note><Slot x={174} y={81} w={112} h={34} tone={tone.good} strong>-2147479015</Slot><Mark x={294} y={95} anchor="start" color={tone.good}>Math.imul</Mark><Note x={294} y={113} anchor="start">as in Calx</Note><Arrow x1={230} y1={42} x2={230} y2={78} color={tone.b} /><Mark x={240} y={64} anchor="start">minus 2 to the 32</Mark></>;
}

export default {
  'choosing-an-execution-target': [186, ThreeRoutes], 'decode-each': [218, DecodeEach],
  'bytecode-vm': [184, PileOfValues], 'pointer-moves': [214, PointerMoves], 'leave-it-on-top': [200, LeaveItOnTop],
  'jit-and-aot': [160, CountToThreshold], 'start-or-speed': [144, StartOrSpeed], 'guard-fails': [186, GuardFails],
  'register-allocation': [258, LiveBars], 'one-covers-two': [196, OneCoversTwo], 'never-together': [214, NeverTogether],
  'webassembly-and-transpilers': [226, NestedJumps], 'check-types-once': [160, CheckTypesOnce], 'back-to-32-bits': [126, BackToThirtyTwo],
};
