import { c } from '../../../components/lab/SystemFigure.jsx';

export { Arrow, Box, c, Cross, Label, Tag, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
export { AngleArc, Dimension } from '../../../components/lab/FigureKit.jsx';
export { Mark, Note } from '../../../components/lab/SceneFigure.jsx';
export { Indices, Plane, StemRow, Stems } from '../../../components/lab/SignalFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A label, dash or marker repeats it.
 * signal: what arrives. result: what a rule or transform makes of it. weights: impulse responses, taps, windows and rotations.
 * reference: a second signal or template. unwanted: aliases, errors and wrong results. limit: requirements and Nyquist.
 */
export const tone = {
  signal: c.primary, result: c.accent, weights: c.violet, reference: c.secondary, unwanted: c.danger, limit: c.warning, world: c.axis,
};

/** Number with a true minus sign and at most `digits` decimals. */
export const num = (value, digits = 2) => String(Number(value.toFixed(digits))).replace('-', '−');
