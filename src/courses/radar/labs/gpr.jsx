import React, { useCallback, useState } from 'react';
import { Colorbar, Metrics, Raster, Slider, fixed, interpolatePalette } from '../../../components/lab/PlotKit.jsx';
import './extra.css';

const width = 177;
const height = 121;
const recordingNs = 95;
const palette = [[95, 120, 221], [98, 151, 181], [17, 25, 24], [137, 187, 125], [237, 255, 180]];

export function GroundRadar() {
  const [dielectric, setDielectric] = useState(9);
  const [depth, setDepth] = useState(1.2);
  const [frequency, setFrequency] = useState(270);
  const velocity = .299792458 / Math.sqrt(dielectric);
  const apex = 2 * depth / velocity;
  const draw = useCallback((column, row) => {
    const x = (column / (width - 1) - .5) * 6;
    const time = row / (height - 1) * recordingNs;
    const distance = Math.hypot(x, depth);
    const delay = 2 * distance / velocity;
    const pulse = center => {
      const phase = Math.PI * frequency / 1000 * (time - center);
      return (1 - 2 * phase ** 2) * Math.exp(-(phase ** 2));
    };
    const echo = depth / distance * pulse(delay);
    const layer = .31 * pulse(5.6 / velocity);
    const coupling = -.28 * pulse(5);
    return interpolatePalette(palette, .5 + .5 * (echo + layer + coupling));
  }, [depth, velocity, frequency]);
  return <div className="extra-lab">
    <div className="rd-chart">
      <span className="rd-y-title">Round-trip delay (ns)</span>
      <div className="rd-y-scale" aria-hidden="true">{[0, 24, 48, 71, 95].map(tick => <span key={tick}>{tick}</span>)}</div>
      <Raster width={width} height={height} draw={draw}
        label="Ground-penetrating radargram of a point reflector, a flat layer, and a shallow coupling pulse">
        <svg viewBox="0 0 177 121" aria-hidden="true">
          <path d="M88.5 0V121" stroke="#c9e9c2" strokeDasharray="2 2" opacity=".45" strokeWidth=".3" />
          <circle cx="88.5" cy={height * apex / recordingNs} r="3.4" fill="none" stroke="#ffd490" strokeWidth=".5" />
        </svg>
      </Raster>
      <div className="rd-x-scale" aria-hidden="true">{['−3.0', '−1.5', '0', '1.5', '3.0'].map(tick => <span key={tick}>{tick}</span>)}</div>
      <span className="rd-x-title">Distance along survey line (m)</span>
    </div>
    <Colorbar palette={palette} labels={['Negative echo', 'Zero', 'Positive echo']} />
    <div className="lab-controls">
      <Slider name="Relative permittivity" value={dielectric} min={3} max={20} step={.25}
        format={v => fixed(v, 2)} onChange={setDielectric} />
      <Slider name="Reflector depth" value={depth} min={.4} max={2.5} step={.05} format={v => fixed(v, 2) + ' m'} onChange={setDepth} />
      <Slider name="Pulse center frequency" value={frequency} min={150} max={650} step={10} format={v => v + ' MHz'} onChange={setFrequency} />
    </div>
    <Metrics items={ [['Wave speed', fixed(velocity, 3) + ' m/ns'], ['Hyperbola apex', fixed(apex) + ' ns'],
      ['Depth inferred using free-space speed', fixed(.299792458 * apex / 2, 2) + ' m']] } />
    <p className="lab-caption">The x-axis is the survey position and the vertical axis is elapsed time. A buried point draws a hyperbola because its slant range increases to either side. This homogeneous, lossless model uses a synthetic bipolar pulse and assumes an additional flat layer at 2.8 m depth.</p>
  </div>;
}
