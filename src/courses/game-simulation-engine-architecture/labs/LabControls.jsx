import React from 'react';
import './lab.css';

export function Choice({ label, value, options, onChange }) {
  return <label className="engine-choice">
    <span>{label}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
    </select>
  </label>;
}

export function LabControls({ children }) {
  return <div className="engine-controls">{children}</div>;
}

export function metres(value) {
  return value.toFixed(3) + ' m';
}
