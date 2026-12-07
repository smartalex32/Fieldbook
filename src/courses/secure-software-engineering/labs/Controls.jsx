import React from 'react';
import './labs.css';

export function Choice({ label, value, onChange, options }) {
  return (
    <label className="lab-control cedar-control">
      {label}
      <select value={value} onChange={event => onChange(event.target.value)}>
        {options.map(({ id, label: name }) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>
  );
}

export function IntegerInput({ label, value, onChange }) {
  return (
    <label className="lab-control cedar-control">
      {label}
      <input type="number" step="1" value={value} onChange={event => onChange(event.target.value)} />
    </label>
  );
}
