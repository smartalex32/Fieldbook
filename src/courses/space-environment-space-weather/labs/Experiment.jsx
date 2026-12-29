import React from 'react';
import { Lab, PlotStage, ControlGroup } from '../../../components/lab/LabParts.jsx';

export { Slider, Segmented, Drawing } from '../../../components/lab/LabParts.jsx';

export function Experiment({ title, reading, caption, controls, children }) {
  return <Lab caption={caption}>
    <PlotStage formula={title} status={reading} statusLive>{children}</PlotStage>
    <ControlGroup title="Inputs">{controls}</ControlGroup>
  </Lab>;
}
