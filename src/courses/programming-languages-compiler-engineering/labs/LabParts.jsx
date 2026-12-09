import React, { useId, useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { formatError } from '../calx/frontend.js';
import { presets } from '../calx/presets.js';
import './compiler-labs.css';

export function Picker({ label, value, onChange, choices }) {
  return (
    <label className="lab-control compiler-control">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {choices.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>
  );
}

export function Toggle({ label, checked, onChange, description }) {
  return (
    <label className="compiler-toggle">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}{description && <small>{description}</small>}</span>
    </label>
  );
}

// A preset picker plus an editable source box. Inputs are named integer parameters of the top level.
export function SourceEditor({ presetIds, program, rows = 7 }) {
  const { preset, source, inputs, choosePreset: onPreset, editSource: onSource } = program;
  const id = useId();
  return (
    <div className="compiler-source">
      <Picker label="Program preset" value={preset} onChange={onPreset}
        choices={[...presetIds.map((key) => [key, presets[key].title]), ...(preset === 'custom' ? [['custom', 'Edited program']] : [])]} />
      <label className="compiler-field" htmlFor={id}>
        <span>Calx source{inputs.length ? ` (input ${inputs.join(', ')} is an int)` : ''}</span>
        <textarea id={id} value={source} rows={rows} spellCheck="false" autoCapitalize="off" autoCorrect="off"
          maxLength={4000} onChange={(event) => onSource(event.target.value)} />
      </label>
    </div>
  );
}

// Program state shared by the labs. Editing the text keeps the preset's named inputs.
export function useProgram(initialPreset) {
  const [state, setState] = useState(() => ({ preset: initialPreset, source: presets[initialPreset].source, inputs: presets[initialPreset].inputs }));
  return {
    ...state,
    choosePreset: (key) => setState({ preset: key, source: presets[key].source, inputs: presets[key].inputs }),
    editSource: (text) => setState((current) => ({ ...current, source: text, preset: 'custom' })),
  };
}

export function Diagnostics({ errors, ok = 'No diagnostics. The program passed this stage.' }) {
  return (
    <div className="compiler-diagnostics" aria-live="polite">
      {errors.length
        ? <ul>{errors.map((error, index) => <li key={index}><span className="compiler-badge" data-tone="error">Error</span> {formatError(error)}</li>)}</ul>
        : <p><span className="compiler-badge" data-tone="ok">OK</span> {ok}</p>}
    </div>
  );
}

export function Stepper({ index, count, onChange, label = 'Step', unit = 'step' }) {
  const last = Math.max(0, count - 1);
  return (
    <div className="compiler-stepper">
      <div className="compiler-buttons">
        <button type="button" className="button" disabled={index <= 0} onClick={() => onChange(Math.max(0, index - 1))}>Previous {unit}</button>
        <button type="button" className="button" disabled={index >= last} onClick={() => onChange(Math.min(last, index + 1))}>Next {unit}</button>
      </div>
      {count > 1 && <Slider name={label} min={0} max={last} value={Math.min(index, last)} onChange={onChange}
        format={(value) => `${label} ${value + 1} / ${count}`} />}
    </div>
  );
}

export function Listing({ label, lines, active = -1 }) {
  return (
    <div className="compiler-scroll" role="region" aria-label={label} tabIndex={0}>
      <ol className="compiler-listing">
        {lines.map((line, index) => (
          <li key={index} data-active={index === active}>
            <span aria-hidden="true" className="compiler-marker">{index === active ? '→' : ''}</span>
            <code>{line}</code>
            {index === active && <span className="compiler-visually-hidden"> (current)</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Disclosure({ summary = 'Inspect tabular data', children }) {
  return (
    <details className="lab-data-disclosure compiler-disclosure">
      <summary>{summary}</summary>
      {children}
    </details>
  );
}

export function Table({ caption, columns, rows }) {
  return (
    <div className="compiler-scroll" role="region" aria-label={caption} tabIndex={0}>
      <table className="compiler-table">
        <caption>{caption}</caption>
        <thead><tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function Pre({ label, text }) {
  return (
    <div className="compiler-scroll" role="region" aria-label={label} tabIndex={0}>
      <pre className="compiler-pre">{text}</pre>
    </div>
  );
}
