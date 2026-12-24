import React from 'react';
import { LabInstrument } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Takeaway } from '../../../components/lab/SystemPlot.jsx';
import './bench.css';

export function Bench({ children }) {
  return <LabInstrument className="system-lab data-lab">{children}</LabInstrument>;
}

/** One sentence on the current state, then the numbers behind it. */
export function Result({ items, children }) {
  return <div aria-live="polite">
    <Takeaway>{children}</Takeaway>
    <Metrics items={items} />
  </div>;
}

/** Minutes after midnight as a clock time. */
export const clock = minutes => Math.floor(minutes / 60) + ':' + String(minutes % 60).padStart(2, '0');
