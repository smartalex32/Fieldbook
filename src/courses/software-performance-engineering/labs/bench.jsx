import React from 'react';
import { LabInstrument } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Takeaway } from '../../../components/lab/SystemPlot.jsx';
import './labs.css';

export { ChipToggle, ControlGroup, Drawing, Curve, FigurePlot, Legend, Playback, PlotStage, Segmented, Select, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
export { Arrow, c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';

/** Lab surface that ends with one sentence on the current state, its numbers and the limits of the model. */
export function Bench({ children, items, result, live = 'polite', caption }) {
  return <LabInstrument className="system-lab perf-lab">
    {children}
    <div aria-live={live}>
      <Takeaway>{result}</Takeaway>
      <Metrics items={items} />
    </div>
    <p className="lab-caption">{caption}</p>
  </LabInstrument>;
}

export const ms = (value, digits = 0) => value.toFixed(digits) + ' ms';
