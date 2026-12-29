export const LIGHT_SPEED_MPS = 299792458;
export const CLOCK_RANGE_M_PER_NS = LIGHT_SPEED_MPS / 1e9;
export const RESIDUAL_WARNING_M = 1.5;
export const TIMESTAMP_REQUIREMENT_NS = 100;

const between = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
const dot = (left, right) => left.reduce((sum, value, index) => sum + value * right[index], 0);
const norm = (values) => Math.hypot(...values);

export function rangeReading(flightMs, receiverOffsetNs) {
  if (!between(flightMs, 60, 90) || !between(receiverOffsetNs, -200, 200)) return null;
  const geometricM = LIGHT_SPEED_MPS * flightMs / 1000;
  const clockM = receiverOffsetNs * CLOCK_RANGE_M_PER_NS;
  return { geometricM, clockM, observedM: geometricM + clockM };
}

export const referenceStateM = [12, -8, 5, 100 * CLOCK_RANGE_M_PER_NS];
const cardinal = [
  { id: 'N', azimuthDeg: 0, elevationDeg: 30 },
  { id: 'E', azimuthDeg: 90, elevationDeg: 30 },
  { id: 'S', azimuthDeg: 180, elevationDeg: 30 },
  { id: 'W', azimuthDeg: 270, elevationDeg: 30 },
];

export function rangeRow({ azimuthDeg, elevationDeg }) {
  const azimuth = azimuthDeg * Math.PI / 180;
  const elevation = elevationDeg * Math.PI / 180;
  const east = Math.sin(azimuth) * Math.cos(elevation);
  const north = Math.cos(azimuth) * Math.cos(elevation);
  const up = Math.sin(elevation);
  return [-east, -north, -up, 1];
}

// Orthogonalize columns of the small dimensionless geometry matrix in order.
// A nearly zero remaining column means the observations cannot resolve one state direction.
function factorGeometry(rows) {
  const unitColumns = [];
  const upper = Array.from({ length: 4 }, () => Array(4).fill(0));
  const tolerance = 1e-10 * Math.max(...rows[0].map((_, column) => norm(rows.map(row => row[column]))));
  const independentColumns = [];
  for (let column = 0; column < 4; column += 1) {
    let remaining = rows.map((row) => row[column]);
    unitColumns.forEach((basis, prior) => {
      const projection = dot(basis, remaining);
      upper[independentColumns[prior]][column] = projection;
      remaining = remaining.map((value, index) => value - projection * basis[index]);
    });
    const length = norm(remaining);
    if (length < tolerance) continue;
    independentColumns.push(column);
    upper[column][column] = length;
    unitColumns.push(remaining.map((value) => value / length));
  }
  return { unitColumns, upper, rank: independentColumns.length };
}

function backSubstitute(upper, right) {
  const result = Array(4).fill(0);
  for (let row = 3; row >= 0; row -= 1) {
    result[row] = (right[row] - dot(upper[row], result)) / upper[row][row];
  }
  return result;
}

// Single epoch, local linear model with equal uncorrelated range variance.
// Input mismatch is a recorded synthetic measurement disagreement, in metres.
export function positionEstimate(extraElevationDeg, observationSet, northMismatchM) {
  if (!between(extraElevationDeg, 30, 90) || !between(northMismatchM, 0, 12)
    || !['redundant', 'minimum'].includes(observationSet)) return null;

  const satellites = [
    ...cardinal.slice(0, observationSet === 'minimum' ? 3 : 4),
    { id: 'H', azimuthDeg: 0, elevationDeg: extraElevationDeg },
  ];
  const rows = satellites.map(rangeRow);
  const observations = satellites.map((satellite, index) => ({
    ...satellite,
    direction: rows[index].slice(0, 3).map(value => -value),
    observedM: dot(rows[index], referenceStateM) + (index === 0 ? northMismatchM : 0),
  }));
  const factor = factorGeometry(rows);
  if (factor.rank < 4) return { observations, rank: factor.rank, status: 'unresolved' };

  const { unitColumns, upper } = factor;
  const values = observations.map(({ observedM }) => observedM);
  const stateM = backSubstitute(upper, unitColumns.map((column) => dot(column, values)));
  const fitted = observations.map((observation, index) => {
    const fittedM = dot(rows[index], stateM);
    return { ...observation, fittedM, residualM: observation.observedM - fittedM };
  });
  // If G = QR, the normalized covariance is R⁻¹(R⁻¹)ᵀ.
  const inverseColumns = rows[0].map((_, column) =>
    backSubstitute(upper, rows[0].map((__, row) => Number(row === column))),
  );
  const covarianceDiagonal = stateM.map((_, row) => inverseColumns.reduce(
    (total, column) => total + column[row] ** 2, 0,
  ));
  const peakResidualM = Math.max(...fitted.map(({ residualM }) => Math.abs(residualM)));
  // Allow for round-off in the demonstration’s inclusive residual threshold.
  const status = rows.length === 4 ? 'no-redundancy'
    : peakResidualM > RESIDUAL_WARNING_M + 1e-9 ? 'warning' : 'within-example-threshold';
  return {
    observations: fitted, status, stateM, covarianceDiagonal,
    knownErrorM: Math.hypot(...stateM.slice(0,3).map((value,i)=>value-referenceStateM[i])),
    rank: factor.rank, residualDegrees: rows.length - factor.rank,
    clockOffsetNs: stateM[3] / CLOCK_RANGE_M_PER_NS,
    pdop: Math.sqrt(covarianceDiagonal[0] + covarianceDiagonal[1] + covarianceDiagonal[2]),
    gdop: Math.sqrt(covarianceDiagonal.reduce((sum, value) => sum + value, 0)),
    peakResidualM,
    rmsResidualM: norm(fitted.map(({ residualM }) => residualM)) / Math.sqrt(rows.length),
  };
}

const errorTerms = [
  ['Satellite clock', -3],
  ['Satellite orbit', 2],
  ['Ionosphere', 5],
  ['Lower atmosphere', 2],
];
const independentSpreadM = [3, 4, 12];

export function correctionBudget(estimatedCommonM, applyCorrection, referenceAvailable = true) {
  if (!between(estimatedCommonM, -6, 12) || typeof applyCorrection !== 'boolean'
    || typeof referenceAvailable !== 'boolean') return null;
  const commonM = errorTerms.reduce((sum, [, value]) => sum + value, 0);
  const localM = 2;
  const rawM = commonM + localM;
  const appliedM = referenceAvailable ? (applyCorrection ? -estimatedCommonM : 0) : null;
  return {
    errorTerms, commonM, localM, rawM, appliedM, correctedM: appliedM === null ? null : rawM + appliedM,
    independentSpreadM, rangeStdM: norm(independentSpreadM),
  };
}

// The example supplies the true errors, which a rover could not measure on its own.
export function correctionOutcome({ rawM, commonM, appliedM, localM, correctedM }, apply) {
  const metres = value => (value > 0 ? '+' : '') + value + ' m';
  if (appliedM === null) return {
    tone: 'danger', badge: 'UNAVAILABLE',
    sentence: 'Correction unavailable. Report the range as uncorrected. We know its ' + metres(rawM) + ' error only in this example.',
  };
  if (!apply) return { tone: 'primary', badge: 'RAW', sentence: 'No adjustment applied.' };
  const miss = commonM + appliedM;
  const grows = Math.abs(correctedM) > Math.abs(rawM);
  const tone = grows ? 'danger' : correctedM < 0 ? 'signal' : miss === 0 ? 'success' : 'primary';
  let sentence;
  if (miss === 0) {
    sentence = 'The estimate matches the shared ' + metres(commonM) + '. Only the local ' + metres(localM) + ' remains.';
  } else if (correctedM === 0) {
    sentence = 'The estimate also cancels the local ' + metres(localM) + ' by chance. That leaves 0 m.';
  } else {
    sentence = (miss < 0 ? 'Overshoot. ' : '') + 'The shared part now contributes ' + metres(miss)
      + '. With the local ' + metres(localM) + ', that leaves ' + metres(correctedM)
      + (grows ? ', worse than the raw ' + metres(rawM) : '') + '.';
  }
  return { tone, badge: 'APPLIED', sentence };
}

// At most ratePpb ns of time error accumulates per second of this short outage.
export function holdoverBudget(elapsedS, ratePpb) {
  if (!between(elapsedS, 0, 120) || !between(ratePpb, 0, 10)) return null;
  const initialNs = 20;
  const growthNs = elapsedS * ratePpb;
  const allowanceNs = initialNs + growthNs;
  return { initialNs, growthNs, allowanceNs, usable: allowanceNs <= TIMESTAMP_REQUIREMENT_NS };
}


export const checkedClockObservations = [
  { elapsedS: 0, offsetNs: 10 },
  { elapsedS: 30, offsetNs: 62 },
];

// Receiver reports are frozen status examples. Verified offsets stay fixed while the assumed rate changes.
export function timingDecision(elapsedS, ratePpb, receiverReport) {
  const budget = holdoverBudget(elapsedS, ratePpb);
  if (!budget || !['valid', 'unavailable', 'inconsistent'].includes(receiverReport)) return null;
  const checked = checkedClockObservations.map(observation => ({
    ...observation,
    withinBound: Math.abs(observation.offsetNs) <= holdoverBudget(observation.elapsedS, ratePpb).allowanceNs,
  }));
  const result = { ...budget, checked };
  if (receiverReport === 'inconsistent') return { ...result, status: 'withhold', reason: 'inconsistent-report' };
  if (!budget.usable) return { ...result, status: 'withhold', reason: 'allowance-exceeded' };
  if (checked.some(point => point.elapsedS <= elapsedS && !point.withinBound)) {
    return { ...result, status: 'withhold', reason: 'independent-disagreement' };
  }
  if (receiverReport === 'unavailable') return { ...result, status: 'holdover', reason: 'report-unavailable' };
  if (elapsedS === 0) return { ...result, status: 'accepted', reason: 'valid-at-acceptance' };
  return { ...result, status: 'holdover', reason: 'earlier-valid-report' };
}
