import React from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';

export function GridControls({ size, col, row, onCol, onRow }) {
  return <div className="lab-controls">
    <Slider name="Column" min={0} max={size - 1} value={col} onChange={onCol} />
    <Slider name="Row" min={0} max={size - 1} value={row} onChange={onRow} />
  </div>;
}

export function GridProbe({ size, col, row, name, onSelect, children }) {
  return <div style={{ position: 'relative', maxWidth: '28rem' }}>
    {children}
    <button type="button" aria-label={name}
      tabIndex={-1} onClick={event => {
        const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
        const cell = (value, origin, span) => Math.max(0, Math.min(size - 1, Math.floor((value - origin) * size / span)));
        onSelect(cell(event.clientX, left, width), cell(event.clientY, top, height));
      }}
      style={{ position: 'absolute', inset: 0, background: 'transparent', border: 0, cursor: 'crosshair' }}>
      <span aria-hidden="true" style={{
        position: 'absolute', width: 14, height: 14, border: '2px solid white', boxShadow: '0 0 0 1px black',
        left: (col + .5) * 100 / size + '%', top: (row + .5) * 100 / size + '%', transform: 'translate(-50%, -50%)',
      }} />
    </button>
  </div>;
}
