import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { simulateSchedule, workloads } from './schedulerModel.js';
import './labs.css';

const rows = ['Compute', 'Poll', 'Spool', 'Switch', 'Idle'];
const tones = ['var(--accent)', 'var(--green)', 'var(--chart-blue)', 'var(--warm)', 'var(--muted)'];

function Timeline({ timeline, elapsed }) {
  const x = time => 93 + 430 * time / elapsed;
  return (
    <figure className="os-timeline">
      <svg viewBox="0 0 550 194" role="img" aria-label="CPU execution timeline in milliseconds. The text alternative lists the same intervals.">
        {rows.map((label, row) => (
          <g key={label}>
            <text x="85" y={28 + row * 25} textAnchor="end">{label}</text>
            <line x1={x(0)} x2={x(elapsed)} y1={35 + row * 25} y2={35 + row * 25} />
          </g>
        ))}
        {timeline.map(({ label, start, end }) => {
          const row = rows.indexOf(label);
          return <rect key={start} x={x(start)} y={15 + row * 25} width={x(end) - x(start)} height="15" fill={tones[row]} />;
        })}
        <text x={x(0)} y="173">0</text>
        <text x={x(elapsed)} y="173" textAnchor="end">{elapsed} ms</text>
      </svg>
      <figcaption>Each row shows when a task runs or when the CPU is switching or idle.</figcaption>
      <details>
        <summary>Read timeline intervals</summary>
        <ol>{timeline.map(({ label, start, end }) => <li key={start}>{start}–{end} ms · {label}</li>)}</ol>
      </details>
    </figure>
  );
}

export default function SchedulerLab() {
  const [policy, setPolicy] = useState('fifo');
  const [workload, setWorkload] = useState('mixed');
  const [quantum, setQuantum] = useState(2);
  const [switchCost, setSwitchCost] = useState(0);
  const [computeWeight, setComputeWeight] = useState(1);
  const result = simulateSchedule(workloads[workload], { policy, quantum, switchCost, computeWeight });

  return (
    <div className="os-lab">
      <p>One CPU chooses from tasks that have arrived and are awake. Each burst lasts an integer number of milliseconds. The workload stays fixed when you change policy.</p>
      <div className="os-grid">
        <label className="os-field">Policy
          <select value={policy} onChange={event => setPolicy(event.target.value)}>
            <option value="fifo">First-in first-out</option>
            <option value="rr">Round-robin</option>
            <option value="eevdf">EEVDF-style</option>
          </select>
        </label>
        <label className="os-field">Workload
          <select value={workload} onChange={event => setWorkload(event.target.value)}>
            <option value="mixed">Staggered arrivals</option>
            <option value="simultaneous">Simultaneous arrivals</option>
          </select>
        </label>
      </div>
      <ul>{workloads[workload].map(({ name, arrival, bursts }) => (
        <li key={name}>{name} arrives at {arrival} ms · {bursts.map((burst, index) => `${index % 2 === 0 ? 'CPU' : 'I/O sleep'} ${burst} ms`).join(', ')}</li>
      ))}</ul>
      {policy !== 'fifo' && <Slider name="Quantum or base slice (ms)" value={quantum} min={1} max={5} onChange={setQuantum} />}
      <Slider name="Task switch cost (ms)" value={switchCost} min={0} max={2} onChange={setSwitchCost} />
      {policy === 'eevdf' && <Slider name="Compute share weight (relative)" value={computeWeight} min={1} max={4} onChange={setComputeWeight} />}
      <div aria-live="polite">
        <Metrics items={[[ 'Elapsed time', `${result.elapsed} ms` ], [ 'Task switches', result.switches ], [ 'Switch time', `${result.switchTime} ms` ]]} />
      </div>
      <Timeline timeline={result.timeline} elapsed={result.elapsed} />
      <table className="os-table">
        <caption>Per-task timing</caption>
        <thead><tr><th scope="col">Task</th><th scope="col">Response (ms)</th><th scope="col">Turnaround (ms)</th><th scope="col">Switch-ins</th></tr></thead>
        <tbody>{result.metrics.map(task => <tr key={task.name}><th scope="row">{task.name}</th><td>{task.response}</td><td>{task.turnaround}</td><td>{task.switchIns}</td></tr>)}</tbody>
      </table>
      <p>The fair model chooses eligible requests at slice boundaries. Poll requests 1 ms, and sleepers return with neutral lag. If every remaining lag is negative, it selects the task closest to eligibility. Switch-ins count dispatches from another task. Switches reserve the next task and ignore cache effects. These results describe the model’s policy on this workload.</p>
    </div>
  );
}
