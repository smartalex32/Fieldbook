export function target(x) {
  return Math.sin(2 * Math.PI * x) + 0.5 * Math.cos(6 * Math.PI * x);
}

function activation(kind) {
  if (kind === 'Tanh') {
    return [Math.tanh, (_, output) => 1 - output * output];
  }
  if (kind === 'GELU') {
    const scale = Math.sqrt(2 / Math.PI);
    const gate = x => Math.tanh(scale * x * (1 + 0.044715 * x * x));
    return [
      x => 0.5 * x * (1 + gate(x)),
      (x) => {
        const tanh = gate(x);
        return 0.5 * (1 + tanh) + 0.5 * x * (1 - tanh * tanh) * scale * (1 + 0.134145 * x * x);
      },
    ];
  }
  return [x => Math.max(0, x), x => Number(x > 0)];
}

export function fitNetwork(width, depth, kind, random) {
  const [activate, slope] = activation(kind);
  const layers = Array.from({ length: depth + 1 }, (_, index) => {
    const input = index === 0 ? 1 : width;
    const output = index === depth ? 1 : width;
    const weights = Float64Array.from({ length: output * (input + 1) }, (_, position) => {
      const col = position % (input + 1);
      if (col === input) return 0;
      return (2 * random() - 1) * Math.sqrt(6 / (input + output));
    });
    if (index === 0) {
      const scale = kind === 'ReLU' ? 2 : 8;
      for (let i = 0; i < width; i++) {
        const center = 2 * i / (width - 1) - 1;
        const slope = scale * (0.85 + 0.3 * random()) * (i % 2 === 0 ? 1 : -1);
        weights[2 * i] = slope;
        weights[2 * i + 1] = -slope * center;
      }
    }
    return {
      input, output, weights,
      signal: new Float64Array(output),
      value: new Float64Array(output),
      delta: new Float64Array(output),
      derivative: new Float64Array(weights.length),
      firstMoment: new Float64Array(weights.length),
      secondMoment: new Float64Array(weights.length),
    };
  });
  const scalar = new Float64Array(1);
  function forward(x) {
    scalar[0] = x;
    let prev = scalar;
    for (const layer of layers) {
      for (let row = 0; row < layer.output; row++) {
        const offset = row * (layer.input + 1);
        let sum = layer.weights[offset + layer.input];
        for (let col = 0; col < layer.input; col++) sum += layer.weights[offset + col] * prev[col];
        layer.signal[row] = sum;
        layer.value[row] = layer.output === 1 ? sum : activate(sum);
      }
      prev = layer.value;
    }
    return prev[0];
  }

  const examples = Array.from({ length: 100 }, (_, i) => {
    const x = 2 * i / 99 - 1;
    return [x, target(x)];
  });
  const parameters = layers.reduce((sum, layer) => sum + layer.weights.length, 0);
  const batch = 8;
  const steps = Math.min(4000, Math.floor(4e7 / (batch * parameters)));
  const rate = 0.012;

  for (let step = 1; step <= steps; step++) {
    for (const layer of layers) layer.derivative.fill(0);
    for (let sample = 0; sample < batch; sample++) {
      const [x, y] = examples[Math.floor(random() * examples.length)];
      layers[depth].delta[0] = 2 * (forward(x) - y) / batch;
      for (let index = depth; index >= 0; index--) {
        const layer = layers[index];
        const previous = layers[index - 1];
        const inputValue = previous ? previous.value : scalar;
        previous?.delta.fill(0);
        for (let row = 0; row < layer.output; row++) {
          const offset = row * (layer.input + 1);
          const delta = layer.delta[row];
          layer.derivative[offset + layer.input] += delta;
          for (let col = 0; col < layer.input; col++) {
            layer.derivative[offset + col] += delta * inputValue[col];
            if (previous) previous.delta[col] += delta * layer.weights[offset + col];
          }
        }
        if (previous) {
          for (let col = 0; col < previous.output; col++) {
            previous.delta[col] *= slope(previous.signal[col], previous.value[col]);
          }
        }
      }
    }
    const correctedRate = rate * Math.sqrt(1 - 0.999 ** step) / (1 - 0.9 ** step);
    for (const { weights, derivative, firstMoment, secondMoment } of layers) {
      for (let i = 0; i < weights.length; i++) {
        const grad = derivative[i];
        firstMoment[i] = 0.9 * firstMoment[i] + 0.1 * grad;
        secondMoment[i] = 0.999 * secondMoment[i] + 0.001 * grad * grad;
        weights[i] -= correctedRate * firstMoment[i] / (Math.sqrt(secondMoment[i]) + 1e-8);
      }
    }
  }

  const mse = examples.reduce((sum, [x, y]) => sum + (forward(x) - y) ** 2, 0) / examples.length;
  return { forward, mse, parameters, steps };
}

export function gradientTrace(depth, varianceScale, residual, randomNormal) {
  const width = 64;
  const samples = 32;
  const variance = varianceScale / width;
  const layers = Array.from({ length: depth }, () =>
    Float64Array.from({ length: width ** 2 }, () => randomNormal() * Math.sqrt(variance)));
  const values = [Float64Array.from({ length: width * samples }, () => randomNormal())];
  const masks = [];
  const forward = [];
  const backward = [];
  const activationGradients = [];
  const branch = residual ? 0.2 : 1;

  for (const weights of layers) {
    const previous = values.at(-1);
    const value = new Float64Array(width * samples);
    const mask = new Uint8Array(width * samples);
    for (let start = 0; start < value.length; start += width) {
      for (let row = 0; row < width; row++) {
        let signal = 0;
        for (let col = 0; col < width; col++) signal += weights[row * width + col] * previous[start + col];
        const i = start + row;
        mask[i] = Number(signal > 0);
        value[i] = (residual ? previous[i] : 0) + branch * Math.max(0, signal);
      }
    }
    const mean = value.reduce((sum, n) => sum + n, 0) / value.length;
    const std = Math.sqrt(value.reduce((sum, n) => sum + (n - mean) ** 2, 0) / value.length);
    forward.push(std);
    values.push(value);
    masks.push(mask);
  }

  let upstream = values.at(-1).map(value => 2 * (value - randomNormal()) / (width * samples));
  for (let i = depth - 1; i >= 0; i--) {
    activationGradients[i] = Math.hypot(...upstream);
    const grad = new Float64Array(width ** 2);
    const earlier = residual ? upstream.slice() : new Float64Array(upstream.length);
    for (let start = 0; start < upstream.length; start += width) {
      for (let row = 0; row < width; row++) {
        const delta = branch * masks[i][start + row] * upstream[start + row];
        for (let col = 0; col < width; col++) {
          grad[row * width + col] += delta * values[i][start + col];
          earlier[start + col] += delta * layers[i][row * width + col];
        }
      }
    }
    backward[i] = Math.hypot(...grad);
    upstream = earlier;
  }
  return { forward, backward, activationGradients, inputGradient: Math.hypot(...upstream) };
}

export function correlate(image, kernel, padding, stride) {
  const outputSize = Math.floor((image.length + 2 * padding - kernel.length) / stride) + 1;
  return Array.from({ length: outputSize }, (_, row) =>
    Array.from({ length: outputSize }, (_, col) => {
      let sum = 0;
      for (let y = 0; y < kernel.length; y++) {
        for (let x = 0; x < kernel.length; x++) {
          sum += kernel[y][x] * (image[stride * row + y - padding]?.[stride * col + x - padding] ?? 0);
        }
      }
      return sum;
    }),
  );
}
