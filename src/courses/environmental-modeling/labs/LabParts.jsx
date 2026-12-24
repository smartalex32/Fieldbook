export {
  c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, samples, Segmented, Slider, StagePair, usePlayhead,
} from '../../../components/lab/LabParts.jsx';
export { Area } from '../../../components/lab/MotionFigure.jsx';
export { Arrow, Cloud, Column, Fish, FlowBand, Frog, Ground, House, Mark, Note, Rain, Reeds, Sun, Tank, tone, Tree, Water, Workshop } from '../figures/parts.jsx';

/** Keeps a label or marker inside the drawing. */
export const within = (low, value, high) => Math.min(high, Math.max(low, value));
/** Number with thousands separators and a true minus sign. */
export const count = (value, digits = 0) => (Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits }).replace('-', '−');
export const signed = (value, digits = 0) => (value >= 0.5 * 10 ** -digits ? '+' : '') + count(value, digits);
export const percent = (value, digits = 0) => `${count(value * 100, digits)}%`;
