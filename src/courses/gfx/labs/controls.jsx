import React from 'react';
import './gfx-labs.css';

export function Choice({ label, value, onChange, options }) {
  return <label className="gfx-choice">
    <span>{label}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
    </select>
  </label>;
}

export function Toggle({ label, value, onChange }) {
  return <label className="gfx-toggle">
    <input type="checkbox" checked={value} onChange={event => onChange(event.target.checked)} />
    {label}
  </label>;
}
