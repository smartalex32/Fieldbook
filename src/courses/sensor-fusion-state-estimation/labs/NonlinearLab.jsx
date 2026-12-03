import React, { useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { extendedUpdate, particleUpdate, unscentedUpdate, weightedHistogram } from './nonlinear.js';

function density(position, { mean, variance }) {
  return Math.exp(-0.5 * (position - mean) ** 2 / variance) / Math.sqrt(2 * Math.PI * variance);
}

function gaussianPoints(x, y, estimate, [min, max]) {
  // Plot the display grid and add samples around any narrow Gaussian peak.
  const grid = Array.from({ length: 161 }, (_, index) => min + index * (max - min) / 160);
  const spread = Math.sqrt(estimate.variance);
  for (let offset = -12; offset <= 12; offset++) {
    const position = estimate.mean + offset * spread / 3;
    if (position > min && position < max) grid.push(position);
  }
  grid.sort((a, b) => a - b);
  return grid.map(position => [x(position), y(density(position, estimate))].join(',')).join(' ');
}

export default function NonlinearLab({ initialMean = 0, initialPriorSpread = 2 }) {
  const [mean, setMean] = useState(initialMean);
  const [priorSpread, setPriorSpread] = useState(initialPriorSpread);
  const [reading, setReading] = useState(4);
  const [readingSpread, setReadingSpread] = useState(1);
  const [count, setCount] = useState(600);
  const [seed, setSeed] = useState(29);
  const variance = priorSpread ** 2;
  const observationVariance = readingSpread ** 2;
  const extended = extendedUpdate(mean, variance, reading, observationVariance);
  const unscented = unscentedUpdate(mean, variance, reading, observationVariance);
  const particles = useMemo(() => particleUpdate(mean, priorSpread, reading, readingSpread, count, seed),
    [mean, priorSpread, reading, readingSpread, count, seed]);
  const spread = [extended, unscented].map(estimate => Math.abs(estimate.mean) + 4 * Math.sqrt(estimate.variance));
  const particleExtent = Math.max(...particles.particles.map(particle => Math.abs(particle.position)));
  const axisHalfWidth = Math.ceil(Math.max(8, particleExtent, ...spread) / 4) * 4;
  const xDomain = [-axisHalfWidth, axisHalfWidth];
  const xTicks = [-axisHalfWidth, -axisHalfWidth / 2, 0, axisHalfWidth / 2, axisHalfWidth];
  const histogram = weightedHistogram(particles.particles, ...xDomain, 64);
  const peak = Math.max(density(extended.mean, extended), density(unscented.mean, unscented),
    ...histogram.map(bin => bin.density));
  const tickInterval = Math.max(0.25, Math.ceil(peak) / 4);
  const yTicks = [0, tickInterval, 2 * tickInterval, 3 * tickInterval, 4 * tickInterval];
  return <div className="extra-lab">
    <Slider name="Prior mean" value={mean} min={-3} max={3} step={0.1} onChange={setMean} format={value => fixed(value) + ' m'} />
    <Slider name="Prior spread" value={priorSpread} min={0.5} max={3} step={0.1} onChange={setPriorSpread} format={value => fixed(value) + ' m'} />
    <Slider name="Squared-offset reading" value={reading} min={0} max={9} step={0.25} onChange={setReading} format={value => fixed(value, 2) + ' m²'} />
    <Slider name="Reading spread" value={readingSpread} min={0.25} max={3} step={0.25} onChange={setReadingSpread} format={value => fixed(value, 2) + ' m²'} />
    <Slider name="Particles" value={count} min={100} max={1200} step={100} onChange={setCount} />
    <Slider name="Particle seed" value={seed} min={11} max={50} onChange={setSeed} />
    <Axes square label="Posterior rail position density from the extended and unscented Kalman updates and weighted particle histogram"
      xLabel="Signed rail position (m)" yLabel="Density (1/m)" xDomain={xDomain} xTicks={xTicks}
      yDomain={[0, 4 * tickInterval]} yTicks={yTicks}>
      {(x, y) => <>
        {histogram.map(({ start, width, density: height }) =>
          <rect key={start} x={x(start)} y={y(height)} width={x(start + width) - x(start)}
            height={y(0) - y(height)} fill={color.teal} fillOpacity="0.42" />)}
        <polyline points={gaussianPoints(x, y, unscented, xDomain)} fill="none" stroke={color.lime} strokeWidth="2" />
        <polyline points={gaussianPoints(x, y, extended, xDomain)} fill="none" stroke={color.amber}
          strokeDasharray="5 3" strokeWidth="1.7" />
      </>}
    </Axes>
    <Legend items={[
      ['Extended Kalman (dashed)', color.amber],
      ['Unscented Kalman (solid)', color.lime],
      ['Weighted particles (bars)', color.teal],
    ]} />
    <Metrics items={[
      ['Extended predicted reading', fixed(extended.predictedReading, 2) + ' m²'],
      ['Unscented predicted reading', fixed(unscented.predictedReading, 2) + ' m²'],
      ['Extended posterior mean', fixed(extended.mean, 2) + ' m'],
      ['Unscented posterior mean', fixed(unscented.mean, 2) + ' m'],
      ['Particle mass west of zero', fixed((1 - particles.positiveMass) * 100) + '%'],
      ['Particle mass east of zero', fixed(particles.positiveMass * 100) + '%'],
      ['Effective particle count', fixed(particles.effectiveCount) + ' of ' + count],
    ]} />
    <p>One acquisition epoch on a fixed rail. The sensor reports squared position with independent additive Gaussian noise. Both Gaussian methods retain one mean and variance. Particle bars show weighted density before resampling from a fixed-seed Gaussian prediction. Identical curves overlap when both Gaussian methods return the same state distribution.</p>
  </div>;
}
