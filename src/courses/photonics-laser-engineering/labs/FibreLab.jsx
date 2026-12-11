import React, { useState } from 'react';
import { FIBRE_NUMERICAL_APERTURE, FIRST_HIGHER_MODE_CUTOFF, fibreVNumber } from './models.js';
import { Curve, ExactValues, format, Lab, Metrics, Plot, Point, sample, Slider, tone } from './views.jsx';

const bands = [850, 1310, 1550];
const cutoff = FIRST_HIGHER_MODE_CUTOFF;
function family(v) {
  if (Math.abs(v - cutoff) < 1e-10) return 'At the first higher-order cutoff';
  return v < cutoff ? 'Fundamental spatial family' : 'Higher-order families available';
}

export default function FibreLab() {
  const [radius, setRadius] = useState(4.1);
  const [wavelength, setWavelength] = useState(1550);
  const v = fibreVNumber(radius, wavelength);
  const values = sample(850, 1650, 100, nm => fibreVNumber(radius, nm));
  const cutoffWavelength = 2 * Math.PI * radius * 1000 * FIBRE_NUMERICAL_APERTURE / cutoff;
  return <Lab caption="Synthetic core and vacuum wavelength with numerical aperture fixed at 0.12. The weak-guidance circular step-index model gives mode availability. Measured cable cutoff, launch conditions and bends need separate evidence."
    controls={<>
      <Slider name="Core radius" value={radius} onChange={setRadius} min={2.5} max={6} step={.1} format={format('µm', 1)} />
      <Slider name="Vacuum wavelength" value={wavelength} onChange={setWavelength} min={850} max={1650} step={10} format={format('nm', 0)} />
    </>}>
    <Plot label="Ideal fibre V-number versus wavelength with first higher mode cutoff"
      xLabel="Wavelength (nm)" yLabel="V-number"
      xDomain={[850, 1650]} yDomain={[0, 6]} xTicks={[850, 1050, 1250, 1450, 1650]} compactXTicks={[850, 1250, 1650]}
      yTicks={[0, 2, 4, 6]}>
      {(x, y) => <>
        <Curve points={values} x={x} y={y} />
        <Curve points={[[850, cutoff], [1650, cutoff]]} x={x} y={y} stroke={tone.threshold} dash="8 3 2 3" />
        <Point x={x(wavelength)} y={y(v)} />
      </>}
    </Plot>
    <Metrics items={[
      ['Model · V-number at selection', v.toFixed(3)],
      ['Model boundary · cutoff wavelength', format('nm', 1)(cutoffWavelength)],
      ['Decision · spatial families', family(v)],
    ]} />
    <p>The dashed curve shows the calculated V-number. The dash-dot line marks the first higher-order threshold at V ≈ 2.405. The circle marks the selected wavelength.</p>
    <ExactValues columns={['Wavelength (nm)', 'Model V-number', 'Spatial families']}
      rows={[...new Set([...bands, wavelength])].sort((a, b) => a - b).map(nm => {
        const value = fibreVNumber(radius, nm);
        return [nm, value.toFixed(3), family(value)];
      })} />
  </Lab>;
}
