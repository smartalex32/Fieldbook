import React from 'react';

export { ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Metrics, PlotStage, Select, Slider, StagePair } from '../../../components/lab/LabParts.jsx';
export * from '../figures/parts.jsx';

export const hours = value => value + ' h';
export const within = (value, low, high) => Math.min(Math.max(value, low), high);

/** Inset for a key that sits inside a drawing frame. */
export const Key = ({ children }) => <div style={{ padding: '0 10px 8px' }}>{children}</div>;
