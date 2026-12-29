import { c } from '../../components/lab/SystemFigure.jsx';

export { Arrow, Box, c, Cross, Device, Fields, Label, Region, Tick, Tracks, Wire } from '../../components/lab/SystemFigure.jsx';
export {
  Cell, Envelope, Head, Lanes, lanesHeight, Lines, Note, Padlock, Page, Pointer, Rule, Screen, Slots,
} from '../../components/lab/LaneFigure.jsx';
export { Curve, FigurePlot } from '../../components/lab/FigurePlot.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A shape, dash or label repeats it.
 * message: a message, request or publication on its way. ack: acknowledgements, replies, credit and accepted results.
 * stored: queues, logs and records that survive a restart. work: a consumer or service and what it does.
 * limit: deadlines, capacities, expiry and waiting. fault: lost, refused, stale or broken. machine: links and everything idle.
 */
export const tone = {
  message: c.accent, ack: c.secondary, stored: c.violet, work: c.primary, limit: c.warning, fault: c.danger, machine: c.axis,
};
