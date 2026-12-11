import React, { useState } from 'react';
import { integrateStations, stationsDefaults } from './models.js';
import { Curve, ExactValues, fixed, ink, Limits, Metrics, Plot, Scope, Slider, unit } from './views.jsx';

function StationAreas({ result }) {
  return <Plot label="Sampled exact section areas and their trapezoid segments" xLabel="Station from midlength (m)" yLabel="Section area (m²)"
    xDomain={[-3, 3]} yDomain={[0, 3]} xTicks={[-3, -2, -1, 0, 1, 2, 3]} compactXTicks={[-3, 0, 3]} yTicks={[0, 1, 2, 3]}>
    {(x, y) => <>
      <Curve points={result.stations.map(point => [point.x, point.area])} x={x} y={y} stroke={ink.model} dash="6 4" />
      {result.stations.map(station => (
        <rect key={station.x} x={x(station.x) - 3} y={y(station.area) - 3} width="6" height="6" fill={ink.exact} stroke="var(--plot)" />
      ))}
    </>}
  </Plot>;
}

function ErrorPlot({ settings, selected }) {
  const errors = Array.from({ length: 12 }, (_, i) => {
    const intervals = (i + 1) * 2;
    const run = integrateStations({ ...settings, intervals });
    return [intervals, (run.analytical - run.trapezoid) / run.analytical * 100];
  });
  return <Plot label="Trapezoid percentage underestimate compared with the zero-error baseline"
    xLabel="Station intervals" yLabel="Volume underestimate (%)" xDomain={[2, 24]} yDomain={[-0.5, 7]}
    xTicks={[2, 4, 8, 12, 16, 20, 24]} compactXTicks={[2, 8, 16, 24]} yTicks={[0, 2, 4, 6]}>
    {(x, y) => <>
      <Curve points={[[2, 0], [24, 0]]} x={x} y={y} stroke={ink.exact} />
      <Curve points={errors} x={x} y={y} stroke={ink.model} dash="6 4" />
      <circle cx={x(settings.intervals)} cy={y(selected)} r="4" fill={ink.model} stroke="var(--plot)" />
    </>}
  </Plot>;
}

export default function StationLab() {
  const [intervals, setIntervals] = useState(stationsDefaults.intervals);
  const [taper, setTaper] = useState(stationsDefaults.taper);
  const [draft, setDraft] = useState(stationsDefaults.draft);
  const settings = { intervals, taper, draft };
  const result = integrateStations(settings);
  const percent = result.analytical > 0 ? (result.analytical - result.trapezoid) / result.analytical * 100 : null;
  const volume = unit('m³', 4);
  return <div className="extra-lab hydro-lab">
    <Scope><strong>Synthetic geometry.</strong> An upright 6 m survey hull with vertical sides and quadratic width. Compare station sums with the closed-form volume.</Scope>
    <div className="lab-controls">
      <Slider name="Station intervals" value={intervals} onChange={setIntervals} min={2} max={24} step={2} format={unit('intervals', 0)} />
      <Slider name="End narrowing" value={taper} onChange={setTaper} min={0} max={1} step={0.05} format={unit('m')} />
      <Slider name="Upright draft" value={draft} onChange={setDraft} min={0} max={1} step={0.05} format={unit('m')} />
    </div>
    <div className="hydro-visuals">
      <StationAreas result={result} />
      {percent !== null && <ErrorPlot settings={settings} selected={percent} />}
    </div>
    <Metrics items={[
      ['Exact volume', volume(result.analytical)],
      ['Trapezoid estimate', volume(result.trapezoid)],
      ['Simpson estimate', volume(result.simpson)],
      ['Trapezoid underestimate', percent === null ? 'No relative error at zero volume' : fixed(percent, 4) + '%'],
      ['Buoyancy centre above keel', draft === 0 ? 'No displaced volume' : fixed(draft / 2, 3) + ' m'],
    ]} />
    <Limits>Squares are exact section areas for the stated hull. Dashed segments join those samples as trapezoids. On the error plot the dashed curve and dot show trapezoid error and its selected value. The solid line marks zero error, also the Simpson result for this profile. A real hull needs geometry sampled closely enough to capture changes between stations.</Limits>
    <ExactValues title="Inspect the station samples" columns={['Station', 'Position from midlength (m)', 'Wet area (m²)']}
      rows={result.stations.map((point, index) => [index + 1, fixed(point.x, 3), fixed(point.area, 5)])} />
    <ExactValues title="Inspect the volume comparison" columns={['Method', 'Volume (m³)', 'Signed difference (m³)']} rows={[
      ['Analytical', fixed(result.analytical, 5), '—'],
      ['Trapezoid', fixed(result.trapezoid, 5), fixed(result.trapezoid - result.analytical, 5)],
      ['Simpson', fixed(result.simpson, 5), fixed(result.simpson - result.analytical, 5)],
    ]} />
  </div>;
}
