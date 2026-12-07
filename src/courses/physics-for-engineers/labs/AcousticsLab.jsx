import React, { useState } from 'react';
import { color, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import LabPlot, { sampleCurve } from './LabPlot.jsx';
import { soundAt } from './models.js';

export default function AcousticsLab() {
  const [distance, setDistance] = useState(8);
  const [pathLoss, setPathLoss] = useState(0.10);
  const [speed, setSpeed] = useState(0);
  const result = soundAt(distance, pathLoss, speed);
  return <div className="extra-lab">
    <Slider name="Listener distance" value={distance} min={4} max={20} onChange={setDistance} format={value => `${value} m`} />
    <Slider name="Extra path loss" value={pathLoss} min={0} max={0.5} step={0.01}
      onChange={setPathLoss} format={value => `${value.toFixed(2)} dB/m`} />
    <Slider name="Source speed toward listener" value={speed} min={-25} max={25} onChange={setSpeed}
      format={value => `${value} m/s`} />
    <LabPlot label="Sound level change with distance, relative to four metres" xLabel="Distance (m)" yLabel="Level change (dB)"
      xTicks={[4, 8, 12, 16, 20]} yTicks={[-25, -20, -15, -10, -5, 0]}
      series={[
        { data: sampleCurve(4, 20, metres => soundAt(metres, 0, 0).levelChange), tone: color.muted, name: 'Spreading only', dash: '5 4' },
        { data: sampleCurve(4, 20, metres => soundAt(metres, pathLoss, speed).levelChange), tone: color.lime, name: 'With extra path loss' },
      ]}
      points={[[distance, result.levelChange, color.amber]]} />
    <Metrics items={[
      ['Level change from 4 m', `${result.levelChange.toFixed(2)} dB`],
      ['Received frequency', `${result.frequency.toFixed(1)} Hz`],
    ]} />
    <p className="lab-caption">A 500 Hz point source and a stationary listener, with still-air sound speed 340 m/s. The level estimate adds synthetic loss per metre to free-field spreading. Actual air absorption depends on frequency and atmospheric conditions.</p>
  </div>;
}
