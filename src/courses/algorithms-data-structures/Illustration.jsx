import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const frame = { fill: 'var(--surface-muted)', stroke: 'var(--line)' };
const active = { fill: 'var(--accent-soft)', stroke: 'var(--accent)' };
const ink = 'var(--text)';
const muted = 'var(--muted)';

function Box({ x, y, width = 52, label, selected = false }) {
  return <g>
    <rect x={x} y={y} width={width} height="35" rx="4" {...(selected ? active : frame)} />
    <text x={x + width / 2} y={y + 23} textAnchor="middle">{label}</text>
  </g>;
}

const figures = {
  'counting-operations': {
    title: 'Three patterns of growth',
    caption: 'The triangular count (solid) grows from 6 to 28 to 120 as input goes from 4 to 8 to 16. A scan (dashed) grows from 4 to 8 to 16. Halving to one (dotted) needs 2, 3 and 4 steps.',
    draw: () => <>
      <path d="M60 20V145H380" fill="none" stroke={muted} />
      <text x="62" y="17">Work</text>
      {[4, 8, 16].map((n) => <g key={n}><line x1={60 + n * 18} x2={60 + n * 18} y1="30" y2="145" stroke="var(--line)" />
        <text textAnchor="middle" x={60 + n * 18} y="169">{n}</text></g>)}
      <polyline points="60,145 132,139 204,117 348,25" stroke="var(--accent)" strokeWidth="3" fill="none" />
      <polyline points="60,145 132,141 204,137 348,129" stroke={ink} strokeWidth="2" strokeDasharray="6 4" fill="none" />
      <polyline points="60,145 132,143 204,142 348,141" stroke="var(--chart-secondary)" strokeWidth="2" strokeDasharray="2 3" fill="none" />
      <text x="380" y="169" textAnchor="end">Records</text>
    </>,
  },
  'half-open-ranges': {
    title: 'A boundary belongs between records',
    caption: 'The half-open range [1, 4) includes the records at indices 1, 2 and 3. The right boundary at 4 is excluded. A neighbouring range can begin at 4.',
    draw: () => <>
      {[0, 1, 2, 3, 4].map((n) => <Box key={n} x={50 + n * 63} y={63} width={63} label={n} selected={n >= 1 && n < 4} />)}
      <path d="M113 54V41H302V54" fill="none" stroke="var(--accent)" strokeWidth="2" />
      <text x="207" y="33" textAnchor="middle">Included slots</text>
      <text x="113" y="126" textAnchor="middle">left = 1</text>
      <text x="302" y="126" textAnchor="middle">right = 4</text>
    </>,
  },
  'balanced-search-trees': {
    title: 'One right rotation keeps the in-order sequence',
    caption: 'Before rotation, 30 has left child 20, which has children 10 and 25. After rotation, 20 has children 10 and 30. The inside child 25 moves to the left of 30. The visiting order remains 10, 20, 25, 30.',
    draw: () => <>
      <path d="M153 32 102 75 64 123 M102 75 140 123 M291 32 251 75 M291 32 344 75 315 123" fill="none" stroke={muted} strokeWidth="2" />
      <text x="203" y="83" textAnchor="middle">→</text>
      {[[153,32,30], [102,75,20], [64,123,10], [140,123,25], [291,32,20], [251,75,10], [344,75,30], [315,123,25]].map(([x,y,n]) =>
        <g key={x}><circle cx={x} cy={y} r="15" {...(n === 25 ? active : frame)} /><text x={x} y={y + 5} textAnchor="middle">{n}</text></g>)}
    </>,
  },
  'prefix-and-intervals': {
    title: 'Cover an interval with disjoint blocks',
    caption: 'In [1, 7), use the intervals [1, 2), [2, 4), [4, 6) and [6, 7). Each requested value appears once. The two unselected cells at indices 0 and 7 are outside the query.',
    draw: () => <>
      {[0,1,2,3,4,5,6,7].map((n) => <Box key={n} x={34 + n * 44} y={94} width={44} label={n} selected={n > 0 && n < 7} />)}
      {[[1,2],[2,4],[4,6],[6,7]].map(([l,r]) => <g key={l}>
        <path d={`M${34+l*44} 87V67H${34+r*44}V87`} fill="none" stroke="var(--accent)" />
        <text x={34+(l+r)*22} y="56" textAnchor="middle">{`${l}–${r}`}</text>
      </g>)}
    </>,
  },
  'graph-representations': {
    title: 'The same arcs in two representations',
    caption: 'Edges A → B, A → C and C → B appear in both representations. The B row is empty in the neighbour list and all zero in the Boolean matrix because B has no outgoing edges.',
    draw: () => <>
      <text x="38" y="34">Outgoing neighbours</text>
      <text x="208" y="34">Adjacency matrix</text>
      {['A → B, C', 'B → ∅', 'C → B'].map((label, i) => <Box key={label} x={38} y={48 + 37 * i} width={122} label={label} />)}
      {['A','B','C'].map((name, i) => <g key={name}>
        <text x={242 + i * 46} y="54" textAnchor="middle">{name}</text>
        <text x="204" y={82 + i * 35} textAnchor="middle">{name}</text>
        {[[0,1,1],[0,0,0],[0,1,0]][i].map((value, j) => <Box key={j} x={220 + 46 * j} y={59 + i * 35} width={44} label={value} selected={value === 1} />)}
      </g>)}
    </>,
  },
  'flows-and-cuts': {
    title: 'A reverse residual edge cancels one unit',
    caption: 'After S → A → B → T uses one unit on every edge, residual path S → B → A → T uses the reverse of A → B. The final two routes are S → A → T and S → B → T.',
    draw: () => <>
      <text x="24" y="39">First augmentation</text>
      <text x="24" y="109">Residual augmentation</text>
      {['S','A','B','T'].map((label, i) => <Box key={label} x={26 + i*96} y={47} label={label} />)}
      {['S','B','A','T'].map((label, i) => <Box key={label} x={26 + i*96} y={117} label={label} selected={i === 1 || i === 2} />)}
      {[99,195,291].map((x) => <g key={x}><text x={x} y="70" textAnchor="middle">→</text><text x={x} y="140" textAnchor="middle">→</text></g>)}
    </>,
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  return (
    <StaticFigure title={figure.title} caption={figure.caption} viewBox="0 0 420 182">
      <g fill={ink} fontSize="14">{figure.draw()}</g>
    </StaticFigure>
  );
}
