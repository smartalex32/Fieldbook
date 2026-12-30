import { Halvings } from './MethodViews.jsx';
import React, { useState } from 'react';
import { PlotStage, Segmented, StagePair } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Trace, sampleCurve } from '../../../components/lab/Apparatus.jsx';
import { Floor, FLOOR, Key, Label, NumericLab, OffScale, Shape, clipSegment, logError, sci, tone } from './Charts.jsx';
import { compareRoots } from './models.js';

const f = x => x * x - 2;
const X_RANGE = [0, 3];
const Y_RANGE = [-2.5, 7];
const style = {
  bisection: { color: tone.blue, pattern: 'solid', shape: 'circle' },
  bound: { color: tone.amber, pattern: 'dashed' },
  newton: { color: tone.violet, pattern: 'dotted', shape: 'triangle' },
  secant: { color: tone.teal, pattern: 'dashdot', shape: 'square' },
};
const subscript = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);

/** Each open step as [from point on the curve, next iterate on the axis]. */
function openSteps(method, start, trace) {
  if (method === 'newton') {
    return trace.slice(0, -1).map((row, k) => ({ anchor: [row.newton, f(row.newton)], from: [row.newton, f(row.newton)], next: trace[k + 1].newton }));
  }
  const points = [start, ...trace.map(row => row.secant)];
  return trace.slice(0, -1).map((row, k) => ({ anchor: [points[k], f(points[k])], from: [points[k + 1], f(points[k + 1])], next: points[k + 2] }));
}

function ResidualCurve({ trace, start, method, iterations }) {
  const updates = openSteps(method, start, trace);
  const leavesPlot = updates[0].next > X_RANGE[1];
  const steps = updates.slice(0, leavesPlot ? 1 : Math.min(3, iterations));
  const last = trace.at(-1);
  const { color, shape } = style[method];
  const rowGap = Math.min(0.62, 4 / (trace.length));
  return <Trace label={`Residual f(x) = x² − 2 with the bisection bracket [${last.lower}, ${last.upper}] m and the first ${method === 'newton' ? 'Newton tangents' : 'secant chords'}`}
    xLabel="Depth x (m)" yLabel="f(x) (m³/s)" xRange={X_RANGE} yRange={Y_RANGE}
    xTicks={[0, 0.5, 1, 1.5, 2, 2.5, 3]} compactXTicks={[0, 1, 2, 3]} yTicks={[-2, 0, 2, 4, 6]} height={290}
    lines={[{ data: sampleCurve(0, 3, f, 120), tone: tone.ink, width: 2.4 }]}
    limits={[{ value: 0, tone: tone.axis, pattern: 'solid' }, { value: Math.SQRT2, vertical: true, tone: tone.muted, pattern: 'dotted' }]}
    spans={[{ from: last.lower, to: last.upper, tone: tone.amber }]}
    overlay={(x, y, box) => {
      const inside = ([a, b]) => a >= X_RANGE[0] && a <= X_RANGE[1] && b >= Y_RANGE[0] && b <= Y_RANGE[1];
      const offLabels = [];
      return <g>
        {/* Nested brackets: one row per completed halving. */}
        {trace.map((row, k) => {
          const level = 6.5 - k * rowGap;
          const current = k === trace.length - 1;
          return <g key={k}>
            <line x1={x(row.lower)} x2={x(row.upper)} y1={y(level)} y2={y(level)} stroke={tone.amber}
              strokeWidth={current ? 4 : 2.4} strokeOpacity={current ? 1 : 0.6} strokeLinecap="butt" />
            <line x1={x(row.midpoint)} x2={x(row.midpoint)} y1={y(level) - 4} y2={y(level) + 4} stroke={tone.ink} strokeWidth="1.4" />
          </g>;
        })}
        <Label x={x(1) - 6} y={y(6.5) + 4} anchor="end" size={12} weight={550} fill={tone.muted} mono>n = 0</Label>
        {trace.length > 1 && <Label x={x(1) - 6} y={y(6.5 - (trace.length - 1) * rowGap) + 4} anchor="end" size={12} weight={550} fill={tone.amber} mono>
          {`n = ${trace.length - 1}`}</Label>}
        <Label x={x(2) + 6} y={y(6.5) + 4} anchor="start" size={12} weight={550} fill={tone.muted}>bracket</Label>
        {/* Open method: vertical drop to the curve, then the tangent or chord to the axis. */}
        {steps.map(({ anchor, from, next }, k) => {
          const drop = clipSegment([from[0], 0], from, X_RANGE, Y_RANGE);
          const towards = method === 'newton' ? from : anchor;
          const line = Number.isFinite(next) ? clipSegment(towards, [next, 0], X_RANGE, Y_RANGE) : null;
          const lineFrom = method === 'newton' ? null : clipSegment(anchor, from, X_RANGE, Y_RANGE);
          if (line?.[2]) offLabels.push([line[1], `x${subscript(k + (method === 'secant' ? 2 : 1))} = ${next.toFixed(2)} m`]);
          return <g key={k}>
            {drop && <line x1={x(drop[0][0])} y1={y(drop[0][1])} x2={x(drop[1][0])} y2={y(drop[1][1])} stroke={color} strokeWidth="1.3" strokeDasharray="2 3" />}
            {lineFrom && <line x1={x(lineFrom[0][0])} y1={y(lineFrom[0][1])} x2={x(lineFrom[1][0])} y2={y(lineFrom[1][1])} stroke={color} strokeWidth="2" />}
            {line && <line x1={x(line[0][0])} y1={y(line[0][1])} x2={x(line[1][0])} y2={y(line[1][1])} stroke={color} strokeWidth={k === 0 ? 2.4 : 1.8} strokeOpacity={k === 0 ? 1 : 0.75} />}
          </g>;
        })}
        {[...(method === 'secant' ? [start] : []), ...steps.map(step => step.from[0]), ...steps.map(step => step.next)]
          .filter((value, index, list) => Number.isFinite(value) && list.indexOf(value) === index && inside([value, 0]))
          .map((value, index) => <Shape key={index} x={x(value)} y={y(0)} shape={shape} color={color} size={4.6} hollow={index > 0} />)}
        {inside([start, 0]) && <Label x={x(start) + (start < 1.4 ? 0 : 16)} y={y(0) + (start < 1.4 ? -15 : 22)} size={12.5} fill={color} mono>x₀</Label>}
        {offLabels.map(([[, py], text]) => <OffScale key={text} x={box.right - 7} y={y(py)} dir="right" color={color}
          label={text} anchor="end" dx={-6} dy={20} />)}
        <Label x={x(Math.SQRT2) + (leavesPlot ? -7 : 5)} y={leavesPlot ? y(1.65) : box.bottom - 8}
          anchor={leavesPlot ? 'end' : 'start'} size={12} weight={550} fill={tone.muted} mono>root √2</Label>
      </g>;
    }} />;
}

function Convergence({ trace, exact, iterations }) {
  const error = estimate => Math.abs(estimate - exact);
  const series = [
    ['bound', row => (row.upper - row.lower) / 2],
    ['bisection', row => error(row.midpoint)],
    ['newton', row => error(row.newton)],
    ['secant', row => error(row.secant)],
  ].map(([key, read]) => ({ key, ...style[key], data: trace.map(row => [row.iteration, logError(read(row))]) }));
  const ticks = Array.from({ length: 11 }, (_, index) => index);
  return <Trace label="Log₁₀ position error for each method and the bisection bound by completed update"
    xLabel="Completed updates n" yLabel="log₁₀ |error| (m)" xRange={[0, 10]} yRange={[FLOOR, 2]}
    xTicks={ticks} compactXTicks={[0, 5, 10]} yTicks={[-16, -12, -8, -4, 0]} height={290}
    cursor={iterations}
    lines={series.map(({ data, color, pattern, key }) => ({ data, tone: color, pattern, width: key === 'bound' ? 2 : 2.4}))}
    overlay={(x, y, box) => <g>
      <Floor x={x} y={y} left={box.left} right={box.right} />
      {series.filter(({ shape }) => shape).map(({ key, data, shape, color }) => data.map(([n, value]) =>
        <Shape key={key + n} x={x(n)} y={y(value)} shape={shape} color={color} size={n === iterations ? 5.4 : 3.8}
          hollow={value <= FLOOR} />))}
    </g>} />;
}

export default function Roots({ bracketOnly = false, initialIterations = 4, initialMethod = 'newton' }) {
  const [start, setStart] = useState(2.5);
  const [iterations, setIterations] = useState(initialIterations);
  const [method, setMethod] = useState(initialMethod);
  const { exact, trace } = compareRoots(start, iterations);
  if (bracketOnly) return <Halvings {...{trace, iterations, setIterations, exact}} />;
  const last = trace.at(-1);
  const error = estimate => Math.abs(estimate - exact);
  const bound = ({ upper, lower }) => (upper - lower) / 2;
  const firstNewton = trace[1].newton;
  const leaves = firstNewton < 1 || firstNewton > 2;
  const bisectionError = error(last.midpoint);
  const ratio = bound(last) / Math.max(bisectionError, 1e-300);
  const newtonError = error(last.newton);
  const takeaway = `After ${iterations} halvings the bracket guarantees the midpoint lies within ${sci(bound(last))} m of the root. `
    + `Its actual error is ${sci(bisectionError)} m, ${ratio >= 1.05 ? `${ratio.toFixed(1)} times smaller than the bound` : 'close to the bound'}. `
    + (leaves
      ? `Newton's first tangent from ${start.toFixed(2)} m overshoots to ${firstNewton.toFixed(2)} m, outside the [1, 2] m bracket. After ${iterations} updates the error is ${sci(newtonError)} m.`
      : `Newton's first update lands inside the bracket at ${firstNewton.toFixed(3)} m and its error after ${iterations} updates is ${newtonError < 1e-16 ? 'at the display floor' : sci(newtonError) + ' m'}${newtonError < bisectionError ? ', below the bisection error' : ''}.`);

  return <NumericLab
    controls={[
      ['Bisection budget', <Slider name="Iterations" value={iterations} min={2} max={10} onChange={setIterations} />],
      ['Open methods', <>
        <Slider name="Newton start (m)" value={start} min={0.1} max={2.5} step={0.05}
          format={value => `${value.toFixed(2)} m`} onChange={setStart} />
        <Segmented label="Draw on the curve" value={method} onChange={setMethod}
          options={[['newton', 'Newton tangents'], ['secant', 'Secant chords']]} />
      </>],
    ]}
    metrics={[
      ['Bisection bound', `${bound(last).toExponential(3)} m`],
      ['Bisection midpoint error', `${bisectionError.toExponential(3)} m`],
      ['First Newton update', `${firstNewton.toFixed(3)} m`, leaves ? 'signal' : undefined],
      ['Newton final error', `${newtonError.toExponential(3)} m`],
      ['Secant final error', `${error(last.secant).toExponential(3)} m`],
    ]}
    takeaway={takeaway}
    notes="The exact depth is √2 m for the ideal positive-depth calibration. Bisection always starts at [1, 2] m. The secant starts at the Newton start and 0.5 m above it. The curve view draws up to three open updates. If the first update goes beyond 3 m, the curve view stops at its edge arrow. The error plot continues. Values at or below 10⁻¹⁶ m sit on the display floor as hollow markers.">
    <StagePair>
      <PlotStage formula="f(x) = x² − 2" status={leaves ? `NEWTON x₁ ${firstNewton.toFixed(2)} m · OUTSIDE [1, 2]` : `BRACKET [${last.lower}, ${last.upper}] m`}
        tone={leaves ? 'signal' : 'primary'} captionLeft="Shaded: current bracket" captionRight={`midpoint ${last.midpoint.toFixed(4)} m`}>
        <ResidualCurve trace={trace} start={start} method={method} iterations={iterations} />
        <Key label="Curve view key" items={[
          { label: 'f(x) = x² − 2', color: tone.ink, pattern: 'solid' },
          { label: 'Bisection brackets, tick at midpoint', color: tone.amber, pattern: 'solid' },
          method === 'newton'
            ? { label: 'Newton tangent and iterates', color: style.newton.color, pattern: 'solid', shape: 'triangle' }
            : { label: 'Secant chord and iterates', color: style.secant.color, pattern: 'solid', shape: 'square' },
        ]} />
      </PlotStage>
      <PlotStage formula="|xₙ − √2| ≤ (b − a)/2ⁿ⁺¹" status={`BOUND ${sci(bound(last))} m`} tone="success"
        captionLeft="Bisection error stays below the dashed bound" captionRight={`n = ${iterations}`}>
        <Convergence trace={trace} exact={exact} iterations={iterations} />
        <Key label="Convergence key" items={[
          { label: 'Bracket half-width bound', color: style.bound.color, pattern: 'dashed' },
          { label: 'Bisection error', ...style.bisection },
          { label: 'Newton error', ...style.newton },
          { label: 'Secant error', ...style.secant },
        ]} />
      </PlotStage>
    </StagePair>
  </NumericLab>;
}
