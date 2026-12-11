import React, { useState } from 'react';
import { BENCH_WAVELENGTH_NM, gaussianBeam } from './models.js';
import { Curve, ExactValues, format, Lab, Metrics, Plot, Point, sample, Slider, tone } from './views.jsx';

const maxDistance = 4;
const mm = format('mm', 3);

export default function GaussianLab() {
  const [wavelength, setWavelength] = useState(BENCH_WAVELENGTH_NM);
  const [waist, setWaist] = useState(.5);
  const [distance, setDistance] = useState(1.24);
  const model = z => gaussianBeam(wavelength, waist, z);
  const result = model(distance);
  const upper = sample(0, maxDistance, 100, z => model(z).radiusMm);
  const lower = upper.map(([z, radius]) => [z, -radius]);
  const extent = Math.ceil(upper.at(-1)[1]);
  const asymptote = [[0, 0], [maxDistance, maxDistance * result.divergenceMrad]];
  return <Lab caption="Wavelength, waist radius and distance are synthetic settings. This ideal round free-space beam uses the small-angle approximation and ignores apertures and aberrations."
    controls={<>
      <Slider name="Vacuum wavelength" value={wavelength} onChange={setWavelength} min={450} max={850} step={.1} format={format('nm', 1)} />
      <Slider name="Waist radius" value={waist} onChange={setWaist} min={.25} max={.8} step={.01} format={format('mm', 2)} />
      <Slider name="Distance from waist" value={distance} onChange={setDistance} min={0} max={maxDistance} step={.01} format={format('m', 2)} />
    </>}>
    <Plot label="Gaussian 1/e² beam envelope and far-field asymptote"
      xLabel="Distance (m)" yLabel="Beam extent (mm)"
      xDomain={[0, maxDistance]} yDomain={[-extent, extent]} xTicks={[0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 4]} compactXTicks={[0, 1, 2, 3, 4]} yTicks={[-extent, 0, extent]}>
      {(x, y) => <>
        <polygon points={[...upper, ...lower.toReversed()].map(([z, r]) => x(z) + ',' + y(r)).join(' ')} fill={tone.model} fillOpacity=".16" />
        <Curve points={upper} x={x} y={y} />
        <Curve points={lower} x={x} y={y} />
        <Curve points={asymptote} x={x} y={y} stroke={tone.reference} dash="2 4" />
        {result.rayleighM <= maxDistance && <Curve points={[[result.rayleighM, -extent], [result.rayleighM, extent]]}
          x={x} y={y} stroke={tone.threshold} dash="8 3 2 3" />}
        <Point x={x(distance)} y={y(result.radiusMm)} />
      </>}
    </Plot>
    <Metrics items={[
      ['Model · Rayleigh length', format('m', 3)(result.rayleighM)],
      ['Model · inspection radius', mm(result.radiusMm)],
      ['Model · inspection diameter', mm(2 * result.radiusMm)],
      ['Model · divergence half-angle', format('mrad', 3)(result.divergenceMrad)],
      ['Model · wavefront curvature', result.curvatureM === null ? 'Flat at the waist' : format('m', 3)(result.curvatureM)],
    ]} />
    <p>The shaded envelope spans the 1/e² intensity diameter. The dotted line is the upper far-field asymptote. When in view, the dash-dot line marks one Rayleigh length. The circle marks the selected radius.</p>
    <ExactValues columns={['Distance (m)', 'Radius (mm)', 'Diameter (mm)']}
      rows={[...new Set([0, distance, result.rayleighM, maxDistance])].sort((a, b) => a - b).map(z => {
        const radius = model(z).radiusMm;
        return [z.toFixed(3), radius.toFixed(3), (2 * radius).toFixed(3)];
      })} />
  </Lab>;
}
