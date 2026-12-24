import React from 'react';
import { LabInstrument, PlaybackBar } from './LabBench.jsx';

export { ChipToggle, ControlGroup, PlaybackBar, PlotStage, Segmented, StagePair, usePlayhead } from './LabBench.jsx';
export { Legend, Metrics, Slider } from './PlotKit.jsx';
export { Select } from './SystemPlot.jsx';
export { Dimension } from './FigureKit.jsx';
export { Curve, FigurePlot, linePath, samples } from './FigurePlot.jsx';
export { Arrow, Box, c, Cross, Drawing, Label, Tick, Wire } from './SystemFigure.jsx';

/** Lab on the shared instrument surface, ending with one caption. */
export function Lab({ children, caption }) {
  return <LabInstrument className="system-lab">
    {children}
    <p className="lab-caption">{caption}</p>
  </LabInstrument>;
}

/** Formats a number with a true minus sign, fixed digits and a unit. */
export const inUnit = (unit, digits = 2) => value => `${(Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits).replace('-', '−')}${unit === '°' ? '' : ' '}${unit}`;
export const angleText = value => `${String(value).replace('-', '−')}°`;
export const pointText = point => `(${point.map(value => inUnit('')(value).trim()).join(', ')}) m`;

export function Playback({ clock, stepLabel, readout }) {
  return <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel={stepLabel} readout={readout} />;
}
