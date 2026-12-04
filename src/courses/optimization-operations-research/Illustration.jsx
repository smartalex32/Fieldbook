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

const figures = { 'branch-and-bound': BranchTree, 'network-flow': FlowCut };

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
