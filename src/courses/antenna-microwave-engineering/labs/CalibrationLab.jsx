import React, { useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { calibrationSweep, directivityBound } from './calibration-models.js';
import { DataDisclosure, Line, SelectControl, fixed } from './plots.jsx';

const loadOptions = [['ideal', 'Ideal 0 reflection load'], ['30', 'Load with 30 dB return loss'], ['40', 'Load with 40 dB return loss'], ['50', 'Load with 50 dB return loss']];

export default function CalibrationLab({ initialDevice = 20, initialDirectivity = -30, initialSourceMatch = -20 }) {
  const [device, setDevice] = useState(initialDevice);
  const [directivity, setDirectivity] = useState(initialDirectivity);
  const [sourceMatch, setSourceMatch] = useState(initialSourceMatch);
  const [load, setLoad] = useState('ideal');
  const model = useMemo(() => calibrationSweep({
    deviceReturnLossDb: device, directivityDb: directivity, sourceMatchDb: sourceMatch,
    loadReturnLossDb: load === 'ideal' ? Infinity : Number(load),
  }), [device, directivity, sourceMatch, load]);
  const bound = directivityBound(device, directivity);
  const centre = Math.round(device / 4) * 4;
  const low = Math.max(0, centre - 16);
  const high = low + 32;
  const ticks = [low, low + 8, low + 16, low + 24, high];
  const clip = value => Math.min(high, Math.max(low, value));
  const series = key => model.rows.map(row => [row.phaseDeg, clip(row[key])]);

  return <div className="extra-lab antenna-lab">
    <div className="lab-controls">
      <Slider name="True device return loss" min={10} max={40} step={1} value={device} format={v => v + ' dB'} onChange={setDevice} />
      <Slider name="Test-set directivity" min={-45} max={-15} step={1} value={directivity} format={v => v + ' dB'} onChange={setDirectivity} />
      <Slider name="Test-set source match" min={-40} max={-10} step={1} value={sourceMatch} format={v => v + ' dB'} onChange={setSourceMatch} />
      <SelectControl label="Calibration load standard" value={load} onChange={setLoad} options={loadOptions} />
    </div>
    <Metrics items={[
      ['Raw readings vary by', fixed(model.rawSpanDb, 2) + ' dB'],
      ['Corrected readings vary by', model.correctedSpanDb < 0.005 ? '< 0.01 dB' : fixed(model.correctedSpanDb, 2) + ' dB'],
      ['Directivity bound on return loss', fixed(bound.lowDb, 1) + ' to ' + (Number.isFinite(bound.highDb) ? fixed(bound.highDb, 1) + ' dB' : 'no finite upper bound')],
    ]} />
    <Legend items={[['True return loss (dotted)', color.muted], ['Raw reading (dashed)', color.amber], ['After one-port correction (solid)', color.lime]]} />
    <Axes responsive label="Measured return loss in decibels against the phase of the device reflection, before and after correction"
      xLabel="Phase of the device reflection (degrees)" yLabel="Return loss (dB)" xDomain={[0, 360]} yDomain={[low, high]}
      xTicks={[0, 90, 180, 270, 360]} compactXTicks={[0, 180, 360]} yTicks={ticks}>
      {(x, y) => <>
        <Line points={series('trueDb')} map={([a, v]) => [x(a), y(v)]} tone={color.muted} dash="2 3" width={1.6} />
        <Line points={series('rawDb')} map={([a, v]) => [x(a), y(v)]} tone={color.amber} dash="6 4" />
        <Line points={series('correctedDb')} map={([a, v]) => [x(a), y(v)]} tone={color.lime} width={2.4} />
      </>}
    </Axes>
    <p className="lab-caption">A one-port error model with three terms: directivity, source match and reflection tracking. The short and open are ideal and the load has the reflection chosen above.
      After the three standards are measured, the error terms are solved and removed. A calibration load with unmodelled reflection leaves residual error. Its reflection is one contributor to residual directivity.</p>
    <DataDisclosure caption="Return loss every 45 degrees of device phase" columns={['Phase (°)', 'True (dB)', 'Raw (dB)', 'Corrected (dB)']}
      rows={model.rows.filter((_, i) => i % 9 === 0).map(row => [fixed(row.phaseDeg, 0), fixed(row.trueDb, 2), fixed(row.rawDb, 2), fixed(row.correctedDb, 2)])} />
  </div>;
}
