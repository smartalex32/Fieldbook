import React from 'react';

export { ChipToggle, ControlGroup, Drawing, Lab, Legend, Metrics, PlotStage, Select, Slider, StagePair } from '../../../components/lab/LabParts.jsx';
export * from '../figures/parts.jsx';

export const percent = (share, digits = 0) => (share * 100).toFixed(digits) + '%';

/** Inset for a key that sits inside a drawing frame. */
export const Key = ({ children }) => <div style={{ padding: '0 10px 8px' }}>{children}</div>;
