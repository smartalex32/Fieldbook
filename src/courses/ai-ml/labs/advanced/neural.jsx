import React, { useMemo, useState } from 'react';
import { correlate, fitNetwork, gradientTrace, target } from './neural-models.js';
import { Bars, Lab, LinePlot, Matrix, Metrics, Select, Slider, Switch, color, coolWarm, grid, normal, randomSource, softmax } from './shared.jsx';

function NeuralFit() {
  const [width, setWidth] = useState(16);
  const [depth, setDepth] = useState(2);
  const [kind, setKind] = useState('ReLU');
  const { forward, mse, parameters, steps } = useMemo(() => fitNetwork(width, depth, kind, randomSource(17)), [width, depth, kind]);
  const sample = grid(-1, 1, 161);
  const series = [
    { name: 'Synthetic target', points: sample.map(x => [x, target(x)]), tone: color.teal, dashed: true },
    { name: 'Network prediction', points: sample.map(x => [x, forward(x)]) },
  ];
  return (
    <Lab controls={
      <>
        <Slider name="Hidden units per layer" value={width} min={2} max={64} step={2} onChange={setWidth} />
        <Slider name="Hidden layers" value={depth} min={1} max={4} onChange={setDepth} />
        <Select name="Activation" value={kind} values={['ReLU', 'GELU', 'Tanh']} onChange={setKind} />
      </>
    } note="This runs deterministic minibatch Adam on 100 synthetic samples, with the first-layer activation centers spread across the input. Wide networks use fewer updates to keep browser training responsive. The fitted curve depends on initialization and does not establish an approximation bound.">
      <LinePlot series={series} label="Network predictions and the target oscillation"
        xLabel="Input x" yLabel="Output" xDomain={[-1, 1]} yDomain={[-2, 2]}
        xTicks={[-1, -0.5, 0, 0.5, 1]} yTicks={[-2, -1, 0, 1, 2]} />
      <Metrics items={[
        ['Trainable parameters', parameters.toLocaleString('en-US')],
        ['Training MSE', mse.toFixed(4)],
        ['Adam updates', steps.toLocaleString('en-US')],
      ]} />
    </Lab>
  );
}

const initScale = { 'Small (0.5/n)': 0.5, 'Xavier (1/n)': 1, 'He (2/n)': 2 };

function GradientFlow() {
  const [depth, setDepth] = useState(20);
  const [scheme, setScheme] = useState('Xavier (1/n)');
  const [residual, setResidual] = useState(false);
  const trace = useMemo(() => {
    const random = randomSource(72);
    return gradientTrace(depth, initScale[scheme], residual, () => normal(random));
  }, [depth, scheme, residual]);
  function renderTrace(name, traces) {
    const series = traces.map(({ label, values, tone }) => ({
      name: label,
      tone,
      points: values.map((value, i) => [i + 1, Math.log10(Math.max(1e-12, value))]),
    }));
    const magnitudes = series.flatMap(({ points }) => points.map(([, value]) => value));
    const bottom = Math.min(-2, Math.floor(Math.min(...magnitudes)));
    const top = Math.max(1, Math.ceil(Math.max(...magnitudes)));
    return (
      <LinePlot series={series} label={name + ' by network layer'}
        xLabel="Layer" yLabel={'log₁₀ ' + name.toLowerCase()}
        xDomain={[1, depth]} yDomain={[bottom, top]} xTicks={[1, Math.round(depth / 2), depth]}
        yTicks={grid(bottom, top, 4).map(value => Number(value.toFixed(1)))} />
    );
  }
  return (
    <Lab controls={
      <>
        <Slider name="Network depth (layers)" value={depth} min={4} max={30} step={2} onChange={setDepth} />
        <Select name="Initialization" value={scheme} values={Object.keys(initScale)} onChange={setScheme} />
        <Switch name="Residual skips" checked={residual} onChange={setResidual} />
      </>
    } note="The model runs one forward and backward pass on a seeded Gaussian batch through width-64 ReLU layers. Residual branches have scale 0.2. Real training also changes the weights and often uses normalization.">
      {renderTrace('Activation SD', [{ label: 'Activation SD', values: trace.forward }])}
      {renderTrace('Gradient norm', [
        { label: 'Weight gradients', values: trace.backward },
        { label: 'Activation gradients', values: trace.activationGradients, tone: color.teal },
      ])}
      <Metrics items={[
        ['Input / output activation gradient', (trace.inputGradient / trace.activationGradients.at(-1)).toExponential(2)],
        ['Final activation SD', trace.forward.at(-1).toPrecision(4)],
      ]} />
    </Lab>
  );
}

const kernels = {
  'Vertical Sobel': [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]],
  'Horizontal Sobel': [[-1, -2, -1], [0, 0, 0], [1, 2, 1]],
  Laplacian: [[0, -1, 0], [-1, 4, -1], [0, -1, 0]],
  'Gaussian blur': [[1, 2, 1], [2, 4, 2], [1, 2, 1]].map(row => row.map(value => value / 16)),
  'Box blur': Array.from({ length: 3 }, () => [1 / 9, 1 / 9, 1 / 9]),
};
const image = Array.from({ length: 8 }, (_, row) => Array.from({ length: 8 }, (_, col) =>
  Number(row >= 2 && row <= 5 && col >= 2 && col <= 5)));

function FilterWorkbench() {
  const [preset, setPreset] = useState('Vertical Sobel');
  const [padding, setPadding] = useState(1);
  const [stride, setStride] = useState(1);
  const [custom, setCustom] = useState(kernels['Vertical Sobel']);
  const kernel = preset === 'Custom' ? custom : kernels[preset];
  const output = correlate(image, kernel, padding, stride);
  const lo = Math.min(...output.flat());
  const hi = Math.max(...output.flat());
  const scale = Math.max(1e-9, -lo, hi);
  return (
    <Lab controls={
      <>
        <Select name="3 × 3 kernel" value={preset} values={[...Object.keys(kernels), 'Custom']} onChange={setPreset} />
        <Slider name="Zero padding (pixels)" value={padding} min={0} max={2} onChange={setPadding} />
        <Slider name="Stride (pixels)" value={stride} min={1} max={3} onChange={setStride} />
        {preset === 'Custom' && custom.map((row, y) => row.map((value, x) => (
          <Slider key={y + ':' + x} name={'Weight [' + y + ', ' + x + ']'} value={value} min={-4} max={4} step={0.25}
            onChange={next => setCustom(previous => previous.map((line, j) =>
              j === y ? line.map((weight, i) => i === x ? next : weight) : line))} />
        )))}
      </>
    } note="The input is a synthetic square. The displayed operation is cross-correlation, the convention used by common convolution layers. Orange cells are positive and teal cells are negative.">
      <div className="lab-controls">
        <div>
          <p className="lab-caption">Input image</p>
          <Matrix values={image} label="8 by 8 square test image" toneFor={value => coolWarm(value, 1)} renderCell={String} />
        </div>
        <div>
          <p className="lab-caption">Output feature map</p>
          <Matrix values={output} label="Convolution feature map with activation values"
            toneFor={value => coolWarm(value, scale)} renderCell={value => Number(value.toFixed(2))} />
        </div>
      </div>
      <Metrics items={[
        ['Output shape', output.length + ' × ' + output.length],
        ['Minimum activation', lo.toFixed(2)],
        ['Maximum activation', hi.toFixed(2)],
      ]} />
    </Lab>
  );
}

function AttentionScaling() {
  const [dimension, setDimension] = useState(64);
  const [scaled, setScaled] = useState(true);
  const random = randomSource(491);
  const query = Array.from({ length: 256 }, () => normal(random));
  const keys = Array.from({ length: 8 }, () => Array.from({ length: 256 }, () => normal(random)));
  const scores = keys.map(key => key.slice(0, dimension).reduce((sum, value, i) => sum + value * query[i], 0));
  const weights = softmax(scores.map(score => score / (scaled ? Math.sqrt(dimension) : 1)));
  const entropy = -weights.reduce((sum, value) => sum + (value > 0 ? value * Math.log(value) : 0), 0);
  const jacobian = Math.hypot(...weights.flatMap((weight, i) => weights.map((value, j) =>
    weight * (Number(i === j) - value))));
  return (
    <Lab controls={
      <>
        <Slider name="Key dimensions" value={dimension} min={4} max={256} step={4} onChange={setDimension} />
        <Switch name="Divide scores by √d" checked={scaled} onChange={setScaled} />
      </>
    } note="Scores are dot products of fixed seeded Gaussian vectors. Scaling moderates the typical logit variance. An individual draw need not become more peaked at every larger dimension.">
      <Bars label="Attention weights for eight keys" xLabel="Key" yLabel="Weight"
        items={weights.map((value, i) => ({ label: i + 1, value }))} max={1} ticks={[0, 0.25, 0.5, 0.75, 1]} />
      <Metrics items={[
        ['Largest weight', Math.max(...weights).toFixed(4)],
        ['Entropy', entropy.toFixed(3) + ' nats'],
        ['Softmax Jacobian norm', jacobian.toFixed(4)],
      ]} />
    </Lab>
  );
}

export default {
  'lab-mlp-function-approx': NeuralFit,
  'lab-deep-gradient-flow': GradientFlow,
  'lab-conv2d-filter-workbench': FilterWorkbench,
  'lab-attention-scaling': AttentionScaling,
};
