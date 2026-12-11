import React, { useState } from 'react';
import { fringePower } from './models.js';
import { Curve, ExactValues, format, Lab, Metrics, Plot, Point, sample, Slider } from './views.jsx';

export default function InterferenceLab() {
  const [path, setPath] = useState(0);
  const [coherence, setCoherence] = useState(1);
  const values = sample(0, 2, 120, waves => fringePower(waves, coherence));
  const reading = fringePower(path, coherence);
  return <Lab caption="The controls are synthetic optical path and coherence inputs. Equal input powers, matched polarization and stable averaging give this ideal single-port curve."
    controls={<>
      <Slider name="Optical path difference" value={path} onChange={setPath} min={0} max={2} step={0.05} format={format('waves', 2)} />
      <Slider name="Coherence magnitude" value={coherence} onChange={setCoherence} min={0} max={1} step={0.05} format={value => value.toFixed(2)} />
    </>}>
    <Plot label="Model port power versus path difference with selected reading"
      xLabel="Optical path (waves)" yLabel="Power fraction"
      xDomain={[0, 2]} yDomain={[0, 1]} xTicks={[0, .25, .5, .75, 1, 1.25, 1.5, 1.75, 2]} compactXTicks={[0, .5, 1, 1.5, 2]} yTicks={[0, .25, .5, .75, 1]}>
      {(x, y) => <>
        <Curve points={values} x={x} y={y} />
        <Point x={x(path)} y={y(reading)} />
      </>}
    </Plot>
    <Metrics items={[
      ['Model · selected port power', reading.toFixed(3)],
      ['Model · phase shift', format('rad', 3)(2 * Math.PI * path)],
      ['Model · fringe visibility', coherence.toFixed(2)],
    ]} />
    <p>The dashed curve is modelled power. The circle marks the selected path.</p>
    <ExactValues columns={['Path (waves)', 'Phase (rad)', 'Model power fraction']}
      rows={[...new Set([0, .25, .5, 1, path])].sort((a, b) => a - b).map(waves =>
        [waves.toFixed(2), (2 * Math.PI * waves).toFixed(3), fringePower(waves, coherence).toFixed(3)])} />
  </Lab>;
}
