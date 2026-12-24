import React from 'react';
import { LabInstrument } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Takeaway } from '../../../components/lab/SystemPlot.jsx';
import './bench.css';

export const percent = value => (value * 100).toFixed(1) + '%';

export function Bench({ children }) {
  return <LabInstrument className="system-lab genai-lab">{children}</LabInstrument>;
}

/** One sentence on the current state, then the numbers behind it. */
export function Result({ items, children }) {
  return <div aria-live="polite">
    <Takeaway>{children}</Takeaway>
    <Metrics items={items} />
  </div>;
}

/** Splits text into lines of at most `limit` characters, at spaces where there are any. */
export function wrap(text, limit) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const joined = lines.at(-1) ? lines.at(-1) + ' ' + word : word;
    if (joined.length <= limit || !lines.at(-1)) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  return lines;
}
