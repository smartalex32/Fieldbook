import React, { useState } from 'react';
import { Axes, color, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Choice, Toggle } from './Controls.jsx';
import { distribution, distributionDomain, distributionValues, flaggedValue } from './models.js';

export default function DistributionLab() {
  const [binCount, setBinCount] = useState(6);
  const [scale, setScale] = useState('count');
  const [includeFlagged, setIncludeFlagged] = useState(true);
  const [lower, upper] = distributionDomain;
  const edges = Array.from({ length: binCount + 1 }, (_, index) => lower + index * (upper - lower) / binCount);
  const values = includeFlagged ? [...distributionValues, flaggedValue] : distributionValues;
  const result = distribution(values, edges);
  const density = scale === 'density';
  const area = result.bins.reduce((sum, bin) => sum + bin.density * (bin.right - bin.left), 0);
  const maximum = density ? 0.25 : 12;
  const binLabel = bin => density ? bin.density.toFixed(3) + ' per K' : String(bin.count);

  return <div className="extra-lab">
    <div className="visualization-controls">
      <Slider name="Number of bins" value={binCount} min={2} max={9} onChange={setBinCount} />
      <Choice label="Histogram height" value={scale} options={[[ 'count', 'Count'], ['density', 'Density']]} onChange={setScale} />
      <Toggle label="Include flagged 35 °C reading" checked={includeFlagged} onChange={setIncludeFlagged} />
    </div>
    <div aria-live="polite"><Metrics items={[
      ['Values plotted', result.count],
      ['Mean', result.mean.toFixed(2) + ' °C'],
      ['Median', result.median.toFixed(2) + ' °C'],
      ['Range', (Math.max(...values) - Math.min(...values)) + ' K'],
      [density ? 'Density area' : 'Total count', density ? area.toFixed(2) : result.count],
    ]} /></div>
    <Axes responsive label={`Temperature histogram with ${binCount} bins, ${scale} height and ${result.count} plotted readings`}
      xLabel="Temperature (°C)" xDomain={distributionDomain} xTicks={[17, 20, 23, 26, 29, 32, 35]}
      yLabel={density ? 'Density (1/K)' : 'Count'} yDomain={[0, maximum]}
      yTicks={density ? [0, 0.05, 0.10, 0.15, 0.20, 0.25] : [0, 3, 6, 9, 12]}>
      {(x, y, _top, bottom) => result.bins.map(bin =>
        <rect key={bin.left} x={x(bin.left)} y={y(bin[scale])} width={x(bin.right) - x(bin.left)}
          height={bottom - y(bin[scale])} fill={color.teal} stroke="var(--plot)" strokeWidth="1" />)}
    </Axes>
    <details className="visualization-details">
      <summary>Read bin boundaries and heights</summary>
      <ul>{result.bins.map((bin, index) => <li key={bin.left}>
        [{Number(bin.left.toFixed(2))}, {Number(bin.right.toFixed(2))}{index === result.bins.length - 1 ? ']' : ')'} °C · {binLabel(bin)}
      </li>)}</ul>
    </details>
    <p className="lab-caption">The 17–35 °C domain stays fixed and the last bin includes 35 °C. The height scale stays fixed within each mode. The synthetic flag is unresolved, so the checkbox compares two quality policies.</p>
  </div>;
}
