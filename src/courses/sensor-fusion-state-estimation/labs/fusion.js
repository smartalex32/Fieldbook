// Pure models behind the drawings and labs. Symmetric 2D covariances use [xx, xy, yy] order in m².

const add = (a, b, wa = 1, wb = 1) => a.map((value, index) => wa * value + wb * b[index]);
export const inverse = ([xx, xy, yy]) => {
  const determinant = xx * yy - xy * xy;
  return [yy / determinant, -xy / determinant, xx / determinant];
};
const times = ([xx, xy, yy], [x, y]) => [xx * x + xy * y, xy * x + yy * y];

/** Point in map coordinates (m) for a sensor at `origin` whose forward axis is `heading` radians from east. */
export function toMap([forward, left], [east, north], heading) {
  const [cos, sin] = [Math.cos(heading), Math.sin(heading)];
  return [east + cos * forward - sin * left, north + sin * forward + cos * left];
}

/** Inverse of toMap: map coordinates to the sensor's [forward, left]. */
export function toSensor([x, y], [east, north], heading) {
  const [cos, sin] = [Math.cos(heading), Math.sin(heading)];
  return [cos * (x - east) + sin * (y - north), -sin * (x - east) + cos * (y - north)];
}

/** Probability of bay B after the reader reports a label. `rightAtB` and `wrongAtA` are its chances of saying B at each bay. */
export function bayPosterior({ priorB, rightAtB, wrongAtA, says = 'B' }) {
  const likelihood = says === 'B' ? [wrongAtA, rightAtB] : [1 - wrongAtA, 1 - rightAtB];
  const products = [(1 - priorB) * likelihood[0], priorB * likelihood[1]];
  const total = products[0] + products[1];
  return { likelihood, products, total, posterior: total ? products.map(value => value / total) : null };
}

/**
 * Two position readings with their own error spreads plus one error that shifts both equally.
 * `estimate` uses the joint covariance. `assumed` is what a fit reports if it treats the readings as independent.
 */
// Weighted cost (z − Hp)ᵀR⁻¹(z − Hp) of two readings with a shared error, as [cost at the fit, cost at p].
// The shared part drops out of the difference between the readings, so it only widens the valley.
export function fitCost(readings, spreads, { estimate, variance }) {
  const lowest = (readings[0] - readings[1]) ** 2 / (spreads[0] ** 2 + spreads[1] ** 2);
  return { lowest, at: p => lowest + (p - estimate) ** 2 / variance };
}

export function sharedFit(readings, spreads, common) {
  const own = spreads.map(spread => 1 / spread ** 2);
  const ownTotal = own[0] + own[1];
  const total = spreads.map(spread => 1 / (spread ** 2 + common ** 2));
  const totalSum = total[0] + total[1];
  const weigh = (weights, sum) => (weights[0] * readings[0] + weights[1] * readings[1]) / sum;
  return {
    weights: own.map(weight => weight / ownTotal),
    estimate: weigh(own, ownTotal), variance: 1 / ownTotal + common ** 2,
    assumed: { estimate: weigh(total, totalSum), variance: 1 / totalSum },
  };
}

function blend(first, second, wa, wb) {
  const [a, b] = [inverse(first.covariance), inverse(second.covariance)];
  const covariance = inverse(add(a, b, wa, wb));
  const pull = add(times(a, first.mean), times(b, second.mean), wa, wb);
  return { mean: times(covariance, pull), covariance };
}

/** Combines two estimates as if their errors were independent. */
export const fuseIndependent = (first, second) => blend(first, second, 1, 1);

/** Covariance intersection with weight `omega` on the first estimate. */
export const intersect = (first, second, omega) => blend(first, second, omega, 1 - omega);

/**
 * Two stations that each combine the same shared estimate with a sensor of their own.
 * `actual` is the real error covariance of the answer that treats the two stations as independent.
 */
export function sharedStations({ sharedSpread, first, second, omega = 0.5 }) {
  const shared = [1 / sharedSpread ** 2, 0, 1 / sharedSpread ** 2];
  const stations = [first, second].map(sensor => ({ mean: [0, 0], covariance: inverse(add(shared, inverse(sensor))) }));
  const claimed = fuseIndependent(...stations).covariance;
  // The two station errors share one part, whose information counts twice in the claimed answer.
  const [p, q, r] = claimed;
  const middle = add(inverse(claimed), shared, 1, 2);
  const row = (x, y) => [x * middle[0] + y * middle[1], x * middle[1] + y * middle[2]];
  const [top, bottom] = [row(p, q), row(q, r)];
  return {
    stations: stations.map(station => station.covariance), claimed,
    actual: [top[0] * p + top[1] * q, top[0] * q + top[1] * r, bottom[0] * q + bottom[1] * r],
    central: inverse(add(add(shared, inverse(first)), inverse(second))),
    cautious: intersect(...stations, omega).covariance,
  };
}

/**
 * Matches readings to carts on a rail. A cost is the squared distance divided by the innovation variance.
 * Every pairing is considered, and a cart left without a reading costs `missCost`.
 */
export function matchReadings({ predictions, readings, variances, gate = 9, missCost = 9 }) {
  const costs = predictions.map((prediction, i) => readings.map(reading => (reading - prediction) ** 2 / variances[i]));
  const nearest = costs.map(row => {
    const best = row.reduce((low, cost, j) => cost < row[low] ? j : low, 0);
    return row[best] <= gate ? best : null;
  });
  const options = costs.map(row => [...row.keys()].filter(j => row[j] <= gate).concat(null));
  let joint = null;
  const search = (i, chosen, cost) => {
    if (i === costs.length) {
      if (!joint || cost < joint.cost - 1e-12) joint = { matches: chosen, cost };
      return;
    }
    for (const j of options[i]) if (j === null || !chosen.includes(j)) search(i + 1, [...chosen, j], cost + (j === null ? missCost : costs[i][j]));
  };
  search(0, [], 0);
  return { costs, nearest, joint, clash: nearest[0] !== null && nearest[0] === nearest[1] };
}
