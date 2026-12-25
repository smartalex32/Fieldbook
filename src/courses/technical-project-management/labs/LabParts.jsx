import React from 'react';

export { ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Metrics, PlotStage, Segmented, Select, Slider, StagePair } from '../../../components/lab/LabParts.jsx';
export * from '../figures/parts.jsx';

/** Inset for a key that sits inside a drawing frame. */
export const Key = ({ children }) => <div style={{ padding: '0 10px 8px' }}>{children}</div>;
export const days = value => `${Number(value.toFixed(3))} working ${value === 1 ? 'day' : 'days'}`;
export const shortDays = value => value + (value === 1 ? ' day' : ' days');
export const onDay = value => 'Day ' + value;
export const thousands = value => `€${Number(value.toFixed(1))}k`;
export const signedThousands = value => (value < 0 ? '−' : value > 0 ? '+' : '') + thousands(Math.abs(value));
export const within = (value, low, high) => Math.min(Math.max(value, low), high);
