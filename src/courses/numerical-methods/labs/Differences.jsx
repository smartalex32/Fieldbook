import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Lines, logError } from './Charts.jsx';
import { differenceErrors } from './models.js';

export default function Differences() {
  const [exponent, setExponent] = useState(-2);
  const [single, setSingle] = useState(false);
  const step = 10 ** exponent;
  const selected = differenceErrors(step, single);
  const trace = Array.from({ length: 65 }, (_, index) => {
    const power = index / 4 - 16;
    return { power, ...differenceErrors(10 ** power, single) };
  });
  const series = [
    ['Forward difference', 'forwardError'],
    ['Central difference', 'centralError'],
  ].map(([label, key]) => ({ label, points: trace.map(row => [row.power, logError(row[key])]) }));

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Selected log₁₀ step (s)" value={exponent} min={-16} max={0} step={0.25}
        format={() => `${step.toExponential(2)} s`} onChange={setExponent} />
      <label className="lab-control extra-control">
        <span>Sample precision</span>
        <select value={single ? 'binary32' : 'binary64'} onChange={event => setSingle(event.target.value === 'binary32')}>
          <option value="binary64">Binary64</option>
          <option value="binary32">Binary32</option>
        </select>
      </label>
    </div>
    <Lines label="Absolute derivative error by sample spacing" xLabel="log₁₀ step (s)" yLabel="log₁₀ error (V/s)"
      xDomain={[-16, 0]} xTicks={[-16, -12, -8, -4, 0]}
      yDomain={[-16, 1]} yTicks={[-16, -12, -8, -4, 0]} series={series} marker={exponent} />
    <Metrics items={[
      ['Step', `${step.toExponential(2)} s`],
      ['Forward error', `${selected.forwardError.toExponential(2)} V/s`],
      ['Central error', `${selected.centralError.toExponential(2)} V/s`],
      ['Central derivative', `${selected.central.toPrecision(5)} V/s`],
    ]} />
    <p className="lab-caption">A noiseless exponential with 1 s time constant has exact slope 1 V/s at t = 0. Binary32 mode rounds the samples only, and the differences still use binary64. Plot floor is 10⁻¹⁶ V/s.</p>
  </div>;
}
