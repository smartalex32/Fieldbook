import React from 'react';
import { Arrow } from '../../../components/lab/SystemFigure.jsx';
import { Curve } from '../../../components/lab/FigurePlot.jsx';
import { runsInside } from './drawing-helpers.js';

export { ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, samples, Segmented, Select, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
export { Key, PlayCycle, useCycle } from '../../../components/lab/RadioFigure.jsx';
export * from '../figures/parts.jsx';

/** Curve that breaks where it leaves the chart. With `marks`, an arrow at the top edge shows each place where it goes higher. */
export function ClippedCurve({ points, low, high, px, py, marks = false, tone, ...rest }) {
  const { runs, beyond } = runsInside(points, low, high);
  const [first, last] = [px(points[0][0]) + 6, px(points.at(-1)[0]) - 6];
  return <>{runs.map((run, k) => <Curve key={k} points={run} px={px} py={py} tone={tone} {...rest} />)}
    {marks && beyond.filter(({ side }) => side > 0).map(({ x }) => { const at = Math.min(last, Math.max(first, px(x))); return <Arrow key={x} x1={at} y1={py(high) + 20} x2={at} y2={py(high) + 1} color={tone} width={2.6} />; })}</>;
}
