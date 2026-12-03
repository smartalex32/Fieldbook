import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { ResultList } from './LabParts.jsx';
import { atomicSchedules, counterTrace, splitSchedules } from './models.js';

export default function LostUpdate() {
  const [mode, setMode] = useState('split');
  const [scheduleIndex, setScheduleIndex] = useState(0);
  const [stepCount, setStepCount] = useState(4);
  const schedules = mode === 'split' ? splitSchedules : atomicSchedules;
  const trace = counterTrace(schedules[scheduleIndex]).slice(0, stepCount);
  const count = trace.at(-1)?.counter ?? 0;
  const complete = stepCount === schedules[scheduleIndex].length;

  return <div className="quality-lab">
    <div className="lab-controls">
      <label className="lab-control quality-select">
        Counter operation
        <select value={mode} onChange={event => {
          const nextMode = event.target.value;
          setMode(nextMode);
          setScheduleIndex(0);
          setStepCount(nextMode === 'split' ? 4 : 2);
        }}>
          <option value="split">Separate read and write</option>
          <option value="atomic">Atomic increment</option>
        </select>
      </label>
      <label className="lab-control quality-select">
        Event order
        <select value={scheduleIndex} onChange={event => setScheduleIndex(Number(event.target.value))}>
          {schedules.map((schedule, i) => <option value={i} key={schedule.join()}>{schedule.join(' → ')}</option>)}
        </select>
      </label>
      <Slider name="Steps executed" value={stepCount} min={0} max={schedules[scheduleIndex].length} onChange={setStepCount} />
    </div>
    <p>Selected order: {schedules[scheduleIndex].join(' → ')}</p>
    <div aria-live="polite" aria-atomic="true">
      <Metrics items={[
        ['Counter', count],
        ['Invariant at completion', complete ? (count === 2 ? 'Both increments counted' : 'One increment lost') : 'Schedule incomplete'],
      ]} />
    </div>
    {trace.length ? <ResultList label="Executed steps">
      {trace.map(({ step, detail, counter }) => (
        <li key={step}><strong>{step}</strong><span>{detail} · Counter {counter}</span></li>
      ))}
    </ResultList> : <p>The counter starts at 0. Advance the schedule to see each action.</p>}
  </div>;
}
