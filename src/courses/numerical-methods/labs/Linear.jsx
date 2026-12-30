import React, { useState } from 'react';
import { PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Axes, Slider } from '../../../components/lab/PlotKit.jsx';
import { Trace } from '../../../components/lab/Apparatus.jsx';
import { Floor, FLOOR, Key, Label, NumericLab, OffScale, Shape, clipSegment, logError, sci, tone } from './Charts.jsx';
import { jacobiTrace } from './models.js';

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

function SolutionPlane({ trace, coupling }) {
  const rhs = 1 + coupling;
  const singular = coupling === 1;
  const points = trace.map(({ first }) => [first, 2 - first]);
  const visible = points.filter(([a, b]) => a >= PLANE[0] && a <= PLANE[1] && b >= PLANE[0] && b <= PLANE[1]);
  const escaped = visible.length < points.length;
  const ticks = [0, 0.5, 1, 1.5, 2];
  return <Axes label={`Solution plane for coupling ${coupling.toFixed(2)}: both equations, the benchmark (1, 1) and the Jacobi iterates`}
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
          <Label x={x(1.75)} y={y(rhs - coupling * 1.75) - 10} size={12.5} fill={style.row2.color} mono>row 2</Label>
        </>}
        {coupling > 1 && <>
          <Label x={x(1.75)} y={y((rhs - 1.75) / coupling) - 10} size={12.5} fill={style.row1.color} mono>row 1</Label>
          <Label x={x(1.15)} y={y(rhs - coupling * 1.15) + 22} size={12.5} fill={style.row2.color} mono>row 2</Label>
        </>}
        {singular && <Label x={x(1.2)} y={y(1.4)} anchor="start" size={12.5} fill={style.row1.color}>rows coincide</Label>}
        {visible.length > 1 && <polyline points={path} fill="none" stroke={style.iterate.color} strokeWidth="1.6" strokeOpacity="0.8" />}
        {visible.map(([a, b], index) => <Shape key={index} x={x(a)} y={y(b)} color={style.iterate.color}
          size={index === 0 || index === visible.length - 1 ? 5 : 3.2} hollow={index === 0} />)}
        <Label x={x(points[0][0]) + 9} y={y(points[0][1]) - 8} anchor="start" size={12.5} fill={style.iterate.color} mono>start</Label>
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

function History({ trace, sweeps, singular }) {
  const series = [
    ['residual', 'relativeResidual'],
    ['error', 'error'],
  ].map(([key, field]) => ({ key, ...style[key], data: trace.map(row => [row.sweep, logError(row[field])]) }));
  const ticks = Array.from({ length: 5 }, (_, index) => Math.round(sweeps * index / 4));
  return <Trace label="Log₁₀ relative residual and relative forward error by Jacobi sweep"
    xLabel="Completed sweeps" yLabel="log₁₀ relative norm" xRange={[0, sweeps]} yRange={[FLOOR, 2]}
    xTicks={[...new Set(ticks)]} compactXTicks={[0, Math.floor(sweeps / 2), sweeps]} yTicks={[-16, -12, -8, -4, 0]} height={290}
    cursor={sweeps}
    lines={series.map(({ data, color, pattern }) => ({ data, tone: color, pattern }))}
    overlay={(x, y, box) => <g>
      <Floor x={x} y={y} left={box.left} right={box.right}
        text={singular ? 'residual exactly 0 · floor 10⁻¹⁶' : 'display floor 10⁻¹⁶'} />
      {series.map(({ key, data, shape, color }) => data
        .filter((_, index) => sweeps <= 16 || index % 2 === 0 || index === data.length - 1)
        .map(([n, value]) => <Shape key={key + n} x={x(n)} y={y(value)} shape={shape} color={color}
          size={n === sweeps ? 5.2 : 3.5} hollow={value <= FLOOR} />))}
    </g>} />;
}

export default function Linear({ direct = false, initialCoupling = 0.6 }) {
  const [coupling, setCoupling] = useState(initialCoupling);
  const [sweeps, setSweeps] = useState(8);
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
      : `Each sweep multiplies the error by ${coupling.toFixed(2)}. After ${sweeps} sweeps the relative residual is ${sci(last.relativeResidual)} but the forward error is ${sci(last.error)}, ${condition.toFixed(1)} times larger: a small residual understates the error by the condition number.`;
  return <NumericLab
    controls={[
      ['System', <Slider name="Coupling (dimensionless)" value={coupling} min={0.6} max={1.1} step={0.05}
        format={value => value.toFixed(2)} onChange={setCoupling} />],
      ['Iteration', <Slider name="Sweeps" value={sweeps} min={4} max={32} onChange={setSweeps} />],
    ]}
    metrics={[
      ['Per-sweep error factor', coupling.toFixed(2), diverging ? 'danger' : undefined],
      ['Initial relative residual / error', `${trace[0].relativeResidual.toExponential(2)} / ${trace[0].error.toExponential(2)}`],
      ['Final relative residual / error', `${last.relativeResidual.toExponential(2)} / ${last.error.toExponential(2)}`],
      ['Condition number (∞ norm)', Number.isFinite(condition) ? condition.toFixed(1) : 'Singular', singular ? 'danger' : undefined],
    ]}
    takeaway={direct ? 'For the starting pair, the largest coordinate error is 0.5. The relative residual is ' + sci(trace[0].relativeResidual) + '. After ' + sweeps + ' rounds the coordinate error is ' + sci(last.error) + (singular ? '. Both equations describe the same line.' : '. Compare both gaps before accepting a candidate.') : takeaway}
    notes="Both diagonal entries are 1 and both off-diagonal entries equal the coupling. The right-hand side is chosen to admit the benchmark (1, 1), while Jacobi starts at (0.5, 1.5). Both plotted quantities are scaled by their reference infinity norms. At coupling 1, a zero residual allows infinitely many solutions. Zero and values below 10⁻¹⁶ appear at the plot floor as hollow markers. Iterates beyond the plane are marked at its edge.">
    <StagePair>
      <PlotStage formula={`[1 ${coupling.toFixed(2)}; ${coupling.toFixed(2)} 1] x = b`} status={state[0]} tone={state[1]}
        captionLeft="Iterates move along x₁ + x₂ = 2" captionRight={`κ∞ ${Number.isFinite(condition) ? condition.toFixed(1) : '∞'}`}>
        <SolutionPlane trace={trace} coupling={coupling} />
        <Key label="Solution plane key" items={[
          { label: 'Row 1: x₁ + c x₂ = 1 + c', ...style.row1 },
          { label: 'Row 2: c x₁ + x₂ = 1 + c', ...style.row2 },
          { label: 'Jacobi iterates', ...style.iterate },
          { label: 'Benchmark', color: tone.ink, shape: 'diamond' },
        ]} />
      </PlotStage>
      <PlotStage formula="‖b − Axₖ‖ / ‖b‖  vs  ‖x − xₖ‖ / ‖x‖" status={`RESIDUAL ${sci(last.relativeResidual)} · ERROR ${sci(last.error)}`}
        tone={singular || diverging ? 'danger' : 'primary'} captionLeft="Largest absolute entries" captionRight={`k = ${sweeps}`}>
         {direct ? <Trace label="Relative gaps for the candidate pairs" xLabel="Candidate round" yLabel="Relative gap (log₁₀)" xRange={[0,32]} yRange={[-16,2]} xTicks={[0,8,16,24,32]} yTicks={[-16,-12,-8,-4,0,2]} cursor={sweeps} lines={['relativeResidual','error'].map((key,i)=>({tone:i?tone.amber:tone.blue,pattern:i?'dashed':'solid',data:trace.map(r=>[r.sweep,logError(r[key])])}))} /> : <History trace={trace} sweeps={sweeps} singular={singular} /> }
        <Key label="Convergence key" items={[
          { label: 'Relative residual', ...style.residual },
          { label: 'Relative forward error', ...style.error },
        ]} />
      </PlotStage>
    </StagePair>
  </NumericLab>;
}
