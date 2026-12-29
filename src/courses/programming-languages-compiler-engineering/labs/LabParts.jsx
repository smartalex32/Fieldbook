import React, { useId, useState } from 'react';
import { Stepper } from '../../../components/lab/StepKit.jsx';
import { LabInstrument } from '../../../components/lab/LabBench.jsx';
import { Drawing, Legend, Metrics, PlotStage, Select } from '../../../components/lab/LabParts.jsx';
import { formatError } from '../calx/frontend.js';
import { presets } from '../calx/presets.js';
import '../../../components/lab/step-kit.css';
import './compiler-labs.css';

export { ChipToggle, Segmented, Select, Slider } from '../../../components/lab/LabParts.jsx';
export { useSteps } from '../../../components/lab/StepLab.jsx';

/** Lab with one picture. `picture(width)` returns { h, el }. `view` replaces the picture with a listing. */
export function CompilerLab({ title, status, tone, label, picture, inset, view, legend, steps, index, onStep, said, controls, children, metrics, details, caption }) {
  return <LabInstrument className="system-lab step-lab compiler-lab">
    <PlotStage formula={title} status={status} tone={tone}>{view ?? <Drawing inset={inset} label={label} height={w => picture(w).h} maxWidth={620}>{w => picture(w).el}</Drawing>}</PlotStage>
    {legend && <Legend items={legend} />}
    {steps?.length > 0 && <Stepper index={index} count={steps.length} onChange={onStep}>{steps[index].message}</Stepper>}
    {said && <p className="step-kit-said" role="status">{said}</p>}
    {controls}
    {children}
    {metrics && <Metrics items={metrics} />}
    {details}
    <p className="lab-caption">{caption}</p>
  </LabInstrument>;
}

/** Program state shared by the labs. Editing the text keeps the preset's named inputs. */
export function useProgram(initialPreset, onChange = () => {}) {
  const from = key => ({ preset: key, source: presets[key].source, inputs: presets[key].inputs });
  const [state, setState] = useState(() => from(initialPreset));
  return {
    ...state,
    choosePreset: key => { setState(from(key)); onChange(); },
    editSource: source => { setState(current => ({ ...current, source, preset: 'custom' })); onChange(); },
  };
}

/** Preset list and an editable source box. Inputs are named integer parameters of the top level. */
export function SourceEditor({ presetIds, program: { preset, source, inputs, choosePreset, editSource }, rows = 6 }) {
  const id = useId();
  return <div className="compiler-source">
    <Select name="Program preset" value={preset} onChange={choosePreset}
      options={[...presetIds.map(key => [key, presets[key].title]), ...(preset === 'custom' ? [['custom', 'Edited program']] : [])]} />
    <label className="compiler-field" htmlFor={id}>
      <span>Calx source{inputs.length ? ` (input ${inputs.join(', ')} is an int)` : ''}</span>
      <textarea id={id} value={source} rows={rows} spellCheck="false" autoCapitalize="off" autoCorrect="off" maxLength={4000} onChange={event => editSource(event.target.value)} />
    </label>
  </div>;
}

/** An error in one sentence, with quotation marks around the source text it names. */
export const plainError = error => formatError(error).replaceAll(/`([^`]*)`/g, '“$1”');

export function Diagnostics({ errors, ok = 'No errors. The program passed this stage.' }) {
  return <div className="compiler-diagnostics" aria-live="polite">
    {errors.length ? <ul>{errors.map((error, index) => <li key={index}><Badge tone="error">Error</Badge> {plainError(error)}</li>)}</ul> : <p><Badge tone="ok">OK</Badge> {ok}</p>}
  </div>;
}

export const Badge = ({ tone, children }) => <span className="compiler-badge" data-tone={tone}>{children}</span>;

/** Generated text. `mark(line)` names the kind of a line, which tints it like the key says. */
export function Listing({ label, text, mark = () => undefined }) {
  return <div className="compiler-scroll" role="region" aria-label={label} tabIndex={0}>
    <ol className="compiler-listing">{text.split('\n').map((line, index) => <li key={index} data-kind={mark(line)}><code>{line || ' '}</code></li>)}</ol>
  </div>;
}

export function Disclosure({ summary, children }) {
  return <details className="lab-data-disclosure compiler-disclosure"><summary>{summary}</summary>{children}</details>;
}

export function Table({ caption, columns, rows }) {
  return <div className="compiler-scroll" role="region" aria-label={caption} tabIndex={0}>
    <table className="compiler-table">
      <caption>{caption}</caption>
      <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, k) => <td key={k}>{cell}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}
