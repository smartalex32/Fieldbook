import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { linkBudget } from './models.js';

const formatDb = value => value.toFixed(2) + ' dB';
const formatDbm = value => value.toFixed(2) + ' dBm';

export default function LinkLab() {
  const [frequency, setFrequency] = useState(2.4);
  const [distance, setDistance] = useState(1);
  const [bandwidth, setBandwidth] = useState(1);
  const [loss, setLoss] = useState(3);

  const model = {
    frequencyHz: frequency * 1e9,
    distanceM: distance * 1000,
    bandwidthHz: bandwidth * 1e6,
    extraLossDb: loss,
  };
  const result = linkBudget(model);
  const distances = Array.from({ length: 61 }, (_, index) => 0.25 + 3.75 * index / 60);
  const points = distances.map(km => linkBudget({ ...model, distanceM: km * 1000 }).receiveDbm);
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Frequency (GHz)" min={0.6} max={6} step={0.1} value={frequency} onChange={setFrequency} />
      <Slider name="Distance (km)" min={0.25} max={4} step={0.25} value={distance} onChange={setDistance} />
      <Slider name="Noise bandwidth (MHz)" min={0.25} max={5} step={0.25} value={bandwidth} onChange={setBandwidth} />
      <Slider name="Additional loss (dB)" min={0} max={30} value={loss} onChange={setLoss} />
    </div>
    <Axes square label="Receiver input level versus distance with horizontal sensitivity threshold"
      xLabel="Distance (km)" yLabel="Receiver input level (dBm)" xDomain={[0.25, 4]} yDomain={[-125, -40]}
      xTicks={[0.25, 1, 2, 3, 4]} yTicks={[-120, -100, -80, -60, -40]}>
      {(x, y) => <>
        <polyline fill="none" stroke={color.lime} strokeWidth="2.5"
          points={distances.map((km, index) => x(km) + ',' + y(points[index])).join(' ')} />
        <line x1={x(0.25)} x2={x(4)} y1={y(result.sensitivityDbm)} y2={y(result.sensitivityDbm)}
          stroke={color.teal} strokeDasharray="6 4" strokeWidth="2" />
        <circle cx={x(distance)} cy={y(result.receiveDbm)} r="4.5" fill={color.lime} />
      </>}
    </Axes>
    <Legend items={[['Receiver input', color.lime], ['Sensitivity (dashed)', color.teal]]} />
    <Metrics items={[
      ['Free-space loss', formatDb(result.pathLossDb)],
      ['Receiver input', formatDbm(result.receiveDbm)],
      ['Input-referred noise', formatDbm(result.noiseDbm)],
      ['Sensitivity', formatDbm(result.sensitivityDbm)],
      ['Link margin', formatDb(result.marginDb)],
    ]} />
    <p className="lab-caption">Far-field free-space baseline with matched, co-polarised antennas and fixed gains of 6 dBi each. The transmitter supplies 20 dBm. The noise-limited receiver assumes a 290 K source, 5 dB noise figure and 13 dB required signal-to-noise ratio. Additional loss is an input to the scenario. The model omits interference and time-varying fading.</p>
  </div>;
}
