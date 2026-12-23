import { svgColors as c } from '../../components/lab/FigureKit.jsx';

/*
 * One colour, one meaning, in every drawing and lab of this course:
 * value  a value being followed: an operand, a result, a loaded word (accent)
 * logic  circuits and control: gates, the ALU, stages, selectors, the next PC (blue)
 * store  anything that is kept: registers, memory, tables, buffers (violet)
 * good   correct, finished or committed (teal)
 * wait   waiting, delay, stalls and the slowest path (amber)
 * bad    wrong, lost, discarded or impossible (rose)
 * idle   unused or empty (grey)
 */
export const tone = {
  value: c.accent, logic: c.primary, store: c.violet, good: c.secondary, wait: c.warning, bad: c.danger, idle: c.axis,
};
