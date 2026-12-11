import React, { useState } from 'react';
import { cavityProfile, cavityTransmission } from './models.js';
import { Curve, ExactValues, format, Lab, Metrics, Plot, Point, sample, Slider } from './views.jsx';

export default function ResonatorLab() {
  const [length, setLength] = useState(.15);
  const [reflectance, setReflectance] = useState(.9);
  const [detail, setDetail] = useState(false);
  const profile = cavityProfile(length, reflectance);
  const peakSpacing = profile.spacingHz / 1e6;
  const halfWidth = profile.linewidthHz / 2e6;
  const valley = cavityTransmission(.5, reflectance);
  const extent = detail ? 3 * halfWidth / peakSpacing : 1.25;
  const values = sample(-extent, extent, detail ? 120 : 500, d => cavityTransmission(d, reflectance))
    .map(([spacings, power]) => [spacings * peakSpacing, power]);
  const xTicks = detail
    ? [-2, -1, 0, 1, 2].map(scale => Number((scale * halfWidth).toFixed(1)))
    : [-1, -.5, 0, .5, 1].map(ratio => Math.round(ratio * peakSpacing));
  const detunings = [-1, -.5, -halfWidth / peakSpacing, 0, halfWidth / peakSpacing, .5, 1];
  return <Lab caption="The inputs describe a passive cavity in vacuum with identical lossless mirrors and one incident field pattern. The virtual scan estimates transmission, spacing and linewidth with no optical gain."
    controls={<>
      <Slider name="One-way cavity length" value={length} onChange={setLength} min={.05} max={.5} step={.01} format={format('m', 2)} />
      <Slider name="Mirror power reflectance" value={reflectance} onChange={setReflectance} min={.50} max={.98} step={.01} format={r => Math.round(r * 100) + '%'} />
      <label className="lab-toggle"><input type="checkbox" checked={detail}
        onChange={event => setDetail(event.target.checked)} /> Show central peak detail</label>
    </>}>
    <Plot label={detail ? 'Central passive resonance with both half-power crossings' : 'Passive cavity transmission at three adjacent resonance peaks'}
      xLabel="Detuning (MHz)" yLabel="Transmission fraction"
      xDomain={[-extent * peakSpacing, extent * peakSpacing]} yDomain={[0, 1]} xTicks={xTicks} compactXTicks={xTicks}
      yTicks={[0, .25, .5, .75, 1]}>
      {(x, y) => <>
        <Curve points={values} x={x} y={y} />
        {detail ? <>
          <Curve points={[[-extent * peakSpacing, .5], [extent * peakSpacing, .5]]} x={x} y={y} dash="8 3 2 3" />
          <Point x={x(-halfWidth)} y={y(.5)} />
          <Point x={x(halfWidth)} y={y(.5)} />
        </> : <Point x={x(peakSpacing / 2)} y={y(valley)} />}
      </>}
    </Plot>
    <Metrics items={[
      ['Model · resonance spacing', format('MHz', 1)(peakSpacing)],
      ['Model · peak linewidth', format('MHz', 2)(profile.linewidthHz / 1e6)],
      ['Model · finesse', profile.finesse.toFixed(2)],
      ['Model · halfway transmission', valley.toFixed(5)],
    ]} />
    <p>{detail ? 'The circles mark the two half-power crossings. Their separation is the full linewidth.'
      : 'The dashed curve follows the passive transmission. The circle marks the valley halfway to the adjacent peak.'}</p>
    <ExactValues columns={['Detuning (MHz)', 'Peak spacings', 'Transmission fraction']}
      rows={detunings.map(d => {
        const crossing = d !== 0 && Math.abs(d) < .5;
        return [(d * peakSpacing).toFixed(crossing ? 2 : 1), crossing ? d.toFixed(5) : d, cavityTransmission(d, reflectance).toFixed(5)];
      })} />
  </Lab>;
}
