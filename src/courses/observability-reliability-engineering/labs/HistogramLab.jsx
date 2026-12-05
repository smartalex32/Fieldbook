import React, { useState } from 'react';
import { Axes, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { histogram } from './models.js';

export default function HistogramLab() {
  const [slow, setSlow] = useState(6);
  const [coarse, setCoarse] = useState(false);
  const { bins, p95, p95Bin, mean, deadlineShare } = histogram(slow, coarse);
  const numbers = bins.map((_, index) => index + 1);

  return <>
    <div className="lab-controls">
      <Slider name="Slow observations" value={slow} min={0} max={100}
        format={value => `${value} of 100`} onChange={setSlow} />
      <label className="lab-toggle">
        <input type="checkbox" checked={coarse} onChange={event => setCoarse(event.target.checked)} /> Use coarse bucket bounds
      </label>
    </div>
    <Axes label="Counts by latency bucket, with the percentile bucket highlighted" responsive
      xLabel="Bucket number" yLabel="Count" xDomain={[0.5, bins.length + 0.5]} yDomain={[0, 100]}
      xTicks={numbers} yTicks={[0, 25, 50, 75, 100]}>
      {(x, y) => bins.map((bin, index) => <rect key={bin.upper}
        x={x(index + 0.7)} width={x(index + 1.3) - x(index + 0.7)}
        y={y(bin.count)} height={y(0) - y(bin.count)} fill={bin === p95Bin ? color.lime : color.teal}>
        <title>{`(${bin.lower}, ${bin.upper}] ms: ${bin.count} observations`}</title>
      </rect>)}
    </Axes>
    <Metrics items={[
      ...bins.map(({ lower, upper, count }, index) => [`Bucket ${index + 1}, (${lower}, ${upper}] ms`, count]),
      ['Raw p95', `${p95} ms`], ['Mean', `${mean.toFixed(1)} ms`],
      ['p95 bucket', `(${p95Bin.lower}, ${p95Bin.upper}] ms`],
      ['At or below 250 ms from counts', deadlineShare === null ? 'Unknown within bucket' : `${Math.round(deadlineShare * 100)}%`],
    ]} />
    <p>Every observation is either 90 ms or 350 ms. Bars show disjoint bucket counts on a categorical axis. The raw percentile uses the value at rank 95. A storage system retaining only the counts loses the within-bucket positions.</p>
  </>;
}
