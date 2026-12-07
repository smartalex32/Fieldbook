import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Choice, Toggle } from './Controls.jsx';
import { colourPosition } from './models.js';

const residuals = [-6, -4, -2, 0, 2, 4, 6, null];
const format = value => value === null ? 'No data' : (value > 0 ? '+' : '') + value + ' K';

function swatchColour(position, palette) {
  if (palette === 'sequential') {
    return `color-mix(in oklab, var(--plot), var(--chart-blue) ${position * 100}%)`;
  }
  const endpoint = position < 0.5 ? 'var(--chart-blue)' : 'var(--chart-warning)';
  return `color-mix(in oklab, var(--plot), ${endpoint} ${Math.abs(position - 0.5) * 200}%)`;
}

export default function ColourLab() {
  const [palette, setPalette] = useState('diverging');
  const [limitK, setLimitK] = useState(6);
  const [labels, setLabels] = useState(true);
  const cells = residuals.map(value => ({ value, ...colourPosition(value, limitK, palette) }));
  const diverging = palette === 'diverging';
  const ticks = diverging ? [-limitK, 0, limitK] : [0, limitK];
  const stops = (diverging ? [0, 0.5, 1] : [0, 1]).map(position => swatchColour(position, palette));

  return <div className="extra-lab">
    <div className="visualization-controls">
      <Choice label="Palette meaning" value={palette} options={[[ 'diverging', 'Signed residual'], ['sequential', 'Absolute residual']]} onChange={setPalette} />
      <Slider name="Maximum encoded magnitude" value={limitK} min={1} max={8}
        format={value => value + ' K'} onChange={setLimitK} />
      <Toggle label="Show signed cell values" checked={labels} onChange={setLabels} />
    </div>
    <div aria-live="polite"><Metrics items={[
      ['Colour domain', (palette === 'sequential' ? '0' : '−' + limitK) + ' to ' + limitK + ' K'],
      ['Clipped cells', cells.filter(cell => cell.clipped).length],
      ['Missing cells', 1],
    ]} /></div>
    <div className="extra-scale" role="group" aria-label="Residual colour scale">
      <span aria-hidden="true" style={{ background: 'linear-gradient(90deg, ' + stops.join(', ') + ')' }} />
      <div>{ticks.map(value => <span key={value}>{format(value)}</span>)}</div>
    </div>
    <ol className="visualization-swatches" aria-label="Residual cells in fixed display order">
      {cells.map(({ value, position, clipped }) => <li key={value ?? 'missing'}>
        <span aria-hidden="true" className={'swatch' + (value === null ? ' swatch-missing' : '')}
          style={value === null ? undefined : { '--swatch': swatchColour(position, palette) }} />
        <span>
          {labels || value === null ? format(value) : `Cell ${residuals.indexOf(value) + 1}`}
          {clipped && <small> · clipped</small>}
        </span>
      </li>)}
    </ol>
    <details className="visualization-details">
      <summary>Read exact residuals</summary>
      <ol>{cells.map(({ value, clipped }) => <li key={value ?? 'missing'}>{format(value)}{clipped ? ' (outside palette domain)' : ''}</li>)}</ol>
    </details>
    <p className="lab-caption">The signed scale separates negative and positive residuals around zero. The magnitude scale intentionally gives equal colours to equal absolute errors. Hatching identifies the missing cell, and clipped cells retain their actual values in the details.</p>
  </div>;
}
