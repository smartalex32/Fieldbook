import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { color } from '../../components/lab/PlotKit.jsx';
import { diagrams } from './content/diagrams.js';

export default function Illustration({ lesson }) {
  const diagram = diagrams[lesson.id];
  if (!diagram) return null;
  const { title, caption, left, right, exchanges } = diagram;
  const height = 40 + exchanges.length * 38;
  return (
    <StaticFigure title={title} caption={caption} viewBox={'0 0 340 ' + height}>
      {[[72, left], [268, right]].map(([x, name]) => (
        <g key={name}>
          <text x={x} y="22" textAnchor="middle" fill="var(--text)" fontSize="13">{name}</text>
          <line x1={x} x2={x} y1="30" y2={height - 8} stroke={color.muted} strokeWidth="1.5" />
        </g>
      ))}
      {exchanges.map(([label, direction], index) => {
        const y = 58 + index * 38;
        const outbound = direction === 'right';
        const start = outbound ? 72 : 268;
        const end = outbound ? 268 : 72;
        const inset = outbound ? end - 6 : end + 6;
        return (
          <g key={label}>
            <path d={'M' + start + ' ' + y + 'H' + end + 'M' + inset + ' ' + (y - 5) + 'L' + end + ' ' + y + 'L' + inset + ' ' + (y + 5)}
              fill="none" stroke={outbound ? color.lime : color.teal} strokeWidth="2" />
            <text x="170" y={y - 9} textAnchor="middle" fill="var(--text)" fontSize="12">{label}</text>
          </g>
        );
      })}
    </StaticFigure>
  );
}
