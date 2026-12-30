import React, { useState } from 'react';
import { PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Axes, Slider } from '../../../components/lab/PlotKit.jsx';
import { Trace } from '../../../components/lab/Apparatus.jsx';
import { Key, Label, NumericLab, OffScale, Shape, clipSegment, sci, tone } from './Charts.jsx';
import { jacobiTrace, sensorCandidate } from './models.js';

const PLANE = [0, 2];
const style = {
  row1: { color: tone.blue, pattern: 'solid' },
  row2: { color: tone.teal, pattern: 'dashed' },
  iterate: { color: tone.amber, pattern: 'solid', shape: 'circle' },
  residual: { color: tone.blue, pattern: 'solid', shape: 'circle' },
  error: { color: tone.amber, pattern: 'dashed', shape: 'square' },
};

/** Each equation x₁ + c x₂ = 1 + c and c x₁ + x₂ = 1 + c as a line across the plotted square. */
function rowLine(a, b, rhs) {
  const ends = Math.abs(b) >= Math.abs(a)
    ? PLANE.map(u => [u, (rhs - a * u) / b])
    : PLANE.map(v => [(rhs - b * v) / a, v]);
  return clipSegment(ends[0], ends[1], PLANE, PLANE);
}

function SolutionPlane({ trace, coupling, direct }) {
  const rhs = 1 + coupling;
  const singular = coupling === 1;
  const points = trace.map(({ first }) => [first, 2 - first]);
  const visible = points.filter(([a, b]) => a >= PLANE[0] && a <= PLANE[1] && b >= PLANE[0] && b <= PLANE[1]);
  const escaped = visible.length < points.length;
  const ticks = [0, 0.5, 1, 1.5, 2];
  return <Axes label={`Solution plane for coupling ${coupling.toFixed(2)}: both equations, the benchmark (1, 1) and the candidate pairs`}
    xLabel="x₁" yUnit="x₂" xDomain={PLANE} yDomain={PLANE} xTicks={ticks} compactXTicks={[0, 1, 2]} yTicks={[0, 0.5, 1, 1.5, 2]}
    square fitContainer>
    {(x, y, top, bottom, left, right) => {
      const r1 = rowLine(1, coupling, rhs);
      const r2 = rowLine(coupling, 1, rhs);
      const path = visible.map(([a, b]) => `${x(a).toFixed(1)},${y(b).toFixed(1)}`).join(' ');
      const edge = escaped ? clipSegment(points[0], points.at(-1), PLANE, PLANE) : null;
      return <g>
        {r1 && <line x1={x(r1[0][0])} y1={y(r1[0][1])} x2={x(r1[1][0])} y2={y(r1[1][1])} stroke={style.row1.color} strokeWidth={singular ? 5 : 2.4} strokeOpacity={singular ? 0.45 : 1} />}
        {r2 && <line x1={x(r2[0][0])} y1={y(r2[0][1])} x2={x(r2[1][0])} y2={y(r2[1][1])} stroke={style.row2.color} strokeWidth="2.4" strokeDasharray="7 4" />}
        {!singular && coupling < 1 && <>
          <Label x={x(rhs - coupling * 1.85) + 8} y={y(1.85) + 4} anchor="start" size={12.5} fill={style.row1.color} mono>row 1</Label>
          <Label x={x(1.75)} y={y(rhs - coupling * 1.75) - 25} size={12.5} fill={style.row2.color} mono>row 2</Label>
        </>}
        {coupling > 1 && <>
          <Label x={x(1.75)} y={y((rhs - 1.75) / coupling) - 26} size={12.5} fill={style.row1.color} mono>row 1</Label>
          <Label x={x(1.15)} y={y(rhs - coupling * 1.15) + 32} size={12.5} fill={style.row2.color} mono>row 2</Label>
        </>}
        {singular && <Label x={x(1.2)} y={y(1.4)} anchor="start" size={12.5} fill={style.row1.color}>rows coincide</Label>}
        {visible.length > 1 && <polyline points={path} fill="none" stroke={style.iterate.color} strokeWidth="1.6" strokeOpacity="0.8" />}
        {visible.map(([a, b], index) => <Shape key={index} x={x(a)} y={y(b)} color={style.iterate.color}
          size={index === 0 || index === visible.length - 1 ? 5 : 3.2} hollow={index === 0} />)}
        <Label x={x(points[0][0]) - 5} y={y(points[0][1]) + (coupling < 0.8 ? -12 : 18)} anchor="end" size={12.5} fill={style.iterate.color} mono>{direct ? 'guess' : 'start'}</Label>
        <Shape x={x(1)} y={y(1)} shape="diamond" color={tone.ink} size={5.5} />
        <Label x={x(1) + 10} y={y(1) - 10} anchor="start" size={12.5} mono>benchmark (1, 1)</Label>
        {edge && <>
          <OffScale x={x(edge[1][0]) + 5} y={y(edge[1][1]) + 5} dir="left" color={style.iterate.color} />
          <Label x={right - 6} y={y(1.85)} anchor="end" size={12.5} fill={style.iterate.color} mono>{`x₁ → ${points.at(-1)[0].toFixed(1)} off plane`}</Label>
        </>}
      </g>;
    }}
  </Axes>;
}

function History({ trace, sweeps }) {
  const zero = -9;
  const series = [
    ['residual', 'relativeResidual'],
    ['error', 'error'],
  ].map(([key, field]) => ({ key, ...style[key], data: trace.map(row => [row.sweep, row[field] === 0 ? zero : Math.log10(row[field])]) }));
  const ticks = Array.from({ length: 5 }, (_, index) => 8 * index);
  return <Trace label="Log₁₀ relative residual and relative forward error by Jacobi sweep"
    xLabel="Completed sweeps" yLabel="log₁₀ relative norm" xRange={[0, 32]} yRange={[zero, 2]}
    xTicks={[...new Set(ticks)]} compactXTicks={[0,16,32]} yTicks={[-9, -6, -3, 0, 2]} height={290}
    cursor={sweeps}
    lines={series.map(({ data, color, pattern }) => ({ data, tone: color, pattern }))}
    overlay={(x, y, box) => <g>
      {trace[0].residual === 0 && <Label x={box.right - 6} y={y(zero) - 15} anchor="end" fill={tone.blue}>zero</Label>}
      {series.map(({ key, data, shape, color }) => data
        .filter((_, index) => sweeps <= 16 || index % 2 === 0 || index === data.length - 1)
        .map(([n, value]) => <Shape key={key + n} x={x(n)} y={y(value)} shape={shape} color={color}
          size={n === sweeps ? 5.2 : 3.5} hollow={value === zero} />))}
    </g>} />;
}

export default function Linear({ direct = false, initialCoupling = 0.6 }) {
  const [coupling, setCoupling] = useState(initialCoupling);
  const [sweeps, setSweeps] = useState(8);
  const system = ['System', <Slider name="Coupling (dimensionless)" value={coupling} min={0.6} max={1.1} step={0.05}
    format={value => value.toFixed(2)} onChange={setCoupling} />];
  if (direct) return <DirectCheck coupling={coupling} system={system} />;
  const { trace, condition } = jacobiTrace(coupling, sweeps);
  const last = trace.at(-1);
  const singular = coupling === 1;
  const diverging = coupling > 1;
  const state = singular ? ['SINGULAR · LINE OF SOLUTIONS', 'danger'] : diverging ? [`DIVERGES ×${coupling.toFixed(2)} PER SWEEP`, 'danger']
    : [`CONVERGES ×${coupling.toFixed(2)} PER SWEEP`, 'success'];
  const takeaway = singular
    ? `At coupling 1.00 both rows describe the same line x₁ + x₂ = 2. Every Jacobi iterate lies on it, so the residual is exactly zero while the forward error stays at ${last.error.toFixed(2)}: the system has infinitely many solutions and the residual cannot identify the benchmark.`
    : diverging
      ? `Each sweep multiplies the error by ${coupling.toFixed(2)}, so after ${sweeps} sweeps it has grown to ${sci(last.error)}. The system still has the unique solution (1, 1), but Jacobi moves away from it and the residual (${sci(last.relativeResidual)}) grows with it.`
      : `Each sweep multiplies the error by ${coupling.toFixed(2)}. After ${sweeps} sweeps the relative residual is ${sci(last.relativeResidual)} but the forward error is ${sci(last.error)}, ${condition.toFixed(1)} times larger: in this direction the residual understates the error by the condition number.`;
  return <NumericLab
    controls={[
      system,
      ['Iteration', <Slider name="Sweeps" value={sweeps} min={4} max={32} onChange={setSweeps} />],
    ]}
    metrics={[
      ['Per-sweep error factor', coupling.toFixed(2), diverging ? 'danger' : undefined],
      ['Initial relative residual / error', `${trace[0].relativeResidual.toExponential(2)} / ${trace[0].error.toExponential(2)}`],
      ['Final relative residual / error', `${last.relativeResidual.toExponential(2)} / ${last.error.toExponential(2)}`],
      ['Condition number (∞ norm)', Number.isFinite(condition) ? condition.toFixed(1) : 'Singular', singular ? 'danger' : undefined],
    ]}
    takeaway={takeaway}
    notes="Both diagonal entries are 1 and both off-diagonal entries equal the coupling. The right-hand side is chosen to admit the benchmark (1, 1), with a starting estimate of (0.5, 1.5). Both plotted quantities are scaled by their reference infinity norms. At coupling 1, a zero residual allows infinitely many solutions. Hollow markers at the bottom represent exact zeros. Iterates beyond the plane are marked at its edge.">
    <StagePair>
      <PlotStage formula={`[1 ${coupling.toFixed(2)}; ${coupling.toFixed(2)} 1] x = b`} status={state[0]} tone={state[1]}
        captionLeft="Candidates lie on x₁ + x₂ = 2" captionRight={`κ∞ ${Number.isFinite(condition) ? condition.toFixed(1) : '∞'}`}>
        <SolutionPlane trace={trace} coupling={coupling} direct={direct} />
        <Key label="Solution plane key" items={[
          { label: 'Row 1: x₁ + c x₂ = 1 + c', ...style.row1 },
          { label: 'Row 2: c x₁ + x₂ = 1 + c', ...style.row2 },
          { label: 'Jacobi iterates', ...style.iterate },
          { label: 'Benchmark', color: tone.ink, shape: 'diamond' },
        ]} />
      </PlotStage>
      <PlotStage formula="‖b − Axₖ‖ / ‖b‖  vs  ‖x − xₖ‖ / ‖x‖" status={`RESIDUAL ${sci(last.relativeResidual)} · ERROR ${sci(last.error)}`}
        tone={singular || diverging ? 'danger' : 'primary'} captionLeft="Relative gaps from the largest absolute entries" captionRight={`k = ${sweeps}`}>
        <History trace={trace} sweeps={sweeps} />
        <Key label="Convergence key" items={[
          { label: 'Relative residual', ...style.residual },
          { label: 'Relative forward error', ...style.error },
        ]} />
      </PlotStage>
    </StagePair>
  </NumericLab>;
}

function DirectCheck({ coupling, system }) {
  const candidate = sensorCandidate(coupling);
  const { condition, relativeResidual, error, pivot } = candidate;
  // Centre the readouts in the half of the plot away from the cursor.
  const labelAt = coupling >= 0.85 ? 0.725 : 0.975;
  const singular = coupling === 1;
  return <NumericLab
    controls={[system]}
    metrics={[
      ['Second pivot', pivot.toFixed(4)],
      ['Condition number (∞ norm)', singular ? 'Singular' : condition.toFixed(1)],
      ['Relative residual / error', relativeResidual.toExponential(2) + ' / ' + error.toExponential(2)],
    ]}
    takeaway={'The relative residual is ' + relativeResidual.toFixed(4) + '. The largest coordinate error from (1, 1) stays at 0.5. ' +
      (singular ? 'Both rows now describe the same line. Every point on it solves the system.' : 'A small miss in the equations can hide a large error in the answer.')}
    notes="The fixed guess is (0.5, 1.5). Divide the largest absolute equation miss by the largest absolute right-hand side to find the relative residual.">
    <StagePair>
      <PlotStage formula="Sensor equations" status={singular?'Rows coincide':'Two rows'}>
        <SolutionPlane trace={[candidate]} coupling={coupling} direct />
        <Key label="Equation key" items={[
          { label: 'Row 1: x₁ + c x₂ = 1 + c', ...style.row1 },
          { label: 'Row 2: c x₁ + x₂ = 1 + c', ...style.row2 },
        ]}/>
      </PlotStage>
      <PlotStage formula="Fixed guess" status={'c = '+coupling.toFixed(2)} captionLeft="A hollow marker means zero residual.">
        <Trace label="Relative equation miss and relative error from the benchmark at each coupling"
          xRange={[0.6,1.1]} yRange={[0,0.55]} xLabel="Coupling" yLabel="Relative size"
          xTicks={[0.6,0.7,0.8,0.9,1,1.1]} compactXTicks={[0.6,0.8,1,1.1]} yTicks={[0,0.1,0.2,0.3,0.4,0.5]}
          cursor={coupling} height={290}
          lines={['relativeResidual','error'].map((field,i)=>({
            tone:i?tone.amber:tone.blue,pattern:i?'dashed':'solid',
            data:Array.from({length:51},(_,j)=>{const c=(60+j)/100;return [c,sensorCandidate(c)[field]];}),
          }))}
          overlay={(x,y)=><>
            <Shape x={x(coupling)} y={y(error)} color={tone.amber} shape="square" size={5}/>
            <Shape x={x(coupling)} y={y(relativeResidual)} color={tone.blue} hollow={singular} size={5}/>
            <Label x={x(labelAt)} y={y(0.44)} fill={tone.amber}>Forward error</Label>
            <Label x={x(labelAt)} y={y(0.38)} fill={tone.amber}>{error.toFixed(1)}</Label>
            <Label x={x(labelAt)} y={y(0.27)} fill={tone.blue}>Residual</Label>
            <Label x={x(labelAt)} y={y(0.22)} fill={tone.blue}>{singular ? '0' : relativeResidual.toFixed(4)}</Label>
          </>} />
      </PlotStage>
    </StagePair>
  </NumericLab>;
}
