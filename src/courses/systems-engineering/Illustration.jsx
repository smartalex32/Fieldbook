import React, { useId } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';

export default function Illustration({ lesson }) {
  const markerId = useId();
  const diagram = diagrams[lesson.id];
  if (!diagram) return null;

  return (
    <StaticFigure title={diagram.title} caption={diagram.caption} viewBox="0 0 340 230">
      <defs>
        <marker id={markerId} viewBox="0 0 7 7" markerWidth="6" markerHeight="6"
          refX="6" refY="3.5" orient="auto-start-reverse">
          <path d="M0 0L7 3.5L0 7Z" fill="var(--muted)" />
        </marker>
      </defs>
      {diagram.sequence && diagram.nodes.map(({ x }) => (
        <line key={x} x1={x} x2={x} y1="49" y2="218" stroke="var(--muted)" strokeDasharray="3 4" />
      ))}
      {diagram.edges.map(({ path, x, y, label, anchor, both, dashed }) => (
        <g key={path}>
          <path d={path} fill="none" stroke="var(--muted)" strokeWidth="1.4" strokeDasharray={dashed ? '4 4' : undefined}
            markerStart={both ? 'url(#' + markerId + ')' : undefined}
            markerEnd={dashed ? undefined : 'url(#' + markerId + ')'} />
          {dashed && <path d="M108 115l8 8m0-8l-8 8" fill="none" stroke="var(--warm)" strokeWidth="1.5" />}
          {label && <text x={x} y={y} textAnchor={anchor} fontSize="12" fill="var(--muted)">{label}</text>}
        </g>
      ))}
      {diagram.nodes.map(({ x, y, width = 254, title, detail, secondary }) => (
        <g key={title}>
          <rect x={x - width / 2} y={y - 21} width={width} height="42" rx="5"
            fill="var(--plot)" stroke={secondary ? 'var(--green)' : 'var(--accent)'} strokeWidth="1.4" />
          <text x={x} y={y + (detail ? -3 : 5)} textAnchor="middle" fontSize="15" fontWeight="650" fill="var(--text)">{title}</text>
          {detail && <text x={x} y={y + 13} textAnchor="middle" fontSize="12" fill="var(--muted)">{detail}</text>}
        </g>
      ))}
    </StaticFigure>
  );
}
