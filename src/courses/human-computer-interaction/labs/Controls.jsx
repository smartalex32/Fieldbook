import React from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import './labs.css';

export function Choice({ label, value, onChange, options }) {
  return <label className="ux-control">
    {label}
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
    </select>
  </label>;
}

export function Range({ label, unit, value, onChange, min, max, step = 1 }) {
  return <Slider name={label} value={value} min={min} max={max} step={step}
    format={value => value + ' ' + unit} onChange={onChange} />;
}
