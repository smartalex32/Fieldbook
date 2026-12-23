import React, { useState } from 'react';
import { LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Route } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { PaddedDrawing, Stepper } from './LabControls.jsx';
import { alu, bitsOf, rippleAdd, valueOf } from './logic.js';

const width4 = 4;

function RippleDrawing({ a, b, subtract, reached, adder }) {
  return <PaddedDrawing height={subtract ? 264 : 210} maxWidth={560} label={`${reached} of 4 columns settled. ${adder.sum.slice(0, reached).map((bit, i) => `Column ${i} gives ${bit}, carry ${adder.carries[i + 1]}`).join('. ')}.`}>
    {width => {
      const top = subtract ? 54 : 0;
      const step = Math.min(118, (width - 34) / 4);
      const size = step - 18;
      const x = bit => width - 30 - (bit + 0.5) * step - (width - 34 - 4 * step) / 2;
      const y = 78 + top;
      const wire = (known, value) => known ? value ? tone.value : tone.store : tone.idle;
      return <>
        {bitsOf(a, 4).map((bit, i) => {
          const done = i < reached;
          const ready = i <= reached;
          const carry = adder.carries[i];
          const used = subtract ? 1 - bitsOf(b, 4)[i] : bitsOf(b, 4)[i];
          const ax = x(i) - size * 0.26;
          const bx = x(i) + size * 0.26;
          return <g key={i}>
            <Label x={ax} y={14} size={13} tone={c.muted}>a</Label><Label x={bx} y={14} size={13} tone={c.muted}>b</Label>
            <Label x={ax} y={34} mono size={16} tone={wire(true, bit)}>{bit}</Label><Label x={bx} y={34} mono size={16} tone={wire(true, bitsOf(b, 4)[i])}>{bitsOf(b, 4)[i]}</Label>
            {subtract && <><path d={`M${bx - 9} 44H${bx + 9}L${bx} 60Z`} fill={tone.logic} fillOpacity=".2" stroke={tone.logic} strokeWidth="1.8" /><circle cx={bx} cy="64" r="3.5" fill={c.plot} stroke={tone.logic} strokeWidth="1.8" />
              <Label x={bx} y={86} mono size={16} tone={wire(true, used)}>{used}</Label></>}
            <Arrow x1={ax} y1={40} x2={ax} y2={y - 2} color={wire(true, bit)} head={7} /><Arrow x1={bx} y1={subtract ? 92 : 40} x2={bx} y2={y - 2} color={wire(true, used)} head={7} />
            <Cell x={x(i) - size / 2} y={y} w={size} h={44} fill={done ? tone.logic : tone.idle} strong={done} empty={!done} label={done ? size < 48 ? String(bit + used + carry) : `${bit}+${used}+${carry}` : ready ? 'next' : 'waits'} mono={done} size={size > 46 || done ? 13 : 11} />
            <Arrow x1={x(i)} y1={y + 46} x2={x(i)} y2={y + 70} color={wire(done, adder.sum[i])} head={7} />
            <Cell x={x(i) - 15} y={y + 72} w={30} h={30} label={done ? String(adder.sum[i]) : '?'} size={16} strong={done} empty={!done} fill={done ? tone.value : tone.idle} />
            <Label x={x(i)} y={y + 120} size={13} tone={c.muted}>{2 ** i}</Label>
          </g>;
        })}
        {adder.carries.map((carry, i) => {
          const from = i ? x(i - 1) - size / 2 - 1 : width - 6;
          const to = i < 4 ? x(i) + size / 2 + 2 : from - 22;
          const known = i <= reached;
          return <g key={i}><Route points={[[from, y + 30], [to, y + 30]]} color={wire(known, carry)} head={6} width={known && carry ? 3 : 2} />
            {known && <Label x={(from + to) / 2} y={y + 20} mono size={14} tone={wire(true, carry)}>{carry}</Label>}</g>;
        })}
      </>;
    }}
  </PaddedDrawing>;
}

export default function AdderLab() {
  const [operation, setOperation] = useState('add');
  const [a, setA] = useState(5);
  const [b, setB] = useState(7);
  const [reached, setReached] = useState(2);
  const subtract = operation === 'sub';
  const left = bitsOf(a, width4);
  const right = bitsOf(b, width4);
  const adder = rippleAdd(left, subtract ? right.map(bit => 1 - bit) : right, subtract ? 1 : 0);
  const { result, flags } = alu(operation, left, right);
  const finished = reached === width4;
  const flag = value => finished ? value : 'not ready';
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`${a} ${subtract ? '−' : '+'} ${b}`} status={finished ? `Result ${valueOf(result)}` : `${reached} of 4 columns ready`} tone={finished ? 'success' : 'primary'}>
      <RippleDrawing {...{ a, b, subtract, reached, adder }} />
    </PlotStage>
    <Stepper name="Columns settled" unit="Column" value={reached} max={width4} onChange={setReached} />
    <Segmented label="Operation" value={operation} options={[['add', 'Add'], ['sub', 'Subtract']]} onChange={setOperation} />
    <div className="arch-controls">
      <Slider name="a" min={0} max={15} value={a} onChange={setA} />
      <Slider name="b" min={0} max={15} value={b} onChange={setB} />
    </div>
    <Metrics items={[['Time so far', `${reached * 2 + (finished ? 1 : 0)} gate delays`], ['Zero', flag(flags.zero)], ['Negative', flag(flags.negative)], ['Carry', flag(flags.carry)], ['Overflow', flag(flags.overflow)]]} />
  </LabInstrument>;
}
