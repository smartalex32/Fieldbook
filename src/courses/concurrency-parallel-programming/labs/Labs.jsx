import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import {
  cacheTrace, eventLoopTrace, executionTimeline, lockTrace, occupancy,
  queueTrace, raceTrace, scaling, spanBound, workers,
} from './models.js';
import './labs.css';

function Select({ label, value, onChange, options }) {
  return <label className="conc-select">
    <span>{label}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
    </select>
  </label>;
}

function percent(value) {
  return (value * 100).toFixed(0) + '%';
}

export function ExecutionLab() {
  const [cores, setCores] = useState(1);
  const frames = executionTimeline(cores);
  const lanes = [
    ['A · CPU', frame => frame.running.includes('A'), color.lime],
    ['B · CPU', frame => frame.running.includes('B'), color.teal],
    ['A · I/O wait', frame => frame.waiting, color.amber],
  ];
  const activities = frames.map(({ running, waiting }, index) =>
    index + '–' + (index + 1) + ' ms: ' + [running.join(' and ') || 'CPU idle', waiting ? 'A waits' : null].filter(Boolean).join(', '),
  );

  return <div className="conc-lab">
    <Slider name="Available cores" value={cores} onChange={setCores} min={1} max={2} />
    <figure className="conc-timeline">
      <svg viewBox="0 0 500 156" role="img" aria-label={activities.join('. ')}>
        {lanes.map(([name, active, tone], lane) => <g key={name}>
          <text x="12" y={37 + lane * 38}>{name}</text>
          {frames.map((frame, index) => <rect key={index}
            x={118 + index * 50} y={18 + lane * 38} width="47" height="26" rx="3"
            fill={active(frame) ? tone : 'var(--plot)'} stroke="var(--line)"
          />)}
        </g>)}
        {frames.map((_, index) => <text key={index} x={122 + index * 50} y="147">{index} ms</text>)}
      </svg>
      <figcaption>Each column is a 1 ms interval beginning at the time shown.</figcaption>
    </figure>
    <Metrics items={[[ 'Elapsed', frames.length + ' ms' ], ['Parallel CPU intervals', frames.filter(frame => frame.running.length > 1).length]]} />
    <p>Fixed jobs, round-robin dispatch at 1 ms boundaries, zero switching cost and no external load.</p>
  </div>;
}

export function ScalingLab({ kind }) {
  const [cores, setCores] = useState(kind === 'span' ? 1 : 16);
  const [parallel, setParallel] = useState(0.9);
  const [scaledSerial, setScaledSerial] = useState(0.1);
  const [overhead, setOverhead] = useState(0);
  const [rate, setRate] = useState(500);
  const [ms, setMs] = useState(40);
  const coreSlider = <Slider name="Core count" value={cores} onChange={setCores} min={1} max={kind === 'span' ? 8 : 128} />;

  if (kind === 'span') return <div className="conc-lab">
    {coreSlider}
    <Metrics items={[[ 'Work per core', (16 / cores).toFixed(1) + ' ms' ], ['Span', '10 ms'], ['Lower bound', spanBound(cores) + ' ms']]} />
    <p>Work is 16 ms of one-core computation. Span is 10 ms. The lower bound ignores overhead and any idle time beyond that implied by work and span.</p>
  </div>;

  const lastCore = Math.max(32, Math.ceil(cores / 8) * 8);
  const curve = Array.from({ length: lastCore }, (_, index) =>
    scaling({ cores: index + 1, parallel, scaledSerial, overhead }));
  const active = curve[cores - 1];
  const maxSpeedup = Math.ceil(Math.max(4, ...curve.flatMap(point => [point.fixed, point.scaled])) / 4) * 4;
  const yTicks = Array.from({ length: 5 }, (_, index) => index * maxSpeedup / 4);
  const xTicks = [1, lastCore / 4, lastCore / 2, 3 * lastCore / 4, lastCore];
  const labels = [['fixed', 'Fixed input', color.lime], ['scaled', 'Scaled input', color.teal]];

  return <div className="conc-lab">
    <div className="conc-controls">
      {coreSlider}
      <Slider name="Fixed input: parallel fraction" value={parallel} onChange={setParallel} min={0} max={1} step={0.01} format={percent} />
      <Slider name="Scaled input: serial fraction" value={scaledSerial} onChange={setScaledSerial} min={0} max={1} step={0.01} format={percent} />
      <Slider name="Overhead per additional core (% of baseline)" value={overhead} onChange={setOverhead} min={0} max={0.05} step={0.005} format={value => (value * 100).toFixed(1) + '%'} />
    </div>
    <Axes label={'Speedup at ' + cores + ' cores: fixed ' + active.fixed.toFixed(2) + ', scaled ' + active.scaled.toFixed(2)}
      xLabel="Cores" yLabel="Speedup (×)" xDomain={[1, lastCore]} yDomain={[0, maxSpeedup]} xTicks={xTicks} yTicks={yTicks}>
      {(x, y, top, bottom) => <>
        <line x1={x(cores)} x2={x(cores)} y1={top} y2={bottom} stroke="var(--muted)" strokeDasharray="3 4" />
        {active.ceiling < maxSpeedup && <line x1={x(1)} x2={x(lastCore)} y1={y(active.ceiling)} y2={y(active.ceiling)}
          stroke={color.amber} strokeDasharray="2 5" />}
        {labels.map(([key, , tone]) => <g key={key}>
          <polyline fill="none" stroke={tone} strokeWidth="2.5" strokeDasharray={key === 'scaled' ? '7 4' : undefined}
            points={curve.map((point, index) => x(index + 1) + ',' + y(point[key])).join(' ')} />
          <circle cx={x(cores)} cy={y(active[key])} r="4" fill={tone} />
        </g>)}
      </>}
    </Axes>
    <Legend items={[[ 'Fixed input · solid', color.lime ], ['Scaled input · dashed', color.teal], ['Ideal ceiling · dotted when in range', color.amber]]} />
    <Metrics items={[
      ['Fixed speedup', active.fixed.toFixed(2) + '×'],
      ['Scaled speedup', active.scaled.toFixed(2) + '×'],
      ['Ideal fixed ceiling', Number.isFinite(active.ceiling) ? active.ceiling.toFixed(2) + '×' : 'Unbounded'],
    ]} />
    <p>The curves describe separate workloads with uniform work division. Only the fixed curve includes the optional overhead.</p>
    <div className="conc-controls">
      <Slider name="Mean throughput (observations/s)" value={rate} onChange={setRate} min={0} max={1200} step={25} />
      <Slider name="Mean residence time (ms)" value={ms} onChange={setMs} min={0} max={200} step={5} />
    </div>
    <Metrics items={[[ 'Mean work in flight', occupancy(rate, ms / 1000).toFixed(1) + ' observations' ]]} />
    <p>Occupancy assumes a stable boundary and matched rate and residence-time measurements. It is a mean rather than a queue capacity.</p>
  </div>;
}

export function InterleavingLab({ kind }) {
  const [mode, setMode] = useState(kind === 'race' ? 'split' : 'opposite');
  const [schedule, setSchedule] = useState([]);
  const isLocks = mode === 'opposite' || mode === 'ordered';
  const state = isLocks ? lockTrace(schedule, mode === 'ordered') : raceTrace(schedule, mode === 'atomic');
  const deadlock = isLocks && state.deadlock;

  return <div className="conc-lab">
    <Select label="Protocol" value={mode} onChange={value => { setMode(value); setSchedule([]); }} options={[
      ['opposite', 'Mutexes: opposite order'], ['ordered', 'Mutexes: consistent order'],
      ['split', 'Counter: split increment'], ['atomic', 'Counter: atomic increment'],
    ]} />
    <div className="conc-actions">
      {workers.map(worker => <button type="button" className="button" key={worker}
        disabled={!state.enabled.includes(worker)} onClick={() => setSchedule([...schedule, worker])}>Step {worker}</button>)}
      <button type="button" className="button" disabled={!schedule.length} onClick={() => setSchedule(schedule.slice(0, -1))}>Undo step</button>
    </div>
    {isLocks ? <>
      <Metrics items={Object.entries(state.owner).map(([lock, owner]) => [lock + ' owner', owner ?? 'None'])} />
      <WaitGraph edges={state.edges} deadlock={deadlock} />
    </> : <Metrics items={[
      ['Shared count', state.count], ['A read', state.read.A ?? '—'], ['B read', state.read.B ?? '—'],
    ]} />}
    <p role="status">{deadlock ? 'Deadlock. Both threads wait for a lock held by the other.' :
      state.enabled.length ? 'Can step: ' + state.enabled.join(', ') : 'Both threads finished.'}</p>
    <ol aria-label="Operation trace">{state.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
    <p>Each step is an abstract operation. The lock model excludes timeouts and forced release. Counter steps model an ideal interleaving of abstract reads and writes.</p>
  </div>;
}

function WaitGraph({ edges, deadlock }) {
  const positions = { A: 90, B: 330 };
  const label = edges.map(edge => edge.worker + ' waits for ' + edge.blocker + ' holding ' + edge.lock).join('. ');
  return <figure className="conc-timeline">
    <svg viewBox="0 0 420 112" role="img" aria-label={label || 'No wait-for edges'}>
      {workers.map(worker => <g key={worker}>
        <circle cx={positions[worker]} cy="56" r="24" fill="var(--plot)" stroke="var(--muted)" />
        <text x={positions[worker]} y="61" textAnchor="middle">{worker}</text>
      </g>)}
      {edges.map(({ worker, lock }) => {
        const forward = worker === 'A';
        const x1 = forward ? 115 : 305;
        const x2 = forward ? 305 : 115;
        const y = forward ? 45 : 67;
        const sign = forward ? 1 : -1;
        return <g key={worker} stroke={deadlock ? color.amber : color.teal}>
          <path d={'M' + x1 + ' ' + y + 'H' + x2 + 'm' + (-sign * 8) + ' -5l' + (sign * 8) + ' 5l' + (-sign * 8) + ' 5'} fill="none" strokeWidth="2" />
          <text stroke="none" x="210" y={forward ? 33 : 91} textAnchor="middle">{lock} wait</text>
        </g>;
      })}
    </svg>
    <figcaption>{label ? label + '.' : 'No thread is waiting on another.'}</figcaption>
  </figure>;
}

export function EventLoopLab() {
  const [scenario, setScenario] = useState('default');
  const [index, setIndex] = useState(0);
  const frames = eventLoopTrace(scenario);
  const frame = frames[index];
  return <div className="conc-lab">
    <Select label="Packet handler" value={scenario} onChange={value => { setScenario(value); setIndex(0); }} options={[
      ['default', 'Promise and timer'], ['nested', 'Nested microtask'], ['blocking', 'Blocking parse'],
    ]} />
    <Slider name="Trace step" value={index} onChange={setIndex} min={0} max={frames.length - 1} />
    <div className="conc-actions">
      <button className="button" type="button" disabled={!index} onClick={() => setIndex(index - 1)}>Previous step</button>
      <button className="button" type="button" disabled={index === frames.length - 1} onClick={() => setIndex(index + 1)}>Next step</button>
    </div>
    <Metrics items={[
      ['Executing', frame.active],
      ['Tasks ready', frame.tasks.join(', ') || 'Empty'],
      ['Microtasks ready', frame.microtasks.join(', ') || 'Empty'],
    ]} />
    <ol aria-label="Console output" aria-live="polite">{frame.output.map((line, lineIndex) => <li key={lineIndex}>{line}</li>)}</ol>
    <p>One scripted task source, no paint or timer latency model. Parse ticks occupy the same task; they do not yield.</p>
  </div>;
}

export function CacheLab() {
  const [layout, setLayout] = useState('adjacent');
  const [writes, setWrites] = useState(4);
  const { states, invalidations } = cacheTrace(writes, layout === 'separate');
  return <div className="conc-lab">
    <Select label="Counter layout" value={layout} onChange={setLayout} options={[
      ['adjacent', 'Offsets 0 and 8 bytes'], ['separate', 'Offsets 0 and 64 bytes'],
    ]} />
    <Slider name="Alternating writes" value={writes} onChange={setWrites} min={0} max={16} />
    <Metrics items={[[ 'Core 0 counter line', states[0] ], [ 'Core 1 counter line', states[1] ], ['Peer invalidations', invalidations]]} />
    <p>M means modified. I means invalid or absent in this cold-start model. Both counters are independent; lines are 64 bytes, and only ownership changes caused by writes are counted.</p>
  </div>;
}

export function QueueLab() {
  const [capacity, setCapacity] = useState(8);
  const [offered, setOffered] = useState(6);
  const [service, setService] = useState(4);
  const trace = queueTrace({ capacity, offered, service, seconds: 8 });
  const total = key => trace.reduce((sum, row) => sum + row[key], 0);
  return <div className="conc-lab">
    <div className="conc-controls">
      <Slider name="Queue capacity (observations)" value={capacity} onChange={setCapacity} min={1} max={24} />
      <Slider name="Offered rate (observations/s)" value={offered} onChange={setOffered} min={0} max={12} />
      <Slider name="Service capacity (observations/s)" value={service} onChange={setService} min={0} max={12} />
    </div>
    <Axes label={'Queue after each interval: ' + trace.map(row => row.queued).join(', ')}
      xLabel="Elapsed time (s)" yLabel="Observations" xDomain={[0, 8]} yDomain={[0, 24]}
      xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 6, 12, 18, 24]}>
      {(x, y) => <>
        <path d={'M' + x(0) + ' ' + y(0) + trace.map((row, index) => 'H' + x(index + 1) + 'V' + y(row.queued)).join('')}
          fill="none" stroke={color.lime} strokeWidth="2.5" />
        <line x1={x(0)} x2={x(8)} y1={y(capacity)} y2={y(capacity)} stroke={color.amber} strokeDasharray="5 4" />
      </>}
    </Axes>
    <Legend items={[[ 'Queued · solid', color.lime ], ['Capacity · dashed', color.amber]]} />
    <Metrics items={[
      ['Admitted', total('admitted')], ['Completed', total('completed')],
      ['Rejected', total('rejected')], ['Still queued', trace.at(-1).queued],
    ]} />
    <p>In each one-second interval service drains existing items before new offers arrive. Rejected items leave the model immediately.</p>
  </div>;
}
