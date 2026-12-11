import React, { useState } from 'react';
import { normalDensity, spreadOfMean } from './models.js';
import { Controls, Curve, ExactValues, Legend, Metrics, ModelNote, Plot, Slider, color, displayUnit, series } from './views.jsx';

const temperatures = series(161, index => 18 + index / 40);
const temperatureLabel = displayUnit('°C', 3);

export default function DistributionLab() {
  const [readingSpread, setReadingSpread] = useState(0.4);
  const [count, setCount] = useState(4);
  const [shift, setShift] = useState(0);
  const centre = 20 + shift;
  const meanSpread = spreadOfMean(readingSpread, count);
  const height = normalDensity(centre, centre, meanSpread);
  const tickStep = height > 4 ? 2 : height > 2 ? 1 : 0.5;
  const ticks = series(Math.floor(height / tickStep) + 2, index => index * tickStep);

  return <div className="extra-lab instrumentation-lab">
    <ModelNote>These are model distributions for a synthetic 20 °C bath. Independent normal reading noise narrows the distribution of the group means. The same fixed shift moves both curves. The vertical scale changes with the inputs.</ModelNote>
    <Controls>
      <Slider name="Reading standard deviation" value={readingSpread} min={0.2} max={0.6} step={0.1} format={displayUnit('°C', 1)} onChange={setReadingSpread} />
      <Slider name="Readings per mean" value={count} min={1} max={16} onChange={setCount} />
      <Slider name="Common shift" value={shift} min={-0.6} max={0.6} step={0.1} format={displayUnit('°C', 1)} onChange={setShift} />
    </Controls>
    <Metrics items={[
      ['Model centre', temperatureLabel(centre)],
      ['Reading standard deviation', temperatureLabel(readingSpread)],
      ['Mean standard deviation', temperatureLabel(meanSpread)],
    ]} />
    <Plot label="Model probability density versus temperature. Short dashes show individual readings. Long dashes show means."
      xLabel="Temperature (°C)" yLabel="Density (1/°C)" xDomain={[18, 22]} yDomain={[0, ticks.at(-1)]}
      xTicks={[18, 19, 20, 21, 22]} compactXTicks={[18, 20, 22]} yTicks={ticks}>
      {(x, y, top, bottom) => <>
        <line x1={x(centre)} x2={x(centre)} y1={top} y2={bottom} stroke={color.muted} strokeDasharray="2 3" />
        <Curve points={temperatures.map(value => [value, normalDensity(value, centre, meanSpread)])} x={x} y={y} dash="9 5" />
        <Curve points={temperatures.map(value => [value, normalDensity(value, centre, readingSpread)])} x={x} y={y} stroke={color.blue} dash="2 5" />
      </>}
    </Plot>
    <Legend items={[['Short dashes for single readings', color.blue], ['Long dashes for means', color.lime], ['Dotted centre', color.muted]]} />
    <ExactValues title="Inspect distribution parameters" columns={['Model', 'Centre (°C)', 'Standard deviation (°C)']}
      rows={[
        ['One reading', centre.toFixed(3), readingSpread.toFixed(3)],
        ['Group mean', centre.toFixed(3), meanSpread.toFixed(3)],
      ]} />
  </div>;
}
