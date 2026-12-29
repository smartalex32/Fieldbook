import React from 'react';
import { modelGrowth } from '../labs/cost.js';
import { Arrow, Brace, c, Caret, Label, Mark, Note, Slot, Slots, tone, Wire } from './parts.jsx';

function TiedDeadlines() {
  const jobs = [['A', 3], ['B', 1], ['C', 3], ['D', 1]];
  const sorted = [...jobs].sort((p, q) => p[1] - q[1]);
  const spot = (row, k) => [54 + k * 78, row];
  const cell = ([name, due], k, y) => <g key={name + y}><Slot x={spot(0, k)[0]} y={y} w={62} tone={due === 3 ? tone.now : tone.data} strong={due === 3}>{`${name} · ${due}`}</Slot></g>;
  return <><Note x={8} y={18} anchor="start">arrival order: job and deadline hour</Note>{jobs.map((job, k) => cell(job, k, 28))}
    {jobs.map((job, k) => { const to = sorted.indexOf(job); return <Arrow key={job[0]} x1={85 + k * 78} y1={60} x2={85 + to * 78} y2={122} color={job[1] === 3 ? tone.now : tone.data} width={job[1] === 3 ? 2.4 : 1.6} dashed={job[1] === 3 ? undefined : '5 4'} />; })}
    {sorted.map((job, k) => cell(job, k, 126))}<Note x={200} y={180}>A still comes before C, because A arrived first</Note></>;
}

function HowMuchOrder() {
  const line = (y, title, items, note) => <g key={title}><Mark x={8} y={y - 8} anchor="start">{title}</Mark><Slots x={8} y={y} w={36} items={items} /><Note x={272} y={y + 20} anchor="start">{note}</Note></g>;
  const lit = (values, test, t = tone.done) => values.map(v => test(v) ? { v, tone: t, strong: true } : { v, tone: tone.rest });
  return <>{line(28, 'A timeline: every record in place', lit([1, 2, 4, 5, 7, 8, 9], () => true), '7 in order')}
    {line(94, 'First at 6 or later, in sorted times', lit([1, 2, 4, 5, 7, 8, 9], v => v === 7), '1 place found')}
    {line(160, 'The middle value: sides stay unsorted', [4, 1, 2, 5, 9, 8, 7].map(v => v === 5 ? { v, tone: tone.done, strong: true } : { v, tone: tone.rest }), '1 value found')}</>;
}

function RangeBetween() {
  return <><Slots x={50} y={64} w={60} items={[0, 1, 2, 3, 4].map(k => k >= 1 && k < 4 ? { v: 'abcde'[k], tone: tone.now, strong: true } : { v: 'abcde'[k], tone: tone.rest })} />
    {[0, 1, 2, 3, 4, 5].map(k => <g key={k}><path d={`M${50 + k * 60} 56V102`} stroke={k === 1 || k === 4 ? tone.aid : tone.rest} strokeWidth={k === 1 || k === 4 ? 3 : 1.2} /><Label x={50 + k * 60} y={120} size={13} mono tone={k === 1 || k === 4 ? tone.aid : c.muted}>{k}</Label></g>)}
    <Brace x1={110} x2={290} y={48} up color={tone.now} /><Mark x={200} y={32} color={tone.now}>4 − 1 = 3 records</Mark><Mark x={110} y={140} color={tone.aid}>left, included</Mark><Mark x={290} y={140} color={tone.aid}>right, not included</Mark></>;
}

function MeetingEnds() {
  const strip = (y, l, m, r, title) => <g key={title}><Mark x={8} y={y - 10} anchor="start">{title}</Mark><Slots x={24} y={y} w={52} items={[0, 1, 2, 3, 4].map(k => ({ v: '', tone: k >= l && k < m ? tone.now : k >= m && k < r ? tone.data : tone.rest, strong: k >= l && k < r, dash: !(k >= l && k < r) }))} /></g>;
  return <>{strip(34, 0, 2, 5, 'Two neighbours share the mark at 2')}<Caret x={128} y={68}>2</Caret><Note x={76} y={92}>[0, 2)</Note><Note x={206} y={92}>[2, 5)</Note><Mark x={300} y={54} anchor="start">no gap,</Mark><Mark x={300} y={71} anchor="start">no overlap</Mark>
    {strip(136, 0, 0, 0, 'Both ends at 5: nothing left')}<Caret x={284} y={170}>5, 5</Caret><Mark x={300} y={148} anchor="start">empty, but</Mark><Mark x={300} y={165} anchor="start">a real place</Mark></>;
}

function LowerBoundTrace() {
  const values = [1, 3, 3, 5];
  const steps = [[0, 4, 2], [0, 2, 1], [0, 1, 0]];
  return <><Note x={8} y={18} anchor="start">Where would 3 go in a sorted list?</Note>{steps.map(([lo, hi, mid], k) => { const y = 32 + k * 50; return <g key={k}><Slots x={14} y={y} w={40} items={values.map((v, i) => ({ v, tone: i === mid ? tone.now : i >= lo && i < hi ? tone.data : tone.rest, strong: i === mid, dash: i < lo || i >= hi }))} />
    <Mark x={196} y={y + 13} anchor="start">{`index ${mid} holds ${values[mid]}`}</Mark><Note x={196} y={y + 30} anchor="start">{values[mid] >= 3 ? 'large enough: look left' : 'too small: look right'}</Note></g>; })}
    <Caret x={54} y={170} tone={tone.done} /><Mark x={68} y={184} anchor="start" color={tone.done}>answer: index 1, the first 3</Mark></>;
}

function ShiftIn() {
  const row = (y, items, note) => <g><Slots x={14} y={y} w={44} items={items} /><Note x={292} y={y + 20} anchor="start">{note}</Note></g>;
  const done = v => ({ v, tone: tone.done });
  return <>{row(24, [done(2), done(4), done(5), { v: 3, tone: tone.now, strong: true }, 1, 6], 'next is 3')}
    <path d="M80 58V68H116M124 58V68H160" stroke={tone.extra} strokeWidth="2" fill="none" /><path d="M124 68l-9 -4v8ZM168 68l-9 -4v8Z" fill={tone.extra} />
    {row(82, [done(2), { v: '', dash: true, tone: tone.now }, { v: 4, tone: tone.extra, strong: true }, { v: 5, tone: tone.extra, strong: true }, 1, 6], '4 and 5 move')}{row(130, [done(2), { v: 3, tone: tone.now, strong: true }, done(4), done(5), 1, 6], '3 drops in')}<Note x={102} y={184}>sorted part, one record longer</Note><Brace x1={14} x2={190} y={162} color={tone.done} /></>;
}

function BrokenTie() {
  const [before, after] = [['3a', '3b', '1'], ['1', '3b', '3a']];
  return <><Mark x={8} y={20} anchor="start">Before</Mark><Slots x={90} y={6} w={56} items={before.map((v, k) => ({ v, tone: k === 1 ? tone.data : tone.now, strong: k !== 1 }))} />
    <path d="M118 44C130 74 220 74 230 96M230 44C218 74 128 74 118 96" fill="none" stroke={tone.now} strokeWidth="2.2" /><path d="M118 102l-5 -10h10ZM230 102l-5 -10h10Z" fill={tone.now} />
    <Mark x={8} y={124} anchor="start">After</Mark><Slots x={90} y={106} w={56} items={after.map((v, k) => ({ v, tone: k === 0 ? tone.done : tone.wrong, strong: k > 0 }))} /><Mark x={276} y={118} anchor="start" color={tone.wrong}>3b now comes</Mark><Mark x={276} y={135} anchor="start" color={tone.wrong}>before 3a</Mark><Note x={174} y={166}>one long swap jumps over the equal key</Note></>;
}

function CallTree() {
  const levels = modelGrowth(8).levels;
  return <>{levels.map(({ calls, work }, d) => { const y = 34 + d * 44; const w = 256 / calls; return <g key={d}>{Array.from({ length: calls }, (_, k) => <g key={k}>{d > 0 && <path d={`M${8 + w * (k + 0.5)} ${y}L${8 + w * 2 * (Math.floor(k / 2) + 0.5)} ${y - 18}`} stroke={tone.rest} strokeWidth="1.4" />}<Slot x={8 + w * k + 2} y={y} w={w - 4} h={26} tone={work ? tone.data : tone.done}>{8 / calls}</Slot></g>)}
      <Mark x={308} y={y + 18}>{work ? '8' : '0'}</Mark><Note x={326} y={y + 18} anchor="start">{work ? 'to merge' : 'sorted'}</Note></g>; })}<Note x={136} y={20}>records in each call</Note><Note x={320} y={20}>work</Note><Note x={200} y={214}>three merging levels of 8 make 24 units of work</Note></>;
}

function ThreeShapes() {
  const shape = (x0, d, name, lines) => { const works = [0, 1, 2, 3].map(k => 2 ** k * (8 / 2 ** k) ** d); const scale = 54 / Math.max(...works); return <g key={d}><Mark x={x0 + 58} y={18}>{name}</Mark>{works.map((w, k) => <g key={k}><rect x={x0 + 58 - w * scale} y={30 + k * 28} width={2 * w * scale} height="20" fill={tone.now} fillOpacity=".3" stroke={tone.now} strokeWidth="1.6" /><Label x={x0 + 58} y={45 + k * 28} size={13} mono>{w}</Label></g>)}{lines.map((line, k) => <Note key={k} x={x0 + 58} y={162 + k * 17}>{line}</Note>)}</g>; };
  return <>{shape(10, 0, 'local work 1', ['bottom level', 'dominates'])}{shape(142, 1, 'local work n', ['all levels', 'cost the same'])}{shape(274, 2, 'local work n²', ['top level', 'dominates'])}</>;
}

function MergeHeads() {
  const cell = (v, t, strong) => ({ v, tone: t, strong });
  return <><Note x={83} y={18}>left run</Note><Slots x={14} y={26} w={46} items={[{ v: '1C', dash: true, tone: tone.rest }, cell('3A', tone.now, true), '3B']} /><Note x={317} y={18}>right run</Note><Slots x={248} y={26} w={46} items={[{ v: '2D', dash: true, tone: tone.rest }, cell('3E', tone.now, true), '5F']} />
    <Arrow x1={83} y1={60} x2={187} y2={104} color={tone.now} width={2.6} /><Mark x={196} y={82} anchor="start" color={tone.now}>equal keys: the left goes first</Mark><Note x={17} y={126} anchor="start">output</Note>
    <Slots x={72} y={106} w={46} items={[cell('1C', tone.done), cell('2D', tone.done), cell('3A', tone.now, true), ...['', '', ''].map(v => ({ v, dash: true, tone: tone.rest }))]} /><Note x={200} y={160}>only the two front records are ever compared</Note></>;
}

function DecisionTree() {
  const q = (x, y, text) => <Slot key={text + x} x={x - 27} y={y} w={54} h={26} tone={tone.aid}>{text}</Slot>;
  const leaf = (x, y, text) => <Slot key={text} x={x - 23} y={y} w={46} h={26} tone={tone.done}>{text}</Slot>;
  const line = (a, b, text, side) => <g key={a + ',' + b}><Wire d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} width={1.6} /><Note x={(a[0] + b[0]) / 2 + side} y={(a[1] + b[1]) / 2 + 2}>{text}</Note></g>;
  return <>{line([200, 40], [110, 66], 'yes', -26)}{line([200, 40], [290, 66], 'no', 23)}{line([110, 92], [34, 182], 'yes', -18)}{line([110, 92], [136, 118], 'no', 16)}{line([290, 92], [250, 182], 'yes', -18)}{line([290, 92], [318, 118], 'no', 17)}{line([136, 144], [92, 182], 'yes', -21)}{line([136, 144], [150, 182], 'no', 15)}{line([318, 144], [308, 182], 'yes', -17)}{line([318, 144], [366, 182], 'no', 17)}
    {q(200, 14, 'a < b')}{q(110, 66, 'b < c')}{q(290, 66, 'a < c')}{q(136, 118, 'a < c')}{q(318, 118, 'b < c')}{leaf(34, 182, 'abc')}{leaf(92, 182, 'acb')}{leaf(150, 182, 'cab')}{leaf(250, 182, 'bac')}{leaf(308, 182, 'bca')}{leaf(366, 182, 'cba')}<Note x={200} y={226}>six possible orders need six different endings</Note></>;
}

function ThreeRegions() {
  const values = [5, 2, 7, 5, 1, 9, 5, 3];
  const pivot = 5;
  const parts = [values.filter(v => v < pivot), values.filter(v => v === pivot), values.filter(v => v > pivot)];
  const colours = [tone.data, tone.done, tone.now];
  const paint = v => colours[v < pivot ? 0 : v === pivot ? 1 : 2];
  let at = 0;
  return <><Note x={8} y={18} anchor="start">pivot 5, picked at random</Note><Slots x={28} y={28} w={43} items={values.map(v => ({ v, tone: paint(v), strong: v === pivot }))} /><Arrow x1={200} y1={64} x2={200} y2={86} color={tone.rest} />
    <Slots x={28} y={92} w={43} items={parts.flat().map(v => ({ v, tone: paint(v), strong: v === pivot }))} />{parts.map((part, k) => { const from = 28 + at * 43; at += part.length; return <g key={k}><Brace x1={from + 3} x2={from + part.length * 43 - 3} y={126} color={colours[k]} /><Mark x={from + part.length * 21.5} y={150} color={colours[k]}>{['smaller', 'equal: finished', 'larger'][k]}</Mark></g>; })}<Note x={200} y={178}>only the two outer parts need more work</Note></>;
}

function DigitPasses() {
  const start = [21, 12, 11];
  const units = [...start].sort((a, b) => a % 10 - b % 10);
  const tens = [...units].sort((a, b) => Math.floor(a / 10) - Math.floor(b / 10));
  const rows = [[start, 'arrival', null], [units, 'by units digit', 1], [tens, 'then by tens digit', 0]];
  return <>{rows.map(([values, name, digit], r) => <g key={name}><Mark x={8} y={34 + r * 66} anchor="start">{name}</Mark>{values.map((v, k) => <g key={v}>{r > 0 && <Arrow x1={194 + rows[r - 1][0].indexOf(v) * 74} y1={14 + r * 66 - 20} x2={194 + k * 74} y2={12 + r * 66} color={v === 21 ? tone.data : tone.now} />}
      {String(v).split('').map((d, i) => <Slot key={i} x={168 + k * 74 + i * 26} y={14 + r * 66} w={26} tone={digit === i ? tone.now : tone.data} strong={digit === i}>{d}</Slot>)}</g>)}</g>)}<Note x={200} y={200}>11 and 12 keep their order in the second pass</Note></>;
}

export default {
  'ordering-records': [192, TiedDeadlines],
  'how-much-order': [200, HowMuchOrder],
  'half-open-ranges': [152, RangeBetween],
  'meeting-ends': [204, MeetingEnds],
  'search-and-elementary-sorts': [198, LowerBoundTrace],
  'shift-in': [194, ShiftIn],
  'broken-tie': [178, BrokenTie],
  'recursion-and-recurrences': [226, CallTree],
  'three-shapes': [190, ThreeShapes],
  'scalable-ordering': [172, MergeHeads],
  'decision-tree': [238, DecisionTree],
  'three-regions': [190, ThreeRegions],
  'digit-passes': [210, DigitPasses],
};
