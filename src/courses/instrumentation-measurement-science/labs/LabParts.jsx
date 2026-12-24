export { c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, samples, Segmented, Select, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
export { Ledger } from '../../../components/lab/SystemPlot.jsx';
export { Arrow, Bath, bell, Cross, Diamond, Dimension, Dots, Interval, Label, linePath, Mark, Meter, Note, NumberLine, Probe, Tick, tone, Water, Wire } from '../figures/parts.jsx';

/** Number with fixed digits, a true minus sign and a unit. */
export const show = (value, digits = 2, unit = '') => ((Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits) + (unit.startsWith('%') || !unit ? unit : ' ' + unit)).replace('-', '−');
export const inUnit = (unit, digits = 0) => value => show(value, digits, unit);
export const within = (low, value, high) => Math.min(high, Math.max(low, value));
