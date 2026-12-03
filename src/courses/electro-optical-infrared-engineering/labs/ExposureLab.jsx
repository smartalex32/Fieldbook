import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { exposureBudget } from './models.js';

const fullWell = 6000;
const darkRate = 1000;
const readNoise = 5;

export default function ExposureLab() {
  const [milliseconds, setMilliseconds] = useState(5);
  const [signalK, setSignalK] = useState(80);
  const [backgroundK, setBackgroundK] = useState(20);
  const model = durationMs => exposureBudget({
    exposureS: durationMs * 0.001, signalRate: signalK * 1000,
    backgroundRate: backgroundK * 1000, darkRate, readNoise, fullWell,
  });
  const sample = model(milliseconds);
  const saturationMs = fullWell / ((signalK + backgroundK) * 1000 + darkRate) * 1000;
  const clampEnd = Math.min(60, saturationMs);
  const points = Array.from({ length: 121 }, (_, i) => i * clampEnd / 120).filter(t => model(t).snr !== null);

  return <div className="extra-lab">
    <Slider name="Exposure (ms)" value={milliseconds} min={0} max={60} onChange={setMilliseconds} />
    <Slider name="Signal rate (1000 e⁻/s)" value={signalK} min={5} max={150} onChange={setSignalK} />
    <Slider name="Background rate (1000 e⁻/s)" value={backgroundK} min={0} max={150} onChange={setBackgroundK} />
    <Axes square label="Unclipped signal-to-noise ratio across exposure times, with the saturated region shaded"
      xLabel="Exposure (ms)" yLabel="Signal-to-noise ratio"
      xDomain={[0, 60]} xTicks={[0, 15, 30, 45, 60]} yDomain={[0, 80]} yTicks={[0, 20, 40, 60, 80]}>
      {(x, y, top, bottom) => <>
        <rect x={x(clampEnd)} y={top} width={x(60) - x(clampEnd)} height={bottom - top}
          fill={color.amber} opacity="0.2" />
        <polyline points={points.map(t => x(t) + ',' + y(model(t).snr)).join(' ')}
          fill="none" stroke={color.lime} strokeWidth="2" />
        <line x1={x(milliseconds)} x2={x(milliseconds)} y1={bottom} y2={top}
          stroke={color.muted} strokeDasharray="4 3" />
        {sample.snr !== null && <circle cx={x(milliseconds)} cy={y(sample.snr)} r="3" fill={color.lime} />}
      </>}
    </Axes>
    <Legend items={[[ 'Linear response', color.lime ], [ 'At or above full well', color.amber ]]} />
    <Metrics items={[
      ['Mean signal before clipping', fixed(sample.signal, 0) + ' e⁻'],
      ['Mean charge / full well', fixed(100 * sample.charge / fullWell, 1) + '%'],
      ['Signal-to-noise ratio', sample.saturated ? 'Saturated' : fixed(sample.snr, 2)],
      ['Full well reached at', fixed(saturationMs, 1) + ' ms'],
    ]} />
    <p className="lab-caption">Linear photon-detector model with a 6000-electron full well, 1000 dark electrons per second and 5 electrons root-mean-square read noise. Independent shot and read variances add. Clipping is based on mean charge. In a real camera individual samples may clip below that mean threshold.</p>
  </div>;
}
