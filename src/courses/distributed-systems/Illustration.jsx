import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { color } from '../../components/lab/PlotKit.jsx';
import { diagrams } from './content/diagrams.js';

export default function Illustration({ lesson }) {
  const diagram = diagrams[lesson.id];
  if (!diagram) return null;
  const { title, caption, participants, exchanges, alternatives } = diagram;
  if (alternatives) {
    return <StaticFigure title={title} caption={caption} viewBox="0 0 340 148">
      {alternatives.map(([heading, source, target], index) => {
        const y = 24 + index * 72;
        return <g key={heading} fill="var(--text)" fontSize="13">
          <text x="12" y={y}>{heading}</text>
          <rect x="12" y={y + 10} width="120" height="32" rx="4" fill="var(--surface)" stroke={color.muted} />
          <rect x="200" y={y + 10} width="128" height="32" rx="4" fill="var(--surface)" stroke={color.muted} />
          <text x="72" y={y + 31} textAnchor="middle">{source}</text>
          <text x="264" y={y + 31} textAnchor="middle">{target}</text>
          <path d={`M132 ${y + 26}H200l-6-4m6 4-6 4`} fill="none" stroke={color.lime} strokeWidth="2" />
        </g>;
      })}
    </StaticFigure>;
  }
  const positions = participants.length === 3 ? [46, 170, 294] : [72, 268];
  const height = 40 + exchanges.length * 38;
  return (
    <StaticFigure title={title} caption={caption} viewBox={'0 0 340 ' + height}>
      {participants.map((name, index) => {
        const x = positions[index];
        return <g key={name}>
          <text x={x} y="22" textAnchor="middle" fill="var(--text)" fontSize="13">{name}</text>
          <line x1={x} x2={x} y1="30" y2={height - 8} stroke={color.muted} strokeWidth="1.5" />
        </g>;
      })}
      {exchanges.map(([label, from, to], index) => {
        const y = 58 + index * 38;
        const start = positions[from];
        const end = positions[to];
        const outbound = start < end;
        const inset = outbound ? end - 6 : end + 6;
        if (start === end) {
          return <g key={index}>
            <circle cx={start} cy={y} r="4" fill={color.lime} />
            <text x={start + 8} y={y + 4} fill="var(--text)" fontSize="12">{label}</text>
          </g>;
        }
        return (
          <g key={index}>
            <path d={'M' + start + ' ' + y + 'H' + end + 'M' + inset + ' ' + (y - 5) + 'L' + end + ' ' + y + 'L' + inset + ' ' + (y + 5)}
              fill="none" stroke={outbound ? color.lime : color.teal} strokeWidth="2" />
            <text x={(start + end) / 2} y={y - 9} textAnchor="middle" fill="var(--text)" fontSize="12">{label}</text>
          </g>
        );
      })}
    </StaticFigure>
  );
}
