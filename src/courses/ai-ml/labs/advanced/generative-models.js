export function transformerBudget(layers, kvHeads, context, batch) {
  const width = 4096;
  const headWidth = 128;
  const ff = 11008;
  const params = layers * (2 * width ** 2 + 2 * width * kvHeads * headWidth + 3 * width * ff + 2 * width);
  const weightsGiB = 2 * params / 2 ** 30;
  const cacheGiB = 4 * layers * kvHeads * headWidth * context * batch / 2 ** 30;
  return { params, weightsGiB, cacheGiB };
}

export function ropeSimilarity(distance, headWidth = 128) {
  const pairs = headWidth / 2;
  let sum = 0;
  for (let i = 0; i < pairs; i++) sum += Math.cos(distance * 10000 ** (-i / pairs));
  return sum / pairs;
}

const parametersExponent = 0.34;
const tokensExponent = 0.28;
const parametersCoefficient = 406.4;
const tokensCoefficient = 410.7;

export function scalingLoss(parameters, compute) {
  const tokens = compute / (6 * parameters);
  const loss = 1.69 + parametersCoefficient / parameters ** parametersExponent + tokensCoefficient / tokens ** tokensExponent;
  return { tokens, loss };
}

export function scalingOptimum(compute) {
  return (
    parametersExponent * parametersCoefficient / (tokensExponent * tokensCoefficient) * (compute / 6) ** tokensExponent
  ) ** (1 / (parametersExponent + tokensExponent));
}

const adapterModels = { '7B': [7, 32, 4096], '13B': [13, 40, 5120], '70B': [70, 80, 8192] };

export function adapterBudget(model, rank, allLinear, quantized) {
  const [size, depth, width] = adapterModels[model];
  const baseParameters = size * 1e9;
  const trainable = depth * (allLinear ? 7 : 2) * 2 * width * rank;
  const baseGB = size * (quantized ? 0.55 : 2);
  const adapterGB = 4 * trainable / 1e9;
  const optimizerGB = 12 * trainable / 1e9;
  return { trainable, baseParameters, baseGB, adapterGB, optimizerGB, totalGB: baseGB + adapterGB + optimizerGB };
}

export function preferenceSlope(margin, beta) {
  return { loss: Math.log1p(Math.exp(-beta * margin)), weight: beta / (1 + Math.exp(beta * margin)) };
}

const documents = [
  { id: 'D1', title: 'Turbine bearing overheating due to oil viscosity loss', code: 'TB-401', vector: [0.92, 0.39] },
  { id: 'D2', title: 'Compressor stall margin recovery procedure', code: 'CS-109', vector: [0.20, 0.98] },
  { id: 'D3', title: 'Thermal runaway mitigation in lithium battery packs', code: 'BT-992', vector: [0.88, 0.47] },
  { id: 'D4', title: 'Lubrication pump pressure sensor calibration', code: 'LP-204', vector: [0.78, 0.63] },
  { id: 'D5', title: 'Auxiliary power unit starter motor wiring diagram', code: 'APU-77', vector: [0.10, 0.99] },
  { id: 'D6', title: 'Hydraulic actuator seal replacement torque specs', code: 'HA-310', vector: [0.45, 0.89] },
  { id: 'D7', title: 'Avionics cooling fan acoustic vibration limits', code: 'AC-515', vector: [0.65, 0.76] },
  { id: 'D8', title: 'Fuel injector nozzle clogging diagnostic checklist', code: 'FI-880', vector: [0.55, 0.83] },
];

const queries = {
  Conceptual: { text: 'excessive heat in rotor shaft', vector: [0.93, 0.37] },
  'Exact code': { text: 'fault code TB-401 inspection', vector: [0.78, 0.63] },
  Mixed: { text: 'lubricant thermal issue TB-401', vector: [0.91, 0.41] },
};

function tokens(text) {
  const stop = new Set(['in', 'to', 'the', 'of', 'due']);
  return text.toLowerCase().split(/[^a-z0-9-]+/).filter(word => word && !stop.has(word));
}

function rank(values, score) {
  const sorted = [...values].sort((a, b) => b[score] - a[score]);
  const ranks = new Map();
  for (let start = 0; start < sorted.length;) {
    let end = start + 1;
    while (end < sorted.length && sorted[end][score] === sorted[start][score]) end++;
    const meanRank = (start + end + 1) / 2;
    for (let i = start; i < end; i++) ranks.set(sorted[i].id, meanRank);
    start = end;
  }
  return ranks;
}

export function fuseRetrieval(preset, weight) {
  const query = queries[preset];
  const queryWords = new Set(tokens(query.text));
  const channels = documents.map(document => {
    const [a, b] = document.vector;
    const [qa, qb] = query.vector;
    const dense = (a * qa + b * qb) / (Math.hypot(a, b) * Math.hypot(qa, qb));
    const overlaps = tokens(document.title).filter(token => queryWords.has(token)).length;
    const lexical = 2.5 * Number(queryWords.has(document.code.toLowerCase())) + 0.4 * overlaps;
    return { ...document, dense, lexical };
  });
  const dense = rank(channels, 'dense');
  const lexical = rank(channels, 'lexical');
  const scored = channels.map(document => ({
    ...document,
    score: weight / (2 + dense.get(document.id)) + (1 - weight) / (2 + lexical.get(document.id)),
  })).sort((a, b) => b.score - a.score);
  const ranking = rank(scored, 'score');
  return { query: query.text, results: scored.map(item => ({ ...item, rank: ranking.get(item.id) })) };
}

export function signalRetention(step, schedule) {
  if (schedule === 'Linear') {
    let retained = 1;
    for (let time = 1; time <= step; time++) retained *= 1 - 0.001 - 0.15 * time / 100;
    return retained;
  }

  const offset = 0.008;
  const cosine = time => Math.cos((time / 100 + offset) / (1 + offset) * Math.PI / 2) ** 2;
  return cosine(step) / cosine(0);
}

export function reverseSpiral(points, initial, schedule) {
  const trajectory = new Array(101);
  trajectory[100] = initial;
  for (let step = 100; step >= 1; step--) {
    const alpha = signalRetention(step, schedule);
    const previous = signalRetention(step - 1, schedule);
    const signal = Math.sqrt(alpha);
    const noise = Math.sqrt(1 - alpha);
    const position = trajectory[step];
    const logWeights = points.map(([a, b]) => -((position[0] - signal * a) ** 2 + (position[1] - signal * b) ** 2) / (2 * noise ** 2));
    const max = Math.max(...logWeights);
    const weights = logWeights.map(value => Math.exp(value - max));
    const total = weights.reduce((sum, value) => sum + value, 0);
    const clean = [0, 1].map(axis => points.reduce((sum, point, i) => sum + weights[i] * point[axis] / total, 0));
    trajectory[step - 1] = clean.map((value, axis) => {
      const predictedNoise = (position[axis] - signal * value) / noise;
      return Math.sqrt(previous) * value + Math.sqrt(1 - previous) * predictedNoise;
    });
  }

  return trajectory;
}
