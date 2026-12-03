import React, { useMemo, useState } from 'react';
import { Axes } from '../../../../components/lab/PlotKit.jsx';
import { Bars, Lab, LinePlot, Matrix, Metrics, Select, Slider, color, coolWarm, normal, randomSource, softmax } from './shared.jsx';
import { driftMetrics, h100, roofline, trainGridworld } from './operations-models.js';

const fixed2 = value => value.toFixed(2);
const percentage = value => (100 * value).toFixed(1) + '%';

function GridworldLab() {
  const [discount, setDiscount] = useState(0.95);
  const [exploration, setExploration] = useState(0.1);
  const [episodes, setEpisodes] = useState(200);
  const result = useMemo(() => trainGridworld({ discount, exploration, episodes, random: randomSource(1729) }),
    [discount, exploration, episodes]);

  return (
    <Lab
      controls={<>
        <Slider name="Discount factor γ" min={0.5} max={0.99} step={0.01} value={discount} format={fixed2} onChange={setDiscount} />
        <Slider name="Exploration probability ε" min={0} max={0.5} step={0.05} value={exploration} format={percentage} onChange={setExploration} />
        <Slider name="Training episodes" min={10} max={500} step={10} value={episodes} onChange={setEpisodes} />
      </>}
      note="Each setting retrains from zero with the same random seed. Every ordinary move costs 0.04 reward, including a move into a wall. Goal and pit squares end the episode. This value table applies only to the 16 states in this grid."
    >
      <Matrix
        values={result.board}
        label="Four-by-four grid with learned state values and greedy action arrows. Start is top left and the goal is bottom right."
        renderCell={({ arrow, value, special }, row, col) => special ?? `${arrow} ${value.toFixed(2)}${row === 0 && col === 0 ? ' S' : ''}`}
        toneFor={({ value, special }) => {
          if (special === 'Wall') return 'var(--surface-muted)';
          if (special === 'Goal +1') return coolWarm(1, 1);
          if (special === 'Pit −1') return coolWarm(-1, 1);
          return coolWarm(value, 1);
        }}
      />
      <Metrics items={[
        ['Learned start value', result.startValue.toFixed(3)],
        ['Optimal start value', result.optimal.toFixed(3)],
        ['Recent total reward, mean', result.meanReturn.toFixed(3)],
        ['Shortest goal path found', result.shortest === null ? 'Goal not reached' : result.shortest + ' steps'],
      ]} />
    </Lab>
  );
}

const rewardMeans = [1, 2.5, 1.5];
const valueBaseline = 'Learned value baseline';
const noBaseline = 'No baseline';

export function simulateBandit(noise, withBaseline) {
  const logits = [0, 0, 0];
  const gradientSums = [0, 0, 0];
  const curves = softmax(logits).map(probability => [[0, probability]]);
  const random = randomSource(1729);
  let squaredGradientSum = 0;
  let baseline = 0;

  for (let step = 1; step <= 200; step++) {
    const policy = softmax(logits);
    const draw = random();
    const action = draw < policy[0] ? 0 : draw < policy[0] + policy[1] ? 1 : 2;
    const reward = rewardMeans[action] + noise * normal(random);
    const advantage = withBaseline ? reward - baseline : reward;

    policy.forEach((probability, i) => {
      const gradient = advantage * (Number(i === action) - probability);
      gradientSums[i] += gradient;
      squaredGradientSum += gradient * gradient;
      logits[i] += 0.15 * gradient;
    });

    if (withBaseline) baseline += 0.1 * advantage;
    softmax(logits).forEach((probability, i) => curves[i].push([step, probability]));
  }

  const policy = softmax(logits);
  const gradientVariance = squaredGradientSum / 200 - gradientSums.reduce((sum, value) => sum + (value / 200) ** 2, 0);
  const expectedReturn = policy.reduce((sum, probability, i) => sum + probability * rewardMeans[i], 0);
  return { curves, bestAction: policy[1], gradientVariance, expectedReturn };
}

function BanditLab() {
  const [mode, setMode] = useState(valueBaseline);
  const [noise, setNoise] = useState(2);
  const result = useMemo(() => simulateBandit(noise, mode === valueBaseline), [noise, mode]);
  const tones = [color.blue, color.teal, color.lime];

  return (
    <Lab
      controls={<>
        <Select name="Policy gradient estimator" value={mode} values={[valueBaseline, noBaseline]} onChange={setMode} />
        <Slider name="Reward standard deviation" min={0.5} max={5} step={0.5} value={noise} format={fixed2} onChange={setNoise} />
      </>}
      note="This seeded 200-step run uses a single state and three actions. Gradient variance is the sum of the three empirical coordinate variances along the run. Individual paths vary, and this model has no delayed rewards."
    >
      <LinePlot
        label="Probabilities of three bandit actions across two hundred policy updates"
        xLabel="Policy updates" yLabel="Action probability"
        xDomain={[0, 200]} yDomain={[0, 1]} xTicks={[0, 50, 100, 150, 200]} yTicks={[0, 0.25, 0.5, 0.75, 1]}
        series={result.curves.map((points, i) => ({ name: `Action ${i + 1} · mean ${rewardMeans[i]}`, points, tone: tones[i] }))}
      />
      <Metrics items={[
        ['Final probability of best action', percentage(result.bestAction)],
        ['Empirical gradient variance', result.gradientVariance.toFixed(3)],
        ['Expected final reward', result.expectedReturn.toFixed(3)],
      ]} />
    </Lab>
  );
}

const formats = { 'FP16 (16-bit)': 16, 'INT8 (8-bit)': 8, 'INT4 (4-bit)': 4 };
const chartTicks = [1, 4, 16, 64, 256, 1024];

function RooflineChart({ intensity, tflops }) {
  const ridge = h100.compute / h100.bandwidth;
  const log = Math.log2;
  return (
    <Axes label="H100-class roofline with arithmetic intensity and attainable throughput on logarithmic scales"
      xLabel="Arithmetic intensity (FLOPs/byte)" yLabel="Performance (TFLOP/s)"
      xDomain={[-0.4, 10.5]} yDomain={[0, 10.35]} xTicks={[]} yTicks={[]}>
      {(x, y, top, bottom) => <>
        {chartTicks.map(tick => (
          <g key={tick}>
            <line className="gridline" x1={x(log(tick))} x2={x(log(tick))} y1={top} y2={bottom} />
            <text x={x(log(tick))} y={bottom + 18} textAnchor="middle">{tick}</text>
            <line className="gridline" x1={x(-0.4)} x2={x(10.5)} y1={y(log(tick))} y2={y(log(tick))} />
            <text x={x(-0.4) - 6} y={y(log(tick)) + 4} textAnchor="end">{tick}</text>
          </g>
        ))}
        <polyline points={`${x(-0.4)},${y(log(2 ** -0.4 * h100.bandwidth))} ${x(log(ridge))},${y(log(h100.compute))} ${x(10.5)},${y(log(h100.compute))}`}
          fill="none" stroke={color.teal} strokeWidth="2.5" />
        <circle cx={x(log(intensity))} cy={y(log(tflops))} r="5" fill={color.lime} stroke="var(--plot)" strokeWidth="2" />
      </>}
    </Axes>
  );
}

function RooflineLab() {
  const [parameterBillions, setParameterBillions] = useState(8);
  const [format, setFormat] = useState('INT4 (4-bit)');
  const [batch, setBatch] = useState(1);
  const result = roofline({ parameterBillions, bits: formats[format], batch });

  return (
    <Lab
      controls={<>
        <Slider name="Model parameters" min={3} max={70} value={parameterBillions} format={value => value + ' B'} onChange={setParameterBillions} />
        <Select name="Weight precision" value={format} values={Object.keys(formats)} onChange={setFormat} />
        <Slider name="Concurrent requests" min={1} max={256} value={batch} onChange={setBatch} />
      </>}
      note="The roof assumes 989 TFLOP/s of compute and 3.35 TB/s of memory bandwidth. The calculation streams weights once per batch and counts a small FP16 activation transfer. It excludes KV cache traffic, quantization metadata, conversion overhead, and scheduling."
    >
      <RooflineChart intensity={result.intensity} tflops={result.tflops} />
      <Metrics items={[
        ['Model weights', result.weightGB.toFixed(2) + ' GB'],
        ['Arithmetic intensity', result.intensity.toFixed(1) + ' FLOPs/byte'],
        ['Bottleneck', result.memoryBound ? 'Memory bandwidth' : 'Compute'],
        ['Time per token, lower bound', result.latencyMs.toFixed(2) + ' ms'],
        ['Aggregate throughput, upper bound', Math.round(result.throughput).toLocaleString('en') + ' tokens/s'],
      ]} />
    </Lab>
  );
}

function DriftLab() {
  const [mean, setMean] = useState(0);
  const [scale, setScale] = useState(1);
  const { masses, psi, accuracy } = driftMetrics({ mean, scale });
  const status = psi >= 0.25 ? 'Critical' : psi >= 0.1 ? 'Warning' : 'OK';
  const tone = status === 'Critical' ? 'var(--chart-rose)' : status === 'Warning' ? color.amber : color.teal;
  const max = Math.max(0.2, Math.ceil(Math.max(...masses) * 5) / 5);

  return (
    <Lab
      controls={<>
        <Slider name="Mean shift" min={-2} max={2} step={0.1} value={mean} format={value => value.toFixed(1) + ' σ'} onChange={setMean} />
        <Slider name="Scale multiplier" min={0.5} max={2.5} step={0.1} value={scale} format={value => value.toFixed(1) + '×'} onChange={setScale} />
      </>}
      note="The dashed line marks the 10% training mass in every fixed bin. The model accuracy uses a synthetic sine-shaped label rule and a classifier that predicts positive for x above zero. The warning and critical boundaries are example monitoring thresholds. Univariate PSI can miss changes in how features relate to each other."
    >
      <Bars items={masses.map((value, i) => ({ label: i + 1, value, tone }))}
        label="Production bin masses against an equal-mass training baseline"
        xLabel="Training decile" yLabel="Proportion" max={max} ticks={[0, max / 2, max]} reference={0.1} />
      <Metrics items={[
        ['Population Stability Index', psi.toFixed(4)],
        ['Alert status', status],
        ['Simulated classifier accuracy', percentage(accuracy)],
      ]} />
    </Lab>
  );
}

export default {
  'lab-gridworld-qlearning': GridworldLab,
  'lab-policy-gradient-bandit': BanditLab,
  'lab-quantization-roofline': RooflineLab,
  'lab-drift-psi-monitor': DriftLab,
};
