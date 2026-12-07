import React from 'react';
import './visualization-labs.css';

export function Choice({ label, value, options, onChange }) {
  return <label className="visualization-choice">
    <span>{label}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
    </select>
  </label>;
}

export function Toggle({ label, checked, onChange }) {
  return <label className="visualization-toggle">
    <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} />
    <span>{label}</span>
  </label>;
}
