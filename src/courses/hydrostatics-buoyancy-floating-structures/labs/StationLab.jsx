import React, { useState } from 'react';
import { integrateStations, pontoon, stationsDefaults } from './models.js';
import {
  Controls, Curve, ExactValues, fixed, HydroLab, ink, Label, Limits, Metrics, Plot, PlotStage, Scope, Schematic, Slider, Takeaway, unit,
} from './views.jsx';

/** Waterplane in plan. Solid: exact quadratic outline. Dashed: straight chords the trapezoid rule assumes. */
function HullPlan({ result, taper }) {
  const { length, beam } = pontoon;
  const scale = 46;
  const px = x => 170 + x * scale;
  const half = x => (beam - taper * (2 * x / length) ** 2) / 2;
  const exact = Array.from({ length: 49 }, (_, i) => -length / 2 + length * i / 48);
  const outline = [...exact.map(x => [px(x), 100 - half(x) * scale]), ...exact.toReversed().map(x => [px(x), 100 + half(x) * scale])];
  const chords = [...result.stations.map(({ x }) => [px(x), 100 - half(x) * scale]),
    ...result.stations.toReversed().map(({ x }) => [px(x), 100 + half(x) * scale])];
  const join = points => points.map(point => point.join(',')).join(' ');
  return <Schematic label={'Plan view of the waterplane with ' + result.stations.length + ' stations, the exact curved outline and the straight trapezoid chords'}>
    <polygon points={join(outline)} fill={ink.water} fillOpacity=".16" stroke={ink.hull} strokeWidth="2" />
    <polygon points={join(chords)} fill="none" stroke={ink.model} strokeWidth="2" strokeDasharray="6 4" />
    <path d="M24 100H316" stroke={ink.hull} strokeDasharray="2 4" />
    {result.stations.map(({ x }, index) => <g key={x}>
      <path d={'M' + px(x) + ' ' + (100 - half(x) * scale) + 'V' + (100 + half(x) * scale)} stroke={ink.exact} strokeWidth="2" />
      {result.stations.length <= 9 && <Label x={px(x)} y="190" textAnchor="middle" style={{ fontSize: 13 }}>{fixed(x, 1)}</Label>}
    </g>)}
    <Label x="170" y="22" textAnchor="middle">Waterplane plan · 6 m long</Label>
    <Label x="170" y="211" textAnchor="middle" style={{ fontSize: 13 }}>Station from midlength (m)</Label>
  </Schematic>;
}

function StationAreas({ result }) {
  return <Plot label="Sampled exact section areas and their trapezoid segments" xLabel="Station from midlength (m)" yLabel="Section area (m²)"
    xDomain={[-3, 3]} yDomain={[0, 3]} xTicks={[-3, -2, -1, 0, 1, 2, 3]} compactXTicks={[-3, 0, 3]} yTicks={[0, 1, 2, 3]}>
    {(x, y) => <>
      <Curve points={result.stations.map(point => [point.x, point.area])} x={x} y={y} stroke={ink.model} dash="6 4" />
      {result.stations.map(station => (
        <rect key={station.x} x={x(station.x) - 4} y={y(station.area) - 4} width="8" height="8" fill={ink.exact} stroke="var(--plot)" />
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
  return <HydroLab>
    <Scope><strong>Synthetic geometry.</strong> An upright 6 m survey hull with vertical sides and quadratic width. Compare station sums with the closed-form volume.</Scope>
    <div className="hydro-visuals">
      <PlotStage formula="Width along the hull" status={(intervals + 1) + ' STATIONS'}>
        <HullPlan result={result} taper={taper} />
      </PlotStage>
      <PlotStage formula="Wet area at each cut" status={'EXACT ' + fixed(result.analytical, 3) + ' m³'}>
        <StationAreas result={result} />
      </PlotStage>
    </div>
    {percent !== null && <PlotStage formula="Error as a share of exact volume" status={'SHORT BY ' + fixed(percent, 2) + '%'} tone="primary">
      <ErrorPlot settings={settings} selected={percent} />
    </PlotStage>}
    <Controls>
      <Slider name="Station intervals" value={intervals} onChange={setIntervals} min={2} max={24} step={2} format={unit('intervals', 0)} />
      <Slider name="End narrowing" value={taper} onChange={setTaper} min={0} max={1} step={0.05} format={unit('m')} />
      <Slider name="Upright draft" value={draft} onChange={setDraft} min={0} max={1} step={0.05} format={unit('m')} />
    </Controls>
    <Metrics items={[
      ['Exact volume', volume(result.analytical)],
      ['Trapezoid estimate', volume(result.trapezoid)],
      ['Absolute gap', unit('m³', 5)(Math.abs(result.analytical - result.trapezoid))],
      ['Simpson estimate', volume(result.simpson)],
      ['Trapezoid underestimate', percent === null ? 'No relative error at zero volume' : fixed(percent, 4) + '%'],
      ['Buoyancy centre above keel', draft === 0 ? 'No displaced volume' : fixed(draft / 2, 3) + ' m'],
    ]} />
    <Takeaway>{draft === 0 ? 'No section is wet. A zero volume has no centre and no percentage error.' : taper === 0 ? 'All sections have the same area. Both rules give the exact rectangular volume.' : 'The straight joins miss part of the curved outline. Double the number of intervals to cut this error to one quarter. Simpson’s rule fits the quadratic exactly even with two intervals.'}</Takeaway>
    <Limits>In the plan, the dashed outline joins station widths with straight chords. Squares are exact section areas for the stated hull. Dashed segments join those samples as trapezoids. On the error plot the dashed curve and dot show trapezoid error and its selected value. The solid line marks zero error, also the Simpson result for this profile. A real hull needs geometry sampled closely enough to capture changes between stations.</Limits>
    <ExactValues title="Inspect the station samples" columns={['Station', 'Position from midlength (m)', 'Wet area (m²)']}
      rows={result.stations.map((point, index) => [index + 1, fixed(point.x, 3), fixed(point.area, 5)])} />
    <ExactValues title="Inspect the volume comparison" columns={['Method', 'Volume (m³)', 'Signed difference (m³)']} rows={[
      ['Analytical', fixed(result.analytical, 5), '—'],
      ['Trapezoid', fixed(result.trapezoid, 5), fixed(result.trapezoid - result.analytical, 5)],
      ['Simpson', fixed(result.simpson, 5), fixed(result.simpson - result.analytical, 5)],
    ]} />
  </HydroLab>;
}
