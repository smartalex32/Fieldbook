import React, { useState } from 'react';

export function useSettings(defaults, options) {
  const [settings, setSettings] = useState(() => ({ ...defaults, ...options }));
  return [settings, (key, value) => setSettings(current => ({ ...current, [key]: value }))];
}

export const quantity = (value, unit, digits = 2) => Number.isFinite(value) ? `${value.toFixed(digits)} ${unit}` : 'Unavailable';
export const percent = value => quantity(value * 100, '%', 1);

export function Select({ name, value, onChange, options }) {
  return <label className="lab-control extra-control">
    {name}
    <select value={value} onChange={event => onChange(event.target.value)}>
      {Object.entries(options).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select>
  </label>;
}

/** Smallest of 1, 2 or 5 times a power of ten that is at least `value`, for stable chart ranges. */
export function niceMax(value) {
  const unit = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 5, 10].map(factor => factor * unit).find(limit => limit >= value * 0.999999);
}

export const polyline = (points, x, y) => points.map(([a, b]) => `${x(a)},${y(b)}`).join(' ');
