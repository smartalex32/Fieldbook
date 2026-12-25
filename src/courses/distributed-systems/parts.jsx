import { c } from '../../components/lab/SystemFigure.jsx';

export { Arrow, Box, c, Cross, Device, Fields, Label, Region, Tick, Tracks, Wire } from '../../components/lab/SystemFigure.jsx';
export {
  Cell, Envelope, Head, Lanes, lanesHeight, Lines, Note, Padlock, Page, Pointer, Rule, Screen, Slots,
} from '../../components/lab/LaneFigure.jsx';
export { Curve, FigurePlot } from '../../components/lab/FigurePlot.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A shape, dash or label repeats it.
 * request: commands, requests and new events on their way out. reply: answers, votes, acknowledgements and accepted results.
 * stored: records that survive a restart. work: a machine busy with something. limit: deadlines, leases, waiting and queues.
 * fault: lost, crashed, stale or forbidden. machine: the machines and everything idle.
 */
export const tone = {
  request: c.accent, reply: c.secondary, stored: c.violet, work: c.primary, limit: c.warning, fault: c.danger, machine: c.axis,
};
