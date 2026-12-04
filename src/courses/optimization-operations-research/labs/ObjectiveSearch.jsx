import React, { useState } from 'react';
import { Axes, color, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { descend, surfaces, xDomain, yDomain } from './objective-model.js';

function heightGrid(surface, x, y) {
  const columns = 36;
  const rows = 24;
  const dx = (xDomain[1] - xDomain[0]) / columns;
  const dy = (yDomain[1] - yDomain[0]) / rows;
  return Array.from({ length: rows * columns }, (_, i) => {
    const left = xDomain[0] + (i % columns) * dx;
    const bottom = yDomain[0] + Math.floor(i / columns) * dy;
    const height = surface.value(left + dx / 2, bottom + dy / 2);
    const band = Math.min(8, Math.floor((height - surface.minimum[2]) / 0.65));
    return <rect key={i} x={x(left)} y={y(bottom + dy)} width={x(left + dx) - x(left)}
      height={y(bottom) - y(bottom + dy)} fill={color.blue} fillOpacity={0.08 + 0.08 * band} />;
  });
}

export default function ObjectiveSearch({ initialSurface = 'wells' }) {
  const [surface, setSurface] = useState(initialSurface);
  const [startX, setStartX] = useState(-1.2);
  const [startY, setStartY] = useState(0.5);
  const [stepSize, setStepSize] = useState(0.1);
  const [budget, setBudget] = useState(20);
  const result = descend(surface, [startX, startY], stepSize, budget);
  const [minimumX, minimumY, minimum] = result.minimum;
  const [endX, endY] = result.path.at(-1);

  return <div className="extra-lab">
    <div className="lab-controls">
      <label className="lab-control extra-control">
        <span>Objective surface</span>
        <select value={surface} onChange={event => setSurface(event.target.value)}>
          {Object.entries(surfaces).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <Slider name="Start x" min={-1.5} max={1.5} step={0.05} value={startX} onChange={setStartX} />
      <Slider name="Start y" min={-1} max={1} step={0.05} value={startY} onChange={setStartY} />
      <Slider name="Step size" min={0.025} max={0.6} step={0.025} value={stepSize} onChange={setStepSize} />
      <Slider name="Step budget" min={0} max={40} value={budget} onChange={setBudget} />
    </div>
    <Axes square label="Sampled objective heights, descent path and certified minimum"
      xLabel="Normalised x" yLabel="Normalised y" xDomain={xDomain} yDomain={yDomain}
      xTicks={[-1.5, -1, -0.5, 0, 0.5, 1, 1.5]} yTicks={[-1, -0.5, 0, 0.5, 1]}>
      {(x, y) => <>
        <g aria-hidden="true">{heightGrid(surfaces[surface], x, y)}</g>
        <polyline points={result.path.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')}
          stroke={color.lime} strokeWidth="2.5" fill="none" />
        <rect x={x(minimumX) - 5} y={y(minimumY) - 5} width="10" height="10"
          fill="var(--plot)" stroke="var(--text)" strokeWidth="2" />
        {result.path.map(([a, b], i) => <circle key={i} cx={x(a)} cy={y(b)} r={i === 0 ? 4 : 2}
          fill={color.lime} stroke="var(--plot)" />)}
        <circle cx={x(endX)} cy={y(endY)} r="4" fill={color.amber} stroke="var(--plot)" />
      </>}
    </Axes>
    <Legend items={[
      ['Objective bands (stronger blue is higher)', color.blue],
      ['Descent path', color.lime],
      ['Last iterate (circle)', color.amber],
      ['Analytical minimum (square)', 'var(--text)'],
    ]} />
    <Metrics items={[
      ['Search status', result.status],
      ['Steps taken', result.path.length - 1],
      ['Final objective', result.value.toFixed(4)],
      ['Analytical minimum', minimum.toFixed(4)],
      ['Objective above minimum', Math.max(0, result.value - minimum).toFixed(4)],
      ['Final gradient norm', result.gradientNorm.toExponential(2)],
    ]} />
  </div>;
}
