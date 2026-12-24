import React from 'react';
import { c } from '../figures/parts.jsx';

export { ChipToggle, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, PlotStage, Select, Slider, StagePair } from '../../../components/lab/LabParts.jsx';
export { Area, Arrow, bump, c, Curve, Dots, Guide, Line, linePath, Mark, PlaneBack, Point, samples, Span, tone, Tripod, Water } from '../figures/parts.jsx';

/** Number with fixed digits, a true minus sign and a unit. */
export const show = (value, digits = 1, unit = '') => ((Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits) + (unit && !/^[°%×]/.test(unit) ? ' ' : '') + unit).replace('-', '−');
/** The same with a plus sign above zero. */
export const signed = (value, digits = 1, unit = '') => (value >= 0.5 * 10 ** -digits ? '+' : '') + show(value, digits, unit);
export const inUnit = (unit, digits = 0) => value => show(value, digits, unit);

/** Smallest entry of a list of round numbers that holds the value, or the last one. */
export const roundUp = (value, list) => list.find(entry => entry >= value) ?? list.at(-1);

/** Scales that keep both directions equal, for a map or a section: [x to pixels, y to pixels, pixels in a unit]. */
export function evenScale(box, [x0, x1], [y0, y1]) {
  const size = Math.min(box.w / (x1 - x0), box.h / (y1 - y0));
  const left = box.x + (box.w - size * (x1 - x0)) / 2;
  const base = box.y + (box.h + size * (y1 - y0)) / 2;
  return [x => left + size * (x - x0), y => base - size * (y - y0), size];
}

/** Inset for a key that sits inside a drawing frame. */
export const Key = ({ children }) => <div style={{ padding: '0 10px 8px' }}>{children}</div>;

/** Hollow diamonds, for a class that must not rely on its colour. */
export const Diamonds = ({ points, color, r = 3.4 }) => points.length > 0 && <path d={points.map(([x, y]) => `M${x.toFixed(1)} ${(y - r).toFixed(1)}l${r} ${r}l${-r} ${r}l${-r} ${-r}Z`).join('')} fill={c.plot} stroke={color} strokeWidth="1.7" />;

/** Many equal points as one path, so that a large cloud stays quick to draw. */
export const Cloud = ({ points, color, size = 4, square = false }) => points.length > 0 && <path d={points.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h.01`).join('')} stroke={color} strokeWidth={size} strokeLinecap={square ? 'square' : 'round'} fill="none" />;
