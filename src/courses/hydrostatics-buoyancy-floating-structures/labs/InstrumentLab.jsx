import React, { useState } from 'react';
import { freshwater, instrumentDefaults, layeredInstrument } from './models.js';
import {
  Arrow, Controls, Curve, ExactValues, fixed, HydroLab, ink, Label, Legend, Limits, Metrics, PlaybackBar, Plot, PlotStage, Scope, Schematic, Slider, Takeaway, unit, useSweep,
} from './views.jsx';

const maxPressure = 9.81 * (1000 * 3 + 1040 * 1.5);

function LayerSection({ offset, result, lowerDensity }) {
  const mid = 151 + 58 * offset;
  const top = mid - 29;
  const base = mid + 29;
  const net = result.netUp;
  return <Schematic viewBox="0 0 340 344" label="Enlarged view of the instrument crossing the 3 m boundary. End pressures point inward. Separate arrows compare buoyancy, weight and their difference.">
    <rect x="10" y="14" width="320" height="137" fill={ink.water} fillOpacity=".10"/>
    <rect x="10" y="151" width="320" height="137" fill={ink.water} fillOpacity=".22"/>
    <path d="M10 151H330" stroke={ink.water} strokeDasharray="5 4" />
    <Label x="20" y="34">{freshwater} kg/m³</Label>
    <Label x="20" y="280">{lowerDensity} kg/m³</Label>
    <rect x="98" y={top} width="38" height="58" fill="var(--surface)" stroke={ink.hull} strokeWidth="2"/>
    {[[top, result.topPressure, 1], [base, result.bottomPressure, -1]].map(([edge, pressure, sign]) =>
      <g key={sign}>
        {[107,127].map(x => <Arrow key={x} from={[x,edge-sign*35*pressure/maxPressure]} to={[x,edge]} head={5} tone={ink.pressure}/>)}
        <Label x="144" y={edge-sign*12+4}>{fixed(pressure/1000,2)} kPa</Label>
      </g>)}
    <Arrow from={[52,mid+23]} to={[52,mid+23-result.buoyancy*.05]} tone={ink.water}/>
    <Arrow from={[179,mid-23]} to={[179,mid-23+result.weight*.05]} tone={ink.model}/>
    <Label x="52" y="311" textAnchor="middle">Buoyancy</Label>
    <Label x="179" y="311" textAnchor="middle">Weight</Label>
    <Label x="282" y="311" textAnchor="middle">Net force</Label>
    {[[52,result.buoyancy],[179,result.weight],[282,net]].map(([x,v]) =>
      <Label key={x} x={x} y="332" textAnchor="middle">{fixed(v,2)} N</Label>)}
    <path d="M255 151H309" stroke={ink.text} strokeWidth="2"/>
    {Math.abs(net)>1e-9 && <Arrow from={[282,151]} to={[282,151-2*net]} head={Math.min(7,Math.abs(net))} tone={ink.limit} width={3}/>}
    <Label x="282" y="26" textAnchor="middle">Net ×40</Label>
  </Schematic>;
}

export default function InstrumentLab({ mode = 'force' }) {
  const pressures = mode === 'pressure';
  const [offset, setOffset] = useState(instrumentDefaults.offset);
  const [mass, setMass] = useState(instrumentDefaults.mass);
  const [lowerDensity, setDensity] = useState(instrumentDefaults.lowerDensity);
  const settings = { offset, mass, lowerDensity };
  const result = layeredInstrument(settings);
  const points = [-1, -0.5, 0.5, 1].map(centre =>
    [centre, layeredInstrument({ ...settings, offset: centre }).netUp]);
  const pressureCurves = ['topPressure','bottomPressure'].map(key => [-1,-.5,.5,1].map(v =>
    [v, layeredInstrument({ ...settings, offset: v })[key]/1000]));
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
      {pressures ? <PlotStage formula="Pressure on the two ends" status={'GAP ' + fixed((result.bottomPressure-result.topPressure)/1000,2) + ' kPa'}>
        <Plot label="Top and bottom gauge pressures as the instrument is lowered" xLabel="Midpoint below boundary (m)"
          yLabel="Pressure (kPa)" xDomain={[-1,1]} yDomain={[10,50]} xTicks={[-1,-.5,0,.5,1]} yTicks={[10,20,30,40,50]}>
          {(x,y) => pressureCurves.map((curve,i) => <g key={i}>
            <Curve points={curve} x={x} y={y} stroke={i ? ink.model : ink.water} dash={i ? '6 4' : undefined}/>
            <circle cx={x(offset)} cy={y((i ? result.bottomPressure : result.topPressure)/1000)} r="4" fill={i ? ink.model : ink.water}/>
          </g>)}
        </Plot>
        <Legend items={[['Top',ink.water],['Bottom',ink.model,'dashed']]}/>
      </PlotStage> : <PlotStage formula="Buoyancy minus weight" status={'NET ' + fixed(result.netUp, 2) + ' N'} tone={neutral ? 'success' : result.netUp > 0 ? 'primary' : 'signal'}>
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
        <Legend items={[[ 'Net upward force',ink.model,'dashed'],['Zero',ink.limit,'dashdot'],['Crossing the boundary',ink.water,'band']]}/>
      </PlotStage>}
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
    <Takeaway>{pressures ? 'The pressure difference times 0.10 m² gives the upward push. ' :
      neutral ? 'The displaced water and the instrument have equal mass. ' :
      'The displaced water is ' + fixed(Math.abs(result.displacedMass-mass),3) + ' kg ' + (result.netUp > 0 ? 'heavier' : 'lighter') + ' than the instrument. '}
      {lowerDensity === freshwater ? 'Both densities match. Lowering the instrument by 0.5 m adds 4.905 kPa at each end without changing the net force.' :
        Math.abs(offset) >= .5 ? 'The whole instrument is in one layer. Moving within it leaves buoyancy unchanged.' :
          'While the instrument spans the boundary, lowering it displaces more of the denser water and increases buoyancy.'}</Takeaway>
    <Limits>The dashed boundary is 3 m below the surface. The drawing separates the two vertical forces for comparison. Both act through the central axis. The arrow at the right magnifies their difference forty times. Short arrows on the ends show pressure. The instrument stays vertical, with no tether, mixing or compression.</Limits>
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
