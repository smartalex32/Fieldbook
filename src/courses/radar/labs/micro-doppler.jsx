import React, { useCallback, useMemo, useState } from 'react';
import { Colorbar, Metrics, Raster, Slider, fixed, interpolatePalette } from '../../../components/lab/PlotKit.jsx';
import './extra.css';

const width = 101;
const height = 101;
const duration = 2.2;
const samplingRate = 1600;
const frequencySpan = 500;
const windowSize = 81;
const wavelength = .1;
const palette = [[16, 23, 25], [39, 54, 77], [56, 110, 129], [90, 186, 157], [216, 250, 131]];
const offsets = Array.from({ length: windowSize }, (_, i) => (i - (windowSize - 1) / 2) / samplingRate);
const taper = offsets.map((_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / (windowSize - 1)));
const normalization = taper.reduce((sum, value) => sum + value, 0);

function makeSpectrum(rotation, radius, tilt) {
  const projectedRadius = radius * Math.cos(tilt * Math.PI / 180);
  const columns = Array.from({ length: width }, (_, column) => {
    const center = duration * column / (width - 1);
    return offsets.map((offset, i) => {
      const rangeOffset = projectedRadius * Math.cos(2 * Math.PI * rotation * (center + offset));
      const phase = 4 * Math.PI * rangeOffset / wavelength;
      const iQ = [0.33 + 0.55 * Math.cos(phase) + .42 * Math.cos(-phase), .55 * Math.sin(phase) + .42 * Math.sin(-phase)];
      return [taper[i] * iQ[0], taper[i] * iQ[1]];
    });
  });
  return Array.from({ length: height }, (_, row) => {
    const frequency = frequencySpan * (1 - 2 * row / (height - 1));
    const kernel = offsets.map(offset => [Math.cos(2 * Math.PI * frequency * offset), Math.sin(2 * Math.PI * frequency * offset)]);
    return columns.map(samples => {
      let real = 0;
      let imaginary = 0;
      samples.forEach(([i, q], index) => {
        const [cosine, sine] = kernel[index];
        real += i * cosine + q * sine;
        imaginary += q * cosine - i * sine;
      });
      return Math.hypot(real, imaginary) / normalization;
    });
  });
}

export function MicroDoppler() {
  const [rotation, setRotation] = useState(1.8);
  const [radius, setRadius] = useState(.45);
  const [tilt, setTilt] = useState(15);
  const spectrum = useMemo(() => makeSpectrum(rotation, radius, tilt), [rotation, radius, tilt]);
  const draw = useCallback((column, row) => interpolatePalette(palette,
    (20 * Math.log10(Math.max(.003, spectrum[row][column])) + 35) / 37), [spectrum]);
  const maximum = 2 * Math.PI * rotation * radius * Math.cos(tilt * Math.PI / 180);
  return <div className="extra-lab">
    <div className="rd-chart">
      <span className="rd-y-title">Doppler frequency (Hz)</span>
      <div className="rd-y-scale" aria-hidden="true">{['+500', '+250', '0', '−250', '−500'].map(tick => <span key={tick}>{tick}</span>)}</div>
      <Raster width={width} height={height} draw={draw} label="Short-time Doppler spectrum of two radar reflectors on a rotating measurement disc">
        <svg viewBox="0 0 101 101" aria-hidden="true">
          <path d="M0 50.5H101" fill="none" stroke="#f0edcf" opacity=".5" strokeWidth=".3" />
        </svg>
      </Raster>
      <div className="rd-x-scale" aria-hidden="true">{['0', '0.55', '1.10', '1.65', '2.20'].map(tick => <span key={tick}>{tick}</span>)}</div>
      <span className="rd-x-title">Time (s)</span>
    </div>
    <Colorbar palette={palette} labels={['−35 dB', '−16.5 dB', '+2 dB']} />
    <div className="lab-controls">
      <Slider name="Disc rotation" value={rotation} min={.5} max={5} step={.1} format={v => fixed(v) + ' Hz'} onChange={setRotation} />
      <Slider name="Reflector radius" value={radius} min={.15} max={.65} step={.01} format={v => fixed(v, 2) + ' m'} onChange={setRadius} />
      <Slider name="Sightline above disc plane" value={tilt} min={0} max={90} format={v => v + '°'} onChange={setTilt} />
    </div>
    <Metrics items={ [['Peak radial speed', fixed(maximum, 2) + ' m/s'], ['Peak instantaneous Doppler', fixed(2 * maximum / wavelength) + ' Hz'],
      ['Period of one rotation', fixed(1 / rotation, 2) + ' s']] } />
    <p className="lab-caption">The fixed hub stays at zero Doppler. Opposite moving reflectors have opposing radial velocities. Looking perpendicular to the disc plane removes radial motion. Each spectrum uses a short Hann window, which smooths frequency detail as the velocities change.</p>
  </div>;
}
