import React, { useState } from 'react';
import { integrateStations, pontoon, stationsDefaults } from './models.js';
import {
  Controls, Curve, ExactValues, fixed, HydroLab, ink, Label, Legend, Limits, Metrics, Plot, PlotStage, Scope, Schematic, Slider, Takeaway, unit,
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

function StationAreas({ result, settings }) {
  const exact = integrateStations({ ...settings, intervals: 96 }).stations.map(p => [p.x,p.area]);
  return <Plot label="Sampled exact section areas and their trapezoid segments" xLabel="Station from midlength (m)" yLabel="Section area (m²)"
    xDomain={[-3, 3]} yDomain={[0, 3]} xTicks={[-3, -2, -1, 0, 1, 2, 3]} compactXTicks={[-3, 0, 3]} yTicks={[0, 1, 2, 3]}>
    {(x, y) => <>
      <polygon points={[...exact,...result.stations.toReversed().map(p => [p.x,p.area])].map(([a,b]) => x(a)+','+y(b)).join(' ')}
        fill={ink.limit} fillOpacity=".3"/>
      <Curve points={exact} x={x} y={y} stroke={ink.exact}/>
      <Curve points={result.stations.map(point => [point.x, point.area])} x={x} y={y} stroke={ink.model} dash="6 4" />
      {result.stations.map(station => (
        <rect key={station.x} x={x(station.x) - 4} y={y(station.area) - 4} width="8" height="8" fill={ink.exact} stroke="var(--plot)" />
      ))}
    </>}
  </Plot>;
}

function GapPlot({ settings }) {
  const gaps = Array.from({ length: 12 }, (_, i) => {
    const intervals = (i+1)*2;
    const run = integrateStations({ ...settings, intervals });
    return [intervals, Math.abs(run.analytical-run.trapezoid)];
  });
  return <Plot label="Absolute volume gap against the 0.01 cubic metre target, enlarged near zero"
    xLabel="Intervals" yLabel="Gap (m³)" xDomain={[2,24]} yDomain={[0,.04]}
    xTicks={[2,4,8,12,16,20,24]} compactXTicks={[2,8,16,24]} yTicks={[0,.01,.02,.03,.04]}>
    {(x,y) => <>
      <Curve points={[[2,.01],[24,.01]]} x={x} y={y} stroke={ink.limit} dash="8 3 2 3"/>
      {gaps.map(([n,gap]) => <g key={n}>
        {gap > .04 ? <path d={'M'+x(n)+' '+y(.04)+'l-4 7h8Z'} fill={ink.model}/> :
          <circle cx={x(n)} cy={y(gap)} r="3" fill={ink.model}/>}
        {settings.intervals === n && <circle cx={x(n)} cy={y(Math.min(.04,gap))} r="6" fill="none" stroke={ink.text} strokeWidth="2"/>}
      </g>)}
    </>}
  </Plot>;
}

export default function StationLab({ mode = 'area' }) {
  const verify = mode === 'verify';
  const [intervals, setIntervals] = useState(stationsDefaults.intervals);
  const [taper, setTaper] = useState(stationsDefaults.taper);
  const [draft, setDraft] = useState(stationsDefaults.draft);
  const settings = { intervals, taper, draft };
  const result = integrateStations(settings);
  const percent = result.analytical > 0 ? (result.analytical - result.trapezoid) / result.analytical * 100 : null;
  const gap = Math.abs(result.analytical - result.trapezoid);
  const volume = unit('m³', 4);
  return <HydroLab>
    <Scope><strong>Synthetic geometry.</strong> An upright 6 m survey hull with vertical sides and quadratic width. Compare station sums with the closed-form volume.</Scope>
    <div className="hydro-visuals">
      <PlotStage formula="Width along the hull" status={(intervals + 1) + ' STATIONS'}>
        <HullPlan result={result} taper={taper} />
      </PlotStage>
      <PlotStage formula="Wet area at each cut" status={'EXACT ' + fixed(result.analytical, 3) + ' m³'}>
        <StationAreas result={result} settings={settings}/>
        <Legend items={[['Exact area',ink.exact],['Straight joins',ink.model,'dashed'],['Samples',ink.exact,'square'],['Missed area',ink.limit,'band']]}/>
      </PlotStage>
    </div>
    {verify && <PlotStage formula="Gap near the 0.01 m³ target" status={fixed(gap,5)+' m³'}>
      <GapPlot settings={settings}/>
      <Legend items={[['Gap',ink.model,'dot'],['Above 0.04 m³',ink.model,'triangle'],['Selected',ink.text,'open'],['Target',ink.limit,'dashdot']]}/>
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
    <Takeaway>{draft === 0 ? 'No section is wet. A zero volume has no centre and no percentage error.' : taper === 0 ? 'All sections have the same area. Both rules give the exact rectangular volume.' : verify ? (gap < .01 ? 'The gap is below the target. Check the previous interval count to see whether this is the first.' : 'The straight joins still miss at least 0.01 m³. Add more intervals to follow the curve more closely.') : 'The straight joins miss part of the curved outline. Double the number of intervals to cut this error to one quarter. Simpson’s rule fits the quadratic exactly even with two intervals.'}</Takeaway>
    <Limits>In the plan, the dashed outline joins station widths with straight chords. The shading between section areas and straight joins shows the volume missed by the trapezoids. A real hull needs geometry sampled closely enough to capture changes between stations.</Limits>
    <ExactValues title="Inspect the station samples" columns={['Station', 'Position from midlength (m)', 'Wet area (m²)']}
      rows={result.stations.map((point, index) => [index + 1, fixed(point.x, 3), fixed(point.area, 5)])} />
    <ExactValues title="Inspect the volume comparison" columns={['Method', 'Volume (m³)', 'Signed difference (m³)']} rows={[
      ['Analytical', fixed(result.analytical, 5), '—'],
      ['Trapezoid', fixed(result.trapezoid, 5), fixed(result.trapezoid - result.analytical, 5)],
      ['Simpson', fixed(result.simpson, 5), fixed(result.simpson - result.analytical, 5)],
    ]} />
  </HydroLab>;
}
