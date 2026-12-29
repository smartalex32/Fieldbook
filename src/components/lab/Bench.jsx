import React from 'react';
import { LabInstrument } from './LabBench.jsx';
import { Metrics } from './PlotKit.jsx';
import { Takeaway } from './SystemPlot.jsx';
import './bench.css';

/** One-column lab with room for buttons and form controls. */
export function Bench({ children, caption }) {
  return <LabInstrument className="system-lab story-lab">
    {children}
    {caption && <p className="lab-caption">{caption}</p>}
  </LabInstrument>;
}

/** One sentence on the current state, then the numbers behind it. */
export function Result({ items, children }) {
  return <div aria-live="polite">
    <Takeaway>{children}</Takeaway>
    <Metrics items={items} />
  </div>;
}

/** Row of ordinary buttons for things the learner does. */
export function Actions({ children }) {
  return <div className="story-lab-actions">{children}</div>;
}
