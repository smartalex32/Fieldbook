import React, { useState } from 'react';
import { Axes, color, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { evaluateMix } from './linear-model.js';

const domain = [0, 8];
const ticks = [0, 2, 4, 6, 8];
const decimal = value => Number(value.toFixed(3)).toString();

// Clip a positive-coefficient boundary to the square plot.
function boundary(a, b, limit) {
  if (limit < 0 || limit > 8 * (a + b)) return [];
  const x0 = Math.max(0, (limit - 8 * b) / a);
  const x1 = Math.min(8, limit / a);
  return [[x0, (limit - a * x0) / b], [x1, (limit - a * x1) / b]];
}

export default function FeasibleRegion({ initialCapacity = 8 }) {
  const [capacity, setCapacity] = useState(initialCapacity);
  const [minimum, setMinimum] = useState(0);
  const [maxRepairs, setMaxRepairs] = useState(8);
  const [inspectionValue, setInspectionValue] = useState(3);
  const { vertices, maximizers, score } = evaluateMix({ capacity, minimum, maxRepairs, inspectionValue });
  const boundaries = [
    { label: 'Operator (solid)', tone: color.blue, dash: '', points: boundary(2, 1, 8) },
    { label: 'Instrument (dashed)', tone: color.teal, dash: '7 4', points: boundary(1, 2, capacity) },
    { label: 'Minimum total (dotted)', tone: color.amber, dash: '2 4', points: boundary(1, 1, minimum) },
    { label: 'Repair limit (dash-dot)', tone: color.muted, dash: '9 3 2 3', points: [[0, maxRepairs], [8, maxRepairs]] },
  ];
  if (score !== null) boundaries.push({
    label: 'Best score (long dash)', tone: 'var(--text)', dash: '12 5', points: boundary(inspectionValue, 2, score),
  });

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Instrument capacity (h)" min={0} max={18} value={capacity} onChange={setCapacity} />
      <Slider name="Minimum total (batches)" min={0} max={8} step={0.25} value={minimum} onChange={setMinimum} />
      <Slider name="Maximum repairs (batches)" min={0} max={8} step={0.5} value={maxRepairs} onChange={setMaxRepairs} />
      <Slider name="Value of one inspection batch" min={1} max={6} step={0.5} value={inspectionValue} onChange={setInspectionValue} />
    </div>
    <Axes square label="Feasible mix, resource constraints and best objective contour"
      xLabel="Inspections (batches)" yLabel="Repairs (batches)"
      xDomain={domain} yDomain={domain} xTicks={ticks} yTicks={ticks}>
      {(x, y) => {
        const points = values => values.map(([a, b]) => `${x(a)},${y(b)}`).join(' ');
        return <>
          {vertices.length > 1 && <polygon points={points(vertices)} fill={color.lime}
            fillOpacity="0.17" stroke={color.lime} strokeWidth="3" />}
          {boundaries.map(({ label, points: line, tone, dash }) => <polyline key={label}
            points={points(line)} fill="none" stroke={tone} strokeDasharray={dash} strokeWidth="1.5" />)}
          {vertices.map(([a, b]) => <circle key={`${a},${b}`} cx={x(a)} cy={y(b)} r="2.5" fill={color.lime} />)}
          {maximizers.map(([a, b]) => <circle key={`${a},${b}`} cx={x(a)} cy={y(b)} r="5"
            stroke="var(--text)" strokeWidth="1.5" fill={color.lime} />)}
        </>;
      }}
    </Axes>
    <Legend items={[['Feasible region and vertices', color.lime], ...boundaries.map(({ label, tone }) => [label, tone])]} />
    <Metrics items={[
      ['Status', score === null ? 'Infeasible' : 'Optimal by vertices'],
      ['Feasible vertices', vertices.length],
      ['Best score (points)', score === null ? '—' : decimal(score)],
      ['Best vertices', maximizers.length ? maximizers.map(point => `(${point.map(decimal).join(', ')})`).join(' and ') : '—'],
    ]} />
  </div>;
}
