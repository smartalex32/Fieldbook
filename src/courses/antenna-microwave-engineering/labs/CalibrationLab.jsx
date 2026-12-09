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
  const lossText = value => Number.isFinite(value) ? fixed(value, 2) + ' dB' : 'unbounded';
  const correctedPeak = Math.max(...model.rows.map(row => row.correctedDb));
  const correctedPeakIndex = model.rows.findIndex(row => row.correctedDb === correctedPeak);

  return <div className="extra-lab antenna-lab">
    <div className="lab-controls">
      <Slider name="True device return loss" min={10} max={40} step={1} value={device} format={v => v + ' dB'} onChange={setDevice} />
      <Slider name="Test-set directivity" min={-45} max={-15} step={1} value={directivity} format={v => v + ' dB'} onChange={setDirectivity} />
      <Slider name="Test-set source match" min={-40} max={-10} step={1} value={sourceMatch} format={v => v + ' dB'} onChange={setSourceMatch} />
      <SelectControl label="Calibration load standard" value={load} onChange={setLoad} options={loadOptions} />
    </div>
    <Metrics items={[
      ['Raw readings vary by', lossText(model.rawSpanDb)],
      ['Corrected readings vary by', model.correctedSpanDb < 0.005 ? '< 0.01 dB' : lossText(model.correctedSpanDb)],
      ['Return loss with fixed leakage only', fixed(bound.lowDb, 2) + ' to ' + (Number.isFinite(bound.highDb) ? lossText(bound.highDb) : 'no finite upper bound')],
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
    <p className="lab-caption">The bound sweeps the relative phase of the device reflection and the fixed-magnitude directivity leakage. Equal magnitudes can cancel exactly. The raw trace includes source match and reflection tracking as well. The standards use an ideal short and open and the selected load. An unmodelled load reflection leaves residual error after correction.</p>
    <p className="lab-caption">The plot clips at {low} and {high} dB. The highest sampled corrected return loss is {lossText(correctedPeak)}. The table gives unclipped readings.</p>
    <DataDisclosure caption="Unclipped return loss every 45 degrees of device phase" columns={['Phase (°)', 'True (dB)', 'Raw (dB)', 'Corrected (dB)']}
      rows={model.rows.filter((_, i) => i % 9 === 0 || i === correctedPeakIndex).map(row =>
        [fixed(row.phaseDeg, 0), ...[row.trueDb, row.rawDb, row.correctedDb].map(value => Number.isFinite(value) ? fixed(value, 2) : 'Unbounded')])} />
  </div>;
}
