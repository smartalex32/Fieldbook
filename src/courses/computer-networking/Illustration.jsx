import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { color } from '../../components/lab/PlotKit.jsx';
import { diagrams } from './content/diagrams.js';

function Flow({ labels, links }) {
  const positions = [44, 128, 212, 296];
  return (
    <>
      {links.map((label, index) => {
        const from = positions[index];
        const to = positions[index + 1];
        return (
          <g key={index}>
            <path d={`M${from + 9} 33H${to - 11}m-5 -4 5 4-5 4`} fill="none" stroke={color.muted} strokeWidth="1.5" />
            <text x={(from + to) / 2} y="22" textAnchor="middle" fill={color.muted} fontSize="10">{label}</text>
          </g>
        );
      })}
      {labels.map((label, index) => (
        <g key={label}>
          <circle cx={positions[index]} cy="33" r="7" fill="var(--plot)" stroke={index === 3 ? color.teal : color.lime} strokeWidth="2" />
          <text x={positions[index]} y="59" textAnchor="middle" fill="var(--text)" fontSize="13">{label}</text>
        </g>
      ))}
    </>
  );
}

function Envelopes({ labels }) {
  return labels.map((label, index) => {
    const inset = 14 + 16 * index;
    const top = 8 + 26 * index;
    return (
      <g key={label}>
        <rect x={inset} y={top} width={340 - 2 * inset} height={141 - top - 5 * index} rx="5"
          fill="var(--plot)" stroke={index === labels.length - 1 ? color.teal : color.lime} strokeWidth="1.5" />
        <text x={inset + 9} y={top + 17} fill="var(--text)" fontSize="13">{label}</text>
      </g>
    );
  });
}

function Comparison({ rows }) {
  return rows.map((row, index) => (
    <g key={row[0]}>
      <line x1="11" x2="329" y1={37 + 30 * index} y2={37 + 30 * index} stroke="var(--line)" />
      {row.map((cell, column) => (
        <text key={column} x={[14, 118, 226][column]} y={26 + 30 * index}
          fill={index === 0 ? color.lime : 'var(--text)'} fontWeight={index === 0 ? 'bold' : 'normal'} fontSize="11">
          {cell}
        </text>
      ))}
    </g>
  ));
}

export default function Illustration({ lesson }) {
  const diagram = diagrams[lesson.id];
  if (!diagram) return null;
  const { title, caption, flow, links, nested, rows } = diagram;
  const height = flow ? 73 : nested ? 151 : 17 + rows.length * 30;
  return (
    <StaticFigure title={title} caption={caption} viewBox={'0 0 340 ' + height}>
      {flow && <Flow labels={flow} links={links} />}
      {nested && <Envelopes labels={nested} />}
      {rows && <Comparison rows={rows} />}
    </StaticFigure>
  );
}
