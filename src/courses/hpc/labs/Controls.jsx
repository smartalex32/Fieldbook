import React from 'react';

export function Select({ name, value, onChange, options }) {
  return <label className="lab-control hpc-select">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select>
  </label>;
}

export function Action({ children, onClick, disabled }) {
  return <button className="button" type="button" onClick={onClick} disabled={disabled}>{children}</button>;
}
