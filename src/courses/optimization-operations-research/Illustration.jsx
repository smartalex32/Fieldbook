import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { color } from '../../components/lab/PlotKit.jsx';

function BranchTree() {
  const nodes = [
    [280, 19, 'Relaxation ≤ 5.5', color.blue],
    [140, 82, 'y = 0: feasible 4', color.lime],
    [420, 82, 'y = 1: LP ≤ 5', color.blue],
    [329, 148, 'x = 0: feasible 3', color.lime],
    [489, 148, 'x = 1: infeasible', color.amber],
  ];
  return <StaticFigure title="Close the upgrade search tree"
    caption="The best feasible score is 4. The remaining branch has upper bound 5, so it splits again. One leaf has score 3 and the other is infeasible. Both can be closed.">
    <path d="M280 53 L140 82 M280 53 L420 82 M420 116 L329 148 M420 116 L489 148"
      fill="none" stroke="var(--muted)" strokeWidth="2" />
    {nodes.map(([x, y, label, tone]) => <g key={label}>
      <rect x={x - 67} y={y} width="134" height="34" rx="4" fill="var(--plot)" stroke={tone} strokeWidth="2" />
      <text x={x} y={y + 22} textAnchor="middle" fontSize="14" fill="var(--text)">{label}</text>
    </g>)}
  </StaticFigure>;
}

function FlowCut() {
  const nodes = [[72, 100, 'S'], [219, 51, 'A'], [347, 149, 'B'], [491, 100, 'T']];
  return <StaticFigure title="Flow witness and matching cut"
    viewBox="0 0 560 214"
    caption="Each arc is labelled flow/capacity in tonnes per hour. The dashed cut crosses S→B and A→T, whose capacities sum to 5. The displayed flow delivers 5, so it reaches the upper bound.">
    <path d="M279 18V193" fill="none" stroke={color.amber} strokeWidth="2" strokeDasharray="8 5" />
    <path d="M90 94L201 57 M90 107L329 145 M237 55L473 96 M364 143L473 106"
      stroke={color.teal} strokeWidth="2.5" fill="none" />
    <path d="M191 53l10 4 -6 8 M319 138l10 7 -11 3 M465 89l8 7 -10 3 M463 102l10 4 -7 8"
      stroke={color.teal} strokeWidth="2.5" fill="none" />
    {nodes.map(([x, y, label]) => <g key={label}>
      <circle cx={x} cy={y} r="18" fill="var(--plot)" stroke={color.lime} strokeWidth="2" />
      <text x={x} y={y + 5} textAnchor="middle" fontSize="16" fill="var(--text)">{label}</text>
    </g>)}
    <g fill="var(--text)" fontSize="15" textAnchor="middle">
      <text x="136" y="59">3 / 4</text>
      <text x="186" y="149">2 / 2</text>
      <text x="361" y="66">3 / 3</text>
      <text x="425" y="148">2 / 5</text>
      <text x="279" y="209">Cut</text>
    </g>
  </StaticFigure>;
}

function SimplexPivots() {
  return <StaticFigure title="Two pivots on the workshop feasible region" viewBox="0 0 360 240"
    caption="From the origin, x enters and operator slack s₁ leaves at (4, 0). On the sloping edge, y enters and instrument slack s₂ leaves at (8/3, 8/3). Each move increases the score.">
    <path d="M42 204H313M42 204V24" fill="none" stroke="var(--muted)" />
    <path d="M42 204H202L149 97L42 44Z" fill={color.teal} fillOpacity="0.15" stroke={color.teal} />
    <path d="M42 204H202L149 97M194 145l-18-36 2 12m-2-12 9 7M113 204h38l-10-5m10 5-10 5"
      fill="none" stroke={color.lime} strokeWidth="2" />
    <g fill="var(--text)" fontSize="13">
      <text x="8" y="20">y (repair batches)</text><text x="223" y="228">x (inspection batches)</text>
      <text x="48" y="224">(0, 0)</text><text x="185" y="224">(4, 0)</text>
      <text x="155" y="86">(8/3, 8/3)</text>
      <text x="67" y="184">x in, s₁ out</text><text x="196" y="133">y in, s₂ out</text>
    </g>
  </StaticFigure>;
}

function BoundaryOptimum() {
  return <StaticFigure title="Effort curve and the active minimum setpoint" viewBox="0 0 360 205"
    caption="The shaded region begins at x = 2. At x = 3, moving left is feasible and reduces effort. At x = 2, the same direction leaves the feasible region.">
    <path d="M145 22H327V160H145Z" fill={color.teal} fillOpacity="0.15" />
    <path d="M48 160H327M48 160V21M145 22V160" fill="none" stroke="var(--muted)" />
    <path d="M48 144Q96.5 176 145 144Q217.75 96 290.5 0" fill="none" stroke={color.teal} strokeWidth="2" />
    <path d="M194 96L171 113M171 113l4-9m-4 9 10-2" fill="none" stroke={color.lime} strokeWidth="2" />
    <circle cx="145" cy="144" r="4" fill={color.lime} />
    <circle cx="194" cy="96" r="4" fill={color.blue} />
    <g fill="var(--text)" fontSize="13">
      <text x="8" y="20">Effort</text><text x="251" y="189">Setpoint x</text>
      <text x="83" y="180">1</text><text x="141" y="180">2</text><text x="190" y="180">3</text>
      <text x="206" y="99">Interior</text><text x="151" y="153">Active boundary</text>
    </g>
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
