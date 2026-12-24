import React from 'react';
import { ControlGroup, Slider } from '../../../components/lab/LabParts.jsx';
import { Raster } from '../../../components/lab/PlotKit.jsx';

export { ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, PlotStage, Select, Slider, StagePair } from '../../../components/lab/LabParts.jsx';
export { Colorbar, interpolatePalette } from '../../../components/lab/PlotKit.jsx';
export { Ledger } from '../../../components/lab/SystemPlot.jsx';
export { Arrow, c, Cells, Curve, Gauge, Label, Mark, Note, tone } from '../figures/parts.jsx';

/** Number with fixed digits, a true minus sign and a unit. */
export const show = (value, digits = 1, unit = '') => ((Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits) + (unit && !/^[°%×]/.test(unit) ? ' ' : '') + unit).replace('-', '−');
export const inUnit = (unit, digits = 0) => value => show(value, digits, unit);

/** Inset for a key that sits inside a drawing frame. */
export const Key = ({ children }) => <div style={{ padding: '0 10px 8px' }}>{children}</div>;

/** Grid map drawn from a model, with a cross on the chosen cell. `overlay` adds shapes in cell units. */
export function MapProbe({ size, col, row, label, draw, onSelect, overlay }) {
  const [x, y] = [col + 0.5, row + 0.5];
  return <Raster width={size} height={size} label={label} draw={draw}>
    <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      {overlay}
      {[['black', size / 50], ['white', size / 110]].map(([stroke, strokeWidth]) => <path key={stroke} d={`M${x - size / 22} ${y}h${size / 11}M${x} ${y - size / 22}v${size / 11}`} stroke={stroke} strokeWidth={strokeWidth} />)}
    </svg>
    <button type="button" aria-label="Choose a cell on the map with the pointer, or use the column and row sliders" tabIndex={-1} style={{ position: 'absolute', inset: 0, background: 'transparent', border: 0, cursor: 'crosshair' }} onClick={event => {
      const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
      const cell = (value, origin, span) => Math.max(0, Math.min(size - 1, Math.floor((value - origin) * size / span)));
      onSelect(cell(event.clientX, left, width), cell(event.clientY, top, height));
    }} />
  </Raster>;
}

export function CellSliders({ size, col, row, onCol, onRow, title }) {
  return <ControlGroup title={title}>
    <Slider name="Column" min={0} max={size - 1} value={col} onChange={onCol} />
    <Slider name="Row" min={0} max={size - 1} value={row} onChange={onRow} />
  </ControlGroup>;
}
