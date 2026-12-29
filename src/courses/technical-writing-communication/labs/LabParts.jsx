import React from 'react';

export { ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Metrics, PlotStage, Segmented, Select, Slider } from '../../../components/lab/LabParts.jsx';
export * from '../figures/parts.jsx';

/** Inset for a key that sits inside a drawing frame. */
export const Key = ({ children }) => <div style={{ padding: '0 10px 8px' }}>{children}</div>;
export const secs = value => value + ' s';
export const within = (value, low, high) => Math.min(Math.max(value, low), high);
