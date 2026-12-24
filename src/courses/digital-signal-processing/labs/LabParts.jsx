import { num } from '../figures/parts.jsx';

export {
  ControlGroup, Curve, Dimension, Drawing, FigurePlot, Lab, Legend, Metrics, PlotStage, samples, Segmented, Slider, StagePair,
} from '../../../components/lab/LabParts.jsx';
export { AngleArc, Arrow, c, Label, Mark, Note, num, Plane, StemRow, Stems, tone, Wire } from '../figures/parts.jsx';

export const hertz = value => `${value} Hz`;
/** Number with its unit in the singular or plural, such as "1 tick" and "−2 ticks". */
export const counted = (value, unit, plural = unit + 's') => `${num(value)} ${Math.abs(value) === 1 ? unit : plural}`;
/** Axis maximum and three ticks that hold `value`, chosen from round numbers. */
export function roundAxis(value) {
  const size = 10 ** Math.floor(Math.log10(value));
  const top = [1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10].map(step => step * size).find(step => step >= value * 1.02) ?? 20 * size;
  const tidy = tick => Number(tick.toPrecision(3));
  return [tidy(top), [0, tidy(top / 2), tidy(top)]];
}

/** Complex number to two decimals. A part that rounds to zero is left out. */
export function complexText(real, imaginary) {
  const [re, im] = [real, imaginary].map(value => Math.round(value * 100) / 100);
  if (!im) return num(re || 0);
  const size = Math.abs(im) === 1 ? 'j' : `${num(Math.abs(im))}j`;
  if (!re) return (im < 0 ? '−' : '') + size;
  return `${num(re)} ${im < 0 ? '−' : '+'} ${size}`;
}
