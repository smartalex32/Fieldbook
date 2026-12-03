import React, { useCallback, useMemo, useState } from 'react';
import { Legend, Metrics, Raster, Slider, Colorbar, fixed, interpolatePalette } from '../../../components/lab/PlotKit.jsx';
import './extra.css';
import { dopplerResponse, wrappedDoppler } from './models.js';

const lambda = .1;
const width = 161;
const height = 121;
const palette = [[14, 24, 26], [36, 69, 95], [50, 119, 130], [78, 181, 144], [213, 249, 132], [255, 209, 148]];
const sampleColor = '#ffd490';
const coordinateTicks = [0, .25, .5, .75, 1];

function makeField(prf, count, velocity, tapered) {
  const echoes = [
    { range: 3.3, doppler: 0, amplitude: 1 },
    { range: 7.8, doppler: 2 * velocity / lambda, amplitude: .68 },
    { range: 12.1, doppler: -220, amplitude: .46 },
  ];
  return Array.from({ length: height }, (_, row) => {
    const frequency = (.5 - row / (height - 1)) * prf;
    const responses = echoes.map(echo => dopplerResponse((echo.doppler - frequency) / prf, count, tapered));
    return Array.from({ length: width }, (_, column) => {
      const range = 15 * column / (width - 1);
      let real = 0;
      let imaginary = 0;
      echoes.forEach((echo, index) => {
        const offset = Math.PI * (range - echo.range) / .38;
        const envelope = offset === 0 ? 1 : Math.sin(offset) / offset;
        real += echo.amplitude * envelope * responses[index][0];
        imaginary += echo.amplitude * envelope * responses[index][1];
      });
      return Math.hypot(real, imaginary);
    });
  });
}

export function RangeDoppler() {
  const [prf, setPrf] = useState(1100);
  const [count, setCount] = useState(28);
  const [velocity, setVelocity] = useState(18);
  const [tapered, setTapered] = useState(true);
  const field = useMemo(() => makeField(prf, count, velocity, tapered), [prf, count, velocity, tapered]);
  const draw = useCallback((column, row) => interpolatePalette(palette,
    (20 * Math.log10(Math.max(1e-3, field[row][column])) + 48) / 48), [field]);
  const maxVelocity = prf * lambda / 4;
  const measured = wrappedDoppler(2 * velocity / lambda, prf) * lambda / 2;
  return <div className="extra-lab">
    <div className="rd-chart">
      <span className="rd-y-title">Radial velocity (m/s)</span>
      <div className="rd-y-scale" aria-hidden="true">
        {coordinateTicks.map(tick => <span key={tick}>{fixed(maxVelocity * (1 - 2 * tick))}</span>)}
      </div>
      <Raster width={width} height={height} draw={draw} label="Range-Doppler map of terrain and two weather volumes">
        <svg viewBox="0 0 161 121" aria-hidden="true">
          <path d="M0 60.5H161M40.25 0V121M80.5 0V121M120.75 0V121" fill="none" stroke="#d2f8c6" opacity=".28" strokeWidth=".3" />
          <circle cx={width * 7.8 / 15} cy={height * (.5 - measured / (2 * maxVelocity))} r="4"
            fill="none" stroke={sampleColor} strokeWidth=".45" />
        </svg>
      </Raster>
      <div className="rd-x-scale" aria-hidden="true">
        {coordinateTicks.map(tick => <span key={tick}>{fixed(tick * 15)}</span>)}
      </div>
      <span className="rd-x-title">Slant range (km)</span>
    </div>
    <Colorbar palette={palette} labels={['−48 dB', '−24 dB', '0 dB']} />
    <Legend items={ [['Adjustable weather volume', sampleColor]] } />
    <div className="lab-controls">
      <Slider name="Weather volume radial velocity" value={velocity} min={-70} max={70} format={v => v + ' m/s'} onChange={setVelocity} />
      <Slider name="Pulse repetition frequency" value={prf} min={700} max={2600} step={50} format={v => v + ' Hz'} onChange={setPrf} />
      <Slider name="Coherent pulses" value={count} min={8} max={48} onChange={setCount} />
      <label className="extra-check"><input type="checkbox" checked={tapered} onChange={event => setTapered(event.target.checked)} /> Hann slow-time window</label>
    </div>
    <Metrics items={ [['Reported radial velocity', fixed(measured) + ' m/s'], ['Unambiguous span', '±' + fixed(maxVelocity) + ' m/s'],
      ['Doppler bin spacing', fixed(prf / count) + ' Hz']] } />
    <p className="lab-caption">Columns represent matched-filter delays and rows show the slow-time spectrum. The example uses a 10 cm wavelength and positive velocity away from the sensor. Cross the velocity boundary to see aliasing. The Hann window reduces leakage while broadening the peak. The plot uses a finer evaluation grid than the nominal DFT bins.</p>
  </div>;
}
