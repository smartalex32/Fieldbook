import React from 'react';
import { greyOf } from '../figures/parts.jsx';

export {
  ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, samples, Segmented, Select, Slider, StagePair, usePlayhead,
} from '../../../components/lab/LabParts.jsx';
export {
  Arrow, basin, c, CameraTop, CellMark, Cells, Cross, GridLines, Label, Mark, Note, num, Picture, Pixels, Tick, tone,
} from '../figures/parts.jsx';

export const pixels = value => `${String(value).replace('-', '−')} px`;
export const degrees = value => `${String(value).replace('-', '−')}°`;
export const percent = value => `${Math.round(100 * value)}%`;
/** Reading that may be undefined. */
export const reading = (value, format, missing = 'no value') => value === null ? missing : format(value);

/** Largest cell that fits `cols` cells into `width`, and the left edge that centres them. */
export function fitCells(width, cols, most = 40) {
  const cell = Math.min(most, (width - 12) / cols);
  return { cell, left: (width - cell * cols) / 2 };
}

/** Hatches the cells that hold no data. */
export function MissingCells({ x, y, cell, valid, color }) {
  const d = valid.flatMap((row, r) => row.map((ok, k) => ok ? '' : `M${x + k * cell} ${y + (r + 1) * cell}L${x + (k + 1) * cell} ${y + r * cell}`)).join('');
  return d ? <path d={d} stroke={color} strokeWidth="1.8" /> : null;
}

/** Strip of grey bars, one per value from 0 to 1. */
export function GreyStrip({ x, y, w, h, values }) {
  const step = w / values.length;
  return <g>{values.map((value, k) => <rect key={k} x={x + k * step} y={y} width={step + 0.4} height={h} fill={greyOf(value, 1)} />)}</g>;
}
