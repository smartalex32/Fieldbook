import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

export default function ArchitectureDiagram({ title, caption, height = 236, nodes, edges, boundaries = [] }) {
  return (
    <StaticFigure title={title} caption={caption} viewBox={'0 0 340 ' + height}>
      {boundaries.map(({ x, y, width, height }) => (
        <rect key={x} x={x} y={y} width={width} height={height} rx="8"
          fill="none" stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="4 3" />
      ))}
      {edges.map(({ path, arrow, label, x, y, secondary, deferred }) => {
        const tone = secondary ? 'var(--green)' : 'var(--muted)';
        return (
          <g key={path} stroke={tone} strokeWidth="1.5" fill="none">
            <path d={path} strokeDasharray={deferred ? '5 4' : undefined} />
            {arrow && <path d={arrow} />}
            {label && <text x={x} y={y} fill={tone} stroke="none" textAnchor="middle" fontSize="13">{label}</text>}
          </g>
        );
      })}
      {nodes.map(({ title, detail, x, y, width = 138, secondary, failed }) => (
        <g key={title}>
          <rect x={x - width / 2} y={y - 21} width={width} height="42" rx="5"
            fill="var(--plot)" strokeWidth="1.5"
            stroke={failed ? 'var(--warm)' : secondary ? 'var(--green)' : 'var(--accent)'} />
          <text x={x} y={y + (detail ? -3 : 5)} textAnchor="middle"
            fontSize="15" fontWeight="650" fill="var(--text)">{title}</text>
          {detail && <text x={x} y={y + 13} textAnchor="middle" fontSize="12" fill="var(--muted)">{detail}</text>}
        </g>
      ))}
    </StaticFigure>
  );
}
