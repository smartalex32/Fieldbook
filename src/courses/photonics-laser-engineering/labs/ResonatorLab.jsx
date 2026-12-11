import React, { useState } from 'react';
import { cavityProfile, cavityTransmission } from './models.js';
import { Curve, ExactValues, format, Lab, Metrics, Plot, Point, sample, Slider } from './views.jsx';

export default function ResonatorLab() {
  const [length, setLength] = useState(.15);
  const [reflectance, setReflectance] = useState(.9);
  const profile = cavityProfile(length, reflectance);
  const peakSpacing = profile.spacingHz / 1e6;
  const valley = cavityTransmission(.5, reflectance);
  const values = sample(-1.25, 1.25, 500, d => cavityTransmission(d, reflectance))
    .map(([spacings, power]) => [spacings * peakSpacing, power]);
  const xTicks = [-1, -.5, 0, .5, 1].map(ratio => Math.round(ratio * peakSpacing));
  return <Lab caption="The inputs describe a passive cavity in vacuum with identical lossless mirrors and one incident field pattern. The virtual scan estimates transmission, spacing and linewidth with no optical gain."
    controls={<>
      <Slider name="One-way cavity length" value={length} onChange={setLength} min={.05} max={.5} step={.01} format={format('m', 2)} />
      <Slider name="Mirror power reflectance" value={reflectance} onChange={setReflectance} min={.50} max={.98} step={.01} format={r => Math.round(r * 100) + '%'} />
    </>}>
    <Plot label="Passive cavity transmission at three adjacent resonance peaks"
      xLabel="Detuning (MHz)" yLabel="Transmission fraction"
      xDomain={[-1.25 * peakSpacing, 1.25 * peakSpacing]} yDomain={[0, 1]} xTicks={xTicks} compactXTicks={xTicks}
      yTicks={[0, .25, .5, .75, 1]}>
      {(x, y) => <>
        <Curve points={values} x={x} y={y} />
        <Point x={x(peakSpacing / 2)} y={y(valley)} />
      </>}
    </Plot>
    <Metrics items={[
      ['Model · resonance spacing', format('MHz', 1)(peakSpacing)],
      ['Model · peak linewidth', format('MHz', 2)(profile.linewidthHz / 1e6)],
      ['Model · finesse', profile.finesse.toFixed(2)],
      ['Model · halfway transmission', valley.toFixed(5)],
    ]} />
    <p>The dashed curve follows the passive transmission. The circle marks the valley halfway to the adjacent peak.</p>
    <ExactValues columns={['Detuning (MHz)', 'Peak spacings', 'Transmission fraction']}
      rows={[-1, -.5, 0, .5, 1].map(d => [(d * peakSpacing).toFixed(1), d, cavityTransmission(d, reflectance).toFixed(5)])} />
  </Lab>;
}
