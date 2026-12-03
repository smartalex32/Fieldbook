import React, { useMemo, useState } from 'react';
import { Axes, Legend } from '../../../../components/lab/PlotKit.jsx';
import { fuseRetrieval, reverseSpiral, signalRetention } from './generative-models.js';
import { Lab, LinePlot, Metrics, Select, Slider, Switch, color, grid, normal, randomSource } from './shared.jsx';

function RetrievalFusion() {
  const [preset, setPreset] = useState('Mixed');
  const [weight, setWeight] = useState(0.5);
  const { query, results } = fuseRetrieval(preset, weight);
  const target = results.find(document => document.id === 'D1');
  return (
    <Lab controls={
      <>
        <Select name="Query preset" value={preset} values={['Conceptual', 'Exact code', 'Mixed']} onChange={setPreset} />
        <Slider name="Dense retrieval weight" value={weight} min={0} max={1} step={0.1}
          format={value => value.toFixed(1)} onChange={setWeight} />
      </>
    } note="The eight synthetic snippets use hand-assigned semantic vectors and a lexical score based on exact code matches and shared words. Tied channel scores use their mean rank. The fusion step uses k = 2.">
      <p className="lab-caption"><strong>Query</strong> “{query}”</p>
      <Axes label="Reciprocal rank fusion scores with the relevant document D1 highlighted"
        xLabel="Fused reciprocal rank score" yLabel="Retrieved documents"
        xDomain={[0, 0.38]} yDomain={[0.3, 8.7]} xTicks={[0, 0.1, 0.2, 0.3]} yTicks={[]}>
        {(x, y) => results.map(({ id, score }, i) => (
          <g key={id}>
            <rect x={x(0)} y={y(8 - i + 0.29)} width={x(score) - x(0)}
              height={y(0) - y(0.58)} rx="2" fill={id === 'D1' ? color.teal : color.lime} />
            <text x={x(score) + 7} y={y(8 - i) + 4}>{id}</text>
          </g>
        ))}
      </Axes>
      <Metrics items={[
        ['Relevant document', 'D1 · TB-401'],
        ['D1 rank', String(target.rank)],
        ['Reciprocal rank', (1 / target.rank).toFixed(3)],
        ['First displayed result', results[0].id],
      ]} />
    </Lab>
  );
}

const spiral = (() => {
  const random = randomSource(9134);
  const sample = grid(0.4, 2.9 * Math.PI, 200).map(angle => [
    angle * Math.cos(angle) + 0.09 * normal(random),
    angle * Math.sin(angle) + 0.09 * normal(random),
  ]);
  const mean = [0, 1].map(i => sample.reduce((sum, point) => sum + point[i], 0) / sample.length);
  const variance = [0, 1].map(i => sample.reduce((sum, point) => sum + (point[i] - mean[i]) ** 2, 0) / sample.length);
  return sample.map(point => point.map((value, i) => (value - mean[i]) / Math.sqrt(variance[i])));
})();

const fixedNoise = (() => {
  const random = randomSource(489);
  return spiral.map(() => [normal(random), normal(random)]);
})();

function SpiralDiffusion() {
  const [step, setStep] = useState(50);
  const [schedule, setSchedule] = useState('Cosine');
  const [showReverse, setShowReverse] = useState(false);
  const alpha = signalRetention(step, schedule);
  const signal = Math.sqrt(alpha);
  const noise = Math.sqrt(1 - alpha);
  const reverse = useMemo(() => reverseSpiral(spiral, fixedNoise[4], schedule), [schedule]);
  const points = spiral.map(([a, b], i) => [
    signal * a + noise * fixedNoise[i][0],
    signal * b + noise * fixedNoise[i][1],
  ]);
  const halfway = signalRetention(50, schedule);
  return (
    <Lab controls={
      <>
        <Slider name="Diffusion step" value={step} min={0} max={100} step={5} onChange={setStep} />
        <Select name="Noise schedule" value={schedule} values={['Linear', 'Cosine']} onChange={setSchedule} />
        <Switch name="Show oracle reverse path" checked={showReverse} onChange={setShowReverse} />
      </>
    } note="Forward frames reuse seeded noise across steps. The optional reverse trace uses the mixture's exact conditional mean in a deterministic DDIM update. A learned image denoiser would estimate this quantity from training data.">
      <Axes label={'Synthetic spiral noised to step ' + step} xLabel="Coordinate 1" yLabel="Coordinate 2"
        xDomain={[-4, 4]} yDomain={[-4, 4]} xTicks={[-4, -2, 0, 2, 4]} yTicks={[-4, -2, 0, 2, 4]} square>
        {(x, y) => (
          <>
            {points.map(([a, b], i) => (
              <circle key={i} cx={x(a)} cy={y(b)} r="2.25" fill={color.lime} opacity="0.55" />
            ))}
            {showReverse && (
              <>
                <polyline points={reverse.slice(step).map(([a, b]) => x(a) + ',' + y(b)).join(' ')}
                  fill="none" stroke={color.teal} strokeWidth="2" />
                <circle cx={x(reverse[step][0])} cy={y(reverse[step][1])} r="5"
                  fill={color.teal} stroke="var(--plot)" strokeWidth="1.5" />
              </>
            )}
          </>
        )}
      </Axes>
      {showReverse && <Legend items={[[ 'Forward samples', color.lime ], [ 'Reverse path from step 100', color.teal ]]} />}
      <LinePlot series={[{ name: 'Cumulative retained signal', points: grid(0, 100, 101).map(i => [i, signalRetention(i, schedule)]) }]}
        point={[step, alpha]} label="Cumulative signal retention by diffusion step"
        xLabel="Diffusion step" yLabel="Retained signal power" xDomain={[0, 100]} yDomain={[0, 1]}
        xTicks={[0, 25, 50, 75, 100]} yTicks={[0, 0.25, 0.5, 0.75, 1]} />
      <Metrics items={[
        ['Signal coefficient', signal.toFixed(3)],
        ['Noise coefficient', noise.toFixed(3)],
        ['Signal-to-noise ratio', noise === 0 ? '∞' : (alpha / (1 - alpha)).toPrecision(3)],
        ['Signal power at step 50', halfway.toFixed(3)],
      ]} />
    </Lab>
  );
}

export default {
  'lab-hybrid-rrf-retrieval': RetrievalFusion,
  'lab-diffusion-forward-reverse': SpiralDiffusion,
};
