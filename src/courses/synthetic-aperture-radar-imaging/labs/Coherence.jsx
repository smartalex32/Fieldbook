import React, { useState } from 'react';
import { color, Metrics } from '../../../components/lab/PlotKit.jsx';
import { DataTable, Lab, Plot, Range } from './LabParts.jsx';
import { fixed } from './models/common.js';
import { coherenceWindows, phaseNoise } from './models/phase.js';

export default function Coherence() {
  const [coherence, setCoherence] = useState(0.8);
  const [looks, setLooks] = useState(16);
  const { estimates, mean, scatter } = coherenceWindows({ coherence, looks });
  const predicted = phaseNoise(coherence, looks);
  const showPrediction = coherence >= 0.3 && looks >= 4;
  return <Lab frame="Paired complex samples · common slant-range/azimuth window · c = 299,792,458 m/s"
    assumptions="Plots use 64 independently seeded windows with circular Gaussian samples and a fixed phase offset. Displayed error is relative to that offset. The approximation assumes independent looks and appreciable coherence. Spatial gradients, atmospheric delay and registration error are omitted.">
    <div className="sar-controls">
      <Range name="Population coherence" value={coherence} min={0.15} max={1} step={0.05} digits={2} onChange={setCoherence} />
      <Range name="Independent looks in window" value={looks} min={1} max={32} onChange={setLooks} />
    </div>
    <Plot label="Magnitude of estimated coherence across independent sample windows" xLabel="Window index" yLabel="Coherence"
      xDomain={[0, 63]} xTicks={[0, 21, 42, 63]} yDomain={[0, 1.04]} yTicks={[0, 0.5, 1]}
      series={[{ data: [[0, coherence], [63, coherence]], tone: color.muted, dash: '5 3' }]}
      points={estimates.map((estimate, i) => ({ x: i, y: estimate.coherence, tone: color.teal }))} />
    <Plot label="Wrapped phase errors across independent sample windows" xLabel="Window index" yLabel="Phase error (rad)"
      xDomain={[0, 63]} xTicks={[0, 21, 42, 63]} yDomain={[-3.2, 3.2]} yTicks={[-3, 0, 3]}
      series={[{ data: [[0, 0], [63, 0]], tone: color.muted, dash: '5 3' }]}
      points={estimates.map((estimate, i) => ({ x: i, y: estimate.error, tone: color.blue, hollow: true }))} />
    <p className="sar-legend">Dashed · population target and zero phase error. Filled points · estimated coherence. Open points · phase error.</p>
    <Metrics items={[
      ['Mean estimated coherence', fixed(mean, 3)], ['Estimate minus population', fixed(mean - coherence, 3)],
      ['Observed circular phase scatter', fixed(scatter, 3) + ' rad'],
      ['Approximate phase scatter', showPrediction ? fixed(predicted, 4) + ' rad' : 'Outside the approximation range'],
    ]} />
    <DataTable name="window estimates" headers={['Window', 'Estimated coherence', 'Phase error (rad)']} rows={estimates.map(
      (estimate, index) => [index, fixed(estimate.coherence, 4), fixed(estimate.error, 4)],
    )} />
  </Lab>;
}
