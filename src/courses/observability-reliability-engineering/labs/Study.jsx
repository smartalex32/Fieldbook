import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Select, SystemLab, Takeaway } from '../../../components/lab/SystemPlot.jsx';

export const slider = (name, initial, min, max, unit = '', step = 1) => ({ name, initial, min, max, unit, step });
export const select = (name, initial, ...values) => ({ name, initial, options: values.map((v) => [v, v]) });

export function Study({ controls, model, Drawing, height, reading, limit, constrain }) {
  const [values, setValues] = useState(() => controls.map((c) => c.initial));
  const result = model(...values);
  const text = reading(result);
  return (
    <SystemLab>
      <PlotStage>
        <svg
          role="img"
          aria-label={text}
          viewBox={`0 0 400 ${height}`}
          style={{ display: 'block', width: '100%', maxWidth: 550, margin: 'auto' }}
        >
          <Drawing model={result} />
        </svg>
      </PlotStage>
      <ControlGroup title="Change the example">
        {controls.map(({ name, options, min, max, step, unit }, i) => {
          const value = values[i];
          const onChange = (v) => {
            const next = values.with(i, v);
            setValues(constrain ? constrain(next) : next);
          };
          return options ? (
            <Select key={name} {...{ name, options, value, onChange }} />
          ) : (
            <Slider
              key={name}
              {...{ name, min, step, value, onChange }}
              max={typeof max === 'function' ? max(values) : max}
              format={(v) => `${v.toLocaleString('en')} ${unit}`.trim()}
            />
          );
        })}
      </ControlGroup>
      <Takeaway>
        <span role="status">{text}</span>
      </Takeaway>
      <p className="lab-caption">{limit}</p>
    </SystemLab>
  );
}
