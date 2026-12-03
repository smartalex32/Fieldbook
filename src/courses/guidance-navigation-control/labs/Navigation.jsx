import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import TracePlot from './TracePlot.jsx';
import { navigationUncertainty } from './models.js';

export default function Navigation() {
  const [processSigma, setProcessSigma] = useState(0.25);
  const [fixSigma, setFixSigma] = useState(0.5);
  const [outage, setOutage] = useState(6);
  const { trace, reacquisition } = navigationUncertainty(processSigma, fixSigma, outage);
  const yMax = Math.ceil(trace.at(-1).odometrySigma * 2) / 2;
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Displacement noise per step (m)" value={processSigma} min={0} max={0.75} step={0.05}
        format={value => value.toFixed(2) + ' m'} onChange={setProcessSigma} />
      <Slider name="Fix noise (m)" value={fixSigma} min={0.1} max={2} step={0.1}
        format={value => value.toFixed(2) + ' m'} onChange={setFixSigma} />
      <Slider name="Fix outage (s)" value={outage} min={2} max={14} step={2}
        format={value => value + ' s'} onChange={setOutage} />
    </div>
    <Metrics items={[
      ['First returning fix', reacquisition.time + ' s'],
      ['Uncertainty just before fix', reacquisition.priorSigma.toFixed(3) + ' m'],
      ['Uncertainty after fix', reacquisition.fusedSigma.toFixed(3) + ' m'],
      ['Odometry-only uncertainty at 20 s', trace.at(-1).odometrySigma.toFixed(3) + ' m'],
    ]} />
    <TracePlot label="Position standard deviation with periodic fixes and odometry alone" xLabel="Time (s)"
      yLabel="Standard deviation (m)" xDomain={[0, 20]} xTicks={[0, 5, 10, 15, 20]} marker={reacquisition.time}
      yDomain={[0, yMax]} yTicks={[0, yMax / 2, yMax]}
      series={[
        { label: 'Odometry and available fixes', points: trace.flatMap(row => row.fixed
          ? [[row.time, row.priorSigma], [row.time, row.fusedSigma]] : [[row.time, row.fusedSigma]]) },
        { label: 'Odometry only', points: trace.map(row => [row.time, row.odometrySigma]) },
      ]} />
    <p className="lab-caption">The scalar predictor starts with 0.5 m standard deviation and adds independent displacement variance each second. Fixes occur every 2 s except during the outage beginning at 4 s. The marker shows the first returning fix. Observations have zero innovation in this illustration, so only uncertainty is plotted.</p>
  </div>;
}
