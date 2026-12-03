import React, { useState } from 'react';
import { Axes, color, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { convergenceStudy, numericalBudget } from './models.js';

const kelvins = value => value.toFixed(4) + ' K';

export default function ConvergenceLab() {
  const [coarseSteps, setCoarseSteps] = useState(4);
  const { exact, runs, orders } = convergenceStudy(coarseSteps);
  const finest = runs[2];

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Coarse step count" value={coarseSteps} min={2} max={16} onChange={setCoarseSteps}
          format={count => count + ' steps'} />
      </div>
      <Axes square label="Absolute endpoint error at three step counts versus the numerical budget"
        xLabel="Number of steps" yLabel="Endpoint error (K)"
        xDomain={[0, 4.35 * coarseSteps]} yDomain={[0, 1.25]}
        xTicks={runs.map(run => run.steps)} yTicks={[0, 0.25, 0.5, 0.75, 1, 1.25]}>
        {(x, y) => <>
          <line x1={x(0)} x2={x(4.35 * coarseSteps)} y1={y(numericalBudget)} y2={y(numericalBudget)}
            stroke={color.amber} strokeWidth="2" strokeDasharray="4 4" />
          <polyline points={runs.map(run => x(run.steps) + ',' + y(run.error)).join(' ')}
            stroke={color.lime} strokeWidth="2" fill="none" />
          {runs.map(run => <circle key={run.steps} cx={x(run.steps)} cy={y(run.error)} r="4" fill={color.lime} />)}
        </>}
      </Axes>
      <Legend items={[[ 'Absolute error', color.lime ], [ '0.10 K budget (dashed)', color.amber ]]} />
      <div aria-live="polite">
        <Metrics items={[
          ['Exact end excess', kelvins(exact)],
          ...runs.map(run => [
            run.steps + ' steps · ' + Number(run.step.toFixed(3)) + ' s each',
            kelvins(run.excess) + ' · error ' + kelvins(run.error),
          ]),
          ['Observed orders', orders.map(order => order.toFixed(2)).join(' → ')],
          ['Finest result', finest.error <= numericalBudget ? 'Within budget' : 'Exceeds budget'],
        ]} />
      </div>
      <p className="lab-caption">Forward Euler cools an initial 10 K excess for 600 s at a constant cooling rate of
        1/600 s⁻¹ and stable ambient. The exact solution uses the same equations. This checks discretisation on one
        benchmark.</p>
    </div>
  );
}
