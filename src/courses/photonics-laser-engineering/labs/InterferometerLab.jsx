import React, { useState } from 'react';
import { BENCH_WAVELENGTH_NM, mirrorFringes } from './models.js';
import { Curve, ExactValues, format, Lab, Metrics, Plot, Point, sample, Slider, tone } from './views.jsx';

const period = BENCH_WAVELENGTH_NM / 2;
const extent = BENCH_WAVELENGTH_NM;
const cosine = sample(-extent, extent, 160, x => mirrorFringes(x).cosine);
const sine = sample(-extent, extent, 160, x => mirrorFringes(x).sine);
const signed = value => (Math.abs(value) < .0005 ? 0 : value).toFixed(3);

export default function InterferometerLab() {
  const [displacement, setDisplacement] = useState(0);
  const result = mirrorFringes(displacement);
  return <Lab caption="The virtual vacuum Michelson uses an ideal 632.8 nm wavelength, fixed reference arm and ideal cosine and sine outputs. No noise, refractive-index drift or lost fringes are modelled."
    controls={<Slider name="Mirror displacement" value={displacement} onChange={setDisplacement} min={-extent} max={extent} step={.1} format={format('nm', 1)} />}>
    <Plot label="Michelson cosine and sine readings versus signed mirror displacement"
      xLabel="Displacement (nm)" yLabel="Normalised signal"
      xDomain={[-extent, extent]} yDomain={[-1, 1]} xTicks={[-600, -450, -300, -150, 0, 150, 300, 450, 600]} compactXTicks={[-600, -300, 0, 300, 600]}
      yTicks={[-1, -.5, 0, .5, 1]}>
      {(x, y) => <>
        <Curve points={cosine} x={x} y={y} />
        <Curve points={sine} x={x} y={y} stroke={tone.reference} dash="2 4" />
        <Point x={x(displacement)} y={y(result.cosine)} />
        <rect x={x(displacement) - 4} y={y(result.sine) - 4} width="8" height="8" fill={tone.reference} stroke="var(--chart-halo)" />
      </>}
    </Plot>
    <Metrics items={[
      ['Model · mirror motion per fringe', format('nm', 1)(period)],
      ['Model · signed fringe count', signed(result.cycles)],
      ['Model · cosine output', signed(result.cosine)],
      ['Model · sine output', signed(result.sine)],
    ]} />
    <p>The dashed cosine curve has a circle at the selected displacement. The dotted sine curve has a square at the same displacement. Both readings are signed and normalised.</p>
    <ExactValues columns={['Displacement (nm)', 'Fringe count', 'Cosine', 'Sine']}
      rows={[...new Set([-period / 4, 0, period / 4, period, displacement])].sort((a, b) => a - b).map(nm => {
        const value = mirrorFringes(nm);
        return [nm.toFixed(1), signed(value.cycles), signed(value.cosine), signed(value.sine)];
      })} />
  </Lab>;
}
