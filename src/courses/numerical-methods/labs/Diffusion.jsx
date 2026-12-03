import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Lines, yRange } from './Charts.jsx';
import { diffuseRod } from './models.js';

export default function Diffusion() {
  const [level, setLevel] = useState(0);
  const [largeStep, setLargeStep] = useState(false);
  const intervals = 8 * 2 ** level;
  const result = diffuseRod(intervals, largeStep);
  const { profile, error, mu, steps, spacing, updates } = result;
  const coarseError = level > 0 && !largeStep ? diffuseRod(intervals / 2).error : null;
  const series = [
    { label: 'Finite difference', points: profile.map(({ x, value }) => [x, value]) },
    { label: 'Exact temperature', points: profile.map(({ x, exact }) => [x, exact]) },
  ];
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Spatial intervals" value={level} min={0} max={2}
        format={value => String(8 * 2 ** value)} onChange={setLevel} />
      <label className="lab-control extra-control">
        <span>Time-step policy</span>
        <select value={largeStep ? 'large' : 'stable'} onChange={event => setLargeStep(event.target.value === 'large')}>
          <option value="stable">Stable refinement</option>
          <option value="large">Large time step</option>
        </select>
      </label>
    </div>
    <Lines label="Rod temperature anomaly at 3.4375 seconds" xLabel="Position (m)" yLabel="Temperature anomaly (K)"
      xDomain={[0, 1]} xTicks={[0, 0.25, 0.5, 0.75, 1]}
      {...yRange(profile.map(({ value }) => value))} series={series} />
    <Metrics items={[
      ['Spatial spacing', `${spacing} m`],
      ['Diffusion number μ', mu.toFixed(3)],
      ['Time steps', steps],
      ['Maximum final error', `${error.toExponential(3)} K`],
      ['Interior updates', updates],
      ['Order against coarser grid', coarseError ? Math.log2(coarseError / error).toFixed(2) : '—'],
    ]} />
    <p className="lab-caption">Diffusivity is 0.01 m²/s and both ends stay at 0 K anomaly. The stable policy follows a sine initial condition. The large-step policy adds a 0.0001 K short-wave seed to both the numerical and exact problems, exposing growth above μ = 0.5. Stable refinement changes space and time together.</p>
  </div>;
}
