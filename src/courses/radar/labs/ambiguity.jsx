import React, { useCallback, useState } from 'react';
import { Colorbar, Metrics, Raster, Slider, fixed, interpolatePalette } from '../../../components/lab/PlotKit.jsx';
import './extra.css';
import { ambiguityMagnitude } from './models.js';

const width = 163;
const height = 121;
const palette = [[15, 24, 21], [34, 62, 75], [60, 118, 128], [91, 183, 152], [217, 249, 130]];

export function Ambiguity() {
  const [product, setProduct] = useState(8);
  const [doppler, setDoppler] = useState(2.5);
  const draw = useCallback((column, row) => {
    const delay = 2 * column / (width - 1) - 1;
    const fd = 12 - 24 * row / (height - 1);
    const value = ambiguityMagnitude(delay, fd, product);
    return interpolatePalette(palette, (20 * Math.log10(Math.max(value, .005)) + 38) / 38);
  }, [product]);
  const profile = Array.from({ length: 251 }, (_, i) => {
    const delay = -1 + 2 * i / 250;
    return { delay, amplitude: ambiguityMagnitude(delay, doppler, product) };
  });
  const peak = profile.reduce((best, point) => point.amplitude > best.amplitude ? point : best, profile[0]);
  return <div className="extra-lab">
    <div className="rd-chart">
      <span className="rd-y-title">Normalized Doppler (fᵈT)</span>
      <div className="rd-y-scale" aria-hidden="true">{['+12', '+6', '0', '−6', '−12'].map(tick => <span key={tick}>{tick}</span>)}</div>
      <Raster width={width} height={height} draw={draw} label="Ambiguity magnitude against normalized delay and Doppler. A horizontal line selects a Doppler slice.">
        <svg viewBox="0 0 163 121" aria-hidden="true">
          <path d="M0 60.5H163M81.5 0V121" stroke="#d8f1d9" opacity=".32" strokeWidth=".3" />
          <path d={`M0 ${height * (.5 - doppler / 24)}H163`} stroke="#ffcc91" opacity=".85" strokeWidth=".45" />
          <circle cx={width * (1 + peak.delay) / 2} cy={height * (.5 - doppler / 24)} r="3.2"
            fill="none" stroke="#ffcc91" strokeWidth=".5" />
        </svg>
      </Raster>
      <div className="rd-x-scale" aria-hidden="true">{['−1', '−0.5', '0', '0.5', '1'].map(tick => <span key={tick}>{tick}</span>)}</div>
      <span className="rd-x-title">Normalized delay (τ/T)</span>
    </div>
    <Colorbar palette={palette} labels={['−38 dB', '−19 dB', '0 dB']} />
    <div className="lab-controls">
      <Slider name="Time–bandwidth product BT" value={product} min={0} max={14} step={.5} format={fixed} onChange={setProduct} />
      <Slider name="Doppler slice" value={doppler} min={-8} max={8} step={.1} format={fixed} onChange={setDoppler} />
    </div>
    <Metrics items={ [['Peak delay in slice (τ/T)', fixed(peak.delay, 2)], ['Peak normalized magnitude', fixed(peak.amplitude, 2)]] } />
    <p className="lab-caption">The model correlates a finite rectangular pulse with delayed and Doppler-shifted copies. At BT = 0 the transmitted pulse has no sweep. As BT rises, the ridge tilts and Doppler mismatch can shift the delay of the largest response.</p>
  </div>;
}
