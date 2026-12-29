import React, { useState } from 'react';
import { freshwater, instrument, instrumentDefaults, layeredInstrument } from './models.js';
import {
  Arrow, Controls, Curve, ExactValues, fixed, HydroLab, ink, Label, Limits, Metrics, PlaybackBar, Plot, PlotStage, Scope, Schematic, Slider, Takeaway, unit, useSweep,
} from './views.jsx';

const maxPressure = 9.81 * (1000 * 3 + 1040 * 1.5);

function LayerSection({ offset, result, lowerDensity }) {
  const surface = 33;
  const bottom = 181;
  const y = depth => surface + 31 * depth;
  const boundary = y(instrument.interfaceDepth);
  const midpoint = instrument.interfaceDepth + offset;
  const top = y(midpoint - instrument.height / 2);
  const b = y(midpoint + result.buoyancyOffset);
  return <Schematic label="Fully submerged upright instrument with the water layer boundary and buoyancy and weight arrows">
    <rect x="18" y={surface} width="304" height={boundary - surface} fill={ink.water} fillOpacity=".10" />
    <rect x="18" y={boundary} width="304" height={bottom - boundary} fill={ink.water} fillOpacity=".22" />
    <line x1="18" x2="322" y1={surface} y2={surface} stroke={ink.water} strokeWidth="2" />
    <line x1="18" x2="322" y1={boundary} y2={boundary} stroke={ink.water} strokeWidth="2" strokeDasharray="6 4" />
    <rect x="180" y={top} width="22" height={31 * instrument.height} fill="var(--surface)" stroke={ink.hull} strokeWidth="2" rx="3" />
    {[[top, result.topPressure, 1], [top + 31 * instrument.height, result.bottomPressure, -1]].map(([edge, pressure, sign]) => {
      const length = 34 * pressure / maxPressure;
      return <g key={sign}>
        {[184, 191, 198].map(x => <Arrow key={x} from={[x, edge - sign * (length + 2)]} to={[x, edge - sign * 2]} tone={ink.pressure} width={1.4} head={4} />)}
      </g>;
    })}
    <Label x="238" y={top - 8} style={{ fontSize: 13 }}>{fixed(result.topPressure / 1000, 1) + ' kPa'}</Label>
    <Label x="238" y={top + 31 * instrument.height + 18} style={{ fontSize: 13 }}>{fixed(result.bottomPressure / 1000, 1) + ' kPa'}</Label>
    <Arrow from={[191, b]} to={[191, b - 25]} tone={ink.water} />
    <Arrow from={[191, y(midpoint)]} to={[191, y(midpoint) + 25]} tone={ink.model} />
    <Label x="177" y={b - 13} textAnchor="end">F<tspan baselineShift="sub">B</tspan></Label>
    <Label x="207" y={y(midpoint) + 19}>W</Label>
    <Label x="18" y="25">Free surface</Label>
    <Label x="23" y={boundary - 10}>{'Upper ' + freshwater + ' kg/m³'}</Label>
    <Label x="23" y={boundary + 25}>{'Lower ' + lowerDensity + ' kg/m³'}</Label>
  </Schematic>;
}

export default function InstrumentLab() {
  const [offset, setOffset] = useState(instrumentDefaults.offset);
  const [mass, setMass] = useState(instrumentDefaults.mass);
  const [lowerDensity, setDensity] = useState(instrumentDefaults.lowerDensity);
  const settings = { offset, mass, lowerDensity };
  const result = layeredInstrument(settings);
  const points = [-1, -0.5, 0.5, 1].map(centre =>
    [centre, layeredInstrument({ ...settings, offset: centre }).netUp]);
  const forceMax = 60 // from −5 kg to +6 kg of excess displaced mass
  const sweep = useSweep({ value: offset, onChange: setOffset, min: -1, max: 1, rate: 0.3, round: v => Math.round(v * 20) / 20 });
  const neutral = Math.abs(result.netUp) < 1e-9;
  return <HydroLab>
    <Scope><strong>Synthetic inputs.</strong> Rigid 1 m instrument with a 0.10 m² section. A two-layer static calculation tracks buoyant force while the instrument is held upright.</Scope>
    <div className="hydro-visuals">
      <PlotStage formula="Upward push and weight" status={neutral ? 'NEUTRAL' : result.netUp > 0 ? 'TENDS TO RISE' : 'TENDS TO SINK'}
        tone={neutral ? 'success' : result.netUp > 0 ? 'primary' : 'signal'}>
        <LayerSection offset={offset} lowerDensity={lowerDensity} result={result} />
        <div className="hydro-stage-foot">
          <PlaybackBar playing={sweep.playing} onTogglePlay={sweep.toggle}
            onReset={() => { sweep.stop(); setOffset(-1); }}
            readout={'Lower through the boundary · ' + fixed(result.lowerHeight, 2) + ' m in lower layer'} />
        </div>
      </PlotStage>
      <PlotStage formula="Buoyancy minus weight" status={'NET ' + fixed(result.netUp, 2) + ' N'} tone={neutral ? 'success' : result.netUp > 0 ? 'primary' : 'signal'}>
        <Plot label="Net upward force versus midpoint depth below the layer boundary"
          xLabel="Midpoint below boundary (m)" yLabel="Net upward force (N)" xDomain={[-1, 1]} yDomain={[-forceMax, forceMax]}
          xTicks={[-1, -0.5, 0, 0.5, 1]} compactXTicks={[-1, 0, 1]} yTicks={[-forceMax, -forceMax / 2, 0, forceMax / 2, forceMax]}>
          {(x, y, top, bottom) => <>
            <rect x={x(-0.5)} y={top} width={x(0.5) - x(-0.5)} height={bottom - top} fill={ink.water} fillOpacity="0.08" />
            <Curve points={[[-1, 0], [1, 0]]} x={x} y={y} stroke={ink.limit} dash="8 3 2 3" />
            <Curve points={points} x={x} y={y} stroke={ink.model} dash="6 4" width={2.4} />
            <circle cx={x(offset)} cy={y(result.netUp)} r="5" fill={ink.model} stroke="var(--plot)" strokeWidth="2" />
          </>}
        </Plot>
      </PlotStage>
    </div>
    <Controls>
      <Slider name="Midpoint below layer boundary" value={offset} onChange={value => { sweep.stop(); setOffset(value); }} min={-1} max={1} step={0.05} format={unit('m')} />
      <Slider name="Instrument mass" value={mass} onChange={setMass} min={98} max={105} step={0.25} format={unit('kg')} />
      <Slider name="Lower-layer density" value={lowerDensity} onChange={setDensity} min={1000} max={1040} step={5} format={unit('kg/m³', 0)} />
    </Controls>
    <Metrics items={[
      ['Weight', fixed(result.weight, 3) + ' N'],
      ['Buoyant force', fixed(result.buoyancy, 3) + ' N'],
      ['Net upward force', fixed(result.netUp, 3) + ' N'],
      ['Vertical tendency', neutral ? 'Neutral vertical force' : result.netUp > 0 ? 'Tends to rise' : 'Tends to sink'],
    ]} />
    <Takeaway>Buoyancy is the difference between the push on the bottom and the push on the top. In one uniform layer that difference stays the same at any depth. {lowerDensity === freshwater ? ' Both layers now have the same density. Lowering the camera raises both pressures equally.' : ' As the camera crosses the boundary (shaded band), it displaces more of the denser water. The upward force increases.'}</Takeaway>
    <Limits>The water surface is 3 m above the layer boundary. The model compares static forces on a fully submerged body with no tether. The short dashed curve and dot show net upward force. The dash-dot reference is zero. Short arrows on the ends show gauge pressure at the drawing scale. The arrows for buoyancy and weight give direction only. The calculation assumes the weight line through the midpoint. Rotation, currents, mixing and compression are outside the model.</Limits>
    <ExactValues title="Inspect pressure and displaced water" columns={['Quantity', 'Value', 'Unit']} rows={[
      ['Height in upper layer', fixed(result.upperHeight, 3), 'm'],
      ['Height in lower layer', fixed(result.lowerHeight, 3), 'm'],
      ['Displaced mass', fixed(result.displacedMass, 4), 'kg'],
      ['Buoyancy point below midpoint', fixed(result.buoyancyOffset * 1000, 4), 'mm'],
      ['Top gauge pressure', fixed(result.topPressure / 1000, 4), 'kPa'],
      ['Bottom gauge pressure', fixed(result.bottomPressure / 1000, 4), 'kPa'],
    ]} />
  </HydroLab>;
}
