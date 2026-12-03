import { contour95 } from './covariance.js';
import { normalSampler } from './noise.js';

export const duration = 24; // s
export const outageEpochs = [10, 15]; // inclusive, s
export const velocitySpread = 0.32; // m/s

// Axis state [position, velocity] and its covariance [position variance,
// position–velocity covariance, velocity variance] in m², m²/s, m²/s².
export function predictAxis({ mean: [position, velocity], covariance: [pp, pv, vv] }, seconds, accelerationSpread) {
  const positionFactor = seconds ** 2 / 2;
  const accelerationVariance = accelerationSpread ** 2;
  return {
    mean: [position + seconds * velocity, velocity],
    covariance: [
      pp + 2 * seconds * pv + seconds ** 2 * vv + positionFactor ** 2 * accelerationVariance,
      pv + seconds * vv + positionFactor * seconds * accelerationVariance,
      vv + seconds ** 2 * accelerationVariance,
    ],
  };
}

// Observe position (component 0) or velocity (component 1) directly, with
// independent, positive measurement variance in that component's squared unit.
export function correctAxis({ mean, covariance: [pp, pv, vv] }, component, reading, variance) {
  const innovation = reading - mean[component];
  const covarianceColumn = component === 0 ? [pp, pv] : [pv, vv];
  const innovationVariance = covarianceColumn[component] + variance;
  const gain = covarianceColumn.map(entry => entry / innovationVariance);
  const [a, b] = [1 - gain[0] * (1 - component), -gain[0] * component];
  const [c, d] = [-gain[1] * (1 - component), 1 - gain[1] * component];
  // Joseph form: (I − KH) P (I − KH)ᵀ + K R Kᵀ.
  const positionRow = [a * pp + b * pv, a * pv + b * vv];
  const velocityRow = [c * pp + d * pv, c * pv + d * vv];
  return {
    mean: mean.map((value, index) => value + gain[index] * innovation),
    covariance: [
      positionRow[0] * a + positionRow[1] * b + gain[0] ** 2 * variance,
      positionRow[0] * c + positionRow[1] * d + gain[0] * gain[1] * variance,
      velocityRow[0] * c + velocityRow[1] * d + gain[1] ** 2 * variance,
    ],
    nis: innovation ** 2 / innovationVariance,
  };
}

function report(axes, truth) {
  const position = axes.map(axis => axis.mean[0]);
  const [eastVariance, northVariance] = axes.map(axis => axis.covariance[0]);
  const eastError = truth[0] - position[0];
  const northError = truth[1] - position[1];
  return {
    position,
    covariance: [eastVariance, 0, northVariance],
    error: Math.hypot(eastError, northError),
    nees: eastError ** 2 / eastVariance + northError ** 2 / northVariance,
  };
}

// Fixed local east–north map. Inputs are position sensor standard deviation
// (m), assumed process acceleration standard deviation (m/s²), and positive
// seed. Both axes filter independently. The truth contains a deliberate turn
// outside the constant-velocity model. No noise is added to the truth itself.
export function cartTrajectory({ positionSpread = 2, accelerationSpread = 0.2, outage = false, seed = 11 } = {}) {
  const normal = normalSampler(seed);
  let truth = [0, 0];
  let speed = [1.7, 0.25];
  let positionOnly = Array.from({ length: 2 }, () => ({ mean: [0, 0], covariance: [9, 0, 4] }));
  let velocityAided = positionOnly;

  return Array.from({ length: duration + 1 }, (_, epoch) => {
    let observation = null;
    let velocityObservation = null;
    let positionNis = null;
    let eastVelocityCorrection = null;
    if (epoch > 0) {
      // Acceleration over the preceding one-second interval, in m/s².
      const acceleration = epoch >= 10 && epoch <= 15 ? [-0.27, 0.38] : [0, 0];
      truth = truth.map((position, i) => position + speed[i] + acceleration[i] / 2);
      speed = speed.map((velocity, i) => velocity + acceleration[i]);

      // Consume the same position noise draws with or without the dropout.
      const reading = truth.map(position => position + positionSpread * normal());
      if (!outage || epoch < outageEpochs[0] || epoch > outageEpochs[1]) observation = reading;
      if (epoch % 2 === 0) velocityObservation = speed.map(velocity => velocity + velocitySpread * normal());

      positionOnly = positionOnly.map(axis => predictAxis(axis, 1, accelerationSpread));
      velocityAided = velocityAided.map(axis => predictAxis(axis, 1, accelerationSpread));
      if (observation) {
        const eastVelocityBeforeFix = positionOnly[0].mean[1];
        positionOnly = positionOnly.map((axis, i) => correctAxis(axis, 0, observation[i], positionSpread ** 2));
        eastVelocityCorrection = positionOnly[0].mean[1] - eastVelocityBeforeFix;
        velocityAided = velocityAided.map((axis, i) => correctAxis(axis, 0, observation[i], positionSpread ** 2));
        positionNis = positionOnly[0].nis + positionOnly[1].nis;
      }
      if (velocityObservation) {
        velocityAided = velocityAided.map((axis, i) => correctAxis(axis, 1, velocityObservation[i], velocitySpread ** 2));
      }
    }
    return {
      epoch, truth, observation, velocityObservation, positionNis, eastVelocityCorrection,
      positionOnly: report(positionOnly, truth),
      velocityAided: report(velocityAided, truth),
    };
  });
}

// Exclude the initial prior at 0 s. Returns null metrics before the first update epoch.
export function trajectoryMetrics(records, method) {
  const estimates = records.slice(1).map(record => record[method]);
  const count = estimates.length;
  const squaredError = estimates.reduce((sum, estimate) => sum + estimate.error ** 2, 0);
  const inside = estimates.filter(estimate => estimate.nees <= contour95).length;
  return { count, inside, rmse: count ? Math.sqrt(squaredError / count) : null };
}
