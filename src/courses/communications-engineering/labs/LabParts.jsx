import React, { useState } from 'react';
import { ControlGroup, Segmented } from '../../../components/lab/LabParts.jsx';
import { Dot } from '../figures/parts.jsx';

export { ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, samples, Segmented, Select, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
export { Key, PlayCycle, useCycle } from '../../../components/lab/RadioFigure.jsx';
export * from '../figures/parts.jsx';

/** Two labs that share one place in a lesson. Each part is [id, name, Component], and the component draws the chooser first. */
export function Parts({ parts }) {
  const [chosen, setChosen] = useState(parts[0][0]);
  const [, , Part] = parts.find(([id]) => id === chosen);
  return <Part chooser={<ControlGroup title="Experiment"><Segmented label="Part" value={chosen} options={parts.map(([id, name]) => [id, name])} onChange={setChosen} /></ControlGroup>} />;
}

/** Upright line with a dot, from the zero line to a value. */
export const Stem = ({ x, zero, y, color, open, r = 4.5 }) => <g><path d={`M${x} ${zero}V${y}`} stroke={color} strokeWidth="2.6" /><Dot x={x} y={y} r={r} color={color} open={open} /></g>;
