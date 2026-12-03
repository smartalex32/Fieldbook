import React from 'react';
import './quality-labs.css';

export function CasePicker({ label, cases, selected, onChange }) {
  return <fieldset className="quality-controls">
    <legend>{label}</legend>
    <div className="quality-options">
      {cases.map(({ depth }) => (
        <label className="quality-choice" key={depth}>
          <input type="checkbox" checked={selected.includes(depth)} onChange={event => {
            onChange(event.target.checked ? [...selected, depth] : selected.filter(value => value !== depth));
          }} />
          {depth} mm
        </label>
      ))}
    </div>
  </fieldset>;
}

export function ResultList({ label, children }) {
  return <ul className="quality-results" aria-label={label}>{children}</ul>;
}
