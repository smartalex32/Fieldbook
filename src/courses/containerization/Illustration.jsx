import React, { useId } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './diagrams.js';

const boxWidth = 150;
const boxHeight = 42;

function connect(from, to) {
  if (from.y === to.y) {
    const direction = Math.sign(to.x - from.x);
    const start = from.x + direction * boxWidth / 2;
    const end = to.x - direction * (boxWidth / 2 + 4);
    return `M ${start} ${from.y} H ${end}`;
  }
  const direction = Math.sign(to.y - from.y);
  const start = from.y + direction * boxHeight / 2;
  const end = to.y - direction * (boxHeight / 2 + 4);
  const middle = (start + end) / 2;
  return `M ${from.x} ${start} V ${middle} H ${to.x} V ${end}`;
}

export default function Illustration({ lesson }) {
  const arrowId = useId();
  const { title, caption, rows, links } = diagrams[lesson.id];
  const nodes = rows.flatMap((row, index) => row.map((label, column) => ({
    label,
    x: row.length === 1 ? 180 : 90 + 180 * column,
    y: 36 + 67 * index,
    secondary: column === 1,
  })));
  const edges = links ?? nodes.slice(1).map((_, index) => [index, index + 1]);

  return (
    <StaticFigure title={title} caption={caption} viewBox={`0 0 360 ${67 * rows.length + 5}`}>
      <defs>
        <marker id={arrowId} viewBox="0 0 7 7" refX="6" refY="3.5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0L7 3.5L0 7Z" fill="var(--muted)" />
        </marker>
      </defs>
      {edges.map(([from, to]) => (
        <path key={`${from}-${to}`} d={connect(nodes[from], nodes[to])}
          fill="none" stroke="var(--muted)" strokeWidth="1.4" markerEnd={`url(#${arrowId})`} />
      ))}
      {nodes.map(({ label, x, y, secondary }) => {
        const [name, detail] = label.split('|');
        return (
          <g key={label}>
            <rect x={x - boxWidth / 2} y={y - boxHeight / 2} width={boxWidth} height={boxHeight} rx="7"
              fill="var(--plot)" stroke={secondary ? 'var(--green)' : 'var(--accent)'} strokeWidth="1.4" />
            <text x={x} y={y + (detail ? -3 : 4)} textAnchor="middle" fontSize="13" fontWeight="650" fill="var(--text)">{name}</text>
            {detail && <text x={x} y={y + 12} textAnchor="middle" fontSize="11" fill="var(--muted)">{detail}</text>}
          </g>
        );
      })}
    </StaticFigure>
  );
}
