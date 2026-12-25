import React from 'react';
import { LabInstrument } from './LabBench.jsx';
import { Metrics } from './PlotKit.jsx';
import { Takeaway } from './SystemPlot.jsx';
import './project-lab.css';

export { ChipToggle, ControlGroup, PlotStage, Segmented, StagePair } from './LabBench.jsx';
export { Legend, Slider } from './PlotKit.jsx';
export { Select } from './SystemPlot.jsx';
export { Drawing } from './SystemFigure.jsx';
export * from './ProjectFigure.jsx';

/** Lab for the systems lifecycle courses. `result` is one sentence on the current state, `items` are the numbers behind it. */
export function ProjectLab({ children, result, items, caption }) {
  return <LabInstrument className="system-lab project-lab">
    {children}
    <div aria-live="polite">
      <Takeaway>{result}</Takeaway>
      <Metrics items={items} />
    </div>
    <p className="lab-caption">{caption}</p>
  </LabInstrument>;
}

/** Key below a drawing, inset from the stage border. */
export function Key({ children }) {
  return <div className="project-key">{children}</div>;
}

/** Moves through a fixed sequence. `step` counts the steps already shown. */
export function Steps({ step, count, first = 0, onStep, children }) {
  return <div className="project-steps">
    <button type="button" className="button" disabled={step <= first} onClick={() => onStep(first)}>Start again</button>
    <button type="button" className="button" disabled={step >= count} onClick={() => onStep(step + 1)}>Next step</button>
    <span>{children ?? `Step ${step} of ${count}`}</span>
  </div>;
}

export const plural = (count, noun, many = noun + 's') => `${count.toLocaleString('en-GB')} ${count === 1 ? noun : many}`;
/** Number with fixed digits and a true minus sign. */
export const show = (value, digits = 1) => (Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits }).replace('-', '−');
