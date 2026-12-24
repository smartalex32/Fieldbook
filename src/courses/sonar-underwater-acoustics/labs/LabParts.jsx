import React from 'react';

export { ChipToggle, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, PlotStage, Select, Slider, StagePair } from '../../../components/lab/LabParts.jsx';
export { Colorbar, interpolatePalette, Raster } from '../../../components/lab/PlotKit.jsx';
export { AngleArc, Arrow, Bed, Boat, burst, c, Curve, Guide, Hydrophone, Label, Mark, samples, School, Span, tone, Towfish } from '../figures/parts.jsx';

/** Number with fixed digits, a true minus sign and a unit. */
export const show = (value, digits = 1, unit = '') => ((Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits) + (unit && !/^[°%×]/.test(unit) ? ' ' : '') + unit).replace('-', '−');
/** The same with a plus sign for a gain. */
export const signed = (value, digits = 1, unit = '') => (value >= 0.5 * 10 ** -digits ? '+' : '') + show(value, digits, unit);
export const inUnit = (unit, digits = 0) => value => show(value, digits, unit);

/** Inset for a key that sits inside a drawing frame. */
export const Key = ({ children }) => <div style={{ padding: '0 10px 8px' }}>{children}</div>;

/** Line broken with a small zigzag where a tall drawing leaves out some depth. */
export const Break = ({ x1, x2, y }) => <path d={`M${x1} ${y}` + Array.from({ length: Math.floor((x2 - x1) / 12) }, (_, k) => `l6 ${k % 2 ? 5 : -5}l6 ${k % 2 ? -5 : 5}`).join('')} fill="none" stroke="var(--plot)" strokeWidth="5" />;
