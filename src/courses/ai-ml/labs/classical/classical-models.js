import { distanceSquared, dot, gaussian, linspace, mean, quadraticForm, random } from '../foundations/numeric.js';

function growTree(rows, levels, minLeaf) {
  const prediction = mean(rows.map(row => row.y));
  if (levels === 0 || rows.length < 2 * minLeaf) return { prediction, leaves: 1 };

  const total = prediction * rows.length;
  let best = null;
  let bestGain = 1e-10;
  for (let dimension = 0; dimension < rows[0].x.length; dimension++) {
    const sorted = [...rows].sort((a, b) => a.x[dimension] - b.x[dimension]);
    let leftSum = 0;
    for (let split = 1; split <= sorted.length - minLeaf; split++) {
      leftSum += sorted[split - 1].y;
      if (split < minLeaf || sorted[split - 1].x[dimension] === sorted[split].x[dimension]) continue;
      const rightCount = sorted.length - split;
      // Squared-error reduction is proportional to Gini reduction for targets in {0, 1}.
      const gain = (leftSum / split - (total - leftSum) / rightCount) ** 2 * split * rightCount / sorted.length;
      if (gain <= bestGain) continue;
      bestGain = gain;
      best = {
        dimension, split, sorted,
        threshold: (sorted[split - 1].x[dimension] + sorted[split].x[dimension]) / 2,
      };
    }
  }
  if (!best) return { prediction, leaves: 1 };
  const left = growTree(best.sorted.slice(0, best.split), levels - 1, minLeaf);
  const right = growTree(best.sorted.slice(best.split), levels - 1, minLeaf);
  return { dimension: best.dimension, threshold: best.threshold, left, right, leaves: left.leaves + right.leaves };
}

function readTree(tree, observation) {
  let node = tree;
  while (node.left) node = observation[node.dimension] < node.threshold ? node.left : node.right;
  return node.prediction;
}

/** The answers one reading gives on its way down: an array of 'left' and 'right'. */
export function readingPath(tree, observation) {
  const path = [];
  let node = tree;
  while (node.left) {
    const side = observation[node.dimension] < node.threshold ? 'left' : 'right';
    path.push(side);
    node = node[side];
  }
  return path;
}

function circleRows(size, seed) {
  const uniform = random(seed);
  return Array.from({ length: size }, () => {
    const x = [3 * uniform() - 1.5, 3 * uniform() - 1.5];
    const inside = dot(x, x) <= 1;
    return { x, y: Number(uniform() < 0.1 ? !inside : inside) };
  });
}

const circleTrain = circleRows(120, 797);
const circleTest = circleRows(400, 1993);

function regionsFor(tree, bounds) {
  if (!tree.left) return [{ bounds, label: Number(tree.prediction >= 0.5) }];
  const [minX, maxX, minY, maxY] = bounds;
  const mid = tree.threshold;
  const leftBounds = tree.dimension === 0 ? [minX, mid, minY, maxY] : [minX, maxX, minY, mid];
  const rightBounds = tree.dimension === 0 ? [mid, maxX, minY, maxY] : [minX, maxX, mid, maxY];
  return [...regionsFor(tree.left, leftBounds), ...regionsFor(tree.right, rightBounds)];
}

export function circleClassifier(levels, minLeaf) {
  const tree = growTree(circleTrain, levels, minLeaf);
  const accuracy = rows => mean(rows.map(row => Number(Number(readTree(tree, row.x) >= 0.5) === row.y)));
  return {
    rows: circleTrain, regions: regionsFor(tree, [-1.5, 1.5, -1.5, 1.5]),
    tree, leaves: tree.leaves, trainAccuracy: accuracy(circleTrain), testAccuracy: accuracy(circleTest),
  };
}

const boostingSignal = x => 2 * Number(x > 0) + Math.sin(2 * Math.PI * x);
function boostingData(size, uniform) {
  return linspace(-1, 1, size).map(x => ({ x: [x], y: boostingSignal(x) + 0.3 * gaussian(uniform) }));
}
const boostingTrain = boostingData(60, random(907));
const boostingTest = boostingData(200, random(193));
const boostingGrid = linspace(-1, 1, 401);
const boostingX = boostingGrid.map(x => [x]);

export function boostingRun(rate, depth) {
  const baseline = mean(boostingTrain.map(row => row.y));
  const trainPredictions = boostingTrain.map(() => baseline);
  const testPredictions = boostingTest.map(() => baseline);
  const plotPredictions = boostingGrid.map(() => baseline);
  const history = [];
  for (let round = 1; round <= 101; round++) {
    const residuals = boostingTrain.map((row, i) => ({ x: row.x, y: row.y - trainPredictions[i] }));
    const tree = growTree(residuals, depth, 1);
    const contribution = x => rate * readTree(tree, x);
    boostingTrain.forEach(({ x }, i) => { trainPredictions[i] += contribution(x); });
    boostingTest.forEach(({ x }, i) => { testPredictions[i] += contribution(x); });
    const update = boostingX.map(contribution);
    update.forEach((value, i) => { plotPredictions[i] += value; });
    history.push({
      round,
      trainMse: mean(boostingTrain.map((row, i) => (row.y - trainPredictions[i]) ** 2)),
      testMse: mean(boostingTest.map((row, i) => (row.y - testPredictions[i]) ** 2)),
      fitted: boostingGrid.map((x, i) => [x, plotPredictions[i]]),
      residuals: residuals.map(({ x, y }) => [x[0], y]),
      tree: boostingGrid.map((x, i) => [x, update[i] / rate]),
    });
  }
  return {
    baseline, history, train: boostingTrain.map(({ x, y }) => [x[0], y]),
    truth: boostingGrid.map(x => [x, boostingSignal(x)]),
  };
}

function moons(size, seed) {
  const uniform = random(seed);
  return Array.from({ length: size }, (_, i) => {
    const positive = i % 2 === 0;
    const angle = Math.PI * uniform();
    const x = positive ? Math.cos(angle) : 1 - Math.cos(angle);
    const y = positive ? Math.sin(angle) : 0.5 - Math.sin(angle);
    return { x: [x + 0.22 * gaussian(uniform), y + 0.22 * gaussian(uniform)], y: positive ? 1 : -1 };
  });
}
export const rbf = (a, b, gamma) => Math.exp(-gamma * distanceSquared(a, b));
const moonTrain = moons(60, 2137);
const moonTest = moons(200, 3183);

export function trainSvm(rows, cost, gamma) {
  const size = rows.length;
  const labels = rows.map(row => row.y);
  const kernel = (x, y) => rbf(x, y, gamma);
  const gram = rows.map(row => rows.map(other => kernel(row.x, other.x)));
  const alphas = rows.map(() => 0);
  const errors = labels.map(label => -label);
  let bias = 0;

  // Optimize pairs of dual variables while maintaining the equality constraint.
  let idlePasses = 0;
  for (let pass = 0; pass < 150 && idlePasses < 5; pass++) {
    let updates = 0;
    for (let i = 0; i < size; i++) {
      const yi = labels[i];
      const ei = errors[i];
      const product = yi * ei;
      if (!(product < -0.001 && alphas[i] < cost || product > 0.001 && alphas[i] > 0)) continue;
      const candidates = rows.map((_, j) => j).filter(j => j !== i)
        .sort((a, b) => Math.abs(ei - errors[b]) - Math.abs(ei - errors[a]));
      for (const j of candidates) {
        const yj = labels[j];
        const ej = errors[j];
        const ai = alphas[i];
        const aj = alphas[j];
        const min = yi === yj ? Math.max(0, ai + aj - cost) : Math.max(0, aj - ai);
        const max = yi === yj ? Math.min(cost, ai + aj) : Math.min(cost, cost + aj - ai);
        const curvature = gram[i][i] + gram[j][j] - 2 * gram[i][j];
        if (min >= max || curvature <= 0) continue;
        const updatedJ = Math.max(min, Math.min(max, aj + yj * (ei - ej) / curvature));
        const deltaJ = updatedJ - aj;
        if (Math.abs(deltaJ) < 1e-7) continue;
        const deltaI = -yi * yj * deltaJ;
        alphas[i] += deltaI;
        alphas[j] = updatedJ;
        const b1 = bias - ei - yi * deltaI * gram[i][i] - yj * deltaJ * gram[i][j];
        const b2 = bias - ej - yi * deltaI * gram[i][j] - yj * deltaJ * gram[j][j];
        let updatedBias = (b1 + b2) / 2;
        if (alphas[i] > 1e-7 && alphas[i] < cost - 1e-7) updatedBias = b1;
        else if (updatedJ > 1e-7 && updatedJ < cost - 1e-7) updatedBias = b2;
        const biasDelta = updatedBias - bias;
        for (let k = 0; k < size; k++) {
          errors[k] += yi * deltaI * gram[i][k] + yj * deltaJ * gram[j][k] + biasDelta;
        }
        bias = updatedBias;
        updates += 1;
        break;
      }
    }
    idlePasses = updates === 0 ? idlePasses + 1 : 0;
  }

  const supports = rows.map((row, i) => ({ ...row, index: i, alpha: alphas[i] }))
    .filter(row => row.alpha > 1e-5);
  const score = x => supports.reduce((sum, row) => sum + row.alpha * row.y * kernel(row.x, x), bias);
  return { supports, score };
}

export function moonClassifier(cost, gamma) {
  const fitted = trainSvm(moonTrain, cost, gamma);
  const accuracy = rows => mean(rows.map(row => Number((fitted.score(row.x) >= 0 ? 1 : -1) === row.y)));
  return {
    ...fitted, rows: moonTrain,
    trainAccuracy: accuracy(moonTrain), testAccuracy: accuracy(moonTest),
  };
}

const trueComponents = [
  { center: [-2, 0], covariance: [0.4, 0.3, 0.4] },
  { center: [2, 0.5], covariance: [0.8, -0.5, 0.6] },
  { center: [0, -2.5], covariance: [0.5, 0, 0.3] },
];
const mixtureRandom = random(7291);
const mixtureData = trueComponents.flatMap(({ center, covariance: [a, b, c] }) =>
  Array.from({ length: 30 }, () => {
    const first = gaussian(mixtureRandom);
    const second = gaussian(mixtureRandom);
    return [center[0] + Math.sqrt(a) * first, center[1] + b / Math.sqrt(a) * first + Math.sqrt(c - b * b / a) * second];
  }),
);

function initializeComponents(count) {
  const uniform = random(8167);
  const centers = [mixtureData[Math.floor(uniform() * mixtureData.length)]];
  while (centers.length < count) {
    const weights = mixtureData.map(point => Math.min(...centers.map(center => distanceSquared(point, center))));
    let rest = uniform() * weights.reduce((sum, value) => sum + value, 0);
    for (let i = 0; i < weights.length; i++) {
      rest -= weights[i];
      if (rest <= 0) {
        centers.push(mixtureData[i]);
        break;
      }
    }
  }
  return centers.map(center => ({ center, covariance: [1, 0, 1], weight: 1 / count }));
}

function expectation(components) {
  let likelihood = 0;
  const responsibilities = mixtureData.map(point => {
    const logs = components.map(({ center, covariance: [a, b, c], weight }) => {
      const delta = [point[0] - center[0], point[1] - center[1]];
      const determinant = a * c - b * b;
      const distance = quadraticForm(delta, [c, -b, a]) / determinant;
      return Math.log(weight) - Math.log(2 * Math.PI) - 0.5 * (Math.log(determinant) + distance);
    });
    const maximum = Math.max(...logs);
    const relative = logs.map(log => Math.exp(log - maximum));
    const total = relative.reduce((sum, value) => sum + value, 0);
    likelihood += maximum + Math.log(total);
    return relative.map(value => value / total);
  });
  return { likelihood, responsibilities };
}

function maximization(previous, responsibilities, spherical) {
  return previous.map((component, k) => {
    const weights = responsibilities.map(row => row[k]);
    const total = weights.reduce((sum, value) => sum + value, 0);
    if (total < 1e-10) return { ...component, weight: 1e-12 };
    const center = [0, 1].map(dimension => dot(weights, mixtureData.map(row => row[dimension])) / total);
    const centeredX = mixtureData.map(point => point[0] - center[0]);
    const centeredY = mixtureData.map(point => point[1] - center[1]);
    const averageProduct = (x, y) => x.reduce((sum, value, i) => sum + weights[i] * value * y[i], 0) / total;
    const xx = averageProduct(centeredX, centeredX) + 1e-6;
    const yy = averageProduct(centeredY, centeredY) + 1e-6;
    const xy = averageProduct(centeredX, centeredY);
    return {
      center, weight: total / mixtureData.length,
      covariance: spherical ? [(xx + yy) / 2, 0, (xx + yy) / 2] : [xx, xy, yy],
    };
  });
}

export function mixtureHistory(count, spherical) {
  const parameters = (spherical ? 4 : 6) * count - 1;
  let components = initializeComponents(count);
  const history = [];
  for (let i = 0; i <= 25; i++) {
    const { likelihood, responsibilities } = expectation(components);
    history.push({
      components, likelihood, responsibilities,
      bic: parameters * Math.log(mixtureData.length) - 2 * likelihood,
    });
    if (i < 25) components = maximization(components, responsibilities, spherical);
  }
  return { history, points: mixtureData, parameters };
}

const pcaRandom = random(829);
function orthonormal(samples) {
  const first = Array.from({ length: samples }, () => gaussian(pcaRandom));
  const second = Array.from({ length: samples }, () => gaussian(pcaRandom));
  const meanFirst = mean(first);
  const meanSecond = mean(second);
  const a = first.map(value => value - meanFirst);
  const aa = Math.hypot(...a);
  const b = second.map(value => value - meanSecond);
  const projection = dot(a, b) / (aa * aa);
  const residuals = b.map((value, i) => value - projection * a[i]);
  const bb = Math.hypot(...residuals);
  const radius = Math.sqrt(samples);
  return a.map((value, i) => [value * radius / aa, residuals[i] * radius / bb]);
}
const cosine = Math.sqrt(3) / 2;
const sine = 0.5;
const pcaPoints = orthonormal(50).map(([a, b]) => [2 * a * cosine - b * sine, 2 * a * sine + b * cosine]);

export function principalProjection(angleDegrees) {
  const angle = angleDegrees * Math.PI / 180;
  const direction = [Math.cos(angle), Math.sin(angle)];
  const scores = pcaPoints.map(point => dot(point, direction));
  const projected = scores.map(score => direction.map(value => score * value));
  const variance = mean(scores.map(value => value ** 2));
  const reconstructionMse = mean(pcaPoints.map((point, i) => distanceSquared(point, projected[i])));
  return { points: pcaPoints, projected, scores, direction, variance, reconstructionMse, ratio: variance / 5 };
}

/** Repeated k-means rounds. Each entry holds the centres, the nearest-centre choices and the total squared distance. */
export function kMeans(points, start, rounds) {
  let centers = start;
  return Array.from({ length: rounds }, () => {
    const choices = points.map(point => centers
      .reduce((best, center, k) => distanceSquared(point, center) < distanceSquared(point, centers[best]) ? k : best, 0));
    const entry = {
      centers, choices,
      total: points.reduce((sum, point, i) => sum + distanceSquared(point, centers[choices[i]]), 0),
    };
    centers = centers.map((center, k) => {
      const members = points.filter((_, i) => choices[i] === k);
      return members.length === 0 ? center : [0, 1].map(axis => mean(members.map(point => point[axis])));
    });
    return entry;
  });
}
