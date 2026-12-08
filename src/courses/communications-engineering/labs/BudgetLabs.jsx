import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { SelectControl, Trace } from './LabControls.jsx';
import { linkBudget, rateBounds } from './budget-models.js';

const db = (value) => value.toFixed(2) + ' dB';
const dbm = (value) => value.toFixed(2) + ' dBm';
const khz = (value) => value + ' kHz';

export function LinkBudgetLab() {
  const [distanceKm, setDistanceKm] = useState(1);
  const [excessLossDb, setExcessLossDb] = useState(20);
  const [bandwidthKHz, setBandwidthKHz] = useState(12.5);
  const { pathLossDb, receivedDbm, noiseDbm, sensitivityDbm, marginDb } = linkBudget({ distanceKm, excessLossDb, bandwidthKHz });
  const powers = Array.from({ length: 40 }, (_, index) => {
    const distance = 0.25 + 3.75 * index / 39;
    return [distance, linkBudget({ distanceKm: distance, excessLossDb, bandwidthKHz }).receivedDbm];
  });

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Path length" min={0.25} max={4} step={0.25} value={distanceKm} format={value => value + ' km'} onChange={setDistanceKm} />
      <Slider name="Excess loss" min={0} max={40} value={excessLossDb} format={db} onChange={setExcessLossDb} />
      <Slider name="Noise bandwidth" min={5} max={50} step={0.5} value={bandwidthKHz} format={khz} onChange={setBandwidthKHz} />
    </div>
    <div aria-live="polite">
      <Metrics items={[
        ['Free-space loss', db(pathLossDb)], ['Received power', dbm(receivedDbm)],
        ['Receiver noise', dbm(noiseDbm)], ['Sensitivity', dbm(sensitivityDbm)], ['Link margin', db(marginDb)],
      ]} />
    </div>
    <Legend items={[[ 'Received power', color.teal ], [ 'Sensitivity (dashed)', color.amber ]]} />
    <Axes responsive label="Receive power and sensitivity versus path length" xLabel="Path (km)" yLabel="Power (dBm)"
      xDomain={[0, 4]} yDomain={[-150, -70]} xTicks={[0, 1, 2, 3, 4]} yTicks={[-150, -130, -110, -90, -70]}>
      {(x, y) => <>
        <Trace points={powers} x={x} y={y} tone={color.teal} />
        <Trace points={[[0, sensitivityDbm], [4, sensitivityDbm]]} x={x} y={y} tone={color.amber} dashed />
        <circle cx={x(distanceKm)} cy={y(receivedDbm)} r="4" fill={color.teal} />
      </>}
    </Axes>
    <p className="lab-caption">The marker is the selected path and the dashed line is the receiver threshold. The model assumes a 915 MHz carrier, 0 dBm transmit power, 0 dBi antennas, a 290 K reference source, 6 dB noise figure and 6 dB required signal-to-noise ratio. Excess loss is a chosen allowance. Obstruction variability and interference are outside the calculation.</p>
  </div>;
}

export function BandwidthLab() {
  const [bandwidthKHz, setBandwidthKHz] = useState(12.5);
  const [snrDb, setSnrDb] = useState(6);
  const [levels, setLevels] = useState(2);
  const { nyquistKbps, capacityKbps } = rateBounds({ bandwidthKHz, snrDb, levels });
  const atEdge = rateBounds({ bandwidthKHz: 50, snrDb, levels });
  const step = Math.ceil(Math.max(atEdge.nyquistKbps, atEdge.capacityKbps) / 80) * 20;
  const ticks = [0, step, 2 * step, 3 * step, 4 * step];

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Channel bandwidth" min={0.5} max={50} step={0.5} value={bandwidthKHz} format={khz} onChange={setBandwidthKHz} />
      <Slider name="In-band signal-to-noise ratio" min={-6} max={18} value={snrDb} format={db} onChange={setSnrDb} />
      <SelectControl label="Real signalling levels" value={levels} options={[[2, '2 levels'], [4, '4 levels'], [8, '8 levels']]}
        onChange={value => setLevels(Number(value))} />
    </div>
    <div aria-live="polite">
      <Metrics items={[
        ['Noiseless Nyquist bound', nyquistKbps.toFixed(2) + ' kbit/s'],
        ['Shannon capacity', capacityKbps.toFixed(2) + ' kbit/s'],
      ]} />
    </div>
    <Legend items={[[ 'Nyquist (dashed)', color.teal ], [ 'Shannon', color.amber ]]} />
    <Axes responsive label="Two rate bounds versus bandwidth" xLabel="Bandwidth (kHz)" yLabel="Rate (kbit/s)"
      xDomain={[0, 50]} yDomain={[0, ticks[4]]} xTicks={[0, 10, 20, 30, 40, 50]} compactXTicks={[0, 10, 25, 40, 50]} yTicks={ticks}>
      {(x, y, top, bottom) => <>
        <line x1={x(bandwidthKHz)} x2={x(bandwidthKHz)} y1={top} y2={bottom} stroke={color.muted} strokeDasharray="3 5" />
        <Trace points={[[0, 0], [50, atEdge.nyquistKbps]]} x={x} y={y} tone={color.teal} dashed />
        <Trace points={[[0, 0], [50, atEdge.capacityKbps]]} x={x} y={y} tone={color.amber} />
        <circle cx={x(bandwidthKHz)} cy={y(capacityKbps)} r="4" fill={color.amber} />
        <rect x={x(bandwidthKHz) - 3} y={y(nyquistKbps) - 3} width="6" height="6" fill="none" stroke={color.teal} />
      </>}
    </Axes>
    <p className="lab-caption">Nyquist assumes ideal noiseless real low-pass signalling at the selected number of levels. Shannon assumes white Gaussian noise, fixed in-band signal-to-noise ratio across the sweep and ideal long-block coding. The two curves answer different model questions.</p>
  </div>;
}
