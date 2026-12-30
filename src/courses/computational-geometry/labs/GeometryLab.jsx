import React from 'react';
import { Axes, Legend, Metrics } from '../../../components/lab/PlotKit.jsx';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { HaloLabel, svgColors } from '../../../components/lab/FigureKit.jsx';
import './geometry-labs.css';

export { Slider } from '../../../components/lab/PlotKit.jsx';
export { Select } from '../../../components/lab/SystemPlot.jsx';

export function Lab({ formula, status, tone, legend, controls, items, finding, note, children }) {
  return <LabInstrument className="geometry-lab">
    <div className="geometry-workspace">
      <PlotStage formula={formula} status={status} tone={tone}>
        {children}
        {legend && <Legend items={legend} />}
      </PlotStage>
      <div className="geometry-controls">
        {controls}
        <p className="geometry-finding">{finding}</p>
      </div>
    </div>
    <div aria-live="polite" aria-atomic="true"><Metrics items={items} /></div>
    <p className="lab-caption">{note}</p>
  </LabInstrument>;
}

export function Plane({ label, domain = [-4, 4], ticks = [-4, -2, 0, 2, 4], children }) {
  return <Axes label={label} square fitContainer xDomain={domain} yDomain={domain}
    xTicks={ticks} compactXTicks={ticks} yTicks={ticks} xLabel="x (m)" yUnit="y (m)">{children}</Axes>;
}

export function polygonPoints(points, x, y) {
  return points.map(([px, py]) => x(px) + ',' + y(py)).join(' ');
}

export function Mark({ point, x, y, label, tone = svgColors.primary, square = false, dx = 0, below = false, hollow = false }) {
  const cx = x(point[0]);
  const cy = y(point[1]);
  return <g>
    {square
      ? <rect x={cx - 4} y={cy - 4} width="8" height="8" fill={tone} />
      : <circle cx={cx} cy={cy} r="3.25" stroke={tone} strokeWidth={1.5} fill={hollow ? svgColors.plot : tone} />}
    {label && <HaloLabel x={cx + dx} y={cy + (below ? 20 : -10)} className="geometry-label">{label}</HaloLabel>}
  </g>;
}

export function Segment({ points, x, y, tone = svgColors.primary, dashed = false, width = 2 }) {
  return <polyline points={polygonPoints(points, x, y)} fill="none" stroke={tone} strokeWidth={width}
    strokeDasharray={dashed ? '5 4' : undefined} strokeLinecap="round" />;
}
