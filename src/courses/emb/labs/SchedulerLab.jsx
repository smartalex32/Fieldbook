import './emb-labs.css';
import React, { useState } from 'react';
import { Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { Trace } from './Trace.jsx';
import { analyseTasks, scheduleTasks, schedulerPresets } from './scheduler-model.js';

const windowMs = 50;
const ticks = [0, 10, 20, 30, 40, 50];
const names = ['A', 'B', 'C'];
const presets = [
  ['rta-pass', 'RM passes above the bound'],
  ['policy-split', 'RM misses, EDF meets'],
  ['proof-example', 'Worked proof at 82%'],
];

export default function SchedulerLab({ initialPreset = 'rta-pass' }) {
  const [preset, setPreset] = useState(initialPreset);
  const [tasks, setTasks] = useState(schedulerPresets[initialPreset]);
  const [policy, setPolicy] = useState('RM');
  const [cursor, setCursor] = useState(windowMs);
  const analysis = analyseTasks(tasks);
  const trace = scheduleTasks(tasks, policy, cursor);
  const firstMiss = trace.misses[0];

  const editTask = (index, field, value) => {
    setPreset('custom');
    setTasks(previous => previous.map((task, i) => i === index
      ? task.map((quantity, column) => column === field ? value : quantity)
      : task));
  };
  const toggleThird = enabled => {
    setPreset('custom');
    setTasks(previous => enabled ? [...previous, [2, 10]] : previous.slice(0, 2));
  };

  return (
    <>
      <div className="emb-controls">
        <label>Task preset <select value={preset} onChange={event => {
          setPreset(event.target.value);
          setTasks(schedulerPresets[event.target.value]);
        }}>
          {presets.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          {preset === 'custom' && <option value="custom">Edited tasks</option>}
        </select></label>
        <label>Scheduling policy <select value={policy} onChange={event => setPolicy(event.target.value)}>
          <option value="RM">Rate-monotonic (RM)</option><option value="EDF">Earliest deadline first (EDF)</option>
        </select></label>
        <label><input type="checkbox" checked={tasks.length === 3}
          onChange={event => toggleThird(event.target.checked)} /> Include task C</label>
      </div>
      <div className="emb-task-controls">
        {tasks.map(([execution, period], index) => (
          <fieldset key={names[index]}>
            <legend>Task {names[index]}</legend>
            <Slider name={'Task ' + names[index] + ' execution C'} value={execution} min={1} max={25}
              format={value => value + ' ms'} onChange={value => editTask(index, 0, value)} />
            <Slider name={'Task ' + names[index] + ' period T'} value={period} min={1} max={25}
              format={value => value + ' ms'} onChange={value => editTask(index, 1, value)} />
          </fieldset>
        ))}
      </div>
      <div className="emb-controls">
        <button type="button" className="button" disabled={cursor === 0} onClick={() => setCursor(0)}>Go to start</button>
        <button type="button" className="button" disabled={cursor === windowMs}
          onClick={() => setCursor(time => time + 1)}>Step 1 ms</button>
      </div>
      <Slider name="Trace through" value={cursor} min={0} max={windowMs}
        format={value => value + ' ms'} onChange={setCursor} />
      <Trace label={policy + ' execution through ' + cursor + ' milliseconds, with crosses at missed deadlines'}
        duration={windowMs} ticks={ticks} units="Time (ms)" cursor={cursor}
        rows={[...names.slice(0, tasks.length), 'Idle'].map(state => ({
          name: state,
          draw: (x, y) => (
            <g>
              {trace.spans.filter(span => span.state === state).map(span => (
                <rect key={span.start} x={x(span.start)} y={y - 4}
                  width={x(span.end) - x(span.start)} height="14"
                  fill={state === 'Idle' ? color.muted : color.lime} />
              ))}
              {trace.misses.filter(miss => miss.task === state).map(miss => (
                <text key={miss.time} x={x(miss.time)} y={y - 6} textAnchor="middle">×</text>
              ))}
            </g>
          ),
        }))} />
      <div role="status" aria-label="Schedule results">
        <Metrics items={[
          ['CPU utilisation', (100 * analysis.utilisation).toFixed(2) + '%'],
          ['RM sufficient bound', (100 * analysis.rmBound).toFixed(2) + '% · '
            + (analysis.rmPass ? 'passes' : 'inconclusive')],
          ['RM response-time test', analysis.responses.every(response => response.meets) ? 'Meets all deadlines' : 'Deadline exceeded'],
          ['EDF utilisation test', analysis.edfPass ? 'Meets all deadlines' : 'Overloaded'],
          ['First miss in visible trace', firstMiss ? 'Task ' + firstMiss.task + ' at ' + firstMiss.time + ' ms' : 'None'],
          ['Misses in visible trace', trace.misses.length],
        ]} />
      </div>
      <div className="emb-table" role="region" aria-label="Response-time iterations" tabIndex={0}>
        <table>
          <caption>RM response-time analysis</caption>
          <thead><tr><th scope="col">Task</th><th scope="col">Iterations (ms)</th><th scope="col">Deadline (ms)</th><th scope="col">Result</th></tr></thead>
          <tbody>{analysis.responses.map(({ task, iterations, deadline, value, meets }) => (
            <tr key={task}><th scope="row">{task}</th><td>{iterations.join(' → ')}</td><td>{deadline}</td>
              <td>{meets ? value + ' ms worst case' : 'Deadline exceeded'}</td></tr>
          ))}</tbody>
        </table>
      </div>
      <details>
        <summary>Read execution and miss events</summary>
        <ul>
          {trace.spans.map(({ state, start, end }) => <li key={start}>{state} ran from {start} to {end} ms.</li>)}
          {trace.misses.map(({ task, time, remaining }) => (
            <li key={task + time}>Task {task} missed at {time} ms with {remaining} ms of work left.</li>
          ))}
        </ul>
      </details>
    </>
  );
}
