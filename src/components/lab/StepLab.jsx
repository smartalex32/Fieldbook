import React, { useState } from 'react';
import { LabInstrument } from './LabBench.jsx';
import { Drawing, Legend, Metrics, PlotStage } from './LabParts.jsx';
import { Stepper } from './StepKit.jsx';

/** Step number that stays valid when a control makes the list of steps shorter. */
export function useSteps(initial = 0) {
  const [index, setIndex] = useState(initial);
  return { at: steps => Math.min(index, steps.length - 1), setIndex };
}

/** Lab with one drawing, its key, optional stepping, controls and counts. `draw(width)` returns the picture. */
export function StepLab({ title, status, label, height, inset, draw, legend, steps, index, onStep, children, metrics, caption }) {
  return <LabInstrument className="system-lab step-lab">
    <PlotStage formula={title} status={status}><Drawing inset={inset} label={label} height={height} maxWidth={620}>{draw}</Drawing></PlotStage>
    {legend && <Legend items={legend} />}
    {steps && <Stepper index={index} count={steps.length} onChange={onStep}>{steps[index].message}</Stepper>}
    {children}
    {metrics && <Metrics items={metrics} />}
    <p className="lab-caption">{caption}</p>
  </LabInstrument>;
}
