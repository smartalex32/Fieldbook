import React from 'react';
import { Slider } from '../../../components/lab/LabParts.jsx';

export { ChipToggle, ControlGroup, Drawing, Lab, Legend, Metrics, PlotStage, Select, Slider, StagePair } from '../../../components/lab/LabParts.jsx';
export { Ledger } from '../../../components/lab/SystemPlot.jsx';
export * from '../figures/parts.jsx';

export const percent = value => value.toFixed(1).replace('-', '−') + '%';
export const wholePercent = value => String(value).replace('-', '−') + '%';
export const yearsText = value => value + (value === 1 ? ' year' : ' years');
export const signed = (value, digits = 2) => (value >= 0.5 * 10 ** -digits ? '+' : '') + (Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits).replace('-', '−');

/** Yearly discount rate, with one name in every lab of the course. */
export const Rate = ({ value, onChange, max = 12 }) => <Slider name="Annual discount rate" min={0} max={max} step={0.5} value={value} format={percent} onChange={onChange} />;

/** Inset for a key that sits inside a drawing frame. */
export const Key = ({ children }) => <div style={{ padding: '0 10px 8px' }}>{children}</div>;

/** Bar inside a chart, drawn upwards or downwards from `from` to `to`. */
export const Block = ({ px, py, at, half, from = 0, to, color, dash, opacity = 0.32 }) => <rect x={px(at) - half} y={Math.min(py(from), py(to))} width={2 * half} height={Math.abs(py(to) - py(from))}
  fill={color} fillOpacity={dash ? 0.04 : opacity} stroke={color} strokeWidth="1.6" strokeDasharray={dash} />;
