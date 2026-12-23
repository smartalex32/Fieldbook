import React, { useState } from 'react';
import { ChipToggle, ControlGroup, LabInstrument, PlaybackBar, PlotStage, Segmented, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Ledger, Select } from '../../../components/lab/SystemPlot.jsx';
import { Axis, Bar, Limit, tone } from '../figures/parts.jsx';
import { analyseTasks, scheduleTasks, schedulerPresets } from './scheduler-model.js';
import './emb-labs.css';

const names = ['A', 'B', 'C'];
const taskTone = { A: tone.signal, B: tone.cpu, C: tone.store };
const presets = [
  ['policy-split', 'Two busy tasks, 97% load'],
  ['rta-pass', 'Three tasks, 78% load'],
  ['proof-example', 'Three tasks, 82% load'],
  ['custom', 'Your own tasks'],
];
const ms = value => value + ' ms';
const percent = value => (100 * value).toFixed(1) + '%';
const axisTicks = end => {
  const step = [1, 2, 5, 10].find(size => end / size <= 7);
  return Array.from({ length: Math.floor(end / step) + 1 }, (_, index) => index * step);
};

function ScheduleDrawing({ tasks, trace, policy, end, now }) {
  const running = trace.spans.find(span => span.start < now && now <= span.end)?.state;
  const missed = trace.misses.filter(({ time }) => time <= now);
  const bottom = 34 + tasks.length * 46;
  return <Drawing height={bottom + 46} label={`${policy} schedule up to ${now} milliseconds. ${running ? running + ' ran last.' : ''} ${missed.length} missed deadlines.`}>
    {width => {
      const x = time => 46 + time * (width - 60) / end;
      const top = name => 34 + names.indexOf(name) * 46;
      return <>
        {tasks.map(([, period], index) => {
          const name = names[index];
          return <g key={name}>
            <Label x={36} y={top(name) + 20} anchor="end" size={14} weight={700} tone={taskTone[name]}>{name}</Label>
            <line x1={x(0)} x2={x(end)} y1={top(name) + 30} y2={top(name) + 30} stroke={c.grid} strokeWidth="1.4" />
            {Array.from({ length: Math.floor(end / period) + 1 }, (_, job) => <line key={job} x1={x(job * period)} x2={x(job * period)} y1={top(name) - 5} y2={top(name) + 30} stroke={taskTone[name]} strokeWidth="2.4" />)}
          </g>;
        })}
        {trace.spans.filter(({ state }) => state !== 'Idle').map(({ start, end: stop, state }) => <g key={start}>
          {stop > now && <Bar x={x(Math.max(start, now))} y={top(state) + 4} w={x(stop) - x(Math.max(start, now))} color={taskTone[state]} dash="2 3" />}
          {start < now && <Bar x={x(start)} y={top(state) + 4} w={x(Math.min(stop, now)) - x(start)} color={taskTone[state]} strong />}
        </g>)}
        {missed.map(({ task, time }) => <g key={task + time}>
          <line x1={x(time)} x2={x(time)} y1={top(task) - 6} y2={top(task) + 32} stroke={tone.fault} strokeWidth="3.4" />
          <Cross x={x(time)} y={top(task) - 8} size={5} />
        </g>)}
        <line x1={x(now)} x2={x(now)} y1="20" y2={bottom} stroke={c.ink} strokeWidth="1.8" />
        <path d={`M${x(now) - 6} 12h12l-6 9Z`} fill={c.ink} />
        <Axis x={x} y={bottom} ticks={axisTicks(end)} to={end} unit="time (ms)" />
      </>;
    }}
  </Drawing>;
}

/** Each round uses the previous window to count how many jobs of the more urgent tasks fit in it. */
function ResponseDrawing({ tasks, response }) {
  const own = names.indexOf(response.task);
  const urgent = tasks.map(([execution, period], index) => ({ name: names[index], execution, period }))
    .filter(({ name, period }) => name !== response.task && (period < tasks[own][1] || period === tasks[own][1] && names.indexOf(name) < own));
  const rounds = response.iterations.map((value, index) => ({
    round: index + 1, value,
    parts: [[response.task, tasks[own][0]], ...(index ? urgent.map(({ name, execution, period }) => [name, Math.ceil(response.iterations[index - 1] / period) * execution]) : [])],
  }));
  const shown = rounds.slice(-6);
  const end = Math.max(response.deadline, response.value);
  const bottom = 30 + shown.length * 34;
  return <Drawing height={bottom + 46} label={`Windows for task ${response.task}: ${response.iterations.join(', ')} milliseconds. The deadline is ${response.deadline} milliseconds.`}>
    {width => {
      const x = time => 70 + time * (width - 106) / end;
      return <>
        {shown.map(({ round, value, parts }, row) => {
          let start = 0;
          const y = 30 + row * 34;
          return <g key={round}>
            <Label x={62} y={y + 18} anchor="end" size={13}>{'Round ' + round}</Label>
            {parts.map(([name, length]) => {
              const from = start;
              start += length;
              const w = x(start) - x(from);
              return <Bar key={name} x={x(from)} y={y} w={w} color={taskTone[name]} strong={name === response.task} label={w > 34 ? `${name} ${length}` : w > 11 ? name : undefined} />;
            })}
            <Label x={x(value) + 6} y={y + 18} anchor="start" size={13} mono tone={value > response.deadline ? tone.fault : c.ink}>{value}</Label>
          </g>;
        })}
        <Limit x={x(response.deadline)} top={24} bottom={bottom} label="deadline" anchor="end" />
        <Axis x={x} y={bottom} ticks={axisTicks(end)} to={end} unit="window (ms)" />
      </>;
    }}
  </Drawing>;
}

export default function SchedulerLab({ initialPreset = 'rta-pass', showResponse = false }) {
  const [preset, setPreset] = useState(initialPreset);
  const [tasks, setTasks] = useState(schedulerPresets[initialPreset]);
  const [policy, setPolicy] = useState('RM');
  const end = Math.max(10, 2 * Math.max(...tasks.map(([, period]) => period)));
  // The playhead runs from 0 to 1, so it keeps its place when the periods change. The policy lesson opens where RM and EDF part.
  const clock = usePlayhead({ duration: 1, rate: 1.5 / end, step: 1 / end, initial: initialPreset === 'policy-split' ? 5 / end : 1 });
  const now = Math.floor(clock.time * end + 1e-6);
  const analysis = analyseTasks(tasks);
  const trace = scheduleTasks(tasks, policy, end);
  const missed = trace.misses.filter(({ time }) => time <= now);
  const response = analysis.responses.at(-1);
  const editTask = (index, field, value) => {
    setPreset('custom');
    setTasks(tasks.map((task, row) => row === index ? task.map((quantity, column) => column === field ? value : quantity) : task));
  };
  const toggleThird = enabled => {
    setPreset('custom');
    setTasks(enabled ? [...tasks, [2, 10]] : tasks.slice(0, 2));
  };
  const last = trace.spans.find(span => span.start < now && now <= span.end);
  const message = missed.length ? `Task ${missed[0].task} still has ${missed[0].remaining} ms of work left at ${missed[0].time} ms, when its job was due.`
    : now === 0 ? 'All tasks are released together at 0 ms.'
      : last.state === 'Idle' ? `From ${now - 1} to ${now} ms nothing is ready, so the processor is idle.`
        : `From ${now - 1} to ${now} ms task ${last.state} runs. ${policy === 'RM' ? 'Of the ready tasks it has the shortest period.' : 'Of the ready jobs it has the earliest deadline.'}`;

  const schedule = <PlotStage formula={policy === 'RM' ? 'shortest period first' : 'earliest deadline first'} status={missed.length ? `${missed.length} missed` : 'No miss so far'} tone={missed.length ? 'danger' : 'success'}>
    <ScheduleDrawing tasks={tasks} trace={trace} policy={policy} end={end} now={now} />
  </PlotStage>;

  return (
    <LabInstrument className="system-lab emb-lab">
      {showResponse && <PlotStage formula={`how long task ${response.task} can take`} status={response.meets ? `Settles at ${ms(response.value)}` : 'Passes the deadline'} tone={response.meets ? 'success' : 'danger'}>
        <ResponseDrawing tasks={tasks} response={response} />
      </PlotStage>}
      {schedule}
      <Legend items={[...tasks.map((_, index) => ['Task ' + names[index], taskTone[names[index]], 'band']), ['Missed deadline (✕)', tone.fault, 'band']]} />
      <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Next ms" readout={`${now} of ${end} ms`} />
      <Segmented label="Scheduling policy" value={policy} onChange={setPolicy} options={[['RM', 'RM: shortest period'], ['EDF', 'EDF: earliest deadline']]} />
      <ControlGroup title="Tasks">
        <Select name="Example" value={preset} options={presets}
          onChange={value => { setPreset(value); if (value !== 'custom') setTasks(schedulerPresets[value]); }} />
        <ChipToggle label="Include task C" checked={tasks.length === 3} onChange={toggleThird} />
      </ControlGroup>
      {tasks.map(([execution, period], index) => <ControlGroup key={names[index]} title={'Task ' + names[index]}>
        <Slider name={`Task ${names[index]} running time`} value={execution} min={1} max={15} format={ms} onChange={value => editTask(index, 0, value)} />
        <Slider name={`Task ${names[index]} period`} value={period} min={2} max={25} format={ms} onChange={value => editTask(index, 1, value)} />
      </ControlGroup>)}
      <div role="status" aria-label="Schedule results">
        <p className="emb-event">{message}</p>
        <Metrics items={[
          ['Processor load', percent(analysis.utilisation)],
          ['RM quick check', `limit ${percent(analysis.rmBound)}: ${analysis.rmPass ? 'always on time' : analysis.utilisation > 1 ? 'too much work' : 'cannot decide'}`],
          ['EDF check', analysis.edfPass ? 'limit 100%: always on time' : 'limit 100%: too much work'],
          ['First miss in the picture', missed.length ? `Task ${missed[0].task} at ${missed[0].time} ms` : 'None'],
          ...(showResponse ? [[`Task ${response.task} under RM`, response.meets ? `Answers within ${ms(response.value)}` : 'Can miss its deadline']] : []),
        ]} />
      </div>
      {showResponse && <Ledger label="Read the rounds for every task" columns={['Task', 'Window in each round (ms)', 'Deadline (ms)', 'Result']}
        rows={analysis.responses.map(({ task, iterations, deadline, value, meets }) => [task, iterations.join(' → '), deadline, meets ? ms(value) + ' at worst' : 'Past the deadline'])} />}
      <p className="lab-caption">An upright mark shows a release. It is also the deadline of the job before it. {showResponse ? `Round 1 counts only the task’s own work. Each later round adds the jobs of more urgent tasks released inside the previous window.` : 'Dashed blocks have not happened yet.'}</p>
    </LabInstrument>
  );
}
