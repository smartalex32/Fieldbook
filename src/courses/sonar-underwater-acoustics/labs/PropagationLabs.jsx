import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { DataTable, Line, Select, units } from './LabControls.jsx';
import { impedance, rayleighReflection, seabeds, sonarBudget, transmissionLoss } from './models.js';

const frequencies = [0.5, 1, 2, 5, 10, 25, 50, 100, 200, 300, 400];

function reflectionAt(bottom, grazingDeg) {
  return rayleighReflection({ density2: bottom.density, speed2: bottom.soundSpeed, grazingDeg });
}

export function ReflectionLab() {
  const [interfaceKey, setInterfaceKey] = useState('sand');
  const [angle, setAngle] = useState(90);
  const bottom = seabeds[interfaceKey];
  const selected = reflectionAt(bottom, angle);
  const normal = reflectionAt(bottom, 90);
  const rows = Array.from({ length: 91 }, (_, grazing) => [grazing, reflectionAt(bottom, grazing).magnitude]);
  const reflectedLoss = selected.bottomLossDb;

  return <div className="extra-lab">
    <div className="sonar-controls">
      <Select name="Interface" value={interfaceKey} onChange={setInterfaceKey}
        options={Object.entries(seabeds).map(([key, { label }]) => [key, label])} />
      <Slider name="Grazing angle from horizontal" min={0} max={90} value={angle} onChange={setAngle} format={value => value + '°'} />
    </div>
    <Axes responsive label="Reflected pressure magnitude versus grazing angle"
      xLabel="Grazing angle (°)" yLabel="Pressure ratio magnitude" xDomain={[0, 90]} yDomain={[0, 1.05]}
      xTicks={[0, 15, 30, 45, 60, 75, 90]} compactXTicks={[0, 30, 60, 90]} yTicks={[0, 0.25, 0.5, 0.75, 1]}>
      {(x, y, top, bottomEdge) => <>
        <Line rows={rows} x={x} y={y} stroke={color.lime} />
        {selected.criticalDeg != null && <line x1={x(selected.criticalDeg)} x2={x(selected.criticalDeg)} y1={top} y2={bottomEdge}
          stroke={color.amber} strokeDasharray="5 4" />}
        <circle cx={x(angle)} cy={y(selected.magnitude)} r="4" fill={color.lime} stroke="var(--plot)" />
      </>}
    </Axes>
    <Legend items={[[ 'Pressure ratio (line)', color.lime ], [ 'Selected angle (dot)', color.lime ], [ 'Critical angle, when present (dashed)', color.amber ]]} />
    <Metrics items={[
      ['Water impedance', fixed(impedance() / 1e6, 3) + ' MRayl'],
      ['Other medium impedance', fixed(impedance(bottom.density, bottom.soundSpeed) / 1e6, 6) + ' MRayl'],
      ['Normal pressure ratio', fixed(normal.signed, 4)],
      ['Reflection phase', selected.phaseDeg == null ? 'No reflected pressure' : fixed(selected.phaseDeg, 1) + '°'],
      ['Reflected power', fixed(100 * selected.magnitude ** 2, 1) + '%'],
      ['Loss at selected angle', Number.isFinite(reflectedLoss) ? fixed(Math.max(0, reflectedLoss), 2) + ' dB' : 'No reflected pressure'],
      ['Critical grazing angle', selected.criticalDeg == null ? 'None for this interface' : fixed(selected.criticalDeg, 1) + '°'],
    ]} />
    <DataTable title="Compare interfaces at the selected angle" columns={['Interface', 'Impedance (MRayl)', 'Pressure magnitude', 'Phase (°)']}
      rows={Object.values(seabeds).map(material => [material.label, fixed(impedance(material.density, material.soundSpeed) / 1e6, 6),
        fixed(reflectionAt(material, angle).magnitude, 4), reflectionAt(material, angle).phaseDeg?.toFixed(1) ?? '—'])} />
    <p className="lab-caption">Plane waves in two lossless fluids. Water uses 1025 kg/m³ and 1500 m/s. The presets are illustrative, with no roughness, absorption or shear-wave transmission. Near 10.2° the soft-mud model has an angle of intromission. Its reflected pressure approaches zero at that incidence. Real sediment can soften or erase the notch.</p>
  </div>;
}

export function PropagationLab({ initialMode = 'passive', showBudget = false }) {
  const [frequencyIndex, setFrequencyIndex] = useState(4);
  const [range, setRange] = useState(1000);
  const [temperature, setTemperature] = useState(10);
  const [spreading, setSpreading] = useState('spherical');
  const [mode, setMode] = useState(initialMode);
  const [sourceLevel, setSourceLevel] = useState(210);
  const [noiseLevel, setNoiseLevel] = useState(60);
  const [directivityIndex, setDirectivityIndex] = useState(15);
  const [targetStrength, setTargetStrength] = useState(-10);
  const [detectionThreshold, setDetectionThreshold] = useState(10);
  const frequencyKHz = frequencies[frequencyIndex];
  const options = { frequencyKHz, temperature, spreading };
  const loss = transmissionLoss({ ...options, range });
  const picks = Array.from({ length: 101 }, (_, index) => {
    const r = Math.max(5, index * 50);
    return [r / 1000, transmissionLoss({ ...options, range: r })];
  });
  const top = 20 * Math.ceil(picks.at(-1)[1].total / 20);
  const budget = sonarBudget({ mode, sourceLevel, noiseLevel, directivityIndex, targetStrength, detectionThreshold, transmissionLoss: loss.total });

  return <div className="extra-lab">
    <div className="sonar-controls">
      <Slider name="Frequency" min={0} max={frequencies.length - 1} value={frequencyIndex} onChange={setFrequencyIndex}
        format={index => frequencies[index] + ' kHz'} />
      <Slider name="One-way range" min={5} max={5000} step={5} value={range} onChange={setRange} format={units('m')} />
      <Slider name="Water temperature" min={2} max={30} value={temperature} onChange={setTemperature} format={units('°C')} />
      <Select name="Spreading model" value={spreading} onChange={setSpreading}
        options={[[ 'spherical', 'Spherical' ], [ 'cylindrical', 'Cylindrical beyond 100 m' ]]} />
    </div>
    <Axes responsive label="One-way transmission loss, spreading and absorption by range"
      xLabel="Range (km)" yLabel="One-way loss (dB)" xDomain={[0, 5]} yDomain={[0, top]}
      xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[0, top / 4, top / 2, 3 * top / 4, top]}>
      {(x, y, upper, bottom) => <>
        <Line rows={picks.map(([r, l]) => [r, l.total])} x={x} y={y} stroke={color.lime} />
        <Line rows={picks.map(([r, l]) => [r, l.spreadingDb])} x={x} y={y} stroke={color.blue} dash="6 4" />
        <Line rows={picks.map(([r, l]) => [r, l.absorptionDb])} x={x} y={y} stroke={color.amber} dash="2 3" />
        <line x1={x(range / 1000)} x2={x(range / 1000)} y1={upper} y2={bottom} stroke={color.muted} />
        <circle cx={x(range / 1000)} cy={y(loss.total)} r="4" fill={color.lime} />
      </>}
    </Axes>
    <Legend items={[[ 'Total (solid)', color.lime ], [ 'Spreading (dashed)', color.blue ], [ 'Absorption (dotted)', color.amber ]]} />
    <Metrics items={[
      ['Absorption coefficient', fixed(loss.alpha, 2) + ' dB/km'],
      ['Geometric spreading', fixed(loss.spreadingDb, 2) + ' dB'],
      ['Absorption at selected range', fixed(loss.absorptionDb, 2) + ' dB'],
      ['Total one-way loss', fixed(loss.total, 2) + ' dB'],
    ]} />
    <DataTable title="Compare loss at 1 km" columns={['Frequency (kHz)', 'Absorption (dB/km)', 'Total loss (dB)']}
      rows={[1, 10, 50, 100].map(f => {
        const oneKm = transmissionLoss({ ...options, frequencyKHz: f, range: 1000 });
        return [f, fixed(oneKm.alpha, 2), fixed(oneKm.total, 2)];
      })} />
    {showBudget && <>
      <div className="sonar-controls">
        <Select name="Sonar mode" value={mode} onChange={setMode} options={[[ 'passive', 'Passive listening' ], [ 'active', 'Active echo' ]]} />
        <Slider name="Source level" min={140} max={225} value={sourceLevel} onChange={setSourceLevel} format={units('dB re 1 µPa·m')} />
        <Slider name="In-band noise level" min={40} max={120} value={noiseLevel} onChange={setNoiseLevel} format={units('dB re 1 µPa')} />
        <Slider name="Receive directivity index" min={0} max={30} value={directivityIndex} onChange={setDirectivityIndex} format={units('dB')} />
        {mode === 'active' && <Slider name="Reflector strength" min={-50} max={10} value={targetStrength} onChange={setTargetStrength} format={units('dB')} />}
        <Slider name="Required detection margin" min={0} max={20} value={detectionThreshold} onChange={setDetectionThreshold} format={units('dB')} />
      </div>
      <Metrics items={[
        ['Received level', fixed(budget.receivedLevel, 2) + ' dB re 1 µPa'],
        ['Effective noise', fixed(budget.noiseTerm, 2) + ' dB re 1 µPa'],
        ['Signal-to-noise ratio', fixed(budget.snr, 2) + ' dB'],
        ['Signal excess', fixed(budget.signalExcess, 2) + ' dB'],
      ]} />
      <p className="lab-caption">The budget assumes diffuse noise, reciprocal legs for an active measurement and a compact reflector. The plotted loss models one leg.</p>
    </>}
    <p className="lab-caption">Ainslie–McColm seawater absorption at salinity 35, pH 8 and nominal surface pressure. Cylindrical spreading joins the spherical curve at 100 m. Boundary loss, multipath and reverberation are outside this model.</p>
  </div>;
}
