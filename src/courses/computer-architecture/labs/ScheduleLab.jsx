import React, { useState } from 'react';
import { LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Label } from '../../../components/lab/SystemFigure.jsx';
import { axisLine, Cell } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { count, DataDisclosure, DataTable, decimal, PaddedDrawing, Select, Stepper, Toggle } from './LabControls.jsx';
import { programs, schedule, stateAt, waitReason } from './schedule.js';

const looks = { waiting: tone.wait, running: tone.logic, done: tone.good, committed: tone.idle, outside: tone.idle };

function reasonText({ kind, by, reg }) {
  if (kind === 'value') return `needs ${reg} from ${by + 1}`;
  if (kind === 'name') return `waits for the name ${reg}, still in use by ${by + 1}`;
  if (kind === 'order') return `must wait until ${by + 1} has started`;
  return 'finds every issue slot taken';
}

function ScheduleDrawing({ stream, result, cycle, window, span, sentence }) {
  const chartTop = 86;
  // On a phone each instruction stands above its bar, so the bars get the full width.
  const narrow = width => width < 400;
  const bottomAt = width => chartTop + stream.length * (narrow(width) ? 44 : 30);
  const oldest = result.committed.filter(value => value < cycle).length;
  return <PaddedDrawing height={width => bottomAt(width) + 42} maxWidth={720} label={`Cycle ${cycle}. ${sentence}`}>
    {width => {
      const stacked = narrow(width + 16);
      const bottom = bottomAt(width + 16);
      const rowHeight = stacked ? 44 : 30;
      const barTop = stacked ? 20 : 5;
      const left = stacked ? 1 : 134;
      const x = time => left + time * (width - left - 8) / span;
      const slot = width / stream.length;
      const end = Math.min(stream.length, oldest + window);
      const ticks = [0, span <= 10 ? 2 : span <= 20 ? 5 : span <= 50 ? 10 : 20].flatMap((gap, i) => i ? Array.from({ length: Math.floor(span / gap) }, (_, n) => (n + 1) * gap) : [0]);
      return <>
        <Label x={0} y={14} anchor="start" size={13}>Reorder buffer, oldest first</Label>
        {stream.map((_, i) => {
          const state = stateAt(result, i, cycle, window);
          return <Cell key={i} x={i * slot + 2} y={26} w={slot - 4} h={30} label={String(i + 1)} fill={looks[state]} strong={state === 'running'} empty={state === 'outside' || state === 'committed'} />;
        })}
        {end > oldest && <path d={`M${oldest * slot + 2} 62v5H${end * slot - 2}v-5`} fill="none" stroke={tone.store} strokeWidth="2.4" />}
        <rect x={x(cycle - 1)} y={chartTop - 4} width={x(1) - x(0)} height={bottom - chartTop + 6} fill={tone.value} fillOpacity=".14" stroke={tone.value} strokeWidth="1.8" />
        {stream.map(({ text }, i) => {
          const y = chartTop + i * rowHeight;
          const bar = (from, to, fill, strong) => {
            const until = Math.min(to, cycle);
            return <g>
              {to > from && <rect x={x(from)} y={y + barTop} width={x(to) - x(from)} height="20" rx="2" fill="none" stroke={tone.idle} strokeWidth="1" strokeDasharray="3 3" />}
              {until > from && <rect x={x(from)} y={y + barTop} width={x(until) - x(from)} height="20" rx="2" fill={fill} fillOpacity={strong ? 0.5 : 0.18} stroke={fill} strokeWidth={strong ? 2 : 1.2} />}
            </g>;
          };
          return <g key={i}>
            <Label x={0} y={y + (stacked ? 15 : 20)} anchor="start" size={13} mono>{`${i + 1} ${text}`}</Label>
            {bar(0, result.issued[i] - 1, tone.wait)}{bar(result.issued[i] - 1, result.completed[i], tone.logic, true)}{bar(result.completed[i], result.committed[i], tone.good)}
          </g>;
        })}
        {axisLine({ x, y: bottom + 2, from: 0, to: span, ticks, unit: 'cycles' })}
      </>;
    }}
  </PaddedDrawing>;
}

export default function ScheduleLab({ initialProgram = 'hide', initialCycle = 6 }) {
  const [program, setProgram] = useState(initialProgram);
  const [order, setOrder] = useState('in');
  const [renaming, setRenaming] = useState(true);
  const [width, setWidth] = useState(4);
  const [window, setWindow] = useState(16);
  const [latency, setLatency] = useState(12);
  const [position, setPosition] = useState(initialCycle);
  const stream = programs[program].make(latency);
  const inOrder = order === 'in';
  const options = { width, inOrder, renaming: inOrder || program !== 'reuse' || renaming, window: inOrder ? stream.length : window };
  const result = schedule(stream, options);
  const span = Math.max(result.cycles, schedule(stream, { ...options, inOrder: true, window: stream.length }).cycles);
  const cycle = Math.min(position, result.cycles);
  const states = stream.map((_, i) => stateAt(result, i, cycle, options.window));
  const running = states.flatMap((state, i) => state === 'running' ? [i + 1] : []);
  const waiting = states.indexOf('waiting');
  const sentence = `${running.length ? `Running: ${running.join(', ')}.` : 'Nothing is running.'}${waiting >= 0 ? ` Instruction ${waiting + 1} ${reasonText(waitReason(stream, result, waiting, cycle, options))}.` : ''}${states.includes('outside') ? ' The window is too small to see the last ones.' : ''}`;
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`${stream.length} instructions in ${result.cycles} cycles`} status={`Cycle ${cycle}`}>
      <ScheduleDrawing {...{ stream, result, cycle, span, sentence }} window={options.window} />
    </PlotStage>
    <p role="status">{sentence}</p>
    <Stepper name="Inspect cycle" unit="Cycle" value={cycle} max={result.cycles} onChange={setPosition} />
    <Segmented label="Issue order" value={order} options={[['in', 'In order'], ['out', 'Out of order']]} onChange={setOrder} />
    <div className="arch-controls">
      <Select label="Program" value={program} options={{ hide: programs.hide, reuse: programs.reuse, chain: programs.chain }} onChange={setProgram} />
      {!inOrder && program === 'reuse' && <Toggle label="Rename registers" checked={renaming} onChange={setRenaming} />}
      <Slider name="Issue width" value={width} min={1} max={4} format={value => `${value} per cycle`} onChange={setWidth} />
      {!inOrder && <Slider name="Window size" value={window} min={1} max={16} format={value => value === 1 ? '1 instruction' : count('instructions')(value)} onChange={setWindow} />}
      {program !== 'chain' && <Slider name="Load latency" value={latency} min={1} max={24} format={value => value === 1 ? '1 cycle' : count('cycles')(value)} onChange={setLatency} />}
    </div>
    <Legend items={[['Waiting', tone.wait], ['Running', tone.logic], ['Finished, waiting to commit', tone.good], ['Window', tone.store]]} />
    <Metrics items={[['Total cycles', result.cycles], ['Effective IPC', decimal(result.ipc)]]} />
    <DataDisclosure summary="See issue, finish and commit cycles">
      <DataTable label="Schedule in clock cycles" headers={['Instruction', 'Issue', 'Finish', 'Commit']} rows={stream.map(({ text }, i) => [text, result.issued[i], result.completed[i], result.committed[i]])} />
    </DataDisclosure>
  </LabInstrument>;
}
