import React from 'react';

export function Select({ name, value, onChange, options }) {
  return <label className="lab-control">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, title]) => <option key={key} value={key}>{title}</option>)}
    </select>
  </label>;
}

export function Toggle({ name, checked, onChange }) {
  return <label><input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} /> {name}</label>;
}

export const percent = value => (value * 100).toFixed(1) + '%';
