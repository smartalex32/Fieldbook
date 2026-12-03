import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { basin, screeningLimits, storagePulse } from './models.js';

const seconds = Array.from({ length: 121 }, (_, index) => index * 7.5);
const linearTone = 'var(--accent)';
const cappedTone = 'var(--green)';
const depth = { key: 'depth', label: 'Depth (m)', ticks: [0, 0.5, 1, 1.5, 2] };
const discharge = { key: 'discharge', label: 'Outflow (m³/s)', ticks: [0, 0.2, 0.4, 0.6, 0.8] };

function ResponsePlot({ signal, curves, showLimit }) {
  const { key, label, ticks } = signal;
  return <Axes label={label + ' during the inflow pulse and drawdown'} xLabel="Time (s)" yLabel={label}
    xDomain={[0, 900]} yDomain={[0, ticks.at(-1)]} xTicks={[0, 150, 300, 450, 600, 750, 900]} yTicks={ticks}>
    {(x, y, top, bottom) => <>
      <line x1={x(basin.pulseDuration)} y1={top} x2={x(basin.pulseDuration)} y2={bottom}
        stroke="var(--muted)" strokeWidth={1.5} strokeDasharray="4 4" />
      {showLimit && <line x1={x(0)} y1={y(screeningLimits[key])} x2={x(900)} y2={y(screeningLimits[key])}
        stroke="var(--muted)" strokeWidth={2} strokeDasharray="3 4" />}
      {curves.map(({ name, tone, samples, dash }) =>
        <polyline key={name} fill="none" stroke={tone} strokeWidth={3} strokeDasharray={dash}
          points={seconds.map((time, index) => [x(time), y(samples[index][key])].join(',')).join(' ')} />)}
    </>}
  </Axes>;
}

export default function StoragePulseLab({ compareCap = false }) {
  const [inflow, setInflow] = useState(0.5);
  const [coefficient, setCoefficient] = useState(0.5);
  const linear = storagePulse({ inflow, coefficient });
  const curves = [{ name: 'Linear outlet', tone: linearTone, samples: seconds.map(linear.sample) }];
  const metrics = [
    ['Linear peak depth', linear.peakDepth.toFixed(3) + ' m'],
    ['Linear peak outflow', linear.peakDischarge.toFixed(3) + ' m³/s'],
  ];
  if (compareCap) {
    const capped = storagePulse({ inflow, coefficient, capped: true });
    curves.push({ name: 'Capped outlet', tone: cappedTone, dash: '7 4', samples: seconds.map(capped.sample) });
    metrics.push(
      ['Capped peak depth', capped.peakDepth.toFixed(3) + ' m'],
      ['Capped peak outflow', capped.peakDischarge.toFixed(3) + ' m³/s'],
    );
  }
  const legend = curves.map(({ name, tone }) => [name, tone]);
  if (compareCap) legend.push(['Screening limits', 'var(--muted)']);

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Pulse inflow (m³/s)" value={inflow} min={0.2} max={0.8} step={0.05}
        format={value => value.toFixed(2) + ' m³/s'} onChange={setInflow} />
      <Slider name="Outlet coefficient (m²/s)" value={coefficient} min={0.25} max={1} step={0.05}
        format={value => value.toFixed(2) + ' m²/s'} onChange={setCoefficient} />
    </div>
    <ResponsePlot signal={depth} curves={curves} showLimit={compareCap} />
    <ResponsePlot signal={discharge} curves={curves} showLimit={compareCap} />
    <Legend items={legend} />
    <Metrics items={metrics} />
    <p>The basin has a constant 100 m² area and starts at 0.20 m. Inflow stops at 300 s (dashed vertical marker).
      The outlet responds instantly to depth. The model omits overflow, infiltration and downstream backwater.</p>
    {compareCap && <p>The traces coincide until the linear outlet reaches the cap.
      Horizontal lines mark the 1.20 m depth and 0.40 m³/s outflow limits.</p>}
  </div>;
}
