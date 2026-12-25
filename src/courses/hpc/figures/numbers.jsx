import React from 'react';
import { Arrow, Block, c, Dots, Guide, Line, Mark, Note, Span } from '../../../components/lab/ModelParts.jsx';
import { heatStep } from '../labs/models.js';
import { Bars, Clock, Slot, Strip, tone } from './parts.jsx';

const warm = [280, 280, 288, 280, 280];
function FieldToCells() {
  const x = place => 46 + place * 76;
  return <><Mark x={12} y={20} anchor="start" color={tone.truth}>The real patch: warm everywhere in between</Mark><path d={`M${x(0)} 94H${x(1)}C${x(1.6)} 94 ${x(1.6)} 42 ${x(2)} 42S${x(2.4)} 94 ${x(3)} 94H${x(4)}`} fill="none" stroke={tone.truth} strokeWidth="2.8" /><Line d="M30 100H370" width={1.4} />
    {[0, 1, 2, 3, 4].map(k => <Guide key={k} d={`M${x(k)} 100V142`} />)}<Strip x={x(0) - 36} y={146} w={76} values={warm.map(value => value + ' K')} color={tone.read} /><Mark x={x(0)} y={192}>c0</Mark><Mark x={x(1)} y={192}>c1</Mark><Mark x={x(2)} y={192}>c2</Mark><Mark x={x(3)} y={192}>c3</Mark><Mark x={x(4)} y={192}>c4</Mark><Note x={200} y={214}>The grid keeps one value for each cell</Note></>;
}

function FiveCells() {
  const next = heatStep(warm, 1 / 8);
  const x = k => 44 + k * 68;
  return <><Mark x={12} y={20} anchor="start" color={tone.read}>Old values, only read (K)</Mark><Strip x={x(0)} y={32} w={68} values={warm} /><Mark x={12} y={176} anchor="start" color={tone.made}>New values, only written (K)</Mark><Strip x={x(0)} y={126} w={68} values={next} color={tone.made} />
    <Arrow x1={x(1) + 32} y1={64} x2={x(2) + 18} y2={122} color={tone.read} /><Arrow x1={x(2) + 32} y1={64} x2={x(2) + 32} y2={122} color={tone.read} /><Arrow x1={x(3) + 32} y1={64} x2={x(2) + 46} y2={122} color={tone.read} /><Mark x={x(1) + 24} y={96}>⅛</Mark><Mark x={x(2) + 46} y={84}>¾</Mark><Mark x={x(3) + 42} y={96}>⅛</Mark><Mark x={x(0) + 32} y={96} color={c.muted}>held</Mark><Mark x={x(4) + 32} y={96} color={c.muted}>held</Mark></>;
}

function StepTooLarge() {
  const panel = (x, title, ratio, color) => <g><Mark x={x + 80} y={20}>{title}</Mark>{[0, 1, 2].map(step => { const values = step === 0 ? warm : step === 1 ? heatStep(warm, ratio) : heatStep(heatStep(warm, ratio), ratio); const base = 74 + step * 54; return <g key={step}><Line d={`M${x} ${base}H${x + 160}`} width={1.3} /><Bars x={x + 5} base={base} w={30} values={values} from={280} scale={2.6} colors={values.map(value => value < 280 ? tone.fault : color)} /><Mark x={x - 6} y={base + 4} anchor="end" mono>{step}</Mark></g>; })}</g>;
  return <>{panel(28, 'r = 1/8: spreads out', 1 / 8, tone.read)}{panel(222, 'r = 3/4: swings', 3 / 4, tone.read)}<Note x={200} y={222}>Bars show kelvins above or below 280 K, after 0, 1 and 2 steps</Note></>;
}

function WhereTimeGoes() {
  const x = seconds => 14 + seconds * 4;
  const row = (y, title, step) => <g><Mark x={12} y={y} anchor="start">{title}</Mark><Block x={x(0)} y={y + 10} w={step * 4} h={32} color={tone.made} /><Block x={x(step)} y={y + 10} w={240} h={32} color={tone.wait} dash="5 3" /><Mark x={x(step / 2)} y={y + 31}>{`${step} s`}</Mark><Mark x={x(step + 30)} y={y + 31}>writing results, 60 s</Mark></g>;
  return <>{row(20, 'Before: 90 s', 30)}{row(88, 'Stepping three times as fast: 70 s', 10)}<Clock x={x(0)} y={142} w={360} to={90} ticks={[0, 30, 60, 90]} unit=" s" /></>;
}

function TwoAdditionTrees() {
  const node = (x, y, text, color) => <g><rect x={x - 28} y={y - 16} width="56" height="32" rx="6" fill={c.plot} stroke={color} strokeWidth="2" /><Mark x={x} y={y + 5} mono>{text}</Mark></g>;
  const tree = (x, title, values, middle, answer, color, note) => <g><Mark x={x} y={20}>{title}</Mark><Line d={`M${x - 62} 54L${x - 31} 108M${x} 54L${x - 31} 108L${x + 18} 164M${x + 62} 54L${x + 18} 164`} width={1.8} />{values.map((text, k) => <g key={text}>{node(x + (k - 1) * 62, 54, text, tone.read)}</g>)}{node(x - 31, 108, middle, tone.store)}{node(x + 18, 164, answer, color)}<Mark x={x - 18} y={169} anchor="end" color={color}>{note}</Mark></g>;
  return <>{tree(100, 'Small number first', ['10⁸', '1', '−10⁸'], '10⁸', '0', tone.fault, '1 lost')}{tree(300, 'Large numbers first', ['10⁸', '−10⁸', '1'], '0', '1', tone.made, '1 kept')}</>;
}

function GapBetweenNumbers() {
  const x = value => 200 + value * 17;
  return <><Mark x={12} y={20} anchor="start">Numbers that binary32 can store near 100 000 000</Mark><Line d="M20 84H380" width={2} />{[-8, 0, 8].map(value => <g key={value}><Line d={`M${x(value)} 72v24`} color={tone.store} width={3} /><Mark x={x(value)} y={116} mono>{value === 0 ? '10⁸' : value < 0 ? '−8' : '+8'}</Mark></g>)}<Dots points={[[x(1), 84]]} color={tone.fault} r={5} /><Mark x={x(1) + 6} y={52} anchor="start" color={tone.fault}>10⁸ + 1 falls here</Mark><path d={`M${x(1)} 78Q${x(0.5)} 56 ${x(0) + 2} 68`} fill="none" stroke={tone.fault} strokeWidth="2" strokeDasharray="4 3" /><Mark x={x(-0.6)} y={52} anchor="end" color={tone.store}>and is stored here</Mark></>;
}

function CloseTemperatures() {
  const x = value => 200 + value * 6200;
  return <><Mark x={12} y={20} anchor="start">Two readings, each uncertain by 0.01 K</Mark>{[[-0.001, 52, tone.read, 'A'], [0.001, 92, tone.made, 'B']].map(([value, y, color, name]) => <g key={name}><Line d={`M${x(value - 0.01)} ${y}H${x(value + 0.01)}M${x(value - 0.01)} ${y - 8}v16M${x(value + 0.01)} ${y - 8}v16`} color={color} /><Dots points={[[x(value), y]]} color={color} r={5} /><Mark x={x(value - 0.01) - 10} y={y + 5} anchor="end" color={color}>{name}</Mark></g>)}<Line d="M130 128H270" width={1.4} /><Span x1={138} y1={138} x2={262} y2={138} /><Mark x={200} y={162}>0.02 K wide</Mark><Guide d={`M${x(-0.001)} 52V112M${x(0.001)} 92V112`} color={tone.fault} /><Mark x={x(0) + 14} y={117} anchor="start" color={tone.fault}>0.002 K apart</Mark></>;
}

function ByteOffsets() {
  return <>{[[14, 'row by row', k => k, 0], [214, 'column by column', k => Math.floor(k / 4) + 3 * (k % 4), 1]].map(([x, title, at, byColumn]) => <g key={title}><Mark x={x + 86} y={20}>{title}</Mark>{Array.from({ length: 12 }, (_, k) => { const [row, col] = [Math.floor(k / 4), k % 4]; const first = byColumn ? col === 0 : row === 0; return <Slot key={k} x={x + col * 43} y={32 + row * 34} w={40} h={31} color={first ? tone.read : tone.frame} fill={first ? 0.3 : 0.06}>{8 * at(k)}</Slot>; })}</g>)}<Note x={200} y={158}>Shaded: neighbours in memory, first in line</Note></>;
}

function StrideInMemory() {
  const strip = (y, title, picked, color) => <g><Mark x={12} y={y} anchor="start">{title}</Mark>{Array.from({ length: 12 }, (_, k) => <Slot key={k} x={14 + k * 31} y={y + 26} w={29} h={24} color={picked.includes(k) ? color : tone.frame} fill={picked.includes(k) ? 0.35 : 0.05} />)}{picked.slice(1).map((k, n) => <path key={k} d={`M${28 + picked[n] * 31} ${y + 24}Q${28 + (picked[n] + k) * 15.5} ${y + 6} ${27 + k * 31} ${y + 22}`} fill="none" stroke={color} strokeWidth="2" />)}</g>;
  return <>{strip(20, 'Along a row: jumps of 8 bytes', [0, 1, 2, 3], tone.made)}{strip(94, 'Down a column: jumps of 32 bytes', [0, 4, 8], tone.fault)}<Note x={200} y={166}>A 3 × 4 array stored row by row, laid out in one line</Note></>;
}

function DoubleTheSide() {
  const cube = (x, base, side) => { const d = side * 0.35; return <g><path d={`M${x} ${base}v${-side}h${side}v${side}Z`} fill={tone.made} fillOpacity=".3" stroke={tone.made} strokeWidth="1.8" /><path d={`M${x} ${base - side}l${d} ${-d}h${side}l${-d} ${d}M${x + side} ${base}l${d} ${-d}v${-side}`} fill="none" stroke={tone.made} strokeWidth="1.8" /></g>; };
  return <><Mark x={100} y={20}>numbers to store</Mark><Mark x={300} y={20}>work to multiply</Mark><Block x={30} y={100} w={34} h={34} color={tone.store} /><Block x={104} y={66} w={68} h={68} color={tone.store} /><Mark x={47} y={156}>N</Mark><Mark x={138} y={156}>2N: 4 times</Mark>{cube(222, 134, 34)}{cube(296, 134, 68)}<Mark x={242} y={156}>N</Mark><Mark x={334} y={156}>2N: 8 times</Mark></>;
}

const table = [[5, 0, 0, 2], [0, 0, 0, 0], [0, 3, 0, 0], [1, 0, 4, 0]];
function RowPointers() {
  const values = [5, 2, 3, 1, 4];
  const columns = [0, 3, 1, 0, 2];
  const pointers = [0, 2, 2, 3, 5];
  const at = k => 176 + k * 42;
  return <>{table.map((row, i) => row.map((value, j) => <Slot key={`${i}${j}`} x={14 + j * 30} y={34 + i * 30} w={28} h={28} color={value ? tone.read : tone.frame} fill={value ? 0.3 : 0.04}>{value}</Slot>))}<Mark x={74} y={20}>the whole matrix</Mark>
    <Mark x={at(0)} y={20} anchor="start">values, in row order</Mark><Strip x={at(0)} y={30} w={42} h={26} values={values} /><Mark x={at(0)} y={78} anchor="start">col, their columns</Mark><Strip x={at(0)} y={88} w={42} h={26} values={columns} color={tone.store} /><Mark x={14} y={186} anchor="start">row_ptr</Mark>{pointers.map((value, k) => <g key={k}><Slot x={92 + k * 58} y={168} w={34} h={26} color={tone.wait}>{value}</Slot><Mark x={109 + k * 58} y={212} color={c.muted}>{k < 4 ? `row ${k}` : 'end'}</Mark></g>)}
    <Guide d={`M109 166L${at(0)} 118M${167} 166L${at(2) - 2} 118M${225} 166L${at(2) - 1} 118M${283} 166L${at(3) - 2} 118M341 166L${at(5) - 2} 118`} color={tone.wait} width={1.6} /></>;
}

function PaddedRows() {
  const lengths = [2, 1, 2, 5, 1];
  const panel = (x, title, width) => <g><Mark x={x} y={20} anchor="start">{title}</Mark>{lengths.map((length, row) => Array.from({ length: width ?? length }, (_, k) => <Slot key={`${row}${k}`} x={x + k * 32} y={32 + row * 26} w={30} h={23} color={k < length ? tone.read : tone.fault} dash={k < length ? undefined : '3 3'} fill={k < length ? 0.3 : 0.05} />))}</g>;
  return <>{panel(14, 'CSR: 11 stored')}{panel(222, 'ELL: 25 stored', 5)}<Note x={200} y={184}>Dashed: padding, to match the longest row</Note></>;
}

function GatherInputs() {
  const [column, input] = [k => 112 + k * 62, k => 32 + k * 43];
  return <>{[[20, [0, 1, 2, 3], tone.made, 'close by'], [122, [0, 3, 5, 7], tone.fault, 'scattered']].map(([y, picks, color, text]) => <g key={text}><Mark x={12} y={y + 4} anchor="start" color={color}>{text}</Mark>{picks.map((k, n) => <g key={k}><Slot x={column(n)} y={y - 12} w={40} h={24} color={tone.store}>{k}</Slot><Arrow x1={column(n) + 20} y1={y + 15} x2={input(k) + 20} y2={y + 47} color={color} width={1.8} /></g>)}{Array.from({ length: 8 }, (_, k) => <Slot key={k} x={input(k)} y={y + 50} w={39} h={24} color={picks.includes(k) ? color : tone.frame} fill={picks.includes(k) ? 0.35 : 0.05}>{k}</Slot>)}<Guide d={`M${input(4) - 2} ${y + 44}V${y + 80}`} color={tone.store} width={2} /></g>)}<Note x={200} y={220}>Top: column numbers in one row. Bottom: the vector x.</Note></>;
}

export default {
  'hpc-scientific-workflows-models': [226, FieldToCells],
  'five-cells': [186, FiveCells],
  'step-too-large': [232, StepTooLarge],
  'where-time-goes': [172, WhereTimeGoes],
  'hpc-floating-point-reproducibility': [190, TwoAdditionTrees],
  'gap-between-numbers': [126, GapBetweenNumbers],
  'close-temperatures': [172, CloseTemperatures],
  'hpc-complexity-dense-structures': [168, ByteOffsets],
  'stride-in-memory': [176, StrideInMemory],
  'double-the-side': [166, DoubleTheSide],
  'row-pointers': [222, RowPointers],
  'padded-rows': [194, PaddedRows],
  'gather-inputs': [232, GatherInputs],
};
