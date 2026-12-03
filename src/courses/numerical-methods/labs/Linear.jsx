import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Lines, logError } from './Charts.jsx';
import { jacobiTrace } from './models.js';

export default function Linear({ initialCoupling = 0.6 }) {
  const [coupling, setCoupling] = useState(initialCoupling);
  const [sweeps, setSweeps] = useState(8);
  const { trace, condition } = jacobiTrace(coupling, sweeps);
  const last = trace.at(-1);
  const series = [
    ['Relative residual', 'relativeResidual'],
    ['Relative forward error', 'error'],
  ].map(([label, key]) => ({ label, points: trace.map(row => [row.sweep, logError(row[key])]) }));

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Coupling (dimensionless)" value={coupling} min={0.6} max={1.1} step={0.05}
        format={value => value.toFixed(2)} onChange={setCoupling} />
      <Slider name="Sweeps" value={sweeps} min={4} max={32} onChange={setSweeps} />
    </div>
    <Lines label="Infinity-norm residual and solution error for Jacobi" xLabel="Completed sweeps"
      yLabel="log₁₀ norm" xDomain={[0, sweeps]} xTicks={[0, Math.floor(sweeps / 2), sweeps]}
      yDomain={[-16, 2]} yTicks={[-16, -12, -8, -4, 0]} series={series} />
    <Metrics items={[
      ['Per-sweep error factor', coupling.toFixed(2)],
      ['Initial relative residual / error', `${trace[0].relativeResidual.toExponential(2)} / ${trace[0].error.toExponential(2)}`],
      ['Final relative residual / error', `${last.relativeResidual.toExponential(2)} / ${last.error.toExponential(2)}`],
      ['Condition number (∞ norm)', Number.isFinite(condition) ? condition.toFixed(1) : 'Singular'],
    ]} />
    <p className="lab-caption">Both diagonal entries are 1 and both off-diagonal entries equal the coupling. The right-hand side is chosen to admit the benchmark (1, 1), while Jacobi starts at (0.5, 1.5). Both plotted quantities are scaled by their reference infinity norms. At coupling 1, a zero residual allows infinitely many solutions. Zero and values below 10⁻¹⁶ appear at the plot floor.</p>
  </div>;
}
