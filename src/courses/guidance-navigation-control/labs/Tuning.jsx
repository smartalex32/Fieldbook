import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import TracePlot from './TracePlot.jsx';
import { tuningResponse } from './models.js';

// Every sample period divides the reference transition at 6 s and the 12 s run.
const periods = [0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 1];

export default function Tuning({ initialProportional = 2, initialIntegral = 1.5, initialLimit = 0.65 }) {
  const [proportional, setProportional] = useState(initialProportional);
  const [integral, setIntegral] = useState(initialIntegral);
  const [periodIndex, setPeriodIndex] = useState(1);
  const [limit, setLimit] = useState(initialLimit);
  const [antiWindup, setAntiWindup] = useState(true);
  const result = tuningResponse({ proportional, integral, period: periods[periodIndex], limit, antiWindup });
  const { trace, poleRadius } = result;
  const command = trace.slice(0, -1).flatMap((row, index) => [
    [row.time, row.command],
    [trace[index + 1].time, row.command],
  ]);
  const nominalStability = Math.abs(poleRadius - 1) < 1e-12 ? 'On unit circle'
    : poleRadius < 1 ? 'Inside unit circle' : 'Outside unit circle';
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Proportional gain" value={proportional} min={0} max={6} step={0.25} onChange={setProportional} />
      <Slider name="Integral gain (s⁻¹)" value={integral} min={0} max={8} step={0.25}
        format={value => value.toFixed(2) + ' s⁻¹'} onChange={setIntegral} />
      <Slider name="Sample period (s)" value={periodIndex} min={0} max={periods.length - 1}
        format={index => periods[index].toFixed(2) + ' s'} onChange={setPeriodIndex} />
      <Slider name="Actuator limit (m/s)" value={limit} min={0.25} max={2} step={0.05}
        format={value => value.toFixed(2) + ' m/s'} onChange={setLimit} />
      <label className="lab-control">
        <span><input type="checkbox" checked={antiWindup} onChange={event => setAntiWindup(event.target.checked)} />
          {' '}Conditional integration</span>
      </label>
    </div>
    <Metrics items={[
      ['Nominal pole radius', poleRadius.toFixed(3)],
      ['Nominal pole location', nominalStability],
      ['Clipped ticks', String(result.clippedTicks)],
      ['Speed at 8 s', speedAt(trace, 8)],
      ['Final speed', trace.at(-1).speed.toFixed(3) + ' m/s'],
    ]} />
    <TracePlot label="Sampled speed, reference and held actuator command" xLabel="Time (s)" yLabel="Speed (m/s)"
      xDomain={[0, 12]} xTicks={[0, 3, 6, 9, 12]} yDomain={[-2, 2]} yTicks={[-2, -1, 0, 1, 2]} marker={6}
      series={[
        { label: 'Sampled speed', points: trace.map(row => [row.time, row.speed]) },
        { label: 'Reference', points: [[0, 1], [6, 1], [6, 0.2], [12, 0.2]] },
        { label: 'Applied command', points: command },
      ]} />
    <p className="lab-caption">The plant is a 1 s lag evaluated with an exact held input. The controller computes a new applied command before updating its integral. The linear pole radius omits clipping and conditional integration. The plotted speed joins sampled values.</p>
  </div>;
}

function speedAt(trace, time) {
  const index = trace.findIndex(row => row.time >= time);
  const row = trace[index];
  if (row.time === time) return row.speed.toFixed(3) + ' m/s';
  const previous = trace[index - 1];
  // The same unit-time-constant lag as the sampled model, evaluated between ticks.
  return (previous.speed - Math.expm1(previous.time - time) * (previous.command - previous.speed)).toFixed(3) + ' m/s';
}
