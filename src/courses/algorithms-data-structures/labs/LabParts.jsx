import React from 'react';
import './algorithms-labs.css';
import { Slider } from '../../../components/lab/PlotKit.jsx';

export function Picker({ label, value, onChange, choices }) {
  return (
    <label className="lab-control extra-control">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {choices.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>
  );
}

export function Stepper({ index, onChange, steps }) {
  return (
    <>
      <div className="algorithm-steps">
        <button type="button" className="button" disabled={index === 0} onClick={() => onChange(index - 1)}>Previous step</button>
        <button type="button" className="button" disabled={index === steps.length - 1} onClick={() => onChange(index + 1)}>Next step</button>
      </div>
      {steps.length > 1 && <Slider name="Step" min={0} max={steps.length - 1} value={index} onChange={onChange} />}
    </>
  );
}

export function StateRow({ label, cells, marked = [] }) {
  return (
    <ol className="algorithm-cells" aria-label={label} role="list">
      {cells.map((cell, index) => (
        <li key={index} data-active={marked.includes(index)}>
          <small>{index}</small>
          <span>{cell}</span>
          {marked.includes(index) && <span className="algorithm-visually-hidden"> (highlighted)</span>}
        </li>
      ))}
    </ol>
  );
}
