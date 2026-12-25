import React from 'react';
import { LabInstrument } from './LabBench.jsx';
import { Metrics } from './PlotKit.jsx';
import { Takeaway } from './SystemPlot.jsx';
import './security-bench.css';

export { ChipToggle, ControlGroup, Legend, Metrics, PlotStage, Segmented, Select, Slider, StagePair } from './LabParts.jsx';
export { Arrow, c, Cross, Device, Drawing, Label, Tick, Wire } from './SystemFigure.jsx';
export * from './SecurityFigure.jsx';

/** Lab on the shared instrument surface, ending with one caption about its limits. */
export function Bench({ children, caption }) {
  return <LabInstrument className="system-lab security-lab">
    {children}
    {caption && <p className="lab-caption">{caption}</p>}
  </LabInstrument>;
}

/** One sentence on the current state, then the numbers behind it. */
export function Result({ items, children }) {
  return <div aria-live="polite" className="security-result">
    <Takeaway>{children}</Takeaway>
    {items && <Metrics items={items} />}
  </div>;
}

export function Actions({ children }) {
  return <div className="security-actions">{children}</div>;
}

export function Action({ primary = false, ...rest }) {
  return <button type="button" className={'button' + (primary ? ' button-primary' : '')} {...rest} />;
}

export const plural = (count, noun, many = noun + 's') => `${count.toLocaleString('en-GB')} ${count === 1 ? noun : many}`;
