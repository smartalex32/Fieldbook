import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { imageGrating } from './models.js';

const extentMm = 0.12;
const positionsMm = Array.from({ length: 181 }, (_, i) => i * extentMm / 180);
const grayscale = signal => 'color-mix(in oklab, var(--text) ' + signal * 100 + '%, var(--plot))';

export default function ImagingLab({ initialWavelengthNm = 550, initialPitchUm = 8, initialFrequency = 45 }) {
  const [wavelengthNm, setWavelength] = useState(initialWavelengthNm);
  const [apertureMm, setAperture] = useState(12);
  const [pitchUm, setPitch] = useState(initialPitchUm);
  const [frequency, setFrequency] = useState(initialFrequency);
  const grating = imageGrating({
    focalLengthM: 0.024,
    apertureM: apertureMm * 1e-3,
    wavelengthM: wavelengthNm * 1e-9,
    pitchM: pitchUm * 1e-6,
    frequencyPerM: frequency * 1000,
  });
  const pitchMm = pitchUm * 1e-3;
  const samplePositionsMm = Array.from({ length: Math.floor((extentMm + 1e-9) / pitchMm) + 1 }, (_, i) => i * pitchMm);
  const hasContrast = grating.preSamplingMtf > 1e-10;
  const aliased = frequency * 1000 > grating.nyquistPerM + 1e-7;

  return <div className="extra-lab">
    <Slider name="Vacuum wavelength (nm)" value={wavelengthNm} min={400} max={14000} step={50} onChange={setWavelength} />
    <Slider name="Pupil diameter (mm)" value={apertureMm} min={4} max={24} onChange={setAperture} />
    <Slider name="Pixel pitch (µm)" value={pitchUm} min={4} max={32} onChange={setPitch} />
    <Slider name="Grating frequency (cycles/mm)" value={frequency} min={5} max={100} onChange={setFrequency} />
    <figure className="lab-figure extra-plot">
      <svg viewBox="0 0 320 92" role="img" aria-label="Optical stripe image above the pixel averages on the sampled detector grid">
        <text x="10" y="16">Optical image</text>
        {positionsMm.slice(0, -1).map((position, i) => <rect key={i} x={10 + i * 300 / 180}
          y="23" width="1.72" height="16" fill={grayscale(grating.opticalAt(position * 1e-3))} />)}
        <text x="10" y="60">Detector samples</text>
        {samplePositionsMm.map((position, i) => {
          const left = Math.max(0, position - pitchMm / 2);
          const right = Math.min(extentMm, position + pitchMm / 2);
          return <rect key={i} x={10 + 300 * left / extentMm} y="67" width={300 * (right - left) / extentMm}
            height="17" fill={grayscale(grating.pixelAverageAt(position * 1e-3))} stroke="var(--line)" strokeWidth=".5" />;
        })}
      </svg>
    </figure>
    <Axes square label="Continuous optical irradiance and discrete pixel averages for a sinusoidal grating"
      xLabel="Image position (mm)" yLabel="Relative irradiance"
      xDomain={[0, extentMm]} xTicks={[0, 0.04, 0.08, 0.12]} yDomain={[0, 1]} yTicks={[0, 0.25, 0.5, 0.75, 1]}>
      {(x, y) => <>
        <polyline points={positionsMm.map(position => x(position) + ',' + y(grating.opticalAt(position * 1e-3))).join(' ')}
          fill="none" stroke={color.lime} strokeWidth="2" />
        {samplePositionsMm.map(position => <circle key={position}
          cx={x(position)} cy={y(grating.pixelAverageAt(position * 1e-3))} r="3" fill={color.teal}
          stroke="var(--plot)" strokeWidth="1" />)}
      </>}
    </Axes>
    <Legend items={[[ 'Optical trace', color.lime ], [ 'Pixel averages', color.teal ]]} />
    <Metrics items={[
      ['Airy radius', fixed(grating.airyRadiusM * 1e6, 2) + ' µm'],
      ['Optical cutoff', fixed(grating.cutoffPerM / 1000) + ' cycles/mm'],
      ['Nyquist', fixed(grating.nyquistPerM / 1000) + ' cycles/mm'],
      ['Optical transfer', fixed(grating.opticalMtf, 3)],
      ['Pre-sampling transfer', fixed(grating.preSamplingMtf, 3)],
      [aliased ? 'Alias frequency' : 'Sampled frequency', hasContrast ? fixed(grating.sampledFrequencyPerM / 1000) + ' cycles/mm' : 'Pattern suppressed'],
    ]} />
    <p className="lab-caption">A static sinusoid is imaged with a clear circular pupil at best focus behind a 24 mm lens in air. The model assumes incoherent, monochromatic light, full-fill square pixels and small ray angles. Pixel positions have fixed phase. Ray angles and aberrations can matter for real wide-open lenses. Display shades encode relative signal using the current theme.</p>
  </div>;
}
