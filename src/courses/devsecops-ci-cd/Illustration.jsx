import React, { useId } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';

const halfWidth = 64;
const halfHeight = 17;

function straightEdge([x1, y1], [x2, y2]) {
  if (y1 === y2) {
    const side = x2 > x1 ? halfWidth : -halfWidth;
    return `M${x1 + side} ${y1}H${x2 - side}`;
  }
  const side = y2 > y1 ? halfHeight : -halfHeight;
  const shift = (x2 - x1) / 5;
  return `M${x1 + shift} ${y1 + side}L${x2 - shift} ${y2 - side}`;
}

export default function Illustration({ lesson }) {
  const id = useId();
  const { title, caption, nodes, edges } = diagrams[lesson.id];
  const height = Math.max(...nodes.map(([, y]) => y)) + 25;
  return (
    <StaticFigure title={title} caption={caption} viewBox={`0 0 324 ${height}`}>
      <defs>
        <marker id={id} viewBox="0 0 8 8" markerWidth="6" markerHeight="6"
          refX="7.5" refY="4" orient="auto">
          <path d="M0 0L8 4L0 8Z" fill="var(--muted)" />
        </marker>
      </defs>
      {edges.map(([from, to, path]) => (
        <path key={from + '-' + to} d={path ?? straightEdge(nodes[from], nodes[to])}
          fill="none" stroke="var(--muted)" strokeWidth="1.5" markerEnd={'url(#' + id + ')'} />
      ))}
      {nodes.map(([x, y, label, secondary]) => (
        <g key={label}>
          <rect x={x - halfWidth} y={y - halfHeight} width={2 * halfWidth} height={2 * halfHeight}
            rx="5" fill="var(--plot)" stroke={secondary ? 'var(--green)' : 'var(--accent)'} strokeWidth="1.5" />
          <text x={x} y={y + 4} textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="650">{label}</text>
        </g>
      ))}
    </StaticFigure>
  );
}
