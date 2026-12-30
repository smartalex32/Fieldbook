import React, { useState } from 'react';
import { PlotStage } from '../../components/lab/LabBench.jsx';
import { Slider } from '../../components/lab/PlotKit.jsx';
import { ContainerLab, Controls, Scope } from './LabParts.jsx';

export const range = (name, initial, min, max, unit = '', step = 1) => ({ name, initial, min, max, unit, step });
export const choice = (name, initial, ...options) => ({ name, initial, options });

export function Experiment({ controls, calculate, Drawing, height, reading, note, constrain }) {
  const [values, setValues] = useState(() => controls.map((control) => control.initial));
  const model = calculate(...values);
  const result = reading(model);
  return (
    <ContainerLab>
      <PlotStage>
        <svg
          role="img"
          aria-label={result}
          viewBox={`0 0 400 ${typeof height === 'function' ? height(model) : height}`}
          style={{ width: '100%', maxWidth: 540, display: 'block', margin: 'auto' }}
        >
          <Drawing model={model} />
        </svg>
      </PlotStage>
      <Controls>
        {controls.map(({ name, min, max, unit, step, options, enabled }, i) => {
          const value = values[i];
          const change = (v) => {
            const next = values.with(i, v);
            setValues(constrain ? constrain(next) : next);
          };
          return options ? (
            <label key={name} className="lab-control extra-control">
              <span>{name}</span>
              <select disabled={enabled && !enabled(values)} value={value} onChange={(e) => change(e.target.value)}>
                {options.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          ) : (
            <Slider
              key={name}
              name={name}
              min={typeof min === 'function' ? min(values) : min}
              max={max}
              step={step}
              value={value}
              onChange={change}
              format={(v) => `${v} ${unit}`.trim()}
            />
          );
        })}
      </Controls>
      <p className="lab-caption" role="status">
        {result}
      </p>
      <Scope>{note}</Scope>
    </ContainerLab>
  );
}
