import React, { useState } from 'react';
import { freshwater, instrument, instrumentDefaults, layeredInstrument } from './models.js';
import { Arrow, Curve, ExactValues, fixed, ink, Label, Limits, Metrics, Plot, Scope, Schematic, Slider, unit } from './views.jsx';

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
    <Arrow from={[186, b]} to={[186, b - 25]} tone={ink.water} />
    <Arrow from={[196, y(midpoint)]} to={[196, y(midpoint) + 25]} tone={ink.model} />
    <Label x="177" y={b - 13} textAnchor="end">F<tspan baselineShift="sub">B</tspan></Label>
    <Label x="207" y={y(midpoint) + 19}>W</Label>
    <Label x="18" y="25">Free surface</Label>
    <Label x="23" y={boundary - 10}>{'Upper ' + freshwater}</Label>
    <Label x="23" y={boundary + 25}>{'Lower ' + lowerDensity}</Label>
    <Label x="322" y="203" textAnchor="end">Density (kg/m³)</Label>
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
  const forceMax = Math.max(10, Math.ceil(Math.max(...points.map(([, force]) => Math.abs(force))) / 10) * 10);
  return <div className="extra-lab hydro-lab">
    <Scope><strong>Synthetic inputs.</strong> Rigid 1 m instrument with a 0.10 m² section. A two-layer static calculation tracks buoyant force while the instrument is held upright.</Scope>
    <div className="lab-controls">
      <Slider name="Midpoint below layer boundary" value={offset} onChange={setOffset} min={-1} max={1} step={0.05} format={unit('m')} />
      <Slider name="Instrument mass" value={mass} onChange={setMass} min={98} max={105} step={0.25} format={unit('kg')} />
      <Slider name="Lower-layer density" value={lowerDensity} onChange={setDensity} min={1000} max={1040} step={5} format={unit('kg/m³', 0)} />
    </div>
    <div className="hydro-visuals">
      <LayerSection offset={offset} lowerDensity={lowerDensity} result={result} />
      <Plot label="Net upward force versus midpoint depth below the layer boundary"
        xLabel="Midpoint below boundary (m)" yLabel="Net upward force (N)" xDomain={[-1, 1]} yDomain={[-forceMax, forceMax]}
        xTicks={[-1, -0.5, 0, 0.5, 1]} compactXTicks={[-1, 0, 1]} yTicks={[-forceMax, 0, forceMax]}>
        {(x, y) => <>
          <Curve points={[[-1, 0], [1, 0]]} x={x} y={y} stroke={ink.limit} dash="8 3 2 3" />
          <Curve points={points} x={x} y={y} stroke={ink.model} dash="6 4" />
          <circle cx={x(offset)} cy={y(result.netUp)} r="4" fill={ink.model} stroke="var(--plot)" />
        </>}
      </Plot>
    </div>
    <Metrics items={[
      ['Weight', fixed(result.weight, 3) + ' N'],
      ['Buoyant force', fixed(result.buoyancy, 3) + ' N'],
      ['Net upward force', fixed(result.netUp, 3) + ' N'],
      ['Vertical tendency', Math.abs(result.netUp) < 1e-9 ? 'Neutral vertical force' : result.netUp > 0 ? 'Tends to rise' : 'Tends to sink'],
    ]} />
    <Limits>The water surface is 3 m above the layer boundary. The model compares static forces on a fully submerged body with no tether. The short dashed curve and dot show net upward force. The dash-dot reference is zero. The arrows show direction, and the calculation assumes the weight line through the midpoint. Rotation, currents, mixing and compression are outside the model.</Limits>
    <ExactValues title="Inspect pressure and displaced water" columns={['Quantity', 'Value', 'Unit']} rows={[
      ['Height in upper layer', fixed(result.upperHeight, 3), 'm'],
      ['Height in lower layer', fixed(result.lowerHeight, 3), 'm'],
      ['Displaced mass', fixed(result.displacedMass, 4), 'kg'],
      ['Buoyancy point below midpoint', fixed(result.buoyancyOffset * 1000, 4), 'mm'],
      ['Top gauge pressure', fixed(result.topPressure / 1000, 4), 'kPa'],
      ['Bottom gauge pressure', fixed(result.bottomPressure / 1000, 4), 'kPa'],
    ]} />
  </div>;
}
