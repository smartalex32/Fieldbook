import React, { useState } from 'react';
import { Axes, Legend } from '../../../../components/lab/PlotKit.jsx';
import { adapterBudget, preferenceSlope, ropeSimilarity, scalingLoss, scalingOptimum, transformerBudget } from './generative-models.js';
import { Lab, LinePlot, Metrics, Select, Slider, color, grid } from './shared.jsx';

function RopeCache() {
  const [distance, setDistance] = useState(48);
  const [layers, setLayers] = useState(32);
  const [heads, setHeads] = useState('8');
  const [context, setContext] = useState(8192);
  const [batch, setBatch] = useState(8);
  const { params, weightsGiB, cacheGiB } = transformerBudget(layers, Number(heads), context, batch);
  return (
    <Lab controls={
      <>
        <Slider name="Relative token distance" value={distance} min={0} max={512} onChange={setDistance} />
        <Slider name="Decoder layers" value={layers} min={12} max={80} step={4} onChange={setLayers} />
        <Select name="KV heads (32 query heads)" value={heads} values={['1', '4', '8', '32']} onChange={setHeads} />
        <Slider name="Context length (tokens)" value={context} min={1024} max={131072} step={1024} onChange={setContext}
          format={value => value.toLocaleString('en-US')} />
        <Slider name="Sequences per batch" value={batch} min={1} max={64} onChange={setBatch} />
      </>
    } note="RoPE uses a head width of 128 and identical normalized query and key vectors. The curve is oscillatory. Memory counts BF16 decoder weights and KV entries. Embeddings, workspace, and allocator overhead are excluded.">
      <LinePlot
        series={[{ name: 'RoPE', points: grid(0, 512, 257).map(x => [x, ropeSimilarity(x)]) }]}
        point={[distance, ropeSimilarity(distance)]}
        label="Average rotary inner product versus relative token distance"
        xLabel="Relative token distance" yLabel="Rotary inner product"
        xDomain={[0, 512]} yDomain={[-0.2, 1]} xTicks={[0, 128, 256, 384, 512]} yTicks={[-0.2, 0.2, 0.6, 1]}
      />
      <Metrics items={[
        ['Selected inner product', ropeSimilarity(distance).toFixed(3)],
        ['Decoder parameters', (params / 1e9).toFixed(2) + ' B'],
        ['Weight memory', weightsGiB.toFixed(2) + ' GiB'],
        ['KV cache', cacheGiB.toFixed(2) + ' GiB'],
        ['Weight and KV total', (weightsGiB + cacheGiB).toFixed(2) + ' GiB'],
      ]} />
    </Lab>
  );
}

function ScalingPlanner() {
  const [gpus, setGpus] = useState(64);
  const [days, setDays] = useState(14);
  const [billions, setBillions] = useState(7);
  const [efficiency, setEfficiency] = useState(40);
  const compute = gpus * 989e12 * efficiency / 100 * days * 86400;
  const { tokens, loss } = scalingLoss(billions * 1e9, compute);
  const optimum = scalingOptimum(compute) / 1e9;
  const maximum = Math.max(70, 1.1 * optimum);
  const domain = [Math.log10(0.5), Math.log10(maximum)];
  const points = grid(...domain, 100).map(x => [x, scalingLoss(10 ** x * 1e9, compute).loss]);
  const low = Math.floor(Math.min(...points.map(([, y]) => y)) * 10) / 10;
  const high = Math.ceil(Math.max(...points.map(([, y]) => y)) * 10) / 10;
  return (
    <Lab controls={
      <>
        <Slider name="GPU count" value={gpus} min={8} max={1024} step={8} onChange={setGpus} />
        <Slider name="Training days" value={days} min={1} max={60} onChange={setDays} />
        <Slider name="Parameters (billions)" value={billions} min={0.5} max={70} step={0.5} onChange={setBillions} />
        <Slider name="Model FLOPs utilization (%)" value={efficiency} min={20} max={60} step={5} onChange={setEfficiency} />
      </>
    } note="The fitted loss model applies to the source experiment's training regime. Its minimum is calculated from the displayed law. Each GPU is modeled at 989 TFLOP/s before utilization.">
      <LinePlot series={[
        { name: 'Fixed-compute loss', points },
        { name: 'Fitted optimum', tone: color.teal, dashed: true,
          points: [[Math.log10(optimum), low], [Math.log10(optimum), high]] },
      ]} label="Fitted validation loss at different allocations of a fixed compute budget"
        point={[Math.log10(billions), loss]}
        xLabel="log₁₀ model parameters (billions)" yLabel="Loss (nats)"
        xDomain={domain} yDomain={[low, high]} xTicks={[0, 1, ...(domain[1] >= 2 ? [2] : [])]}
        yTicks={grid(low, high, 5).map(value => Number(value.toFixed(2)))} />
      <Metrics items={[
        ['Training compute', compute.toExponential(3) + ' FLOPs'],
        ['Training tokens', (tokens / 1e9).toFixed(1) + ' B'],
        ['Tokens per parameter', (tokens / (billions * 1e9)).toFixed(1)],
        ['Fitted loss', loss.toFixed(3) + ' nats'],
        ['Perplexity', Math.exp(loss).toFixed(2)],
        ['Fitted optimal model', optimum.toFixed(2) + ' B'],
      ]} />
    </Lab>
  );
}

function AdapterMemory() {
  const [model, setModel] = useState('7B');
  const [rank, setRank] = useState(16);
  const [scope, setScope] = useState('All linear layers');
  const [precision, setPrecision] = useState('4-bit QLoRA');
  const { trainable, baseParameters, baseGB, adapterGB, optimizerGB, totalGB } =
    adapterBudget(model, rank, scope === 'All linear layers', precision === '4-bit QLoRA');
  const components = [
    ['Frozen weights', color.teal, baseGB],
    ['Adapter weights and gradients', color.lime, adapterGB],
    ['Adapter optimizer accounting', color.blue, optimizerGB],
  ];
  const top = Math.max(80, Math.ceil(totalGB / 20) * 20);
  return (
    <Lab controls={
      <>
        <Select name="Base model" value={model} values={['7B', '13B', '70B']} onChange={setModel} />
        <Slider name="Adapter rank" value={rank} min={4} max={128} step={4} onChange={setRank} />
        <Select name="Target modules" value={scope} values={['Attention Q/V only', 'All linear layers']} onChange={setScope} />
        <Select name="Base weight precision" value={precision} values={['BF16 LoRA', '4-bit QLoRA']} onChange={setPrecision} />
      </>
    } note="This worksheet approximates each adapted matrix as square and uses a 16-byte budget per adapter parameter, including 4 bytes for an optional master copy. Activation memory, dequantization buffers, and framework workspace are additional.">
      <Axes label="Stacked static memory usage by component with GPU capacity references"
        xLabel="Static model allocation" yLabel="Memory (GB)" xDomain={[0, 1]} yDomain={[0, top]}
        xTicks={[]} yTicks={[0, 16, 24, 48, 80, ...(top > 80 ? [top] : [])]}>
        {(x, y) => (
          <>
            {components.map(([name, tone, gb], i) => {
              const previous = components.slice(0, i).reduce((sum, item) => sum + item[2], 0);
              return <rect key={name} x={x(0.26)} y={y(previous + gb)} width={x(0.74) - x(0.26)}
                height={y(previous) - y(previous + gb)} fill={tone} />;
            })}
            {[16, 24, 48, 80].map(gb => (
              <line key={gb} x1={x(0)} x2={x(1)} y1={y(gb)} y2={y(gb)}
                stroke="var(--chart-axis)" strokeDasharray="4 4" />
            ))}
          </>
        )}
      </Axes>
      <Legend items={components.map(([name, tone]) => [name, tone])} />
      <Metrics items={[
        ['Trainable parameters', (trainable / 1e6).toFixed(2) + ' M'],
        ['Trainable fraction', (100 * trainable / baseParameters).toFixed(2) + '%'],
        ['Static total', totalGB.toFixed(2) + ' GB'],
        ['Below 24 GB static budget', totalGB < 24 ? 'Yes' : 'No'],
      ]} />
    </Lab>
  );
}

function PreferenceDynamics() {
  const [beta, setBeta] = useState(0.1);
  const [margin, setMargin] = useState(-1);
  const [drift, setDrift] = useState(1);
  const { loss, weight } = preferenceSlope(margin, beta);
  const margins = grid(-5, 5, 101);
  const reward = value => 1.5 * value - 0.35 * value * value;
  const driftGrid = grid(0, 5, 101);
  const yTop = Math.max(1.5, Math.ceil(preferenceSlope(-5, beta).loss));
  return (
    <Lab controls={
      <>
        <Slider name="DPO penalty β" value={beta} min={0.05} max={1} step={0.05} format={value => value.toFixed(2)} onChange={setBeta} />
        <Slider name="Preference margin (nats)" value={margin} min={-5} max={5} step={0.5} onChange={setMargin} />
        <Slider name="Illustrative distribution drift (√KL)" value={drift} min={0} max={5} step={0.1} onChange={setDrift} />
      </>
    } note="The upper plot is the exact scalar DPO loss and slope for one preference pair. The lower plot is a separate synthetic reward illustration. It does not predict how a chosen β translates to policy drift.">
      <LinePlot series={[
        { name: 'DPO loss', points: margins.map(x => [x, preferenceSlope(x, beta).loss]) },
        { name: 'Gradient magnitude', tone: color.teal, points: margins.map(x => [x, preferenceSlope(x, beta).weight]) },
      ]} point={[margin, loss]} label="Preference loss and gradient magnitude by log-ratio margin"
        xLabel="Preference margin (nats)" yLabel="Value" xDomain={[-5, 5]} yDomain={[0, yTop]}
        xTicks={[-5, -2.5, 0, 2.5, 5]} yTicks={grid(0, yTop, 4).map(value => Number(value.toFixed(1)))} />
      <LinePlot series={[
        { name: 'Proxy reward', tone: color.teal, dashed: true, points: driftGrid.map(x => [x, 1.5 * x]) },
        { name: 'Illustrative gold reward', points: driftGrid.map(x => [x, reward(x)]) },
      ]} point={[drift, reward(drift)]} label="Toy reward overoptimization as a function of policy drift"
        xLabel="Distribution drift (√KL)" yLabel="Reward" xDomain={[0, 5]} yDomain={[-2, 8]}
        xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[-2, 0, 2, 4, 6, 8]} />
      <Metrics items={[
        ['DPO loss', loss.toFixed(4) + ' nats'],
        ['Absolute loss slope', weight.toFixed(4)],
        ['Illustrative gold reward', reward(drift).toFixed(2)],
      ]} />
    </Lab>
  );
}

export default {
  'lab-rope-kv-calculator': RopeCache,
  'lab-scaling-law-planner': ScalingPlanner,
  'lab-lora-rank-memory': AdapterMemory,
  'lab-dpo-beta-dynamics': PreferenceDynamics,
};
