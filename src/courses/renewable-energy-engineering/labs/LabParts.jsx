export * from '../../../components/lab/LabParts.jsx';
export {
  Battery, FlowBand, Ground, House, Mark, Note, PanelFace, SolarPanel, Sun, Tank, tone, Water, Wheel, WindTurbine, Workshop,
} from '../figures/parts.jsx';

/** Keeps a label or marker inside the drawing. */
export const within = (low, value, high) => Math.min(high, Math.max(low, value));
/** Number with thousands separators and a true minus sign. */
export const count = (value, digits = 0) => value.toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits }).replace('-', '−');
export const percent = (value, digits = 0) => `${count(value * 100, digits)}%`;
export const clock = hour => `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.round((hour % 1) * 60)).padStart(2, '0')}`;
export const dayTicks = [0, 6, 12, 18, 24];
