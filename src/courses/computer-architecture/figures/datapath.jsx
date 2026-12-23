import React from 'react';
import { Arrow, Box, c, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { programFor, run } from '../labs/rv32.js';
import { tone } from '../tones.js';
import DatapathDrawing, { datapathHeight } from './DatapathDrawing.jsx';
import { Alu, axisLine, Cell, Route, Selector } from './parts.jsx';

const load = run(programFor('memory')).trace.find(entry => entry.signals.memRead);

function FollowAdd() {
  return <>
    <Label x={36} y={52} size={13}>PC</Label><Cell x={12} y={60} w={48} h={34} label="8" size={15} strong />
    <Arrow x1={62} y1={77} x2={83} y2={77} color={tone.logic} width={2.6} />
    <Label x={142} y={42} size={13}>Instruction</Label><Label x={142} y={57} size={13}>memory</Label><Cell x={86} y={64} w={114} h={28} label="add x3, x1, x2" size={13} strong />
    <Arrow x1={202} y1={77} x2={222} y2={77} color={tone.logic} width={2.6} />
    <Label x={262} y={40} size={13}>Registers</Label>
    {[['x1', '5'], ['x2', '7'], ['x3', '12']].map(([name, value], i) => <g key={name}><Label x={246} y={66 + i * 27} anchor="end" size={13} mono tone={c.muted}>{name}</Label><Cell x={252} y={48 + i * 27} w={44} h={24} label={value} strong fill={i === 2 ? tone.value : tone.store} /></g>)}
    <Route points={[[298, 60], [342, 60], [342, 81]]} /><Route points={[[298, 87], [311, 87], [311, 44], [380, 44], [380, 81]]} />
    <Alu x={322} y={82} w={76} h={44} lines={['add']} />
    <Route points={[[360, 128], [360, 156], [274, 156], [274, 129]]} width={3} /><Label x={316} y={176} mono size={14} tone={tone.value}>5 + 7 = 12</Label>
    <Route points={[[36, 96], [36, 140], [72, 140]]} color={tone.logic} /><Box x={74} y={124} w={72} h={32} lines={['8 + 4']} size={13} tone={tone.logic} />
    <Label x={110} y={176} size={13} tone={tone.logic}>next PC = 12</Label>
  </>;
}

const stations = [['Instruction', 'memory'], ['Read', 'registers'], ['ALU', ''], ['Data', 'memory'], ['Write', 'register']];

function SharedParts() {
  const x = i => 92 + i * 70;
  return <>
    {stations.map((lines, i) => <g key={i}>
      {lines.map((line, j) => <Label key={j} x={x(i)} y={16 + j * 16} size={13}>{line}</Label>)}
      <rect x={x(i) - 22} y="42" width="44" height="164" rx="8" fill={tone.idle} fillOpacity=".08" stroke={tone.idle} strokeWidth="1.4" />
    </g>)}
    {[['add', [0, 1, 2, 4]], ['lw', [0, 1, 2, 3, 4]], ['sw', [0, 1, 2, 3]], ['beq', [0, 1, 2]]].map(([name, used], row) => {
      const y = 64 + row * 40;
      return <g key={name}>
        <Label x={10} y={y + 5} anchor="start" mono size={15}>{name}</Label>
        <Wire d={used.map((station, i) => i && station - used[i - 1] > 1 ? `Q${x(station - 1)} ${y + 28} ${x(station)} ${y}` : `${i ? 'L' : 'M'}${x(station)} ${y}`).join('')} tone={tone.value} width={3} />
        {used.map(station => <circle key={station} cx={x(station)} cy={y} r="8" fill={c.plot} stroke={tone.value} strokeWidth="3" />)}
      </g>;
    })}
    <Label x={x(2) + 28} y={189} anchor="start" size={13} tone={tone.logic}>may change the PC</Label>
  </>;
}

function ControlSelector() {
  const panel = (x, text, choice, values) => <g>
    <Label x={x + 92} y={18} mono>{text}</Label>
    {[['register', values[0], 44], ['constant', values[1], 86]].map(([name, value, y], i) => {
      const on = choice === i;
      return <g key={name}>
        <Label x={x + 4} y={y + 5} anchor="start" size={13} tone={on ? c.ink : c.muted}>{name}</Label><Cell x={x + 66} y={y - 13} w={36} label={value} strong={on} empty={!on} fill={on ? tone.value : tone.idle} />
        <Wire d={`M${x + 102} ${y}H${x + 124}`} tone={on ? tone.value : tone.idle} width={on ? 3 : 1.6} />
      </g>;
    })}
    <Selector x={x + 124} y={28} w={24} h={74} to="right" />
    <Wire d={choice ? `M${x + 126} 86L${x + 147} 65` : `M${x + 126} 44L${x + 147} 65`} tone={tone.value} width={3} />
    <Arrow x1={x + 148} y1={65} x2={x + 184} y2={65} color={tone.value} width={3} />
    <Arrow x1={x + 136} y1={128} x2={x + 136} y2={102} color={tone.logic} dashed="4 3" /><Label x={x + 100} y={146} size={13} tone={tone.logic}>{choice ? 'control says: constant' : 'control says: register'}</Label>
  </g>;
  return <>{panel(4, 'add x3, x1, x2', 0, ['7', '—'])}<path d="M200 8V152" stroke={c.line} />{panel(208, 'lw x3, 0(x1)', 1, ['—', '0'])}</>;
}

function NextPc() {
  return <>
    <Label x={36} y={84} size={13}>PC</Label><Cell x={12} y={92} w={48} h={32} label="16" size={15} strong />
    <Wire d="M60 108H78M78 52V160" tone={tone.logic} /><Arrow x1={78} y1={52} x2={98} y2={52} color={tone.logic} /><Arrow x1={78} y1={160} x2={98} y2={160} color={tone.logic} />
    <Box x={100} y={34} w={88} h={36} lines={['16 + 4']} tone={tone.logic} /><Box x={100} y={142} w={88} h={36} lines={['16 − 8']} tone={tone.logic} strong />
    <Wire d="M188 52H262" /><Label x={225} y={46} size={13} mono tone={c.muted}>20</Label>
    <Wire d="M188 160H222V108H262" tone={tone.logic} width={3} /><Label x={206} y={150} size={13} mono tone={tone.logic}>8</Label>
    <Selector x={262} y={34} w={28} h={92} to="right" />
    <Arrow x1={290} y1={80} x2={334} y2={80} color={tone.logic} width={3} /><Label x={364} y={62} size={13}>next PC</Label><Cell x={338} y={68} w={52} h={28} label="8" size={15} strong fill={tone.logic} />
    <Box x={258} y={150} w={136} h={44} lines={['x1 is 2, not 0', 'so take the branch']} size={13} tone={tone.value} /><Arrow x1={276} y1={148} x2={276} y2={125} color={tone.logic} dashed="4 3" />
    <Label x={36} y={24} anchor="start" size={13} mono>bne x1, x0, −8</Label>
  </>;
}

function ThreeFactors() {
  return <>
    {[0, 1, 2].map(i => <g key={i}>
      <Label x={72 + i * 128} y={18} size={13}>{`instruction ${i + 1}`}</Label>
      {[0, 1].map(j => <Cell key={j} x={10 + i * 128 + j * 62} y={40} w={60} h={38} fill={tone.logic} strong={j === 0} label="200 ps" />)}
      <path d={`M${11 + i * 128} 34v-6h120v6`} fill="none" stroke={tone.store} strokeWidth="1.8" />
    </g>)}
    <Arrow x1={10} y1={96} x2={390} y2={96} color={tone.wait} width={2.6} doubleEnded />
    <Label x={200} y={124} size={15}>3 instructions × 2 cycles × 200 ps = 1200 ps</Label>
    <Label x={200} y={146} size={13} tone={c.muted}>N × CPI × clock period</Label>
  </>;
}

const parts = [['fetch', 200], ['read', 100], ['ALU', 200], ['memory', 200], ['write', 100]];

function SlowestInstruction() {
  const x = ps => 58 + ps * 0.4;
  return <>
    {[['lw', [0, 1, 2, 3, 4], 800], ['sw', [0, 1, 2, 3], 700], ['add', [0, 1, 2, 4], 600], ['beq', [0, 1, 2], 500]].map(([name, used, total], row) => {
      let from = 0;
      const y = 30 + row * 40;
      return <g key={name}>
        <Label x={48} y={y + 19} anchor="end" mono size={15}>{name}</Label>
        {used.map(part => { const [label, time] = parts[part]; const left = from; from += time; return <Cell key={part} x={x(left)} y={y} w={time * 0.4 - 2} h={28} mono={false} label={label} fill={name === 'lw' ? tone.wait : tone.logic} size={13} />; })}
        {total < 800 && <Cell x={x(total)} y={y} w={(800 - total) * 0.4 - 2} h={28} empty fill={tone.idle} mono={false} label={total < 700 ? 'idle' : ''} />}
      </g>;
    })}
    <line x1={x(800)} x2={x(800)} y1="22" y2="190" stroke={tone.wait} strokeWidth="2.6" strokeDasharray="6 4" /><Label x={x(800)} y={16} anchor="end" size={13} tone={tone.wait}>clock edge at 800 ps</Label>
    {axisLine({ x, y: 190, from: 0, to: 800, ticks: [0, 200, 400, 600, 800], unit: 'time in the cycle (ps)' })}
  </>;
}

function MixAverage() {
  const x = share => 48 + share * 336;
  const y = ps => 190 - ps * 0.19;
  let from = 0;
  return <>
    <rect x={x(0)} y={y(800)} width={336} height={y(0) - y(800)} fill={tone.wait} fillOpacity=".12" />
    {[['add', 0.2, 600], ['lw', 0.1, 800], ['sw', 0.15, 700], ['beq', 0.55, 500]].map(([name, share, time]) => {
      const left = x(from); from += share;
      return <g key={name}>
        <rect x={left} y={y(time)} width={share * 336 - 1.5} height={y(0) - y(time)} fill={c.plot} /><rect x={left} y={y(time)} width={share * 336 - 1.5} height={y(0) - y(time)} fill={tone.logic} fillOpacity=".22" stroke={tone.logic} strokeWidth="1.5" />
        <Label x={left + share * 168} y={150} size={13} mono halo="none">{name}</Label><Label x={left + share * 168} y={168} size={13} halo="none">{time}</Label>
        <Label x={left + share * 168} y={208} size={13} tone={c.muted}>{Math.round(share * 100)}%</Label>
      </g>;
    })}
    <line x1={x(0)} x2={x(1)} y1={y(800)} y2={y(800)} stroke={tone.wait} strokeWidth="2.6" /><Label x={x(1)} y={y(800) - 7} anchor="end" size={13} tone={tone.wait}>charged every time: 800 ps</Label>
    <line x1={x(0)} x2={x(1)} y1={y(580)} y2={y(580)} stroke={tone.good} strokeWidth="2.4" strokeDasharray="6 4" /><Label x={x(1)} y={y(580) - 7} anchor="end" size={13} tone={tone.good}>average path: 580 ps</Label>
    <path d={`M${x(0)} ${y(800)}V${y(0)}H${x(1)}`} fill="none" stroke={c.axis} strokeWidth="1.5" />
    {[0, 400, 800].map(ps => <Label key={ps} x={42} y={y(ps) + 5} anchor="end" size={13} mono tone={c.muted}>{ps}</Label>)}
    <Label x={x(0.5)} y={228} size={13} tone={c.muted}>share of the instructions run</Label>
  </>;
}

function ThreeDesigns() {
  const x = seconds => 14 + seconds * 218;
  return <>
    {[['A  single-cycle', 'CPI 1.00 × 800 ps', 1.6, tone.wait], ['B  multi-cycle', 'CPI 3.55 × 200 ps', 1.42, tone.logic], ['C  pipelined', 'CPI 1.25 × 220 ps', 0.55, tone.good]].map(([name, sum, seconds, fill], row) => {
      const y = 18 + row * 56;
      return <g key={name}>
        <Label x={14} y={y} anchor="start" size={13}>{name}</Label><Label x={386} y={y} anchor="end" size={13} mono tone={c.muted}>{sum}</Label>
        <Cell x={x(0)} y={y + 7} w={x(seconds) - x(0)} h={26} fill={fill} strong label={`${seconds.toFixed(2)} s`} />
      </g>;
    })}
    {axisLine({ x, y: 174, from: 0, to: 1.7, ticks: [0, 0.5, 1, 1.5], unit: 'running time (s)' })}
  </>;
}

export default {
  'three-designs': [218, ThreeDesigns],
  'from-instruction-to-hardware': [184, FollowAdd],
  'shared-parts': [214, SharedParts],
  'control-selector': [156, ControlSelector],
  'datapath-and-control': [datapathHeight + 4, () => <DatapathDrawing entry={load} width={400} />],
  'next-pc': [202, NextPc],
  'cpu-time-and-cpi': [156, ThreeFactors],
  'slowest-instruction': [232, SlowestInstruction],
  'mix-average': [236, MixAverage],
};
