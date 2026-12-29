import {
  dot, exactTemperature, factorPositiveDefinite, rms, rmsError, sineMode, solveFactored, fundamentalWavenumberSquared, stripLength, uniformGrid,
} from './heat-model.js';

const alpha = 0.1;
const scaleK = 1;
const scaleKPerSecond = 1;
const timeScale = 1; // s
const penaltyWeight = 1e-8;
const reading = { x: 0.5, time: 0.5, value: 0.7 }; // deliberately biased against the reference
const checkGrid = uniformGrid(20);

function feature(x, time, shape, degree) {
  // Dimensionless features share the same coefficient units (K).
  const value = shape === 'sine' ? sineMode(x) : shape === 'slope' ? x / stripLength : 1;
  const scaledTime = time / timeScale;
  const power = scaledTime ** degree;
  return {
    value: value * power,
    residual: value * (degree === 0 ? 0 : degree * scaledTime ** (degree - 1) / timeScale)
      + (shape === 'sine' ? alpha * fundamentalWavenumberSquared * value * power : 0),
  };
}

export function fitConstraints(weight, conditions) {
  const hard = conditions === 'hard';
  const shapes = hard ? ['sine'] : ['sine', 'flat', 'slope'];
  const features = shapes.flatMap(shape =>
    (hard ? [1, 2] : [0, 1, 2]).map(degree => ({ shape, degree })),
  );
  function at(x, time, key) {
    const row = features.map(({ shape, degree }) => feature(x, time, shape, degree)[key]);
    const offset = hard ? feature(x, time, 'sine', 0)[key] : 0;
    return { row, offset };
  }

  const residualSamples = [0.15, 0.35, 0.65, 0.85].flatMap(x =>
    [0.15, 0.35, 0.65, 0.85].map(time => ({ x, time, value: 0 })),
  );
  const initialSamples = [0.1, 0.3, 0.5, 0.7, 0.9].map(x => ({ x, time: 0, value: sineMode(x) }));
  const boundarySamples = [0, 1].flatMap(x =>
    [0, 0.25, 0.5, 0.75, 1].map(time => ({ x, time, value: 0 })),
  );
  function rows(samples, key, familyWeight, scale) {
    const multiplier = Math.sqrt(familyWeight / samples.length) / scale;
    return samples.map(({ x, time, value }) => {
      const { row, offset } = at(x, time, key);
      return { row: row.map(entry => entry * multiplier), target: (value - offset) * multiplier };
    });
  }

  const training = [
    ['probe', [reading], 'value', 1, scaleK],
    ['equation', residualSamples, 'residual', weight, scaleKPerSecond],
    ['initial', initialSamples, 'value', hard ? 0 : 1, scaleK],
    ['endpoint', boundarySamples, 'value', hard ? 0 : 1, scaleK],
  ];
  const fittedRows = training.flatMap(([, samples, key, familyWeight, scale]) =>
    rows(samples, key, familyWeight, scale),
  );
  const columns = features.map((_, i) => fittedRows.map(({ row }) => row[i]));
  const penaltyScale = penaltyWeight / scaleK ** 2;
  const normal = columns.map((column, i) =>
    columns.map((other, j) => dot(column, other) + (i === j ? penaltyScale : 0)),
  );
  const targets = fittedRows.map(({ target }) => target);
  const coefficients = conditions === 'zero'
    ? features.map(() => 0)
    : solveFactored(factorPositiveDefinite(normal), columns.map(column => dot(column, targets)));

  function evaluation(x, time, key) {
    const { row, offset } = at(x, time, key);
    return offset + dot(row, coefficients);
  }
  const terms = Object.fromEntries(training.map(([name, samples, key, familyWeight, scale]) => {
    const errors = samples.map(({ x, time, value }) => (evaluation(x, time, key) - value) / scale);
    const loss = dot(errors, errors) / errors.length;
    return [name, { loss, contribution: familyWeight * loss }];
  }));
  const coefficientPenalty = penaltyScale * dot(coefficients, coefficients);
  const objective = conditions === 'zero' ? null : {
    terms,
    coefficientPenalty,
    total: Object.values(terms).reduce((sum, term) => sum + term.contribution, coefficientPenalty),
  };
  const time = reading.time;
  const exact = checkGrid.map(x => exactTemperature(x, time, alpha));
  const fitted = checkGrid.map(x => evaluation(x, time, 'value'));
  // Unequal to all interior training locations in space and time.
  const residual = [0.2, 0.4, 0.6, 0.8].flatMap(x =>
    [0.1, 0.4, 0.6, 0.9].map(t => evaluation(x, t, 'residual')),
  );
  return {
    x: checkGrid, exact, fitted, observed: reading, objective,
    fittedStart: checkGrid.map(x => evaluation(x, 0, 'value')),
    // Residual at the middle of the strip from 0 to 1 s.
    residualTrack: checkGrid.map(t => evaluation(0.5, t, 'residual')),
    residualSlice: checkGrid.map(x => evaluation(x, time, 'residual')),
    equationError: rms(residual),
    fieldError: rmsError(fitted, exact),
    initialError: rmsError(checkGrid.map(x => evaluation(x, 0, 'value')), checkGrid.map(x => sineMode(x))),
    boundaryError: Math.max(...[0, 1].flatMap(x => checkGrid.map(t => Math.abs(evaluation(x, t, 'value'))))),
  };
}
