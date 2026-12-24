export * from '../../../components/lab/LabParts.jsx';
export {
  Battery, Blade, Breaker, Busbar, Capacitor, Coil, Earth, FlowBand, House, Machine, Mark, Note, Phasor, phases, Pole, PowerStation,
  Pylon, sequenceTone, SolarPanel, Span, tone, TransformerSymbol, TransformerTank, Workshop,
} from '../figures/parts.jsx';

/** Keeps a label or marker inside the drawing. */
export const within = (low, value, high) => Math.min(high, Math.max(low, value));
/** Head size that stays visible on an arrow of this width. */
export const headFor = width => Math.max(8, 2.6 * width);
/** Number with a true minus sign. */
export const signed = (value, digits = 0) => (Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits).replace('-', '−');
