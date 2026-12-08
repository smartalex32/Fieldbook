import React, { useState } from 'react';
import { Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import LinePlot, { number, positiveTicks, volume } from './LinePlot.jsx';
import { darcyTransect, routeStorm } from './water-models.js';
import { transportPulse } from './transport-model.js';

export function BasinLab({ initialRoutingHours = 2 }) {
  const [rainMm, setRain] = useState(40);
  const [imperviousPercent, setImpervious] = useState(30);
  const [perviousLossMm, setLoss] = useState(12);
  const [routingHours, setRouting] = useState(initialRoutingHours);
  const result = routeStorm({ rainMm, imperviousFraction: imperviousPercent / 100, perviousLossMm, routingHours });
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Storm rainfall" value={rainMm} min={0} max={80} onChange={setRain} format={v => v + ' mm'} />
      <Slider name="Impervious cover" value={imperviousPercent} min={0} max={100} onChange={setImpervious} format={v => v + '%'} />
      <Slider name="Pervious loss" value={perviousLossMm} min={0} max={40} onChange={setLoss} format={v => v + ' mm'} />
      <Slider name="Routing time" value={routingHours} min={1} max={12} onChange={setRouting} format={v => v + ' h'} />
    </div>
    <LinePlot label="Outlet hydrograph for the synthetic storm. Dashed marker shows rain ending at hour four."
      xLabel="Time since rain starts (h)" yLabel="Outlet flow (m³/s)" xTicks={[0, 4, 8, 12, 16, 20, 24]}
      compactXTicks={[0, 4, 12, 24]} yTicks={positiveTicks(result.peakM3s)}
      marker={{ value: 4, tone: color.muted }}
      series={[{ tone: color.teal, data: result.points.map(point => [point.hour, point.dischargeM3s]) }]} />
    <div aria-live="polite">
      <Metrics items={[
        ['Rain volume', volume(result.rainM3)],
        ['Pervious retention', volume(result.retainedM3)],
        ['Event runoff', volume(result.runoffM3)],
        ['Peak outlet flow', number(result.peakM3s) + ' m³/s'],
        ['Released by 24 h', volume(result.releasedM3)],
        ['Stored at 24 h', volume(result.storageM3)],
        ['Unaccounted rain', number(result.residualM3, 3) + ' m³'],
      ]} />
    </div>
    <p>Unaccounted rain is input minus retained, released and stored water. Its sign is the reverse of the observed-minus-expected storage residual.</p>
  </div>;
}

export function GroundwaterLab() {
  const [bankHeadM, setBankHead] = useState(104);
  const [streamHeadM, setStreamHead] = useState(100);
  const [conductivityMd, setConductivity] = useState(4);
  const result = darcyTransect({ bankHeadM, streamHeadM, conductivityMd });
  const direction = result.fluxMd === 0 ? 'No computed flow' : result.fluxMd > 0 ? 'Bank to stream' : 'Stream to bank';
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Bank well head" value={bankHeadM} min={94} max={106} onChange={setBankHead} format={v => v + ' m'} />
      <Slider name="Stream head" value={streamHeadM} min={94} max={106} onChange={setStreamHead} format={v => v + ' m'} />
      <Slider name="Hydraulic conductivity" value={conductivityMd} min={0} max={8} step={0.5} onChange={setConductivity} format={v => v + ' m/d'} />
    </div>
    <LinePlot label="Hydraulic head from the bank well at zero metres to the stream at 200 metres"
      xLabel="Distance toward stream (m)" yLabel="Hydraulic head (m)"
      xTicks={[0, 50, 100, 150, 200]} yTicks={[92, 96, 100, 104, 108]}
      series={[{ tone: color.teal, data: result.profile }]}
      points={result.profile.map(point => [...point, color.teal])} />
    <div aria-live="polite">
      <Metrics items={[
        ['Flow direction', direction],
        ['Bank to stream head drop per metre', number(result.headDropPerM, 3) + ' m/m'],
        ['Signed Darcy flux', number(result.fluxMd, 3) + ' m/d'],
        ['Signed discharge', number(result.dischargeM3d) + ' m³/d'],
        ['Signed pore velocity', number(result.poreVelocityMd, 3) + ' m/d'],
      ]} />
    </div>
  </div>;
}

function cellOutline(masses) {
  return masses.flatMap((mass, index) => [[index + 0.5, mass], [index + 1.5, mass]]);
}

export function TransportLab() {
  const [speedMs, setSpeed] = useState(0.3);
  const [diffusivityM2s, setDiffusion] = useState(10);
  const [decayPerHour, setDecay] = useState(0.3);
  const result = transportPulse({ speedMs, diffusivityM2s, decayPerHour });
  const peakCell = result.massKg.indexOf(Math.max(...result.massKg));
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Flow speed" value={speedMs} min={0} max={0.6} step={0.05} onChange={setSpeed} format={v => number(v) + ' m/s'} />
      <Slider name="Effective diffusivity" value={diffusivityM2s} min={0} max={25} onChange={setDiffusion} format={v => v + ' m²/s'} />
      <Slider name="Decay rate" value={decayPerHour} min={0} max={1} step={0.1} onChange={setDecay} format={v => number(v, 1) + ' per hour'} />
    </div>
    <LinePlot label="Mass per reach cell at the start and after 30 minutes. Initial distribution is dashed."
      xLabel="Reach cell" yLabel="Mass per cell (kg)" xTicks={[2, 4, 6, 8, 10, 12]} xDomain={[0.5, 12.5]}
      compactXTicks={[2, 6, 10, 12]} yTicks={[0, 0.25, 0.5, 0.75, 1]} yDomain={[0, 1.05]}
      series={[
        { name: 'Initial mass (dashed)', tone: color.muted, dash: '5 5', data: cellOutline(result.initialProfile) },
        { name: 'Mass at 30 min', tone: color.teal, data: cellOutline(result.massKg) },
      ]} />
    <div aria-live="polite">
      <Metrics items={[
        ['Heaviest cell at 30 min', 'Cell ' + (peakCell + 1) + ' · ' + number(result.massKg[peakCell], 3) + ' kg'],
        ['Mass still in the reach', number(result.remainingKg, 3) + ' kg'],
        ['Exported mass', number(result.exportedKg, 3) + ' kg'],
        ['Transformed mass', number(result.transformedKg, 3) + ' kg'],
        ['Unaccounted initial mass', number(result.residualKg, 6) + ' kg'],
      ]} />
    </div>
    <p>Unaccounted mass is the initial mass minus the remaining, exported and transformed mass. Its sign is the reverse of the observed-minus-expected storage residual.</p>
  </div>;
}
