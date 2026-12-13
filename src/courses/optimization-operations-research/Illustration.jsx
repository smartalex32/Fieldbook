import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { Arrow, HaloLabel, LegendStrip, svgColors as c } from '../../components/lab/FigureKit.jsx';

const Label = props => <HaloLabel size={13} {...props} />;

function TreeNode({ x, y, w, h = 50, title, lines, tone, dashed, strong }) {
  return <g>
    <rect x={x - w / 2} y={y} width={w} height={h} rx="6" fill={c.plot} stroke={tone}
      strokeWidth={strong ? 3 : 2} strokeDasharray={dashed ? '6 4' : undefined} />
    <Label x={x} y={y + 20} size={14} weight={700}>{title}</Label>
    {lines.map(([text, fill = c.ink], i) => <Label key={text} x={x} y={y + 38 + 16 * i} weight={550} fill={fill}>{text}</Label>)}
  </g>;
}

function BranchTree() {
  const edge = (x1, y1, x2, y2) => <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={c.muted} strokeWidth="2" fill="none" />;
  return <StaticFigure fitPhone title="Close the upgrade search tree" viewBox="0 0 340 320"
    caption="The best feasible score is 4. The remaining branch has upper bound 5, so it splits again. One leaf has score 3 and the other is infeasible. Both can be closed.">
    {edge(150, 60, 88, 104)}{edge(190, 60, 252, 104)}{edge(222, 154, 118, 206)}{edge(252, 154, 252, 206)}
    <Label x={104} y={80} anchor="end" weight={600} fill={c.ink} mono>y = 0</Label>
    <Label x={236} y={80} anchor="start" weight={600} fill={c.ink} mono>y = 1</Label>
    <Label x={160} y={176} anchor="end" weight={600} fill={c.ink} mono>x = 0</Label>
    <Label x={260} y={186} anchor="start" weight={600} fill={c.ink} mono>x = 1</Label>
    <TreeNode x={170} y={10} w={220} title="Root relaxation" lines={[['bound 5.5 → branch on y']]} tone={c.primary} />
    <TreeNode x={88} y={104} w={160} title="y = 0" lines={[['integer · score 4']]} tone={c.accent} strong />
    <TreeNode x={252} y={104} w={160} title="y = 1" lines={[['bound 5 > 4 → branch']]} tone={c.primary} />
    <TreeNode x={88} y={206} w={160} h={66} title="x = 0" lines={[['score 3 ≤ incumbent 4'], ['closed by bound', c.warning]]} tone={c.warning} dashed />
    <TreeNode x={252} y={206} w={160} h={66} title="x = 1" lines={[['no feasible point'], ['closed: infeasible', c.warning]]} tone={c.warning} dashed />
    <LegendStrip y={306} x={10} gap={112} size={12.5} items={[
      { label: 'incumbent', color: c.accent },
      { label: 'branched', color: c.primary },
      { label: 'closed', color: c.warning, pattern: 'dashed' },
    ]} />
  </StaticFigure>;
}

function FlowCut() {
  const nodes = { S: [44, 125], A: [160, 58], B: [240, 192], T: [356, 125] };
  const arcs = [
    ['S', 'A', '3 / 4', -14, -10, false],
    ['S', 'B', '2 / 2', -14, 22, true],
    ['A', 'T', '3 / 3', 14, -10, true],
    ['B', 'T', '2 / 5', 14, 22, false],
  ];
  return <StaticFigure fitPhone title="Flow witness and matching cut" viewBox="0 0 400 250"
    caption="Each arc is labelled flow/capacity in tonnes per hour. The dashed cut crosses S→B and A→T, whose capacities sum to 5. The displayed flow delivers 5, so it reaches the upper bound.">
    <rect x="200" y="30" width="196" height="200" fill={c.secondary} fillOpacity="0.06" />
    <path d="M200 30V230" stroke={c.warning} strokeWidth="2.5" strokeDasharray="8 5" />
    <Label x={200} y={20} weight={650} fill={c.warning}>cut: 2 + 3 = 5 t/h</Label>
    {arcs.map(([from, to, label, dx, dy, saturated]) => {
      const [x1, y1] = nodes[from];
      const [x2, y2] = nodes[to];
      const length = Math.hypot(x2 - x1, y2 - y1);
      const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
      return <g key={from + to}>
        <Arrow x1={x1 + ux * 22} y1={y1 + uy * 22} x2={x2 - ux * 23} y2={y2 - uy * 23}
          color={c.secondary} width={saturated ? 3.5 : 2.2} head={9} />
        <Label x={(x1 + x2) / 2 + dx} y={(y1 + y2) / 2 + dy} size={14} weight={650} mono>{label}</Label>
      </g>;
    })}
    {Object.entries(nodes).map(([label, [x, y]]) => <g key={label}>
      <circle cx={x} cy={y} r="20" fill={c.plot} stroke={c.accent} strokeWidth="2.2" />
      <Label x={x} y={y + 5.5} size={16} weight={700}>{label}</Label>
    </g>)}
    <Label x={100} y={244} weight={600} fill={c.muted}>source side</Label>
    <Label x={300} y={244} weight={600} fill={c.muted}>sink side</Label>
  </StaticFigure>;
}

function SimplexPivots() {
  const px = x => 52 + 44 * x;
  const py = y => 250 - 44 * y;
  const pt = (x, y) => `${px(x)} ${py(y)}`;
  return <StaticFigure fitPhone title="Two pivots on the workshop feasible region" viewBox="0 0 380 296"
    caption="From the origin, x enters and operator slack s₁ leaves at (4, 0). On the sloping edge, y enters and instrument slack s₂ leaves at (8/3, 8/3). Each move increases the score.">
    <path d={`M${pt(0, 0)}L${pt(4, 0)}L${pt(8 / 3, 8 / 3)}L${pt(0, 4)}Z`} fill={c.secondary} fillOpacity="0.16" />
    <Arrow x1={px(0)} y1={py(0)} x2={px(6.8)} y2={py(0)} color={c.axis} width={1.5} head={7} />
    <Arrow x1={px(0)} y1={py(0)} x2={px(0)} y2={py(5)} color={c.axis} width={1.5} head={7} />
    <path d={`M${pt(1.5, 5)}L${pt(4.3, -0.6)}`} stroke={c.primary} strokeWidth="2" />
    <path d={`M${pt(0, 4)}L${pt(6.6, 0.7)}`} stroke={c.secondary} strokeWidth="2" strokeDasharray="7 4" />
    <Label x={px(1.65) + 6} y={py(4.6)} anchor="start" fill={c.primary}>2x + y = 8 · s₁ = 0</Label>
    <Label x={px(6.6)} y={py(0.7) + 18} anchor="end" fill={c.secondary}>x + 2y = 8 · s₂ = 0</Label>
    <Arrow x1={px(0.15)} y1={py(0) - 9} x2={px(3.85)} y2={py(0) - 9} color={c.accent} width={2.8} head={9} />
    <Arrow x1={px(4) + 4} y1={py(0.2)} x2={px(8 / 3) + 9} y2={py(8 / 3) + 6} color={c.accent} width={2.8} head={9} />
    {[[0, 0], [4, 0], [8 / 3, 8 / 3]].map(([x, y]) => <circle key={x} cx={px(x)} cy={py(y)} r="5" fill={c.accent} stroke={c.plot} />)}
    <Label x={px(2)} y={py(0) - 20} weight={650}>pivot 1: x in, s₁ out</Label>
    <Label x={px(3.5) + 10} y={py(1.55)} anchor="start" weight={650}>pivot 2:</Label>
    <Label x={px(3.5) + 10} y={py(1.55) + 18} anchor="start" weight={650}>y in, s₂ out</Label>
    <Label x={px(0) - 4} y={py(0) + 20} anchor="start" weight={550}>(0, 0)</Label>
    <Label x={px(4)} y={py(0) + 20} weight={550}>(4, 0)</Label>
    <Label x={px(8 / 3) + 10} y={py(8 / 3) - 12} anchor="start" weight={650}>optimum (8/3, 8/3)</Label>
    <Label x={px(6.8)} y={py(0) + 40} anchor="end" weight={550} fill={c.muted}>x (inspection batches)</Label>
    <Label x={px(0) + 10} y={16} anchor="start" weight={550} fill={c.muted}>y (repair batches)</Label>
  </StaticFigure>;
}

function BoundaryOptimum() {
  const px = x => 46 + 80 * x;
  const py = f => 196 - 22 * f;
  const effort = x => (x - 1) ** 2 + 1;
  const curve = Array.from({ length: 37 }, (_, i) => i / 10).map(x => `${px(x).toFixed(1)},${py(effort(x)).toFixed(1)}`).join(' ');
  return <StaticFigure fitPhone title="Effort curve and the active minimum setpoint" viewBox="0 0 380 246"
    caption="The shaded region begins at x = 2. At x = 3, moving left is feasible and reduces effort. At x = 2, the same direction leaves the feasible region.">
    <rect x={px(2)} y={20} width={px(3.6) - px(2)} height={py(0) - 20} fill={c.secondary} fillOpacity="0.14" />
    <path d={`M${px(2)} 20V${py(0)}`} stroke={c.secondary} strokeWidth="2.5" />
    <Arrow x1={px(0)} y1={py(0)} x2={px(3.75)} y2={py(0)} color={c.axis} width={1.5} head={7} />
    <Arrow x1={px(0)} y1={py(0)} x2={px(0)} y2={14} color={c.axis} width={1.5} head={7} />
    <polyline points={curve} fill="none" stroke={c.primary} strokeWidth="2.6" />
    <circle cx={px(1)} cy={py(1)} r="5" fill={c.plot} stroke={c.muted} strokeWidth="2" strokeDasharray="2 2" />
    <Label x={px(1)} y={py(1) + 17} size={12} weight={550} fill={c.muted}>unconstrained min</Label>
    <Arrow x1={px(3)} y1={py(5)} x2={px(3) - 48} y2={py(5)} color={c.accent} width={2.6} head={9} />
    <circle cx={px(3)} cy={py(5)} r="5" fill={c.primary} />
    <Label x={px(3) - 54} y={py(5) - 10} anchor="end" weight={650}>x = 3: −f′ = −4, feasible</Label>
    <Arrow x1={px(2)} y1={py(2)} x2={px(2) - 34} y2={py(2)} color={c.danger} width={2.4} head={8} dashed="5 3" />
    <Arrow x1={px(2)} y1={py(2)} x2={px(2) + 34} y2={py(2)} color={c.secondary} width={2.4} head={8} />
    <circle cx={px(2)} cy={py(2)} r="5.5" fill={c.accent} stroke={c.plot} />
    <Label x={px(2) - 40} y={py(2) - 10} anchor="end" weight={650} fill={c.danger}>−f′(2) leaves</Label>
    <Label x={px(2) + 40} y={py(2) + 5} anchor="start" weight={650} fill={c.secondary}>μ = f′(2) = 2</Label>
    <Label x={px(2) + 8} y={py(0) - 10} anchor="start" weight={650}>active boundary x = 2</Label>
    <Label x={px(1)} y={112} weight={600} fill={c.muted}>infeasible x &lt; 2</Label>
    {[1, 2, 3].map(x => <Label key={x} x={px(x)} y={py(0) + 18} weight={550} fill={c.muted}>{x}</Label>)}
    <Label x={px(0) + 8} y={22} anchor="start" weight={550} fill={c.muted}>Effort f(x)</Label>
    <Label x={px(3.75)} y={py(0) + 40} anchor="end" weight={550} fill={c.muted}>Setpoint x</Label>
  </StaticFigure>;
}

const figures = {
  'branch-and-bound': BranchTree,
  'network-flow': FlowCut,
  'linear-solvers': SimplexPivots,
  'lagrange-kkt': BoundaryOptimum,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
