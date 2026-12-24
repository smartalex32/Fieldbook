import { covarianceEigenvalues, dot, gaussian, linspace, mean, random, solvePositive } from './numeric.js';
import { quadraticDescent, quadraticLoss } from './quadratic-model.js';

const side = 16;
const normalize = values => {
  const length = Math.hypot(...values);
  return values.map(value => value / length);
};
const firstMode = normalize(Array.from({ length: side }, (_, i) => Math.sin(Math.PI * i / side)));
const wave = Array.from({ length: side }, (_, i) => Math.cos(2 * Math.PI * i / side));
const overlap = dot(wave, firstMode);
const secondMode = normalize(wave.map((value, i) => value - overlap * firstMode[i]));
const fieldRandom = random(931);
const noiseField = Array.from({ length: side }, () => Array.from({ length: side }, () => gaussian(fieldRandom)));

// Orthogonal plane rotations diagonalize the small symmetric Gram matrix.
function symmetricEigenvectors(matrix) {
  const size = matrix.length;
  const vectors = Array.from({ length: size }, (_, i) => Array.from({ length: size }, (_, j) => Number(i === j)));
  for (let sweep = 0; sweep < 24; sweep++) {
    let maxOffDiagonal = 0;
    for (let p = 0; p < size; p++) {
      for (let q = p + 1; q < size; q++) {
        const offDiagonal = matrix[p][q];
        maxOffDiagonal = Math.max(maxOffDiagonal, Math.abs(offDiagonal));
        if (Math.abs(offDiagonal) < 1e-12) continue;
        const angle = 0.5 * Math.atan2(2 * offDiagonal, matrix[q][q] - matrix[p][p]);
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        const pp = matrix[p][p];
        const qq = matrix[q][q];
        matrix[p][p] = c * c * pp - 2 * c * s * offDiagonal + s * s * qq;
        matrix[q][q] = s * s * pp + 2 * c * s * offDiagonal + c * c * qq;
        matrix[p][q] = 0;
        matrix[q][p] = 0;
        for (let i = 0; i < size; i++) {
          const first = vectors[i][p];
          const second = vectors[i][q];
          vectors[i][p] = c * first - s * second;
          vectors[i][q] = s * first + c * second;
          if (i !== p && i !== q) {
            const left = matrix[i][p];
            const right = matrix[i][q];
            matrix[i][p] = matrix[p][i] = c * left - s * right;
            matrix[i][q] = matrix[q][i] = s * left + c * right;
          }
        }
      }
    }
    if (maxOffDiagonal < 1e-12) break;
  }
  const floor = 1e-12 * Math.max(...matrix.map((row, i) => row[i]));
  return matrix.map((row, i) => ({
    value: row[i] > floor ? row[i] : 0,
    direction: vectors.map(vector => vector[i]),
  })).sort((a, b) => b.value - a.value);
}

export function sensorField(noise) {
  const data = noiseField.map((row, i) => row.map((value, j) =>
    10 * firstMode[i] * firstMode[j] + 3 * secondMode[i] * secondMode[j] + noise * value,
  ));
  const gram = data.map((_, i) => data.map((_, j) => data.reduce((sum, row) => sum + row[i] * row[j], 0)));
  return { data, modes: symmetricEigenvectors(gram) };
}

export function compressField({ data, modes }, rank) {
  const active = modes.slice(0, rank).map(mode => mode.direction);
  const approximation = data.map(row => {
    const weights = active.map(direction => dot(row, direction));
    return row.map((_, j) => active.reduce((sum, direction, k) => sum + weights[k] * direction[j], 0));
  });
  const scale = data.reduce((sum, row) => sum + dot(row, row), 0);
  const residual = data.reduce((sum, row, i) => sum + dot(row, row)
    + dot(approximation[i], approximation[i]) - 2 * dot(row, approximation[i]), 0);
  return {
    approximation,
    singularValues: modes.map(mode => Math.sqrt(mode.value)),
    relativeError: Math.sqrt(Math.max(0, residual) / scale),
    storageRatio: side * side / (rank * (side * 2 + 1)),
  };
}

const densityGrid = linspace(-6, 6, 1201);
const logNormal = (x, mu, sigma) => -0.5 * ((x - mu) / sigma) ** 2 - Math.log(sigma * Math.sqrt(2 * Math.PI));

export function densityObjectives(mu, sigma, leftWeight) {
  const values = densityGrid.map(x => {
    const p = leftWeight * Math.exp(logNormal(x, -2, 0.6)) + (1 - leftWeight) * Math.exp(logNormal(x, 2, 0.6));
    const logQ = logNormal(x, mu, sigma);
    return { x, p, q: Math.exp(logQ), logP: Math.log(p), logQ };
  });
  const totals = { entropy: 0, crossEntropy: 0, forward: 0, reverse: 0, modelMass: 0 };
  values.forEach(({ p, q, logP, logQ }, i) => {
    const weight = i === 0 || i === values.length - 1 ? 0.005 : 0.01;
    totals.entropy -= weight * p * logP;
    totals.crossEntropy -= weight * p * logQ;
    totals.forward += weight * p * (logP - logQ);
    totals.reverse += weight * q * (logQ - logP);
    totals.modelMass += weight * q;
  });
  return { ...totals, values };
}

/** Average log loss, in nats, when each trip is given probability `q`. The entropy part is the floor no `q` can beat. */
export function tripLoss(q, trips = 3, runs = 4) {
  const share = trips / runs;
  const score = (p, predicted) => (p === 0 ? 0 : -p * Math.log(predicted));
  const average = score(share, q) + score(1 - share, 1 - q);
  const entropy = score(share, share) + score(1 - share, 1 - share);
  return { average, entropy, excess: average - entropy, likelihood: q ** trips * (1 - q) ** (runs - trips) };
}

export const ridgePenalties = [0, 0.001, 0.01, 0.05, 0.1, 0.5, 1, 2];
const ridgeRandom = random(1391);
const predictorInputs = Array.from({ length: 240 }, () => [
  gaussian(ridgeRandom), gaussian(ridgeRandom), gaussian(ridgeRandom),
]);

function predictorSample(rows, correlation) {
  return rows.map(([x1, z, noise]) => {
    const x2 = correlation * x1 + Math.sqrt(1 - correlation * correlation) * z;
    return { x1, x2, y: 2 * x1 - 1.5 * x2 + noise };
  });
}

// Second moments of the centred training rows. They fix the shape of the squared-error surface.
function ridgeMoments(rows) {
  const centerX = mean(rows.map(row => row.x1));
  const centerZ = mean(rows.map(row => row.x2));
  const centerY = mean(rows.map(row => row.y));
  const average = product => mean(rows.map(row => product(row.x1 - centerX, row.x2 - centerZ, row.y - centerY)));
  return {
    centerX, centerZ, centerY,
    a: average((x1) => x1 * x1), b: average((x1, x2) => x1 * x2), c: average((x1, x2) => x2 * x2),
    u: average((x1, _, y) => x1 * y), v: average((_, x2, y) => x2 * y),
  };
}

function solveRidge({ a, b, c, u, v }, penalty) {
  const aReg = a + penalty;
  const cReg = c + penalty;
  const determinant = aReg * cReg - b * b;
  return { w1: (cReg * u - b * v) / determinant, w2: (aReg * v - b * u) / determinant, curvature: [aReg, b, cReg] };
}

export function ridgePath(correlation) {
  const rows = predictorSample(predictorInputs, correlation);
  const train = rows.slice(0, 40);
  const test = rows.slice(40);
  const moments = ridgeMoments(train);
  return ridgePenalties.map(penalty => {
    const { w1, w2, curvature } = solveRidge(moments, penalty);
    const [largest, smallest] = covarianceEigenvalues(curvature);
    const intercept = moments.centerY - w1 * moments.centerX - w2 * moments.centerZ;
    const mse = group => mean(group.map(row => (intercept + w1 * row.x1 + w2 * row.x2 - row.y) ** 2));
    return { w1, w2, curvature, condition: largest / smallest, train: mse(train), test: mse(test) };
  });
}

const resampleRandom = random(6067);
const resampleInputs = Array.from({ length: 30 }, () => Array.from({ length: 40 }, () => [
  gaussian(resampleRandom), gaussian(resampleRandom), gaussian(resampleRandom),
]));

/** Weight pairs fitted to 30 fresh samples of 40 readings each. */
export function ridgeResamples(correlation, penalty) {
  return resampleInputs.map(rows => {
    const { w1, w2 } = solveRidge(ridgeMoments(predictorSample(rows, correlation)), penalty);
    return [w1, w2];
  });
}

const logits = [-3.5, -2.2, -1.4, -0.8, -0.2, 0.4, 1.1, 1.8, 2.4, 3.2];
const labels = [0, 0, 0, 1, 0, 0, 1, 0, 1, 1];

export function calibration(threshold, temperature) {
  const probabilities = logits.map(logit => 1 / (1 + Math.exp(-logit / temperature)));
  const positives = labels.reduce((sum, value) => sum + value, 0);
  const chosen = labels.filter((_, i) => probabilities[i] >= threshold);
  const truePositive = chosen.reduce((sum, value) => sum + value, 0);
  const precision = chosen.length ? truePositive / chosen.length : undefined;
  const recall = truePositive / positives;
  let seenPositive = 0;
  const curve = [[0, 1]];
  for (let i = labels.length - 1; i >= 0; i--) {
    seenPositive += labels[i];
    curve.push([seenPositive / positives, seenPositive / (labels.length - i)]);
  }
  const concordant = labels.reduce((sum, value, i) =>
    sum + (value === 1 ? labels.slice(0, i).filter(item => item === 0).length : 0), 0);
  const auroc = concordant / (positives * (labels.length - positives));
  const bce = mean(probabilities.map((p, i) => labels[i] === 1 ? -Math.log(p) : -Math.log(1 - p)));
  const bins = Array.from({ length: 5 }, () => []);
  probabilities.forEach((p, i) => bins[Math.min(4, Math.floor(5 * p))].push([p, labels[i]]));
  const ece = bins.reduce((sum, bin) => {
    if (!bin.length) return sum;
    return sum + Math.abs(bin.reduce((difference, [p, actual]) => difference + p - actual, 0));
  }, 0) / probabilities.length;
  return {
    cases: probabilities.map((probability, i) => ({ probability, positive: labels[i] === 1, flagged: probability >= threshold })),
    bins: bins.map(bin => bin.length === 0 ? null
      : { count: bin.length, predicted: mean(bin.map(([p]) => p)), observed: mean(bin.map(([, actual]) => actual)) }),
    curve, precision, recall, auroc, bce, ece, truePositive,
    falsePositive: chosen.length - truePositive, falseNegative: positives - truePositive,
    trueNegative: labels.length - positives - chosen.length + truePositive,
    f1: precision && recall ? 2 * precision * recall / (precision + recall) : 0,
  };
}

export function optimizerTrajectories(kappa, rate, steps = 50) {
  const curvature = [1, kappa];
  let theta = [-4, 1];
  const m = [0, 0];
  const v = [0, 0];
  const points = [theta];
  for (let step = 1; step <= steps; step++) {
    theta = theta.map((value, i) => {
      const gradient = curvature[i] * value;
      m[i] = 0.9 * m[i] + 0.1 * gradient;
      v[i] = 0.999 * v[i] + 0.001 * gradient * gradient;
      return value - rate * (m[i] / (1 - 0.9 ** step)) / (Math.sqrt(v[i] / (1 - 0.999 ** step)) + 1e-8);
    });
    points.push(theta);
  }
  return [
    { name: 'Gradient descent', ...quadraticDescent(kappa, rate, 0, steps) },
    { name: 'Momentum', ...quadraticDescent(kappa, rate, 0.9, steps) },
    { name: 'Adam', points, losses: points.map(point => quadraticLoss(point, kappa)) },
  ];
}

const target = x => Math.sin(Math.PI * x);
const polynomialGrid = linspace(-1, 1, 200);
const polynomialTruth = polynomialGrid.map(target);
const polynomialTestRandom = random(4351);
const polynomialTest = polynomialTruth.map(value => value + 0.25 * gaussian(polynomialTestRandom));

function samplePolynomial(size, uniform) {
  return Array.from({ length: size }, () => {
    const x = 2 * uniform() - 1;
    return [x, target(x) + 0.25 * gaussian(uniform)];
  });
}

function fitPolynomial(rows, degree) {
  const size = degree + 1;
  const covariance = Array.from({ length: size }, () => Array(size).fill(0));
  const targetMoment = Array(size).fill(0);
  rows.forEach(([x, y]) => {
    const powers = Array.from({ length: degree * 2 + 1 }, (_, i) => x ** i);
    for (let i = 0; i < size; i++) {
      targetMoment[i] += powers[i] * y;
      for (let j = 0; j < size; j++) covariance[i][j] += powers[i + j];
    }
  });
  for (let i = 0; i < size; i++) covariance[i][i] += 1e-10;
  const coefficients = solvePositive(covariance, targetMoment);
  return x => coefficients.reduceRight((sum, coefficient) => sum * x + coefficient, 0);
}

export function polynomialStudy(degree, size) {
  const train = samplePolynomial(size, random(481));
  const predict = fitPolynomial(train, degree);
  const allFits = Array.from({ length: 50 }, (_, i) => {
    const estimate = fitPolynomial(samplePolynomial(size, random(2047 + i * 4231)), degree);
    return polynomialGrid.map(estimate);
  });
  const averages = polynomialGrid.map((_, j) => mean(allFits.map(fit => fit[j])));
  const variances = averages.map((average, j) => mean(allFits.map(fit => (fit[j] - average) ** 2)));
  const fit = polynomialGrid.map(predict);
  return {
    train,
    truth: polynomialGrid.map((x, i) => [x, polynomialTruth[i]]),
    fitted: polynomialGrid.map((x, i) => [x, fit[i]]),
    trainMse: mean(train.map(([x, y]) => (predict(x) - y) ** 2)),
    testMse: mean(fit.map((value, i) => (value - polynomialTest[i]) ** 2)),
    bias: mean(averages.map((value, i) => (value - polynomialTruth[i]) ** 2)),
    variance: mean(variances),
    noise: 0.25 ** 2,
    fits: allFits.slice(0, 12).map(values => polynomialGrid.map((x, i) => [x, values[i]])),
  };
}

/** Every ordering of a positive case with a negative one, and whether the model scored the positive higher. */
export function rankingPairs() {
  const scored = logits.map((logit, i) => ({ logit, positive: labels[i] === 1 }));
  const positives = scored.filter(item => item.positive);
  const negatives = scored.filter(item => !item.positive);
  return { positives, negatives, wins: positives.map(high => negatives.map(low => high.logit > low.logit)) };
}

const batchRandom = random(3307);
const batchRows = Array.from({ length: 512 }, () => {
  const x = [gaussian(batchRandom), gaussian(batchRandom)];
  return { x, y: x[0] - 0.4 * x[1] + 0.8 * gaussian(batchRandom) };
});

/** Squared-error gradient at zero weights, from all rows and from `draws` random mini-batches. */
export function batchGradients(size, draws) {
  const uniform = random(8941);
  const gradient = rows => [0, 1].map(j => mean(rows.map(row => -row.y * row.x[j])));
  return {
    full: gradient(batchRows),
    batches: Array.from({ length: draws }, () =>
      gradient(Array.from({ length: size }, () => batchRows[Math.floor(uniform() * batchRows.length)]))),
  };
}
