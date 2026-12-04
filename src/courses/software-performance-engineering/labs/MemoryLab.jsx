import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { allocationSnapshot } from './models.js';

export default function MemoryLab() {
  const [cycles, setCycles] = useState(4);
  const [bounded, setBounded] = useState(true);
  const snapshot = allocationSnapshot(cycles, bounded);
  const series = Array.from({ length: cycles + 1 }, (_, n) => allocationSnapshot(n, bounded));

  return <>
    <div className="lab-controls">
      <Slider name="Request cycles" min={1} max={8} value={cycles} onChange={setCycles} />
      <label className="lab-control">Cache policy
        <select value={bounded ? 'bounded' : 'growing'} onChange={event => setBounded(event.target.value === 'bounded')}>
          <option value="bounded">Retain up to four records</option>
          <option value="growing">Keep two new records per cycle</option>
        </select>
      </label>
    </div>
    <Axes compactOnMobile label="Cumulative allocated and currently reachable payload in KiB by cycle"
      xLabel="Cycles" yLabel="Payload (KiB)" xDomain={[0, 8]} yDomain={[0, 64]}
      xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 16, 32, 48, 64]}>
      {(x, y) => <>
        <polyline fill="none" stroke={color.lime} strokeWidth="3"
          points={series.map((point, n) => `${x(n)},${y(point.allocated)}`).join(' ')} />
        <polyline fill="none" stroke={color.teal} strokeWidth="3" strokeDasharray="6 3"
          points={series.map((point, n) => `${x(n)},${y(point.live)}`).join(' ')} />
      </>}
    </Axes>
    <Legend items={[[ 'Cumulative allocated (solid)', color.lime ], [ 'Reachable now (dashed)', color.teal ]]} />
    <Metrics items={[
      ['Allocated', `${snapshot.allocated} KiB`], ['Reachable now', `${snapshot.live} KiB`],
      ['Retained by cache', `${snapshot.retainedByCache} KiB`],
    ]} />
    <p>Each cycle allocates eight 1 KiB records. Two can stay in the cache. A separate root keeps the 1 KiB lookup reachable even if the cache disappears. The model counts payload only and assumes unreachable records are removed between observations.</p>
  </>;
}
