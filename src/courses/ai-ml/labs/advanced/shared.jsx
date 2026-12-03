import React from 'react';
import { Axes, Legend, color } from '../../../../components/lab/PlotKit.jsx';
import './controls.css';

export { Metrics, Slider, color } from '../../../../components/lab/PlotKit.jsx';

export { grid, normal, randomSource, softmax } from './numerics.js';

export function Lab({ controls, children, note }) {
  return (
    <div className="extra-lab">
      <div className="lab-controls">{controls}</div>
      {children}
      {note && <p className="lab-caption">{note}</p>}
    </div>
  );
}

export function Select({ name, value, values, onChange }) {
  return (
    <label className="lab-control extra-control">
      <span>{name}</span>
      <select className="ai-ml-lab-select" value={value} onChange={event => onChange(event.target.value)}>
        {values.map(option => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

export function Switch({ name, checked, onChange }) {
  return (
    <label className="lab-control ai-ml-lab-switch">
      <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} />
      <span>{name}</span>
    </label>
  );
}

export function LinePlot({ series, label, xLabel, yLabel, xDomain, yDomain, xTicks, yTicks, point }) {
  return (
    <>
      <Axes
        label={label}
        xLabel={xLabel}
        yLabel={yLabel}
        xDomain={xDomain}
        yDomain={yDomain}
        xTicks={xTicks}
        yTicks={yTicks}
      >
        {(x, y) => (
          <>
            {series.map(({ name, points, tone = color.lime, dashed }) => (
              <polyline
                key={name}
                points={points.map(([a, b]) => x(a) + ',' + y(b)).join(' ')}
                fill="none"
                stroke={tone}
                strokeWidth="2"
                strokeDasharray={dashed ? '5 4' : undefined}
                strokeLinejoin="round"
              />
            ))}
            {point && (
              <circle cx={x(point[0])} cy={y(point[1])} r="5" fill={color.amber} stroke="var(--plot)" strokeWidth="2" />
            )}
          </>
        )}
      </Axes>
      {series.length > 1 && <Legend items={series.map(({ name, tone = color.lime }) => [name, tone])} />}
    </>
  );
}

export function Bars({ items, label, xLabel, yLabel, max, ticks, reference }) {
  return (
    <Axes
      label={label}
      xLabel={xLabel}
      yLabel={yLabel}
      xDomain={[-0.5, items.length - 0.5]}
      yDomain={[0, max]}
      xTicks={[]}
      yTicks={ticks}
    >
      {(x, y) => (
        <>
          {items.map(({ label: name, value, tone = color.lime }, i) => (
            <rect
              key={name}
              x={x(i - 0.32)}
              y={y(value)}
              width={x(0.64) - x(0)}
              height={y(0) - y(value)}
              fill={tone}
              rx="2"
            />
          ))}
          {reference !== undefined && (
            <line x1={x(-0.5)} x2={x(items.length - 0.5)} y1={y(reference)} y2={y(reference)}
              stroke="var(--text)" strokeDasharray="5 4" />
          )}
          {items.map(({ label: name }, i) => (
            <text key={name} x={x(i)} y={y(0) + 18} textAnchor="middle">{name}</text>
          ))}
        </>
      )}
    </Axes>
  );
}

export function Matrix({ values, label, renderCell, toneFor }) {
  const size = values.length;
  const step = 280 / size;
  return (
    <figure className="lab-figure extra-plot square-plot">
      <svg viewBox="0 0 280 280" role="img" aria-label={label}>
        {values.map((row, y) => row.map((value, x) => {
          const left = x * step;
          const top = y * step;
          return (
            <g key={y + ':' + x}>
              <rect x={left} y={top} width={step} height={step} fill={toneFor(value, y, x)} stroke="var(--line)" />
              <text
                x={left + step / 2}
                y={top + step / 2}
                dy=".34em"
                textAnchor="middle"
                style={{ fontSize: Math.min(16, step * 0.31), fill: 'var(--text)' }}
              >
                {renderCell(value, y, x)}
              </text>
            </g>
          );
        }))}
      </svg>
    </figure>
  );
}

export function coolWarm(value, ceiling) {
  if (value === 0) return 'var(--plot)';
  const percent = Math.round(12 + 48 * Math.min(1, Math.abs(value) / ceiling));
  const tone = value > 0 ? color.lime : color.teal;
  return 'color-mix(in srgb, ' + tone + ' ' + percent + '%, var(--plot))';
}
