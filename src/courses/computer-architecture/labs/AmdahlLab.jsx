import React, { useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { Note } from '../figures/parts.jsx';
import { Kernel } from '../figures/Roofline.jsx';
import { tone } from '../tones.js';
import { DataDisclosure, DataTable, decimal, PaddedDrawing, percent } from './LabControls.jsx';
import { amdahl, amdahlLimit } from './performance.js';

const partSpeed = index => 10 ** (index / 4);
const powers = [1, 10, 100, 1000];

/** Time before and after, and below it the overall gain for every speedup of the improved part. */
function AmdahlDrawing({ p, speed, actual, limit, sentence }) {
  return <PaddedDrawing height={400} maxWidth={620} label={sentence}>
    {width => {
      const bar = (y, name, part, rest) => {
        const w = share => share * width;
        return <g>
          <Note x={0} y={y - 7} anchor="start">{name}</Note>
          {part > 0 && <rect x={w(rest)} y={y} width={Math.max(1.5, w(part))} height="30" fill={tone.good} fillOpacity=".4" stroke={tone.good} strokeWidth="1.6" />}
          {rest > 0 && <rect x="0" y={y} width={w(rest)} height="30" fill={tone.wait} fillOpacity=".4" stroke={tone.wait} strokeWidth="1.6" />}
        </g>;
      };
      const x = value => 44 + Math.log10(value) * (width - 62) / 3;
      const y = value => 356 - Math.log10(value) * 62;
      return <>
        {bar(22, 'Before: 100% of the time', p, 1 - p)}{bar(82, `After: ${decimal(100 / actual)}% of the time`, p / speed, 1 - p)}
        {p > 0 && p < 1 && <path d={`M${(1 - p) * width} 18V56M${(1 - p) * width} 78V118`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 3" />}
        <Note x={0} y={148} anchor="start">Overall speedup</Note>
        {powers.map(value => <g key={value}><line x1={x(1)} x2={x(1000)} y1={y(value)} y2={y(value)} stroke={c.grid} /><line x1={x(value)} x2={x(value)} y1={y(1)} y2={y(1000)} stroke={c.grid} /><Note x={38} y={y(value) + 4} anchor="end" mono tone={c.muted}>{value}</Note><Note x={x(value)} y={374} mono tone={c.muted}>{value}</Note></g>)}
        {limit <= 1000 && <><line x1={x(1)} x2={x(1000)} y1={y(limit)} y2={y(limit)} stroke={tone.wait} strokeWidth="2.2" strokeDasharray="7 4" /><Note x={x(1) + 8} y={y(limit) - 8} anchor="start" tone={tone.wait}>{`limit ${decimal(limit)}×`}</Note></>}
        <polyline points={Array.from({ length: 49 }, (_, i) => 10 ** (i / 16)).map(value => `${x(value)},${y(amdahl(p, value))}`).join(' ')} fill="none" stroke={tone.good} strokeWidth="3" />
        <Kernel x={x(speed)} y={y(actual)} /><Note x={(x(1) + x(1000)) / 2} y={394}>speedup of the improved part</Note>
      </>;
    }}
  </PaddedDrawing>;
}

export default function AmdahlLab() {
  const [fraction, setFraction] = useState(90);
  const [index, setIndex] = useState(4);
  const p = fraction / 100;
  const speed = partSpeed(index);
  const actual = amdahl(p, speed);
  const limit = amdahlLimit(p);
  const sentence = p === 1 ? `Everything improves, so the whole program is ${decimal(actual)} times faster.` : p === 0 ? 'Nothing in the program improves, so it takes as long as before.' : `The whole program is ${decimal(actual)} times faster. The ${percent(1 - p)} that does not improve keeps it from ever passing ${decimal(limit)} times.`;
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`1 ÷ (${decimal(1 - p)} + ${decimal(p)} ÷ ${decimal(speed)})`} status={`${decimal(actual)}× overall`}><AmdahlDrawing {...{ p, speed, actual, limit, sentence }} /></PlotStage>
    <p role="status">{sentence}</p>
    <Legend items={[['Part that improves', tone.good], ['Part that stays the same', tone.wait], ['This program', tone.value]]} />
    <div className="arch-controls">
      <Slider name="Improvable fraction" min={0} max={100} value={fraction} onChange={setFraction} format={value => value + '%'} />
      <Slider name="Speedup of that part" min={0} max={12} value={index} onChange={setIndex} format={value => decimal(partSpeed(value)) + '×'} />
    </div>
    <Metrics items={[['Overall speedup', decimal(actual) + '×'], ['Upper limit', Number.isFinite(limit) ? decimal(limit) + '×' : 'Unbounded in this model']]} />
    <DataDisclosure summary="See the time spent in each part">
      <DataTable label="Time as percent of the original task" headers={['Part', 'Before (%)', 'After (%)']} rows={[['Stays the same', decimal(100 * (1 - p)), decimal(100 * (1 - p))], ['Improves', fraction, decimal(fraction / speed, 3)]]} />
    </DataDisclosure>
  </LabInstrument>;
}
