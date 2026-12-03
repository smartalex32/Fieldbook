import React, { useMemo, useState } from 'react';
import {
  Curve, DiscreteSlider, Legend, MatrixComparison, Metrics, Plot, Point, Slider,
  color, fixed, linePath, percent, shades, valueDomain,
} from './plots.jsx';
import {
  calibration, compressField, densityObjectives, optimizerTrajectories,
  polynomialStudy, ridgePath, ridgePenalties, sensorField,
} from './foundation-models.js';
import { linspace } from './numeric.js';

export function CompressionLab() {
  const [rank, setRank] = useState(2);
  const [noise, setNoise] = useState(0.1);
  const field = useMemo(() => sensorField(noise), [noise]);
  const result = useMemo(() => compressField(field, rank), [field, rank]);

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Truncation rank" value={rank} min={1} max={16} onChange={setRank} />
        <Slider name="Noise standard deviation" value={noise} min={0} max={1} step={0.05} format={fixed} onChange={setNoise} />
      </div>
      <MatrixComparison original={field.data} approximation={result.approximation} rank={rank} />
      <Plot label="Singular value scree plot with retained components highlighted" xLabel="Component index"
            yLabel="log₁₀ singular value" xDomain={[0, 17]} yDomain={[-8, 2]} xTicks={[1, 4, 8, 12, 16]}
            yTicks={[-8, -6, -4, -2, 0, 2]}>
        {(x, y) => result.singularValues.map((value, i) => {
          const height = Math.max(-8, Math.log10(Math.max(value, 1e-8)));
          return (
            <g key={i}>
              <line x1={x(i + 1)} x2={x(i + 1)} y1={y(-8)} y2={y(height)}
                    stroke={i < rank ? color.lime : color.muted} strokeOpacity="0.45" strokeWidth="1.5" />
              <Point x={x(i + 1)} y={y(height)} tone={i < rank ? color.lime : color.muted} size={3.5} />
            </g>
          );
        })}
      </Plot>
      <Legend items={ [['Retained', color.lime], ['Discarded', color.muted]] } />
      <Metrics items={ [
        ['Relative reconstruction error', percent(result.relativeError, 2)],
        ['Original / stored values', fixed(result.storageRatio) + '×'],
        ['Leading singular values', result.singularValues.slice(0, 2).map(value => fixed(value)).join(', ')],
      ] } />
      <p className="lab-caption">The two structured modes have singular values 10 and 3 without noise. Set noise to zero and keep one mode to see 28.73% relative error. The scree plot floors values at 10⁻⁸. Storage counts the entries of both factors plus their singular values.</p>
    </div>
  );
}

export function DensityLab() {
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1);
  const [leftWeight, setLeftWeight] = useState(0.5);
  const result = useMemo(() => densityObjectives(mu, sigma, leftWeight), [mu, sigma, leftWeight]);
  const p = result.values.filter((_, i) => i % 4 === 0).map(value => [value.x, value.p]);
  const q = result.values.filter((_, i) => i % 4 === 0).map(value => [value.x, value.q]);

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Model mean" value={mu} min={-3.5} max={3.5} step={0.1} format={fixed} onChange={setMu} />
        <Slider name="Model standard deviation" value={sigma} min={0.3} max={3.5} step={0.05} format={fixed} onChange={setSigma} />
        <Slider name="Left mode weight" value={leftWeight} min={0.1} max={0.9} step={0.1} format={percent} onChange={setLeftWeight} />
      </div>
      <Plot label="Ground truth Gaussian mixture and a single Gaussian approximation" xLabel="Dimensionless value"
            yLabel="Probability density" xDomain={[-6, 6]} yDomain={[0, Math.max(0.7, 0.45 / sigma)]}>
        {(x, y) => <>
          <Curve x={x} y={y} points={p} tone={color.teal} dash="6 4" />
          <Curve x={x} y={y} points={q} />
        </>}
      </Plot>
      <Legend items={ [['Ground truth P', color.teal], ['Model Q', color.lime]] } />
      <Metrics items={ [
        ['Forward KL, P to Q', fixed(result.forward, 3) + ' nats'],
        ['Reverse KL, Q to P', fixed(result.reverse, 3) + ' nats'],
        ['Cross-entropy, H(P, Q)', fixed(result.crossEntropy, 3) + ' nats'],
        ['Entropy, H(P)', fixed(result.entropy, 3) + ' nats'],
        ['Model mass on grid', percent(result.modelMass)],
      ] } />
      <p className="lab-caption">These are continuous-density integrals on a fixed grid from −6 to 6. Broad or displaced models lose mass outside the grid. At equal mixture weights, a spread of about 2.09 covers both modes and minimizes forward KL. Moving a narrow model onto either mode favors reverse KL.</p>
    </div>
  );
}

export function RidgeLab() {
  const [correlation, setCorrelation] = useState(0.98);
  const [penalty, setPenalty] = useState(0);
  const all = useMemo(() => ridgePath(correlation), [correlation]);
  const index = ridgePenalties.indexOf(penalty);
  const selected = all[index];
  // The nonuniform penalty grid gets proportional spacing in log(1 + λ / 0.001).
  const position = value => Math.log10(1 + value * 1000);
  const positions = ridgePenalties.map(position);
  const xDomain = [0, positions.at(-1) + 0.05];
  const chart = (keys, range, label, trueWeights = false) => (
    <Plot label={label + ' across candidate penalties'} xLabel="log₁₀(1 + 1000 × penalty)" yLabel={label}
          xDomain={xDomain} yDomain={range} xTicks={[0, 1, 2, 3]}>
      {(x, y) => <>
        {trueWeights && [2, -1.5].map((value, i) => (
          <line key={value} x1={x(xDomain[0])} x2={x(xDomain[1])} y1={y(value)} y2={y(value)}
                stroke={shades[i]} strokeDasharray="4 4" strokeOpacity="0.55" />
        ))}
        <line x1={x(positions[index])} x2={x(positions[index])} y1={y(range[0])}
              y2={y(range[1])} stroke="var(--chart-axis)" strokeDasharray="3 3" />
        {keys.map((key, i) => (
          <g key={key}>
            <Curve x={x} y={y} points={all.map((entry, j) => [positions[j], entry[key]])} tone={shades[i]} />
            <Point x={x(positions[index])} y={y(selected[key])} tone={shades[i]} />
          </g>
        ))}
      </>}
    </Plot>
  );

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Predictor correlation" value={correlation} min={0} max={0.995}
                step={0.005} format={value => fixed(value, 3)} onChange={setCorrelation} />
        <DiscreteSlider name="Ridge penalty" values={ridgePenalties} value={penalty} onChange={setPenalty} />
      </div>
      {chart(['w1', 'w2'], valueDomain(all.flatMap(entry => [entry.w1, entry.w2]).concat([2, -1.5])), 'Estimated coefficient', true)}
      <Legend items={ [['First coefficient', shades[0]], ['Second coefficient', shades[1]]] } />
      {chart(['train', 'test'], valueDomain(all.flatMap(entry => [entry.train, entry.test]), true), 'Mean squared error')}
      <Legend items={ [['Training samples', shades[0]], ['Held-out samples', shades[1]]] } />
      <Metrics items={ [
        ['First coefficient', fixed(selected.w1)], ['Second coefficient', fixed(selected.w2)],
        ['Condition number', fixed(selected.condition, 1)],
        ['Train MSE', fixed(selected.train, 3)], ['Test MSE', fixed(selected.test, 3)],
      ] } />
      <p className="lab-caption">The plots use one seeded draw of 40 training and 200 held-out observations, with an unpenalized intercept. Dashed lines in the coefficient plot show the true weights. Strong correlation makes individual weights hard to identify. Ridge reduces that sensitivity and can add bias.</p>
    </div>
  );
}

export function CalibrationLab() {
  const [threshold, setThreshold] = useState(0.5);
  const [temperature, setTemperature] = useState(1);
  const model = useMemo(() => calibration(threshold, temperature), [threshold, temperature]);
  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Decision threshold" value={threshold} min={0.05} max={0.95}
                step={0.05} format={fixed} onChange={setThreshold} />
        <Slider name="Logit temperature" value={temperature} min={0.5} max={4}
                step={0.1} format={value => fixed(value, 1)} onChange={setTemperature} />
      </div>
      <Plot label="Precision against recall across score thresholds with the selected operating point"
            xLabel="Recall" yLabel="Precision" xDomain={[-0.03, 1.03]} yDomain={[-0.03, 1.03]}
            xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, 0.25, 0.5, 0.75, 1]}>
        {(x, y) => <>
          <Curve x={x} y={y} points={model.curve} tone={color.teal} />
          {model.precision !== undefined && <Point x={x(model.recall)} y={y(model.precision)} size={5.5} />}
        </>}
      </Plot>
      <Legend items={ [['Threshold sweep', color.teal], ['Selected threshold', color.lime]] } />
      <Metrics items={ [
        ['Precision', model.precision === undefined ? 'No positive predictions' : percent(model.precision)],
        ['Recall', percent(model.recall)],
        ['F₁', fixed(model.f1, 3)],
        ['AUROC', fixed(model.auroc, 3)],
        ['Binary cross-entropy', fixed(model.bce, 3) + ' nats'],
        ['Calibration error · 5 bins', fixed(model.ece, 3)],
        ['True / false positives', model.truePositive + ' / ' + model.falsePositive],
        ['True / false negatives', model.trueNegative + ' / ' + model.falseNegative],
      ] } />
      <p className="lab-caption">The fixed synthetic cohort has four positives among ten observations. A positive temperature preserves score ranking and therefore AUROC. It preserves binary decisions at threshold 0.50, while a different fixed threshold can change those decisions. Five-bin calibration error is noisy with this few examples.</p>
    </div>
  );
}

export function OptimizerLab() {
  const [kappa, setKappa] = useState(20);
  const [rate, setRate] = useState(0.08);
  const runs = useMemo(() => optimizerTrajectories(kappa, rate), [kappa, rate]);
  const trace = runs.map(run => run.losses.map((loss, i) => [i, Math.log10(Math.max(loss, 1e-20))]));
  const bounds = valueDomain(trace.flatMap(points => points.map(([, value]) => value)));
  const ellipseAngles = linspace(0, 2 * Math.PI, 85);

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Quadratic condition number" value={kappa} min={1} max={50} onChange={setKappa} />
        <Slider name="Learning rate" value={rate} min={0.005} max={0.5} step={0.005}
                format={value => fixed(value, 3)} onChange={setRate} />
      </div>
      <Plot label="Three optimizer paths through contours of a quadratic surface" xLabel="Parameter θ₁"
            yLabel="Parameter θ₂" xDomain={[-5, 5]} yDomain={[-2, 2]}>
        {(x, y) => <>
          {[1, 3, 6, 12].map(level => (
            <Curve key={level} x={x} y={y} tone="var(--chart-grid)" width={1.2}
                   points={ellipseAngles.map(angle => [
                     Math.sqrt(2 * level) * Math.cos(angle), Math.sqrt(2 * level / kappa) * Math.sin(angle),
                   ])} />
          ))}
          {runs.map((run, i) => (
            <Curve key={run.name} x={x} y={y} tone={shades[i]} points={run.points}
                   dash={i === 1 ? '6 4' : undefined} />
          ))}
          <Point x={x(-4)} y={y(1)} tone={color.muted} />
        </>}
      </Plot>
      <Plot label="Log loss against update count for gradient descent, momentum and Adam"
            xLabel="Optimization step" yLabel="log₁₀ loss" xDomain={[0, 50]} yDomain={bounds} xTicks={[0, 10, 20, 30, 40, 50]}>
        {(x, y) => runs.map((run, i) => (
          <Curve key={run.name} x={x} y={y} tone={shades[i]} points={trace[i]} dash={i === 1 ? '6 4' : undefined} />
        ))}
      </Plot>
      <Legend items={runs.map((run, i) => [run.name, shades[i]])} />
      <Metrics items={ [
        ['GD stability boundary', fixed(2 / kappa, 3)],
        ...runs.map(run => [run.name + ' final loss', run.losses.at(-1).toExponential(3)]),
      ] } />
      <p className="lab-caption">All runs start at the marked point and use exact gradients for 50 steps. Paths outside the parameter view remain visible in the loss chart. Gradient descent converges only for positive rates below the displayed boundary.</p>
    </div>
  );
}

export function PolynomialLab() {
  const [degree, setDegree] = useState(3);
  const [samples, setSamples] = useState(20);
  const result = useMemo(() => polynomialStudy(degree, samples), [degree, samples]);
  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Polynomial degree" value={degree} min={1} max={14} onChange={setDegree} />
        <Slider name="Training samples" value={samples} min={10} max={150} step={5} onChange={setSamples} />
      </div>
      <Plot label="True and fitted polynomial curves, noisy training points, and spread across 50 resampled fits"
            xLabel="Predictor x" yLabel="Response y" xDomain={[-1, 1]} yDomain={[-2, 2]}>
        {(x, y) => <>
          <path d={linePath(result.upper, x, y) + ' ' + linePath([...result.lower].reverse(), x, y).replace(/^M/, 'L') + 'Z'}
                fill={color.lime} fillOpacity="0.14" />
          <Curve x={x} y={y} points={result.truth} tone={color.teal} dash="6 4" />
          <Curve x={x} y={y} points={result.fitted} />
          {result.train.map(([a, b], i) => <Point key={i} x={x(a)} y={y(b)} tone={color.blue} size={2.8} />)}
        </>}
      </Plot>
      <Legend items={ [['True signal', color.teal], ['One fitted curve', color.lime], ['Training points', color.blue]] } />
      <Metrics items={ [
        ['Training MSE', fixed(result.trainMse, 3)],
        ['Held-out MSE', fixed(result.testMse, 3)],
        ['Mean squared bias', fixed(result.bias, 3)],
        ['Mean prediction variance', fixed(result.variance, 3)],
        ['Irreducible noise variance', fixed(result.noise, 4)],
      ] } />
      <p className="lab-caption">The shaded band is one standard deviation about the mean of 50 seeded fits. Curves and bands are clipped to the visible range, so large edge errors still appear in the metrics. The held-out MSE uses a separate noisy grid. A tiny ridge term stabilizes the polynomial fit.</p>
    </div>
  );
}
