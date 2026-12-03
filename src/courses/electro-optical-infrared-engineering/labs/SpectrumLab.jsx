import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { blackbodyBand, peakWavelengthM, planckRadiance } from './models.js';

const um = 1e-6;
const radiancePerUm = (umValue, temperatureK) => um * planckRadiance(umValue * um, temperatureK);

export default function SpectrumLab() {
  const [temperature, setTemperature] = useState(300);
  const [lower, setLower] = useState(8);
  const [upper, setUpper] = useState(14);
  const peak = peakWavelengthM(temperature) / um;
  const radiance = blackbodyBand(lower * um, upper * um, temperature);
  const peakRadiance = radiancePerUm(peak, temperature);
  const tick = Math.ceil(peakRadiance / 4);
  const curve = Array.from({ length: 153 }, (_, i) => 1 + i / 8);

  return <div className="extra-lab">
    <Slider name="Source temperature (K)" value={temperature} min={250} max={550} step={5} onChange={setTemperature} />
    <Slider name="Lower band edge (µm)" value={lower} min={2} max={Math.min(17, upper - 0.5)} step={0.5} onChange={setLower} />
    <Slider name="Upper band edge (µm)" value={upper} min={lower + 0.5} max={20} step={0.5} onChange={setUpper} />
    <Axes square label="Planck spectral radiance with selected passband"
      xLabel="Vacuum wavelength (µm)" yLabel="Radiance [W/(m²·sr·µm)]"
      xDomain={[1, 20]} xTicks={[2, 5, 10, 15, 20]} yDomain={[0, tick * 4]}
      yTicks={[0, tick, tick * 2, tick * 3, tick * 4]}>
      {(x, y, top, bottom) => <>
        <rect x={x(lower)} y={top} width={x(upper) - x(lower)} height={bottom - top} fill={color.teal} opacity="0.18" />
        <line x1={x(peak)} x2={x(peak)} y1={bottom} y2={y(peakRadiance)} stroke={color.muted} strokeDasharray="4 3" />
        <polyline points={curve.map(wavelength => x(wavelength) + ',' + y(radiancePerUm(wavelength, temperature))).join(' ')}
          fill="none" stroke={color.lime} strokeWidth="2" />
        <circle cx={x(peak)} cy={y(peakRadiance)} r="3" fill={color.lime} />
      </>}
    </Axes>
    <Legend items={[['Blackbody spectrum', color.lime], ['Passband', color.teal]]} />
    <Metrics items={[
      ['Wavelength peak', fixed(peak, 2) + ' µm'],
      ['Band radiance', fixed(radiance, 2) + ' W/(m²·sr)'],
    ]} />
    <p className="lab-caption">The plot rescales as temperature changes. The model integrates an ideal blackbody in vacuum across a rectangular passband with unit response. Real filters and detectors weight the spectrum unevenly.</p>
  </div>;
}
