import React from 'react';
import { Arrow, Box, c, Cross, Label, Region, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { Cell, Route } from './parts.jsx';

function WaitingCost() {
  const row = (y, name, lost, scale) => <g>
    <Label x={8} y={y - 8} anchor="start" size={13}>{name}</Label>
    {[0, 1, 2, 3, 4].map(i => <Cell key={i} x={8 + i * scale} y={y} w={scale - 2} h={26} fill={i === 4 ? tone.value : tone.logic} strong={i === 4} label={i === 4 ? 'b' : ''} />)}
    {Array.from({ length: lost }, (_, i) => <Cell key={i} x={8 + (5 + i) * scale} y={y} w={scale - 2} h={26} empty fill={tone.wait} />)}
    <Label x={8 + (5 + lost / 2) * scale} y={y + 44} size={13} tone={tone.wait}>{`${lost} cycles lost`}</Label>
  </g>;
  return <>{row(30, 'Five-stage pipeline: b is a taken branch', 3, 25)}{row(112, 'Deeper pipeline', 10, 25)}</>;
}

function GuessAhead() {
  const lane = (y, right) => <g>
    <Label x={8} y={y + 5} anchor="start" size={13}>{right ? 'Right guess' : 'Wrong guess'}</Label>
    <Cell x={96} y={y - 14} w={36} h={28} label="b" strong fill={tone.value} />
    {[0, 1, 2].map(i => <Cell key={i} x={138 + i * 38} y={y - 14} w={34} h={28} label={String(i + 1)} fill={right ? tone.logic : tone.bad} dash={right ? undefined : '4 3'} />)}
    <line x1="252" x2="252" y1={y - 26} y2={y + 24} stroke={right ? tone.good : tone.bad} strokeWidth="2.6" />
    {[0, 1, 2].map(i => <Cell key={i} x={260 + i * 38} y={y - 14} w={34} h={28} label={right ? String(i + 4) : 'ABC'[i]} fill={tone.logic} />)}
  </g>;
  return <>
    <Label x={194} y={16} size={13} tone={c.muted}>guessed path</Label><Label x={252} y={36} size={13} tone={tone.logic}>branch decided</Label>
    {lane(72, true)}<Tick x={388} y={72} /><Label x={316} y={112} size={13} tone={tone.good}>carry on, nothing lost</Label>
    {lane(156, false)}{[0, 1, 2].map(i => <Cross key={i} x={155 + i * 38} y={186} size={5} />)}<Label x={316} y={196} size={13} tone={tone.bad}>start again elsewhere</Label>
  </>;
}

function AccuracyDots() {
  const grid = (x, wrong, title) => <g>
    <Label x={x + 84} y={18}>{title}</Label>
    {Array.from({ length: 100 }, (_, i) => { const miss = i % (100 / wrong) === 100 / wrong - 1; return <rect key={i} x={x + (i % 10) * 17} y={30 + Math.floor(i / 10) * 13} width="14" height="10" rx="2" fill={miss ? tone.bad : tone.good} fillOpacity={miss ? 0.75 : 0.18} stroke={miss ? tone.bad : tone.good} />; })}
    <Label x={x + 84} y={180} size={13} tone={tone.bad}>{`${wrong} wrong guesses`}</Label>
  </g>;
  return <>{grid(14, 20, '80% right')}{grid(218, 5, '95% right')}<Label x={200} y={204} size={13}>a quarter of the wasted work</Label></>;
}

const outcomes = ['T', 'T', 'T', 'T', 'N', 'T', 'T'];

function OneBitLoop() {
  const x = i => 96 + i * 42;
  return <>
    <Label x={86} y={45} anchor="end" size={13}>stored bit</Label><Label x={86} y={101} anchor="end" size={13}>happened</Label>
    {outcomes.map((outcome, i) => {
      const guess = i ? outcomes[i - 1] : 'T';
      const right = guess === outcome;
      return <g key={i}>
        <Cell x={x(i)} y={28} w={34} label={guess} fill={tone.store} strong={!right} /><Arrow x1={x(i) + 17} y1={58} x2={x(i) + 17} y2={80} color={right ? tone.idle : tone.bad} />
        <Cell x={x(i)} y={83} w={34} label={outcome} fill={tone.value} />
        {right ? <Tick x={x(i) + 17} y={126} /> : <Cross x={x(i) + 17} y={126} />}
      </g>;
    })}
    <path d={`M${x(0)} 16h${5 * 42 - 8}M${x(5)} 16h${2 * 42 - 8}`} stroke={tone.idle} strokeWidth="1.8" /><Label x={x(2) + 17} y={12} size={13} tone={c.muted}>first run</Label><Label x={x(6) - 4} y={12} size={13} tone={c.muted}>second run</Label>
    <Label x={x(4) + 38} y={152} size={13} tone={tone.bad}>one odd exit, two misses</Label>
    <Label x={8} y={152} anchor="start" size={13} tone={c.muted}>T taken · N not taken</Label>
  </>;
}

function CounterStates() {
  const x = i => 50 + i * 100;
  return <>
    <rect x="4" y="30" width="192" height="138" rx="8" fill={tone.idle} fillOpacity=".08" /><rect x="204" y="30" width="192" height="138" rx="8" fill={tone.store} fillOpacity=".1" />
    <Label x={100} y={20} size={13}>predicts not taken</Label><Label x={300} y={20} size={13} tone={tone.store}>predicts taken</Label>
    {[0, 1, 2].map(i => <g key={i}>
      <path d={`M${x(i) + 14} 78Q${x(i) + 50} 44 ${x(i + 1) - 18} 74`} fill="none" stroke={tone.value} strokeWidth="2.2" /><Arrow x1={x(i + 1) - 25} y1={68} x2={x(i + 1) - 13} y2={78} color={tone.value} />
      <path d={`M${x(i + 1) - 14} 122Q${x(i) + 50} 156 ${x(i) + 18} 126`} fill="none" stroke={tone.logic} strokeWidth="2.2" strokeDasharray="5 3" /><Arrow x1={x(i) + 25} y1={132} x2={x(i) + 13} y2={122} color={tone.logic} />
    </g>)}
    {[['SN', 0], ['WN', 1], ['WT', 2], ['ST', 3]].map(([name, value]) => <g key={name}><circle cx={x(value)} cy="100" r="25" fill={c.plot} /><circle cx={x(value)} cy="100" r="25" fill={tone.store} fillOpacity={0.08 + value * 0.1} stroke={tone.store} strokeWidth="2.2" /><Label x={x(value)} y={98} size={15} halo="none">{name}</Label><Label x={x(value)} y={115} size={13} mono halo="none" weight={500}>{value}</Label></g>)}
    <path d="M60 188H84" stroke={tone.value} strokeWidth="2.4" /><Label x={92} y={193} anchor="start" size={13}>taken: add 1</Label>
    <path d="M210 188H234" stroke={tone.logic} strokeWidth="2.4" strokeDasharray="5 3" /><Label x={242} y={193} anchor="start" size={13}>not taken: take 1</Label>
  </>;
}

function GshareIndex() {
  const bits = (x, y, text, fill) => [...text].map((bit, i) => <Cell key={i} x={x + i * 26} y={y} w={24} label={bit} fill={fill} strong={bit === '1'} />);
  return <>
    <Label x={8} y={29} anchor="start" size={13}>branch address bits</Label>{bits(148, 12, '0100', tone.logic)}
    <Label x={8} y={71} anchor="start" size={13}>last two outcomes</Label>{bits(200, 54, '10', tone.value)}
    <Label x={8} y={90} anchor="start" size={13} tone={c.muted}>taken, not taken</Label>
    <path d="M146 90H254" stroke={c.ink} strokeWidth="2" />
    <Label x={8} y={119} anchor="start" size={13}>exclusive OR</Label>{bits(148, 102, '0110', tone.store)}
    <Route points={[[256, 115], [286, 115], [286, 123], [312, 123]]} color={tone.store} width={2.8} /><Label x={272} y={106} size={13} tone={tone.store}>6</Label>
    <Label x={352} y={16} size={13} tone={tone.store}>counters</Label>
    {[['3', 'WT'], ['4', 'ST'], ['5', 'WN'], ['6', 'SN'], ['7', 'WT']].map(([slot, state], i) => <g key={slot}><Label x={312} y={42 + i * 28} anchor="end" size={13} mono tone={c.muted}>{slot === '6' ? '' : slot}</Label><Cell x={316} y={24 + i * 28} w={72} h={25} label={state} strong={slot === '6'} /></g>)}
    <Label x={200} y={184} size={13} tone={c.muted}>a different history reaches a different counter</Label>
  </>;
}

function TargetBuffer() {
  return <>
    <Label x={96} y={18} size={13} tone={tone.store}>branch target buffer</Label>
    <Label x={48} y={40} size={13} tone={c.muted}>branch at</Label><Label x={138} y={40} size={13} tone={c.muted}>jumped to</Label>
    {[['16', '8'], ['40', '96'], ['72', '60']].map(([from, to], i) => <g key={from}><Cell x={10} y={48 + i * 30} w={78} label={from} strong={i === 0} /><Cell x={98} y={48 + i * 30} w={82} label={to} strong={i === 0} fill={i ? tone.store : tone.value} /></g>)}
    <Label x={96} y={158} size={13}>fetching 16? go to 8 next</Label>
    <path d="M200 8V184" stroke={c.line} />
    <Label x={300} y={18} size={13} tone={tone.store}>return address stack</Label>
    {['', '32', '8'].map((value, i) => <Cell key={i} x={266} y={48 + i * 30} w={68} label={value} strong={i === 1} empty={!value} fill={i === 1 ? tone.value : tone.store} />)}
    <Route points={[[222, 60], [244, 60], [244, 86], [263, 86]]} color={tone.logic} /><Label x={226} y={44} size={13}>call</Label>
    <Route points={[[336, 92], [368, 92], [368, 58]]} color={tone.value} /><Label x={366} y={46} size={13}>ret</Label>
    <Label x={300} y={158} size={13}>last call, first return</Label><Label x={300} y={176} size={13} tone={c.muted}>next ret goes to 32</Label>
  </>;
}

function IssueWidth() {
  const slots = [[1, 2, 3, 4], [5, 6], [7], [8, 9, 10]];
  return <>
    <Label x={92} y={18} anchor="end" size={13} tone={c.muted}>cycle</Label>
    {slots.map((used, column) => <g key={column}>
      <Label x={132 + column * 68} y={18} mono size={13} tone={c.muted}>{column + 1}</Label>
      {[0, 1, 2, 3].map(slot => <Cell key={slot} x={102 + column * 68} y={28 + slot * 32} w={60} h={27} label={used[slot] ? `i${used[slot]}` : ''} empty={!used[slot]} fill={used[slot] ? tone.logic : tone.wait} />)}
    </g>)}
    {[1, 2, 3, 4].map((slot, i) => <Label key={slot} x={92} y={46 + i * 32} anchor="end" size={13}>{`slot ${slot}`}</Label>)}
    <Label x={236} y={178} size={13}>10 instructions ÷ 4 cycles = 2.5 per cycle</Label>
  </>;
}

function DependenceGraph() {
  const node = (x, y, name, text) => <Box x={x} y={y} w={116} h={44} lines={[name, text]} size={13} tone={tone.logic} />;
  return <>
    {[1, 2, 3].map((step, i) => <g key={step}><line x1="44" x2="396" y1={42 + i * 78} y2={42 + i * 78} stroke={c.grid} strokeWidth="1.6" /><Label x={8} y={39 + i * 78} anchor="start" size={13} tone={c.muted}>cycle</Label><Label x={18} y={56 + i * 78} mono size={14}>{step}</Label></g>)}
    <Arrow x1={204} y1={66} x2={146} y2={96} color={tone.value} width={2.6} /><Arrow x1={236} y1={66} x2={294} y2={96} color={tone.value} width={2.6} /><Label x={158} y={78} anchor="end" size={13} tone={tone.value}>r1</Label><Label x={284} y={78} anchor="start" size={13} tone={tone.value}>r1</Label>
    <Arrow x1={146} y1={144} x2={204} y2={174} color={tone.value} width={2.6} /><Arrow x1={294} y1={144} x2={236} y2={174} color={tone.value} width={2.6} /><Label x={158} y={170} anchor="end" size={13} tone={tone.value}>r2</Label><Label x={284} y={170} anchor="start" size={13} tone={tone.value}>r3</Label>
    {node(162, 20, 'i1', 'makes r1')}{node(80, 98, 'i2', 'makes r2')}{node(244, 98, 'i3', 'makes r3')}{node(162, 176, 'i4', 'makes r4')}
  </>;
}

function NameDependences() {
  const pair = (y, name, first, second, link, note, real) => <g>
    <Label x={8} y={y + 16} anchor="start" size={13}>{name}</Label><Label x={8} y={y + 34} anchor="start" size={13} weight={500} tone={real ? tone.value : c.muted}>{note}</Label>
    <Cell x={152} y={y} w={122} h={24} fill={tone.logic} label={first} /><Cell x={152} y={y + 32} w={122} h={24} fill={tone.logic} label={second} />
    <Route points={[[276, y + 12], [296, y + 12], [296, y + 44], [276, y + 44]]} color={real ? tone.value : tone.idle} dash={real ? undefined : '4 3'} width={2.6} />
    <Label x={306} y={y + 33} anchor="start" size={13} tone={real ? tone.value : c.muted}>{link}</Label>
  </g>;
  return <>
    {pair(12, 'Read after write', 'add r1, r2, r3', 'sub r4, r1, r5', 'value 12', 'a true dependence', true)}
    {pair(88, 'Write after read', 'add r1, r2, r3', 'sub r2, r4, r5', 'only the', 'name r2 is reused')}
    {pair(164, 'Write after write', 'add r1, r2, r3', 'sub r1, r4, r5', 'only the', 'name r1 is reused')}
    <Label x={306} y={138} anchor="start" size={13} tone={c.muted}>name</Label><Label x={306} y={214} anchor="start" size={13} tone={c.muted}>name</Label>
  </>;
}

function LoopUnrolling() {
  const copy = (x, y, n) => <g><Cell x={x} y={y} w={60} h={26} fill={tone.logic} label={`load ${n}`} mono={false} /><Arrow x1={x + 30} y1={y + 27} x2={x + 30} y2={y + 42} color={tone.value} /><Cell x={x} y={y + 43} w={60} h={26} fill={tone.logic} label={`add ${n}`} mono={false} /></g>;
  return <>
    <Label x={100} y={18}>One copy per trip</Label>
    {copy(14, 34, 1)}{copy(112, 34, 2)}<Arrow x1={78} y1={92} x2={108} y2={50} color={tone.idle} dashed="4 3" /><Label x={93} y={126} size={13} tone={c.muted}>loop branch between</Label>
    <path d="M196 8V136" stroke={c.line} />
    <Label x={298} y={18}>Unrolled twice</Label>
    {copy(226, 34, 1)}{copy(312, 34, 2)}<Label x={298} y={126} size={13} tone={tone.good}>both pairs side by side</Label>
  </>;
}

function VliwWord() {
  const words = [['load 1', 'load 2', '', 'count'], ['add 1', 'add 2', '', ''], ['store 1', 'store 2', '', 'branch']];
  return <>
    <Label x={200} y={16} size={13}>each row is one very long instruction</Label>
    {words.map((slots, row) => slots.map((text, i) => <Cell key={row + '-' + i} x={14 + i * 94} y={28 + row * 36} w={92} h={30} label={text || 'nothing'} empty={!text} fill={text ? tone.logic : tone.wait} mono={false} />))}
    <Label x={200} y={156} size={13} tone={c.muted}>the compiler filled the slots before the program ran</Label>
  </>;
}

function RenamingMap() {
  const column = (x, title, rows, fills) => <g><Label x={x + 74} y={18} size={13}>{title}</Label>{rows.map((text, i) => <Cell key={i} x={x} y={30 + i * 34} w={148} h={28} label={text} size={13} fill={fills[i]} />)}</g>;
  return <>
    {column(6, 'program names', ['lw  r1, 0(r9)', 'add r2, r1, r0', 'lw  r1, 8(r9)', 'add r3, r1, r0'], [tone.value, tone.value, tone.logic, tone.logic])}
    {column(246, 'physical registers', ['lw  p40, 0(p9)', 'add p41, p40, p0', 'lw  p42, 8(p9)', 'add p43, p42, p0'], [tone.value, tone.value, tone.logic, tone.logic])}
    {[0, 1, 2, 3].map(i => <Arrow key={i} x1={158} y1={44 + i * 34} x2={242} y2={44 + i * 34} color={tone.store} />)}
    <Label x={200} y={38} size={13} tone={tone.store}>r1 → p40</Label><Label x={200} y={106} size={13} tone={tone.store}>r1 → p42</Label>
    <Label x={200} y={186} size={13}>two different r1 values, so the pairs can overlap</Label>
  </>;
}

function OutOfOrderMachine() {
  return <>
    <Label x={52} y={16} size={13} tone={c.muted}>in order</Label><Label x={204} y={16} size={13} tone={tone.value}>any order</Label><Label x={348} y={16} size={13} tone={c.muted}>in order</Label>
    <path d="M106 8V216M298 8V216" stroke={c.line} strokeWidth="1.6" strokeDasharray="4 4" />
    <Box x={6} y={56} w={92} h={34} lines={['Fetch']} tone={tone.logic} size={13} /><Arrow x1={52} y1={92} x2={52} y2={114} color={tone.logic} /><Box x={6} y={116} w={92} h={34} lines={['Rename']} tone={tone.logic} size={13} />
    <Region x={114} y={36} w={90} h={142} label="Waiting" tone={tone.wait} dash={null} />
    {[['2', 'needs r1'], ['3', 'ready'], ['4', 'needs r3']].map(([n, note], i) => <Cell key={n} x={120} y={54 + i * 40} w={78} h={32} label={`${n} ${note}`} mono={false} fill={note === 'ready' ? tone.good : tone.wait} strong={note === 'ready'} size={13} />)}
    <Arrow x1={99} y1={133} x2={113} y2={133} color={tone.logic} head={6} />
    <Arrow x1={199} y1={110} x2={222} y2={110} color={tone.good} width={2.8} />
    <Region x={214} y={36} w={78} h={142} label="Units" tone={tone.logic} dash={null} /><Cell x={224} y={54} w={58} h={32} label="1 loads" mono={false} fill={tone.logic} strong /><Cell x={224} y={94} w={58} h={32} label="3 loads" mono={false} fill={tone.logic} strong /><Cell x={224} y={134} w={58} h={32} label="free" mono={false} empty fill={tone.idle} />
    <Arrow x1={293} y1={110} x2={308} y2={110} color={tone.logic} head={6} />
    <Region x={308} y={36} w={86} h={142} label="Reorder" tone={tone.store} dash={null} />
    {['1', '2', '3', '4'].map((n, i) => <Cell key={n} x={330} y={50 + i * 31} w={42} h={27} label={n} strong={i === 0} />)}
    <Label x={351} y={196} size={13} tone={tone.good}>oldest</Label><Label x={351} y={211} size={13} tone={tone.good}>leaves first</Label><Label x={52} y={176} size={13} tone={c.muted}>gives fresh</Label><Label x={52} y={192} size={13} tone={c.muted}>registers</Label>
    <Label x={204} y={200} size={13}>3 starts before 2</Label>
  </>;
}

function ReorderBuffer() {
  const entries = [['1', 'slow load', 'wait'], ['2', 'waiting', 'wait'], ['3', 'done', 'good'], ['4', 'done', 'good'], ['5', 'done', 'good']];
  return <>
    <Label x={52} y={18} size={13}>oldest</Label><Label x={348} y={18} size={13}>newest</Label>
    {entries.map(([n, state, kind], i) => <g key={n}><Cell x={12 + i * 76} y={28} w={72} h={50} fill={tone[kind]} strong={i === 0} /><Label x={48 + i * 76} y={49} mono size={15} halo="none">{n}</Label><Label x={48 + i * 76} y={68} size={13} halo="none">{state}</Label></g>)}
    <Arrow x1={48} y1={82} x2={48} y2={112} color={tone.wait} dashed="4 3" width={2.6} /><Cross x={48} y={98} size={6} tone={tone.wait} /><Label x={64} y={103} anchor="start" size={13} tone={tone.wait}>cannot commit yet, so nobody behind it can</Label>
    <Box x={12} y={118} w={376} h={32} lines={['Registers and memory that software sees: nothing new']} size={13} tone={tone.store} />
    <Label x={200} y={172} size={13} tone={c.muted}>when 1 and 2 are done, all five leave in order</Label>
  </>;
}

export default {
  'waiting-cost': [164, WaitingCost],
  'guessing-ahead': [204, GuessAhead],
  'accuracy-dots': [212, AccuracyDots],
  'one-bit-loop': [160, OneBitLoop],
  'branch-prediction': [202, CounterStates],
  'gshare-index': [194, GshareIndex],
  'target-buffer': [186, TargetBuffer],
  'issue-width': [188, IssueWidth],
  'superscalar-and-dependences': [228, DependenceGraph],
  'name-dependences': [230, NameDependences],
  'loop-unrolling': [140, LoopUnrolling],
  'vliw-word': [166, VliwWord],
  'renaming-map': [196, RenamingMap],
  'out-of-order-execution': [220, OutOfOrderMachine],
  'reorder-buffer': [182, ReorderBuffer],
};
