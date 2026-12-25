import React from 'react';
import { c } from '../../figures/parts-b.jsx';

export { ChipToggle, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, Segmented, Select, Slider, StagePair, usePlayhead } from '../../../../components/lab/LabParts.jsx';
export * from '../../figures/parts-b.jsx';

/** Number with fixed digits, a true minus sign and a unit. */
export const show = (value, digits = 1, unit = '') => ((Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits).replace(/^-?\d{4,}/, whole => whole.replace(/\B(?=(\d{3})+$)/g, ',')) + (unit && !/^(°$|%|×)/.test(unit) ? ' ' : '') + unit).replace('-', '−');
/** The same with a plus sign above zero. */
export const signed = (value, digits = 1, unit = '') => (value >= 0.5 * 10 ** -digits ? '+' : '') + show(value, digits, unit);
/** A whole number with its word: 1 jump, 2 jumps. For spoken labels. */
export const amount = (count, one, many = one + 's') => `${count} ${Number(count) === 1 ? one : many}`;
export const inUnit = (unit, digits = 0) => value => show(value, digits, unit);

/** Inset for a key that sits inside a drawing frame. */
export const Key = ({ children }) => <div style={{ padding: '0 10px 8px' }}>{children}</div>;

/** Keeps a label at `x` inside a drawing of the given width, for a text of about `chars` characters. */
export const inside = (x, width, chars) => Math.max(chars * 4 + 6, Math.min(width - chars * 4 - 6, x));

export const halo = c.plot;
