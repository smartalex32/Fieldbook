import React from 'react';
import './labs.css';

export function Select({ name, value, options, onChange }) {
  return <label className="sensor-control">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select>
  </label>;
}

export function Toggle({ name, checked, onChange }) {
  return <label className="sensor-toggle">
    <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} />
    {name}
  </label>;
}
