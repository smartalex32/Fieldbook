import React from 'react';

export function SelectControl({ label, value, options, onChange }) {
  return <label className="lab-control extra-control">
    <span>{label}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
    </select>
  </label>;
}

export function Trace({ points, x, y, tone, dashed, opacity }) {
  const path = points.map(([time, value], index) => (index === 0 ? 'M' : 'L') + x(time) + ',' + y(value)).join(' ');
  return <path d={path} fill="none" stroke={tone} strokeWidth="1.8" strokeDasharray={dashed ? '5 4' : undefined}
    opacity={opacity} vectorEffect="non-scaling-stroke" />;
}
