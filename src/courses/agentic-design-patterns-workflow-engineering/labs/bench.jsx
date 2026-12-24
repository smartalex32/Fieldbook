import React from 'react';
import { LabInstrument } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Takeaway } from '../../../components/lab/SystemPlot.jsx';
import './bench.css';

export function Bench({ children }) {
  return <LabInstrument className="system-lab agent-lab">{children}</LabInstrument>;
}

/** One sentence on the current state, then the numbers behind it. */
export function Result({ items, children }) {
  return <div aria-live="polite">
    <Takeaway>{children}</Takeaway>
    <Metrics items={items} />
  </div>;
}

export const plural = (count, noun) => `${count} ${noun}${count === 1 ? '' : 's'}`;
