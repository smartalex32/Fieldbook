import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlaybackBar, PlotStage, Segmented, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Box, c, Drawing, Label, Region } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { simulateSchedule, taskSpans, tasksAt, workloads } from './schedulerModel.js';
import './labs.css';

const looks = {
  running: { fill: tone.program, opacity: 0.6 },
  waiting: { fill: tone.wait, opacity: 0.16, dash: '3 2' },
  sleeping: { fill: tone.idle, opacity: 0.12, dash: '2 4' },
};

function ScheduleDrawing({ tasks, result, time, queued }) {
  const now = tasksAt(tasks, time);
  const cpu = result.timeline.find(({ start, end }) => start <= time && time < end)?.label;
  const elapsed = result.elapsed;
  const tick = elapsed > 24 ? 10 : elapsed > 14 ? 5 : 2;
  const label = `At ${time} ms the CPU is ${now.running.length ? 'running ' + now.running[0] : cpu === 'Switch' ? 'switching tasks' : cpu ? 'idle' : 'done'}. `
    + `Waiting: ${now.waiting.join(', ') || 'none'}. Asleep: ${now.sleeping.join(', ') || 'none'}.`;
  return <Drawing height={286} maxWidth={680} label={label}>
    {width => {
      const cpuWidth = 84;
      const queueWidth = width - cpuWidth - 24;
      const card = Math.min(76, (queueWidth - 16) / 2 - 4);
      // The front of the queue is nearest the CPU. EEVDF picks by deadline, so its ready tasks have no front. On a phone the third task goes on a second row.
      const perRow = Math.floor((queueWidth - 10) / (card + 4));
      const twoRows = now.waiting.length > perRow;
      const px = value => 66 + value * (width - 78) / elapsed;
      const others = [['asleep', now.sleeping], ['finished', now.finished], ['not here yet', now['not here yet']]]
        .filter(([, names]) => names.length).map(([name, names]) => `${names.join(', ')}: ${name}`).join(' · ');
      return <>
        <Region x={4} y={12} w={queueWidth} h={62} label={queued ? 'Ready queue' : 'Ready, any order'} tone={tone.wait} dash={null} />
        {now.waiting.map((name, index) => <Box key={name} x={queueWidth - 6 - (index % perRow + 1) * (card + 4)} w={card} lines={[name]} size={13} tone={tone.wait}
          y={twoRows ? 22 + Math.floor(index / perRow) * 25 : 26} h={twoRows ? 22 : 36} />)}
        {!now.waiting.length && <Label x={4 + queueWidth / 2} y={50} size={13} tone={c.muted}>empty</Label>}
        {queued && <Label x={queueWidth + 12} y={49} size={16} tone={c.muted}>›</Label>}
        <Region x={width - cpuWidth - 4} y={12} w={cpuWidth} h={62} label="CPU" tone={tone.hardware} dash={null} anchor="middle" />
        {now.running.length ? <Box x={width - cpuWidth + 1} y={26} w={cpuWidth - 10} h={36} lines={now.running} size={13} tone={tone.program} strong />
          : <Label x={width - cpuWidth / 2 - 4} y={50} size={13} tone={cpu === 'Switch' ? tone.kernel : c.muted}>{cpu === 'Switch' ? 'switching' : cpu ? 'idle' : 'done'}</Label>}
        <Label x={4} y={94} anchor="start" size={13} tone={c.muted}>{others || 'every task is ready or running'}</Label>
        {Array.from({ length: Math.floor(elapsed / tick) + 1 }, (_, index) => index * tick).map(value => <g key={value}>
          <line x1={px(value)} x2={px(value)} y1="112" y2="244" stroke={c.grid} />
          <Label x={px(value)} y={260} size={13} mono weight={500} tone={c.muted}>{value}</Label>
        </g>)}
        <Label x={(66 + width) / 2} y={277} size={13} tone={c.muted}>time (ms)</Label>
        {tasks.map(({ name, spans, arrival }, row) => {
          const y = 116 + row * 33;
          return <g key={name}>
            <Label x={60} y={y + 17} anchor="end" size={13}>{name}</Label>
            {spans.map(({ kind, from, to }) => <rect key={from} x={px(from)} y={y} width={px(to) - px(from)} height="24"
              fill={looks[kind].fill} fillOpacity={looks[kind].opacity} stroke={looks[kind].fill} strokeWidth="1.4" strokeDasharray={looks[kind].dash} />)}
            <path d={`M${px(arrival)} ${y - 4}V${y + 28}`} stroke={c.ink} strokeWidth="2.4" />
          </g>;
        })}
        {result.switchTime > 0 && <Label x={60} y={234} anchor="end" size={13} tone={tone.kernel}>Switch</Label>}
        {result.timeline.map(({ label: name, start, end }) => name === 'Switch' && <rect key={start} x={px(start)} y="219" width={px(end) - px(start)} height="20" fill={tone.kernel} fillOpacity=".6" stroke={tone.kernel} />)}
        <path d={`M${px(time)} 106V246`} stroke={tone.hardware} strokeWidth="2.6" />
        <path d={`M${px(time) - 6} 102h12l-6 9Z`} fill={tone.hardware} />
      </>;
    }}
  </Drawing>;
}

export default function SchedulerLab() {
  const [policy, setPolicy] = useState('fifo');
  const [workload, setWorkload] = useState('mixed');
  const [quantum, setQuantum] = useState(2);
  const [switchCost, setSwitchCost] = useState(0);
  const [computeWeight, setComputeWeight] = useState(1);
  const result = simulateSchedule(workloads[workload], { policy, quantum, switchCost, computeWeight });
  const tasks = taskSpans(workloads[workload], result.timeline);
  const clock = usePlayhead({ duration: result.elapsed, rate: 2, step: 1, initial: 3 });
  const time = Math.floor(clock.time + 1e-6);

  return (
    <LabInstrument className="os-lab">
      <Segmented label="Policy" value={policy} onChange={setPolicy}
        options={[['fifo', 'First-in first-out'], ['rr', 'Round-robin'], ['eevdf', 'EEVDF-style']]} />
      <PlotStage formula="one CPU, three tasks" status={`at ${time} ms`}>
        <ScheduleDrawing tasks={tasks} result={result} time={time} queued={policy !== 'eevdf'} />
      </PlotStage>
      <Legend items={[['Running', tone.program, 'band'], ['Ready, waiting', tone.wait, 'dashed'], ['Asleep for I/O', tone.idle, 'dotted'], ['Switching', tone.kernel, 'band'], ['Arrival', c.ink]]} />
      <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Next millisecond"
        readout={`${time} of ${result.elapsed} ms`} />
      <ControlGroup title="Work and cost">
        <Segmented label="Workload" value={workload} onChange={setWorkload}
          options={[['mixed', 'Staggered arrivals'], ['simultaneous', 'Simultaneous arrivals']]} />
        {policy !== 'fifo' && <Slider name={policy === 'rr' ? 'Quantum (ms)' : 'Base slice (ms)'} value={quantum} min={1} max={5} onChange={setQuantum} />}
        <Slider name="Task switch cost (ms)" value={switchCost} min={0} max={2} onChange={setSwitchCost} />
        {policy === 'eevdf' && <Slider name="Compute share weight (relative)" value={computeWeight} min={1} max={4} onChange={setComputeWeight} />}
      </ControlGroup>
      <table className="os-table">
        <caption>How long each task waited</caption>
        <thead><tr><th scope="col">Task</th><th scope="col">Response (ms)</th><th scope="col">Turnaround (ms)</th></tr></thead>
        <tbody>{result.metrics.map(task => <tr key={task.name}><th scope="row">{task.name}</th><td>{task.response}</td><td>{task.turnaround}</td></tr>)}</tbody>
      </table>
      <Metrics items={[['All work finished at', `${result.elapsed} ms`], ['Switches between tasks', result.switches], ['Time spent switching', `${result.switchTime} ms`]]} />
      <details className="os-intervals">
        <summary>Read timeline intervals</summary>
        <ol>{result.timeline.map(({ label, start, end }) => <li key={start}>{start}–{end} ms · {label}</li>)}</ol>
      </details>
      <p className="lab-caption">{policy === 'eevdf'
        ? 'Poll asks for 1 ms slices, so its deadlines are early. A task that wakes from sleep starts even. If every task is ahead of its share, the one closest to being owed time goes first.'
        : 'The tasks and their work stay the same when you change the policy. Only the order changes.'}</p>
    </LabInstrument>
  );
}
