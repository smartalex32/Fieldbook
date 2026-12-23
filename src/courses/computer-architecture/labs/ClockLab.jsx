import React, { useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { axisLine, Cell } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { clockTiming, clockToOutput, gigahertz, setup } from './clock.js';
import { count, decimal } from './LabControls.jsx';

const names = ['Adder', 'Compare'];
const latest = 720;

function CycleDrawing({ period, paths, timing }) {
  const critical = paths[1] >= paths[0] ? 1 : 0;
  return <Drawing height={222} maxWidth={680} label={`Clock period ${period} ps. ${names.map((name, i) => `${name} settles at ${timing.arrivals[i]} ps, ${timing.late[i] ? 'too late' : 'in time'}`).join('. ')}.`}>
    {width => {
      const x = ps => 24 + ps * (width - 48) / latest;
      return <>
        <rect x={x(timing.deadline)} y="24" width={x(period) - x(timing.deadline)} height="144" fill={tone.store} fillOpacity=".3" />
        {[0, period].map(ps => <g key={ps}><line x1={x(ps)} x2={x(ps)} y1="22" y2="170" stroke={tone.logic} strokeWidth="2.6" /><Label x={x(ps)} y={15} size={13} tone={tone.logic}>edge</Label></g>)}
        {names.map((name, i) => {
          const y = 48 + i * 68;
          const late = timing.late[i];
          const end = timing.arrivals[i];
          const fill = late ? tone.bad : i === critical ? tone.wait : tone.logic;
          return <g key={name}>
            <Label x={x(0) + 6} y={y - 5} anchor="start" size={13}>{`${name}: ready at ${end} ps`}</Label>
            <Cell x={x(0)} y={y} w={x(clockToOutput) - x(0)} h={28} fill={tone.store} strong />
            <Cell x={x(clockToOutput)} y={y} w={Math.max(2, x(end) - x(clockToOutput))} h={28} fill={fill} strong={i === critical} label={paths[i] >= 120 ? String(paths[i]) : ''} />
            {late ? <Cross x={x(end) + 13} y={y + 14} /> : <Tick x={x(end) + 13} y={y + 14} />}
          </g>;
        })}
        {axisLine({ x, y: 170, from: 0, to: latest, ticks: [0, 200, 400, 600], unit: 'time after the first edge (ps)' })}
      </>;
    }}
  </Drawing>;
}

export default function ClockLab() {
  const [period, setPeriod] = useState(400);
  const [adder, setAdder] = useState(160);
  const [compare, setCompare] = useState(380);
  const paths = [adder, compare];
  const timing = clockTiming({ period, paths });
  const late = names.filter((_, i) => timing.late[i]);
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`${clockToOutput} + ${Math.max(...paths)} + ${setup} = ${timing.shortest} ps`} status={late.length ? 'Too fast' : 'Works'} tone={late.length ? 'danger' : 'success'}>
      <CycleDrawing {...{ period, paths, timing }} />
    </PlotStage>
    <p role="status">{late.length ? `The next edge comes too soon. ${late.join(' and ')} ${late.length > 1 ? 'have' : 'has'} not settled ${setup} ps before it, so the register may store a wrong value.` : `Both results are steady ${setup} ps before the next edge, so the registers store the right values.`}</p>
    <div className="arch-controls">
      <Slider name="Clock period" min={300} max={680} step={20} value={period} onChange={setPeriod} format={count('ps')} />
      <Slider name="Adder logic" min={80} max={600} step={20} value={adder} onChange={setAdder} format={count('ps')} />
      <Slider name="Compare logic" min={80} max={600} step={20} value={compare} onChange={setCompare} format={count('ps')} />
    </div>
    <Metrics items={[['Clock frequency', `${decimal(gigahertz(period))} GHz`], ['Shortest safe period', `${timing.shortest} ps`], ['Highest safe frequency', `${decimal(gigahertz(timing.shortest))} GHz`], ['Spare time', `${timing.slack} ps`.replace('-', '−')]]} />
  </LabInstrument>;
}
