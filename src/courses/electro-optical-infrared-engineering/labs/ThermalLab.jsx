import React, { useState } from 'react';
import { Metrics, Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { buildingPatches } from './models.js';

const thermalColour = temperatureK => {
  const fraction = Math.max(0, Math.min(1, (temperatureK - 270) / 80));
  return 'color-mix(in oklab, var(--chart-warning, var(--warm)) ' + 100 * fraction + '%, var(--plot))';
};

export default function ThermalLab() {
  const [surfaceK, setSurface] = useState(310);
  const [surroundingsK, setSurroundings] = useState(293);
  const [frameEmissivity, setEmissivity] = useState(0.35);
  const [distanceM, setDistance] = useState(10);
  const [extinction, setExtinction] = useState(0.01);
  const airK = 295;
  const { transmission, wall, frame } = buildingPatches({
    surfaceK, surroundingsK, airK, frameEmissivity, distanceM, extinctionPerM: extinction,
  });
  const apparentContrast = frame.apparentK - wall.apparentK;

  return <div className="extra-lab">
    <Slider name="Both surfaces (K)" min={280} max={340} value={surfaceK} onChange={setSurface} />
    <Slider name="Surroundings (K)" min={270} max={350} value={surroundingsK} onChange={setSurroundings} />
    <Slider name="Frame emissivity (fraction)" min={0.05} max={1} step={0.05}
      value={frameEmissivity} format={value => fixed(value, 2)} onChange={setEmissivity} />
    <Slider name="Path length (m)" min={0} max={50} value={distanceM} onChange={setDistance} />
    <Slider name="Extinction (m⁻¹)" min={0} max={0.05} step={0.005}
      value={extinction} format={value => fixed(value, 3)} onChange={setExtinction} />
    <figure className="lab-figure extra-plot">
      <svg viewBox="0 0 340 182" role="img" aria-label={
        'Synthetic wall and window frame. Wall brightness temperature ' + fixed(wall.apparentK, 1) +
        ' kelvin. Frame brightness temperature ' + fixed(frame.apparentK, 1) + ' kelvin.'
      }>
        <rect x="24" y="12" width="292" height="110" rx="4" fill={thermalColour(wall.apparentK)} />
        <rect x="174" y="36" width="110" height="69" rx="2" fill={thermalColour(frame.apparentK)} stroke="var(--line-strong, var(--line))" />
        <rect x="194" y="55" width="70" height="33" fill="var(--surface)" />
        <text x="55" y="81" style={{ fill: 'var(--text)' }}>Wall</text>
        <text x="229" y="76" textAnchor="middle">Frame</text>
        {Array.from({ length: 80 }, (_, i) => <rect key={i} x={24 + i * 3.65} y="138" width="3.7" height="10" fill={thermalColour(270 + i)} />)}
        <text x="24" y="167">270 K</text>
        <text x="316" y="167" textAnchor="end">350 K</text>
      </svg>
    </figure>
    <Metrics items={[
      ['Path transmission', fixed(100 * transmission, 1) + '%'],
      ['Wall radiance', fixed(wall.received, 2) + ' W/(m²·sr)'],
      ['Frame radiance', fixed(frame.received, 2) + ' W/(m²·sr)'],
      ['Wall brightness temperature', fixed(wall.apparentK, 2) + ' K'],
      ['Frame brightness temperature', fixed(frame.apparentK, 2) + ' K'],
      ['Apparent difference, frame − wall', fixed(Math.abs(apparentContrast) < 0.005 ? 0 : apparentContrast, 2) + ' K'],
    ]} />
    <p className="lab-caption">The fixed colour scale shows apparent blackbody temperature. The two diffuse opaque patches share a true temperature. The wall emissivity is 0.95 and the isothermal path is 295 K. The synthetic 8–14 µm band has grey extinction and unit instrument response. The model omits specular reflection, scattering, blur and noise.</p>
  </div>;
}
