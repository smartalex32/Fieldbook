import React from 'react';

export { ChipToggle, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, Segmented, Select, Slider, StagePair, usePlayhead } from '../../../../components/lab/LabParts.jsx';
export { AngleArc, Area, Arrow, Bar, bearing, Boat, Building, bump, Buoy, c, Cross, Curve, Dish, Dots, Echo, Fronts, Grid, Guide, Land, Line, linePath, Mark, Note, Plane, RainCloud, samples, Sent, Span, spread, tone, Turn, wavePath, Wedge } from '../../figures/parts-a.jsx';

/** Number with fixed digits, grouped thousands, a true minus sign and a unit. */
const grouped = text => text.replace(/^-?\d+/, whole => whole.replace(/\B(?=(\d{3})+$)/g, ','));
export const show = (value, digits = 1, unit = '') => (value === Infinity ? '∞' : grouped((Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits)) + (unit && !/^[°%×]/.test(unit) ? ' ' : '') + unit).replace('-', '−');
/** The same with a plus sign above zero. */
export const signed = (value, digits = 1, unit = '') => (value >= 0.5 * 10 ** -digits ? '+' : '') + show(value, digits, unit);
export const inUnit = (unit, digits = 0) => value => show(value, digits, unit);
export const withCommas = value => Math.round(value).toLocaleString('en-GB');
/** A power ratio with grouped digits. Ratios below one read as "1 to 8,100". */
export const asRatio = ratio => { const size = Math.max(ratio, 1 / ratio); const text = size < 9.95 ? show(size, 1) : withCommas(Number(size.toPrecision(size < 1000 ? 3 : 2))); return ratio < 0.995 ? `1 to ${text}` : text; };

/** Scales that keep both directions equal, for a map or a section: [x to pixels, y to pixels, pixels in a unit]. */
export function evenScale(box, [x0, x1], [y0, y1]) {
  const size = Math.min(box.w / (x1 - x0), box.h / (y1 - y0));
  const left = box.x + (box.w - size * (x1 - x0)) / 2;
  const base = box.y + (box.h + size * (y1 - y0)) / 2;
  return [x => left + size * (x - x0), y => base - size * (y - y0), size];
}

/** Inset for a key that sits inside a drawing frame. */
export const Key = ({ children }) => <div style={{ padding: '0 10px 8px' }}>{children}</div>;

/** Text of the current step, for sighted readers and screen readers alike. */
export const Step = ({ children }) => <p role="status" className="lab-status-banner" data-tone="primary">{children}</p>;

