import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { vibrationSum } from './models.js';

const seconds = Array.from({ length: 101 }, (_, index) => index / 100);
const traces = [
  ['first', 'First contributor', 'var(--muted)', '4 4'],
  ['second', 'Second contributor', 'var(--green)', '5 3'],
  ['sum', 'Sum', 'var(--accent)'],
];

export default function PhasorLab() {
  const [phase, setPhase] = useState(60);
  const result = vibrationSum(phase);
  const samples = seconds.map(result.sample);

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Relative phase (°)" value={phase} min={-180} max={180} step={5} format={value => value + '°'} onChange={setPhase} />
    </div>
    <Axes label="Two vibration contributions and their sum over one second"
      xLabel="Time (s)" yLabel="Displacement (mm)" xDomain={[0, 1]} yDomain={[-4, 4]}
      xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[-4, -2, 0, 2, 4]}>
      {(x, y) => traces.map(([key, label, tone, dash]) =>
        <polyline key={key} fill="none" stroke={tone} strokeWidth={key === 'sum' ? 3 : 2}
          strokeDasharray={dash} points={seconds.map((time, index) => [x(time), y(samples[index][key])].join(',')).join(' ')} />)}
    </Axes>
    <Legend items={traces.map(([, label, tone]) => [label, tone])} />
    <Metrics items={[
      ['Sum peak', result.magnitude.toFixed(2) + ' mm'],
      ['Sum phase', result.phaseDegrees === null ? 'Undefined' : result.phaseDegrees.toFixed(1) + '°'],
    ]} />
    <p>Each sinusoid has a 2 mm peak at 1 Hz. The first sets the clock reference. The model assumes linear superposition at one measurement point.</p>
  </div>;
}
