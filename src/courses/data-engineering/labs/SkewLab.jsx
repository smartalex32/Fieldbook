import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { shuffleLoad } from './models.js';

const tolerance = 0.05; // MB, less than the display shows

function LoadDrawing({ tasks, busiest, even }) {
  const py = size => 222 - size * 1.9;
  return <Drawing height={276} maxWidth={620} label={tasks.map(({ groups, total }, index) => `Task ${index + 1}: ${total.toFixed(1)} MB, ${groups.map(({ name }) => name).join(' and ') || 'idle'}`).join('. ')}>
    {width => {
      const w = (width - 46) / tasks.length;
      return <>
        <Label x={4} y={16} anchor="start" size={13} tone={c.muted}>MB per task</Label>
        {[0, 25, 50, 75, 100].map(size => <g key={size}><line x1="38" x2={width - 4} y1={py(size)} y2={py(size)} stroke={size ? c.grid : c.axis} /><Label x={32} y={py(size) + 5} anchor="end" size={13} mono tone={c.muted}>{size}</Label></g>)}
        {tasks.map(({ groups }, index) => {
          let base = 0;
          const x = 42 + index * w;
          return <g key={index}>
            {groups.map(({ name, size }) => {
              const bottom = base;
              base += size;
              return <g key={name}><rect x={x} y={py(base)} width={w - 6} height={py(bottom) - py(base)} fill={name[0] === 'A' ? tone.source : tone.reading} fillOpacity=".35" stroke={name[0] === 'A' ? tone.source : tone.reading} strokeWidth="1.6" />
                {size * 1.9 > 15 && <Label x={x + w / 2 - 3} y={(py(bottom) + py(base)) / 2 + 5} size={13} halo="none">{name}</Label>}</g>;
            })}
            {!groups.length && <Label x={x + w / 2 - 3} y={214} size={13} tone={c.muted}>{w > 36 ? 'idle' : '–'}</Label>}
            <Label x={x + w / 2 - 3} y={240} size={13} mono tone={c.muted}>{index + 1}</Label>
          </g>;
        })}
        <line x1="38" x2={width - 4} y1={py(busiest)} y2={py(busiest)} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="7 4" />
        <Label x={width - 6} y={py(busiest) - 7} anchor="end" size={13} weight={700} tone={tone.limit}>{even ? 'all finish together at' : 'everyone waits for'} {busiest.toFixed(1)}</Label>
        <Label x={(width + 38) / 2} y={262} size={13} tone={c.muted}>task</Label>
      </>;
    }}
  </Drawing>;
}

function verdict({ tasks, busiest, idle, even, split }) {
  if (split) return 'Station A is now counted in four parts. One more small step adds the four results.' + (idle ? ' Seven groups cannot fill eight tasks, so one stays idle.' : '');
  if (even) return 'Every task has the same amount of work, so none of them has to wait.';
  const slowest = tasks.filter(({ total }) => total > busiest - tolerance);
  const onlyA = slowest.length === 1 && slowest[0].groups.length === 1 && slowest[0].groups[0].name === 'A';
  if (idle) return onlyA ? 'All readings of A stay together, so the extra tasks have nothing to do.' : 'There are only four stations, so only four tasks get any work. The others stay idle.';
  return onlyA ? 'One task has to handle every reading of A. The others finish earlier and wait.' : 'A station is never divided, so the tasks cannot be filled evenly. Some finish earlier and wait.';
}

export default function SkewLab() {
  const [taskCount, setTaskCount] = useState(4);
  const [share, setShare] = useState(70);
  const [split, setSplit] = useState(false);
  const { tasks, busiest } = shuffleLoad(taskCount, share, split);
  const idle = tasks.filter(({ total }) => !total).length;
  const ideal = 100 / taskCount;
  const even = busiest < ideal + tolerance;
  return <Bench>
    <PlotStage formula="100 MB, grouped by station" status={'Busiest: ' + busiest.toFixed(1) + ' MB'} tone={busiest < ideal * 1.4 ? 'success' : 'signal'}>
      <LoadDrawing tasks={tasks} busiest={busiest} even={even} />
    </PlotStage>
    <ControlGroup title="Work and workers">
      <Slider name="Tasks" min={2} max={8} value={taskCount} onChange={setTaskCount} />
      <Slider name="Share of station A" min={25} max={85} step={5} value={share} format={value => value + '%'} onChange={setShare} />
      <ChipToggle label="Split station A into 4 parts" checked={split} onChange={setSplit} />
    </ControlGroup>
    <Result items={[['Busiest task', busiest.toFixed(1) + ' MB'], ['Perfectly even', ideal.toFixed(1) + ' MB'], ['Idle tasks', idle]]}>
      {verdict({ tasks, busiest, idle, even, split })}
    </Result>
    <p className="lab-caption">Orange is station A, blue are B, C and D. The stage is finished when the tallest bar is done.</p>
  </Bench>;
}
