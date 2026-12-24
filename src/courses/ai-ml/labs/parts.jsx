import React from 'react';
import { LabInstrument } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import './ml-labs.css';

/** Fixed decimals with a real minus sign, and no sign on a value that rounds to zero. */
export const fixed = (value, digits = 2) => {
  const text = value.toFixed(digits);
  return Number(text) === 0 ? text.replace('-', '') : text.replace('-', '−');
};
export const percent = (value, digits = 0) => fixed(value * 100, digits) + '%';

/** Whole percent that never claims all or nothing when the value only comes close. */
export const roughPercent = value => value > 0.995 && value < 1 ? 'more than 99%' : value > 0 && value < 0.005 ? 'less than 1%' : percent(value);

/** Two figures for readable sizes, and a power of ten beyond that. */
export const magnitude = value => {
  if (value === 0 || (value >= 0.001 && value < 10000)) return Number(value.toPrecision(2)).toLocaleString('en-GB', { maximumFractionDigits: 6 });
  const [digits, power] = value.toExponential(1).split('e');
  return `${digits} × 10${[...power.replace('+', '')].map(sign => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(sign)]).join('')}`;
};

/** Slider over a short list of values that are not evenly spaced. */
export function StepSlider({ name, values, value, format = String, onChange }) {
  return <Slider name={name} value={values.indexOf(value)} min={0} max={values.length - 1}
    format={index => format(values[index])} onChange={index => onChange(values[index])} />;
}

/**
 * Shared order for the course's labs: drawings and controls, then one sentence about
 * the current state, the numbers, and what the model leaves out.
 */
export function MlLab({ message, metrics, caption, quiet = false, children }) {
  return <LabInstrument className="ml-lab">
    {children}
    <div aria-live={quiet ? 'off' : 'polite'}>
      <p className="ml-lab-message">{message}</p>
      <Metrics items={metrics} />
    </div>
    <p className="lab-caption">{caption}</p>
  </LabInstrument>;
}
