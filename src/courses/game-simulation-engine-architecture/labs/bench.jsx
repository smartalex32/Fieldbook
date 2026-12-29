import React from 'react';
import { LabInstrument } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Takeaway } from '../../../components/lab/SystemPlot.jsx';
import './labs.css';

export { ChipToggle, ControlGroup, Drawing, Curve, FigurePlot, Legend, Playback, PlotStage, samples, Segmented, Select, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
export { c } from '../../../components/lab/SystemFigure.jsx';

/** Lab surface that ends with one sentence on the current state, its numbers and the limits of the model. `after` holds rarely used tools below the numbers. */
export function Bench({ children, items, result, live = 'polite', caption, after }) {
  return <LabInstrument className="system-lab engine-lab">
    {children}
    <div aria-live={live}>
      <Takeaway>{result}</Takeaway>
      <Metrics items={items} />
    </div>
    {after}
    <p className="lab-caption">{caption}</p>
  </LabInstrument>;
}

export const metres = (digits = 1) => value => value.toFixed(digits).replace('-', '−') + ' m';
export const path = points => 'M' + points.map(p => p.map(value => value.toFixed(1)).join(' ')).join('L');
