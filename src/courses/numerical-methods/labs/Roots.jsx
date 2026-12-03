import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Lines, logError } from './Charts.jsx';
import { compareRoots } from './models.js';

export default function Roots({ initialIterations = 4 }) {
  const [start, setStart] = useState(1.5);
  const [iterations, setIterations] = useState(initialIterations);
  const { exact, trace } = compareRoots(start, iterations);
  const last = trace.at(-1);
  const error = estimate => Math.abs(estimate - exact);
  const bound = ({ upper, lower }) => (upper - lower) / 2;
  const series = [
    ['Bisection error', row => error(row.midpoint)],
    ['Bracket half-width', bound],
    ['Newton error', row => error(row.newton)],
    ['Secant error', row => error(row.secant)],
  ].map(([label, read]) => ({ label, points: trace.map(row => [row.iteration, logError(read(row))]) }));

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Newton start (m)" value={start} min={0.1} max={2.5} step={0.05}
        format={value => `${value.toFixed(2)} m`} onChange={setStart} />
      <Slider name="Iterations" value={iterations} min={2} max={10} onChange={setIterations} />
    </div>
    <Lines label="Root position errors and bisection bound by iteration" xLabel="Completed updates"
      yLabel="log₁₀ magnitude (m)" xDomain={[0, iterations]}
      xTicks={[0, Math.floor(iterations / 2), iterations]} yDomain={[-16, 2]} yTicks={[-16, -12, -8, -4, 0]}
      series={series} />
    <Metrics items={[
      ['Bisection bound', `${bound(last).toExponential(3)} m`],
      ['First Newton update', `${trace[1].newton.toFixed(3)} m`],
      ['Newton final error', `${error(last.newton).toExponential(3)} m`],
      ['Secant final error', `${error(last.secant).toExponential(3)} m`],
    ]} />
    <p className="lab-caption">The exact depth is √2 m for the ideal positive-depth calibration. Bisection always starts at [1, 2] m. The secant starts at the Newton start and 0.5 m above it. Values at or below 10⁻¹⁶ m sit on the display floor.</p>
  </div>;
}
