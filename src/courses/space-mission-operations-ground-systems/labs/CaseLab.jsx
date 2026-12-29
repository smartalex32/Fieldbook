import React from 'react';
import { Drawing, PlotStage } from '../../../components/lab/LabParts.jsx';
import { OpsLab, Controls, Scope } from './LabParts.jsx';

export { Slider, Segmented } from '../../../components/lab/LabParts.jsx';

export function CaseLab({ title, reading, label, height, controls, children, note }) {
  return (
    <OpsLab>
      <PlotStage formula={title} status={reading} statusLive>
        <Drawing height={height} label={label} maxWidth={580}>
          {children}
        </Drawing>
      </PlotStage>
      <Controls>{controls}</Controls>
      <Scope>{note}</Scope>
    </OpsLab>
  );
}
