import React from 'react';
import { Lab, PlotStage, Schematic } from './LabParts.jsx';

export default function Experiment({ title, status, height, children, ...props }) {
  return (
    <Lab {...props}>
      <PlotStage formula={title} status={status} statusLive>
        <Schematic width={400} height={height} label={title + '. ' + status}>
          {children}
        </Schematic>
      </PlotStage>
    </Lab>
  );
}
