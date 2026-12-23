import React, { useState } from 'react';
import { ChipToggle, ControlGroup, LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, tone } from '../figures/parts.jsx';
import { lockTrace } from './lock-model.js';
import './emb-labs.css';

const horizon = 18;
const taskTone = { Sampler: tone.signal, Filter: tone.cpu, Logger: tone.store };

function PriorityDrawing({ trace, inheritance }) {
  const { spans, released, wait } = trace;
  return <Drawing height={286} label={`The sampler waits ${wait} milliseconds. The order is ${spans.map(({ task, from, to }) => `${task} from ${from} to ${to}`).join(', ')} milliseconds.`}>
    {width => {
      const x = time => 62 + time * (width - 78) / horizon;
      const y = level => 134 - level * 44;
      return <>
        <Label x={54} y={26} anchor="end" size={13} tone={tone.wait}>Waiting</Label>
        <Bar x={x(1)} y={8} w={x(released) - x(1)} h={26} color={tone.wait} dash="4 3" label={x(released) - x(1) > 100 ? `sampler, ${wait} ms` : `${wait} ms`} />
        {['Low', 'Middle', 'High'].map((name, level) => <g key={name}>
          <Label x={54} y={y(level) + 20} anchor="end" size={13}>{name}</Label>
          <line x1={x(0)} x2={x(horizon)} y1={y(level) + 32} y2={y(level) + 32} stroke={c.grid} strokeWidth="1.4" />
        </g>)}
        {[1, released].map(time => <line key={time} x1={x(time)} x2={x(time)} y1="8" y2="222" stroke={tone.wait} strokeWidth="1.6" strokeDasharray="4 3" />)}
        {inheritance && <path d={`M${x(1)} ${y(0)}V${y(2) + 32}`} stroke={tone.store} strokeWidth="3" />}
        {spans.map(({ task, from, to, level }) => {
          const w = x(to) - x(from);
          return <Bar key={from} x={x(from)} y={y(level)} w={w} h={32} color={taskTone[task]} strong label={w > 52 ? task : w > 12 ? task[0] : undefined} />;
        })}
        <Label x={54} y={207} anchor="end" size={13}>Lock</Label>
        <Bar x={x(0)} y={190} w={x(released) - x(0)} h={24} color={tone.store} label={x(released) - x(0) > 90 ? 'held by logger' : 'held'} />
        <Bar x={x(released)} y={190} w={x(released + 1) - x(released)} h={24} color={tone.signal} />
        <Axis x={x} y={232} ticks={[0, 3, 6, 9, 12, 15, 18]} unit="time (ms)" />
      </>;
    }}
  </Drawing>;
}

export default function InversionLab() {
  const [filterMs, setFilterMs] = useState(4);
  const [holdMs, setHoldMs] = useState(3);
  const [inheritance, setInheritance] = useState(false);
  const trace = lockTrace({ filterMs, holdMs, inheritance });
  return (
    <LabInstrument className="system-lab emb-lab">
      <PlotStage formula="who runs, and at what priority" status={`Sampler waits ${trace.wait} ms`} tone={inheritance ? 'success' : 'danger'}>
        <PriorityDrawing trace={trace} inheritance={inheritance} />
      </PlotStage>
      <Legend items={[['Sampler', tone.signal, 'band'], ['Filter', tone.cpu, 'band'], ['Logger', tone.store, 'band'], ['Sampler waiting', tone.wait, 'dashed']]} />
      <ControlGroup title="Tasks and lock">
        <ChipToggle label="Priority inheritance" checked={inheritance} onChange={setInheritance} />
        <Slider name="Filter running time" value={filterMs} min={1} max={10} format={value => value + ' ms'} onChange={setFilterMs} />
        <Slider name="Logger work left before release" value={holdMs} min={1} max={6} format={value => value + ' ms'} onChange={setHoldMs} />
      </ControlGroup>
      <div aria-live="polite">
        <p className="emb-event">{inheritance ? `The logger borrows the high priority, so the filter cannot push in. The sampler waits only for the logger’s ${holdMs} ms.`
          : `The filter pushes the logger aside for ${filterMs} ms. The sampler waits for the filter as well, although the filter never uses the lock.`}</p>
        <Metrics items={[['Sampler waits', trace.wait + ' ms'], ['Logger’s own share', holdMs + ' ms'], ['Added by the filter', trace.wait - holdMs + ' ms'], ['Filter finishes at', trace.spans.find(({ task }) => task === 'Filter').to + ' ms']]} />
      </div>
      <p className="lab-caption">The logger takes the lock at 0 ms and the sampler asks for it at 1 ms. The sampler then uses the lock for 1 ms. Height shows the priority a task is running at.</p>
    </LabInstrument>
  );
}
