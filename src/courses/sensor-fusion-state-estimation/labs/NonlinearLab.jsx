import React, { useMemo, useState } from 'react';
import { exactPosterior, extendedUpdate, particleUpdate, unscentedUpdate, weightedHistogram } from './nonlinear.js';
import { Arrow, bell, c, ControlGroup, Curve, Dots, Drawing, FigurePlot, inUnit, Lab, Legend, Metrics, PlotStage, samples, Slider, StagePair, tone } from './LabParts.jsx';

const range = [-6, 6];
const metres = inUnit('m');
const readings = inUnit('m²');
const captions = {
  extended: 'The dashed line is all the extended filter knows about the curve: one point and its slope. The dotted curve is the answer worked out without that shortcut. Where the slope is zero, the filter cannot tell which way to move.',
  unscented: 'Three points pass through the real curve, and their weighted average becomes the predicted reading. That average includes the bend, which the tangent line misses. The result is still one bell, so it cannot show two separate places.',
  particle: 'Larger dots carry more weight. Particles near a place that explains the reading keep their weight, and the others fade. The bars add up that weight along the rail and can show two separate places.',
};

// A small slope with a large reading sends the extended estimate past the edge of the chart.
const offChart = (method, { mean }) => method !== 'particle' && Math.abs(mean) > range[1]
  ? `${method === 'extended' ? 'estimate' : 'extended filter'} ${metres(mean)}, off the chart` : undefined;

function CurveView({ method, mean, spread, reading, readingSpread, particles }) {
  const f = p => p * p;
  const points = [mean, mean + Math.sqrt(3) * spread, mean - Math.sqrt(3) * spread];
  // The axis grows so that the outer sigma points stay on the drawing.
  const top = method === 'unscented' ? [12, 24, 48].find(limit => limit >= Math.max(...points.map(f))) : 12;
  const edge = method === 'unscented' ? 7 : range[1];
  const inView = ([p, v]) => Math.abs(p) <= edge && v <= top;
  const largest = Math.max(...particles.map(particle => particle.weight));
  const tangent = p => mean ** 2 + 2 * mean * (p - mean);
  return <Drawing height={300} maxWidth={440} label={`The curve reading equals position squared, with a reading of ${reading.toFixed(2)} square metres and a prediction centred at ${mean.toFixed(1)} metres.`}>
    {width => <FigurePlot x={40} y={32} w={width - 54} h={216} xDomain={[-edge, edge]} yDomain={[-top / 6, top]} xTicks={[-6, -3, 0, 3, 6]} yTicks={[0, top / 3, 2 * top / 3, top]} yLabel="Reading (m²)" xLabel="Position (m)">{(px, py) => <>
      <rect x={px(-edge)} width={px(edge) - px(-edge)} y={py(Math.min(top, reading + readingSpread))} height={py(Math.max(-top / 6, reading - readingSpread)) - py(Math.min(top, reading + readingSpread))} fill={tone.reading} fillOpacity=".16" />
      <path d={`M${px(-edge)} ${py(reading)}H${px(edge)}`} stroke={tone.reading} strokeWidth="2.4" strokeDasharray="2 4" />
      <Curve points={samples(f, -Math.sqrt(top), Math.sqrt(top), 80)} px={px} py={py} tone={tone.truth} width={2.8} />
      <Curve points={samples(p => top * (-1 + 0.85 * bell(mean, spread ** 2)(p) / bell(0, spread ** 2)(0)) / 6, -edge, edge, 90)} px={px} py={py} tone={tone.before} dash="6 4" width={2.2} />
      {method === 'extended' && <Curve points={samples(tangent, -6, 6, 240).filter(([, v]) => v >= -2 && v <= top)} px={px} py={py} tone={tone.after} dash="7 4" width={2.6} />}
      {method !== 'particle' && <circle cx={px(mean)} cy={py(mean ** 2)} r="6" fill={method === 'extended' ? tone.after : tone.before} />}
      {method === 'unscented' && points.map((p, k) => [p, f(p), k ? 5 : 9]).filter(inView).map(([p, v, r]) => <circle key={p} cx={px(p)} cy={py(v)} r={r} fill={tone.after} stroke={c.plot} strokeWidth="1.6" />)}
      {method === 'particle' && particles.filter(({ position }) => inView([position, f(position)])).map(({ position, weight }, k) => <circle key={k} cx={px(position)} cy={py(f(position))} r={1.2 + 4.6 * Math.sqrt(weight / largest)} fill={tone.after} fillOpacity=".55" />)}
    </>}</FigurePlot>}
  </Drawing>;
}

function Belief({ method, extended, unscented, exact, bins }) {
  const shown = method === 'extended' ? [[extended, tone.after, undefined]] : method === 'unscented' ? [[extended, tone.limit, '7 4'], [unscented, tone.after, undefined]] : [];
  const peak = Math.max(...exact.map(row => row[1]), ...shown.map(([estimate]) => bell(0, estimate.variance)(0)), ...(method === 'particle' ? bins.map(bin => bin.density) : []));
  const top = Math.max(0.5, Math.ceil(peak * 2.2) / 2);
  const last = shown.at(-1)?.[0].mean;
  return <Drawing height={300} maxWidth={440} label={['How plausible each position is after the reading', offChart(method, extended)].filter(Boolean).join('. ')}>
    {width => <FigurePlot x={40} y={32} w={width - 54} h={216} xDomain={range} yDomain={[0, top]} xTicks={[-6, -3, 0, 3, 6]} yTicks={[0, [top / 2, String(top / 2)], [top, String(top)]]} yLabel="Density (1/m)" xLabel="Position (m)">{(px, py) => <>
      {method === 'particle' && bins.map(bin => <rect key={bin.start} x={px(bin.start)} width={Math.max(1, px(bin.start + bin.width) - px(bin.start) - 1)} y={py(bin.density)} height={py(0) - py(bin.density)} fill={tone.after} fillOpacity=".5" />)}
      {shown.map(([estimate, color, dash], k) => <Curve key={k} points={samples(bell(estimate.mean, estimate.variance), -6, 6, 400)} px={px} py={py} tone={color} dash={dash} width={2.8} />)}
      <Curve points={exact} px={px} py={py} tone={c.ink} dash="2 4" width={2.2} />
      {shown.length > 0 && Math.abs(last) <= range[1] && <Dots points={[[px(last), py(0)]]} color={tone.after} r={6} />}
      {offChart(method, extended) && <Arrow x1={px(Math.sign(extended.mean) * 4.6)} y1={py(0) - 12} x2={px(Math.sign(extended.mean) * 6)} y2={py(0) - 12} color={shown[0][1]} width={2.6} head={10} />}
    </>}</FigurePlot>}
  </Drawing>;
}

export default function NonlinearLab({ initialMean = 0, initialPriorSpread = 2, method = 'particle' }) {
  const [mean, setMean] = useState(initialMean);
  const [spread, setSpread] = useState(initialPriorSpread);
  const [reading, setReading] = useState(4);
  const [readingSpread, setReadingSpread] = useState(1);
  const [count, setCount] = useState(600);
  const [seed, setSeed] = useState(29);
  const inputs = [mean, spread ** 2, reading, readingSpread ** 2];
  const extended = extendedUpdate(...inputs);
  const unscented = unscentedUpdate(...inputs);
  const { particles, effectiveCount, positiveMass } = useMemo(() => particleUpdate(mean, spread, reading, readingSpread, count, seed), [mean, spread, reading, readingSpread, count, seed]);
  const exact = exactPosterior(...inputs, range);
  const stuck = method !== 'particle' && Math.abs((method === 'extended' ? extended : unscented).gain) < 1e-9;
  const metrics = {
    extended: [['Predicted reading', readings(extended.predictedReading)], ['Slope used', metres(2 * mean)], ['Estimate after the reading', metres(extended.mean)], ['Variance after the reading', readings(extended.variance)]],
    unscented: [['Predicted reading, three points', readings(unscented.predictedReading)], ['Predicted reading, centre only', readings(extended.predictedReading)], ['Unscented estimate', metres(unscented.mean)], ['Extended estimate', metres(extended.mean)]],
    particle: [['Weight west of zero', `${((1 - positiveMass) * 100).toFixed(1)}%`], ['Weight east of zero', `${(positiveMass * 100).toFixed(1)}%`], ['Effective particle count', `${effectiveCount.toFixed(1)} of ${count}`]],
  }[method];
  const belief = { extended: [['Extended filter', tone.after]], unscented: [['Unscented filter', tone.after], ['Extended filter', tone.limit, 'dashed']], particle: [['Weighted particles', tone.after]] }[method];
  return <Lab caption={captions[method]}>
    <StagePair>
      <PlotStage formula="reading = position²" status={stuck ? (method === 'extended' ? 'no slope, no correction' : 'both sides cancel') : undefined} tone="danger"><CurveView {...{ method, mean, spread, reading, readingSpread, particles }} /></PlotStage>
      <PlotStage formula="belief after the reading" status={offChart(method, extended)} tone="danger"><Belief {...{ method, extended, unscented, exact }} bins={weightedHistogram(particles, ...range, 48)} /></PlotStage>
    </StagePair>
    <Legend items={[['Sensor curve', tone.truth], ['Reading and its spread', tone.reading, 'dashed'], ['Prediction', tone.before, 'dashed'], ...belief, ['Full calculation', c.ink, 'dashed']]} />
    <ControlGroup title="Prediction and reading">
      <Slider name="Prior mean" value={mean} min={-3} max={3} step={0.5} onChange={setMean} format={inUnit('m', 1)} />
      <Slider name="Prior spread" value={spread} min={0.5} max={method === 'unscented' ? 2 : 3} step={0.5} onChange={setSpread} format={inUnit('m', 1)} />
      <Slider name="Reading" value={reading} min={0} max={9} step={0.5} onChange={setReading} format={inUnit('m²', 1)} />
      <Slider name="Reading spread" value={readingSpread} min={0.25} max={3} step={0.25} onChange={setReadingSpread} format={readings} />
    </ControlGroup>
    {method === 'particle' && <ControlGroup title="Particles">
      <Slider name="Particles" value={count} min={100} max={1200} step={100} onChange={setCount} />
      <Slider name="Particle seed" value={seed} min={11} max={50} onChange={setSeed} />
    </ControlGroup>}
    <Metrics items={metrics} />
  </Lab>;
}
