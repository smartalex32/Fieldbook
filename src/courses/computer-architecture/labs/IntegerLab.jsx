import React, { useState } from 'react';
import { LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Label } from '../../../components/lab/SystemFigure.jsx';
import { Bits, Cell, Route } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { PaddedDrawing } from './LabControls.jsx';
import { readAddition } from './logic.js';

const eight = value => (value & 255).toString(2).padStart(8, '0');
const minus = value => String(value).replace('-', '−');

function SumDrawing({ a, b, sum, signed, range }) {
  return <PaddedDrawing height={262} maxWidth={560} label={`${sum.left} + ${sum.right} is ${sum.exact}. The eight stored bits ${eight(sum.pattern)} read as ${sum.stored}.`}>
    {width => {
      const right = 48;
      const cell = Math.min(40, (width - right - 26) / 8);
      const x = (width - right - 26 - cell * 8) / 2 + 26;
      const bits = eight(sum.pattern);
      const [low, high] = range;
      const [from, to] = [Math.min(0, 2 * low), 2 * high + 1];
      const at = value => 10 + (value - from) * (width - 20) / (to - from);
      const row = (y, value, number, fill) => <><Bits x={x} y={y} bits={eight(value)} cell={cell} fill={fill} /><Label x={x + cell * 8 + 8} y={y + 20} anchor="start" mono size={15}>{minus(number)}</Label></>;
      return <>
        {[128, 64, 32, 16, 8, 4, 2, 1].map((weight, i) => <Label key={weight} x={!i && signed ? x + cell - 4 : x + (i + 0.5) * cell} y={14} anchor={!i && signed ? 'end' : 'middle'} size={13} weight={!i && signed ? 750 : 500} tone={!i && signed ? tone.store : c.muted}>{!i && signed ? '−128' : weight}</Label>)}
        {row(22, a, sum.left, tone.store)}{row(56, b, sum.right, tone.store)}<Label x={x - 12} y={76} size={16}>+</Label>
        <path d={`M${x - 24} 91H${x + cell * 8 + right}`} stroke={c.ink} strokeWidth="2" />
        {sum.carryOut === 1 && <Cell x={x - 25} y={98} w={22} h={28} label="1" fill={signed ? tone.idle : tone.bad} dash="4 3" />}
        <Bits x={x} y={98} bits={bits} cell={cell} fill={tone.store} lit={signed ? [0] : []} litFill={sum.wraps ? tone.bad : tone.value} />
        <Label x={x + cell * 8 + 8} y={118} anchor="start" mono size={15} tone={sum.wraps ? tone.bad : tone.good}>{minus(sum.stored)}</Label>
        <rect x={at(low)} y="196" width={at(high) - at(low)} height="22" rx="3" fill={tone.store} fillOpacity=".16" stroke={tone.store} strokeWidth="1.5" />
        <line x1={at(from)} x2={at(to)} y1="207" y2="207" stroke={c.axis} strokeWidth="1.5" />
        <Label x={at((low + high) / 2)} y={256} size={13} tone={tone.store}>fits in 8 bits</Label>
        {[low, high].map(value => <Label key={value} x={at(value)} y={237} size={13} mono anchor={value === 0 ? 'start' : 'middle'}>{minus(value)}</Label>)}
        {sum.wraps && <Route points={[[at(sum.exact), 196], [at(sum.exact), 172], [at(sum.stored), 172], [at(sum.stored), 197]]} color={tone.bad} width={2.6} />}
        <circle cx={at(sum.exact)} cy="207" r="7" fill={sum.wraps ? c.plot : tone.good} stroke={sum.wraps ? tone.wait : tone.good} strokeWidth="2.6" />
        {sum.wraps && <circle cx={at(sum.stored)} cy="207" r="7" fill={tone.bad} />}
        <Label x={width / 2} y={156} size={13} tone={sum.wraps ? tone.bad : tone.good}>{sum.wraps ? `true sum ${minus(sum.exact)}, stored as ${minus(sum.stored)}` : `true sum ${minus(sum.exact)}, stored correctly`}</Label>
      </>;
    }}
  </PaddedDrawing>;
}

export default function IntegerLab() {
  const [reading, setReading] = useState('signed');
  const [a, setA] = useState(100);
  const [b, setB] = useState(100);
  const signed = reading === 'signed';
  const range = signed ? [-128, 127] : [0, 255];
  const sum = readAddition(a, b, signed);
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`${minus(sum.left)} + ${minus(sum.right)}`} status={sum.wraps ? 'Overflow' : 'Fits'} tone={sum.wraps ? 'danger' : 'success'}>
      <SumDrawing {...{ a, b, sum, signed, range }} />
    </PlotStage>
    <Segmented label="Read the bits as" value={reading} options={[['signed', 'Signed'], ['unsigned', 'Unsigned']]} onChange={setReading} />
    <div className="arch-controls">
      <Slider name="First number" min={range[0]} max={range[1]} value={sum.left} onChange={value => setA(value & 255)} format={minus} />
      <Slider name="Second number" min={range[0]} max={range[1]} value={sum.right} onChange={value => setB(value & 255)} format={minus} />
    </div>
    <Metrics items={[['Stored bits', '0x' + sum.pattern.toString(16).toUpperCase().padStart(2, '0')], ['Carry out', sum.carryOut], ['True sum', minus(sum.exact)], ['Stored value', minus(sum.stored)]]} />
  </LabInstrument>;
}
