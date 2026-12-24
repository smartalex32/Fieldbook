import React from 'react';
import { LabInstrument } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Takeaway } from '../../../components/lab/SystemPlot.jsx';
import './bench.css';

export function Bench({ children }) {
  return <LabInstrument className="system-lab evaluation-lab">{children}</LabInstrument>;
}

/** One sentence on the current state, then the numbers behind it. */
export function Result({ items, children }) {
  return <div className="evaluation-result" aria-live="polite">
    <Takeaway>{children}</Takeaway>
    <Metrics items={items} />
  </div>;
}

export const percent = value => value === null ? 'Undefined' : (value * 100).toFixed(2) + '%';

export const rate = (value, count, eligible) => value === null ? 'Undefined · 0 eligible' : percent(value) + ' · ' + count + '/' + eligible;
