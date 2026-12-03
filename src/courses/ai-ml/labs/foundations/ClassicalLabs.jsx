import React, { useMemo, useState } from 'react';
import { boostingRun, circleClassifier, mixtureHistory, moonClassifier, principalProjection } from './classical-models.js';
import { linspace } from './numeric.js';
import {
  Choice, Curve, DiscreteSlider, Legend, Metrics, Plot, Point, Slider,
  color, fixed, percent, shades, valueDomain,
} from './plots.jsx';

const angles = linspace(0, 2 * Math.PI, 97);
const binaryLegend = [['Class 0', color.teal], ['Class 1', color.lime]];

export function TreeLab() {
  const [depth, setDepth] = useState(3);
  const [minLeaf, setMinLeaf] = useState(5);
  const result = useMemo(() => circleClassifier(depth, minLeaf), [depth, minLeaf]);

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Maximum depth" value={depth} min={1} max={12} onChange={setDepth} />
        <Slider name="Minimum leaf samples" value={minLeaf} min={1} max={20} onChange={setMinLeaf} />
      </div>
      <Plot label="Axis-aligned decision regions learned from points near a circular boundary" xLabel="Feature x₁"
            yLabel="Feature x₂" xDomain={[-1.5, 1.5]} yDomain={[-1.5, 1.5]} square>
        {(x, y) => <>
          {result.regions.map(({ bounds: [a, b, c, d], label }, i) => (
            <rect key={i} x={x(a)} y={y(d)} width={x(b) - x(a)} height={y(c) - y(d)}
                  fill={label ? color.lime : color.teal} fillOpacity="0.13" stroke="var(--chart-axis)"
                  strokeOpacity="0.45" strokeWidth="0.6" />
          ))}
          <Curve points={angles.map(angle => [Math.cos(angle), Math.sin(angle)])} x={x} y={y}
                 dash="4 4" tone="var(--text)" width={1.15} />
          {result.rows.map(({ x: [a, b], y: label }, i) => (
            <Point key={i} x={x(a)} y={y(b)} size={2.65} tone={label ? color.lime : color.teal} />
          ))}
        </>}
      </Plot>
      <Legend items={[...binaryLegend, ['True circle', 'var(--text)']]} />
      <Metrics items={ [
        ['Active leaves', result.leaves], ['Train accuracy', percent(result.trainAccuracy)],
        ['Test accuracy', percent(result.testAccuracy)],
      ] } />
      <p className="lab-caption">The dashed boundary generates the class labels before 10% random flips. The shaded rectangles are the tree’s predictions. Higher depth can fit individual mislabeled points. Compare accuracy on the fixed training and held-out sets.</p>
    </div>
  );
}

export function BoostingLab() {
  const [round, setRound] = useState(20);
  const [rate, setRate] = useState(0.15);
  const [depth, setDepth] = useState(2);
  const result = useMemo(() => boostingRun(rate, depth), [rate, depth]);
  const selected = result.history[round - 1];
  const bounds = valueDomain(result.history.flatMap(entry => [entry.trainMse, entry.testMse]), true);

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Boosting rounds" value={round} min={1} max={100} onChange={setRound} />
        <Slider name="Learning rate" value={rate} min={0.02} max={1} step={0.01} format={fixed} onChange={setRate} />
        <Slider name="Tree depth" value={depth} min={1} max={6} onChange={setDepth} />
      </div>
      <Plot label="True step-and-sine target, noisy observations, current ensemble and last contribution"
            xLabel="Predictor x" yLabel="Response / update" xDomain={[-1, 1]} yDomain={[-2, 4]}>
        {(x, y) => <>
          <Curve points={result.truth} x={x} y={y} tone="var(--text)" dash="5 4" width={1.2} />
          <Curve points={selected.fitted} x={x} y={y} />
          <Curve points={selected.update} x={x} y={y} tone={color.teal} width={1.7} />
          {result.train.map(([a, b], i) => <Point key={i} x={x(a)} y={y(b)} tone={color.blue} size={2.8} />)}
        </>}
      </Plot>
      <Legend items={ [
        ['True target', 'var(--text)'], ['Ensemble', color.lime], ['Latest tree contribution', color.teal],
        ['Training points', color.blue],
      ] } />
      <Plot label="Training and held-out mean squared error across the boosting rounds"
            xLabel="Boosting round" yLabel="Mean squared error" xDomain={[1, 100]} yDomain={bounds} xTicks={[1, 25, 50, 75, 100]}>
        {(x, y) => <>
          <Curve points={result.history.map(entry => [entry.round, entry.trainMse])} x={x} y={y} tone={color.teal} dash="5 4" />
          <Curve points={result.history.map(entry => [entry.round, entry.testMse])} x={x} y={y} />
          <line x1={x(round)} x2={x(round)} y1={y(bounds[0])} y2={y(bounds[1])}
                stroke="var(--chart-axis)" strokeDasharray="3 3" />
          <Point x={x(round)} y={y(selected.trainMse)} tone={color.teal} />
          <Point x={x(round)} y={y(selected.testMse)} />
        </>}
      </Plot>
      <Legend items={ [['Training MSE', color.teal], ['Held-out MSE', color.lime]] } />
      <Metrics items={ [
        ['Train MSE', fixed(selected.trainMse, 3)], ['Test MSE', fixed(selected.testMse, 3)],
        ['Training residual RMS', fixed(Math.sqrt(selected.trainMse), 3)],
      ] } />
      <p className="lab-caption">The latest contribution is the learning rate times the tree fitted to the current residuals. The fitted curves are piecewise constant and use seeded noise. Compare early and late rounds at a higher rate and depth to see how fit can improve on training data while held-out error rises.</p>
    </div>
  );
}

const svmCosts = [0.1, 0.5, 1, 5, 10, 50, 100];
const svmGammas = [0.05, 0.2, 0.5, 1, 3, 10, 20];
const moonX = linspace(-1.5, 2.5, 47);
const moonY = linspace(-1, 1.5, 39);

function contours(grid, x, y, level) {
  const fragments = [];
  for (let j = 1; j < moonY.length; j++) {
    for (let i = 1; i < moonX.length; i++) {
      const corners = [
        [moonX[i - 1], moonY[j - 1], grid[j - 1][i - 1]],
        [moonX[i], moonY[j - 1], grid[j - 1][i]],
        [moonX[i], moonY[j], grid[j][i]],
        [moonX[i - 1], moonY[j], grid[j][i - 1]],
      ];
      const crossings = [];
      for (let k = 0; k < 4; k++) {
        const [a, b, av] = corners[k];
        const [c, d, bv] = corners[(k + 1) % 4];
        if ((av >= level) === (bv >= level)) continue;
        const fraction = (level - av) / (bv - av);
        crossings.push(x(a + fraction * (c - a)).toFixed(2) + ',' + y(b + fraction * (d - b)).toFixed(2));
      }
      for (let k = 1; k < crossings.length; k += 2) {
        fragments.push('M' + crossings[k - 1] + 'L' + crossings[k]);
      }
    }
  }
  return fragments.join(' ');
}

function moonRegions(grid, x, y) {
  const paths = [[], []];
  for (let j = 1; j < moonY.length; j++) {
    for (let i = 1; i < moonX.length; i++) {
      const center = grid[j - 1][i - 1] + grid[j - 1][i] + grid[j][i - 1] + grid[j][i];
      const x0 = x(moonX[i - 1]).toFixed(2);
      const x1 = x(moonX[i]).toFixed(2);
      const y0 = y(moonY[j - 1]).toFixed(2);
      const y1 = y(moonY[j]).toFixed(2);
      paths[Number(center >= 0)].push('M' + x0 + ',' + y0 + 'H' + x1 + 'V' + y1 + 'H' + x0 + 'Z');
    }
  }
  return paths.map(commands => commands.join(''));
}

export function KernelLab() {
  const [cost, setCost] = useState(1);
  const [gamma, setGamma] = useState(1);
  const result = useMemo(() => moonClassifier(cost, gamma), [cost, gamma]);
  const grid = useMemo(() => moonY.map(b => moonX.map(a => result.score([a, b]))), [result]);
  const supportIds = new Set(result.supports.map(row => row.index));
  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <DiscreteSlider name="Soft-margin penalty C" values={svmCosts} value={cost} onChange={setCost} />
        <DiscreteSlider name="RBF inverse scale γ" values={svmGammas} value={gamma} onChange={setGamma} />
      </div>
      <Plot label="RBF support vector machine with score contours and circled support vectors"
            xLabel="Feature x₁" yLabel="Feature x₂" xDomain={[-1.5, 2.5]} yDomain={[-1, 1.5]}
            xTicks={[-1, 0, 1, 2]} yTicks={[-1, -0.5, 0, 0.5, 1, 1.5]}>
        {(x, y) => <>
          {moonRegions(grid, x, y).map((path, i) => (
            <path key={i} d={path} fill={i ? color.lime : color.teal} opacity="0.14" />
          ))}
          {[-1, 0, 1].map(level => (
            <path key={level} d={contours(grid, x, y, level)} fill="none" stroke="var(--text)"
                  strokeWidth={level === 0 ? 2 : 1} strokeDasharray={level === 0 ? undefined : '4 3'} />
          ))}
          {result.rows.map(({ x: [a, b], y: label }, i) => (
            <g key={i}>
              {supportIds.has(i) && <circle cx={x(a)} cy={y(b)} r="5.1" fill="none" stroke="var(--text)" strokeWidth="1.1" />}
              <Point x={x(a)} y={y(b)} size={2.4} tone={label === 1 ? color.lime : color.teal} />
            </g>
          ))}
        </>}
      </Plot>
      <Legend items={ [['Class −1', color.teal], ['Class +1', color.lime], ['Decision boundary', 'var(--text)']] } />
      <Metrics items={ [
        ['Support vectors', result.supports.length + ' / ' + result.rows.length],
        ['Train accuracy', percent(result.trainAccuracy)], ['Test accuracy', percent(result.testAccuracy)],
      ] } />
      <p className="lab-caption">A bounded sequential minimal optimization solver fits the RBF support vector machine to 60 seeded examples. Rings mark active support vectors. Dashed contours are decision scores of −1 and +1. These scores measure signed margin and do not represent calibrated probabilities.</p>
    </div>
  );
}

function ellipse(component) {
  const { center: [x, y], covariance: [a, b, c] } = component;
  const root = Math.sqrt(a);
  const cross = b / root;
  const tail = Math.sqrt(c - cross * cross);
  return angles.map(angle => [
    x + 2 * root * Math.cos(angle),
    y + 2 * cross * Math.cos(angle) + 2 * tail * Math.sin(angle),
  ]);
}

export function MixtureLab() {
  const [count, setCount] = useState(3);
  const [step, setStep] = useState(15);
  const [covariance, setCovariance] = useState('full');
  const result = useMemo(() => mixtureHistory(count, covariance === 'spherical'), [count, covariance]);
  const current = result.history[step];
  const trace = result.history.map((entry, i) => [i, entry.likelihood]);
  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Gaussian components" value={count} min={1} max={6} onChange={setCount} />
        <Slider name="EM iteration" value={step} min={0} max={25} onChange={setStep} />
        <Choice name="Covariance model" value={covariance} onChange={setCovariance}
                options={[['full', 'Full'], ['spherical', 'Spherical']]} />
      </div>
      <Plot label="Gaussian mixture assignments and two-standard-deviation contours" xLabel="Feature x₁"
            yLabel="Feature x₂" xDomain={[-5, 5]} yDomain={[-5, 5]} square>
        {(x, y) => <>
          {current.components.map((component, i) => (
            <g key={i}>
              <Curve points={ellipse(component)} x={x} y={y} tone={shades[i]} width={1.65} />
              <Point x={x(component.center[0])} y={y(component.center[1])} tone={shades[i]} size={4.2} />
            </g>
          ))}
          {result.points.map(([a, b], i) => {
            const row = current.responsibilities[i];
            const maximum = Math.max(...row);
            return (
              <g key={i} opacity={0.42 + maximum * 0.58}>
                <Point x={x(a)} y={y(b)} tone={shades[row.indexOf(maximum)]} size={2.8} />
              </g>
            );
          })}
        </>}
      </Plot>
      <Legend items={current.components.map((_, i) => ['Component ' + (i + 1), shades[i]])} />
      <Plot label="Log likelihood over expectation maximization iterations" xLabel="EM iteration" yLabel="Log likelihood"
            xDomain={[0, 25]} yDomain={valueDomain(trace.map(([, value]) => value))} xTicks={[0, 5, 10, 15, 20, 25]}>
        {(x, y) => <>
          <Curve points={trace} x={x} y={y} tone={color.teal} />
          <Point x={x(step)} y={y(current.likelihood)} />
        </>}
      </Plot>
      <Metrics items={ [
        ['Log likelihood', fixed(current.likelihood, 1)], ['Free parameters', result.parameters],
        ['Bayesian information criterion', fixed(current.bic, 1)],
      ] } />
      <p className="lab-caption">The most probable component sets each point’s color. Fainter points are more ambiguous. Ellipses show equal-density contours two standard deviations from the centers. Compare BIC near convergence across component counts. EM can reach different local optima from other initializations.</p>
    </div>
  );
}

const angleGrid = linspace(0, 180, 91);
const varianceByAngle = angleGrid.map(degrees => [degrees, 1 + 3 * Math.cos((degrees - 30) * Math.PI / 180) ** 2]);
export function ProjectionLab() {
  const [angle, setAngle] = useState(0);
  const result = useMemo(() => principalProjection(angle), [angle]);
  const axis = length => result.direction.map(value => value * length);

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Projection angle" value={angle} min={0} max={180}
                format={value => value + '°'} onChange={setAngle} />
      </div>
      <Plot label="Centered sensor points projected onto a line through the origin" xLabel="Centered feature x₁"
            yLabel="Centered feature x₂" xDomain={[-5, 5]} yDomain={[-5, 5]} square>
        {(x, y) => <>
          <Curve points={[axis(-8), axis(8)]} x={x} y={y} tone={color.lime} />
          {result.points.map(([a, b], i) => {
            const [c, d] = result.projected[i];
            return (
              <g key={i}>
                <line x1={x(a)} y1={y(b)} x2={x(c)} y2={y(d)} stroke="var(--chart-axis)"
                      strokeWidth="0.75" strokeDasharray="2 3" />
                <Point x={x(a)} y={y(b)} tone={color.teal} size={2.8} />
                <circle cx={x(c)} cy={y(d)} r="1.65" fill={color.lime} />
              </g>
            );
          })}
        </>}
      </Plot>
      <Legend items={ [['Centered data', color.teal], ['Projection axis and projected points', color.lime]] } />
      <Plot label="Projected variance by angle with the current angle marked"
            xLabel="Projection angle (°)" yLabel="Projected variance" xDomain={[0, 180]} yDomain={[0, 5]} xTicks={[0, 30, 60, 90, 120, 150, 180]}>
        {(x, y) => <>
          <Curve points={varianceByAngle} x={x} y={y} tone={color.teal} />
          <Point x={x(angle)} y={y(result.variance)} />
        </>}
      </Plot>
      <Metrics items={ [
        ['Projected variance', fixed(result.variance)], ['Reconstruction MSE', fixed(result.reconstructionMse)],
        ['Explained variance', percent(result.ratio)],
      ] } />
      <p className="lab-caption">The centered synthetic sample is constructed to have eigenvalues 4 and 1, using covariance divided by the sample count. At 30°, the axis explains 80% of the variance. At 120°, it explains 20%. Variance along the axis plus squared reconstruction error equals the total of 5.</p>
    </div>
  );
}
